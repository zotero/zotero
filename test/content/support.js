var { Zotero } = ChromeUtils.importESModule("chrome://zotero/content/zotero.mjs");

// Useful "constants"
var sqlDateTimeRe = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
var isoDateTimeRe = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/;
var zoteroObjectKeyRe = /^[23456789ABCDEFGHIJKLMNPQRSTUVWXYZ]{8}$/; // based on Zotero.Utilities::generateObjectKey()
var browserWindowInitialized = false;

/**
 * Waits for a DOM event on the specified node. Returns a promise
 * resolved with the event.
 */
function waitForDOMEvent(target, event, capture) {
	var deferred = Zotero.Promise.defer();
	var func = function(ev) {
		target.removeEventListener(event, func, capture);
		deferred.resolve(ev);
	}
	target.addEventListener(event, func, capture);
	return deferred.promise;
}

/**
 * Waits for a DOM element's attribute(s) to change.
 * @param {HTMLElement} target DOM element
 * @param {string | string[]} attributes array of attributes to watch
 * @param {(newValue, oldValue) => boolean} callback called whenever attributes changes. return true to stop waiting
 */
async function waitForDOMAttributes(target, attributes, callback) {
	if (typeof attributes === "string") {
		attributes = [attributes];
	}
	let deferred = Zotero.Promise.defer();
	function handleMutation(mutations) {
		for (let mutation of mutations) {
			if (mutation.type === 'attributes') {
				let oldValue = mutation.oldValue;
				let newValue = mutation.target.getAttribute(mutation.attributeName);
				if (callback(newValue, oldValue)) {
					observer.disconnect();
					deferred.resolve();
					return;
				}
			}
		}
	}
	
	let observer = new MutationObserver(handleMutation);
	observer.observe(target, {
		attributes: true,
		attributeFilter: attributes,
		attributeOldValue: true,
	});

	await deferred.promise;
	observer.disconnect();
}

async function waitForRecognizer() {
	var win = await waitForWindow('chrome://zotero/content/progressQueueDialog.xhtml')
	// Wait for status to show as complete
	var completeStr = Zotero.getString("general.finished");
	while (win.document.getElementById("label").value != completeStr) {
		await Zotero.Promise.delay(20);
	}
	return win;
}

/**
 * Open a chrome window and return a promise for the window
 *
 * @return {Promise<ChromeWindow>}
 */
function loadWindow(winurl, argument) {
	var win = window.openDialog(winurl, "_blank", "chrome", argument);
	return waitForDOMEvent(win, "load").then(function() {
		return win;
	});
}

/**
 * Open a Zotero window and return a promise for the window
 *
 * @param {boolean} [enablePersist] Load persisted layout values, like pane collapse states
 * @return {Promise<ChromeWindow>}
 */
function loadZoteroWindow({ enablePersist } = {}) {
	if (!enablePersist) {
		Zotero.Prefs.clear('pane.persist');
	}
	
	var win = window.openDialog("chrome://zotero/content/zoteroPane.xhtml", "", "all,height=700,width=1000");
	return waitForDOMEvent(win, "load").then(function() {
		return new Zotero.Promise((resolve) => {
			if (!browserWindowInitialized) {
				setTimeout(function () {
					browserWindowInitialized = true;
					resolve(win);
				}, 1000);
				return;
			}
			resolve(win);
		});
	});
}

/**
 * Opens the Zotero pane and selects My Library. Returns the containing window.
 *
 * @param {Window} [win] - Existing window to use; if not specified, a new window is opened
 */
var loadZoteroPane = async function (win) {
	if (!win) {
		var win = await loadZoteroWindow();
	}
	Zotero.Prefs.clear('lastViewedFolder');
	
	while (true) {
		if (win.ZoteroPane && win.ZoteroPane.collectionsView) {
			break;
		}
		// A window restored with another tab selected loads its library tab only when it's shown
		if (win.Zotero_Tabs?.numTabs && !win.Zotero_Tabs.selectedIsLibrary) {
			win.Zotero_Tabs.selectLibraryTab();
		}
		Zotero.debug("Waiting for ZoteroPane initialization");
		await Zotero.Promise.delay(50);
	}
	
	await waitForItemsLoad(win, 0);
	
	return win;
};

/**
 * Close all of a window's tabs but its library tabs
 *
 * @param {ChromeWindow} [win]
 */
function closeItemTabs(win) {
	win = win || Zotero.getMainWindow();
	let tabs = win.Zotero_Tabs;
	let ids = tabs._tabs.filter(tab => !tabs.isLibraryTab(tab.id)).map(tab => tab.id);
	if (ids.length) {
		tabs.close(ids);
	}
}

/**
 * Bring the main window to the front, for tests that rely on focus (e.g., editable-text).
 */
async function activateZoteroPane() {
	let win = Zotero.getMainWindow();
	if (!win) {
		throw new Error('Main window is not open');
	}
	// If the window is already active, we're done.
	// The main window is active from the start on Linux, but opens in the
	// background on other platforms.
	if (Services.focus.activeWindow === win) {
		return;
	}
	let activatePromise = new Promise(
		resolve => win.addEventListener('activate', resolve, { once: true })
	);
	Zotero.Utilities.Internal.activate();
	Zotero.Utilities.Internal.activate(win);
	await activatePromise;
}

var loadPrefPane = async function (paneName) {
	var id = 'zotero-prefpane-' + paneName;
	var win = await loadWindow("chrome://zotero/content/preferences/preferences.xhtml", {
		pane: id
	});
	await win.Zotero_Preferences.waitForFirstPaneLoad();
	return win;
};


/**
 * Waits for a window with a specific URL to open. Returns a promise for the window, and
 * optionally passes the window to a callback immediately for use with modal dialogs,
 * which prevent async code from continuing
 */
