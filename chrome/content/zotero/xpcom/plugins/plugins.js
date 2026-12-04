/*
    ***** BEGIN LICENSE BLOCK *****
    
    Copyright © 2022 Corporation for Digital Scholarship
                     Vienna, Virginia, USA
                     https://www.zotero.org
    
    This file is part of Zotero.
    
    Zotero is free software: you can redistribute it and/or modify
    it under the terms of the GNU Affero General Public License as published by
    the Free Software Foundation, either version 3 of the License, or
    (at your option) any later version.
    
    Zotero is distributed in the hope that it will be useful,
    but WITHOUT ANY WARRANTY; without even the implied warranty of
    MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
    GNU Affero General Public License for more details.
    
    You should have received a copy of the GNU Affero General Public License
    along with Zotero.  If not, see <http://www.gnu.org/licenses/>.
    
    ***** END LICENSE BLOCK *****
*/


Zotero.Plugins = new function () {
	var { AddonManager } = ChromeUtils.importESModule("resource://gre/modules/AddonManager.sys.mjs");
	var lazy = {};
	ChromeUtils.defineESModuleGetters(lazy, {
		Blocklist: "resource://gre/modules/Blocklist.sys.mjs",
		VarCheck: "chrome://zotero/content/xpcom/plugins/utils.mjs",
		ScopeUtils: "chrome://zotero/content/xpcom/plugins/utils.mjs",
		PluginSandbox: "chrome://zotero/content/xpcom/plugins/sandbox.mjs",
		PluginProtocol: "chrome://zotero/content/xpcom/plugins/protocol.mjs",
		PluginPrefs: "chrome://zotero/content/xpcom/plugins/prefs.mjs",
		PluginInfo: "chrome://zotero/content/xpcom/plugins/info.mjs",
		WindowUtils: "chrome://zotero/content/xpcom/plugins/window.mjs",
	});
	const { XPCOMUtils } = ChromeUtils.importESModule("resource://gre/modules/XPCOMUtils.sys.mjs");
	XPCOMUtils.defineLazyServiceGetters(lazy, {
		aomStartup: [
			"@mozilla.org/addons/addon-manager-startup;1",
			Ci.amIAddonManagerStartup,
		],
	});

	var observers = new Set();
	var addonVersions = new Map();
	// Main windows for which onMainWindowLoad has been called, mapped to their window IDs
	var mainWindows = new Map();
	// Library views for which onLibraryViewLoad has been called, mapped to their window and
	// tab IDs, which can't be looked up once the view is detached
	var libraryViews = new Map();

	// All plugins' FTL content is consolidated into one L10nFileSource, so the
	// solver never has to choose between competing per-plugin sources.
	// Miscompiles can happen when a plugin uses `{optional: true}` because the tester
	// can't distinguish "source has content" from "source is an optional-miss".
	const PLUGIN_L10N_SOURCE_NAME = "zotero-plugins";
	const PLUGIN_L10N_PRE_PATH = "zotero-plugins:{locale}/";
	// addon.id -> Map<full_path, ftl_content>
	var addonL10nContents = new Map();
	
	const BUILT_IN_BLOCKED_PLUGINS_URI = 'resource://zotero/schema/plugin-blocklist/blocked-plugins.json';
	// How long to wait for the blocklist requested at launch before loading plugins
	const BLOCKLIST_STARTUP_TIMEOUT = 1000; // 1 second
	// Clients that aren't connected to the streaming server can't be notified of changes, so
	// they poll for them
	const BLOCKLIST_CHECK_INTERVAL = 6 * 60 * 60 * 1000; // 6 hours
	const BLOCKLIST_RETRY_INTERVAL = 60 * 60 * 1000; // 1 hour
	// A client that reconnects to the streaming server checks for a change it may have missed
	// while disconnected, after a random delay of up to this long so that clients reconnecting
	// after a server restart don't all check at once
	const BLOCKLIST_RECONNECT_DELAY_MAX = 10 * 60 * 1000; // 10 minutes
	var blocklistProvider = { getEntry: getPluginBlockEntry };
	
	const REASONS = {
		APP_STARTUP: 1,
		APP_SHUTDOWN: 2,
		ADDON_ENABLE: 3,
		ADDON_DISABLE: 4,
		ADDON_INSTALL: 5,
		ADDON_UNINSTALL: 6,
		ADDON_UPGRADE: 7,
		ADDON_DOWNGRADE: 8,
		MAIN_WINDOW_LOAD: 9,
		MAIN_WINDOW_UNLOAD: 10,
		LIBRARY_VIEW_LOAD: 11,
		LIBRARY_VIEW_UNLOAD: 12,
	};
	// Bootstrap methods that most plugins don't need to define
	var OPTIONAL_METHODS = new Set(['onLibraryViewLoad', 'onLibraryViewUnload']);
	
	
	this.init = async function () {
		this._addonObserver.init();
		
		await Promise.all([loadBuiltInBlockedPlugins(), loadBlockedPlugins()]);
		lazy.Blocklist.setExtensionBlocklistProvider(blocklistProvider);
		// Give the list requested at launch a moment to arrive, so that a newly
		// blocked plugin isn't started. If it takes longer, it's applied when it arrives.
		if (_blocklistPrefetch) {
			let applied = _blocklistPrefetch
				.then(data => data && Zotero.Plugins.setBlockedPlugins(data.version, data.blockedPlugins))
				.catch(e => Zotero.logError(e));
			await Promise.race([applied, Zotero.Promise.delay(BLOCKLIST_STARTUP_TIMEOUT)]);
		}
		
		// In Fx102, getActiveAddons(["extension"]) doesn't always return fully loaded addon objects
		// if getAllAddons() hasn't been called, so use getAllAddons() and do the checks ourselves
		var addons = await AddonManager.getAllAddons();
		for (let addon of addons) {
			if (addon.type != 'extension') continue;
			if (await shouldBlockPlugin(addon) || !addon.isActive) {
				continue;
			}
			addonVersions.set(addon.id, addon.version);
			// Unblocking in shouldBlockPlugin() can run onEnabling(), which already loads and
			// starts the plugin
			if (lazy.PluginSandbox.getScope(addon.id)) continue;
			await lazy.PluginSandbox.loadScope(addon, REASONS);
			setDefaultPrefs(addon);
			await registerLocales(addon);
			await _callMethod(addon, 'startup', REASONS.APP_STARTUP);
		}
		
		Zotero.addShutdownListener(async () => {
			var { addons } = await AddonManager.getActiveAddons(["extension"]);
			for (let addon of addons) {
				await _callMethod(addon, 'shutdown', REASONS.APP_SHUTDOWN);
			}
		});
	};
	
	
	/**
	 * Called when a main window has finished loading
	 *
	 * @param {ChromeWindow} window
	 */
	this.notifyMainWindowLoad = function (window) {
		if (mainWindows.has(window)) {
			return Promise.resolve();
		}
		let windowID = lazy.WindowUtils.getWindowID(window);
		mainWindows.set(window, windowID);
		return _callWindowHook(
			'onMainWindowLoad', REASONS.MAIN_WINDOW_LOAD, { window }, { windowID }
		);
	};
	
	
	/**
	 * Called when a main window is closing
	 *
	 * @param {ChromeWindow} window
	 */
	this.notifyMainWindowUnload = function (window) {
		let windowID = mainWindows.get(window);
		if (!mainWindows.delete(window)) {
			return Promise.resolve();
		}
		return _callWindowHook(
			'onMainWindowUnload', REASONS.MAIN_WINDOW_UNLOAD, { window }, { windowID }
		);
	};
	
	
	/**
	 * Called when a library view has finished loading
	 *
	 * A window can have any number of library views, including none, and they can be opened
	 * and closed at any time while the window is open.
	 *
	 * @param {LibraryView} libraryView
	 */
	this.notifyLibraryViewLoad = function (libraryView) {
		if (libraryViews.has(libraryView)) {
			return Promise.resolve();
		}
		let window = libraryView.ownerDocument.defaultView;
		let ids = { windowID: lazy.WindowUtils.getWindowID(window), tabID: libraryView.tabID };
		libraryViews.set(libraryView, ids);
		return _callWindowHook(
			'onLibraryViewLoad', REASONS.LIBRARY_VIEW_LOAD, { window, libraryView }, ids
		);
	};
	
	
	/**
	 * Called when a library view's tab is closed or its window is closing
	 *
	 * @param {LibraryView} libraryView
	 */
	this.notifyLibraryViewUnload = function (libraryView) {
		let ids = libraryViews.get(libraryView);
		if (!libraryViews.delete(libraryView)) {
			return Promise.resolve();
		}
		let window = libraryView.ownerDocument.defaultView;
		return _callWindowHook(
			'onLibraryViewUnload', REASONS.LIBRARY_VIEW_UNLOAD, { window, libraryView }, ids
		);
	};
	
	
	/**
	 * Call a window or library view hook on all active plugins
	 *
	 * Each plugin's hook is called right away, so hooks run in the order of the events. A hook
	 * that returns a promise isn't waited for before other hooks are called.
	 *
	 * @param {String} method
	 * @param {Number} reason
	 * @param {Object} params - For privileged plugins, holding DOM objects
	 * @param {Object} unprivilegedParams - For unprivileged plugins, holding IDs for the plugin API
	 * @return {Promise} - Resolved when all the hooks have finished
	 */
	function _callWindowHook(method, reason, params, unprivilegedParams) {
		let addons = lazy.PluginSandbox.getLoadedAddons().filter(addon => addon.isActive);
		return Promise.all(addons.map((addon) => {
			let extraParams = lazy.VarCheck.isPrivilegedPermission(addon) ? params : unprivilegedParams;
			return _callMethod(addon, method, reason, extraParams);
		}));
	}
	
	
	/**
	 * Adapted from callBootstrapMethod() in Firefox 60 ESR
	 *
	 * https://searchfox.org/mozilla-esr60/source/toolkit/mozapps/extensions/internal/XPIProvider.jsm#4343
	 */
	async function _callMethod(addon, method, reason, extraParams) {
		try {
			let id = addon.id;
			Zotero.debug(`Calling bootstrap method '${method}' for plugin ${id} `
				+ `version ${addon.version} with reason ${_getReasonName(reason)}`);

			// Skip disabled plugins, unless this plugin was started and the call is part of
			// disabling it now (e.g., 'shutdown' after it was blocked while running)
			if ((addon.softDisabled || addon.appDisabled)
					&& (!lazy.PluginSandbox.getScope(id) || !['shutdown', 'uninstall'].includes(method))) {
				Zotero.debug(`Skipping bootstrap method '${method}' for disabled plugin ${id}`);
				return;
			}
			
			let scope = lazy.PluginSandbox.getScope(id);
			
			let func;
			try {
				func = scope[method] || Cu.evalInSandbox(`${method};`, scope);
			}
			catch {}
			
			if (!func) {
				let msg = `Plugin ${id} is missing bootstrap method '${method}'`;
				if (OPTIONAL_METHODS.has(method)) {
					Zotero.debug(msg);
				}
				else {
					Zotero.warn(msg);
				}
				return;
			}
			
			let isPrivileged = lazy.VarCheck.isPrivilegedPermission(addon);
			let params = {
				id: addon.id,
				version: addon.version,
				baseURI: lazy.PluginProtocol.getBaseURI(addon.id),
			};
			// Keep compatibility with legacy plugins
			if (isPrivileged) {
				params.rootURI = addon.getResourceURI().spec;
			}
			if (extraParams) {
				Object.assign(params, extraParams);
			}
			let result;
			try {
				if (!isPrivileged) {
					params = lazy.ScopeUtils.ensurePromiseVarInScope(params, scope);
					reason = Cu.cloneInto(reason, scope);
				}
				result = func.call(scope, params, reason);
				// If bootstrap method returns a promise, wait for it
				if (result && result.then) {
					await result;
				}
			}
			catch (e) {
				Zotero.logError(`Error running bootstrap method '${method}' on ${id}`);
				Zotero.logError(e);
			}

			for (let observer of observers) {
				if (observer[method]) {
					try {
						let maybePromise = observer[method](params, reason);
						if (maybePromise && maybePromise.then) {
							await maybePromise;
						}
					}
					catch (e) {
						Zotero.logError(e);
					}
				}
			}

			// TODO: Needed?
			/*if (method == "startup") {
				activeAddon.startupPromise = Promise.resolve(result);
				activeAddon.startupPromise.catch(Cu.reportError);
			}*/
		}
		catch (e) {
			Zotero.logError(e);
		}
	}
	
	
	function _getReasonName(reason) {
		for (let i in REASONS) {
			if (reason == REASONS[i]) {
				return i;
			}
		}
		return "UNKNOWN";
	}
	
	
	this.getBaseURI = function (id) {
		return lazy.PluginProtocol.getBaseURI(id);
	};
	

	/**
	 * Resolve a URI in the context of a plugin. If the passed URI is relative, it will be resolved relative to the
	 * plugin base URI. If it's absolute, it will be returned unchanged.
	 *
	 * @param {String} id Plugin ID
	 * @param {String | URL} uri
	 * @throws {TypeError} On an invalid URI
	 * @return {Promise<String>}
	 */
	this.resolveURI = function (id, uri) {
		let baseURI = this.getBaseURI(id);
		return new URL(uri, baseURI).href;
	};
	
	
	this.getName = async function (id) {
		var addon = await AddonManager.getAddonByID(id);
		return addon.name;
	};


	/**
	 * Identify the plugin, if any, whose code appears in an error's stack
	 *
	 * The topmost plugin frame wins, so an error thrown by Zotero code that a plugin called
	 * is attributed to the plugin that called it.
	 *
	 * @param {Error|String} error - An error or a stack string
	 * @return {Promise<Object|false>} - { id, name }, or false if no plugin frame was found
	 */
	this.getPluginFromError = async function (error) {
		try {
			var stack = typeof error == 'string' ? error : error?.stack;
			if (!stack) {
				return false;
			}
			var { addons } = await AddonManager.getActiveAddons(["extension"]);
			if (!addons?.length) {
				return false;
			}
			var roots = addons.map(addon => [addon, _archiveOrDirURI(addon.getResourceURI().spec)]);
			for (let line of stack.split('\n')) {
				let uri = _stackFrameURI(line);
				if (!uri) {
					continue;
				}
				uri = _resolveChromeOrResourceURI(uri);
				if (!uri) {
					continue;
				}
				uri = _archiveOrDirURI(uri);
				for (let [addon, root] of roots) {
					if (root && uri.startsWith(root)) {
						return { id: addon.id, name: addon.name };
					}
				}
			}
			return false;
		}
		catch (e) {
			Zotero.logError(e);
			return false;
		}
	};


	var warnedRemovedAPICalls = new Set();

	/**
	 * Warn about a call to an API that was removed, naming the plugin that called it
	 *
	 * Resolving the plugin is async, so the warning is logged after this returns.
	 *
	 * @param {String} name - The removed API, e.g. "CollectionTree#getSelectedSearch()"
	 * @param {String} replacement - What to use instead, e.g. "getSelectedSearches()"
	 */
	this.warnRemovedAPICall = function (name, replacement) {
		let stack = new Error().stack;
		// Warn once per call site, since a plugin may call these repeatedly (e.g., on every
		// item list load). The frames above the caller are this method and the removed
		// method itself, which are the same for every caller.
		let callerFrame = stack.split("\n").find(line => !_isZoteroStackFrame(line));
		let key = name + "\n" + (callerFrame || "");
		if (warnedRemovedAPICalls.has(key)) {
			return;
		}
		warnedRemovedAPICalls.add(key);
		this.getPluginFromError(stack)
			.then((plugin) => {
				let caller = plugin ? `${plugin.name} (${plugin.id})` : "Something";
				Zotero.warn(`${caller} called ${name}, which was removed -- use ${replacement}`);
			})
			.catch(e => Zotero.logError(e));
	};


	/**
	 * Resolve a chrome:// or resource:// URI to the file or JAR URI it points at, since
	 * plugins can register packages and substitutions under both
	 *
	 * @param {String} uri
	 * @return {String} - The resolved URI, or an empty string if it can't be resolved
	 */
	function _resolveChromeOrResourceURI(uri) {
		try {
			if (uri.startsWith('chrome://')) {
				return Cc["@mozilla.org/chrome/chrome-registry;1"]
					.getService(Ci.nsIChromeRegistry)
					.convertChromeURL(Services.io.newURI(uri))
					.spec;
			}
			if (uri.startsWith('resource://')) {
				return Services.io.getProtocolHandler("resource")
					.QueryInterface(Ci.nsIResProtocolHandler)
					.resolveURI(Services.io.newURI(uri));
			}
		}
		catch {
			return '';
		}
		return uri;
	}


	/**
	 * Reduce a URI to something comparable between plugin root URIs and stack frames:
	 * the containing archive for a jar: URI (which points inside an XPI), or the URI itself
	 * for a plugin installed unpacked
	 *
	 * @param {String} uri
	 * @return {String}
	 */
	function _archiveOrDirURI(uri) {
		if (uri.startsWith('jar:')) {
			let pos = uri.indexOf('!/');
			return pos == -1 ? uri.substring(4) : uri.substring(4, pos);
		}
		return uri;
	}


	/**
	 * @param {String} line - A line from an error stack
	 * @return {Boolean} - True if the frame is Zotero's own code
	 */
	function _isZoteroStackFrame(line) {
		let uri = _stackFrameURI(line);
		// Trailing slashes matter: a plugin package can start with our own name, as
		// chrome://zoterostyle/ does
		return !uri
			|| uri.startsWith("chrome://zotero/")
			|| uri.startsWith("resource://zotero/")
			|| uri.startsWith("resource://gre/");
	}


	/**
	 * @param {String} line - A line from an error stack, "name@uri:line:column"
	 * @return {String} - The URI, without the line and column
	 */
	function _stackFrameURI(line) {
		// A function name can't contain "@", while a URI can (plugin IDs are email-like)
		return line.slice(line.indexOf('@') + 1).replace(/:\d+(?::\d+)?$/, '');
	}


	this.getAllPluginIDs = async function () {
		let addons = await AddonManager.getAddonsByTypes(["extension"]);
		return addons.map(addon => addon.id);
	};


	/**
	 * @param {String} id
	 * @param {Number} idealSize In logical pixels (scaled automatically on hiDPI displays)
	 * @returns {Promise<String | null>}
	 */
	this.getIconURI = async function (id, idealSize) {
		var addon = await AddonManager.getAddonByID(id);
		return AddonManager.getPreferredIconURL(
			addon,
			idealSize,
			// This window argument is optional, only used for determining
			// whether to get the hiDPI icon.
			// Use the main window (which we always have on non-macOS),
			// falling back to the hidden window (which we always have on macOS).
			Zotero.getMainWindow() || Services.appShell.hiddenDOMWindow
		);
	};
	
	
	/**
	 * Run a plugin's prefs.js in an empty sandbox, its pref(name, value, global) calls reaching `pref`. A
	 * privileged plugin names prefs in full; an unprivileged one as it does with Zotero.Prefs, gated alike
	 */
	function loadDefaultPrefs(addon, pref) {
		let resolve = lazy.VarCheck.isPrivilegedPermission(addon)
			? name => name
			: lazy.PluginPrefs.access(addon.id, addon.installPermissions?.pref_permissions).resolve;
		let sandbox = new Cu.Sandbox(null, { sandboxName: `${addon.id} prefs.js`, wantGlobalProperties: [] });
		Cu.exportFunction((name, value, global) => pref(resolve(name, global), value), sandbox, { defineAs: "pref" });
		try {
			Services.scriptloader.loadSubScriptWithOptions(
				lazy.PluginProtocol.getBaseURI(addon.id) + "prefs.js",
				{
					target: sandbox,
					ignoreCache: true,
					allowUnsafeURL: true
				}
			);
		}
		catch (e) {
			if (!e.toString().startsWith('Error opening input stream')) {
				Zotero.logError(e);
			}
		}
		finally {
			// Nuking also drops the microtasks the script queued, so nothing of it runs after this
			Cu.nukeSandbox(sandbox);
		}
	}


	function setDefaultPrefs(addon) {
		var branch = Services.prefs.getDefaultBranch("");
		loadDefaultPrefs(addon, (pref, value) => {
			switch (typeof value) {
				case 'boolean':
					branch.setBoolPref(pref, value);
					break;
				case 'string':
					branch.setStringPref(pref, value);
					break;
				case 'number':
					branch.setIntPref(pref, value);
					break;
				default:
					Zotero.logError(`Invalid type '${typeof value}' for pref '${pref}'`);
			}
		});
	}


	function clearDefaultPrefs(addon) {
		var branch = Services.prefs.getDefaultBranch("");
		loadDefaultPrefs(addon, (pref, _value) => {
			if (!branch.prefHasUserValue(pref)) {
				branch.clearUserPref(pref);
			}
		});
	}
	
	
	/**
	 * Automatically register l10n sources for a plugin.
	 *
	 * A Fluent file located at
	 *   [plugin root]/locale/en-US/make-it-red.ftl
	 * could be included in an XHTML file as
	 *   <link rel="localization" href="make-it-red.ftl"/>
	 *
	 * For each Zotero locale the plugin doesn't ship translations for, the
	 * plugin's closest-locale content (exact -> same-language -> en-US ->
	 * first available) is used, so every Zotero locale has a valid bundle.
	 *
	 * @param addon
	 * @returns {Promise<void>}
	 */
	async function registerLocales(addon) {
		let baseURI = lazy.PluginProtocol.getBaseURI(addon.id);
		let zoteroLocales = Services.locale.availableLocales;
		let pluginLocales;
		try {
			pluginLocales = await readDirectory(baseURI, 'locale', true);
			if (!pluginLocales.length) {
				return;
			}
		}
		catch (e) {
			Zotero.logError(e);
			return;
		}

		// Read every .ftl in every plugin locale directory into memory.
		let pluginFilesByLocale = new Map();
		for (let pluginLocale of pluginLocales) {
			let files;
			try {
				files = await readDirectory(baseURI, `locale/${pluginLocale}`);
			}
			catch (e) {
				Zotero.logError(e);
				continue;
			}
			let contents = new Map();
			for (let file of files) {
				if (!file.endsWith('.ftl')) continue;
				let url = baseURI + `locale/${pluginLocale}/${file}`;
				try {
					contents.set(file, await Zotero.File.getResourceAsync(url));
				}
				catch (e) {
					Zotero.logError(new Error(`${addon.id}: failed to read ${url}: ${e}`));
				}
			}
			pluginFilesByLocale.set(pluginLocale, contents);
		}

		// Plugin locales can have partial coverage, pick the fallback per file.
		let localesPerFile = new Map();
		for (let [pluginLocale, files] of pluginFilesByLocale) {
			for (let filename of files.keys()) {
				if (!localesPerFile.has(filename)) {
					localesPerFile.set(filename, []);
				}
				localesPerFile.get(filename).push(pluginLocale);
			}
		}

		let contributions = new Map();
		for (let zoteroLocale of zoteroLocales) {
			let prefix = PLUGIN_L10N_PRE_PATH.replace('{locale}', zoteroLocale);
			for (let [filename, available] of localesPerFile) {
				let pick = Zotero.Utilities.Internal.resolveLocale(
					zoteroLocale, available, { silent: true }
				);
				if (!pick) {
					pick = available.find(l => l.startsWith('en')) || available[0];
				}
				contributions.set(
					prefix + filename,
					pluginFilesByLocale.get(pick).get(filename)
				);
			}
		}
		addonL10nContents.set(addon.id, contributions);
		rebuildUnifiedPluginSource(zoteroLocales);
	}


	/**
	 * Rebuild the unified plugin L10nFileSource from all active plugins'
	 * contributions and register (or update) it in L10nRegistry.
	 */
	function rebuildUnifiedPluginSource(zoteroLocales) {
		let fs = [];
		for (let contributions of addonL10nContents.values()) {
			for (let [path, source] of contributions) {
				fs.push({ path, source });
			}
		}
		let registry = L10nRegistry.getInstance();
		if (!fs.length) {
			if (registry.hasSource(PLUGIN_L10N_SOURCE_NAME)) {
				registry.removeSources([PLUGIN_L10N_SOURCE_NAME]);
			}
			return;
		}
		let source = L10nFileSource.createMock(
			PLUGIN_L10N_SOURCE_NAME,
			'app',
			zoteroLocales,
			PLUGIN_L10N_PRE_PATH,
			fs
		);
		if (registry.hasSource(PLUGIN_L10N_SOURCE_NAME)) {
			registry.updateSources([source]);
		}
		else {
			registry.registerSources([source]);
		}
	}


	function unregisterLocales(addon) {
		if (!addonL10nContents.has(addon.id)) return;
		addonL10nContents.delete(addon.id);
		rebuildUnifiedPluginSource(Services.locale.availableLocales);
	}

	/**
	 * Read the contents of a directory in a plugin.
	 * https://searchfox.org/mozilla-esr115/rev/7a83be92b8356ea63559bc3623b2b91a43f2ae05/toolkit/components/extensions/Extension.sys.mjs#882
	 *
	 * @param {string} baseURI -- moz-extension:// base URI for the plugin
	 * @param {string} path
	 * @param {boolean} [directoriesOnly=false]
	 * @returns {Promise<string[]>}
	 */
	async function readDirectory(baseURI, path, directoriesOnly = false) {
		// Resolve moz-extension:// to the underlying file/jar URI for filesystem access
		let uri = Services.io.newURI(baseURI);
		let rootURI;
		if (uri.scheme === 'moz-extension') {
			let policy = WebExtensionPolicy.getByHostname(uri.host);
			rootURI = Services.io.newURI(policy.baseURL);
		}
		else {
			rootURI = uri;
		}

		if (rootURI instanceof Ci.nsIFileURL) {
			let pathURI = Services.io.newURI("./" + path, null, rootURI);
			let fullPath = pathURI.QueryInterface(Ci.nsIFileURL).file.path;

			let results = [];
			try {
				let children = await IOUtils.getChildren(fullPath);
				for (let child of children) {
					if (!directoriesOnly || (await IOUtils.stat(child)).type == "directory") {
						results.push(PathUtils.filename(child));
					}
				}
			}
			catch {
				// Fall-through, return what we have.
			}
			return results;
		}

		rootURI = rootURI.QueryInterface(Ci.nsIJARURI);

		// Append the sub-directory path to the base JAR URI and normalize the
		// result.
		let entry = `${rootURI.JAREntry}/${path}/`
			.replace(/\/\/+/g, "/")
			.replace(/^\//, "");
		rootURI = Services.io.newURI(`jar:${rootURI.JARFile.spec}!/${entry}`);

		let results = [];
		for (let name of lazy.aomStartup.enumerateJARSubtree(rootURI)) {
			if (!name.startsWith(entry)) {
				throw new Error("Unexpected ZipReader entry");
			}

			// The enumerator returns the full path of all entries.
			// Trim off the leading path, and filter out entries from
			// subdirectories.
			name = name.slice(entry.length);
			if (name && !/\/./.test(name) && (!directoriesOnly || name.endsWith("/"))) {
				results.push(name.replace("/", ""));
			}
		}

		return results;
	}
	
	
	function getVersionChangeReason(oldVersion, newVersion) {
		return Zotero.Utilities.semverCompare(oldVersion, newVersion) <= 0
			? REASONS.ADDON_UPGRADE
			: REASONS.ADDON_DOWNGRADE;
	}
	

	// The blocklist comes from two sources, each a complete copy of the
	// canonical list at a given version: a built-in copy, which the build fetches
	// from the server (development builds have an empty one), and a copy
	// downloaded from the server (cached in the profile directory). Whichever
	// version is higher wins as a whole -- this lets the server unblock a plugin
	// that an older built-in list blocks. The downloaded copy starts at version
	// -1 so the built-in list is used until one has been downloaded.
	var builtInBlockedPlugins = { version: 0, plugins: {} };
	var remoteBlockedPlugins = { version: -1, plugins: {} };

	// Convert the canonical [{ id, versionRanges, reason }] format into a map
	// keyed by ID for lookups
	function blockedPluginsToMap(blockedPlugins) {
		let map = {};
		for (let plugin of blockedPlugins || []) {
			if (typeof plugin?.id != 'string' || !Array.isArray(plugin.versionRanges)) {
				throw new Error("Invalid plugin blocklist entry: " + JSON.stringify(plugin));
			}
			for (let range of plugin.versionRanges) {
				let valid = typeof range == 'object' && range !== null && !Array.isArray(range)
					&& (range.minVersion === undefined || typeof range.minVersion == 'string')
					&& (range.maxVersion === undefined || typeof range.maxVersion == 'string');
				if (!valid) {
					throw new Error(`Invalid version range for blocked plugin ${plugin.id}: `
						+ JSON.stringify(range));
				}
			}
			map[plugin.id] = {
				versionRanges: plugin.versionRanges,
				reason: typeof plugin.reason == 'string' && plugin.reason ? plugin.reason : null
			};
		}
		return map;
	}

	async function loadBuiltInBlockedPlugins() {
		try {
			let data = JSON.parse(await Zotero.File.getResourceAsync(BUILT_IN_BLOCKED_PLUGINS_URI));
			builtInBlockedPlugins = {
				version: data.version || 0,
				plugins: blockedPluginsToMap(data.blockedPlugins)
			};
		}
		catch (e) {
			Zotero.logError(e);
		}
	}

	// Used by tests
	this._setBuiltInBlockedPlugins = function (version, blockedPlugins) {
		builtInBlockedPlugins = {
			version,
			plugins: blockedPluginsToMap(blockedPlugins)
		};
	};

	function getBlockedPluginsCacheFile() {
		return PathUtils.join(Zotero.Profile.dir, 'blocked-plugins.json');
	}

	async function loadBlockedPlugins() {
		let path = getBlockedPluginsCacheFile();
		try {
			if (await IOUtils.exists(path)) {
				let data = await IOUtils.readJSON(path);
				remoteBlockedPlugins = {
					version: data.version || 0,
					plugins: data.plugins || {}
				};
			}
		}
		catch (e) {
			Zotero.logError(e);
		}
	}

	function getBlockedPlugins() {
		return (remoteBlockedPlugins.version >= builtInBlockedPlugins.version
			? remoteBlockedPlugins
			: builtInBlockedPlugins).plugins;
	}


	/**
	 * Store the downloaded copy of the blocklist and re-check installed plugins
	 * against the effective list, disabling newly blocked ones and re-enabling
	 * any that are no longer blocked
	 *
	 * @param {Number} version - Version of the canonical list this copy reflects
	 * @param {Object[]} blockedPlugins - Array of { id, versionRanges, reason }
	 * @return {Promise}
	 */
	this.setBlockedPlugins = async function (version, blockedPlugins) {
		let data = {
			version,
			plugins: blockedPluginsToMap(blockedPlugins)
		};
		if (JSON.stringify(data) === JSON.stringify(remoteBlockedPlugins)) {
			return;
		}
		remoteBlockedPlugins = data;
		try {
			await IOUtils.writeJSON(getBlockedPluginsCacheFile(), data);
		}
		catch (e) {
			Zotero.logError(e);
		}

		await checkInstalledPlugins();
	};


	async function checkInstalledPlugins() {
		let addons = await AddonManager.getAllAddons();
		for (let addon of addons) {
			if (addon.type != 'extension') continue;
			await shouldBlockPlugin(addon);
		}
	}


	var _blocklistPrefetch = null;
	var _blocklistUpdateTimeoutID = null;
	var _nextBlocklistUpdate = null;
	var _blocklistUpdateInProgress = false;
	var _blocklistUpdateFailed = false;
	var _streamerWasConnected = false;


	/**
	 * Start downloading the blocklist, to be applied in init() before plugins are loaded
	 *
	 * Called at the start of initialization so that the download overlaps with the rest of it.
	 */
	this.prefetchBlocklist = function () {
		_blocklistPrefetch = fetchBlocklistFromServer().then((data) => {
			scheduleNextBlocklistUpdate(!!data);
			return data;
		});
	};


	/**
	 * @return {Promise<Object|false>} - The parsed and validated list, or false if it couldn't
	 *     be retrieved
	 */
	async function fetchBlocklistFromServer() {
		if (_blocklistUpdateInProgress) {
			Zotero.debug("Plugin blocklist update already in progress");
			return false;
		}
		_blocklistUpdateInProgress = true;
		try {
			let url = ZOTERO_CONFIG.PLUGIN_BLOCKLIST_URL;
			Zotero.debug("Updating plugin blocklist from " + url);
			// Server errors are retried on the next scheduled update
			let xmlhttp = await Zotero.HTTP.request('GET', url, { errorDelayMax: 0 });
			let data = JSON.parse(xmlhttp.responseText);
			if (!Number.isInteger(data.version) || !Array.isArray(data.blockedPlugins)) {
				throw new Error("Invalid plugin blocklist");
			}
			// Throws on an invalid entry
			blockedPluginsToMap(data.blockedPlugins);
			return data;
		}
		catch (e) {
			if (e instanceof Zotero.HTTP.UnexpectedStatusException
					|| e instanceof Zotero.HTTP.TimeoutException
					|| e instanceof Zotero.HTTP.BrowserOfflineException) {
				Zotero.debug("Error updating plugin blocklist: " + e.message, 1);
			}
			else {
				Zotero.logError(e);
			}
			return false;
		}
		finally {
			_blocklistUpdateInProgress = false;
		}
	}


	/**
	 * @return {Promise<Boolean>} - Whether a list was received and applied
	 */
	this.updateBlocklistFromServer = async function () {
		let data = await fetchBlocklistFromServer();
		if (!data) {
			return false;
		}
		try {
			await Zotero.Plugins.setBlockedPlugins(data.version, data.blockedPlugins);
		}
		catch (e) {
			Zotero.logError(e);
			return false;
		}
		return true;
	};


	function scheduleBlocklistUpdate(delay) {
		if (_blocklistUpdateTimeoutID) {
			clearTimeout(_blocklistUpdateTimeoutID);
		}
		_nextBlocklistUpdate = Date.now() + delay;
		Zotero.debug(`Updating plugin blocklist in ${Math.round(delay / 1000)} seconds`);
		_blocklistUpdateTimeoutID = setTimeout(async () => {
			_blocklistUpdateTimeoutID = null;
			_nextBlocklistUpdate = null;
			let success = await Zotero.Plugins.updateBlocklistFromServer();
			scheduleNextBlocklistUpdate(success);
		}, delay);
	}


	/**
	 * Schedule an update if one isn't already scheduled sooner
	 */
	function scheduleBlocklistUpdateNoLaterThan(delay) {
		if (!_nextBlocklistUpdate || _nextBlocklistUpdate > Date.now() + delay) {
			scheduleBlocklistUpdate(delay);
		}
	}


	function clearBlocklistUpdate() {
		if (_blocklistUpdateTimeoutID) {
			clearTimeout(_blocklistUpdateTimeoutID);
			_blocklistUpdateTimeoutID = null;
		}
		_nextBlocklistUpdate = null;
	}


	/**
	 * Schedule the update after one that just finished
	 */
	function scheduleNextBlocklistUpdate(success) {
		_blocklistUpdateFailed = !success;
		if (!success) {
			scheduleBlocklistUpdate(BLOCKLIST_RETRY_INTERVAL);
		}
		else if (!Zotero.Streamer?.isConnected()) {
			scheduleBlocklistUpdate(BLOCKLIST_CHECK_INTERVAL);
		}
		// A connected client is notified of changes
		else {
			Zotero.debug("Connected to streaming server -- not polling for plugin blocklist updates");
			clearBlocklistUpdate();
		}
	}


	this.onStreamerConnected = function () {
		let reconnected = _streamerWasConnected;
		_streamerWasConnected = true;
		// A change may have been missed while disconnected, or the last update may have failed
		// without a connection, so check once, with a random delay so that clients reconnecting
		// after a server restart don't all check at once. Otherwise the connection makes polling
		// unnecessary.
		if (reconnected || _blocklistUpdateFailed) {
			scheduleBlocklistUpdateNoLaterThan(Math.round(Math.random() * BLOCKLIST_RECONNECT_DELAY_MAX));
		}
		else if (_nextBlocklistUpdate) {
			Zotero.debug("Connected to streaming server -- not polling for plugin blocklist updates");
			clearBlocklistUpdate();
		}
	};


	this.onStreamerDisconnected = function () {
		scheduleBlocklistUpdateNoLaterThan(BLOCKLIST_CHECK_INTERVAL);
	};


	/**
	 * Handle a notification from the streaming server that the blocklist has changed
	 *
	 * @param {Number} delay - Milliseconds to wait before updating, so that clients don't
	 *     all update at once
	 */
	this.onBlocklistUpdateNotification = function (delay) {
		// If an update is already scheduled before the delay, just wait for that one
		if (_nextBlocklistUpdate && _nextBlocklistUpdate <= Date.now() + delay) {
			Zotero.debug("Next plugin blocklist update is in "
				+ Math.round((_nextBlocklistUpdate - Date.now()) / 1000) + " seconds "
				+ "-- ignoring notification");
			return;
		}
		scheduleBlocklistUpdate(delay);
	};


	/**
	 * Get the blocklist entry matching a given plugin version, if any
	 *
	 * @param {String} id - Plugin ID
	 * @param {String} version - Plugin version
	 * @return {Object|null} The { versionRanges, reason } entry, or null if the version isn't
	 *     blocked
	 */
	function getBlockedPluginEntry(id, version) {
		let blockedPlugins = getBlockedPlugins();
		if (!blockedPlugins[id]) {
			return null;
		}
		for (let { minVersion, maxVersion } of blockedPlugins[id].versionRanges) {
			if ((!minVersion || Zotero.Utilities.semverCompare(version, minVersion) >= 0)
				&& (!maxVersion || Zotero.Utilities.semverCompare(version, maxVersion) <= 0)) {
				return blockedPlugins[id];
			}
		}
		return null;
	}


	/**
	 * Get the reason a given plugin version is blocked, if any
	 *
	 * @param {String} id - Plugin ID
	 * @param {String} version - Plugin version
	 * @return {String|false} The reason, or false if the version isn't blocked or the entry
	 *     doesn't give one
	 */
	this.getBlockedPluginReason = function (id, version) {
		return getBlockedPluginEntry(id, version)?.reason || false;
	};


	/**
	 * Get the blocklist entry for a plugin, if any, in the { state, reason } form consumed
	 * by the ZoteroExtensionBlocklist provider in the modified Blocklist.sys.mjs, which
	 * backs all toolkit blocklist checks (install, update check, app-upgrade
	 * reconciliation)
	 *
	 * @param {AddonWrapper|Object} addon - An addon, or an addon-like object with id and
	 *     version (e.g., an update-check candidate)
	 * @return {Object|null}
	 */
	function getPluginBlockEntry(addon) {
		let entry = getBlockedPluginEntry(addon.id, addon.version);
		if (entry) {
			// Blocklist entries are hard blocks that the user can't override
			return { state: Ci.nsIBlocklistService.STATE_BLOCKED, reason: entry.reason };
		}
		return null;
	}


	/**
	 * Apply a plugin's blocklist state and return whether the plugin is blocked from running
	 *
	 * @param {AddonWrapper} addon
	 * @return {Promise<Boolean>}
	 */
	async function shouldBlockPlugin(addon) {
		let entry = getPluginBlockEntry(addon);
		try {
			// Recompute the addon's blocklist state from the provider, which disables or
			// re-enables it as appropriate
			await addon.updateBlocklistState();
		}
		catch (e) {
			Zotero.logError(e);
		}
		if (!entry) {
			return false;
		}
		Zotero.warn(`Blocking plugin ${addon.id}` + (entry.reason ? `: ${entry.reason}` : ''));
		return true;
	}


	/**
	 * Add an observer to be notified of lifecycle events on all plugins.
	 *
	 * @param observer
	 * @param {Function} [observer.install]
	 * @param {Function} [observer.startup]
	 * @param {Function} [observer.shutdown]
	 * @param {Function} [observer.uninstall]
	 */
	this.addObserver = function (observer) {
		observers.add(observer);
	};
	
	
	this.removeObserver = function (observer) {
		observers.delete(observer);
	};
	
	
	this._addonObserver = {
		initialized: false,
		
		uninstalling: new Set(),
		
		init() {
			if (!this.initialized) {
				AddonManager.addAddonListener(this);
				this.initialized = true;
			}
		},
		
		async onInstalling(addon) {
			Zotero.debug("Installing plugin " + addon.id);
			
			var currentVersion = addonVersions.get(addon.id);
			if (currentVersion) {
				let existingAddon = await AddonManager.getAddonByID(addon.id);
				let reason = getVersionChangeReason(currentVersion, addon.version);
				if (existingAddon.isActive) {
					await _callMethod(existingAddon, 'shutdown', reason);
				}
				await _callMethod(existingAddon, 'uninstall', reason);
				Services.obs.notifyObservers(null, "startupcache-invalidate");
				unregisterLocales(existingAddon);
				clearDefaultPrefs(existingAddon);
				lazy.PluginSandbox.unloadScope(existingAddon.id);
				addonVersions.delete(existingAddon.id);
			}
		},
		
		async onInstalled(addon) {
			if (addon.type !== "extension") {
				return;
			}
			Zotero.debug("Installed plugin " + addon.id);

			// Determine if this is a new install, an upgrade, or a downgrade
			let previousVersion = addonVersions.get(addon.id);
			let reason = previousVersion
				? getVersionChangeReason(previousVersion, addon.version)
				: REASONS.ADDON_INSTALL;
			addonVersions.set(addon.id, addon.version);

			if (await shouldBlockPlugin(addon)) {
				return;
			}
			
			await lazy.PluginSandbox.loadScope(addon, REASONS);
			setDefaultPrefs(addon);
			await registerLocales(addon);
			await _callMethod(addon, 'install', reason);
			if (addon.isActive) {
				await _callMethod(addon, 'startup', reason);
			}
		},
		
		async onEnabling(addon) {
			if (addon.type !== "extension") {
				return;
			}
			Zotero.debug("Enabling plugin " + addon.id);
			await lazy.PluginSandbox.loadScope(addon, REASONS);
			setDefaultPrefs(addon);
			await registerLocales(addon);
			await _callMethod(addon, 'startup', REASONS.ADDON_ENABLE);
		},
		
		async onDisabled(addon) {
			if (addon.type !== "extension") {
				return;
			}
			Zotero.debug("Disabling plugin " + addon.id);
			await _callMethod(addon, 'shutdown', REASONS.ADDON_DISABLE);
			unregisterLocales(addon);
			clearDefaultPrefs(addon);
			lazy.PluginSandbox.unloadScope(addon.id);
		},
		
		async onUninstalling(addon) {
			if (addon.type === "extension") {
				// Retain metadata for the Plugin Data page, including plugins that never loaded.
				lazy.PluginInfo.record(addon.id, {
					name: addon.name,
					legacy: lazy.VarCheck.isPrivilegedPermission(addon),
				});
			}
			Zotero.debug("Uninstalling plugin " + addon.id);
			this.uninstalling.add(addon.id);
			if (addon.isActive) {
				await _callMethod(addon, 'shutdown', REASONS.ADDON_UNINSTALL);
			}
			await _callMethod(addon, 'uninstall', REASONS.ADDON_UNINSTALL);
			Services.obs.notifyObservers(null, "startupcache-invalidate");
			unregisterLocales(addon);
			clearDefaultPrefs(addon);
		},
		
		async onUninstalled(addon) {
			Zotero.debug("Uninstalled plugin " + addon.id);
			lazy.PluginSandbox.unloadScope(addon.id);
			addonVersions.delete(addon.id);
		},
		
		async onOperationCancelled(addon) {
			if (!this.uninstalling.has(addon.id) || addon.type !== "extension") {
				return;
			}
			Zotero.debug("Cancelled uninstallation of plugin " + addon.id);
			this.uninstalling.delete(addon.id);

			if (await shouldBlockPlugin(addon)) {
				return;
			}
			
			await _callMethod(addon, 'install', REASONS.ADDON_INSTALL);
			if (addon.isActive) {
				setDefaultPrefs(addon);
				await registerLocales(addon);
				await _callMethod(addon, 'startup', REASONS.ADDON_INSTALL);
			}
		}
	};
};
