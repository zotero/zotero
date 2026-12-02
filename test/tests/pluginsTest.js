describe("Zotero.Plugins", function () {
	var { AddonManager } = ChromeUtils.importESModule("resource://gre/modules/AddonManager.sys.mjs");

	describe("Loading", function () {
		var addon;

		afterEach(async function () {
			if (addon) {
				await addon.uninstall();
				addon = null;
			}
			Zotero.Prefs.clear('pluginLoadingTest.pref');
		});

		// The fixture's bootstrap.js loads main.js from its own XPI with
		// Services.scriptloader.loadSubScript(rootURI + ...), as plugins commonly do
		it("should load scripts and default prefs from a plugin's XPI", async function () {
			let dir = getTestDataDirectory();
			dir.append('plugin-loading-test');
			let xpiPath = PathUtils.join(await getTempDirectory(), 'plugin-loading-test.xpi');
			await Zotero.File.zipDirectory(dir.path, xpiPath);
			addon = await AddonManager.installTemporaryAddon(Zotero.File.pathToFile(xpiPath));

			await waitForCallback(() => Zotero.PluginLoadingTest, 100, 10);
			assert.equal(Zotero.PluginLoadingTest, 'loaded');
			assert.equal(Zotero.Prefs.get('pluginLoadingTest.pref'), 'default');
		});
	});

	describe("Window hooks", function () {
		var addon, addon2, win;

		afterEach(async function () {
			win?.close();
			win = null;
			if (addon) {
				await addon.uninstall();
				addon = null;
			}
			if (addon2) {
				await addon2.uninstall();
				addon2 = null;
			}
			delete Zotero._pluginWindowHookEvents;
			delete Zotero._pluginWindowHookGate;
		});

		it("should call the main window hooks for a window's lifetime and the library view hooks for each library view", async function () {
			var events = Zotero._pluginWindowHookEvents = [];
			addon = await installTestPlugin({
				bootstrap: "function install() {}\n"
					+ "function startup() {}\n"
					+ "function onMainWindowLoad({ window }) { Zotero._pluginWindowHookEvents.push(['mainLoad', window]); }\n"
					+ "function onMainWindowUnload({ window }) { Zotero._pluginWindowHookEvents.push(['mainUnload', window]); }\n"
					+ "function onLibraryViewLoad({ window, libraryView }) { Zotero._pluginWindowHookEvents.push(['viewLoad', window, libraryView]); }\n"
					+ "function onLibraryViewUnload({ window, libraryView }) { Zotero._pluginWindowHookEvents.push(['viewUnload', window, libraryView]); }\n"
					+ "function shutdown() {}\n"
					+ "function uninstall() {}\n"
			});
			var item = await createDataObject('item');
			var attachment = await importPDFAttachment(item);
			
			win = await loadZoteroPane();
			var winEvents = () => events.filter(([, w]) => w === win).map(([name]) => name);
			var firstView = win.ZoteroPane.libraryView;
			await waitForCallback(() => winEvents().length == 2, 10, 10);
			assert.deepEqual(winEvents(), ['mainLoad', 'viewLoad']);
			assert.equal(events.find(([name, w]) => name == 'viewLoad' && w === win)[2], firstView);
			
			// Closing the only library tab leaves the window open with its reader tab
			await Zotero.Reader.open(attachment.id, null, { window: win });
			win.Zotero_Tabs.close(firstView.tabID);
			await waitForCallback(() => winEvents().length == 3, 10, 10);
			assert.deepEqual(winEvents(), ['mainLoad', 'viewLoad', 'viewUnload']);
			
			var tabID = win.Zotero_Tabs.addLibraryTab();
			await waitForCallback(() => winEvents().length == 4, 10, 10);
			assert.equal(events.at(-1)[0], 'viewLoad');
			assert.equal(events.at(-1)[2].tabID, tabID);
			
			win.close();
			await waitForCallback(() => winEvents().length == 6, 10, 10);
			assert.deepEqual(winEvents().slice(4), ['viewUnload', 'mainUnload']);
			win = null;
		});
		
		it("should call each plugin's hooks in event order without waiting for async hooks", async function () {
			var events = Zotero._pluginWindowHookEvents = [];
			var gate = Zotero._pluginWindowHookGate = Zotero.Promise.defer();
			var makeBootstrap = (name, mainLoad) => "function install() {}\n"
				+ "function startup() {}\n"
				+ mainLoad + "\n"
				+ `function onMainWindowUnload({ window }) { Zotero._pluginWindowHookEvents.push(['${name}:mainUnload', window]); }\n`
				+ `function onLibraryViewLoad({ window }) { Zotero._pluginWindowHookEvents.push(['${name}:viewLoad', window]); }\n`
				+ `function onLibraryViewUnload({ window, libraryView }) { Zotero._pluginWindowHookEvents.push(['${name}:viewUnload', window, libraryView.loaded]); }\n`
				+ "function shutdown() {}\n"
				+ "function uninstall() {}\n";
			addon = await installTestPlugin({
				bootstrap: makeBootstrap(
					'slow',
					"async function onMainWindowLoad({ window }) { Zotero._pluginWindowHookEvents.push(['slow:mainLoad', window]); await Zotero._pluginWindowHookGate.promise; }"
				)
			});
			addon2 = await installTestPlugin({
				bootstrap: makeBootstrap(
					'fast',
					"function onMainWindowLoad({ window }) { Zotero._pluginWindowHookEvents.push(['fast:mainLoad', window]); }"
				)
			});
			
			win = await loadZoteroPane();
			var closedWin = win;
			var winEvents = name => events
				.filter(([event, w]) => w === closedWin && event.startsWith(name + ':'))
				.map(([event]) => event.split(':')[1]);
			await waitForCallback(() => winEvents('slow').length == 2 && winEvents('fast').length == 2, 10, 10);
			
			let unloaded = new Promise(resolve => win.addEventListener("unload", resolve, { once: true }));
			win.close();
			win = null;
			await unloaded;
			await waitForCallback(() => winEvents('slow').length == 4 && winEvents('fast').length == 4, 10, 10);
			// The slow plugin's onMainWindowLoad still hasn't finished
			var expected = ['mainLoad', 'viewLoad', 'viewUnload', 'mainUnload'];
			assert.deepEqual(winEvents('slow'), expected);
			assert.deepEqual(winEvents('fast'), expected);
			// onLibraryViewUnload runs before the view is torn down
			for (let [event, w, loaded] of events) {
				if (w === closedWin && event.endsWith(':viewUnload')) {
					assert.isTrue(loaded, event);
				}
			}
			gate.resolve();
		});
		
		it("should pass window and tab IDs instead of DOM objects to unprivileged plugins", async function () {
			var hook = name => `function ${name}(params) { events.push(['${name}', params]); }\n`;
			addon = await installTestPlugin({
				permissions: ["default"],
				bootstrap: "var events = [];\n"
					+ "function install() {}\n"
					+ "function startup() {}\n"
					+ hook('onMainWindowLoad')
					+ hook('onMainWindowUnload')
					+ hook('onLibraryViewLoad')
					+ hook('onLibraryViewUnload')
					+ "function shutdown() {}\n"
					+ "function uninstall() {}\n"
			});
			var { PluginSandbox } = ChromeUtils.importESModule("chrome://zotero/content/xpcom/plugins/sandbox.mjs");
			var scope = PluginSandbox.getScope(addon.id);
			assert.isFalse(PluginSandbox.isPrivileged(addon.id));
			
			win = await loadZoteroPane();
			var windowID = win.browsingContext.id;
			var winEvents = () => JSON.parse(Cu.evalInSandbox("JSON.stringify(events)", scope))
				.filter(([, params]) => params.windowID === windowID);
			await waitForCallback(() => winEvents().length == 2, 10, 10);
			var firstTabID = win.ZoteroPane.libraryView.tabID;
			var tabID = win.Zotero_Tabs.addLibraryTab();
			await waitForCallback(() => winEvents().length == 3, 10, 10);
			win.Zotero_Tabs.close(tabID);
			await waitForCallback(() => winEvents().length == 4, 10, 10);
			win.close();
			win = null;
			await waitForCallback(() => winEvents().length == 6, 10, 10);
			
			var events = winEvents();
			assert.deepEqual(
				events.map(([name, { windowID, tabID }]) => [name, windowID, tabID]),
				[
					['onMainWindowLoad', windowID, undefined],
					['onLibraryViewLoad', windowID, firstTabID],
					['onLibraryViewLoad', windowID, tabID],
					['onLibraryViewUnload', windowID, tabID],
					['onLibraryViewUnload', windowID, firstTabID],
					['onMainWindowUnload', windowID, undefined],
				]
			);
			for (let [name, params] of events) {
				assert.notProperty(params, 'window', name);
				assert.notProperty(params, 'libraryView', name);
			}
		});
	});

	describe("Blocking", function () {
		var addon;

		afterEach(async function () {
			if (addon) {
				try {
					await addon.uninstall();
				}
				catch {}
				addon = null;
			}
			delete Zotero._pluginBlockingTestEvents;
			await Zotero.Plugins.setBlockedPlugins(0, []);
		});

		it("should disable an installed plugin added to the blocklist and re-enable it when removed", async function () {
			var events = Zotero._pluginBlockingTestEvents = [];
			addon = await installTestPlugin({
				bootstrap: "function install() {}\n"
					+ "function startup() { Zotero._pluginBlockingTestEvents.push('startup'); }\n"
					+ "function shutdown() { Zotero._pluginBlockingTestEvents.push('shutdown'); }\n"
					+ "function uninstall() {}\n"
			});
			await waitForCallback(() => events.includes('startup'), 10, 3);
			assert.isTrue(addon.isActive);

			await Zotero.Plugins.setBlockedPlugins(9999, [
				{ id: addon.id, versionRanges: [{}], reason: "Test block" }
			]);
			assert.equal(addon.blocklistState, Ci.nsIBlocklistService.STATE_BLOCKED);
			assert.isTrue(addon.appDisabled);
			assert.isFalse(addon.isActive);
			// The running plugin gets shut down
			await waitForCallback(() => events.includes('shutdown'), 10, 3);
			// The Plugins pane shows the reason
			// The module expects a window global
			let { getAddonMessageInfo } = ChromeUtils.importESModule(
				"chrome://mozapps/content/extensions/aboutaddons-utils.mjs",
				{ global: "current" }
			);
			let { messageId, messageArgs } = await getAddonMessageInfo(
				addon, { isCardExpanded: false, isInDisabledSection: true }
			);
			let l10n = new Localization(["branding/brand.ftl", "zotero.ftl"], true);
			let [message] = l10n.formatMessagesSync([{ id: messageId, args: messageArgs }]);
			assert.include(message.attributes.find(a => a.name == 'message').value, "Test block");

			await Zotero.Plugins.setBlockedPlugins(10000, []);
			assert.equal(addon.blocklistState, Ci.nsIBlocklistService.STATE_NOT_BLOCKED);
			assert.isTrue(addon.isActive);
			await waitForCallback(() => events.filter(x => x == 'startup').length == 2, 10, 3);
		});

		it("should block an entry without a reason", async function () {
			addon = await installTestPlugin();
			await Zotero.Plugins.setBlockedPlugins(9999, [
				{ id: addon.id, versionRanges: [{}] }
			]);
			assert.isTrue(addon.appDisabled);
			assert.isFalse(addon.isActive);
			assert.isFalse(Zotero.Plugins.getBlockedPluginReason(addon.id, addon.version));
		});

		it("should not start a plugin blocked while enabling it", async function () {
			var events = Zotero._pluginBlockingTestEvents = [];
			addon = await installTestPlugin({
				bootstrap: "function install() {}\n"
					+ "function startup() { Zotero._pluginBlockingTestEvents.push('startup'); }\n"
					+ "function shutdown() { Zotero._pluginBlockingTestEvents.push('shutdown'); }\n"
					+ "function uninstall() {}\n",
				files: { 'locale/en-US/startup.ftl': 'startup-race-test = Startup' }
			});
			// This creates the scope so that for the second enabling it will have a scope loaded.
			await waitForCallback(() => events.includes('startup'), 10, 3);
			await addon.disable();
			await waitForCallback(() => events.includes('shutdown'), 10, 3);

			var localeRead = false;
			var resume = Zotero.Promise.defer();
			var getResource = Zotero.File.getResourceAsync;
			var resourceStub = sinon.stub(Zotero.File, 'getResourceAsync').callsFake(async function (url) {
				if (url.endsWith('/locale/en-US/startup.ftl')) {
					localeRead = true;
					await resume.promise;
				}
				return getResource.call(this, url);
			});
			var enablingSpy = sinon.spy(Zotero.Plugins._addonObserver, 'onEnabling');
			var enabling;
			try {
				enabling = addon.enable();
				// Locale loading is asynchronous, after the scope loads but before startup runs.
				await waitForCallback(() => localeRead, 10, 3);
				await Zotero.Plugins.setBlockedPlugins(9999, [{ id: addon.id, versionRanges: [{}] }]);
				await waitForCallback(() => events.filter(x => x == 'shutdown').length == 2, 10, 3);
				assert.isTrue(addon.appDisabled);
				resume.resolve();
				await enabling;
				// AddonManager doesn't await the asynchronous onEnabling listener.
				await enablingSpy.firstCall.returnValue;
				assert.equal(events.filter(x => x == 'startup').length, 1);
			}
			finally {
				resume.resolve();
				await enabling;
				if (enablingSpy.called) await enablingSpy.firstCall.returnValue;
				enablingSpy.restore();
				resourceStub.restore();
			}
		});

		it("should not start a plugin twice when the startup blocklist unblocks it", async function () {
			var events = Zotero._pluginBlockingTestEvents = [];
			addon = await installTestPlugin({
				bootstrap: "function install() {}\n"
					+ "function startup() { Zotero._pluginBlockingTestEvents.push('startup'); }\n"
					+ "function shutdown() { Zotero._pluginBlockingTestEvents.push('shutdown'); }\n"
					+ "function uninstall() {}\n"
			});
			await waitForCallback(() => events.includes('startup'), 10, 3);
			await Zotero.Plugins.setBlockedPlugins(9999, [{ id: addon.id, versionRanges: [{}] }]);
			await waitForCallback(() => events.includes('shutdown'), 10, 3);
			var request = sinon.stub(Zotero.HTTP, 'request').resolves({
				responseText: JSON.stringify({ version: 10000, blockedPlugins: [] })
			});
			// init() registers an app shutdown listener
			var addShutdownListener = sinon.stub(Zotero, 'addShutdownListener');
			try {
				Zotero.Plugins.prefetchBlocklist();
				await Zotero.Plugins.init();
				await waitForCallback(() => events.filter(x => x == 'startup').length >= 2, 10, 3);
				assert.equal(events.filter(x => x == 'startup').length, 2);
			}
			finally {
				request.restore();
				addShutdownListener.restore();
			}
		});
	});

	describe("#updateBlocklistFromServer()", function () {
		var server;
		var response;

		beforeEach(function () {
			response = null;
			Zotero.HTTP.mock = sinon.FakeXMLHttpRequest;
			server = sinon.fakeServer.create();
			server.autoRespond = true;
			server.respond(function (req) {
				if (req.method != "GET" || req.url != ZOTERO_CONFIG.PLUGIN_BLOCKLIST_URL) {
					return;
				}
				if (!response) {
					req.respond(500, {}, "");
					return;
				}
				req.respond(
					200,
					{
						"Content-Type": "application/json"
					},
					JSON.stringify(response)
				);
			});
		});

		afterEach(async function () {
			Zotero.HTTP.mock = null;
			Zotero.Plugins._setBuiltInBlockedPlugins(0, []);
			await Zotero.Plugins.setBlockedPlugins(0, []);
		});

		// version must exceed the built-in list's version so the downloaded copy wins
		it("should block versions within a range in the downloaded list", async function () {
			response = {
				version: 9999,
				blockedPlugins: [
					{
						id: "test@example.com",
						versionRanges: [{ minVersion: "1.0", maxVersion: "2.0" }],
						reason: "Breaks things"
					}
				]
			};
			assert.isTrue(await Zotero.Plugins.updateBlocklistFromServer());

			assert.equal(
				Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"),
				"Breaks things"
			);
			assert.isFalse(Zotero.Plugins.getBlockedPluginReason("test@example.com", "0.9"));
			assert.isFalse(Zotero.Plugins.getBlockedPluginReason("test@example.com", "2.1"));
			assert.isFalse(Zotero.Plugins.getBlockedPluginReason("other@example.com", "1.5"));
		});

		it("should let a newer downloaded list unblock a plugin blocked by the built-in list", async function () {
			Zotero.Plugins._setBuiltInBlockedPlugins(1, [
				{ id: "test@example.com", versionRanges: [{ maxVersion: "2.0" }], reason: "Breaks things" }
			]);
			assert.isString(Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"));

			// A newer list that omits it takes over as a whole and unblocks it
			response = { version: 2, blockedPlugins: [] };
			await Zotero.Plugins.updateBlocklistFromServer();
			assert.isFalse(Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"));
		});

		it("shouldn't apply a downloaded list older than the built-in one", async function () {
			Zotero.Plugins._setBuiltInBlockedPlugins(2, []);
			response = {
				version: 1,
				blockedPlugins: [
					{
						id: "test@example.com",
						versionRanges: [{ maxVersion: "2.0" }],
						reason: "Breaks things"
					}
				]
			};
			await Zotero.Plugins.updateBlocklistFromServer();
			assert.isFalse(Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"));
		});

		it("should reject a list with invalid entries or version ranges", async function () {
			response = {
				version: 9999,
				blockedPlugins: [
					{
						id: "test@example.com",
						versionRanges: [{ maxVersion: "2.0" }],
						reason: "Breaks things"
					}
				]
			};
			await Zotero.Plugins.updateBlocklistFromServer();
			assert.isString(Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"));

			for (let blockedPlugins of [
				[{ id: "test@example.com", versionRanges: {} }],
				[{ id: "test@example.com", versionRanges: [[]] }],
				[{ id: "test@example.com", versionRanges: [{ maxVersion: 3 }] }],
				[{ versionRanges: [{}] }]
			]) {
				response = { version: 10000, blockedPlugins };
				assert.isFalse(await Zotero.Plugins.updateBlocklistFromServer());
				// The previous list remains in effect
				assert.isString(Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"));
				assert.isFalse(Zotero.Plugins.getBlockedPluginReason("test@example.com", "2.5"));
			}
		});

		it("should clear the list when a newer version omits an entry", async function () {
			response = {
				version: 9998,
				blockedPlugins: [
					{
						id: "test@example.com",
						versionRanges: [{ maxVersion: "2.0" }],
						reason: "Breaks things"
					}
				]
			};
			await Zotero.Plugins.updateBlocklistFromServer();
			assert.isString(Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"));

			response = { version: 9999, blockedPlugins: [] };
			await Zotero.Plugins.updateBlocklistFromServer();
			assert.isFalse(Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"));
		});

		it("should leave the list unchanged if the request fails", async function () {
			response = {
				version: 9999,
				blockedPlugins: [
					{
						id: "test@example.com",
						versionRanges: [{ maxVersion: "2.0" }],
						reason: "Breaks things"
					}
				]
			};
			await Zotero.Plugins.updateBlocklistFromServer();
			assert.isString(Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"));

			response = null;
			assert.isFalse(await Zotero.Plugins.updateBlocklistFromServer());
			assert.isString(Zotero.Plugins.getBlockedPluginReason("test@example.com", "1.5"));
		});
	});
});