function waitForWindow(uri, callback) {
	var deferred = Zotero.Promise.defer();
	var loadobserver = function(ev) {
		ev.originalTarget.removeEventListener("load", loadobserver, false);
		Zotero.debug("Window opened: " + ev.target.location.href);
		
		if (ev.target.location.href != uri) {
			Zotero.debug(`Ignoring window ${ev.target.location.href} in waitForWindow()`);
			return;
		}
		
		Services.ww.unregisterNotification(winobserver);
		var win = ev.target.documentGlobal;
		// Give window code time to run on load
		win.setTimeout(function () {
			if (callback) {
				try {
					// If callback returns a promise, wait for it
					let maybePromise = callback(win);
					if (maybePromise && maybePromise.then) {
						maybePromise.then(() => deferred.resolve(win)).catch(e => deferred.reject(e));
						return;
					}
				}
				catch (e) {
					Zotero.logError(e);
					win.close();
					deferred.reject(e);
					return;
				}
			}
			deferred.resolve(win);
		});
	};
	var winobserver = {"observe":function(subject, topic, data) {
		if(topic != "domwindowopened") return;
		subject.addEventListener("load", loadobserver, false);
	}};
	Services.ww.registerNotification(winobserver);
	return deferred.promise;
}

/**
 * Wait for an alert or confirmation dialog to pop up and then close it
 *
 * @param {Function} [onOpen] - Function that is passed the window and dialog once it is opened.
 *                              Can be used to make assertions on the dialog contents
 *                              (e.g., with dialog.document.documentElement.textContent)
 * @param {String} [button='accept'] - Button in dialog to press (e.g., 'cancel', 'extra1')
 * @return {Promise}
 */
function waitForDialog(onOpen, button='accept', url) {
	return waitForWindow(url || "chrome://global/content/commonDialog.xhtml", function (win) {
		var dialog = win.document.querySelector('dialog');
		var failure = false;
		if (onOpen) {
			try {
				onOpen(win, dialog);
			}
			catch (e) {
				failure = e;
			}
		}
		if (button === false) {
			if (failure) {
				throw failure;
			}
		}
		else if (button != 'cancel') {
			let deferred = Zotero.Promise.defer();
			function acceptWhenEnabled() {
				// Handle delayed buttons
				if (dialog.getButton(button).disabled) {
					win.setTimeout(function () {
						acceptWhenEnabled();
					}, 250);
				}
				else {
					dialog.getButton(button).click();
					if (failure) {
						deferred.reject(failure);
					}
					else {
						deferred.resolve();
					}
				}
			}
			acceptWhenEnabled();
			return deferred.promise;
		}
		else {
			dialog.getButton(button).click();
			if (failure) {
				throw failure;
			}
		}
	});
}

async function select(win, object) {
	if (object instanceof Zotero.Library) {
		return selectLibrary(win, object);
	}
	if (object instanceof Zotero.Collection) {
		return selectCollection(win, object);
	}
	if (object instanceof Zotero.Search) {
		return selectSearch(win, object);
	}
	if (object instanceof Zotero.Item) {
		return win.ZoteroPane.itemsView.selectItem(object.id);
	}
	throw new Error("Unknown object");
}

async function selectLibrary(win, libraryOrID = Zotero.Libraries.userLibraryID) {
	var libraryID = libraryOrID instanceof Zotero.Library ? libraryOrID.libraryID : libraryOrID;
	await win.ZoteroPane.collectionsView.selectLibrary(libraryID);
	await waitForItemsLoad(win);
}

async function selectCollection(win, collectionOrID) {
	var collectionID = collectionOrID instanceof Zotero.Collection ? collectionOrID.id : collectionOrID;
	await win.ZoteroPane.collectionsView.selectCollection(collectionID);
	await waitForItemsLoad(win);
}

async function selectSearch(win, searchOrID) {
	var searchID = searchOrID instanceof Zotero.Search ? searchOrID.id : searchOrID;
	await win.ZoteroPane.collectionsView.selectSearch(searchID);
	await waitForItemsLoad(win);
}

async function selectTrash(win, libraryID = Zotero.Libraries.userLibraryID) {
	await win.ZoteroPane.collectionsView.selectTrash(libraryID);
	await waitForItemsLoad(win);
}

var waitForItemsLoad = async function (win, collectionRowToSelect) {
	var zp = win.ZoteroPane;
	var cv = zp.collectionsView;
	
	await cv.waitForLoad();
	if (collectionRowToSelect !== undefined) {
		await cv.selectWait(collectionRowToSelect);
	}
	await zp.itemsView.waitForLoad();
};

/**
 * Return a promise that resolves once the tag selector has updated
 *
 * Some operations result in two tag selector updates, one from the notify() and another from
 * onItemViewChanged(). Pass 2 for numUpdates to wait for both.
 */
var waitForTagSelector = function (win, numUpdates = 1) {
	var updates = 0;
	
	var zp = win.ZoteroPane;
	var deferred = Zotero.Promise.defer();
	if (zp.tagSelectorShown()) {
		let tagSelector = zp.tagSelector;
		let componentDidUpdate = tagSelector.componentDidUpdate;
		tagSelector.componentDidUpdate = function () {
			updates++;
			if (updates == numUpdates) {
				deferred.resolve();
				tagSelector.componentDidUpdate = componentDidUpdate;
			}
			if (typeof componentDidUpdate == 'function') {
				componentDidUpdate.call(this, arguments);
			}
		}
	}
	else {
		deferred.resolve();
	}
	return deferred.promise;
};

var waitForCollectionTree = function(win) {
	let cv = win.ZoteroPane.collectionsView;
	return cv._waitForEvent('refresh');
}

/**
 * Waits for a single item event. Returns a promise for the item ID(s).
 */
function waitForItemEvent(event) {
	return waitForNotifierEvent(event, 'item').then(x => x.ids);
}

/**
 * Wait for a single notifier event and return a promise for the data
 *
 * Tests run after all other handlers (priority 200, since handlers are 100 by default, file renaming is 150)
 */
function waitForNotifierEvent(event, type) {
	if (!event) throw new Error("event not provided");
	
	var deferred = Zotero.Promise.defer();
	var notifierID = Zotero.Notifier.registerObserver({notify:function (ev, type, ids, extraData) {
		if(ev == event) {
			Zotero.Notifier.unregisterObserver(notifierID);
			deferred.resolve({
				ids: ids,
				extraData: extraData
			});
		}
	}}, [type], 'test', 200);
	return deferred.promise;
}

async function waitForPrefsChange(key, global) {
	var deferred = Zotero.Promise.defer();
	let observerID;
	var observer = function() {
		Zotero.Prefs.unregisterObserver(observerID);
		deferred.resolve();
	};
	observerID = Zotero.Prefs.registerObserver(key, observer, global);
	return deferred.promise;
}

/**
 * Hang tests for manual inspection
 */
async function pause(thisObj) {
	thisObj.timeout(100000000);
	await Zotero.Promise.delay(100000000);
}

/**
 * Looks for windows with a specific URL.
 */
function getWindows(uri) {
	var enumerator = Services.wm.getEnumerator(null);
	var wins = [];
	while(enumerator.hasMoreElements()) {
		var win = enumerator.getNext();
		if(win.location == uri) {
			wins.push(win);
		}
	}
	return wins;
}

/**
 * Resolve a promise when a specified callback returns true. interval
 * specifies the interval between checks. timeout specifies when we
 * should assume failure.
 */
function waitForCallback(cb, interval, timeout) {
	var deferred = Zotero.Promise.defer();
	if(interval === undefined) interval = 100;
	if(timeout === undefined) timeout = 10000;
	var start = Date.now();
	var id = setInterval(function() {
		var success = cb();
		if(success) {
			clearInterval(id);
			deferred.resolve(success);
		} else if(Date.now() - start > timeout*1000) {
			clearInterval(id);
			deferred.reject(new Error("Promise timed out: " + cb.toString()));
		}
	}, interval);
	return deferred.promise;
}


async function delay(ms) {
	return Zotero.Promise.delay(ms);
}

async function waitForFrame() {
	return waitNoLongerThan(new Promise((resolve) => {
		requestAnimationFrame(resolve);
	}), 30);
}

async function waitForFrames(n) {
	for (let i = 0; i < n; i++) {
		await waitForFrame();
	}
}

async function waitNoLongerThan(promise, ms = 1000) {
	return Promise.race([
		promise,
		Zotero.Promise.delay(ms)
	]);
}

async function waitForScrollToPane(itemDetails, paneID) {
	await itemDetails._renderPromise;
	await itemDetails.scrollToPane(paneID, "instant");
	// Wait for some frames or up to 150ms to ensure the pane is visible
	await waitForFrames(5);
}

/**
 * Get the element of a tree row, scrolling the row into view first, since rows outside the
 * viewport of a virtualized tree have no element
 *
 * @param {LibraryTree} view
 * @param {Number} row
 * @return {Element}
 */
function getVisibleRowElement(view, row) {
	view.ensureRowIsVisible(row);
	return view.tree.getRowElement(row);
}

function clickOnItemsRow(win, itemsView, row) {
	itemsView._treebox.scrollToRow(row);
	let elem = itemsView.domEl.querySelector(`#${itemsView.id}-row-${row}`);
	elem.dispatchEvent(new MouseEvent('mousedown', { bubbles: true, button: 0 }));
	elem.dispatchEvent(new MouseEvent('mouseup', { bubbles: true, button: 0 }));
}


/**
 * Synchronous inflate
 */
function gunzip(gzdata) {
	return pako.inflate(gzdata, { to: 'string' });
}


/**
 * Get a default group used by all tests that want one, creating one if necessary
 */
var _defaultGroup;
var getGroup = function () {
	// Cleared in resetDB()
	if (_defaultGroup) {
		return _defaultGroup;
	}
	return _defaultGroup = createGroup({
		name: "My Group"
	});
};


var createGroup = async function (props = {}) {
	// Creating a group item requires the current user to be set and in the users table
	let currentUserID = Zotero.Users.getCurrentUserID();
	if (!currentUserID) {
		await Zotero.Users.setCurrentUserID(1);
		currentUserID = 1;
	}
	if (!Zotero.Users.getName(currentUserID)) {
		await Zotero.Users.setName(currentUserID, 'Name');
	}
	
	var group = new Zotero.Group;
	group.id = props.id || Zotero.Utilities.rand(10000, 1000000);
	group.name = props.name || "Test " + Zotero.Utilities.randomString();
	group.description = props.description || "";
	group.editable = props.editable === undefined ? true : props.editable;
	group.filesEditable = props.filesEditable === undefined ? true : props.filesEditable;
	group.version = props.version === undefined ? Zotero.Utilities.rand(1000, 10000) : props.version;
	if (props.libraryVersion) {
		group.libraryVersion = props.libraryVersion;
	}
	group.archived = props.archived === undefined ? false : props.archived;
	await group.saveTx();
	return group;
};

var createFeed = async function (props = {}) {
	var feed = new Zotero.Feed;
	feed.name = props.name || "Test " + Zotero.Utilities.randomString();
	feed.description = props.description || "";
	feed.url = props.url || 'http://www.' + Zotero.Utilities.randomString() + '.com/feed.rss';
	feed.refreshInterval = props.refreshInterval || 12;
	feed.cleanupReadAfter = props.cleanupReadAfter || 2;
	feed.cleanupUnreadAfter = props.cleanupUnreadAfter || 30;
	await feed.saveTx(props.saveOptions);
	return feed;
};

var clearFeeds = async function () {
	let feeds = Zotero.Feeds.getAll();
	for (let i=0; i<feeds.length; i++) {
		await feeds[i].eraseTx();
	}
};

//
// Data objects
//
/**
 * @param {String} objectType - 'collection', 'item', 'search'
 * @param {Object} [params]
 * @param {Integer} [params.libraryID]
 * @param {String} [params.itemType] - Item type
 * @param {String} [params.title] - Item title
 * @param {Boolean} [params.setTitle] - Assign a random item title
 * @param {String} [params.name] - Collection/search name
 * @param {Integer} [params.parentID]
 * @param {String} [params.parentKey]
 * @param {Boolean} [params.synced]
 * @param {Integer} [params.version]
 * @param {Boolean} [params.deleted]
 * @param {Integer} [params.dateAdded] - Allowed for items
 * @param {Integer} [params.dateModified] - Allowed for items
 */
function createUnsavedDataObject(objectType, params = {}) {
	if (!objectType) {
		throw new Error("Object type not provided");
	}
	
	var allowedParams = ['libraryID', 'parentID', 'parentKey', 'synced', 'version', 'deleted'];
	
	var itemType;
	if (objectType == 'item' || objectType == 'feedItem') {
		itemType = params.itemType || 'book';
		allowedParams.push('dateAdded', 'dateModified');
	}
	if (objectType == 'item') {
		allowedParams.push('inPublications');
	}
	if (objectType == 'feedItem') {
		params.guid = params.guid || Zotero.randomString();
		allowedParams.push('guid');
	}
	
	var obj = new Zotero[Zotero.Utilities.capitalize(objectType)](itemType);
	if (params.libraryID) {
		obj.libraryID = params.libraryID;
	}
	
	switch (objectType) {
	case 'item':
	case 'feedItem':
		if (params.parentItemID) {
			params.parentID = params.parentItemID;
			delete params.parentItemID;
		}
		if (params.title !== undefined || params.setTitle) {
			obj.setField('title', params.title !== undefined ? params.title : Zotero.Utilities.randomString());
		}
		if (params.creators !== undefined) {
			obj.setCreators(params.creators);
		}
		if (params.collections !== undefined) {
			obj.setCollections(params.collections);
		}
		if (params.tags !== undefined) {
			obj.setTags(params.tags);
		}
		if (params.note !== undefined) {
			obj.setNote(params.note);
		}
		break;
	
	case 'collection':
	case 'search':
		obj.name = params.name !== undefined ? params.name : Zotero.Utilities.randomString();
		break;
	}
	
	if (objectType == 'search') {
		obj.addCondition('title', 'contains', Zotero.Utilities.randomString());
		obj.addCondition('title', 'isNot', Zotero.Utilities.randomString());
	}
	
	Zotero.Utilities.Internal.assignProps(obj, params, allowedParams);
	
	return obj;
}

async function createDataObject(objectType, params = {}, saveOptions) {
	var obj = createUnsavedDataObject(objectType, params);
	var options = {
		skipSelect: (objectType == 'item' || objectType == 'feedItem') ? false : true
	};
	await obj.saveTx(Object.assign(options, saveOptions));
	return obj;
}

function getNameProperty(objectType) {
	return objectType == 'item' ? 'title' : 'name';
}

var modifyDataObject = function (obj, params = {}, saveOptions) {
	switch (obj.objectType) {
	case 'item':
		obj.setField(
			'title',
			params.title !== undefined ? params.title : Zotero.Utilities.randomString()
		);
		break;
	
	default:
		obj.name = params.name !== undefined ? params.name : Zotero.Utilities.randomString();
	}
	return obj.save({ tx: true, ...saveOptions });
};

/**
 * Return a promise for the error thrown by a promise, or false if none
 */
async function getPromiseError(promise) {
	try {
		await promise;
	}
	catch (e) {
		return e;
	}
	return false;
}

/**
 * Run the given function within a DB transaction that is rolled back at the end,
 * for testing rollback handling
 *
 * The function runs within the transaction, so it must use save() rather than saveTx().
 *
 * @param {Function} fn
 * @param {Object} [options] - Options to pass to Zotero.DB.executeTransaction()
 * @return {Promise} - Return value of the passed function
 */
async function executeTransactionWithForcedRollback(fn, options) {
	var result;
	var forcedError = new Error("Forced rollback");
	try {
		await Zotero.DB.executeTransaction(async function () {
			result = await fn();
			throw forcedError;
		}, options);
	}
	catch (e) {
		if (e !== forcedError) {
			throw e;
		}
	}
	return result;
}

/**
 * Returns the nsIFile corresponding to the test data directory
 * (i.e., test/tests/data)
 */
function getTestDataDirectory() {
	var file = Zotero.File.pathToFile(Zotero.resourcesDir);
	file.append('tests');
	file.append('data');
	return file;
}

function getTestDataUrl(path) {
	path = path.split('/');
	if (path[0].length == 0) {
		path.splice(0, 1);
	}
	return "resource://zotero-unit-tests/data/" + path.join('/');
}

/**
 * Returns an absolute path to an empty temporary directory
 */
var getTempDirectory = async function getTempDirectory() {
	let path,
		attempts = 3,
		zoteroTmpDirPath = Zotero.getTempDirectory().path;
	while (attempts--) {
		path = PathUtils.join(zoteroTmpDirPath, Zotero.Utilities.randomString());
		try {
			await IOUtils.makeDirectory(path, { ignoreExisting: false });
			break;
		} catch (e) {
			if (!attempts) throw e; // Throw on last attempt
		}
	}
	
	return path;
};

var removeDir = async function (dir) {
	// OS.File.DirectoryIterator, used by OS.File.removeDir(), isn't reliable on Travis,
	// returning entry.isDir == false for subdirectories, so use nsIFile instead
	//yield OS.File.removeDir(zipDir);
	dir = Zotero.File.pathToFile(dir);
	if (dir.exists()) {
		dir.remove(true);
	}
};

/**
 * Resets the Zotero DB and restarts Zotero. Returns a promise resolved
 * when this finishes.
 *
 * @param {Object} [options] - Initialization options, as passed to Zotero.init(), overriding
 *                             any that were set at startup
 * @param {Object} [options.prefs] - Prefs to set for the reinitialization, overriding the
 *     test-runner defaults. Cleared by the global afterEach().
 */
async function resetDB(options = {}) {
	resetPrefs();
	
	if (options.prefs) {
		for (let key in options.prefs) {
			Zotero.Prefs.set(key, options.prefs[key]);
		}
	}
	
	if (options.thisArg) {
		options.thisArg.timeout(60000);
	}
	var db = Zotero.DataDirectory.getDatabase();
	await Zotero.reinit(
		async function () {
			// Extract a zipped DB file into place as the initial DB
			if (options.dbFile && options.dbFile.endsWith('.zip')) {
				let zipReader = Components.classes['@mozilla.org/libjar/zip-reader;1']
					.createInstance(Components.interfaces.nsIZipReader);
				zipReader.open(Zotero.File.pathToFile(options.dbFile));
				zipReader.extract('zotero.sqlite', Zotero.File.pathToFile(db));
				zipReader.close();
			}
			// Otherwise swap in the initial copy we made of the DB, or an alternative non-zip file
			// if given
			else {
				await IOUtils.copy(options.dbFile || db + '-test-template', db);
			}
			_defaultGroup = null;
		},
		options
	);
	await Zotero.Schema.schemaUpdatePromise;
	if (TestOptions.mcpBinDir) {
		Zotero.MCP.getBinDir = () => TestOptions.mcpBinDir;
	}
}

/**
 * Lightweight alternative to resetDB() that clears user data and sync state without doing a full
 * Zotero shutdown/reinit cycle. Uses application APIs where possible to keep in-memory caches
 * consistent.
 *
 * This is much faster than resetDB() because it avoids reloading all JS files and reinitializing
 * the entire Zotero context. It's suitable for tests that need a clean data state (no items,
 * collections, searches, or sync state) but don't need a completely fresh Zotero instance.
 */
async function resetData() {
	resetPrefs();

	// Erase group and feed libraries (cascades to their items, collections, etc.)
	for (let group of Zotero.Groups.getAll()) {
		await group.eraseTx({ skipDeleteLog: true });
	}
	for (let feed of Zotero.Feeds.getAll()) {
		await feed.eraseTx({ skipDeleteLog: true });
	}
	_defaultGroup = null;

	let userLibraryID = Zotero.Libraries.userLibraryID;

	// Erase all objects in user library using application APIs so caches stay consistent.
	// Top-level items first (children are erased automatically), then collections, then searches.
	await Zotero.DB.executeTransaction(async function () {
		let eraseOptions = { skipDeleteLog: true };
		for (let item of (await Zotero.Items.getAll(userLibraryID, true, true))) {
			await item.erase(eraseOptions);
		}
		for (let collection of Zotero.Collections.getByLibrary(userLibraryID, false, true)) {
			if (!collection.parentID) {
				await collection.erase(eraseOptions);
			}
		}
		for (let search of (await Zotero.Searches.getAll(userLibraryID))) {
			await search.erase(eraseOptions);
		}

		// Clear synced settings
		let sql = "SELECT setting FROM syncedSettings WHERE libraryID=?";
		let settings = await Zotero.DB.columnQueryAsync(sql, userLibraryID);
		for (let setting of settings) {
			await Zotero.SyncedSettings.clear(userLibraryID, setting, { skipDeleteLog: true });
		}

		// Clear sync-specific tables
		await Zotero.Sync.Data.Local.clearCacheForLibrary(userLibraryID);
		await Zotero.Sync.Data.Local.clearQueueForLibrary(userLibraryID);

		// Clear fulltext and last-sync version entries
		await Zotero.DB.queryAsync(
			"DELETE FROM version WHERE schema IN (?, 'lastsync')",
			"fulltext_" + userLibraryID
		);

		// Clear orphaned shared tables (items are gone but value rows remain)
		await Zotero.DB.queryAsync("DELETE FROM tags");
		await Zotero.DB.queryAsync("DELETE FROM creators");

		// Clear account settings so Users.init() resets its private state
		await Zotero.DB.queryAsync(
			"DELETE FROM settings WHERE setting='account' AND key IN ('userID', 'libraryID', 'username')"
		);
		await Zotero.DB.queryAsync("DELETE FROM users");

		// Reset library version
		await Zotero.DB.queryAsync(
			"UPDATE libraries SET version=0, storageVersion=0, lastSync=0 WHERE libraryID=?",
			userLibraryID
		);
	});

	// Clear delete logs
	await Zotero.Sync.Data.Local.clearDeleteLogForLibrary(userLibraryID);
	await Zotero.DB.queryAsync("DELETE FROM storageDeleteLog WHERE libraryID=?", userLibraryID);

	// Reload caches from DB
	await Zotero.Libraries.init();
	await Zotero.Users.init();
	await Zotero.Tags.init();
	await Zotero.Creators.init();
	await Zotero.SyncedSettings.loadAll(userLibraryID);
	await Zotero.Sync.Data.Local.init();
}

/**
 * Equivalent to JSON.stringify, except that object properties are stringified
 * in a sorted order.
 */
function stableStringify(obj) {
	return JSON.stringify(obj, function(k, v) {
		if (v && typeof v == "object" && !Array.isArray(v)) {
			let o = {},
			    keys = Object.keys(v).sort();
			for (let i = 0; i < keys.length; i++) {
				o[keys[i]] = v[keys[i]];
			}
			return o;
		}
		return v;
	}, "\t");
}

/**
 * Loads specified sample data from file
 */
function loadSampleData(dataName) {
	let data = Zotero.File.getContentsFromURL('resource://zotero-unit-tests/data/' + dataName + '.js');
	return JSON.parse(data);
}

/**
 * Generates sample item data that is stored in data/sampleItemData.js
 */
function generateAllTypesAndFieldsData() {
	let data = {};
	let itemTypes = Zotero.ItemTypes.getTypes();
	// For most fields, use the field name as the value, but this doesn't
	// work well for some fields that expect values in certain formats
	let specialValues = {
		date: '1999-12-31',
		filingDate: '2000-01-02',
		accessDate: '1997-06-13T23:59:58Z',
		number: 3,
		numPages: 4,
		issue: 5,
		volume: 6,
		numberOfVolumes: 7,
		edition: 8,
		seriesNumber: 9,
		ISBN: '978-1-234-56789-7',
		ISSN: '1234-5679',
		url: 'http://www.example.com',
		pages: '1-10',
		DOI: '10.1234/example.doi',
		runningTime: '1:22:33',
		language: 'en-US'
	};
	
	// Item types that should not be included in sample data
	let excludeItemTypes = ['note', 'attachment', 'annotation'];
	
	for (let i = 0; i < itemTypes.length; i++) {
		if (excludeItemTypes.indexOf(itemTypes[i].name) != -1) continue;
		
		let itemFields = data[itemTypes[i].name] = {
			itemType: itemTypes[i].name
		};
		
		let fields = Zotero.ItemFields.getItemTypeFields(itemTypes[i].id);
		for (let j = 0; j < fields.length; j++) {
			let field = fields[j];
			field = Zotero.ItemFields.getBaseIDFromTypeAndField(itemTypes[i].id, field) || field;
			
			let name = Zotero.ItemFields.getName(field),
				value;
			
			// Use field name as field value
			if (specialValues[name]) {
				value = specialValues[name];
			} else {
				value = name.charAt(0).toUpperCase() + name.substr(1);
				// Make it look nice (sentence case)
				value = value.replace(/([a-z])([A-Z])/g, '$1 $2')
					.replace(/ [A-Z](?![A-Z])/g, m => m.toLowerCase()); // not all-caps words
			}
			
			itemFields[name] = value;
		}
		
		let creatorTypes = Zotero.CreatorTypes.getTypesForItemType(itemTypes[i].id),
			creators = itemFields.creators = [];
		for (let j = 0; j < creatorTypes.length; j++) {
			let typeName = creatorTypes[j].name;
			creators.push({
				creatorType: typeName,
				firstName: typeName + 'First',
				lastName: typeName + 'Last'
			});
		}
		
		// Also add a single-field mode author, which is valid for all types
		let primaryCreatorType = Zotero.CreatorTypes.getName(
			Zotero.CreatorTypes.getPrimaryIDForType(itemTypes[i].id)
		);
		creators.push({
			creatorType: primaryCreatorType,
			lastName: 'Institutional Author',
			fieldMode: 1
		});
	}
	
	return data;
}

/**
 * Populates the database with sample items
 * The field values should be in the form exactly as they would appear in Zotero
 */
function populateDBWithSampleData(data) {
	return Zotero.DB.executeTransaction(async function () {
		for (let itemName in data) {
			let item = data[itemName];
			let zItem = new Zotero.Item;
			zItem.fromJSON(item);
			item.id = await zItem.save();
		}

		return data;
	});
}

var generateItemJSONData = async function generateItemJSONData(options, currentData) {
	let items = await populateDBWithSampleData(loadSampleData('allTypesAndFields')),
		jsonData = {};
	
	for (let itemName in items) {
		let zItem = await Zotero.Items.getAsync(items[itemName].id);
		jsonData[itemName] = zItem.toJSON(options || {});

		// Don't replace some fields that _always_ change (e.g. item keys)
		// as long as it follows expected format
		// This makes it easier to generate more meaningful diffs
		if (!currentData || !currentData[itemName]) continue;
		
		for (let field in jsonData[itemName]) {
			let oldVal = currentData[itemName][field];
			if (!oldVal) continue;
			
			let val = jsonData[itemName][field];
			switch (field) {
				case 'dateAdded':
				case 'dateModified':
					if (!isoDateTimeRe.test(oldVal) || !isoDateTimeRe.test(val)) continue;
				break;
				case 'key':
					if (!zoteroObjectKeyRe.test(oldVal) || !zoteroObjectKeyRe.test(val)) continue;
				break;
				default:
					continue;
			}
			
			jsonData[itemName][field] = oldVal;
		}
	}
	
	return jsonData;
};

var generateCiteProcJSExportData = async function generateCiteProcJSExportData(currentData) {
	let items = await populateDBWithSampleData(loadSampleData('allTypesAndFields')),
		cslExportData = {};
	
	for (let itemName in items) {
		let zItem = await Zotero.Items.getAsync(items[itemName].id);
		cslExportData[itemName] = Zotero.Cite.System.prototype.retrieveItem(zItem);
		
		if (!currentData || !currentData[itemName]) continue;
		
		// Don't replace id as long as it follows expected format
		if (Number.isInteger(currentData[itemName].id)
			&& Number.isInteger(cslExportData[itemName].id)
		) {
			cslExportData[itemName].id = currentData[itemName].id;
		}
	}
	
	return cslExportData;
};

var generateTranslatorExportData = async function generateTranslatorExportData(legacy, currentData) {
	let items = await populateDBWithSampleData(loadSampleData('allTypesAndFields')),
		translatorExportData = {};
	
	let itemGetter = new Zotero.Translate.ItemGetter();
	itemGetter.legacy = !!legacy;
	
	for (let itemName in items) {
		let zItem = await Zotero.Items.getAsync(items[itemName].id);
		itemGetter._itemsLeft = [zItem];
		translatorExportData[itemName] = itemGetter.nextItem();
		
		// Don't replace some fields that _always_ change (e.g. item keys)
		if (!currentData || !currentData[itemName]) continue;
		
		// For simplicity, be more lenient than for item key
		let uriRe = /^http:\/\/zotero\.org\/users\/local\/\w{8}\/items\/\w{8}$/;
		let itemIDRe = /^\d+$/;
		for (let field in translatorExportData[itemName]) {
			let oldVal = currentData[itemName][field];
			if (!oldVal) continue;
			
			let val = translatorExportData[itemName][field];
			switch (field) {
				case 'uri':
					if (!uriRe.test(oldVal) || !uriRe.test(val)) continue;
				break;
				case 'itemID':
					if (!itemIDRe.test(oldVal) || !itemIDRe.test(val)) continue;
				break;
				case 'key':
					if (!zoteroObjectKeyRe.test(oldVal) || !zoteroObjectKeyRe.test(val)) continue;
				break;
				case 'dateAdded':
				case 'dateModified':
					if (legacy) {
						if (!sqlDateTimeRe.test(oldVal) || !sqlDateTimeRe.test(val)) continue;
					} else {
						if (!isoDateTimeRe.test(oldVal) || !isoDateTimeRe.test(val)) continue;
					}
				break;
				default:
					continue;
			}
			
			translatorExportData[itemName][field] = oldVal;
		}
	}
	
	return translatorExportData;
};


/**
 * Fail the current suite or test right away when bundled translators and styles weren't installed
 * (runtests.sh -b)
 *
 * Call from a before() hook for a whole suite, or at the start of an it().
 */
function requireBundledFiles() {
	// Check the command-line option rather than Zotero.skipBundledFiles, which resetDB() can
	// also set
	let { CommandLineOptions } = ChromeUtils.importESModule(
		"chrome://zotero/content/modules/commandLineOptions.mjs"
	);
	if (CommandLineOptions.skipBundledFiles) {
		throw new Error("Requires bundled translators and styles -- rerun without -b");
	}
}

/**
 * Build a dummy translator that can be passed to Zotero.Translate
 */
function buildDummyTranslator(translatorType, code, info={}) {
	const TRANSLATOR_TYPES = {"import":1, "export":2, "web":4, "search":8};
	info = Object.assign({
		"translatorID":"dummy-translator",
		"translatorType": Number.isInteger(translatorType) ? translatorType : TRANSLATOR_TYPES[translatorType],
		"label":"Dummy Translator",
		"creator":"Simon Kornblith",
		"target":"",
		"priority":100,
		"browserSupport":"g",
		"inRepository":false,
		"lastUpdated":"0000-00-00 00:00:00",
	}, info);
	let translator = new Zotero.Translator(info);
	translator.code = JSON.stringify(info) + "\n" + code;
	return translator;
}


/**
 * Imports an attachment from a test file.
 * @param {string} filename - The filename to import (in data directory)
 * @return {Promise<Zotero.Item>}
 */
function importFileAttachment(filename, options = {}) {
	let file = getTestDataDirectory();
	filename.split('/').forEach((part) => file.append(part));
	let importOptions = {
		file,
		parentItemID: options.parentID,
	};
	Object.assign(importOptions, options);
	// If the caller didn't pass anything as title (null counts as something),
	// override default Zotero.Attachments.importFromFile() behavior - don't
	// set the title based on the attachment type and existing attachments,
	// just use the extension-less leafName. Makes titles deterministic and not
	// dependent on existing attachments, which is better for tests.
	if (importOptions.title === undefined) {
		importOptions.title = file.leafName.replace(/\.[^.]+$/, '');
	}
	return Zotero.Attachments.importFromFile(importOptions);
}


function importTextAttachment(parentItem, options = {}) {
	return importFileAttachment('test.txt', {
		contentType: 'text/plain',
		charset: 'utf-8',
		libraryID: options.libraryID,
		parentID: parentItem ? parentItem.id : null,
		title: options.title
	});
}


function importHTMLAttachment(parentItem, options = {}) {
	return importFileAttachment('test.html', {
		contentType: 'text/html',
		charset: 'utf-8',
		libraryID: options.libraryID,
		parentID: parentItem ? parentItem.id : null,
		title: options.title
	});
}


function importSnapshotAttachment(parentItem, options = {}) {
	let file = getTestDataDirectory();
	file.append('test.html');
	return Zotero.Attachments.importSnapshotFromFile({
		title: options.title || 'Snapshot',
		url: 'http://example.com',
		file,
		contentType: 'text/html',
		charset: 'utf-8',
		libraryID: options.libraryID,
		parentItemID: parentItem ? parentItem.id : null,
	});
}


async function importPDFAttachment(parentItem, options = {}) {
	var attachment = await importFileAttachment(
		'test.pdf',
		{
			contentType: 'application/pdf',
			libraryID: options.libraryID,
			parentID: parentItem ? parentItem.id : null,
			title: options.title
		}
	);
	return attachment;
}


async function createAnnotation(type, parentItem, options = {}) {
	var annotation = new Zotero.Item('annotation');
	annotation.libraryID = parentItem.libraryID;
	if (options.version != undefined) {
		annotation.version = options.version;
	}
	annotation.parentID = parentItem.id;
	annotation.annotationType = type;
	if (type == 'highlight') {
		annotation.annotationText = Zotero.Utilities.randomString();
	}
	if (options.comment !== undefined) {
		annotation.annotationComment = options.comment;
	}
	else {
		annotation.annotationComment = Zotero.Utilities.randomString();
	}
	annotation.annotationColor = '#ffd400';
	var page = Zotero.Utilities.rand(1, 100);
	annotation.annotationPageLabel = `${page}`;
	page = page.toString().padStart(5, '0');
	switch (parentItem.attachmentReaderType) {
		case 'pdf':
			var pos = Zotero.Utilities.rand(1, 10000).toString().padStart(6, '0');
			annotation.annotationSortIndex = `${page}|${pos}|00000`;
			annotation.annotationPosition = JSON.stringify({
				pageIndex: 123,
				rects: [
					[314.4, 412.8, 556.2, 609.6]
				]
			});
			break;
		case 'epub':
			var pos1 = Zotero.Utilities.rand(1, 10000).toString().padStart(5, '0');
			var pos2 = Zotero.Utilities.rand(1, 10000).toString().padStart(8, '0');
			annotation.annotationSortIndex = `${pos1}|${pos2}`;
			annotation.annotationPosition = JSON.stringify({
				type: 'FragmentSelector',
				conformsTo: 'http://www.idpf.org/epub/linking/cfi/epub-cfi.html',
				value: 'epubcfi(/0)',
			});
			break;
		case 'snapshot':
			annotation.annotationSortIndex = Zotero.Utilities.rand(1, 10000).toString().padStart(7, '0');
			annotation.annotationPosition = JSON.stringify({
				type: 'CssSelector',
				value: 'body',
			});
			break;
		default:
			throw new Error(`Unknown attachmentReaderType: ${parentItem.attachmentReaderType}`);
	}
	if (options.createdByUserID) {
		annotation.createdByUserID = options.createdByUserID;
	}
	if (options.isExternal) {
		annotation.annotationIsExternal = options.isExternal;
	}
	if (options.tags) {
		annotation.setTags(options.tags);
	}
	if (options.synced !== undefined) {
		annotation.synced = options.synced;
	}
	await annotation.saveTx({
		skipEditCheck: true
	});
	return annotation;
}


async function createEmbeddedImage(parentItem, options = {}) {
	var attachment = await Zotero.Attachments.importEmbeddedImage({
		blob: await File.createFromFileName(
			PathUtils.join(getTestDataDirectory().path, 'test.png')
		),
		parentItemID: parentItem.id
	});
	if (options.tags) {
		attachment.setTags(options.tags);
		await attachment.saveTx(options.saveOptions);
	}
	return attachment;
}


async function getImageBlob() {
	var path = PathUtils.join(getTestDataDirectory().path, 'test.png');
	var imageData = await Zotero.File.getBinaryContentsAsync(path);
	var array = new Uint8Array(imageData.length);
	for (let i = 0; i < imageData.length; i++) {
		array[i] = imageData.charCodeAt(i);
	}
	return new Blob([array], { type: 'image/png' });
}


/**
 * Build a plugin XPI and install it via the addon manager
 *
 * @param {Object} [options]
 * @param {String} [options.id]
 * @param {String} [options.name]
 * @param {String} [options.version]
 * @param {String} [options.strictMaxVersion]
 * @param {String} [options.bootstrap] - Contents of bootstrap.js
 * @param {Object<String, String>} [options.files] - Additional files, keyed by relative path
 * @return {Promise<AddonWrapper>}
 */
async function installTestPlugin(options = {}) {
	var { AddonManager } = ChromeUtils.importESModule("resource://gre/modules/AddonManager.sys.mjs");
	var xpiPath = await createTestPluginXPI(options);
	var install = await AddonManager.getInstallForFile(
		Zotero.File.pathToFile(xpiPath),
		'application/x-xpinstall'
	);
	return install.install();
}


/**
 * Build a plugin XPI
 *
 * @param {Object} [options] - See installTestPlugin()
 * @return {Promise<String>} - Path of the XPI
 */
async function createTestPluginXPI(options = {}) {
	/* eslint-disable camelcase */
	var manifest = {
		manifest_version: 2,
		name: options.name || 'Test Plugin',
		version: options.version || '1.0',
		applications: {
			zotero: {
				id: options.id || 'test-' + Zotero.Utilities.randomString(6).toLowerCase() + '@zotero.org',
				update_url: 'https://www.zotero.org/tests/update.json',
				strict_min_version: '6.999',
				strict_max_version: options.strictMaxVersion || '999.*'
			}
		}
	};
	/* eslint-enable camelcase */
	var dir = await getTempDirectory();
	await IOUtils.writeUTF8(PathUtils.join(dir, 'manifest.json'), JSON.stringify(manifest));
	await IOUtils.writeUTF8(
		PathUtils.join(dir, 'bootstrap.js'),
		options.bootstrap
			|| 'function install() {}\n'
				+ 'function startup() {}\n'
				+ 'function shutdown() {}\n'
				+ 'function uninstall() {}\n'
	);
	for (let [name, contents] of Object.entries(options.files || {})) {
		let path = PathUtils.join(dir, ...name.split('/'));
		await IOUtils.makeDirectory(PathUtils.parent(path), { createAncestors: true });
		await IOUtils.writeUTF8(path, contents);
	}
	var xpiPath = dir + '.xpi';
	await Zotero.File.zipDirectory(dir, xpiPath);
	return xpiPath;
}


/**
 * Sets the fake XHR server to response to a given response
 *
 * @param {Object} server - Sinon FakeXMLHttpRequest server
 * @param {Object|String} response - Dot-separated path to predefined response in responses
 *                                   object (e.g., keyInfo.fullAccess) or a JSON object
 *                                   that defines the response
 * @param {Object} responses - Predefined responses
 */
function setHTTPResponse(server, baseURL, response, responses, username, password) {
	if (typeof response == 'string') {
		let [topic, key] = response.split('.');
		if (!responses[topic]) {
			throw new Error("Invalid topic");
		}
		if (!responses[topic][key]) {
			throw new Error("Invalid response key");
		}
		response = responses[topic][key];
	}
	
	var responseArray = [response.status !== undefined ? response.status : 200, {}, ""];
	if (response.json) {
		responseArray[1]["Content-Type"] = "application/json";
		responseArray[2] = JSON.stringify(response.json);
	}
	else {
		responseArray[1]["Content-Type"] = "text/plain";
		responseArray[2] = response.text || "";
	}
	
	if (!response.headers) {
		response.headers = {};
	}
	response.headers["Fake-Server-Match"] = 1;
	for (let i in response.headers) {
		responseArray[1][i] = response.headers[i];
	}
	
	if (username || password) {
		server.respondWith(function (req) {
			if (username && req.username != username) return;
			if (password && req.password != password) return;
			
			if (req.method == response.method && req.url == baseURL + response.url) {
				req.respond(...responseArray);
			}
		});
	}
	else {
		server.respondWith(response.method, baseURL + response.url, responseArray);
	}
}

let httpdServerPort = 16213;
/**
 * @param {Number} [port] - Port number to use. If not provided, one is picked automatically.
 * @return {Promise<{ httpd: Object, port: Number }>}
 */
async function startHTTPServer(port = null) {
	if (!port) {
		port = httpdServerPort;
	}

	var { HttpServer } = ChromeUtils.importESModule("chrome://remote/content/server/httpd.sys.mjs");;
	var httpd = new HttpServer();
	while (true) {
		try {
			httpd.start(port);
			break;
		}
		catch (e) {
			await Zotero.Promise.delay(10);
		}
	}
	var baseURL = `http://localhost:${port}/`
	return { httpd, port, baseURL };
}

/**
 * POST a JSON-RPC message to /mcp, with the protocol version in a request's _meta and the
 * request metadata headers, as zotero-mcp-stdio sends them. A header given as null is left out.
 */
async function postMCP(body, headers = {}) {
	if (body.id !== undefined) {
		body = { ...body, params: { ...body.params } };
		body.params._meta = { 'io.modelcontextprotocol/protocolVersion': '2026-07-28', ...body.params._meta };
	}
	headers = {
		'Content-Type': 'application/json',
		'MCP-Protocol-Version': '2026-07-28',
		'Mcp-Method': body.method,
		'Mcp-Name': body.method == 'tools/call' ? body.params.name : null,
		// Requests from here have a browser user agent, which the server otherwise drops
		'Zotero-Allowed-Request': '1',
		...headers
	};
	let xmlhttp = await Zotero.HTTP.request('POST', `http://127.0.0.1:${Zotero.Server.port}/mcp`, {
		headers: Object.fromEntries(Object.entries(headers).filter(([, value]) => value !== null)),
		body: JSON.stringify(body),
		responseType: 'json',
		successCodes: false
	});
	return { status: xmlhttp.status, body: xmlhttp.response };
}

async function callMCPTool(name, args, clientInfo = { name: 'test-client', version: '1.0' }) {
	let _meta = {
		'io.modelcontextprotocol/protocolVersion': '2026-07-28',
		'io.modelcontextprotocol/clientCapabilities': {},
	};
	if (clientInfo) {
		_meta['io.modelcontextprotocol/clientInfo'] = clientInfo;
	}
	let { status, body } = await postMCP(
		{ jsonrpc: '2.0', id: 7, method: 'tools/call', params: { name, arguments: args, _meta } }
	);
	assert.equal(status, 200);
	assert.equal(body.id, 7);
	// Results match the tool's outputSchema, with the same JSON as text for apps that don't
	// read structured content
	let tool = (await Zotero.MCP.getTools()).find(tool => tool.name == name);
	if (body.result && !body.result.isError && tool?.outputSchema) {
		let { JsonSchema } = ChromeUtils.importESModule('resource://gre/modules/JsonSchema.sys.mjs');
		// Strictly, so a field the schema doesn't declare fails, unless the schema allows others
		let strict = JSON.parse(JSON.stringify(tool.outputSchema), (key, value) => (
			value?.type == 'object' && value.properties && !('additionalProperties' in value)
				? { ...value, additionalProperties: false }
				: value
		));
		let { valid, errors } = JsonSchema.validate(body.result.structuredContent, strict, { draft: '2020-12' });
		assert.isTrue(valid, `${name} result doesn't match its outputSchema: ${JSON.stringify(errors)}`);
		assert.deepEqual(JSON.parse(body.result.content[0].text), body.result.structuredContent);
	}
	return body;
}
