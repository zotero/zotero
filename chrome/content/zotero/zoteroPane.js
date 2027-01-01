/*
    ***** BEGIN LICENSE BLOCK *****
    
    Copyright © 2009 Center for History and New Media
                     George Mason University, Fairfax, Virginia, USA
                     http://zotero.org
    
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

const { ZOTERO_CONFIG } = ChromeUtils.importESModule('resource://zotero/config.mjs');
var { FilePicker } = ChromeUtils.importESModule('chrome://zotero/content/modules/filePicker.mjs');

/*
 * This object contains the various functions for the interface
 */
var ZoteroPane = new function () {
	var _unserialized = false;
	this.progressWindow = false;
	this._listeners = {};
	this.__defineGetter__('loaded', function () { return _loaded; });
	// The window's library views, in creation order. The first is the primary view, which
	// keeps the base element ids.
	var _libraryViews = [];
	// The active library view -- the one in the selected library tab, or the most recently
	// selected one -- which the view accessors below resolve to
	var _activeLibraryView = null;
	this.__defineGetter__('libraryView', function () {
		return _activeLibraryView;
	});
	this.__defineGetter__('primaryLibraryView', function () {
		return _libraryViews[0] || null;
	});
	this.__defineGetter__('libraryViews', function () {
		return _libraryViews.slice();
	});
	/**
	 * @param {String} tabID
	 * @return {LibraryView|null}
	 */
	this.getLibraryView = function (tabID) {
		return _libraryViews.find(view => view.tabID === tabID) || null;
	};
	/**
	 * The library view an action on a given library should act on -- the active view if it
	 * shows the library, else the most recently selected view that does, else the active view
	 *
	 * @param {Integer} libraryID
	 * @return {LibraryView|null} - null if the window has no loaded library view
	 */
	this.getLibraryViewForLibrary = function (libraryID) {
		let showsLibrary = (view) => {
			return !!view.collectionsView?.getSelectedLibraryIDs().includes(libraryID);
		};
		let loadedViews = _libraryViews.filter(view => view.loaded);
		let activeView = loadedViews.includes(this.libraryView) ? this.libraryView : null;
		if (activeView && showsLibrary(activeView)) {
			return activeView;
		}
		let matchingViews = loadedViews.filter(showsLibrary);
		if (matchingViews.length) {
			return matchingViews.reduce((a, b) => {
				let timeA = Zotero_Tabs._getTab(a.tabID).tab?.timeSelected || 0;
				let timeB = Zotero_Tabs._getTab(b.tabID).tab?.timeSelected || 0;
				return timeB >= timeA ? b : a;
			});
		}
		return activeView;
	};
	/**
	 * The library view for a library, opening a library tab if the window has no loaded view
	 *
	 * @param {Integer} libraryID
	 * @return {Promise<LibraryView|null>}
	 */
	this.openLibraryViewForLibrary = async function (libraryID) {
		let view = this.getLibraryViewForLibrary(libraryID);
		if (!view) {
			Zotero_Tabs.selectLibraryTab();
			view = await this.waitForLibraryView(Zotero_Tabs.selectedID);
		}
		return view;
	};
	/**
	 * Wait for a library tab's view to be created and to finish restoring its state
	 *
	 * @param {String} tabID
	 * @return {Promise<LibraryView|null>}
	 */
	this.waitForLibraryView = async function (tabID) {
		await Zotero_Tabs.getLoadPromise(tabID);
		let view = this.getLibraryView(tabID);
		await view?.waitForLibraryTabState();
		return view;
	};
	/**
	 * Called by a library view when it's connected to the document
	 */
	this.registerLibraryView = function (view) {
		if (!_libraryViews.includes(view)) {
			_libraryViews.push(view);
		}
		if (!_activeLibraryView) {
			_activeLibraryView = view;
		}
	};
	/**
	 * Called when a library view's tab is closed or the view is disconnected
	 */
	this.unregisterLibraryView = function (view) {
		let index = _libraryViews.indexOf(view);
		if (index != -1) {
			_libraryViews.splice(index, 1);
		}
		Zotero.Plugins.notifyLibraryViewUnload(view);
		if (_activeLibraryView === view) {
			// Fall back to the most recently selected remaining view
			_activeLibraryView = _libraryViews.reduce((a, b) => {
				let timeA = Zotero_Tabs._getTab(a?.tabID).tab?.timeSelected || 0;
				let timeB = Zotero_Tabs._getTab(b.tabID).tab?.timeSelected || 0;
				return timeB >= timeA ? b : a;
			}, null);
		}
		if (!_libraryViews.length) {
			// Nothing left for the library commands to act on
			this._updateEnabledActionsForCollectionTreeRows([]);
			this.updateQuickCopyCommands([]);
		}
	};
	/**
	 * Make a library view the active one, which ZoteroPane's library view properties and
	 * methods and the command state follow
	 *
	 * @param {LibraryView} view
	 */
	this.setActiveLibraryView = function (view) {
		if (_activeLibraryView === view) {
			return;
		}
		_activeLibraryView = view;
		let collectionTreeRows = view.getCollectionTreeRows();
		if (collectionTreeRows.length) {
			this._updateEnabledActionsForCollectionTreeRows(collectionTreeRows);
			Zotero.Prefs.set('lastViewedFolder', collectionTreeRows[0].id);
		}
		if (view.itemsView?.selection) {
			this.updateQuickCopyCommands(view.itemsView.getSelectedObjects());
		}
	};
	/**
	 * Update the item pane of a library view for its item selection
	 *
	 * @param {Object} [_selection] - Unused
	 * @param {LibraryView} [view] - The view whose selection changed; defaults to the
	 *     active view
	 * @return {Promise<Boolean>}
	 */
	this.itemSelected = function (_selection, view) {
		return (view || this.libraryView)?.itemSelected();
	};
	/**
	 * The collection tree rows selected in the active library view
	 *
	 * @return {Zotero.CollectionTreeRow[]}
	 */
	this.getCollectionTreeRows = function () {
		return this.libraryView?.getCollectionTreeRows() || [];
	};
	// These view properties and the methods below forward to the window's active library view,
	// resolving it at each access. Async code that should stay in the view it started in must
	// capture the view before awaiting and use it throughout:
	//
	//   let libraryView = this.libraryView;
	//   await ...;
	//   libraryView.itemsView.selectItems(ids);
	for (let member of ['collectionsView', 'itemsView', 'itemPane', 'tagSelector']) {
		this.__defineGetter__(member, function () {
			return this.libraryView?.[member] ?? null;
		});
		this.__defineSetter__(member, function (val) {
			if (this.libraryView) {
				this.libraryView[member] = val;
			}
		});
	}
	for (let method of [
		'initContainers',
		'uninitContainers',
		'initTagSelector',
		'initCollectionTreeSearch',
		'toggleTagSelector',
		'tagSelectorShown',
		'updateTagSelectorViewSettingsMenu',
		'handleTagSelectorResize',
		'setTagScope',
		'updateTagFilter',
		'onCollectionSelected',
		'setAdvancedSearchState',
		'toggleAdvancedSearchState',
		'openAdvancedSearchFromQuickSearch',
		'openAdvancedSearchInNewWindow',
		'openAdvancedSearchInNewTab',
		'setSavedSearchEditorState',
		'captureLibraryTabState',
		'restoreLibraryTabState',
		'waitForLibraryTabState',
		'search',
		'handleSearchKeypress',
		'clearQuicksearch',
		'hideCollectionSearch',
		'handleCollectionSearchInput',
		'setItemsPaneMessage',
		'clearItemsPaneMessage',
	]) {
		this[method] = function (...args) {
			return this.libraryView?.[method](...args);
		};
	}
	// Resolved once the window has opened its tabs, which is the last step of loading the pane
	var _loadedDeferred = Zotero.Promise.defer();
	this.loadedPromise = _loadedDeferred.promise;
	var _progressQueueListeners = [];
	// The saved session state this window restores, if any
	var _sessionPaneState = null;
	// Whether this window has restored its saved session state, after which it saves its own
	var _sessionPaneStateRestored = false;
	// Saved session states this window opens other windows for once it has restored its own
	var _otherSessionPaneStates = [];
	// The view state this window's library tab starts with, if it was opened with one
	var _initialLibraryTabState = null;
	// Library tabs this window opens in the background after its first one
	var _initialOtherLibraryTabs = [];
	// The reader tab this window was opened for, if any
	var _initialReaderTabState = null;
	var _initialNoteTabState = null;
	var _initialMovedTab = null;
	var _isFirstWindow = false;
	// Settings this window keeps for itself (see getWindowSetting())
	var _windowSettings = normalizeWindowSettings();
	// Observers of the prefs behind this window's settings, by pref name
	var _windowSettingObservers = new Map();
	var lastFocusedElement = null;
	this.lastKeyPress = null;
	// When this window was last activated, for ordering saved window states
	this.lastActivated = 0;
	
	//Privileged methods
	this.destroy = destroy;
	this.isFullScreen = isFullScreen;
	this.handleKeyDown = handleKeyDown;
	this.captureKeyDown = captureKeyDown;
	this.handleKeyUp = handleKeyUp;
	this.handleKeyPress = handleKeyPress;
	this.getSelectedSavedSearch = getSelectedSavedSearch;
	this.getSortField = getSortField;
	this.getSortDirection = getSortDirection;
	this.viewSelectedAttachment = viewSelectedAttachment;
	this.reportErrors = reportErrors;
	
	this.document = document;

	const modifierIsNotShift = ev => ev.getModifierState("Meta") || ev.getModifierState("Alt")
	|| ev.getModifierState("Control") || ev.getModifierState("OS");
	
	const TAB_NUMBER_CODE_RE = /^(?:Numpad|Digit)([0-9])$/;
	
	const RECENT_COLLECTIONS_SHOWN = 5;

	var self = this,
		_loaded = false, _madeVisible = false,
		titlebarcolorState, titleState, observerService,
		_reloadFunctions = [], _beforeReloadFunctions = [];
	
	/**
	 * Called when the window containing Zotero pane is open
	 */
	this.init = function () {
		Zotero.debug("Initializing Zotero pane");
		
		// Set key down handler
		document.addEventListener('keydown', ZoteroPane_Local.handleKeyDown);
		// Keydown handling that captures events. E.g. tab navigation
		document.addEventListener('keydown', ZoteroPane.captureKeyDown, true);
		// focusout, unlike blur, bubbles up to document level
		// so handleBlur gets triggered when any field, not just the document, looses focus
		document.addEventListener('focusout', ZoteroPane.handleBlur);
		
		// Init toolbar buttons for all progress queues
		let progressQueueButtons = document.getElementById('zotero-pq-buttons');
		let progressQueues = Zotero.ProgressQueues.getAll();
		for (let progressQueue of progressQueues) {
			let button = document.createXULElement('toolbarbutton');
			button.id = 'zotero-tb-pq-' + progressQueue.getID();
			button.hidden = progressQueue.getTotal() < 1;
			button.addEventListener('command', function () {
				Zotero.ProgressQueues.get(progressQueue.getID()).getDialog().open();
			}, false);
			
			let emptyListener = function () {
				button.hidden = true;
			};
			progressQueue.addListener('empty', emptyListener);
			_progressQueueListeners.push([progressQueue, 'empty', emptyListener]);
			
			let nonemptyListener = function () {
				button.hidden = false;
			};
			progressQueue.addListener('nonempty', nonemptyListener);
			_progressQueueListeners.push([progressQueue, 'nonempty', nonemptyListener]);
			
			progressQueueButtons.appendChild(button);
		}
		
		_loaded = true;

		// Register a window controller for global undo/redo. Appending (rather
		// than inserting at 0) ensures text-editing controllers take priority.
		window.controllers.appendController(Zotero.UndoHistory.getController(document));

		Zotero.UIProperties.registerRoot(document.getElementById('zotero-context-pane'));
		Zotero.UIProperties.registerRoot(document.getElementById('zotero-banners'));
		ZoteroPane_Local.updateLayout();
		this.updateWindow();
		window.addEventListener("resize", () => {
			this.updateWindow();
			let tabsDeck = document.querySelector('#tabs-deck')
			if (!tabsDeck || tabsDeck.getAttribute('selectedIndex') == 0) {
				this.updateLayoutConstraints();
			}
		});
		window.setTimeout(this.updateLayoutConstraints.bind(this), 0);
		
		Zotero.updateQuickSearchBox(document);
		
		if (Zotero.isMac) {
			document.getElementById('zotero-pane-stack').setAttribute('platform', 'mac');
		} else if(Zotero.isWin) {
			document.getElementById('zotero-pane-stack').setAttribute('platform', 'win');
		}
		
		// Set the sync tooltip label
		let syncLabel = document.getElementById('zotero-tb-sync-label');
		syncLabel.value = Zotero.getString('sync.syncWith', ZOTERO_CONFIG.DOMAIN_NAME);
		let syncButton = document.querySelector("#zotero-tb-sync");
		syncButton.setAttribute("aria-label", syncLabel.value);
		// Update the aria-description on focus
		syncButton.addEventListener("focus", function (_) {
			Zotero.Sync.Runner.registerSyncStatus(this.firstChild);
			let lastSync = document.querySelector("#zotero-tb-sync-last-sync").value;
			this.setAttribute("aria-description", lastSync || "");
		});
		
		this.lastActivated = Date.now();
		window.addEventListener('activate', () => {
			ZoteroPane.lastActivated = Date.now();
		});
		
		// register an observer for Zotero reload
		observerService = Components.classes["@mozilla.org/observer-service;1"]
					.getService(Components.interfaces.nsIObserverService);
		observerService.addObserver(_reloadObserver, "zotero-reloaded", false);
		observerService.addObserver(_reloadObserver, "zotero-before-reload", false);
		this.addReloadListener(_loadPane);
		
		// continue loading pane
		_loadPane();
		setUpKeyboardNavigation();
		// The sort keys act on the window's active view
		ItemTreeMenuBar.setItemTreeSortKeys(() => ZoteroPane.itemsView);
	};

	// Handle focusing based on a given event and a mapping of event targets + keys
	// to the focus destinations
	this.moveFocusForActionsMap = function (actionsMap, event, verticalArrowIsTab = false) {
		var key = event.key;
		if (key === 'Tab' && modifierIsNotShift(event)) return;

		if (event.shiftKey) {
			key = 'Shift' + key;
		}
		// ArrowUp or ArrowDown act the same way as as
		// shift-tab/tab unless it is on a menu, in which case
		// it'll open the menu popup
		let isMenu = event.target.getAttribute('type') === 'menu'
					|| event.originalTarget?.getAttribute('type') === 'menu';
		if (isMenu && ['ArrowUp', 'ArrowDown'].includes(key)) {
			return;
		}
		let onInput = event.originalTarget.tagName.toLowerCase() == "input";
		if (verticalArrowIsTab && key == 'ArrowUp' && !onInput) {
			key = 'ShiftTab';
		}
		else if (verticalArrowIsTab && key == 'ArrowDown' && !onInput) {
			key = 'Tab';
		}
		if (key == Zotero.arrowPreviousKey) {
			key = 'ArrowPrevious';
		}
		else if (key == Zotero.arrowNextKey) {
			key = 'ArrowNext';
		}
		// Fetch the focusFunction by target id
		let focusFunction = actionsMap[event.target.id]?.[key];
		// If no function found by target id, try to search by class names
		if (focusFunction === undefined) {
			for (let className of event.target.classList) {
				focusFunction = actionsMap[className]?.[key];
				if (focusFunction) break;
			}
		}
		// If the focusFunction is undefined, nothing was found
		// for this combination of keys, so do nothing
		if (focusFunction === undefined) {
			return;
		}
		// Otherwise, fetch the target to focus on
		let target = focusFunction(event);
		// If returned target is false, focusing was not handled,
		// so fallback to default focus target
		if (target === false) {
			return;
		}
		// If target is undefined, the actionsMap's function
		// handled focus by itself (e.g. by calling .click)
		if (target) {
			// If desired target is hidden/disabled, create a fake event
			// and dispatch it on the hidden target to rerun moveFocus
			// and place focus on the next non-hidden node
			if (target.disabled || target.hidden || target.parentNode.hidden
					|| getComputedStyle(target).display === 'none') {
				event.target = target;
				let fakeEventCopy = new KeyboardEvent('keydown', {
					key: event.key,
					shiftKey: event.shiftKey,
					bubbles: true
				});
				target.dispatchEvent(fakeEventCopy);
				event.preventDefault();
				event.stopPropagation();
				return;
			}
			target.focus();
		}
		event.preventDefault();
		event.stopPropagation();
	};
	
	function setUpKeyboardNavigation() {
		let moveFocus = ZoteroPane.moveFocusForActionsMap;
		let titleBar = document.getElementById("zotero-title-bar");

		titleBar.addEventListener("keydown", (event) => {
			let cmdOrCtrlOnly = e => (Zotero.isMac ? (e.metaKey && !e.ctrlKey) : e.ctrlKey) && !e.shiftKey && !e.altKey;

			// Mapping of target ids and possible key presses to desired focus outcomes
			let actionsMap = {
				'zotero-tb-tabs-menu': {
					ArrowNext: () => null,
					ArrowPrevious: () => null,
					Tab: () => document.getElementById('zotero-tb-sync-error'),
					ShiftTab: () => {
						Zotero_Tabs.moveFocus("current");
					},
				},
				'zotero-tb-sync': {
					ArrowNext: () => null,
					ArrowPrevious: () => null,
					Tab: () => {
						Zotero_Tabs.focusFirst();
						return null;
					},
					ShiftTab: () => document.getElementById('zotero-tb-sync-error')
				},
				'zotero-tb-sync-error': {
					ArrowNext: () => null,
					ArrowPrevious: () => null,
					Tab: () => document.getElementById('zotero-tb-sync'),
					ShiftTab: () => document.getElementById('zotero-tb-tabs-menu'),
					Enter: () => document.getElementById("zotero-tb-sync-error")
						.dispatchEvent(new MouseEvent("click", { target: event.target })),
					' ': () => document.getElementById("zotero-tb-sync-error")
						.dispatchEvent(new MouseEvent("click", { target: event.target }))
				},
				tab: {
					// keyboard navigation for tabs. 'tab' is the class, not the id
					Tab: () => document.getElementById('zotero-tb-tabs-menu'),
					ShiftTab: Zotero_Tabs.focusWrapAround,
					ArrowNext: (e) => {
						if (cmdOrCtrlOnly(e)) {
							Zotero_Tabs.moveFocus("next");
						}
						else {
							Zotero_Tabs.selectNext({ keepTabFocused: true });
						}
					},
					ArrowPrevious: (e) => {
						if (cmdOrCtrlOnly(e)) {
							Zotero_Tabs.moveFocus("previous");
						}
						else {
							Zotero_Tabs.selectPrev({ keepTabFocused: true });
						}
					},
					Enter: (e) => {
						Zotero_Tabs.select(e.target.getAttribute('data-id'), false, { keepTabFocused: false });
					},
					' ': (e) => {
						Zotero_Tabs.select(e.target.getAttribute('data-id'), false, { keepTabFocused: false });
					}
				}
			};
			moveFocus(actionsMap, event, true);
		});
	}

	function addFocusHandlers() {
		// When the item type menupopup from itemBoxshows,
		// hide the focus ring around the currently focused element
		document.addEventListener("popupshowing", (e) => {
			if (e.target.tagName == "menupopup" && e.target.parentNode.id == "item-type-menu") {
				document.activeElement.style.setProperty('--width-focus-border', '0');
				document.activeElement.classList.add("hidden-focus");
			}
		});

		// When a panel popup hides, refocus the previous element
		// When a menupopup hides, stop hiding the focus-ring
		document.addEventListener("popuphiding", (e) => {
			if (ZoteroPane.lastFocusedElement
					&& !Components.utils.isDeadWrapper(ZoteroPane.lastFocusedElement)
					&& e.target.tagName == "panel"
					&& document.activeElement && e.target.contains(document.activeElement)) {
				ZoteroPane.lastFocusedElement.focus();
			}
			let noFocus = [...document.querySelectorAll(".hidden-focus")];
			for (let node of noFocus) {
				node.style.removeProperty('--width-focus-border');
				node.classList.remove("hidden-focus");
			}
		});
	}

	/**
	 * Whether this is the first main window in the process to take on a piece of startup work,
	 * so that opening another window doesn't repeat it
	 *
	 * @param {String} id
	 * @return {Boolean}
	 */
	function claimStartupTask(id) {
		if (!Zotero.startupTasks) {
			Zotero.startupTasks = new Set();
		}
		if (Zotero.startupTasks.has(id)) {
			return false;
		}
		Zotero.startupTasks.add(id);
		return true;
	}
	
	
	/**
	 * The arguments the window was opened with, as passed to Zotero.openMainWindow()
	 *
	 * @return {Object}
	 */
	function getWindowArgs() {
		let args = window.arguments && window.arguments[0];
		if (args && args.wrappedJSObject) {
			args = args.wrappedJSObject;
		}
		return args && typeof args == 'object' ? args : {};
	}
	
	
	/**
	 * The saved session state this window is opening with, until it has restored it
	 *
	 * @return {Object|null}
	 */
	function getUnrestoredSessionState() {
		if (_sessionPaneStateRestored) {
			return null;
		}
		return _sessionPaneState || getWindowArgs().sessionState || null;
	}
	
	
	/**
	 * Take on the saved session state or the library view this window was opened for
	 *
	 * The first window opened while no other main window is open, at startup or after the last
	 * one was closed, restores the first saved state and opens a window for each of the others.
	 * Other windows opened by the user don't restore anything.
	 */
	function takeWindowState() {
		let args = getWindowArgs();
		_windowSettings = normalizeWindowSettings(args.windowSettings);
		// Where a tab torn off from another window was dropped
		if (args.geometry) {
			restoreWindowGeometry(args.geometry);
		}
		if (args.libraryTabState) {
			_initialLibraryTabState = args.libraryTabState;
			_initialOtherLibraryTabs = args.otherLibraryTabs || [];
			return;
		}
		if (args.readerTabState) {
			_initialReaderTabState = args.readerTabState;
			return;
		}
		if (args.noteTabState) {
			_initialNoteTabState = args.noteTabState;
			return;
		}
		if (args.movedTab) {
			_initialMovedTab = args.movedTab;
			return;
		}
		if (args.sessionState) {
			_sessionPaneState = args.sessionState;
			_windowSettings = normalizeWindowSettings(_sessionPaneState.settings);
			restoreWindowGeometry(_sessionPaneState.geometry);
			return;
		}
		if (Zotero.getZoteroPanes().some(pane => pane !== ZoteroPane)) {
			return;
		}
		_isFirstWindow = true;
		let states = Zotero.Session.getPendingPaneStates();
		_sessionPaneState = states[0] || null;
		_otherSessionPaneStates = states.slice(1);
		if (_sessionPaneState?.settings) {
			_windowSettings = normalizeWindowSettings(_sessionPaneState.settings);
		}
		// The window opens with the persisted geometry, which is shared by all windows and
		// holds the position of whichever closed last, so when there are other windows to
		// restore, use its own saved geometry instead
		if (_sessionPaneState && _otherSessionPaneStates.length) {
			restoreWindowGeometry(_sessionPaneState.geometry);
		}
	}
	
	
	/**
	 * @param {Object} [geometry] - The geometry property of a saved session state
	 */
	function restoreWindowGeometry(geometry) {
		if (!geometry) {
			return;
		}
		try {
			let { screenX, screenY, width, height } = geometry;
			if ([screenX, screenY, width, height].every(Number.isFinite)) {
				({ screenX, screenY, width, height } = constrainToScreen(
					screenX, screenY, width, height
				));
				window.resizeTo(width, height);
				window.moveTo(screenX, screenY);
			}
			else if (Number.isFinite(width) && Number.isFinite(height)) {
				window.resizeTo(width, height);
			}
			if (geometry.sizemode == 'maximized') {
				window.maximize();
			}
			else if (geometry.sizemode == 'fullscreen') {
				window.fullScreen = true;
			}
		}
		catch (e) {
			Zotero.logError(e);
		}
	}
	
	
	/**
	 * Fit a window rect onto the screen it overlaps most, so that a window saved on a screen
	 * that's no longer connected doesn't open out of view
	 *
	 * Positions are in desktop pixels, offset from the screen's origin in CSS pixels, as in
	 * window.screenX, and sizes are in CSS pixels.
	 *
	 * @return {Object} - screenX, screenY, width, height
	 */
	function constrainToScreen(screenX, screenY, width, height) {
		// Allow windows snapped to a screen edge to keep their borders off-screen
		const SCREEN_EDGE_SLOP = 8;
		
		let screen = Cc["@mozilla.org/gfx/screenmanager;1"]
			.getService(Ci.nsIScreenManager)
			.screenForRect(screenX, screenY, width, height);
		if (!screen) {
			return { screenX, screenY, width, height };
		}
		let left = {}, top = {}, availWidth = {}, availHeight = {};
		screen.GetAvailRectDisplayPix(left, top, availWidth, availHeight);
		let screenLeft = left.value;
		let screenTop = top.value;
		screen.GetAvailRect(left, top, availWidth, availHeight);
		let screenRight = screenLeft + availWidth.value / screen.defaultCSSScaleFactor;
		let screenBottom = screenTop + availHeight.value / screen.defaultCSSScaleFactor;
		
		width = Math.min(width, screenRight - screenLeft);
		height = Math.min(height, screenBottom - screenTop);
		if (screenX < screenLeft - SCREEN_EDGE_SLOP
				|| screenX + width > screenRight + SCREEN_EDGE_SLOP) {
			screenX = Math.max(screenLeft, Math.min(screenX, screenRight - width));
		}
		if (screenY < screenTop - SCREEN_EDGE_SLOP
				|| screenY + height > screenBottom + SCREEN_EDGE_SLOP) {
			screenY = Math.max(screenTop, Math.min(screenY, screenBottom - height));
		}
		return { screenX, screenY, width, height };
	}
	
	
	/**
	 * Open the library tab a window without a saved session state starts with, pinned if no
	 * other main window was open when this one opened
	 */
	function openInitialLibraryTab() {
		let state = _initialLibraryTabState;
		// Focus an Advanced Search the window was opened with, as opening it within the
		// window would, and the quick search otherwise
		let focusElementID = state?.advancedSearch?.state == 'open'
			? 'zotero-advanced-search-pane-deck'
			: 'zotero-tb-search-textbox';
		Zotero_Tabs.addLibraryTab({
			id: 'zotero-pane',
			state,
			selectOptions: { focusElementID },
			pinned: _isFirstWindow
		});
		for (let data of _initialOtherLibraryTabs) {
			Zotero_Tabs.addLibraryTab({ ...data, select: false });
		}
	}
	
	
	/**
	 * Called on window load or when pane has been reloaded after switching into or out of connector
	 * mode
	 */
	async function _loadPane() {
		if (!Zotero || !Zotero.initialized) {
			_loadedDeferred.resolve();
			return;
		}
		
		takeWindowState();
		
		// Set flags for hi-res displays
		Zotero.hiDPI = window.devicePixelRatio > 1;
		Zotero.hiDPISuffix = Zotero.hiDPI ? "@2x" : "";
		
		// Show warning in toolbar for 'dev' channel builds and troubleshooting mode
		try {
			let afterElement = 'zotero-tb-tabs-menu';
			let isDevBuild = Zotero.isDevBuild;
			let isSafeMode = Services.appinfo.inSafeMode;
			// Uncomment to test
			//isDevBuild = true;
			//isSafeMode = true;
			if (isDevBuild || isSafeMode) {
				let label = document.createElement('div');
				label.className = "toolbar-mode-warning";
				let msg = '';
				if (isDevBuild) {
					label.onclick = function () {
						Zotero.launchURL('https://www.zotero.org/support/kb/test_builds');
					};
					msg = 'TEST BUILD — DO NOT USE';
				}
				else if (isSafeMode) {
					label.classList.add('safe-mode');
					label.onclick = function () {
						Zotero.Utilities.Internal.quit(true);
					};
					msg = 'Troubleshooting Mode';
				}
				label.textContent = msg;
				document.getElementById(afterElement).after(label);
			}
		}
		catch (e) {
			Zotero.logError(e);
		}
			
		Zotero_Tabs.init();
		updateOtherWindowsTabs();
		ZoteroContextPane.init();
		
		// Add a default progress window
		ZoteroPane.progressWindow = new Zotero.ProgressWindow({ window });
		
		Zotero.Keys.windowInit(document);
		
		window.addEventListener('zotero-window-setting-change', (event) => {
			if (event.detail.name == 'search.quicksearch-mode') {
				Zotero.updateQuickSearchBox(document);
			}
		});
		
		if (Zotero.restoreFromServer) {
			Zotero.restoreFromServer = false;
			
			setTimeout(function () {
				var ps = Services.prompt;
				var buttonFlags = (ps.BUTTON_POS_0) * (ps.BUTTON_TITLE_IS_STRING)
									+ (ps.BUTTON_POS_1) * (ps.BUTTON_TITLE_CANCEL);
				var index = ps.confirmEx(
					null,
					"Zotero Restore",
					"The local Zotero database has been cleared."
						+ " "
						+ "Would you like to restore from the Zotero server now?",
					buttonFlags,
					"Sync Now",
					null, null, null, {}
				);
				
				if (index == 0) {
					Zotero.Sync.Server.sync({
						onSuccess: function () {
							Zotero.Sync.Runner.updateIcons([]);
							
							ps.alert(
								null,
								"Restore Completed",
								"The local Zotero database has been successfully restored."
							);
						},
						
						onError: function (msg) {
							ps.alert(
								null,
								"Restore Failed",
								"An error occurred while restoring from the server:\n\n"
									+ msg
							);
							
							Zotero.Sync.Runner.error(msg);
						}
					});
				}
			}, 1000);
		}
		// If the database was initialized or there are no sync credentials and
		// Zotero hasn't been run before in this profile, display the start page
		// -- this way the page won't be displayed when they sync their DB to
		// another profile or if the DB is initialized erroneously (e.g. while
		// switching data directory locations)
		else if (Zotero.Prefs.get('firstRun2') && claimStartupTask('firstRun')) {
			if (Zotero.Schema.dbInitialized || !Zotero.Sync.Server.enabled) {
				setTimeout(function () {
					ZoteroPane_Local.loadURI(ZOTERO_CONFIG.START_URL);
				}, 400);
			}
			Zotero.Prefs.set('firstRun2', false);
			try {
				Zotero.Prefs.clear('firstRun');
			}
			catch (e) {}
		}
		
		if (Zotero.openPane) {
			Zotero.openPane = false;
			setTimeout(function () {
				ZoteroPane_Local.show();
			}, 0);
		}
		
		setTimeout(function () {
			ZoteroPane.setBannerZIndexes();
			ZoteroPane.showPostUpgradeBanner();
			ZoteroPane.showRetractionBanner();
			ZoteroPane.showArchitectureWarning();
			ZoteroPane.showFileRenamingBanner();
			ZoteroPane.updateStorageQuotaBanner();
			ZoteroPane.initSyncReminders(true);

			if (Zotero.Prefs.get('reopenAccountPrefsOnRestart')
					&& claimStartupTask('reopenAccountPrefs')) {
				Zotero.Prefs.clear('reopenAccountPrefsOnRestart');
				Zotero.Utilities.Internal.openPreferences('zotero-prefpane-account');
			}
		});
		
		// TEMP: Clean up extra files from Mendeley imports <5.0.51
		if (claimStartupTask('mendeleyCleanup')) {
			setTimeout(async function () {
				var needsCleanup = await Zotero.DB.valueQueryAsync(
					"SELECT COUNT(*) FROM settings WHERE setting='mImport' AND key='cleanup'"
				);
				if (!needsCleanup) return;
				
				var { Zotero_Import_Mendeley } = ChromeUtils.importESModule(
					"chrome://zotero/content/import/mendeley/mendeleyImport.mjs"
				);
				var importer = new Zotero_Import_Mendeley();
				importer.deleteNonPrimaryFiles();
			}, 10000);
		}
		
		Zotero.Plugins.notifyMainWindowLoad(window);
		
		// Open the window's tabs
		try {
			if (_sessionPaneState) {
				let state = _sessionPaneState;
				Zotero_Tabs.restoreState(state.tabs)
					.catch(e => Zotero.logError(e))
					.finally(() => {
						// A window saved without tabs starts with a fresh library tab
						if (!Zotero_Tabs._tabs.length) {
							openInitialLibraryTab();
						}
						// Library tabs load when they're first shown, and a loading library
						// view marks the UI ready once its items load, so a window restored
						// with another tab selected has to do it itself
						else if (!Zotero_Tabs.isLibraryTab(Zotero_Tabs.selectedID)) {
							Zotero.uiIsReady();
						}
						_sessionPaneStateRestored = true;
						Zotero.Session.removePendingPaneState(state);
						for (let sessionState of _otherSessionPaneStates) {
							Zotero.openMainWindow({ sessionState });
						}
						_otherSessionPaneStates = [];
					});
			}
			else if (_initialReaderTabState) {
				let { itemID, primaryViewState, secondViewState, title } = _initialReaderTabState;
				Zotero_Tabs.add({
					type: 'reader-unloaded',
					title: title || '',
					data: { itemID, primaryViewState, secondViewState },
					select: true
				});
			}
			else if (_initialNoteTabState) {
				let { itemID, title } = _initialNoteTabState;
				Zotero_Tabs.add({
					type: 'note-unloaded',
					title: title || '',
					data: { itemID },
					select: true
				});
			}
			else if (_initialMovedTab) {
				let { windowID, tabID } = _initialMovedTab;
				let sourceWindow = Zotero.getMainWindows()
					.find(win => win.Zotero_Tabs?.windowID === windowID);
				Promise.resolve(sourceWindow?.Zotero_Tabs.moveToWindow(tabID, window))
					.catch((e) => {
						Zotero.logError(e);
					})
					.then((newID) => {
						// The tab was closed or its window went away before this window opened
						if (!newID) {
							openInitialLibraryTab();
						}
					});
			}
			else {
				openInitialLibraryTab();
			}
		}
		catch (e) {
			Zotero.logError(e);
		}
		_loadedDeferred.resolve();
		addFocusHandlers();
	}
	
	
	var _lastPrimaryTypes;
	this.updateNewItemTypes = function (popup) {
		var primaryTypes = Zotero.ItemTypes.getPrimaryTypes();
		var primaryTypesJoined = primaryTypes.join(',');
		if (_lastPrimaryTypes == primaryTypesJoined) {
			return;
		}
		
		var addMenu = popup || this.libraryView.getElement('zotero-tb-add').firstElementChild;
		
		// Remove all nodes so we can regenerate
		addMenu.replaceChildren();
		
		// Primary types from MRU
		let primaryItemTypes = primaryTypes.map((type) => {
			return {
				id: type.id,
				name: type.name,
				localized: Zotero.ItemTypes.getLocalizedString(type.id)
			};
		});
		// Item types not in the MRU list
		let secondaryItemTypes = Zotero.ItemTypes.getSecondaryTypes().map((type) => {
			return {
				id: type.id,
				name: type.name,
				localized: Zotero.ItemTypes.getLocalizedString(type.id)
			};
		});

		let allItemTypes = [...primaryItemTypes, ...secondaryItemTypes];
		
		var collation = Zotero.getLocaleCollation();
		primaryItemTypes.sort(function (a, b) {
			return collation.compareString(1, a.localized, b.localized);
		});
		allItemTypes.sort(function (a, b) {
			return collation.compareString(1, a.localized, b.localized);
		});
		// The array of all item types with MRU prepended to the top
		let itemTypes = primaryItemTypes.concat(allItemTypes);
		for (let itemType of itemTypes) {
			let menuitem = document.createXULElement("menuitem");
			menuitem.setAttribute("label", itemType.localized);
			menuitem.setAttribute("tooltiptext", "");
			let type = itemType.id;
			menuitem.addEventListener("command", function () {
				ZoteroPane.newItem(type, {}, null, true);
			});
			addMenu.appendChild(menuitem);
			// Add a separator between primary and secondary types
			if (addMenu.childElementCount == primaryItemTypes.length) {
				let separator = document.createXULElement("menuseparator");
				addMenu.appendChild(separator);
			}
		}
	}
	
	
	/*
	 * Called when the window closes
	 */
	// Whether a window's last tab can be closed depends on what other windows are open
	function updateOtherWindowsTabs() {
		if (Zotero.isMac) {
			return;
		}
		for (let win of Zotero.getMainWindows()) {
			if (win != window) {
				win.Zotero_Tabs?._update();
			}
		}
	}
	
	function destroy()
	{
		if (!Zotero || !Zotero.initialized || !_loaded) {
			return;
		}
		
		this.serializePersist();

		for (let view of this.libraryViews) {
			Zotero.Plugins.notifyLibraryViewUnload(view);
			view.uninit();
		}
		if (_syncRemindersObserverID) {
			Zotero.Notifier.unregisterObserver(_syncRemindersObserverID);
		}
		if (_apiKeyObserverID) {
			Zotero.Notifier.unregisterObserver(_apiKeyObserverID);
		}
		for (let [progressQueue, name, listener] of _progressQueueListeners) {
			progressQueue.removeListener(name, listener);
		}
		_progressQueueListeners = [];
		
		observerService.removeObserver(_reloadObserver, "zotero-reloaded");
		observerService.removeObserver(_reloadObserver, "zotero-before-reload");
		
		ZoteroContextPane.destroy();
		updateOtherWindowsTabs();
		Zotero.Plugins.notifyMainWindowUnload(window);
		for (let symbol of _windowSettingObservers.values()) {
			Zotero.Prefs.unregisterObserver(symbol);
		}
		_windowSettingObservers.clear();

		// A window closed before it restored its saved state shouldn't come back in the next
		// session, unless it's the last one
		let unrestoredState = getUnrestoredSessionState();
		if (unrestoredState) {
			Zotero.Session.removePendingPaneState(unrestoredState);
		}
		let panes = Zotero.getZoteroPanes();
		let state = this.getState();
		if (!panes.length) {
			Zotero.Session.setLastClosedZoteroPaneState(state || unrestoredState);
		}
		else {
			// A window closed by closing its last tab was made reopenable then
			if (state?.tabs.length) {
				Zotero.Session.addClosedWindow(state);
			}
			// The layout is only switched by window size when there's a single window, so
			// when one window remains, let it recalculate the layout
			if (panes.length == 1) {
				panes[0].updateLayoutConstraints();
			}
		}

		Zotero_Tabs.closeAll();
	}
	
	/**
	 * Called before Zotero pane is to be made visible
	 * @return {Boolean} True if Zotero pane should be loaded, false otherwise (if an error
	 * 		occurred)
	 */
	this.makeVisible = async function () {
		if (Zotero.locked) {
			Zotero.showZoteroPaneProgressMeter();
		}
		
		await Zotero.unlockPromise;
		
		// The items pane is hidden initially to avoid showing column lines
		Zotero.hideZoteroPaneOverlays();
		
		// If pane not loaded, load it or display an error message
		if (!ZoteroPane_Local.loaded) {
			ZoteroPane_Local.init();
		}
		
		// If Zotero could not be initialized, display an error message and return
		if (!Zotero || Zotero.skipLoading || Zotero.crashed) {
			this.displayStartupError();
			return false;
		}
		
		_madeVisible = true;

		this.unserializePersist();
		this.updateLayout();
		
		if (Zotero.proxyFailure) {
			try {
				Zotero.Sync.Runner.updateIcons(Zotero.proxyFailure);
			}
			catch (e) {
				Zotero.logError(e);
			}
		}
		
		// Auto-sync on pane open or if new account
		let startupSync = false;
		if (claimStartupTask('autoSync')
				&& (Zotero.Prefs.get('sync.autoSync') || Zotero.initAutoSync)) {
			await Zotero.proxyAuthComplete;
			await Zotero.uiReadyPromise;
			
			if (!Zotero.Sync.Runner.enabled) {
				Zotero.debug('Sync not enabled -- skipping auto-sync', 4);
			}
			else if (Zotero.Sync.Runner.syncInProgress) {
				Zotero.debug('Sync already running -- skipping auto-sync', 4);
			}
			else if (Zotero.Sync.Server.manualSyncRequired) {
				Zotero.debug('Manual sync required -- skipping auto-sync', 4);
			}
			else {
				startupSync = true;
				Zotero.Sync.Runner.sync({
					background: true
				})
				.then(() => {
					Zotero.initAutoSync = false;
					Zotero.startupSyncDeferred.resolve();
				});
			}
		}
		if (!startupSync) {
			Zotero.startupSyncDeferred.resolve();
		}
		
		// Set sync icon to spinning if there's an existing sync
		//
		// We don't bother setting an existing error state at open
		if (Zotero.Sync.Runner.syncInProgress) {
			Zotero.Sync.Runner.updateIcons('animate');
		}

		return true;
	};
	
	
	function isFullScreen() {
		return document.getElementById('zotero-pane-stack').getAttribute('fullscreenmode') == 'true';
	}
	
	/**
	 * Capturing listener to handle shortcut-related keypresses when we need
	 * to be sure that the events are not handled by any other lower-level component.
	 * E.g. tab navigation hotkeys should work regardless of which component is focused.
	 */
	function captureKeyDown(event) {
		ZoteroPane.lastKeyPress = (event.shiftKey ? "Shift" : "") + event.key;
		const cmdOrCtrlOnly = Zotero.isMac
			? (event.metaKey && !event.shiftKey && !event.ctrlKey && !event.altKey)
			: (event.ctrlKey && !event.shiftKey && !event.altKey);
		
		// Close current tab
		if (event.key == 'w') {
			if (cmdOrCtrlOnly) {
				if (Zotero_Tabs.canClose()) {
					Zotero_Tabs.close();
					event.preventDefault();
					event.stopPropagation();
				}
				return;
			}
		}

		// Undo closed tabs
		if ((Zotero.isMac && event.metaKey || !Zotero.isMac && event.ctrlKey)
				&& event.shiftKey && !event.altKey && event.key.toLowerCase() == 't') {
			Zotero_Tabs.undoClose();
			event.preventDefault();
			event.stopPropagation();
			return;
		}
		
		// Tab navigation: Ctrl-PageUp / PageDown
		// TODO: Select across tabs without selecting with Ctrl-Shift, as in Firefox?
		if (event.ctrlKey && !event.metaKey && !event.shiftKey && !event.altKey) {
			if (event.key == 'PageUp') {
				Zotero_Tabs.selectPrev();
				event.preventDefault();
				event.stopPropagation();
				return;
			}
			else if (event.key == 'PageDown') {
				Zotero_Tabs.selectNext();
				event.preventDefault();
				event.stopPropagation();
				return;
			}
		}
		
		// Tab navigation: Cmd-Shift-[ / ]
		// Common shortcut on macOS, but typically only supported on that platform to match OS
		// conventions users expect from other macOS apps.
		if (Zotero.isMac) {
			if (event.metaKey && event.shiftKey && !event.altKey && !event.ctrlKey) {
				if (event.key == '[') {
					Zotero_Tabs.selectPrev();
					event.preventDefault();
					event.stopPropagation();
					return;
				}
				else if (event.key == ']') {
					Zotero_Tabs.selectNext();
					event.preventDefault();
					event.stopPropagation();
					return;
				}
			}
			else if (event.metaKey && event.altKey) {
				if (event.key == Zotero.arrowPreviousKey) {
					Zotero_Tabs.selectPrev();
					event.preventDefault();
					event.stopPropagation();
					return;
				}
				else if (event.key == Zotero.arrowNextKey) {
					Zotero_Tabs.selectNext();
					event.preventDefault();
					event.stopPropagation();
					return;
				}
			}
		}
		
		// Tab navigation: Ctrl-Tab / Ctrl-Shift-Tab
		if (event.ctrlKey && !event.altKey && !event.metaKey && event.key == 'Tab') {
			if (event.shiftKey) {
				Zotero_Tabs.selectPrev();
				event.preventDefault();
				event.stopPropagation();
				return;
			}
			else {
				Zotero_Tabs.selectNext();
				event.preventDefault();
				event.stopPropagation();
				return;
			}
		}
		
		// Tab navigation: CmdOrCtrl-1 through 9
		// Jump to tab N (or to the last tab if there are less than N tabs)
		// CmdOrCtrl-9 is specially defined to jump to the last tab no matter how many there are.
		if (cmdOrCtrlOnly) {
			let tabNumberMatch = event.code.match(TAB_NUMBER_CODE_RE);
			if (tabNumberMatch) {
				let tabNumber = tabNumberMatch[1];
				switch (tabNumber) {
					case '1':
					case '2':
					case '3':
					case '4':
					case '5':
					case '6':
					case '7':
					case '8':
						Zotero_Tabs.jump(parseInt(tabNumber) - 1);
						event.preventDefault();
						event.stopPropagation();
						return;
					case '9':
						Zotero_Tabs.selectLast();
						event.preventDefault();
						event.stopPropagation();
						return;
				}
			}
		}

	}
	
	/*
	 * Bubbling listener for navigation or shortcuts keydown events that should be
	 * handled only if no lower-level element overrode it by stopping event propagation.
	 * E.g. Escape when reader is opened refocuses the scrollable area of the reader. This should
	 * not happen if Escape was pressed when a menupopup is opened - just let menupopup handle the
	 * Escape and close the popup.
	 */
	function handleKeyDown(event, from) {
		if (!Zotero_Tabs.selectedIsLibrary) {
			// Escape from outside of the reader will focus reader's scrollable area
			if (event.key === 'Escape') {
				if (!document.activeElement.classList.contains('reader')) {
					let reader = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID);
					if (reader) {
						reader.focus();
					}
				}
			}
			// Tab into the reader from outside of it (e.g. from the contextPane)
			// will focus the scrollable area
			else if (event.key === 'Tab') {
				if (!document.activeElement.classList.contains('reader')) {
					setTimeout(() => {
						if (document.activeElement.classList.contains('reader')) {
							let reader = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID);
							if (reader) {
								reader.focus();
							}
						}
					});
				}
			}
		}
		
		let tgt = event.target;
		if ([" ", "Enter"].includes(event.key)
			&& (["button", "toolbarbutton"].includes(tgt.tagName)
				|| tgt.classList.contains("keyboard-clickable"))) {
			event.target.click();
			// Some menus have a history of not opening on programmatic click
			// If event.target.click above worked, this will be a noop.
			if (event.target.menupopup) {
				event.target.open = true;
			}
			event.preventDefault();
			event.stopPropagation();
			return;
		}
		try {
			// Ignore keystrokes outside of Zotero pane
			if (!(event.originalTarget.ownerDocument instanceof HTMLDocument)) {
				return;
			}
		}
		catch (e) {
			Zotero.debug(e);
		}
		
		if (Zotero.locked) {
			event.preventDefault();
			return;
		}

		if (from && Zotero_Tabs.isLibraryTab(from)) {
			// Highlight collections containing selected items
			//
			// We use Control (17) on Windows and Linux because Alt triggers the menubar;
			// On Mac, we use Option (18)
			let enableHighlight = false;
			if (Zotero.isMac) {
				enableHighlight = !event.shiftKey && !event.metaKey && event.key == "Alt" && !event.ctrlKey;
			}
			else {
				enableHighlight = !event.shiftKey && !event.metaKey && event.key == "Control" && !event.altKey;
			}
			// The item tree's DOM id has a view-specific suffix (e.g. "item-tree-main-default",
			// "item-tree-main-recentlyRead"), so match on the prefix to cover all views
			let isItemTreeFocused = document.activeElement.id.startsWith("item-tree-main");
			// Only highlight collections when itemTree is focused to try to avoid
			// conflicts with other shortcuts
			if (enableHighlight && isItemTreeFocused) {
				// On windows, the event is re-triggered multiple times
				// for as long as Control is held.
				// To account for that, stop if a highlight timer already exists.
				if (this.highlightTimer) {
					return;
				}
				this.highlightTimer = Components.classes["@mozilla.org/timer;1"].
					createInstance(Components.interfaces.nsITimer);
				// {} implements nsITimerCallback
				this.highlightTimer.initWithCallback({
					notify: () => this._setHighlightedRowsCallback()
				}, 225, Components.interfaces.nsITimer.TYPE_ONE_SHOT);
			}
			// If anything but Ctlr/Options was pressed, most likely a different shortcut using Ctlr/Options
			// is being used (e.g. Ctrl-Shift-A on windows). In that case, stop highlighting
			else if ((Zotero.isMac && event.altKey) || (!Zotero.isMac && event.ctrlKey)) {
				if (this.highlightTimer) {
					this.highlightTimer.cancel();
					this.highlightTimer = null;
				}
				ZoteroPane.collectionsView?.setHighlightedRows();
			}
		}
	}
	
	this.handleBlur = (event) => {
		// If one tabs through the item/context pane all the way to the end and
		// the focus leaves the pane, wrap it around to refocus the selected tab
		let itemPane = this.itemPane;
		let contextPane = document.getElementById("zotero-context-pane");
		let loosingFocus = event.target;
		let receivingFocus = event.relatedTarget;
		let itemPaneLostFocus = !!itemPane
			&& itemPane.contains(loosingFocus) && !itemPane.contains(receivingFocus);
		let contextPaneLostFocus = contextPane.contains(loosingFocus) && !contextPane.contains(receivingFocus);
		// Do not do anything if the window lost focus or if the last
		// keypress was anything but a Tab. That way, it won't interfere with other navigation such as
		// Shift-tab from the header into the itemsView.
		if (Services.focus.activeWindow === window && this.lastKeyPress === "Tab"
			&& (itemPaneLostFocus || contextPaneLostFocus)) {
			// event.relatedTarget is null when moving focus in or out of <iframe> or <browser>
			// so make sure to not refocus tabs when focusing inside of note-editor or reader
			if (receivingFocus) {
				Zotero_Tabs.moveFocus("current");
			}
			this.lastKeyPress = null;
		}
		// When focus shifts, unless we are inside of a panel, save
		// the last focused element to be able to return focus to it when the panel closes
		if (!event.target.closest("panel")) {
			this.lastFocusedElement = event.target;
			// Special treatment to focus on quick-search dropmarker inside of the shadow DOM
			if (this.lastFocusedElement.id == "zotero-tb-search-dropmarker") {
				this.lastFocusedElement = this.libraryView.getElement("zotero-tb-search")._searchModePopup.parentElement;
			}
		}
		if (this.highlightTimer) {
			this.highlightTimer.cancel();
			this.highlightTimer = null;
		}
		ZoteroPane_Local.collectionsView?.setHighlightedRows();
	}

	function handleKeyUp(event) {
		// When Option/Control is released, clear collection highlighting
		if ((Zotero.isMac && event.key == "Alt")
				|| (!Zotero.isMac && event.key == "Control")) {
			if (this.highlightTimer) {
				this.highlightTimer.cancel();
				this.highlightTimer = null;
			}
			ZoteroPane_Local.collectionsView?.setHighlightedRows();
			return;
		}
	}
	
	
	this.handleClose = function (event) {
		// Close the selected tab if it can be closed, which closes the window when it's the
		// window's last tab
		if (Zotero_Tabs.canClose()) {
			Zotero_Tabs.close();
			return;
		}
		window.close();
	};
	
	
	/*
	 * Highlights collections containing selected items on Ctrl (Win) or
	 * Option/Alt (Mac/Linux) press
	 */
	this._setHighlightedRowsCallback = async function () {
		let libraryView = this.libraryView;
		var objects = this.getSelectedObjects();
		
		// If no items or an unreasonable number, don't try
		if (!objects.length || objects.length > 100) return;
		
		var collections = objects.filter(o => o instanceof Zotero.Collection);
		var items = objects.filter(o => o instanceof Zotero.Item);
		
		// Get parent collections of collections
		var toHighlight = [];
		for (let collection of collections) {
			if (collection.parentID) {
				toHighlight.push(collection.parentID);
			}
		}
		// Get collections containing items
		toHighlight.push(...(await Zotero.Collections.getCollectionsContainingItems(
			items.map(x => x.id),
			true
		)));
		var treeViewIDs = toHighlight.map(id => 'C' + id);
		var userLibraryID = Zotero.Libraries.userLibraryID;
		// If no collections selected and every item is in My Publications, highlight that
		var allInPublications = !collections.length && items.every((item) => {
			return item.libraryID == userLibraryID && item.inPublications;
		});
		if (allInPublications) {
			treeViewIDs.push("P" + Zotero.Libraries.userLibraryID);
		}
		if (treeViewIDs.length && libraryView?.isConnected) {
			await libraryView.collectionsView.setHighlightedRows(treeViewIDs);
		}
	};
	
	
	function handleKeyPress(event) {
		var from = event.originalTarget.id;
		
		if (Zotero.locked) {
			event.preventDefault();
			return;
		}

		if (this.itemsView && from == this.itemsView.id) {
			// Focus TinyMCE explicitly on tab key, since the normal focusing doesn't work right
			if (!event.shiftKey && event.keyCode == event.DOM_VK_TAB) {
				if (ZoteroPane.itemPane.mode == "note") {
					ZoteroPane.libraryView.getElement('zotero-note-editor').focus();
					event.preventDefault();
					return;
				}
			}
			else if ((event.keyCode == event.DOM_VK_BACK_SPACE && Zotero.isMac) ||
					event.keyCode == event.DOM_VK_DELETE) {
				// If Cmd/Shift delete, use forced mode, which does different
				// things depending on the context
				var force = event.metaKey || (!Zotero.isMac && event.shiftKey);
				ZoteroPane_Local.deleteSelectedItems(force);
				event.preventDefault();
				return;
			}
		}
		
		var command = Zotero.Keys.getCommand(event.key);
		if (!command) {
			return;
		}

		// Ignore modifiers other than Ctrl-Shift/Cmd-Shift
		if (!((Zotero.isMac ? event.metaKey : event.ctrlKey) && event.shiftKey)) {
			return;
		}
		
		Zotero.debug('Keyboard shortcut: ' + command);
		
		// Errors don't seem to make it out otherwise
		try {
			switch (command) {
				case 'library':
					ZoteroPane.libraryView.getElement(ZoteroPane.collectionsView.id).focus();
					break;
				case 'quicksearch':
					ZoteroPane.libraryView.getElement('zotero-tb-search-textbox').select();
					break;
				case 'newItem':
					(async function () {
						// Default to most recent item type from here or the New Type menu,
						// or fall back to 'book'
						var mru = Zotero.Prefs.get('newItemTypeMRU');
						var type = mru ? mru.split(',')[0] : 'book';
						await ZoteroPane.newItem(Zotero.ItemTypes.getID(type));
						let itemBox = ZoteroPane.libraryView.getElement('zotero-editpane-info-box');
						// Ensure itemBox is opened
						itemBox.open = true;
						var menu = itemBox.itemTypeMenu;
						// If the new item's type is changed immediately, update the MRU
						var handleTypeChange = function () {
							this.addItemTypeToNewItemTypeMRU(Zotero.ItemTypes.getName(menu.getAttribute('value')));
							itemBox.removeHandler('itemtypechange', handleTypeChange);
						}.bind(this);
						// Don't update the MRU on subsequent opens of the item type menu
						var removeTypeChangeHandler = function () {
							itemBox.removeHandler('itemtypechange', handleTypeChange);
							itemBox.itemTypeMenu.firstChild.removeEventListener('popuphiding', removeTypeChangeHandler);
						};
						itemBox.addHandler('itemtypechange', handleTypeChange);
						itemBox.itemTypeMenu.firstChild.addEventListener('popuphiding', removeTypeChangeHandler);
						
						Services.focus.setFocus(menu, Services.focus.FLAG_SHOWRING);
						itemBox.itemTypeMenu.menupopup.openPopup(menu, "before_start", 0, 0);
					}.bind(this)());
					break;
				case 'newNote':
					// If a regular item is selected, use that as the parent.
					// If a child item is selected, use its parent as the parent.
					// Otherwise create a standalone note.
					var parentKey = false;
					var items = ZoteroPane_Local.getSelectedItems();
					if (items.length == 1) {
						if (items[0].isRegularItem()) {
							parentKey = items[0].key;
						}
						else {
							parentKey = items[0].parentItemKey;
						}
					}
					// Use key that's not the modifier as the popup toggle
					ZoteroPane_Local.newNote(event.altKey, parentKey);
					break;
				case 'sync':
					Zotero.Sync.Runner.sync();
					break;
				case 'saveToZotero':
					var collectionTreeRows = this.getCollectionTreeRows();
					if (collectionTreeRows[0].isFeedsOrFeed()) {
						this.itemPane.translateSelectedItems();
					} else {
						Zotero.debug(command + ' does not do anything in non-feed views')
					}
					break;
				case 'toggleAllRead':
					var collectionTreeRows = this.getCollectionTreeRows();
					if (collectionTreeRows[0].isFeed()) {
						this.markFeedRead();
					}
					break;
				case 'toggleRead': {
					// Toggle read/unread
					let rows = this.getCollectionTreeRows();
					if (!rows.some(row => row.isFeedsOrFeed())) return;
					this.toggleSelectedItemsRead();
					if (itemReadTimeout) {
						clearTimeout(itemReadTimeout);
						itemReadTimeout = null;
					}
					break;
				}
				
				// Handled by <key>s in standalone.js, pointing to <command>s in zoteroPane.xul,
				// which are enabled or disabled by this.updateQuickCopyCommands(), called by
				// this.itemSelected()
				case 'copySelectedItemCitationsToClipboard':
				case 'copySelectedItemsToClipboard':
					return;
				
				default:
					throw new Error('Command "' + command + '" not found in ZoteroPane_Local.handleKeyPress()');
			}
		}
		catch (e) {
			Zotero.debug(e, 1);
			Components.utils.reportError(e);
		}
		
		event.preventDefault();
	}
	
	
	/*
	 * Create a new item
	 *
	 * _data_ is an optional object with field:value for itemData
	 */
	this.newItem = async function (typeID, data, row, manual) {
		// The item goes in the view the action started in, even if another tab is selected by the
		// time the item can be saved
		let libraryView = this.libraryView;
		// Shouldn't be reachable with multiple libraries selected (toolbar is disabled),
		// but just in case
		let rows = this.getCollectionTreeRows();
		if (new Set(rows.map(r => r.ref.libraryID)).size > 1) {
			return;
		}

		if ((row === undefined || row === null) && rows.length) {
			row = this.collectionsView.selection.focused;
			
			// Make sure currently selected view is editable
			if (!this.canEdit(row)) {
				this.displayCannotEditLibraryMessage();
				return;
			}
		}
		
		await this.itemPane.handleBlur();
		
		if (row !== undefined && row !== null) {
			var collectionTreeRow = libraryView.collectionsView.getRow(row);
			var libraryID = collectionTreeRow.ref.libraryID;
		}
		else {
			var libraryID = Zotero.Libraries.userLibraryID;
			var collectionTreeRow = null;
		}
		
		let selectedCollectionTreeRows = rows.filter(r => r.isCollection());

		let itemID;
		await Zotero.DB.executeTransaction(async function () {
			var item = new Zotero.Item(typeID);
			item.libraryID = libraryID;
			for (var i in data) {
				item.setField(i, data[i]);
			}
			itemID = await item.save();
			
			for (let r of selectedCollectionTreeRows) {
				await r.ref.addItem(itemID);
			}
		});
		
		if (libraryView?.isConnected) {
			// Expand the item pane if it's closed
			if (libraryView.itemPane.hasAttribute("collapsed")) {
				libraryView.itemPane.removeAttribute("collapsed");
			}
			
			//set to Info tab
			libraryView.getElement('zotero-view-item').selectedIndex = 0;
		}
		
		// Ensure item is visible
		await this.selectItems([itemID], { libraryView });

		if (manual) {
			// Update most-recently-used list for New Item menu
			this.addItemTypeToNewItemTypeMRU(Zotero.ItemTypes.getName(typeID));
			if (libraryView?.isConnected) {
				let itemBox = libraryView.itemPane.querySelector("info-box");
				// Make sure the item box is opened
				itemBox.open = true;
				// Focus the title field
				itemBox.getTitleField().focus();
			}
		}
		
		return Zotero.Items.getAsync(itemID);
	};
	
	
	this.addItemTypeToNewItemTypeMRU = function (itemType) {
		if (!itemType) {
			throw new Error(`Item type not provided`);
		}
		var mru = Zotero.Prefs.get('newItemTypeMRU');
		if (mru) {
			var mru = mru.split(',');
			var pos = mru.indexOf(itemType);
			if (pos != -1) {
				mru.splice(pos, 1);
			}
			mru.unshift(itemType);
		}
		else {
			var mru = [itemType];
		}
		Zotero.Prefs.set('newItemTypeMRU', mru.slice(0, 5).join(','));
	}
	
	
	this.newCollection = async function (parentKey = null, libraryID = null) {
		if (libraryID === null ? !this.canEditLibrary() : !Zotero.Libraries.get(libraryID).editable) {
			this.displayCannotEditLibraryMessage();
			return null;
		}
		
		libraryID ??= this.getSelectedLibraryIDs()[0];
		
		// Get a unique "Untitled" name for this level in the collection hierarchy
		var collections;
		var parentCollectionID = null;
		if (parentKey) {
			let parent = Zotero.Collections.getIDFromLibraryAndKey(libraryID, parentKey);
			collections = Zotero.Collections.getByParent(parent);
			parentCollectionID = parent;
		}
		else {
			collections = Zotero.Collections.getByLibrary(libraryID);
		}
		var prefix = Zotero.getString('pane.collections.untitled');
		var name = Zotero.Utilities.Internal.getNextName(
			prefix,
			collections.map(c => c.name).filter(n => n.startsWith(prefix))
		);
		
		var io = { name, libraryID, parentCollectionID };
		window.openDialog("chrome://zotero/content/newCollectionDialog.xhtml",
			"_blank", "chrome,modal,centerscreen,resizable=no", io);
		var dataOut = io.dataOut;
		if (!dataOut) {
			return null;
		}
		
		if (!dataOut.name) {
			dataOut.name = name;
		}
		
		var collection = new Zotero.Collection();
		collection.libraryID = dataOut.libraryID;
		collection.name = dataOut.name;
		collection.parentID = dataOut.parentCollectionID;
		return collection.saveTx();
	};
	
	this.importFeedsFromOPML = async function (event) {
		while (true) {
			let fp = new FilePicker();
			fp.init(window, Zotero.getString('fileInterface.importOPML'), fp.modeOpen);
			fp.appendFilter(Zotero.getString('fileInterface.OPMLFeedFilter'), '*.opml; *.xml');
			fp.appendFilters(fp.filterAll);
			if ((await fp.show()) == fp.returnOK) {
				var contents = await Zotero.File.getContentsAsync(fp.file);
				var success = await Zotero.Feeds.importFromOPML(contents);
				if (success) {
					return true;
				}
				// Try again
				Zotero.alert(window, Zotero.getString('general.error'), Zotero.getString('fileInterface.unsupportedFormat'));
			} else {
				return false;
			}
		}
	};
	
	
	this.newFeedFromURL = async function () {
		let data = {};
		window.openDialog('chrome://zotero/content/feedSettings.xhtml',
			null, 'centerscreen, modal', data);
		if (!data.cancelled) {
			let feed = new Zotero.Feed();
			feed.url = data.url;
			feed.name = data.title;
			feed.refreshInterval = data.ttl;
			feed.cleanupReadAfter = data.cleanupReadAfter;
			feed.cleanupUnreadAfter = data.cleanupUnreadAfter;
			await feed.saveTx();
			await feed.updateFeed();
		}
	};
	
	this.newGroup = function () {
		this.loadURI(Zotero.Groups.addGroupURL);
	}
	
	this.setVirtual = function (libraryID, type, show, select) {
		return this.collectionsView.toggleVirtualCollection(libraryID, type, show, select);
	};


	this.openAdvancedSearchWindow = function () {
		Zotero.debug(`ZoteroPane.openAdvancedSearchWindow() is deprecated -- use ZoteroPane.toggleAdvancedSearchState() instead`);
		this.toggleAdvancedSearchState('open');
	};
	
	
	/**
	 * Enable or disable toolbar icons, menu options, and commands as necessary
	 */
	this._updateEnabledActionsForCollectionTreeRows = function (collectionTreeRows) {
		const disableIfNoEdit = [
			"menu_newItem",
			"cmd_zotero_addByIdentifier",
			"menu_attachmentAdd",
			"menu_noteAdd",
			
			"cmd_zotero_newCollection",
			"cmd_zotero_import",
			"cmd_zotero_importFromClipboard",
			
			"cmd_zotero_newStandaloneFileAttachment",
			"cmd_zotero_newStandaloneLinkedFileAttachment",
			"cmd_zotero_newChildFileAttachment",
			"cmd_zotero_newChildLinkedFileAttachment",
			"cmd_zotero_newChildURLAttachment",
			"cmd_zotero_newStandaloneNote",
			"cmd_zotero_newChildNote",
			
			"zotero-tb-add",
			"zotero-tb-lookup",
			"zotero-tb-attachment-add",
			"zotero-tb-note-add",
		];
		// Disable item/collection creation when selected rows span multiple libraries
		let multipleLibraries = new Set(
			collectionTreeRows.map(o => (o.isFeeds() ? -1 : o.ref.libraryID))
		).size > 1;

		for (let i = 0; i < disableIfNoEdit.length; i++) {
			let command = disableIfNoEdit[i];
			let el = this.libraryView?.getElement(command) || document.getElementById(command);
			if (!el) continue;
			
			if (!collectionTreeRows.length) {
				el.setAttribute("disabled", "true");
				continue;
			}
			
			// If a trash is selected, new collection depends on the
			// editability of the library
			if (collectionTreeRows[0].isTrash() && command == 'cmd_zotero_newCollection') {
				var overrideEditable = Zotero.Libraries.get(collectionTreeRows[0].ref.libraryID).editable;
			}
			else {
				var overrideEditable = false;
			}
			
			// Don't allow normal buttons in My Publications, because things need to
			// be dragged and go through the wizard
			let forceDisable = collectionTreeRows[0].isPublications()
				&& command != 'cmd_zotero_newCollection'
				&& command != 'zotero-tb-note-add';
			
			if ((collectionTreeRows.every(o => o.editable) || overrideEditable)
					&& !forceDisable && !multipleLibraries) {
				if(el.hasAttribute("disabled")) el.removeAttribute("disabled");
			} else {
				el.setAttribute("disabled", "true");
			}
		}
	};
	
	
	this.getCollectionTreeRow = function () {
		if (!this.collectionsView) {
			return false;
		}
		this.collectionsView._requireSingleSelection("ZoteroPane.getCollectionTreeRow()",
			"ZoteroPane.getCollectionTreeRows()");
		return this.getCollectionTreeRows()[0] || false;
	}
	
	
	/**
	 * The tab data for a library tab showing the selected collection tree rows
	 *
	 * @return {Object|null} - { title, icon, state }, or null if no rows are selected
	 */
	this._getSelectedCollectionsTabData = function () {
		let collectionTreeRows = this.getCollectionTreeRows();
		if (!collectionTreeRows.length) {
			// With no library view loaded, use a library tab's saved collection selection
			return Zotero_Tabs.getUnloadedLibraryTabData();
		}
		let focusedIndex = this.collectionsView.selection.focused;
		let focusedRow = this.collectionsView.getRow(focusedIndex);
		return {
			title: collectionTreeRows.length == 1
				? collectionTreeRows[0].getName()
				: Zotero.getString('tab-title-multiple-collections'),
			icon: focusedRow ? this.collectionsView.getIconName(focusedIndex) : null,
			state: {
				collections: collectionTreeRows.map(row => row.id),
				focusedCollection: focusedRow ? focusedRow.id : null
			}
		};
	};


	/**
	 * The tab data for a new library tab or window, based on the
	 * extensions.zotero.newLibraryTabTarget pref, which is either 'last' for this window's
	 * collection selection or a collection tree row id (e.g., 'L1' or 'C123')
	 *
	 * @return {Object} - { title, icon, state }
	 */
	this.getNewLibraryTabData = function () {
		let data = Zotero.Utilities.Internal.getNewLibraryTabTargetData()
			|| this._getSelectedCollectionsTabData();
		if (data) {
			return data;
		}
		// No selected rows to open, so fall back to My Library
		let library = Zotero.Libraries.get(Zotero.Libraries.userLibraryID);
		return {
			title: library.name,
			icon: 'library',
			state: { collections: ['L' + library.libraryID] }
		};
	};


	/**
	 * Open a new library tab showing the configured new-tab target
	 */
	this.newLibraryTab = function () {
		Zotero_Tabs.addLibraryTab(this.getNewLibraryTabData());
	};


	/**
	 * Open a new main window showing the configured new-tab target
	 */
	this.newWindow = function () {
		return Zotero.openMainWindow({ libraryTabState: this.getNewLibraryTabData().state });
	};


	/**
	 * Open the selected collection tree rows in a new library tab
	 *
	 * @param {CollectionTreeRow[]} [collectionTreeRows] - Rows to open instead of the selected rows
	 */
	this.openCollectionsInNewTab = function (collectionTreeRows) {
		// The first tab is selected, which makes it the active view, so read the rows first
		let tabs = this._getSelectedCollectionsTabsData(collectionTreeRows);
		for (let [i, data] of tabs.entries()) {
			Zotero_Tabs.addLibraryTab({ ...data, select: i == 0 });
		}
	};


	/**
	 * Open the selected collection tree rows in a new main window, each in a library tab of its
	 * own
	 *
	 * @param {CollectionTreeRow[]} [collectionTreeRows] - Rows to open instead of the selected rows
	 */
	this.openCollectionsInNewWindow = function (collectionTreeRows) {
		let [first, ...others] = this._getSelectedCollectionsTabsData(collectionTreeRows);
		if (!first) {
			return null;
		}
		return Zotero.openMainWindow({ libraryTabState: first.state, otherLibraryTabs: others });
	};


	/**
	 * The tab data for library tabs showing each of the selected collection tree rows
	 *
	 * @param {CollectionTreeRow[]} [collectionTreeRows] - Rows to use instead of the selected rows
	 * @return {Object[]} - { title, icon, state } for each row
	 */
	this._getSelectedCollectionsTabsData = function (collectionTreeRows) {
		collectionTreeRows ??= this.getCollectionTreeRows();
		if (!collectionTreeRows.length) {
			let data = this._getSelectedCollectionsTabData();
			return data ? [data] : [];
		}
		let collectionsView = this.collectionsView;
		return collectionTreeRows.map(row => ({
			title: row.getName(),
			icon: collectionsView.getIconName(collectionsView.getRowIndexByID(row.id)),
			state: { collections: [row.id], focusedCollection: row.id }
		}));
	};
	
	
	this.updateAddAttachmentMenu = function (event, popup) {
		if (event.target !== popup) {
			return;
		}
		if (!this.canEdit()) {
			for (let node of popup.childNodes) {
				if (node.tagName == 'menuitem') {
					node.disabled = true;
				}
			}
			return;
		}
		
		var items = ZoteroPane.getSelectedItems();
		var oneItemSelected = items.length == 1 && items[0].isRegularItem();
		var canEditFiles = this.canEditFiles();
		var commandsEnabled = [
			['cmd_zotero_newStandaloneFileAttachment', canEditFiles],
			['cmd_zotero_newStandaloneLinkedFileAttachment', canEditFiles],
			['cmd_zotero_newChildFileAttachment', oneItemSelected && canEditFiles],
			['cmd_zotero_newChildLinkedFileAttachment', oneItemSelected && canEditFiles],
			['cmd_zotero_newChildURLAttachment', oneItemSelected],
		];
		for (let command of commandsEnabled) {
			document.getElementById(command[0]).toggleAttribute('disabled', !command[1]);
		}

		Zotero.MenuManager.updateMenuPopup(
			popup,
			"main/library/addAttachment",
			{
				event,
				getContext: () => ({
					items,
					tabType: "library",
					tabSubType: undefined,
					tabID: ZoteroPane.libraryView.tabID,
				})
			}
		);
	};
	
	/**
	 * @return {Promise}
	 */
	this.updateNewNoteMenu = function (event, popup) {
		if (event.target !== popup) {
			return;
		}
		var items = ZoteroPane_Local.getSelectedItems();
		var cmd = document.getElementById('cmd_zotero_newChildNote');
		cmd.toggleAttribute("disabled", !this.canEdit() ||
			!(items.length == 1 && (items[0].isRegularItem() || !items[0].isTopLevelItem())));
		
		Zotero.MenuManager.updateMenuPopup(
			popup,
			"main/library/addNote",
			{
				event,
				getContext: () => ({
					items,
					tabType: "library",
					tabSubType: undefined,
					tabID: ZoteroPane.libraryView.tabID,
				})
			}
		);
	};
	
	/**
	 * Update the <command> elements that control the shortcut keys and the enabled state of the
	 * "Copy Citation"/"Copy Bibliography"/"Copy as"/"Copy Note" menu options. When disabled, the shortcuts are
	 * still caught in handleKeyPress so that we can show an alert about not having references selected.
	 */
	this.updateQuickCopyCommands = function (selectedItems) {
		let canCopy = false;
		// If all items are notes/attachments and at least one note is not empty
		if (selectedItems.every(item => item.isNote() || item.isAttachment())) {
			if (selectedItems.some(item => item.note)) {
				canCopy = true;
			}
		}
		else {
			let format = Zotero.QuickCopy.getFormatFromURL(Zotero.QuickCopy.lastActiveURL);
			format = Zotero.QuickCopy.unserializeSetting(format);
			if (format.mode == 'bibliography') {
				canCopy = selectedItems.some(item => item.isRegularItem() || item.isAnnotation());
			}
			else {
				canCopy = true;
			}
		}
		
		document.getElementById('cmd_zotero_copyCitation').toggleAttribute('disabled', !canCopy);
		document.getElementById('cmd_zotero_copyBibliography').toggleAttribute('disabled', !canCopy);
		document.getElementById('cmd_zotero_copyAnnotation').toggleAttribute('disabled', !canCopy);
	};
	
	
	/**
	 * @return {Promise}
	 */
	this.reindexItem = async function () {
		let libraryView = this.libraryView;
		var items = this.getSelectedItems();
		if (!items) {
			return;
		}
		
		var itemIDs = [];

		for (var i=0; i<items.length; i++) {
			itemIDs.push(items[i].id);
		}
		
		await Zotero.FullText.indexItems(itemIDs, { complete: true });
		if (libraryView?.isConnected) {
			await libraryView.getElement('zotero-attachment-box').updateItemIndexedState();
		}
	};


	/**
	 * Add differentItemPredicate relations to each selected item and save.
	 * @return {Promise}
	 */
	this.markSelectedItemsAsDifferent = async function () {
		let items = this.getSelectedItems();
		await Zotero.DB.executeTransaction(async () => {
			for (let i = 0; i < items.length; i++) {
				let subject = items[i];
				for (let j = 0; j < items.length; j++) {
					if (i === j) continue;
					let object = items[j];
					subject.addRelation(Zotero.Relations.differentItemPredicate, Zotero.URI.getItemURI(object));
				}
				await subject.save();

				// Reusing a little hack from mergeItems() to remove
				// without fully recalculating duplicates
				await Zotero.Notifier.trigger('removeDuplicatesMaster', 'item', subject.id);
			}
		});
	};
	
	
	/**
	 * @return {Promise<Zotero.Item>} - The new Zotero.Item
	 */
	this.duplicateSelectedItem = async function () {
		var self = this;
		if (!self.canEdit()) {
			self.displayCannotEditLibraryMessage();
			return;
		}
		
		var item = self.getSelectedItems()[0];
		// The duplicate goes in the view the action started in, even if another tab is selected
		// by the time it can be saved
		let libraryView = self.libraryView;
		let collectionTreeRows = self.getCollectionTreeRows();
		if (item.isNote()
			&& !((await Zotero.Notes.ensureEmbeddedImagesAreAvailable(item)))
			&& !Zotero.Notes.promptToIgnoreMissingImage()) {
			return;
		}
		
		var newItem;
		
		await Zotero.DB.executeTransaction(async function () {
			newItem = item.clone();
			// If in collections, add new item to all selected collections
			// that the original item belongs to
			if (newItem.isTopLevelItem()) {
				let collectionIDs = collectionTreeRows
					.filter(r => r.isCollection() && item.inCollection(r.ref.id))
					.map(r => r.ref.id);
				if (collectionIDs.length) {
					newItem.setCollections(collectionIDs);
				}
			}
			await newItem.save();
			if (item.isNote() && Zotero.Libraries.get(newItem.libraryID).filesEditable) {
				await Zotero.Notes.copyEmbeddedImages(item, newItem);
			}
			for (let relItemKey of item.relatedItems) {
				try {
					let relItem = await Zotero.Items.getByLibraryAndKeyAsync(item.libraryID, relItemKey);
					if (relItem.addRelatedItem(newItem)) {
						await relItem.save({
							skipDateModifiedUpdate: true
						});
					}
				}
				catch (e) {
					Zotero.logError(e);
				}
			}
		});
		
		await self.selectItems([newItem.id], { libraryView });
		
		return newItem;
	};
	

	this.duplicateAndConvertSelectedItem = async function () {
		if (this.getSelectedItems().length != 1
				|| !['book', 'bookSection'].includes(this.getSelectedItems()[0].itemType)) {
			throw new Error('duplicateAndConvertSelectedItem requires a single book or bookSection to be selected');
		}

		let authorCreatorType = Zotero.CreatorTypes.getID('author');
		let bookAuthorCreatorType = Zotero.CreatorTypes.getID('bookAuthor');
		
		let libraryView = this.libraryView;
		let original = this.getSelectedItems()[0];
		let duplicate = await this.duplicateSelectedItem();
		if (!duplicate) return null;
		
		// TODO: Move this logic to duplicateSelectedItem() with a `targetItemType` flag to avoid
		// extra saves?
		if (duplicate.itemType == 'book') {
			duplicate.setType(Zotero.ItemTypes.getID('bookSection'));
			for (let i = 0; i < duplicate.numCreators(); i++) {
				let creator = duplicate.getCreator(i);
				if (creator.creatorTypeID == authorCreatorType) {
					creator.creatorTypeID = bookAuthorCreatorType;
				}
				duplicate.setCreator(i, creator);
			}
			// Remove related-item relations to other book sections of this book
			for (let relItemKey of [...duplicate.relatedItems]) {
				let relItem = await Zotero.Items.getByLibraryAndKeyAsync(
					duplicate.libraryID, relItemKey
				);
				if (relItem.itemType == 'bookSection'
						&& relItem.getField('bookTitle') == original.getField('title')) {
					duplicate.removeRelatedItem(relItem);
					relItem.removeRelatedItem(duplicate);
					await relItem.saveTx();
				}
			}
		}
		else {
			duplicate.setField('title', false); // So bookTitle becomes title
			duplicate.setType(Zotero.ItemTypes.getID('book'));
			// Get creators from the original item because setType() will have changed the types
			let creators = original.getCreators()
				// Remove authors of the individual book section
				.filter(creator => creator.creatorTypeID !== authorCreatorType);
			for (let creator of creators) {
				if (creator.creatorTypeID == bookAuthorCreatorType) {
					creator.creatorTypeID = authorCreatorType;
				}
			}
			duplicate.setCreators(creators);
		}
		
		duplicate.setField('abstractNote', '');
		duplicate.setField('DOI', '');

		duplicate.addRelatedItem(original);
		original.addRelatedItem(duplicate);
		
		await original.saveTx({ skipDateModifiedUpdate: true });
		await duplicate.saveTx();
		
		if (libraryView?.isConnected) {
			libraryView.itemPane.querySelector("info-box").getTitleField().focus();
		}
		return duplicate;
	};
	

	/**
	 * Return whether every selected item can be deleted from the current
	 * collection context (library, trash, collection, etc.).
	 *
	 * @return {Boolean}
	 */
	this.canDeleteSelectedItems = function () {
		let collectionTreeRows = this.getCollectionTreeRows();
		if (collectionTreeRows[0].isTrash()) {
			for (let index of this.itemsView.selection.selected) {
				while (index != -1 && !this.itemsView.getRow(index).ref.deleted) {
					index = this.itemsView.getParentIndex(index);
				}
				if (index == -1) {
					return false;
				}
			}
		}
		else if (collectionTreeRows[0].isShare()) {
			return false;
		}
		// If multiple items are selected and only some are annotations, disallow delete unless we
		// are in the trash, in which case any selected item can be erased
		let selected = this.itemsView.getSelectedItems();
		if (!selected.every(item => item.isAnnotation())
			&& selected.some(item => item.isAnnotation())) {
			return collectionTreeRows[0].isTrash();
		}
		return true;
	};

	
	this.deleteSelectedItem = function () {
		Zotero.debug("ZoteroPane_Local.deleteSelectedItem() is deprecated -- use ZoteroPane_Local.deleteSelectedItems()");
		this.deleteSelectedItems();
	}
	
	/*
	 * Remove, trash, or delete item(s), depending on context
	 *
	 * @param  {Boolean}  [force=false]     Trash or delete even if in a collection or search,
	 *                                      or trash without prompt in library
	 * @param  {Boolean}  [fromMenu=false]  If triggered from context menu, which always prompts for deletes
	 */
	this.deleteSelectedItems = async function (force, fromMenu) {
		if (!this.itemsView || !this.itemsView.selection.count) {
			return;
		}
		var collectionTreeRows = this.getCollectionTreeRows();
		
		if (!collectionTreeRows[0].isTrash() && !collectionTreeRows[0].isBucket() && !this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		var toTrash = {
			title: Zotero.getString('pane.items.trash.title'),
			text: Zotero.getString(
				'pane.items.trash' + (this.itemsView.selection.count > 1 ? '.multiple' : '')
			)
		};
		var toDelete = {
			title: Zotero.getString('pane.items.delete.title'),
			text: Zotero.getString(
				'pane.items.delete' + (this.itemsView.selection.count > 1 ? '.multiple' : '')
			)
		};
		var toRemove = {
			title: Zotero.getString('pane.items.remove.title'),
			text: Zotero.getString(
				'pane.items.remove' + (this.itemsView.selection.count > 1 ? '.multiple' : '')
			)
		};

		if (!this.canDeleteSelectedItems()) {
			return;
		}
		var prompt;
		// Backspace on annotation items = prompt to erase
		if (this.itemsView.getSelectedItems().every(item => item.isAnnotation())) {
			prompt = toDelete;
		}
		else if (collectionTreeRows[0].isPublications()) {
			let toRemoveFromPublications = {
				title: Zotero.getString('pane.items.removeFromPublications.title'),
				text: Zotero.getString(
					'pane.items.removeFromPublications' + (this.itemsView.selection.count > 1 ? '.multiple' : '')
				)
			};
			prompt = force ? toTrash : toRemoveFromPublications;
		}
		else if (collectionTreeRows[0].isRecentlyRead()) {
			prompt = force ? toTrash : toRemove;
		}
		else if (collectionTreeRows[0].isLibrary(true)
				|| collectionTreeRows.some(row => row.isSearch())
				|| collectionTreeRows[0].isUnfiled()
				|| collectionTreeRows[0].isRetracted()
				|| collectionTreeRows[0].isDuplicates()) {
			// In library, don't prompt if meta key was pressed
			prompt = (force && !fromMenu) ? false : toTrash;
		}
		else if (collectionTreeRows.every(row => row.isCollection())) {
			if (force) {
				prompt = toTrash;
			}
			else {
				// Ignore unmodified action if only child items are selected
				if (this.itemsView.getSelectedItems().every(item => !item.isTopLevelItem())) {
					return;
				}

				// If unmodified, recursiveCollections is true, and items are in
				// descendant collections (even if also in the selected collection),
				// prompt to remove from all
				if (Zotero.Prefs.get('recursiveCollections')) {
					// Removal recurses into the descendants of every selected collection
					// (see CollectionViewItemTree), so check all of them when deciding
					// whether to show the recursive-removal prompt
					let descendantIDs = collectionTreeRows
						.filter(row => row.isCollection())
						.flatMap(row => row.ref.getDescendents(false, 'collection').map(({ id }) => id));
					let inSubcollection = descendantIDs
						.some(id => this.itemsView.getSelectedItems()
							.some(item => item.inCollection(id)));
					if (inSubcollection) {
						var prompt = {
							title: Zotero.getString('pane.items.removeRecursive.title'),
							text: Zotero.getString(
								'pane.items.removeRecursive' + (this.itemsView.selection.count > 1 ? '.multiple' : '')
							)
						};
					}
					else {
						var prompt = toRemove;
					}
				}
				else {
					prompt = toRemove;
				}
			}
		}
		else if (collectionTreeRows[0].isTrash() || collectionTreeRows[0].isBucket()) {
			prompt = toDelete;
		}
		
		if (!prompt || Services.prompt.confirm(window, prompt.title, prompt.text)) {
			await this.itemsView.deleteSelection(force);
		}
	}
	
	
	this.mergeSelectedItems = function () {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		this.itemPane.mode = "duplicates";
		
		// Initialize the merge pane with the selected items
		this.itemPane._duplicatesPane.setItems(this.getSelectedItems());
	};


	/**
	 * Merge selected duplicate sets using the given key and sort direction
	 * to determine the master item.
	 *
	 * Fields are merged as if the user selected each set in Duplicate Items,
	 * left the "fields to keep" options at their default values, and clicked
	 * Merge.
	 *
	 * @param {String} sortField The Zotero.Item property to compare
	 * 		between items.
	 * @param {Boolean} descending If true, the master item in each duplicate
	 * 		set will be the item for which sortField is largest; if false, the
	 * 		smallest.
	 * @return {Promise}
	 */
	this.mergeAllDuplicates = async function (sortField, descending) {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}

		let { mergeItems } = ChromeUtils.importESModule("chrome://zotero/content/mergeItems.mjs");

		Zotero.showZoteroPaneProgressMeter(null, true);
		try {
			Zotero.debug('Merging all selected duplicate sets');

			let selectedIDs = new Set(
				Zotero.Items.keepParents(this.getSelectedItems()).map(item => item.id));
			let mergedIDs = new Set();
			let collectionTreeRow = this.getCollectionTreeRows()[0];
			for (let itemID of selectedIDs) {
				if (mergedIDs.has(itemID)) {
					continue;
				}

				let duplicates = await Zotero.Items.getAsync(
					collectionTreeRow.ref.getSetItemsByItemID(itemID)
						.filter(id => selectedIDs.has(id)));
				duplicates.forEach(dup => mergedIDs.add(dup.id));
				duplicates.sort((a, b) => (descending ? -1 : 1) * (
					a[sortField] > b[sortField] ? 1 : a[sortField] == b[sortField] ? 0 : -1
				));
				let masterItem = duplicates.shift();

				let ignoreFields = ['dateAdded', 'dateModified', 'accessDate'];
				let diff = masterItem.multiDiff(duplicates, ignoreFields);
				if (diff) {
					let masterItemJSON = masterItem.toJSON();
					for (let [field, values] of Object.entries(diff)) {
						if (!masterItemJSON[field]) {
							masterItemJSON[field] = values[0];
						}
					}
					masterItem.fromJSON(masterItemJSON);
				}

				// mergeItems() saves the master item, including our changes above
				await mergeItems(masterItem, duplicates);

				Zotero.updateZoteroPaneProgressMeter(mergedIDs.size / selectedIDs.size * 100);
				Zotero.debug(`Merged set with ${duplicates.length + 1} items`);
			}
		}
		finally {
			Zotero.hideZoteroPaneOverlays();
		}
	};
	
	
	this.relateSelectedItems = async function () {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		let selectedItems = this.getSelectedItems();
		let saveOptions = {
			skipDateModifiedUpdate: true
		};
		await Zotero.DB.executeTransaction(async () => {
			Zotero.UndoHistory.stageAction('undo-action-relate-items');
			for (let index1 = 0; index1 < selectedItems.length; index1++) {
				for (let index2 = index1 + 1; index2 < selectedItems.length; index2++) {
					let item1 = selectedItems[index1];
					let item2 = selectedItems[index2];
					item1.addRelatedItem(item2);
					item2.addRelatedItem(item1);
					await item1.save(saveOptions);
					await item2.save(saveOptions);
				}
			}
		});
	};
	
	
	this.unrelateSelectedItems = async function () {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		let selectedItems = this.getSelectedItems();
		let saveOptions = {
			skipDateModifiedUpdate: true
		};
		await Zotero.DB.executeTransaction(async () => {
			Zotero.UndoHistory.stageAction('undo-action-unrelate-items');
			for (let index1 = 0; index1 < selectedItems.length; index1++) {
				for (let index2 = index1 + 1; index2 < selectedItems.length; index2++) {
					let item1 = selectedItems[index1];
					let item2 = selectedItems[index2];
					await item1.removeRelatedItem(item2);
					await item2.removeRelatedItem(item1);
					await item1.save(saveOptions);
					await item2.save(saveOptions);
				}
			}
		});
	};
	
	
	this.deleteSelectedCollection = async function (deleteItems, collectionTreeRows) {
		collectionTreeRows ??= this.getCollectionTreeRows();
		if (!collectionTreeRows.length) {
			return;
		}
		
		// Don't allow deleting libraries
		if (collectionTreeRows.some(o => o.isLibrary(true)) && !collectionTreeRows.every(o => o.isFeed())) {
			return;
		}
		
		// Remove virtual duplicates collection
		if (collectionTreeRows[0].isDuplicates()) {
			this.setVirtual(collectionTreeRows[0].ref.libraryID, 'duplicates', false);
			return;
		}
		// Remove virtual unfiled collection
		else if (collectionTreeRows[0].isUnfiled()) {
			this.setVirtual(collectionTreeRows[0].ref.libraryID, 'unfiled', false);
			return;
		}
		// Remove virtual recently read collection
		else if (collectionTreeRows[0].isRecentlyRead()) {
			this.setVirtual(collectionTreeRows[0].ref.libraryID, 'recentlyRead', false);
			return;
		}
		// Remove virtual retracted collection
		else if (collectionTreeRows[0].isRetracted()) {
			this.setVirtual(collectionTreeRows[0].ref.libraryID, 'retracted', false);
			return;
		}
		// Hide "My Publications"
		else if (collectionTreeRows[0].isPublications()) {
			this.setVirtual(collectionTreeRows[0].ref.libraryID, 'publications', false);
			return;
		}
		
		if (!collectionTreeRows[0].editable && !collectionTreeRows[0].isFeedsOrFeed()) {
			this.displayCannotEditLibraryMessage();
			return;
		}

		// A mixed-type selection (e.g., a collection and a saved search) has no
		// coherent confirmation, so only delete a homogeneous selection
		if (collectionTreeRows.length > 1
				&& !collectionTreeRows.every(r => r.type === collectionTreeRows[0].type)) {
			return;
		}

		var ps = Services.prompt;
		buttonFlags = ps.BUTTON_POS_0 * ps.BUTTON_TITLE_IS_STRING
			+ ps.BUTTON_POS_1 * ps.BUTTON_TITLE_CANCEL;
		var title, message;
		var count = collectionTreeRows.length;
		// Work out the required title and message
		if (collectionTreeRows[0].isCollection()) {
			if (deleteItems) {
				[title, message] = await document.l10n.formatValues([
					{ id: 'collections-delete-with-items-title', args: { count } },
					{ id: 'collections-delete-with-items-message', args: { count } },
				]);
			}
			else {
				let keepItems;
				[title, message, keepItems] = await document.l10n.formatValues([
					{ id: 'collections-delete-title', args: { count } },
					{ id: 'collections-delete-message', args: { count } },
					{ id: 'collections-delete-keep-items', args: { count } },
				]);
				message = message + "\n\n" + keepItems;
			}
		}
		else if (collectionTreeRows[0].isFeed()) {
			title = Zotero.getString('pane.feed.deleteWithItems.title');
			message = Zotero.getString('pane.feed.deleteWithItems');
		}
		else if (collectionTreeRows[0].isSearch()) {
			[title, message] = await document.l10n.formatValues([
				{ id: 'collections-delete-search-title', args: { count } },
				{ id: 'collections-delete-search-message', args: { count } },
			]);
		}
			
		// Display prompt
		var index = ps.confirmEx(
			null,
			title,
			message,
			buttonFlags,
			title,
			"", "", "", {}
		);
		if (index == 0) {
			return this.collectionsView.deleteSelection(deleteItems, collectionTreeRows);
		}
	}

	this.clearAllLastRead = async function (collectionTreeRows = this.getCollectionTreeRows()) {
		if (collectionTreeRows.length != 1 || !collectionTreeRows[0].isRecentlyRead()) {
			return;
		}

		let result = Services.prompt.confirm(
			window,
			Zotero.getString('general.warning'),
			Zotero.getString('recently-read-clear-all-confirm')
		);
		if (!result) {
			return;
		}

		await Zotero.Items.clearAllLastRead(collectionTreeRows[0].ref.libraryID);
	};


	/**
	 * Check whether every selected item can be restored from trash
	 *
	 * @return {Boolean}
	 */
	this.canRestoreSelectedItems = function () {
		if (!this.getCollectionTreeRows()[0].isTrash()) {
			return false;
		}

		return this.getSelectedObjects().some(o => o.deleted);
	};
	
	
	/**
	 * @return {Promise}
	 */
	this.restoreSelectedItems = async function () {
		// The rows to restore from, which the transaction reads once it runs
		let itemsView = this.itemsView;
		let selectedObjects = this.getSelectedObjects();
		if (!selectedObjects.length) {
			return;
		}

		let isSelected = object => selectedObjects.includes(object);

		await Zotero.DB.executeTransaction(async () => {
			let undoAction;
			if (selectedObjects.every(o => o instanceof Zotero.Item)) {
				undoAction = 'undo-action-restore-items';
			}
			else if (selectedObjects.every(o => o instanceof Zotero.Collection)) {
				undoAction = 'undo-action-restore-collection';
			}
			else {
				undoAction = 'undo-action-restore-objects';
			}
			Zotero.UndoHistory.stageAction(undoAction, { count: selectedObjects.length });

			for (let row = 0; row < itemsView.rowCount; row++) {
				// Only look at top-level items
				if (itemsView.getLevel(row) !== 0
						|| !itemsView.getRow(row).isObjectRow) {
					continue;
				}

				let parent = itemsView.getRow(row).ref;
				let childIDs = [];
				let subcollections = [];
				if (parent instanceof Zotero.Collection) {
					// If the restored item is a collection, restore its subcollections too
					if (isSelected(parent)) {
						subcollections = parent.getDescendents(false, 'collection', true).map(col => col.id);
					}
				}
				else {
					if (!parent.isNote()) {
						childIDs.push(...parent.getNotes(true));
					}
					if (!parent.isAttachment()) {
						childIDs.push(...parent.getAttachments(true));
					}
				}
				let childItems = Zotero.Items.get(childIDs);
				if (isSelected(parent)) {
					if (parent.deleted) {
						parent.deleted = false;
						await parent.save();
					}

					let noneSelected = !childItems.some(isSelected);
					let allChildren = childItems.concat(Zotero.Collections.get(subcollections));
					for (let child of allChildren) {
						if ((noneSelected || isSelected(child)) && child.deleted) {
							child.deleted = false;
							await child.save();
						}
					}
				}
				else {
					for (let child of childItems) {
						if (isSelected(child) && child.deleted) {
							child.deleted = false;
							await child.save();
						}
					}
				}
			}
		});
	};
	
	
	/**
	 * @return {Promise}
	 */
	this.emptyTrash = async function (libraryID = this.getSelectedLibraryIDs()[0]) {
		var result = Services.prompt.confirm(
			null,
			"",
			Zotero.getString('pane.collections.emptyTrash') + "\n\n"
				+ Zotero.getString('general.actionCannotBeUndone')
		);
		if (result) {
			Zotero.showZoteroPaneProgressMeter(null, true);
			try {
				let deletedSearches = await Zotero.Searches.getDeleted(libraryID, true);
				await Zotero.Searches.erase(deletedSearches);
				let deletedCollections = await Zotero.Collections.getDeleted(libraryID, true);
				await Zotero.Collections.erase(deletedCollections);
				let deleted = await Zotero.Items.emptyTrash(
					libraryID,
					{
						onProgress: (progress, progressMax) => {
							var percentage = Math.round((progress / progressMax) * 100);
							Zotero.updateZoteroPaneProgressMeter(percentage);
						}
					}
				);
			}
			finally {
				Zotero.hideZoteroPaneOverlays();
			}
			await Zotero.purgeDataObjects();
			Zotero.UndoHistory.clear();
		}
	};
	
	
	// Currently only works on searches
	this.duplicateSelectedCollection = async function (rows = this.getCollectionTreeRows()) {
		var row = rows[0];
		if (!row) {
			return;
		}
		if (!row.editable) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		let o = row.ref.clone();
		o.name = await row.ref.ObjectsClass.getNextName(row.ref.libraryID, o.name);
		await o.saveTx();
	};
	
	
	this.editSelectedCollection = async function (rows = this.getCollectionTreeRows()) {
		var row = rows[0];
		if (!row) {
			return;
		}
		if (!row.editable) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		if (row.isCollection()) {
			this.collectionsView.startEditing(row);
		}
		else {
			this.setSavedSearchEditorState('open');
		}
	};

	// Move a collection (by default, the selected one) to specified target collection or library.
	// Target has to be in the same library as the collection.
	this.moveCollection = async (target, selected = this.getSelectedCollections()[0]) => {
		if (!selected) return;

		if (target.libraryID !== selected.libraryID) {
			throw new Error("Moving collections is only possible within the same library.");
		}
		if (target instanceof Zotero.Library) {
			selected.parentID = null;
		}
		else {
			selected.parentID = target.id;
		}
		
		await selected.saveTx({ undoAction: 'undo-action-move-collection' });
	};

	// Copy a collection (by default, the selected one) into another collection or library.
	// Partially, a replication of drag-drop mechanism from CollectionTree.onDrop.
	this.copyCollection = async (target, selected = this.getSelectedCollections()[0]) => {
		let collectionsView = this.collectionsView;
		if (!selected) return;

		let targetTreeRowID = `L${target.libraryID}`;
		if (target instanceof Zotero.Collection) {
			targetTreeRowID = `C${target.id}`;
			// Make sure the row is actually visible
			await collectionsView.expandToCollection(target.id);
		}
		let targetTreeRowIndex = collectionsView.getRowIndexByID(targetTreeRowID);
		let targetTreeRow = collectionsView.getRow(targetTreeRowIndex);
		let copyOptions = {
			tags: Zotero.Prefs.get('groups.copyTags'),
			childNotes: Zotero.Prefs.get('groups.copyChildNotes'),
			childLinks: Zotero.Prefs.get('groups.copyChildLinks'),
			childFileAttachments: Zotero.Prefs.get('groups.copyChildFileAttachments'),
			annotations: Zotero.Prefs.get('groups.copyAnnotations'),
		};
		collectionsView.executeCollectionCopy({
			collection: selected,
			targetCollectionID: target instanceof Zotero.Collection ? target.id : null,
			targetLibraryID: target.libraryID,
			targetTreeRow,
			copyOptions
		});
	};

	this.toggleSelectedItemsRead = async function () {
		await Zotero.FeedItems.toggleReadByID(this.getSelectedItems(true));
	};

	this.markFeedRead = async function (rows = this.getCollectionTreeRows()) {
		if (!rows.length) return;

		let feeds = rows.some(row => row.isFeeds()) ? Zotero.Feeds.getAll() : rows.map(row => row.ref);
		for (let feed of feeds) {
			let feedItemIDs = await Zotero.FeedItems.getAll(feed.libraryID, true, false, true);
			await Zotero.FeedItems.toggleReadByID(feedItemIDs, true);
		}
	};

	
	this.editSelectedFeed = async function (rows = this.getCollectionTreeRows()) {
		if (!rows.length) return;
		var row = rows[0];
		
		let feed = row.ref;
		let data = {
			url: feed.url,
			title: feed.name,
			ttl: feed.refreshInterval,
			cleanupReadAfter: feed.cleanupReadAfter,
			cleanupUnreadAfter: feed.cleanupUnreadAfter
		};
		
		window.openDialog('chrome://zotero/content/feedSettings.xhtml',
			null, 'centerscreen, modal', data);
		if (data.cancelled) return;
		
		feed.name = data.title;
		feed.refreshInterval = data.ttl;
		feed.cleanupReadAfter = data.cleanupReadAfter;
		feed.cleanupUnreadAfter = data.cleanupUnreadAfter;
		await feed.saveTx();
	};
	
	this.refreshFeed = function (rows = this.getCollectionTreeRows()) {
		var row = rows[0];
		if (!row) return;
		
		let feed = row.ref;
		
		return feed.updateFeed();
	}
	
	
	this.copySelectedItemsToClipboard = function (asCitations) {
		var items = [];
		let itemIDs = this.getSelectedItems(true);
		// Get selected item IDs in the item tree order
		itemIDs = this.getSortedItems(true).filter(id => itemIDs.includes(id));
		items = Zotero.Items.get(itemIDs);
		
		if (!items.length) {
			return;
		}
		
		var format = Zotero.QuickCopy.getFormatFromURL(Zotero.QuickCopy.lastActiveURL);
		if (items.every(item => item.isNote() || item.isAttachment())) {
			format = Zotero.QuickCopy.getNoteFormat();
		}
		// To copy annotations, wrap them in a temp note
		if (items.every(item => item.isAnnotation())) {
			format = Zotero.QuickCopy.getNoteFormat();
			items = [Zotero.QuickCopy.annotationsToNote(items)];
		}
		format = Zotero.QuickCopy.unserializeSetting(format);
		
		// In bibliography mode, remove notes and attachments
		if (format.mode == 'bibliography') {
			items = items.filter(item => item.isRegularItem());
		}
		
		// DEBUG: We could copy notes via keyboard shortcut if we altered
		// Z_F_I.copyItemsToClipboard() to use Z.QuickCopy.getContentFromItems(),
		// but 1) we'd need to override that function's drag limit and 2) when I
		// tried it the OS X clipboard seemed to be getting text vs. HTML wrong,
		// automatically converting text/html to plaintext rather than using
		// text/unicode. (That may be fixable, however.)
		//
		// This isn't currently shown, because the commands are disabled when not relevant, so this
		// function isn't called
		if (!items.length) {
			Services.prompt.alert(null, "", Zotero.getString("fileInterface.noReferencesError"));
			return;
		}
		
		// determine locale preference
		var locale = format.locale ? format.locale : Zotero.Prefs.get('export.quickCopy.locale');
		
		if (format.mode == 'bibliography') {
			Zotero_File_Interface.copyItemsToClipboard(
				items, format.id, locale, format.contentType == 'html', asCitations
			);
		}
		else if (format.mode == 'export') {
			// Copy citations doesn't work in export mode
			if (asCitations) {
				return;
			}
			else {
				Zotero_File_Interface.exportItemsToClipboard(items, format);
			}
		}
	}
	
	
	this.sync = function () {
		if (Zotero.Sync.Runner.syncInProgress) {
			Zotero.Sync.Runner.stop();
		}
		else {
			this.hideSyncReminder();

			Zotero.Sync.Server.canAutoResetClient = true;
			Zotero.Sync.Server.manualSyncRequired = false;
			Zotero.Sync.Runner.sync();
		}
	};


	var _syncRemindersObserverID = null;
	var _apiKeyObserverID = null;
	this.initSyncReminders = function (startup) {
		if (startup && !_apiKeyObserverID) {
			_apiKeyObserverID = Zotero.Notifier.registerObserver(
				{
					notify: (event) => {
						// When the API Key is deleted we need to add an observer
						if (event === 'delete') {
							Zotero.Prefs.set('sync.reminder.setUp.enabled', true);
							Zotero.Prefs.set('sync.reminder.setUp.lastDisplayed', Math.round(Date.now() / 1000));
							ZoteroPane.initSyncReminders(false);
						}
						// When API Key is added we can remove the observer
						else if (event === 'add') {
							ZoteroPane.initSyncReminders(false);
						}
					}
				},
				'api-key');
		}

		// If both reminders are disabled, we don't need an observer
		if (!Zotero.Prefs.get('sync.reminder.setUp.enabled')
				&& !Zotero.Prefs.get('sync.reminder.autoSync.enabled')) {
			if (_syncRemindersObserverID) {
				Zotero.Notifier.unregisterObserver(_syncRemindersObserverID);
				_syncRemindersObserverID = null;
			}
			return;
		}

		// If we are syncing and auto-syncing then no need for observer
		if (Zotero.Sync.Runner.enabled && Zotero.Prefs.get('sync.autoSync')) {
			if (_syncRemindersObserverID) {
				Zotero.Notifier.unregisterObserver(_syncRemindersObserverID);
				_syncRemindersObserverID = null;
			}
			return;
		}

		// If we already have an observer don't add another one
		if (_syncRemindersObserverID) {
			return;
		}

		const eventTypes = ['add', 'modify', 'delete'];
		_syncRemindersObserverID = Zotero.Notifier.registerObserver(
			{
				notify: (event) => {
					if (!eventTypes.includes(event)) {
						return;
					}
					setTimeout(() => {
						// Remind in one window only
						if (Zotero.getActiveZoteroPane() !== this) {
							return;
						}
						this.showSetUpSyncReminder();
						this.showAutoSyncReminder();
					}, 5000);
				}
			},
			'item',
			'syncReminder');
	};

	this.showSetUpSyncReminder = function () {
		const sevenDays = 60 * 60 * 24 * 7;

		// Reasons not to show reminder:
		// - User turned reminder off
		// - Sync is enabled
		if (!Zotero.Prefs.get('sync.reminder.setUp.enabled')
				|| Zotero.Sync.Runner.enabled) {
			return;
		}

		// Check lastDisplayed was 7+ days ago
		let lastDisplayed = Zotero.Prefs.get('sync.reminder.setUp.lastDisplayed');
		if (lastDisplayed > Math.round(Date.now() / 1000) - sevenDays) {
			return;
		}

		this.showSyncReminder('setUp', { learnMoreURL: ZOTERO_CONFIG.SYNC_INFO_URL });
	};


	this.showAutoSyncReminder = function () {
		const sevenDays = 60 * 60 * 24 * 7;

		// Reasons not to show reminder:
		// - User turned reminder off
		// - Sync is not enabled
		// - Auto-Sync is enabled
		// - Last sync for all libraries was within 7 days
		if (!Zotero.Prefs.get('sync.reminder.autoSync.enabled')
				|| !Zotero.Sync.Runner.enabled
				|| Zotero.Prefs.get('sync.autoSync')
				|| Zotero.Libraries.getAll()
					.every(library => !library.syncable
						|| (library.lastSync
							&& library.lastSync.getTime() > Date.now() - 1000 * sevenDays))) {
			return;
		}

		// Check lastDisplayed was 7+ days ago
		let lastDisplayed = Zotero.Prefs.get('sync.reminder.autoSync.lastDisplayed');
		if (lastDisplayed > Math.round(Date.now() / 1000) - sevenDays) {
			return;
		}
		
		this.showSyncReminder('autoSync');
	};


	/**
	 * Configure the UI and show the sync reminder panel for a given type of reminder
	 *
	 * @param {String} reminderType - Possible values: 'setUp' or 'autoSync'
	 * @param {Object} [options]
	 * @param {String} [options.learnMoreURL] - Show "Learn More" link to this URL
	 */
	this.showSyncReminder = function (reminderType, options = {}) {
		if (!['setUp', 'autoSync'].includes(reminderType)) {
			throw new Error(`Invalid reminder type: ${reminderType}`);
		}

		let panel = document.getElementById('sync-reminder-container');
		panel.setAttribute('data-reminder-type', reminderType);

		let message = document.getElementById('sync-reminder-message');
		message.textContent = Zotero.getString(`sync.reminder.${reminderType}.message`, Zotero.appName);

		let actionLink = document.getElementById('sync-reminder-action');
		switch (reminderType) {
			case 'autoSync':
				var actionStr = Zotero.getString('general.enable');
				break;
			
			default:
				var actionStr = Zotero.getString(`sync.reminder.${reminderType}.action`);
				break;
		}
		actionLink.textContent = actionStr;
		actionLink.onclick = () => {
			this.hideSyncReminder();

			switch (reminderType) {
				case 'setUp':
					Zotero.Utilities.Internal.openPreferences('zotero-prefpane-account');
					break;
				case 'autoSync':
					Zotero.Prefs.set(`sync.autoSync`, true);
					break;
			}
		};

		let learnMoreLink = document.getElementById('sync-reminder-learn-more');
		learnMoreLink.textContent = Zotero.getString('general.learnMore');
		learnMoreLink.hidden = !options.learnMoreURL;
		learnMoreLink.onclick = () => Zotero.launchURL(options.learnMoreURL);
		
		let dontShowAgainLink = document.getElementById('sync-reminder-disable');
		dontShowAgainLink.textContent = Zotero.getString('general.dontAskAgain');
		dontShowAgainLink.onclick = () => {
			this.hideSyncReminder();
			Zotero.Prefs.set(`sync.reminder.${reminderType}.enabled`, false);
			// Check if we no longer need to observe item modifications
			ZoteroPane.initSyncReminders(false);
		};

		let remindMeLink = document.getElementById('sync-reminder-remind');
		remindMeLink.textContent = Zotero.getString('general.remindMeLater');
		remindMeLink.onclick = () => this.hideSyncReminder();

		let closeButton = document.getElementById('sync-reminder-close');
		closeButton.onclick = () => this.hideSyncReminder();

		panel.removeAttribute('collapsed');
	};


	/**
	 * Hide the currently displayed sync reminder and update its associated
	 * lastDisplayed time.
	 */
	this.hideSyncReminder = function () {
		let reminderType = document.getElementById('sync-reminder-container')
			.getAttribute('data-reminder-type');
		for (let win of Zotero.getMainWindows()) {
			let panel = win.document.getElementById('sync-reminder-container');
			if (!panel) {
				continue;
			}
			panel.setAttribute('collapsed', true);
			panel.removeAttribute('data-reminder-type');
		}

		if (['setUp', 'autoSync'].includes(reminderType)) {
			Zotero.Prefs.set(`sync.reminder.${reminderType}.lastDisplayed`, Math.round(Date.now() / 1000));
		}
	};


	this.selectItem = async function (itemID, options) {
		if (!itemID) {
			return false;
		}
		return this.selectItems([itemID], options);
	};
	
	
	this.selectItems = async function (itemIDs, options = {}) {
		if (typeof options == "boolean") {
			Zotero.warn("ZoteroPane.selectItems() now takes an 'options' object -- update your code");
			options = { inLibraryRoot: options };
		}
		let { inLibraryRoot, noTabSwitch, noWindowRestore, libraryView } = options;
		if (!itemIDs.length) {
			return false;
		}
		
		var items = await Zotero.Items.getAsync(itemIDs);
		if (!items.length) {
			return false;
		}
		
		// Restore window if it's in the dock
		if (window.windowState == window.STATE_MINIMIZED && !noWindowRestore) {
			window.restore();
		}
		
		// Show the items in the given view, or else in a tab that's already showing their library,
		// if there is one
		var view = libraryView?.isConnected
			? libraryView
			: await this.openLibraryViewForLibrary(items[0].libraryID);
		if (!view) {
			return false;
		}
		await view.selectItems(itemIDs, { inLibraryRoot });
		
		if (!noTabSwitch) {
			Zotero_Tabs.select(view.tabID, false, { focusElementID: view.itemsView.id });
		}
		return true;
	};
	
	this.selectAll = function () {
		if (this.itemsView && this.itemsView.domEl.contains(document.activeElement)) {
			this.itemsView.selection.selectAll();
		}
		else {
			const command = "cmd_selectAll";
			let controller = document.commandDispatcher.getControllerForCommand(command);
			if (controller && controller.isCommandEnabled(command)) {
				controller.doCommand(command);
			}
		}
	};
	
	this.getSelectedLibraryID = function () {
		this.collectionsView._requireSingleSelection("ZoteroPane.getSelectedLibraryID()",
			"ZoteroPane.getSelectedLibraryIDs()");
		var libraryIDs = this.getSelectedLibraryIDs();
		return libraryIDs.length ? libraryIDs[0] : false;
	}


	/**
	 * @return {Integer[]} - libraryIDs of the selected rows, in collections-list order
	 */
	this.getSelectedLibraryIDs = function () {
		if (!this.collectionsView) {
			return [];
		}
		return this.collectionsView.getSelectedLibraryIDs();
	}


	this.getSelectedCollection = function (asID) {
		this.collectionsView._requireSingleSelection("ZoteroPane.getSelectedCollection()",
			"ZoteroPane.getSelectedCollections()");
		return this.getSelectedCollections(asID)[0];
	}


	this.getSelectedCollections = function (asID) {
		return this.collectionsView.getSelectedCollections(asID);
	}


	function getSelectedSavedSearch(asID) {
		this.collectionsView._requireSingleSelection("ZoteroPane.getSelectedSavedSearch()",
			"ZoteroPane.getSelectedSavedSearches()");
		var searches = this.getSelectedSavedSearches(asID);
		return searches.length ? searches[0] : false;
	}


	this.getSelectedSavedSearches = function (asID) {
		return this.collectionsView.getSelectedSearches(asID);
	}


	this.getSelectedGroup = function (asID) {
		this.collectionsView._requireSingleSelection("ZoteroPane.getSelectedGroup()",
			"ZoteroPane.getCollectionTreeRows() filtered by isGroup()");
		var group = this.getCollectionTreeRows().find(row => row.isGroup());
		if (group) {
			return asID ? group.ref.id : group.ref;
		}
		return false;
	}
	
	
	this.getSelectedObjects = function () {
		if (!this.itemsView) return [];
		return this.itemsView.getSelectedObjects();
	};
	
	
	/*
	 * Return an array of Item objects for selected items
	 *
	 * If asIDs is true, return an array of itemIDs instead
	 *
	 * If libraryTabOnly is true, return the active library view's item tree selection even
	 * if another tab is currently selected
	 */
	this.getSelectedItems = function (asIDs, { libraryTabOnly = false } = {}) {
		if (libraryTabOnly) {
			if (!this.itemsView) {
				return [];
			}
			return this.itemsView.getSelectedItems(asIDs);
		}
		switch (Zotero_Tabs.selectedType) {
			case 'library':
				if (!this.itemsView) {
					return [];
				}
				return this.itemsView.getSelectedItems(asIDs);
			case 'reader': {
				let reader = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID);
				if (reader) {
					let item = Zotero.Items.get(reader.itemID);
					if (item.parentItem) {
						item = item.parentItem;
					}
					return asIDs ? [item.id] : [item];
				}
				return [];
			}
			case 'note': {
				let tab = Zotero_Tabs.getTabInfo(Zotero_Tabs.selectedID);
				if (tab) {
					let item = Zotero.Items.get(tab.data.itemID);
					return asIDs ? [item.id] : [item];
				}
				return [];
			}
			default:
				return [];
		}
	};
	

	/*
	 * Returns an array of Zotero.Item objects of visible items in current sort order
	 *
	 * If asIDs is true, return an array of itemIDs instead
	 */
	this.getSortedItems = function (asIDs) {
		switch (Zotero_Tabs.selectedType) {
			case 'library':
				if (!this.itemsView) {
					return [];
				}
				return this.itemsView.getSortedItems(asIDs);
			default:
				// ALl non-library tabs: Visible items == "selected" items
				return this.getSelectedItems(asIDs);
		}
	};


	/**
	 * Returns all items in the selected collection tree rows, ignoring quicksearch,
	 * tag, and advanced search filters
	 *
	 * @return {Promise<Zotero.Item[]>}
	 */
	this.getUnfilteredItems = async function () {
		var itemSet = new Set();
		for (let row of this.getCollectionTreeRows()) {
			for (let item of await row.getItems({ unfiltered: true })) {
				itemSet.add(item);
			}
		}
		return [...itemSet];
	};
	
	
	function getSortField() {
		if (!this.itemsView) {
			return false;
		}
		
		return this.itemsView.getSortField();
	}
	
	
	function getSortDirection() {
		if (!this.itemsView) {
			return false;
		}
		
		return this.itemsView.getSortDirection();
	}


	function openPopup(popup, screenX, screenY) {
		popup.openPopupAtScreen(screenX + 1, screenY + 1, true);
	}
	
	
	/**
	 * Show context menu once it's ready
	 */
	this.onCollectionsContextMenuOpen = async function (event, x, y, index) {
		// A right-click on an unselected row applies to that row without selecting it
		let rows;
		if (index !== undefined && !this.collectionsView.selection.isSelected(index)) {
			rows = [this.collectionsView.getRow(index)];
			this.collectionsView.tree.setTargetRow(index);
		}
		await ZoteroPane.buildCollectionContextMenu(rows);
		x = x || event.screenX;
		y = y || event.screenY;
		// TEMP: Quick fix for https://forums.zotero.org/discussion/105103/
		if (Zotero.isWin) {
			x += 10;
		}
		openPopup(document.getElementById('zotero-collectionmenu'), x, y);
	};
	
	
	/**
	 * Show context menu once it's ready
	 */
	this.onItemsContextMenuOpen = async function (event, x, y) {
		// Library section headers (in a grouped cross-library view) aren't items, so
		// don't show the item context menu when one is right-clicked
		if (event.target?.closest?.('.library-header-row')) {
			return;
		}
		await ZoteroPane.buildItemContextMenu();
		x = x || event.screenX;
		y = y || event.screenY;
		// TEMP: Quick fix for https://forums.zotero.org/discussion/105103/
		if (Zotero.isWin) {
			x += 10;
		}
		openPopup(document.getElementById('zotero-itemmenu'), x, y);
	};
	
	
	this.onCollectionsContextMenuHidden = function (event) {
		if (event.target.id == 'zotero-collectionmenu') {
			this.collectionsView.tree.setTargetRow(null);
		}
	};
	
	
	this.onCollectionContextMenuSelect = function (event) {
		event.stopPropagation();
		var o = _collectionContextMenuOptions.find(o => o.id == event.target.id)
		if (o?.oncommand) {
			o.oncommand(_collectionContextMenuRows);
		}
	};
	
	
	// Rows the collection context menu was last built for
	var _collectionContextMenuRows = [];
	
	// Select the context menu rows if they aren't selected, for commands that act on the items
	// in the items list
	var selectCollectionContextMenuRows = async (rows) => {
		if (this.getCollectionTreeRows().includes(rows[0])) {
			return;
		}
		await this.collectionsView.selectByID(rows[0].id);
		await this.itemsView.waitForLoad();
	};
	
	
	// menuitem configuration
	//
	// This has to be kept in sync with zotero-collectionmenu in zoteroPane.xhtml. We could do this
	// entirely in JS, but various localized strings are only in zotero.dtd, and they're used in
	// standalone.xul as well, so for now they have to remain as XML entities.
	var _collectionContextMenuOptions = [
		{
			id: "openInNewTab",
			oncommand: rows => this.openCollectionsInNewTab(rows)
		},
		{
			id: "openInNewWindow",
			oncommand: rows => this.openCollectionsInNewWindow(rows)
		},
		{
			id: "sep0",
		},
		{
			id: "sync",
			label: Zotero.getString('sync.sync'),
			oncommand: (rows) => {
				Zotero.Sync.Runner.sync({
					libraries: [rows[0].ref.libraryID],
				});
			}
		},
		{
			id: "sep1",
		},
		{
			id: "newCollection",
			oncommand: rows => this.newCollection(null, rows[0].ref.libraryID)
		},
		{
			id: "newSubcollection",
			oncommand: (rows) => {
				this.newCollection(rows[0].ref.key, rows[0].ref.libraryID);
			}
		},
		{
			id: "refreshFeed",
			oncommand: rows => this.refreshFeed(rows)
		},
		{
			id: "sep2",
		},
		{
			id: "showDuplicates",
			oncommand: (rows) => {
				this.setVirtual(rows[0].ref.libraryID, 'duplicates', true, true);
			}
		},
		{
			id: "showUnfiled",
			oncommand: (rows) => {
				this.setVirtual(rows[0].ref.libraryID, 'unfiled', true, true);
			}
		},
		{
			id: "showRecentlyRead",
			oncommand: (rows) => {
				this.setVirtual(rows[0].ref.libraryID, 'recentlyRead', true, true);
			}
		},
		{
			id: "showRetracted",
			oncommand: (rows) => {
				this.setVirtual(rows[0].ref.libraryID, 'retracted', true, true);
			}
		},
		{
			id: "showPublications",
			oncommand: (rows) => {
				this.setVirtual(rows[0].ref.libraryID, 'publications', true, true);
			}
		},
		{
			id: "editSelectedCollection",
			oncommand: async (rows) => {
				// The saved search editor edits the selected search
				if (rows[0].isSearch()) {
					await selectCollectionContextMenuRows(rows);
				}
				this.editSelectedCollection(rows);
			}
		},
		{
			id: "moveCollection",
		},
		{
			id: "copyCollection"
		},
		{
			id: "duplicate",
			oncommand: rows => this.duplicateSelectedCollection(rows)
		},
		{
			id: "markReadFeed",
			oncommand: rows => this.markFeedRead(rows)
		},
		{
			id: "editSelectedFeed",
			oncommand: rows => this.editSelectedFeed(rows)
		},
		{
			id: 'addFeed'
		},
		{
			id: "deleteCollection",
			oncommand: rows => this.deleteSelectedCollection(false, rows)
		},
		{
			id: "clearAllLastRead",
			oncommand: rows => this.clearAllLastRead(rows)
		},
		{
			id: "deleteCollectionAndItems",
			oncommand: rows => this.deleteSelectedCollection(true, rows)
		},
		{
			id: "sep3",
		},
		{
			id: "exportCollection",
			oncommand: async (rows) => {
				await selectCollectionContextMenuRows(rows);
				Zotero_File_Interface.exportCollection();
			}
		},
		{
			id: "createBibCollection",
			oncommand: async (rows) => {
				await selectCollectionContextMenuRows(rows);
				Zotero_File_Interface.bibliographyFromCollection();
			}
		},
		{
			id: "exportFile",
			oncommand: rows => Zotero_File_Interface.exportFile(rows[0].ref.libraryID)
		},
		{
			id: "loadReport",
			oncommand: async (rows) => {
				await selectCollectionContextMenuRows(rows);
				Zotero_Report_Interface.loadCollectionReport();
			}
		},
		{
			id: "emptyTrash",
			oncommand: rows => this.emptyTrash(rows[0].ref.libraryID)
		},
		{
			id: "removeLibrary",
			label: Zotero.getString('pane.collections.menu.remove.library'),
			oncommand: (rows) => {
				let library = Zotero.Libraries.get(rows[0].ref.libraryID);
				let ps = Services.prompt;
				let buttonFlags = (ps.BUTTON_POS_0) * (ps.BUTTON_TITLE_IS_STRING)
					+ (ps.BUTTON_POS_1) * (ps.BUTTON_TITLE_CANCEL);
				let index = ps.confirmEx(
					null,
					Zotero.getString('pane.collections.removeLibrary'),
					Zotero.getString('pane.collections.removeLibrary.text', library.name),
					buttonFlags,
					Zotero.getString('general.remove'),
					null,
					null, null, {}
				);
				if (index == 0) {
					library.eraseTx();
				}
			}
		},
	];
	
	/**
	 * @param {CollectionTreeRow[]} [collectionTreeRows] - Rows the menu applies to, if not the
	 *     selected rows
	 */
	this.buildCollectionContextMenu = async function (collectionTreeRows) {
		var options = _collectionContextMenuOptions;
		
		var isSelection = !collectionTreeRows;
		collectionTreeRows ??= this.getCollectionTreeRows();
		// This can happen if selection is changing during delayed second call below
		if (!collectionTreeRows.length) {
			return;
		}
		_collectionContextMenuRows = collectionTreeRows;
		var libraryID = collectionTreeRows[0].ref.libraryID;
		let libraryIDs = new Set(collectionTreeRows.map(o => o.ref.libraryID));
		let multipleLibraries = libraryIDs.size > 1;
		
		// If the items view isn't initialized, this was a right-click on a different collection
		// and the new collection's items are still loading, so continue menu after loading is
		// done. This causes some menu items (e.g., export/createBib/loadReport) to appear gray
		// in the menu at first and then turn black once there are items
		if (isSelection && !collectionTreeRows[0].isHeader() && !this.itemsView.initialized) {
			await this.itemsView.waitForLoad();
		}
		
		// Set attributes on the menu from the configuration object
		var menu = document.getElementById('zotero-collectionmenu');
		var m = {};
		for (let i = 0; i < options.length; i++) {
			let option = options[i];
			let menuitem = menu.childNodes[i];
			m[option.id] = menuitem;
			
			menuitem.id = option.id;
			if (!menuitem.classList.contains('menuitem-iconic')) {
				menuitem.classList.add('menuitem-iconic');
			}
			if (option.label) {
				menuitem.setAttribute('label', option.label);
			}
			if (option.command) {
				menuitem.setAttribute('command', option.command);
			}
		}
		
		// By default things are hidden and visible, so we only need to record
		// when things are visible and when they're visible but disabled
		var show = [], disable = [];
		
		let useHideOrDelete = "delete";
		if (collectionTreeRows[0].isCollection()) {
			show = [
				'newSubcollection',
				'sep2',
				'editSelectedCollection',
				'moveCollection',
				'copyCollection',
				'deleteCollection',
				'deleteCollectionAndItems',
				'sep3',
				'exportCollection',
				'createBibCollection',
				'loadReport'
			];
			
			// The items list shows the selected rows' items, so check an unselected collection
			// directly
			let hasItems;
			if (isSelection) {
				hasItems = !!this.itemsView.rowCount;
			}
			else {
				let collection = collectionTreeRows[0].ref;
				hasItems = !!(Zotero.Prefs.get('recursiveCollections')
					? collection.getDescendents(false, 'item', false)
					: collection.getChildItems(true)).length;
			}
			if (!hasItems) {
				disable = ['createBibCollection', 'loadReport'];
				
				// If no items in any of the collections' subcollections either, disable export
				if (!(await Promise.all(collectionTreeRows.map(o => o.ref.getDescendents(false, 'item', false)))).flat().length) {
					disable.push('exportCollection');
				}
			}
			
			// Adjust labels
			document.l10n.setAttributes(m.editSelectedCollection, 'collections-menu-rename');
			document.l10n.setAttributes(m.moveCollection, 'collections-menu-move-collection');
			document.l10n.setAttributes(m.copyCollection, 'collections-menu-copy-collection');
			
			document.l10n.setAttributes(m.deleteCollection, 'collections-menu-delete', { count: collectionTreeRows.length });
			document.l10n.setAttributes(m.deleteCollectionAndItems, 'collections-menu-delete-with-items', { count: collectionTreeRows.length });
			document.l10n.setAttributes(m.exportCollection, 'collections-menu-export');
			document.l10n.setAttributes(m.createBibCollection, 'collections-menu-create-bibliography');
			document.l10n.setAttributes(m.loadReport, 'collections-menu-generate-report');

			// New Subcollection and Rename act on a single collection, so hide them
			// when more than one row is selected
			if (collectionTreeRows.length > 1) {
				show = show.filter(id => id != 'newSubcollection' && id != 'editSelectedCollection');
			}
			// A mixed-type selection has no coherent delete confirmation, so hide the
			// delete actions unless every selected row is a collection
			if (!collectionTreeRows.every(r => r.isCollection())) {
				show = show.filter(id => id != 'deleteCollection' && id != 'deleteCollectionAndItems');
			}

			// Hide move/copy when collections span multiple libraries, and disable
			// the report (its URL is scoped to a single library)
			if (multipleLibraries) {
				show = show.filter(id => id != 'moveCollection' && id != 'copyCollection');
				disable.push('loadReport');
			}
		}
		else if (collectionTreeRows[0].isFeed()) {
			show = [
				'refreshFeed',
				'sep2',
				'markReadFeed',
				'deleteCollectionAndItems',
			];
			if (collectionTreeRows.length == 1) {
				show.push('editSelectedFeed');
			}
			
			if (collectionTreeRows.every(o => o.ref.unreadCount == 0)) {
				disable = ['markReadFeed'];
			}
			
			// Adjust labels
			m.refreshFeed.setAttribute('label', Zotero.getString('pane.collections.menu.refresh.feed'));
			m.markReadFeed.setAttribute('label', Zotero.getString('pane.collections.menu.markAsRead.feed'));
			document.l10n.setAttributes(m.deleteCollectionAndItems, 'collections-menu-unsubscribe');
		}
		else if (collectionTreeRows.some(row => row.isFeeds())) {
			show = [
				'refreshFeed',
				'sep2',
				'markReadFeed',
				'addFeed',
			];

			if (collectionTreeRows.every(row => row.ref.unreadCount === 0)) {
				disable = ['markReadFeed'];
			}

			// Adjust labels
			m.refreshFeed.setAttribute('label', Zotero.getString('pane.collections.menu.refresh.allFeeds'));
			m.markReadFeed.setAttribute('label', Zotero.getString('pane.collections.menu.markAsRead.allFeeds'));
		}
		else if (collectionTreeRows[0].isSearch()) {
			show = [
				'deleteCollection',
				'sep3',
				'exportCollection',
				'createBibCollection',
				'loadReport'
			];
			if (collectionTreeRows.length == 1) {
				show.push('editSelectedCollection', 'duplicate');
			}
			
			// An unselected search's items aren't known without running it
			if (isSelection && !this.itemsView.rowCount) {
				disable.push('exportCollection', 'createBibCollection', 'loadReport');
			}
			
			// Adjust labels
			document.l10n.setAttributes(m.editSelectedCollection, 'collections-menu-edit-search');
			document.l10n.setAttributes(m.duplicate, 'collections-menu-duplicate-search');
			m.duplicate.classList.add('zotero-menuitem-duplicate-saved-search');
			m.duplicate.classList.remove('zotero-menuitem-duplicate-collection');
			document.l10n.setAttributes(m.deleteCollection, 'collections-menu-delete-search', { count: collectionTreeRows.length });
			document.l10n.setAttributes(m.exportCollection, 'collections-menu-export');
			document.l10n.setAttributes(m.createBibCollection, 'collections-menu-create-bibliography');
			document.l10n.setAttributes(m.loadReport, 'collections-menu-generate-report');

			// Hide delete for a mixed-type selection (see the collection branch)
			if (!collectionTreeRows.every(r => r.isSearch())) {
				show = show.filter(id => id != 'deleteCollection');
			}
		}
		else if (collectionTreeRows[0].isTrash()) {
			show = ['emptyTrash'];
		}
		else if (collectionTreeRows[0].isDuplicates() || collectionTreeRows[0].isUnfiled() || collectionTreeRows[0].isRecentlyRead()
				|| collectionTreeRows[0].isRetracted()) {
			show = ['deleteCollection'];
			if (collectionTreeRows.length == 1 && collectionTreeRows[0].isRecentlyRead()) {
				show.push('clearAllLastRead');
			}
			
			document.l10n.setAttributes(m.deleteCollection, 'collections-menu-hide');
			useHideOrDelete = "hide";
		}
		else if (collectionTreeRows[0].isHeader()) {
		}
		else if (collectionTreeRows[0].isPublications()) {
			show = ['exportFile', 'deleteCollection'];
			document.l10n.setAttributes(m.deleteCollection, 'collections-menu-hide');
			useHideOrDelete = "hide";
		}
		// Library
		else {
			let library = Zotero.Libraries.get(libraryID);
			show = [];
			if (!library.archived) {
				show.push(
					'sync',
					'sep1',
					'newCollection'
				);
			}
				// Only show "Show Duplicates", "Show Unfiled Items", and "Show Retracted" if rows are hidden
			let duplicates = Zotero.Prefs.getVirtualCollectionStateForLibrary(
				libraryID, 'duplicates'
			);
			let unfiled = Zotero.Prefs.getVirtualCollectionStateForLibrary(
				libraryID, 'unfiled'
			);
			let recentlyRead = Zotero.Prefs.getVirtualCollectionStateForLibrary(
				libraryID, 'recentlyRead'
			);
			let retracted = Zotero.Prefs.getVirtualCollectionStateForLibrary(
				libraryID, 'retracted'
			);
			let publications = Zotero.Prefs.getVirtualCollectionStateForLibrary(
				libraryID, 'publications'
			);
			if (!duplicates || !unfiled || !recentlyRead || !retracted || !publications) {
				if (!library.archived) {
					show.push('sep2');
				}
				if (!duplicates) {
					show.push('showDuplicates');
				}
				if (!unfiled) {
					show.push('showUnfiled');
				}
				if (!recentlyRead) {
					show.push('showRecentlyRead');
				}
				if (!retracted) {
					show.push('showRetracted');
				}
				if (!publications) {
					show.push('showPublications');
				}
			}
			if (!library.archived) {
				show.push('sep3');
			}
			show.push(
				'exportFile'
			);
			if (library.archived) {
				show.push('removeLibrary');
			}
		}

		// Any row that shows an items list can be opened in its own tab or window
		if (!collectionTreeRows[0].isHeader()) {
			show.push('openInNewTab', 'openInNewWindow', 'sep0');
			document.l10n.setAttributes(m.openInNewTab, 'collections-menu-open-in-new-tab',
				{ count: collectionTreeRows.length });
		}

		if (useHideOrDelete === 'delete') {
			m.deleteCollection.classList.add('zotero-menuitem-delete-collection');
			m.deleteCollection.classList.remove('zotero-menuitem-hide-collection');
		}
		else {
			m.deleteCollection.classList.add('zotero-menuitem-hide-collection');
			m.deleteCollection.classList.remove('zotero-menuitem-delete-collection');
		}
		
		// Disable some actions if user doesn't have write access
		//
		// Some actions are disabled via their commands in onCollectionSelected()
		if (collectionTreeRows[0].isWithinGroup()
				&& collectionTreeRows.every(o => !o.editable)
				&& !collectionTreeRows[0].isDuplicates()
				&& !collectionTreeRows[0].isUnfiled()
				&& !collectionTreeRows[0].isRetracted()) {
			disable.push(
				'newCollection',
				'newSubcollection',
				'editSelectedCollection',
				'duplicate',
				'deleteCollection',
				'deleteCollectionAndItems'
			);
		}
		
		// If within non-editable group or trash it empty, disable Empty Trash
		if (collectionTreeRows[0].isTrash()) {
			if ((collectionTreeRows[0].isWithinGroup() && !collectionTreeRows[0].isWithinEditableGroup())
					|| (isSelection && !this.itemsView.rowCount)) {
				disable.push('emptyTrash');
			}
		}
		
		// Hide and enable all actions by default (so if they're shown they're enabled)
		for (let i in m) {
			m[i].setAttribute('hidden', true);
			m[i].removeAttribute('disabled');
		}
		
		for (let id of show) {
			m[id].removeAttribute('hidden');
		}
		
		for (let id of disable) {
			m[id].setAttribute('disabled', true);
		}

		Zotero.MenuManager.updateMenuPopup(
			menu,
			"main/library/collection",
			{
				getContext: () => ({
					get collectionTreeRow() {
						if (collectionTreeRows.length > 1) {
							throw new Error("collectionTreeRow was removed -- use collectionTreeRows");
						}
						Zotero.Plugins.warnRemovedAPICall("Menu context collectionTreeRow",
							"collectionTreeRows");
						return collectionTreeRows[0];
					},
					collectionTreeRows,
					tabType: "library",
					tabSubType: undefined,
					tabID: ZoteroPane.libraryView.tabID,
				})
			}
		);
	};
	
	
	this.buildItemContextMenu = async function () {
		var options = [
			'showInLibrary',
			'sep1',
			'addNote',
			'createNoteFromAnnotations',
			'addAttachments',
			'sep2',
			'findFile',
			'sep3',
			'toggleRead',
			'changeParentItem',
			'addToCollection',
			'removeItems',
			'markAsDifferent',
			'duplicateAndConvert',
			'duplicateItem',
			'restoreToLibrary',
			'moveToTrash',
			'deleteFromLibrary',
			'mergeItems',
			'mergeAllDuplicates',
			'relateItems',
			'unrelateItems',
			'sep4',
			'exportItems',
			'createBib',
			'loadReport',
			'sep5',
			'recognizePDF',
			'unrecognize',
			'createParent',
			'reindexItem',
		];
		
		var m = {};
		for (let i = 0; i < options.length; i++) {
			m[options[i]] = i;
		}
		
		var menu = document.getElementById('zotero-itemmenu');
		
		// remove old locate menu items
		while(menu.firstChild && menu.firstChild.getAttribute("zotero-locate")) {
			menu.removeChild(menu.firstChild);
		}
		
		var disable = new Set(), show = new Set(), multiple = '';
		
		if (!this.itemsView) {
			return;
		}
		
		var collectionTreeRows = this.getCollectionTreeRows();
		var isTrash = collectionTreeRows[0].isTrash();
		
		if (isTrash) {
			show.add(m.deleteFromLibrary);
			show.add(m.restoreToLibrary);
			if (!ZoteroPane_Local.canDeleteSelectedItems()) {
				disable.add(m.deleteFromLibrary);
			}
			if (!ZoteroPane_Local.canRestoreSelectedItems()) {
				disable.add(m.restoreToLibrary);
			}
		}
		else if (!collectionTreeRows[0].isFeedsOrFeed()) {
			show.add(m.moveToTrash);
		}

		if (!collectionTreeRows[0].isFeedsOrFeed()) {
			show.add(m.sep4);
			show.add(m.exportItems);
			show.add(m.createBib);
			show.add(m.loadReport);
		}
		
		var items = this.getSelectedItems();

		// A report URL is scoped to a single library, so disable it when the selected
		// items span libraries (possible in a cross-library items list)
		if (new Set(items.map(item => item.libraryID)).size > 1) {
			disable.add(m.loadReport);
		}

		if (items.length > 0) {
			// Multiple items selected
			if (items.length > 1) {
				multiple = '.multiple';
				
				var canMerge = true,
					showRelate = true, canRelate = true, canUnrelate = false,
					canIndex = true,
					canRecognize = true,
					canUnrecognize = true;
				var canMarkRead = collectionTreeRows[0].isFeedsOrFeed();
				var markUnread = true;
				
				for (let item of items) {
					if (canMerge && (!item.isRegularItem() || item.isFeedItem || collectionTreeRows[0].isDuplicates())) {
						canMerge = false;
					}
					
					if (showRelate) {
						if (item.isFeedItem) {
							showRelate = false;
						}
						else {
							if (canRelate && items.every(otherItem => otherItem === item || otherItem.relatedItems.includes(item.key))) {
								canRelate = false;
							}
							if (!canUnrelate && items.some(otherItem => otherItem !== item && otherItem.relatedItems.includes(item.key))) {
								canUnrelate = true;
							}
						}
					}
					
					if (canIndex && !((await Zotero.Fulltext.canReindex(item)))) {
						canIndex = false;
					}
					
					if (canRecognize && !Zotero.RecognizeDocument.canRecognize(item)) {
						canRecognize = false;
					}
					
					if (canUnrecognize && !Zotero.RecognizeDocument.canUnrecognize(item)) {
						canUnrecognize = false;
					}
					
					if (canMarkRead && markUnread && !item.isRead) {
						markUnread = false;
					}
				}
				
				if (canMerge) {
					show.add(m.mergeItems);
				}

				if (showRelate) {
					show.add(m.relateItems);
					if (!canRelate) {
						disable.add(m.relateItems);
					}
					if (canUnrelate) {
						show.add(m.unrelateItems);
					}
				}
				
				if (canIndex) {
					show.add(m.reindexItem);
				}
				
				if (canRecognize) {
					show.add(m.recognizePDF);
				}
				
				if (canUnrecognize) {
					show.add(m.unrecognize);
				}
				
				if (canMarkRead) {
					show.add(m.toggleRead);
					if (markUnread) {
						menu.childNodes[m.toggleRead].setAttribute('label', Zotero.getString('pane.item.markAsUnread'));
					} else {
						menu.childNodes[m.toggleRead].setAttribute('label', Zotero.getString('pane.item.markAsRead'));
					}
				}
				
				// "Add/Create Note from Annotations" and "Find Available PDFs"
				if (collectionTreeRows[0].filesEditable
						&& !collectionTreeRows[0].isDuplicates()
						&& !collectionTreeRows[0].isFeedsOrFeed()) {
					if (items.some(item => attachmentsWithExtractableAnnotations(item).length)
							|| items.some(item => isAttachmentWithExtractableAnnotations(item))
							|| items.some(item => item.isAnnotation())) {
						let menuitem = menu.childNodes[m.createNoteFromAnnotations];
						show.add(m.createNoteFromAnnotations);
						let key;
						// If all from a single item, show "Add Note from Annotations"
						if (Zotero.Items.getTopLevel(items).length == 1) {
							key = 'addNoteFromAnnotations';
							menuitem.setAttribute('oncommand', 'ZoteroPane.addNoteFromAnnotationsFromSelected()');
						}
						// Otherwise show "Create Note from Annotations"
						else {
							key = 'createNoteFromAnnotations';
							menuitem.setAttribute('oncommand', 'ZoteroPane.createStandaloneNoteFromAnnotationsFromSelected()');
						}
						menuitem.setAttribute(
							'label',
							Zotero.getString('pane.items.menu.' + key)
						);
						show.add(m.sep3);
					}
					
					if (items.some(item => item.isRegularItem())) {
						show.add(m.findFile);
						show.add(m.sep3);
					}
				}

				let canCreateParent = true;
				for (let i = 0; i < items.length; i++) {
					let item = items[i];
					if (!item.isTopLevelItem() || !item.isAttachment() || item.isFeedItem) {
						canCreateParent = false;
						break;
					}
				}
				if (canCreateParent) {
					show.add(m.createParent);
				}

				
				// Add in attachment separator
				if (canCreateParent || canRecognize || canUnrecognize || canIndex) {
					show.add(m.sep5);
				}

				if (collectionTreeRows[0].isDuplicates()) {
					show.add(m.markAsDifferent);
					let setFromFirst = collectionTreeRows[0].ref.getSetItemsByItemID(items[0].id);
					if (!(items.length == setFromFirst.length
						&& items.every(item => setFromFirst.includes(item.id)))) {
						disable.add(m.markAsDifferent);
						show.add(m.mergeAllDuplicates);
					}
				}
				
				// Block certain actions on files if no access and at least one item is a file
				// attachment
				if (!collectionTreeRows[0].filesEditable) {
					for (let item of items) {
						if (item.isFileAttachment()) {
							disable.add(m.moveToTrash);
							disable.add(m.createParent);
							break;
						}
					}
				}
				
			}
			
			// Single item selected
			else
			{
				let item = items[0];
				menu.setAttribute('itemID', item.id);
				menu.setAttribute('itemKey', item.key);
				
				if (!isTrash) {
					// Show in Library
					if (!collectionTreeRows.every(o => o.isLibrary(true))) {
						show.add(m.showInLibrary);
						show.add(m.sep1);
					}
					
					// Show "Add Note from Annotations" on parent item with any extractable annotations
					if (item.isRegularItem() && !item.isFeedItem) {
						show.add(m.addNote);
						show.add(m.addAttachments);
						show.add(m.sep2);
						
						let attachmentsWithAnnotations = Zotero.Items.get(item.getAttachments())
							.filter(item => isAttachmentWithExtractableAnnotations(item));
						if (attachmentsWithAnnotations.length) {
							show.add(m.createNoteFromAnnotations);
						}
					}
					// Show "(Create|Add) Note from Annotations" on attachment with extractable annotations
					else if (isAttachmentWithExtractableAnnotations(item) || item.isAnnotation()) {
						show.add(m.createNoteFromAnnotations);
						show.add(m.sep2);
					}
					if (show.has(m.createNoteFromAnnotations)) {
						let menuitem = menu.childNodes[m.createNoteFromAnnotations];
						let str;
						// Show "Create" on standalone attachments
						if (item.isAttachment() && item.isTopLevelItem()) {
							str = 'pane.items.menu.createNoteFromAnnotations';
							menuitem.setAttribute('oncommand', 'ZoteroPane.createStandaloneNoteFromAnnotationsFromSelected()');
						}
						// And "Add" otherwise
						else {
							str = 'pane.items.menu.addNoteFromAnnotations';
							menuitem.setAttribute('oncommand', 'ZoteroPane.addNoteFromAnnotationsFromSelected()');
						}
						menuitem.setAttribute('label', Zotero.getString(str));
					}
					
					if (Zotero.Attachments.canFindFileForItem(item)) {
						show.add(m.findFile);
						show.add(m.sep3);
						if (!collectionTreeRows[0].filesEditable) {
							disable.add(m.findFile);
						}
					}
					
					if (Zotero.RecognizeDocument.canUnrecognize(item)) {
						show.add(m.sep5);
						show.add(m.unrecognize);
					}
					
					if (item.isAttachment()) {
						var showSep5 = false;
						
						if (Zotero.RecognizeDocument.canRecognize(item)) {
							show.add(m.recognizePDF);
							showSep5 = true;
						}
						
						// Allow parent item creation for standalone attachments
						if (item.isTopLevelItem()) {
							show.add(m.createParent);
							showSep5 = true;
						}
						
						// If not linked URL, show reindex line
						if (await Zotero.Fulltext.canReindex(item)) {
							show.add(m.reindexItem);
							showSep5 = true;
						}
						
						if (showSep5) {
							show.add(m.sep5);
						}
					}
					else if (item.isAnnotation()) {
						// Some annotation specific menus?
					}
					else if (item.isFeedItem) {
						show.add(m.toggleRead);
						if (item.isRead) {
							menu.childNodes[m.toggleRead].setAttribute('label', Zotero.getString('pane.item.markAsUnread'));
						} else {
							menu.childNodes[m.toggleRead].setAttribute('label', Zotero.getString('pane.item.markAsRead'));
						}
					}
					else if (!collectionTreeRows[0].isPublications()) {
						if (item.itemType == 'book' || item.itemType == 'bookSection') {
							let toBookMenuItem = menu.childNodes[m.duplicateAndConvert];
							toBookMenuItem.setAttribute('label', Zotero.getString('pane.items.menu.duplicateAndConvert.'
								+ (item.itemType == 'book' ? 'toBookSection' : 'toBook')));
							if (item.itemType === 'book') {
								toBookMenuItem.classList.add('zotero-menuitem-convert-to-book-section');
								toBookMenuItem.classList.remove('zotero-menuitem-convert-to-book');
							}
							else {
								toBookMenuItem.classList.add('zotero-menuitem-convert-to-book');
								toBookMenuItem.classList.remove('zotero-menuitem-convert-to-book-section');
							}
							show.add(m.duplicateAndConvert);
						}

						show.add(m.duplicateItem);
					}
				}
				
				// Update attachment submenu
				var popup = document.getElementById('zotero-add-attachment-popup');
				popup.addEventListener('popupshowing', (event) => {
					this.updateAddAttachmentMenu(event, popup);
				});
				
				// Block certain actions on files if no access
				if (item.isFileAttachment() && !collectionTreeRows[0].filesEditable) {
					[m.moveToTrash, m.createParent]
						.forEach(function (x) {
							disable.add(x);
						});
				}
			}
		}
		// No items selected
		else
		{
			// Show in Library
			if (!collectionTreeRows.every(o => o.isLibrary(true))) {
				show.add(m.showInLibrary);
				show.add(m.sep1);
			}
			
			[
				m.showInLibrary,
				m.duplicateItem,
				m.removeItems,
				m.moveToTrash,
				m.deleteFromLibrary,
				m.exportItems,
				m.createBib,
				m.loadReport
			].forEach(x => disable.add(x));
			
		}
		
		// Show "Export Note…" if all notes or attachments
		var noteExport = items.every(item => item.isNote() || item.isAttachment());
		// Disable export if all notes are empty
		if (noteExport) {
			// If no non-empty notes, hide if all attachments and disable if all notes or a mixture
			// of notes and attachments
			if (!items.some(item => item.note)) {
				if (items.every(item => item.isAttachment())) {
					show.delete(m.exportItems);
				}
				else {
					disable.add(m.exportItems);
				}
			}
		}
		
		// Disable Create Bibliography if no regular items
		if (show.has(m.createBib) && !items.some(item => item.isRegularItem())) {
			show.delete(m.createBib);
		}
		
		if ((!collectionTreeRows[0].editable || collectionTreeRows[0].isPublications()) && !collectionTreeRows[0].isFeedsOrFeed()) {
			for (let i in m) {
				// Still allow some options for non-editable views
				switch (i) {
					case 'showInLibrary':
					case 'exportItems':
					case 'createBib':
					case 'loadReport':
					case 'toggleRead':
						continue;
				}
				if (isTrash) {
					switch (i) {
					case 'restoreToLibrary':
					case 'deleteFromLibrary':
						continue;
					}
				}
				else if (collectionTreeRows[0].isPublications()) {
					switch (i) {
					case 'addNote':
					case 'removeItems':
					case 'moveToTrash':
						continue;
					}
				}
				disable.add(m[i]);
			}
		}

		// Add to collection
		if (!collectionTreeRows[0].isFeedsOrFeed()
			&& collectionTreeRows[0].editable
			&& Zotero.Items.keepTopLevel(items).every(item => item.isTopLevelItem())
		) {
			menu.childNodes[m.addToCollection].setAttribute('label', Zotero.getString('pane.items.menu.addToCollection'));
			show.add(m.addToCollection);
		}
		
		// Remove from collection / Recently Read
		menu.childNodes[m.removeItems].removeAttribute('data-l10n-id');
		// Removing from a collection isn't meaningful when a saved search is also
		// selected, since its items needn't be in any of the collections
		if (collectionTreeRows.every(row => row.isCollection())
				&& Zotero.Items.keepTopLevel(items).every(item => item.isTopLevelItem())) {
			menu.childNodes[m.removeItems].setAttribute('label', Zotero.getString('pane.items.menu.remove' + multiple));
			show.add(m.removeItems);
		}
		else if (collectionTreeRows[0].isPublications()) {
			menu.childNodes[m.removeItems].setAttribute('label', Zotero.getString('pane.items.menu.removeFromPublications' + multiple));
			show.add(m.removeItems);
		}
		else if (collectionTreeRows[0].isRecentlyRead()) {
			// Disable for child items that aren't attachments with lastRead
			let canRemove = items.every((item) => {
				if (item.isTopLevelItem()) return true;
				return item.isAttachment() && item.attachmentLastRead;
			});
			menu.childNodes[m.removeItems].removeAttribute('label');
			menu.childNodes[m.removeItems].setAttribute('data-l10n-id', 'item-menu-remove-from-recently-read');
			show.add(m.removeItems);
			if (!canRemove) {
				disable.add(m.removeItems);
			}
		}
		
		// Show in library
		if (collectionTreeRows[0].isFeeds()) {
			menu.childNodes[m.showInLibrary].setAttribute('label', Zotero.getString('pane.items.menu.showInFeed'));
		}
		else {
			menu.childNodes[m.showInLibrary].setAttribute('label', Zotero.getString('general.showInLibrary'));
		}
		// For collections and search, only keep restore/delete options
		if (items.some(item => item instanceof Zotero.Collection || item instanceof Zotero.Search)) {
			for (let option of options) {
				if (!['restoreToLibrary', 'deleteFromLibrary'].includes(option)) {
					show.delete(m[option]);
				}
			}
		}
		
		// Update parent item of notes/attachments
		if (items.every(item => item.isNote() || item.isAttachment())) {
			show.add(m.changeParentItem);
		}

		// Only keep annotation-specific options if annotations are selected
		let annotationsSelected = items.some(item => item.isAnnotation());
		if (annotationsSelected) {
			let menuItemsForAnnotations = [
				'createNoteFromAnnotations',
				'deleteFromLibrary'
			];
			for (let i in m) {
				if (menuItemsForAnnotations.includes(i)) continue;
				show.delete(m[i]);
			}
		}

		// Set labels, plural if necessary
		menu.childNodes[m.findFile].setAttribute('label', Zotero.getString('pane.items.menu.findAvailableFile'));
		menu.childNodes[m.moveToTrash].setAttribute('label', Zotero.getString('pane.items.menu.moveToTrash' + multiple));
		menu.childNodes[m.deleteFromLibrary].setAttribute('label', Zotero.getString('pane.items.menu.delete'));
		menu.childNodes[m.exportItems].setAttribute('label', Zotero.getString(`pane.items.menu.export${noteExport ? 'Note' : ''}` + multiple));
		menu.childNodes[m.createBib].setAttribute('label', Zotero.getString('pane.items.menu.createBib' + multiple));
		menu.childNodes[m.loadReport].setAttribute('label', Zotero.getString('pane.items.menu.generateReport' + multiple));
		menu.childNodes[m.createParent].setAttribute('label', Zotero.getString('pane.items.menu.createParent' + multiple));
		menu.childNodes[m.recognizePDF].setAttribute('label', Zotero.getString('pane.items.menu.recognizeDocument'));
		menu.childNodes[m.reindexItem].setAttribute('label', Zotero.getString('pane.items.menu.reindexItem' + multiple));
		
		// Hide and enable all actions by default (so if they're shown they're enabled)
		for (let i in m) {
			let pos = m[i];
			menu.childNodes[pos].setAttribute('hidden', true);
			menu.childNodes[pos].removeAttribute('disabled');
		}
		
		for (let x of disable) {
			menu.childNodes[x].setAttribute('disabled', true);
		}
		
		for (let x of show) {
			menu.childNodes[x].removeAttribute('hidden');
		}

		// No locate menu options if annotations are selected
		if (annotationsSelected) return;

		// add locate menu options
		await Zotero_LocateMenu.buildContextMenu(menu, true);

		Zotero.MenuManager.updateMenuPopup(
			menu,
			"main/library/item",
			{
				getContext: () => ({
					get collectionTreeRow() {
						if (collectionTreeRows.length > 1) {
							throw new Error("collectionTreeRow was removed -- use collectionTreeRows");
						}
						Zotero.Plugins.warnRemovedAPICall("Menu context collectionTreeRow",
							"collectionTreeRows");
						return collectionTreeRows[0];
					},
					collectionTreeRows,
					items,
					tabType: "library",
					tabSubType: undefined,
					tabID: ZoteroPane.libraryView.tabID,
				})
			}
		);
	};


	// Build a menu to move or copy a collection into another collection and library.
	// Alternative to dropping collection into another collection or group
	this.buildMoveCollectionMenu = function (event) {
		if (event.target !== event.currentTarget) return;
		let popup = event.target;
		popup.replaceChildren();

		let selected = _collectionContextMenuRows.map(row => row.ref);

		// Add current library at the top to be able to move collections into it
		let library = Zotero.Libraries.get(selected[0].libraryID);
		let libraryMenuItem = document.createXULElement("menuitem");
		libraryMenuItem.setAttribute("label", library.name);
		libraryMenuItem.setAttribute("image", library.treeViewImage);
		libraryMenuItem.setAttribute("value", library.treeViewID);
		libraryMenuItem.addEventListener("command", (event) => {
			if (event.target.tagName == 'menuitem') {
				this.moveCollection(library, selected[0]);
				event.stopPropagation();
			}
		});
		// Disable if all collections are already top-level collections
		libraryMenuItem.disabled = selected.every(o => !o.parentID);
		libraryMenuItem.classList.add('menuitem-iconic');
		popup.appendChild(libraryMenuItem);
		popup.appendChild(document.createXULElement("menuseparator"));
		
		// Build menus for each top-level collection of this library
		let collections = Zotero.Collections.getByLibrary(library.libraryID);
		for (let col of collections) {
			let menuItem = Zotero.Utilities.Internal.createMenuForTarget(
				col,
				popup,
				null,
				(event, collection) => {
					if (event.target.tagName == 'menuitem') {
						this.moveCollection(collection, selected[0]);
						event.stopPropagation();
					}
				},
				
				(target) => {
					// can't move collection into itself, its parent or its children
					return selected.some((c) => {
						return c == target
							|| c.parentKey == target.key
							|| c.hasDescendent('collection', target.id);
					});
				}
			);
			popup.append(menuItem);
		}
	};


	this.buildCopyCollectionMenu = function (event) {
		if (event.target !== event.currentTarget) return;
		let popup = document.getElementById("zotero-copy-collection-popup");
		popup.replaceChildren();
		let selected = _collectionContextMenuRows[0].ref;

		// Fetch all libraries
		let topLevelEntries = Zotero.Libraries.getAll().filter(lib => !(lib instanceof Zotero.Feed));

		// Check which libraries have collections linked to the selected collection
		// and disable their menuitems. Same logic as in CollectionTree.canDropCheckAsync.
		let linkedCollectionsExist = {};
		(async () => {
			for (let library of topLevelEntries) {
				if (library.libraryID == selected.libraryID) continue;
				// Check which library has a collection linked to the selected collection
				let linkedCollection = await selected.getLinkedCollection(library.libraryID, true);
				linkedCollectionsExist[library.libraryID] = linkedCollection;
				// Also check which library has collections linked to a subcollection of the selected collection
				for (let descendent of selected.getDescendents(false, 'collection')) {
					let subcollection = Zotero.Collections.get(descendent.id);
					let linkedSubcollection = await subcollection.getLinkedCollection(library.libraryID, true);
					if (linkedSubcollection) {
						linkedCollectionsExist[library.libraryID] = linkedSubcollection;
					}
				}
			}
			// Libraries that have linked collections have their menus disabled
			for (let libraryMenuItem of [...popup.childNodes]) {
				let menuItemLibID = libraryMenuItem.getAttribute("value").substring(1);
				if (linkedCollectionsExist[menuItemLibID]) {
					libraryMenuItem.disabled = true;
				}
			}
		})();
		
		// If there is only one library, display its collections as top-level menuitems
		if (topLevelEntries.length == 1) {
			// Manually add My Library menuitem at the top, so one can still copy into it
			let myLibrary = topLevelEntries[0];
			let myLibraryMenuItem = document.createXULElement("menuitem");
			myLibraryMenuItem.setAttribute("label", myLibrary.name);
			myLibraryMenuItem.setAttribute("image", myLibrary.treeViewImage);
			myLibraryMenuItem.setAttribute("value", myLibrary.treeViewID);
			myLibraryMenuItem.classList.add('menuitem-iconic');
			myLibraryMenuItem.addEventListener("command", (event) => {
				if (event.target.tagName == 'menuitem') {
					this.copyCollection(myLibrary, selected);
					event.stopPropagation();
				}
			});
			popup.appendChild(myLibraryMenuItem);
			popup.appendChild(document.createXULElement("menuseparator"));

			// Top-level collections used to construct the menus
			topLevelEntries = Zotero.Collections.getByLibrary(topLevelEntries[0].id);
		}
		
		// Build menus for all libraries (or collections)
		for (let obj of topLevelEntries) {
			let menuItem = Zotero.Utilities.Internal.createMenuForTarget(
				obj,
				popup,
				null,
				(event, collection) => {
					if (event.target.tagName == 'menuitem') {
						this.copyCollection(collection, selected);
						event.stopPropagation();
					}
				},
				
				(target) => {
					// can't copy collection into itself or into non-editable groups
					return selected == target
						|| (target instanceof Zotero.Group && !target.editable);
				}
			);
			popup.append(menuItem);
		}
	};

	
	function _getCollectionPathLabel(collection) {
		var names = [collection.name];
		var parentID = collection.parentID;
		while (parentID) {
			let parent = Zotero.Collections.get(parentID);
			names.unshift(parent.name);
			parentID = parent.parentID;
		}
		return names.join(' \u203A ');
	}
	
	
	this.buildAddItemToCollectionMenu = function (event, items = this.getSelectedItems()) {
		if (event.target !== event.currentTarget) return;
		let popup = event.target;

		items = Zotero.Items.keepTopLevel(items);
		
		let newCollectionMenuitem = document.createXULElement('menuitem');
		document.l10n.setAttributes(newCollectionMenuitem, 'menu-new-collection');
		newCollectionMenuitem.classList.add('menuitem-iconic');
		newCollectionMenuitem.classList.add('zotero-menuitem-new-collection');
		newCollectionMenuitem.addEventListener('command', () => this.addItemsToCollection(items, null, true));
		let separator = document.createXULElement('menuseparator');
		popup.replaceChildren(newCollectionMenuitem, separator);
		
		if (!items.length) {
			separator.hidden = true;
			return;
		}

		let libraryID = items[0].libraryID;
		if (items.some(item => item.libraryID !== libraryID)) {
			throw new Error('All items must be the same library');
		}
		
		let containsItems = collection => items.every(item => collection.hasItem(item));
		
		// Recently used collections above the full list, skipping any that already contain
		// all the items so that every slot is a usable target
		let recent = Zotero.Collections.getRecent(libraryID)
			.filter(collection => !containsItems(collection))
			.slice(0, RECENT_COLLECTIONS_SHOWN);
		if (recent.length) {
			let menuitems = recent.map((collection) => {
				let menuitem = document.createXULElement('menuitem');
				// Full path, since collections in different parts of the tree can share a name
				menuitem.setAttribute('label', _getCollectionPathLabel(collection));
				menuitem.setAttribute('image', collection.treeViewImage);
				menuitem.classList.add('menuitem-iconic');
				menuitem.addEventListener('command',
					() => this.addItemsToCollection(items, collection));
				return menuitem;
			});
			popup.append(...menuitems, document.createXULElement('menuseparator'));
		}
		
		let collections = Zotero.Collections.getByLibrary(libraryID);
		for (let col of collections) {
			let menuItem = Zotero.Utilities.Internal.createMenuForTarget(
				col,
				popup,
				null,
				(event, collection) => {
					if (event.target.tagName == 'menuitem') {
						this.addItemsToCollection(items, collection);
						event.stopPropagation();
					}
				},
				containsItems
			);
			popup.append(menuItem);
		}

		separator.hidden = !collections.length;
	};


	this.addItemsToCollection = async function (items, collection, createNew = false) {
		items = Zotero.Items.keepTopLevel(items);

		if (createNew) {
			if (collection) {
				throw new Error('collection must be null if createNew is true');
			}
			// Only allow targets within the current library for now
			// TODO: Come back to this once we support copying items between libraries from the Add to Collection menu
			let id = await this.newCollection(this.getSelectedCollections()[0]?.key);
			if (!id) {
				return;
			}
			collection = Zotero.Collections.get(id);
		}

		let ids = items.map(item => item.id);
		await Zotero.DB.executeTransaction(async () => {
			Zotero.UndoHistory.stageAction(
				'undo-action-add-to-collection',
				{ count: ids.length }
			);
			await collection.addItems(ids);
		});
		Zotero.Collections.addToRecent(collection);
	};


	this.addSelectedItemsToCollection = function (collection, createNew = false) {
		return this.addItemsToCollection(this.getSelectedItems(), collection, createNew);
	};

	
	this.onItemTreeActivate = function (event, items) {
		var viewOnDoubleClick = Zotero.Prefs.get('viewOnDoubleClick');
		// Mouse event
		if (event.button && items.length == 1 && viewOnDoubleClick) {
			ZoteroPane.viewItems([items[0]], event);
		}
		// Keyboard event
		else if (items.length < 20) {
			ZoteroPane_Local.viewItems(items, event);
		}
	};
	
	
	function attachmentsWithExtractableAnnotations(item) {
		if (!item.isRegularItem()) return [];
		return Zotero.Items.get(item.getAttachments())
			.filter(item => isAttachmentWithExtractableAnnotations(item));
	}
	
	
	function isAttachmentWithExtractableAnnotations(item) {
		// For now, consider all PDF attachments eligible, since we want to extract external
		// annotations in unprocessed files if present
		// item.isPDFAttachment() && item.getAnnotations().some(x => x.annotationType != 'ink');
		return item.isPDFAttachment()
			|| (item.isEPUBAttachment() || item.isSnapshotAttachment()) && item.getAnnotations().length;
	}
	
	
	this.openPreferences = function (paneID) {
		Zotero.warn("ZoteroPane.openPreferences() is deprecated"
			+ " -- use Zotero.Utilities.Internal.openPreferences() instead");
		Zotero.Utilities.Internal.openPreferences(paneID);
	}
	
	
	/*
	 * Loads a URL following the standard modifier key behavior
	 *  (e.g. meta-click == new background tab, meta-shift-click == new front tab,
	 *  shift-click == new window, no modifier == frontmost tab
	 */
	this.loadURI = function (uris, event) {
		if(typeof uris === "string") {
			uris = [uris];
		}
		
		for (let i = 0; i < uris.length; i++) {
			let uri = uris[i];
			// Ignore javascript: and data: URIs
			if (uri.match(/^(javascript|data):/)) {
				return;
			}
			
			if (uri.match(/^(chrome|resource):/)) {
				Zotero.openInViewer(uri);
				continue;
			}
			
			// Handle no-content zotero: URLs (e.g., zotero://select) without opening viewer
			if (uri.startsWith('zotero:')) {
				let nsIURI = Services.io.newURI(uri, null, null);
				let handler = Services.io.getProtocolHandler("zotero").wrappedJSObject;
				let extension = handler.getExtension(nsIURI);
				// Don't pass URIs with unsupported extensions to the OS, which would just
				// send them back to us
				if (!extension) {
					Zotero.logError(`Unsupported zotero: URI '${uri}'`);
					continue;
				}
				if (extension.noContent) {
					extension.doAction(nsIURI);
					return;
				}
			}
			
			try {
				Zotero.launchURL(uri);
			}
			catch (e) {
				Zotero.logError(e);
			}
		}
	}
	
	/**
	 * Load a URL from item data or from a link in a note, document, or feed, which can't open
	 * internal pages
	 *
	 * @param {String} uri
	 * @param {Object} [options]
	 * @param {Number} [options.libraryID] - Library of the item or note the URL comes from,
	 *     if any. Without one, opening a local file asks first.
	 * @param {Event} [options.event] - Event to pass to loadURI() for modifier-key behavior
	 */
	this.loadLinkURI = function (uri, { libraryID, event } = {}) {
		if (/^\s*(chrome|resource):/i.test(uri)) {
			Zotero.warn(`Not opening internal URL '${uri}' from link`);
			return;
		}
		if (/^\s*file:/i.test(uri)) {
			this._loadFileLinkURI(uri.trim(), libraryID);
			return;
		}
		this.loadURI(uri, event);
	};
	
	/**
	 * Open a local or network file from a file: link, without running applications or scripts,
	 * and ask before opening a network file or a file from a link outside My Library
	 */
	this._loadFileLinkURI = function (uri, libraryID) {
		let file;
		try {
			let nsIURI = Services.io.newURI(uri);
			if (nsIURI.host) {
				Zotero.warn(`Not opening remote file URL '${uri}' from link`);
				return;
			}
			file = nsIURI.QueryInterface(Ci.nsIFileURL).file;
		}
		catch (e) {
			Zotero.logError(e);
			return;
		}
		// Ask before accessing a UNC path (file://///host/share/) on Windows, which connects to
		// the server
		let isNetworkPath = Zotero.isWin && file.path.startsWith('\\\\');
		if (isNetworkPath) {
			let index = Zotero.Prompt.confirm({
				window,
				title: Zotero.ftl.formatValueSync('attachment-open-from-link-title'),
				text: Zotero.ftl.formatValueSync(
					'attachment-open-network-file-confirm',
					{ path: file.path }
				),
				button0: Zotero.ftl.formatValueSync('attachment-open-from-link-button'),
				button1: Zotero.Prompt.BUTTON_TITLE_CANCEL,
				defaultButton: 1,
				buttonDelay: true
			});
			if (index != 0) {
				return;
			}
		}
		if (!file.exists()) {
			Zotero.warn(`File '${file.path}' not found`);
			return;
		}
		if (!Zotero.FileHandlers.canLaunch(
			file.path,
			{ libraryID, fromLink: true, skipConfirm: isNetworkPath, window }
		)) {
			return;
		}
		Zotero.launchFile(file.path);
	};
	
	/**
	 * @return {Promise<Integer|null|false>} - The id of the new note in non-popup mode, null in
	 *     popup mode (where a note isn't created immediately), or false if library isn't editable
	 */
	this.newNote = async function (popup, parentKey, text, citeURI) {
		let libraryView = this.libraryView;
		// Shouldn't be reachable with multiple libraries selected (toolbar is disabled),
		// but just in case
		let rows = this.getCollectionTreeRows();
		if (new Set(rows.map(r => r.ref.libraryID)).size > 1) {
			return;
		}

		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return false;
		}
		
		if (popup) {
			// TODO: _text_
			this.openNote(null, { parentKey });
			return null;
		}
		
		if (!text) {
			text = '';
		}
		text = text.trim();
		
		if (text) {
			text = '<blockquote'
					+ (citeURI ? ' cite="' + citeURI + '"' : '')
					+ '>' + Zotero.Utilities.text2html(text) + "</blockquote>";
		}
		
		var item = new Zotero.Item('note');
		item.libraryID = this.getSelectedLibraryIDs()[0];
		item.setNote(text);
		if (parentKey) {
			item.parentKey = parentKey;
		}
		else if (this.getCollectionTreeRows().every(row => row.isCollection())) {
			for (let row of this.getCollectionTreeRows()) {
				item.addToCollection(row.ref.id);
			}
		}
		var itemID = await item.saveTx({
			notifierData: {
				autoSyncDelay: Zotero.Notes.AUTO_SYNC_DELAY
			}
		});
		
		await this.selectItems([itemID], { libraryView });
		
		if (libraryView?.isConnected) {
			libraryView.getElement('zotero-note-editor').focus();
		}
		
		return itemID;
	};
	
	
	/**
	 * Creates a child note for the selected item or the selected item's parent
	 *
	 * @return {Promise}
	 */
	this.newChildNote = function (popup) {
		var selected = this.getSelectedItems()[0];
		var parentKey = selected.parentItemKey;
		parentKey = parentKey ? parentKey : selected.key;
		this.newNote(popup, parentKey);
	}
	
	
	// TODO: Move to server_connector
	this.addSelectedTextToCurrentNote = async function () {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		var text = event.currentTarget.ownerDocument.popupNode.ownerDocument.defaultView.getSelection().toString();
		var uri = event.currentTarget.ownerDocument.popupNode.ownerDocument.location.href;
		
		if (!text) {
			return false;
		}
		
		text = text.trim();
		
		if (!text.length) {
			return false;
		}
		
		text = '<blockquote' + (uri ? ' cite="' + uri + '"' : '') + '>'
			+ Zotero.Utilities.text2html(text) + "</blockquote>";
		
		let libraryView = this.libraryView;
		var items = this.getSelectedItems();
		
		if (this.itemsView.selection.count == 1 && items[0] && items[0].isNote()) {
			var note = items[0].note;
			
			items[0].setNote(note + text);
			await items[0].saveTx();
			
			if (libraryView?.isConnected) {
				libraryView.getElement('zotero-note-editor').focus();
			}
			return true;
		}
		
		return false;
	};
	
	
	this.openNote = function (itemID, options = {
		parentKey: undefined,
		openInWindow: undefined
	}) {
		let {
			parentKey,
			openInWindow,
		} = options;
		if (openInWindow === undefined) {
			openInWindow = Zotero.Prefs.get('openNoteInNewWindow');
		}

		return Zotero.Notes.open(itemID, undefined, {
			openInWindow,
			window
		});
	};

	/**
	 * Opens a note in a new window
	 * @deprecated - use openNote() with openInWindow option
	 */
	this.openNoteWindow = function (itemID, col, parentKey) {
		return this.openNote(itemID, { col, parentKey, openInWindow: true });
	};
	
	this.findNoteWindow = function (itemID) {
		var name = 'zotero-note-' + itemID;
		var wm = Services.wm;
		var e = wm.getEnumerator('zotero:note');
		while (e.hasMoreElements()) {
			var w = e.getNext();
			if (w.name == name) {
				return w;
			}
		}
	};
	
	
	this.addAttachmentFromURI = async function (link, itemID) {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		var io = {};
		window.openDialog('chrome://zotero/content/attachLink.xhtml',
			'zotero-attach-uri-dialog', 'centerscreen, modal', io);
		if (!io.out) return;
		let item = await Zotero.Attachments.linkFromURL({
			url: io.out.link,
			parentItemID: itemID,
			title: io.out.title
		});
		await this.selectItem(item.id);
	};
	
	/**
	 * @param {Boolean} [link]
	 * @param {Number} [parentItemID]
	 * @param {String[]} [files] Used instead of showing a file picker - for tests
	 * @returns {Promise<Zotero.Item[] | null>}
	 */
	this.addAttachmentFromDialog = async function (link, parentItemID, files = null) {
		var libraryID;
		if (Zotero_Tabs.selectedIsLibrary) {
			// Shouldn't be reachable with multiple libraries selected (toolbar is disabled),
			// but just in case
			let rows = this.getCollectionTreeRows();
			if (new Set(rows.map(r => r.ref.libraryID)).size > 1) {
				return null;
			}
			let collectionTreeRow = rows[0];
			if (link && collectionTreeRow.isPublications()) {
				Zotero.alert(
					null,
					Zotero.getString('general.error'),
					Zotero.getString('publications.error.linkedFilesCannotBeAdded')
				);
				return null;
			}
			libraryID = collectionTreeRow.ref.libraryID;
		}
		else {
			libraryID = Zotero.Items.get(parentItemID).libraryID;
		}
		
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return null;
		}
		// TODO: disable in menu
		if (!this.canEditFiles()) {
			this.displayCannotEditLibraryFilesMessage();
			return null;
		}
		if (link && Zotero.Libraries.get(libraryID).isGroup) {
			Zotero.alert(null, "", "Linked files cannot be added to group libraries.");
			return null;
		}
		
		if (!files) {
			var fp = new FilePicker();
			fp.init(window, Zotero.getString('pane.item.attachments.select'), fp.modeOpenMultiple);
			fp.appendFilters(fp.filterAll);

			if ((await fp.show()) != fp.returnOK) {
				return null;
			}

			files = fp.files;
		}
		var addedItems = [];
		var notifierQueue = new Zotero.Notifier.Queue();
		var collections;
		var fileBaseName;

		try {
			if (parentItemID) {
				// If only one item is being added, automatic renaming is enabled, and the parent item
				// doesn't have any other non-HTML file attachments, rename the file.
				// This should be kept in sync with itemTreeView::drop().
				if (files.length == 1 && Zotero.Attachments.shouldAutoRenameFile(link, libraryID)) {
					let parentItem = Zotero.Items.get(parentItemID);
					if (!parentItem.numNonHTMLFileAttachments()) {
						fileBaseName = await Zotero.Attachments.getRenamedFileBaseNameIfAllowedType(
							parentItem, files[0]
						);
					}
				}
			}
			// If not adding to an item, add to all selected collections
			else {
				collections = this.getSelectedCollections(true);
			}

			// If we have more than one file, we only want to call setAutoAttachmentTitle()
			// at the end, once the attachments know whether they have siblings
			let delaySetAutoAttachmentTitle = files.length > 1;

			for (let file of files) {
				let item;

				if (link) {
					// Rename linked file, with unique suffix if necessary
					try {
						if (fileBaseName) {
							let ext = Zotero.File.getExtension(file);
							let newName = await Zotero.File.rename(
								file,
								fileBaseName + (ext ? '.' + ext : ''),
								{
									unique: true
								}
							);
							// Update path in case the name was changed to be unique
							file = PathUtils.join(PathUtils.parent(file), newName);
						}
					}
					catch (e) {
						Zotero.logError(e);
					}

					item = await Zotero.Attachments.linkFromFile({
						file,
						title: delaySetAutoAttachmentTitle ? '' : undefined,
						parentItemID,
						collections: collections && collections.length ? collections : undefined,
						saveOptions: {
							notifierQueue
						},
					});
				}
				else {
					if (file.endsWith(".lnk")) {
						ZoteroPane.displayCannotAddShortcutMessage(file);
						continue;
					}

					item = await Zotero.Attachments.importFromFile({
						file,
						libraryID,
						fileBaseName,
						title: delaySetAutoAttachmentTitle ? '' : undefined,
						parentItemID,
						collections: collections && collections.length ? collections : undefined,
						saveOptions: {
							notifierQueue
						},
					});
				}

				addedItems.push(item);
			}

			if (delaySetAutoAttachmentTitle) {
				for (let item of addedItems) {
					item.setAutoAttachmentTitle();
					await item.saveTx({ notifierQueue });
				}
			}
		}
		finally {
			await Zotero.Notifier.commit(notifierQueue);
		}
		
		// Select added child attachments
		if (parentItemID && addedItems.length) {
			await this.selectItems(addedItems.map(item => item.id));
		}
		// Automatically retrieve metadata for top-level PDFs
		if (!parentItemID) {
			Zotero.RecognizeDocument.autoRecognizeItems(addedItems);
		}
		
		return addedItems;
	};
	
	
	this.findFilesForSelectedItems = async function () {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		await Zotero.Attachments.addAvailableFiles(this.getSelectedItems());
	};
	
	
	/**
	 * Shows progress dialog for a webpage/snapshot save request
	 */
	function _showPageSaveStatus(title) {
		var progressWin = new Zotero.ProgressWindow({ window });
		progressWin.changeHeadline(Zotero.getString('ingester.scraping'));
		var icon = 'chrome://zotero/skin/treeitem-webpage.png';
		progressWin.addLines(title, icon)
		progressWin.show();
		progressWin.startCloseTimer();
	}
	
	/**
	 * @param	{Document}			doc
	 * @param	{String|Integer}	[itemType='webpage']	Item type id or name
	 * @param	{Boolean}			[saveSnapshot]			Force saving or non-saving of a snapshot,
	 *														regardless of automaticSnapshots pref
	 * @return {Promise<Zotero.Item>|false}
	 */
	this.addItemFromDocument = async function (doc, itemType, saveSnapshot, row) {
		_showPageSaveStatus(doc.title);
		
		// Save snapshot if explicitly enabled or automatically pref is set and not explicitly disabled
		saveSnapshot = saveSnapshot || (saveSnapshot !== false && Zotero.Prefs.get('automaticSnapshots'));
		
		// Save web page item by default
		if (!itemType) {
			itemType = 'webpage';
		}
		var data = {
			title: doc.title,
			url: doc.location.href,
			accessDate: "CURRENT_TIMESTAMP"
		}
		itemType = Zotero.ItemTypes.getID(itemType);
		var item = await this.newItem(itemType, data, row);
		var filesEditable = Zotero.Libraries.get(item.libraryID).filesEditable;
		
		if (saveSnapshot) {
			var link = false;
			
			if (link) {
				await Zotero.Attachments.linkFromDocument({
					document: doc,
					parentItemID: item.id
				});
			}
			else if (filesEditable) {
				await Zotero.Attachments.importFromDocument({
					document: doc,
					parentItemID: item.id
				});
			}
		}
		
		return item;
	};
	
	
	/**
	 * @return {Zotero.Item|false} - The saved item, or false if item can't be saved
	 */
	this.addItemFromURL = async function (url, itemType, saveSnapshot, row) {
		url = Zotero.Utilities.Internal.resolveIntermediateURL(url);
		
		let [mimeType, hasNativeHandler] = await Zotero.MIME.getMIMETypeFromURL(url);
		
		// If native type, save using a hidden browser
		if (hasNativeHandler) {
			var deferred = Zotero.Promise.defer();
			
			var processor = function (doc) {
				return ZoteroPane_Local.addItemFromDocument(doc, itemType, saveSnapshot, row)
				.then(function (item) {
					deferred.resolve(item)
				});
			};
			try {
				await Zotero.HTTP.processDocuments([url], processor);
			} catch (e) {
				Zotero.debug(e, 1);
				deferred.reject(e);
			}
			
			return deferred.promise;
		}
		// Otherwise create placeholder item, attach attachment, and update from that
		else {
			if (!itemType) {
				itemType = 'webpage';
			}
			
			var item = await ZoteroPane_Local.newItem(itemType, {}, row)
			var filesEditable = Zotero.Libraries.get(item.libraryID).filesEditable;
			
			// Save snapshot if explicitly enabled or automatically pref is set and not explicitly disabled
			if (saveSnapshot || (saveSnapshot !== false && Zotero.Prefs.get('automaticSnapshots'))) {
				var link = false;
				
				if (link) {
					//Zotero.Attachments.linkFromURL(doc, item.id);
				}
				else if (filesEditable) {
					var attachmentItem = await Zotero.Attachments.importFromURL({
						url,
						parentItemID: item.id,
						contentType: mimeType
					});
					if (attachmentItem) {
						item.setField('title', attachmentItem.getField('title'));
						item.setField('url', attachmentItem.getField('url'));
						item.setField('accessDate', attachmentItem.getField('accessDate'));
						await item.saveTx();
					}
				}
			}
			
			return item;
		}
	};
	
	
	this.viewItems = async function (items, event, options = {}) {
		let { noLocateOnMissing } = options;
		let collectionsView = this.collectionsView;
		for (let i = 0; i < items.length; i++) {
			let item = items[i];
			if (item.isRegularItem()) {
				// Prefer local file attachments
				let attachment = await item.getBestAttachment();
				if (attachment) {
					await this.viewAttachment(attachment.id, event, noLocateOnMissing, options);
					continue;
				}
				
				// Fall back to URI field, then DOI
				var uri = item.getField('url');
				if (!uri) {
					var doi = item.getField('DOI');
					if (doi) {
						// Pull out DOI, in case there's a prefix
						doi = Zotero.Utilities.cleanDOI(doi);
						if (doi) {
							uri = "https://doi.org/" + encodeURIComponent(doi);
						}
					}
				}
				
				// Fall back to first attachment link
				if (!uri) {
					let attachmentID = item.getAttachments()[0];
					if (attachmentID) {
						let attachment = await Zotero.Items.getAsync(attachmentID);
						if (attachment) uri = attachment.getField('url');
					}
				}
				
				if (uri) {
					this.loadLinkURI(uri, { libraryID: item.libraryID, event });
				}
			}
			else if (item.isNote()) {
				if (!collectionsView.editable) {
					continue;
				}
				let openInWindow = event?.shiftKey || options.forceAlternateWindowBehavior;
				ZoteroPane.openNote(item.id, { openInWindow });
			}
			else if (item.isAttachment()) {
				await this.viewAttachment(item.id, event, noLocateOnMissing, options);
			}
			else if (item.isAnnotation()) {
				this.viewAttachment(item.parentItemID, event, false,
					Object.assign(
						{ location: { annotationID: item.key } }, options
					));
			}
		}
	};
	
	
	this.viewAttachment = Zotero.serial(async function (itemIDs, event, noLocateOnMissing, extraData) {
		// If view isn't editable, don't show Locate button, since the updated
		// path couldn't be sent back up
		if (!this.collectionsView.editable) {
			noLocateOnMissing = true;
		}
		
		if(typeof itemIDs != "object") itemIDs = [itemIDs];
		
		var launchFile = async (path, item) => {
			let contentType = item.attachmentContentType;
			// Fix blank/incorrect EPUB and PDF content types
			let sniffType = async () => {
				let path = await item.getFilePathAsync();
				return Zotero.MIME.sniffForMIMEType(await Zotero.File.getSample(path));
			};
			if (!contentType || contentType === 'application/octet-stream') {
				let sniffedType = await sniffType();
				if (sniffedType === 'application/pdf' || sniffedType === 'application/epub+zip') {
					contentType = sniffedType;
				}
			}
			else if (contentType === 'application/epub' && (await sniffType()) === 'application/epub+zip') {
				contentType = 'application/epub+zip';
			}
			if (item.attachmentContentType !== contentType) {
				item.attachmentContentType = contentType;
				await item.saveTx();
			}

			let openInWindow = Zotero.Prefs.get('openReaderInNewWindow');
			let useAlternateWindowBehavior = event?.shiftKey || extraData?.forceAlternateWindowBehavior;
			if (useAlternateWindowBehavior) {
				openInWindow = !openInWindow;
			}
			await Zotero.FileHandlers.open(item, {
				location: extraData?.location,
				openInWindow,
				window
			});
		};
		
		for (let i = 0; i < itemIDs.length; i++) {
			let itemID = itemIDs[i];
			let item = await Zotero.Items.getAsync(itemID);
			if (!item.isAttachment()) {
				throw new Error("Item " + itemID + " is not an attachment");
			}
			
			Zotero.debug("Viewing attachment " + item.libraryKey);
			
			if (item.attachmentLinkMode == Zotero.Attachments.LINK_MODE_LINKED_URL) {
				this.loadLinkURI(item.getField('url'), { libraryID: item.libraryID, event });
				continue;
			}
			
			let isLinkedFile = !item.isStoredFileAttachment();
			let path = item.getFilePath();
			if (!path) {
				ZoteroPane_Local.showAttachmentNotFoundDialog(
					item,
					path,
					{
						noLocate: true,
						notOnServer: true,
						linkedFile: isLinkedFile
					}
				);
				return;
			}
			let fileExists;
			let pathIsValid;
			try {
				fileExists = await IOUtils.exists(path);
				pathIsValid = true;
			}
			catch (e) {
				Zotero.logError(e);
				fileExists = false;
				pathIsValid = false;
			}
			
			// If the file is an evicted iCloud Drive file, launch that to trigger a download.
			// As of 10.13.6, launching an .icloud file triggers the download and opens the
			// associated program (e.g., Preview) but won't actually open the file, so we wait a bit
			// for the original file to exist and then continue with regular file opening below.
			//
			// To trigger eviction for testing, use Cirrus from https://eclecticlight.co/downloads/
			if (!fileExists && pathIsValid && Zotero.isMac && isLinkedFile) {
				// Get the path to the .icloud file
				let iCloudPath = Zotero.File.getEvictedICloudPath(path);
				if (await IOUtils.exists(iCloudPath)) {
					Zotero.debug("Triggering download of iCloud file");
					await launchFile(iCloudPath, item);
					let time = new Date();
					let maxTime = 5000;
					let revealed = false;
					while (true) {
						// If too much time has elapsed, just reveal the file in Finder instead
						if (new Date() - time > maxTime) {
							Zotero.debug(`File not available after ${maxTime} -- revealing instead`);
							try {
								Zotero.File.reveal(iCloudPath);
								revealed = true;
							}
							catch (e) {
								Zotero.logError(e);
								// In case the main file became available
								try {
									Zotero.File.reveal(path);
									revealed = true;
								}
								catch (e) {
									Zotero.logError(e);
								}
							}
							break;
						}
						
						// Wait a bit for the download and check again
						await Zotero.Promise.delay(250);
						Zotero.debug("Checking for downloaded file");
						if (await IOUtils.exists(path)) {
							Zotero.debug("File is ready");
							fileExists = true;
							break;
						}
					}
					
					if (revealed) {
						continue;
					}
				}
			}
			
			let fileSyncingEnabled = Zotero.Sync.Storage.Local.getEnabledForLibrary(item.libraryID);
			let redownload = false;
			
			// TEMP: If file is queued for download, download first. Starting in 5.0.85, files
			// modified remotely get marked as SYNC_STATE_FORCE_DOWNLOAD, causing them to get
			// downloaded at sync time even in download-as-needed mode, but this causes files
			// modified previously to be downloaded on open.
			if (fileExists
					&& !isLinkedFile
					&& fileSyncingEnabled
					&& ([
							Zotero.Sync.Storage.Local.SYNC_STATE_TO_DOWNLOAD,
							Zotero.Sync.Storage.Local.SYNC_STATE_FORCE_DOWNLOAD
					].includes(item.attachmentSyncState))) {
				Zotero.debug("File exists but is queued for download -- re-downloading");
				redownload = true;
			}
			
			if (fileExists && !redownload) {
				Zotero.debug("Opening " + path);
				await launchFile(path, item);
				// Trigger after launchFile(), which may save a content-type fix
				// to the item -- 'open' observers save changes to the item
				// (e.g., lastRead), which could discard an in-flight change
				Zotero.Notifier.trigger('open', 'file', item.id);
				continue;
			}
			
			if (isLinkedFile || !fileSyncingEnabled) {
				this.showAttachmentNotFoundDialog(
					item,
					path,
					{
						noLocate: noLocateOnMissing,
						notOnServer: false,
						linkedFile: isLinkedFile
					}
				);
				return;
			}
			
			try {
				let results = await Zotero.Sync.Runner.downloadFile(item);
				if (!results || !results.localChanges) {
					Zotero.debug("Download failed -- opening existing file");
				}
			}
			catch (e) {
				// TODO: show error somewhere else
				Zotero.logError(e);
				Zotero.Sync.Runner.alert(e);
				return;
			}
			
			if (!(await item.getFilePathAsync())) {
				ZoteroPane_Local.showAttachmentNotFoundDialog(
					item,
					path,
					{
						noLocate: noLocateOnMissing,
						notOnServer: true
					}
				);
				return;
			}
			
			Zotero.Notifier.trigger('redraw', 'item', []);
			
			Zotero.debug("Opening " + path);
			await launchFile(path, item);
			// Trigger after launchFile(), which may save a content-type fix
			// to the item -- 'open' observers save changes to the item
			// (e.g., lastRead), which could discard an in-flight change
			Zotero.Notifier.trigger('open', 'file', item.id);
		}
	});
	
	this.viewPDF = async function (itemID, location) {
		await this.viewAttachment(itemID, null, false, { location });
	};
	
	
	/**
	 * Update the parent of the selected items
	 *
	 * An accessible alternative to dragging/dropping a child item between top-level items
	*/
	this.changeParentItem = async function () {
		let selectedItems = this.getSelectedItems();
		// Only applies when selected items are not top level items
		if (selectedItems.some(item => item.isRegularItem())) return;

		let libraryID = this.getSelectedLibraryIDs()[0];
		let shouldConvertToStandaloneAttachment = false;
		let extraButtons = [];
		// Keep in sync with Zotero.RecognizeDocument.canRecognize()
		let canBeMovedOutOfParent = !selectedItems.some(item => item.isWebAttachment() && !item.isPDFAttachment() && !item.isEPUBAttachment());
		// Add a button to the dialog to make items standalone, if applicable
		if (canBeMovedOutOfParent) {
			// Determine which label to show. "Convert to standalone attachment(s)/note(s)"
			let allNotes = selectedItems.every(item => item.isNote());
			let allAttachments = selectedItems.every(item => item.isAttachment());
			let l10nId = `select-items-convertToStandalone${allNotes ? "Note" : ""}${allAttachments ? "Attachment" : ""}`;
			extraButtons = [{
				type: "extra1",
				l10nLabel: l10nId,
				l10nArgs: { count: selectedItems.length },
				onclick: function (event) {
					shouldConvertToStandaloneAttachment = true;
					let doc = event.target.ownerDocument;
					// if accept button is disabled, dialog cannot be accepted
					doc.querySelector("dialog button[dlgtype='accept']").removeAttribute("disabled");
					doc.querySelector("dialog").acceptDialog();
				},
				isHidden: function () {
					return selectedItems.every(item => !item.parentID);
				}
			}];
		}
		let io = {
			dataIn: null,
			dataOut: null,
			itemTreeID: 'change-parent-item-select-item-dialog',
			filterLibraryIDs: [libraryID],
			singleSelection: true,
			onlyRegularItems: true,
			hideCollections: ['duplicates', 'trash', 'feeds', 'unfiled', 'retracted', 'publications'],
			extraButtons: extraButtons
		};
		// The new parent needs to be selected in the dialog
		window.openDialog('chrome://zotero/content/selectItemsDialog.xhtml', '',
			'chrome,dialog=no,modal,centerscreen,resizable=yes', io);

		// If "Convert to Standalone Attachment" is selected, make all attachments top-level items
		if (shouldConvertToStandaloneAttachment) {
			await Zotero.DB.executeTransaction(async () => {
				Zotero.UndoHistory.stageAction(
					'undo-action-convert-to-standalone',
					{ count: selectedItems.length }
				);

				for (let item of selectedItems) {
					let parent = Zotero.Items.get(item.parentID);
					if (parent) {
						// Place attachment into the same collections as the old parent item
						for (let collectionID of parent.getCollections()) {
							item.addToCollection(collectionID);
						}
					}
					// Unlink parent item
					item.parentID = null;
					await item.save({ skipSelect: true });
				}
			});
			return;
		}
		if (!io.dataOut?.length) return;

		let newParentItem = Zotero.Items.get(io.dataOut);
		
		if (!newParentItem.length) return;

		await Zotero.DB.executeTransaction(async () => {
			Zotero.UndoHistory.stageAction(
				'undo-action-change-parent-item',
				{ count: selectedItems.length }
			);

			for (let item of selectedItems) {
				item.parentID = newParentItem[0].id;
				await item.save({ skipSelect: true });
			}
		});
	};
	/**
	 * @deprecated
	 */
	this.launchFile = function (file) {
		Zotero.debug("ZoteroPane.launchFile() is deprecated -- use Zotero.launchFile()", 2);
		Zotero.launchFile(file);
	}
	
	
	/**
	 * @deprecated
	 */
	this.launchURL = function (url) {
		Zotero.debug("ZoteroPane.launchURL() is deprecated -- use Zotero.launchURL()", 2);
		return Zotero.launchURL(url);
	}
	
	
	this.showInLibrary = function () {
		switch (Zotero_Tabs.selectedType) {
			case 'reader': {
				let reader = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID);
				if (reader) {
					let item = Zotero.Items.get(reader.itemID);
					let itemID = item.parentID || item.id;
					return ZoteroPane.selectItems([itemID]);
				}
				return;
			}
			case 'note': {
				let tab = Zotero_Tabs.getTabInfo(Zotero_Tabs.selectedID);
				if (tab.data.itemID) {
					return ZoteroPane.selectItems([tab.data.itemID]);
				}
				return;
			}
			default:
				return;
		}
	};
	
	
	function viewSelectedAttachment(event, noLocateOnMissing)
	{
		if (this.itemsView && this.itemsView.selection.count == 1) {
			this.viewAttachment(this.getSelectedItems(true)[0], event, noLocateOnMissing);
		}
	}
	
	
	this.canShowItemInFilesystem = function (item) {
		return (item.isRegularItem() && item.numFileAttachments()) || item.isFileAttachment();
	};
	
	
	this.showItemsInFilesystem = async function (items = this.getSelectedItems()) {
		let attachments = (await Promise.all(
			items.map((item) => {
				if (item.isRegularItem()) {
					return item.getBestAttachment();
				}
				else if (item.isFileAttachment()) {
					return item;
				}
				else {
					return null;
				}
			})
		)).filter(Boolean);
		for (let attachment of attachments) {
			await this.showAttachmentInFilesystem(attachment.id);
		}
	};
	
	
	this.showAttachmentInFilesystem = async function (itemID, noLocateOnMissing) {
		var attachment = await Zotero.Items.getAsync(itemID)
		if (attachment.attachmentLinkMode == Zotero.Attachments.LINK_MODE_LINKED_URL) return;
		
		var path = attachment.getFilePath();
		
		let fileExists;
		let pathIsValid;
		try {
			fileExists = await IOUtils.exists(path);
			pathIsValid = true;
		}
		catch (e) {
			Zotero.logError(e);
			fileExists = false;
			pathIsValid = false;
		}
		
		// If file doesn't exist but an evicted iCloud Drive file does, reveal that instead
		if (!fileExists && pathIsValid && Zotero.isMac && !attachment.isStoredFileAttachment()) {
			let iCloudPath = Zotero.File.getEvictedICloudPath(path);
			if (await IOUtils.exists(iCloudPath)) {
				path = iCloudPath;
				fileExists = true;
			}
		}
		
		if (!fileExists) {
			this.showAttachmentNotFoundDialog(
				attachment,
				path,
				{
					noLocate: noLocateOnMissing,
					notOnServer: false,
					linkedFile: attachment.isLinkedFileAttachment()
				}
			);
			return;
		}
		
		let file = Zotero.File.pathToFile(path);
		try {
			Zotero.debug("Revealing " + file.path);
			file.reveal();
		}
		catch (e) {
			// On platforms that don't support nsIFile.reveal() (e.g. Linux),
			// launch the parent directory
			Zotero.launchFile(file.parent);
		}
		Zotero.Notifier.trigger('reveal', 'file', attachment.id);
	};
	
	
	this.showPublicationsWizard = function (items) {
		var io = {
			hasFiles: false,
			hasNotes: false,
			hasRights: null // 'all', 'some', or 'none'
		};
		var allItemsHaveRights = true;
		var noItemsHaveRights = true;
		// Determine whether any/all items have files, notes, or Rights values
		for (let i = 0; i < items.length; i++) {
			let item = items[i];
			
			// Files
			if (!io.hasFiles && item.numAttachments()) {
				let attachmentIDs = item.getAttachments();
				io.hasFiles = Zotero.Items.get(attachmentIDs).some(
					attachment => attachment.isStoredFileAttachment()
				);
			}
			// Notes
			if (!io.hasNotes && item.numNotes()) {
				io.hasNotes = true;
			}
			// Rights
			if (item.getField('rights')) {
				noItemsHaveRights = false;
			}
			else {
				allItemsHaveRights = false;
			}
		}
		io.hasRights = allItemsHaveRights ? 'all' : (noItemsHaveRights ? 'none' : 'some');
		window.openDialog('chrome://zotero/content/publicationsDialog.xhtml', '', 'chrome,modal,centerscreen', io);
		return io.keepRights !== undefined ? io : false;
	};
	
	
	/**
	 * Test if the user can edit the currently selected view
	 *
	 * @param {Integer} [row] Row index - ignored if not in library tab
	 * @return {Boolean} TRUE if user can edit, FALSE if not
	 */
	this.canEdit = function (row) {
		switch (Zotero_Tabs.selectedType) {
			case 'library':
			{
				// Currently selected row
				if (row === undefined) {
					row = this.collectionsView.selection.focused;
				}
				return this.collectionsView.getRow(row).editable;
			}
			default:
			{
				let tabInfo = Zotero_Tabs.getTabInfo();
				let item = Zotero.Items.get(tabInfo.data?.itemID);
				if (item) {
					return item.isEditable();
				}
				return false;
			}
		}
	};
	
	
	/**
	 * Test if the user can edit the parent library of the selected view
	 *
	 * @param {Integer} [row] Row index - ignored if not in library tab
	 * @return {Boolean} TRUE if user can edit, FALSE if not
	 */
	this.canEditLibrary = function (row) {
		switch (Zotero_Tabs.selectedType) {
			case 'library': // Currently selected row
				if (row === undefined) {
					row = this.collectionsView.selection.focused;
				}
				return Zotero.Libraries.get(this.collectionsView.getRow(row).ref.libraryID).editable;
			default:
				// All non-library tabs: canEditLibrary() == canEdit()
				return this.canEdit(row);
		}
	};
	
	
	/**
	 * Test if the user can edit the currently selected library/collection
	 *
	 * @param	{Integer}	[row]
	 *
	 * @return	{Boolean}		TRUE if user can edit, FALSE if not
	 */
	this.canEditFiles = function (row) {
		switch (Zotero_Tabs.selectedType) {
			case 'library':
				// Currently selected row
				if (row === undefined) {
					row = this.collectionsView.selection.focused;
				}
				return this.collectionsView.getRow(row).filesEditable;
			case 'reader': {
				let itemID = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID)?.itemID;
				if (!itemID) {
					throw new Error('Reader tab has no itemID');
				}
				return Zotero.Items.get(itemID).library.filesEditable;
			}
			default:
				return false;
		}
	};
	
	
	this.displayCannotEditLibraryMessage = function () {
		Services.prompt.alert(null, "", Zotero.getString('save.error.cannotMakeChangesToCollection'));
	}
	
	
	this.displayCannotEditLibraryFilesMessage = function () {
		Services.prompt.alert(null, "", Zotero.getString('save.error.cannotAddFilesToCollection'));
	}
	
	
	this.displayCannotAddToMyPublicationsMessage = function () {
		Services.prompt.alert(null, "", Zotero.getString('save.error.cannotAddToMyPublications'));
	}
	
	
	// TODO: Figure out a functioning way to get the original path and just copy the real file
	this.displayCannotAddShortcutMessage = function (path) {
		Zotero.alert(
			null,
			Zotero.getString("general.error"),
			Zotero.getString("file.error.cannotAddShortcut") + (path ? "\n\n" + path : "")
		);
	}
	
	
	this.showAttachmentNotFoundDialog = async function (item, path, options = {}) {
		var { noLocate, notOnServer, linkedFile } = options;

		if (item.isLinkedFileAttachment() && (await this.checkForLinkedFilesToRelink(item))) {
			return;
		}

		var title = Zotero.getString('pane.item.attachments.fileNotFound.title');
		var text = Zotero.getString(
				'pane.item.attachments.fileNotFound.text1' + (path ? '.path' : '')
			)
			+ (path ? "\n\n" + path : '')
			+ "\n\n"
			+ Zotero.getString(
				'pane.item.attachments.fileNotFound.text2.'
					+ (options.linkedFile
						? 'linked'
						: 'stored' + (notOnServer ? '.notOnServer' : '')
					),
				[ZOTERO_CONFIG.CLIENT_NAME, ZOTERO_CONFIG.DOMAIN_NAME]
			);
		var supportURL = linkedFile
			? 'https://www.zotero.org/support/kb/missing_linked_file'
			: 'https://www.zotero.org/support/kb/files_not_syncing';
		
		var ps = Services.prompt;
		
		// Don't show Locate button
		if (noLocate) {
			let buttonFlags = ps.BUTTON_POS_0 * ps.BUTTON_TITLE_OK
				+ ps.BUTTON_POS_1 * ps.BUTTON_TITLE_IS_STRING;
			let index = ps.confirmEx(null,
				title,
				text,
				buttonFlags,
				null,
				Zotero.getString('general.moreInformation'),
				null, null, {}
			);
			if (index == 1) {
				this.loadURI(supportURL, { metaKey: true, shiftKey: true });
			}
			return;
		}
		
		var buttonFlags = ps.BUTTON_POS_0 * ps.BUTTON_TITLE_IS_STRING
			+ ps.BUTTON_POS_1 * ps.BUTTON_TITLE_CANCEL
			+ ps.BUTTON_POS_2 * ps.BUTTON_TITLE_IS_STRING;
		var index = ps.confirmEx(null,
			title,
			text,
			buttonFlags,
			Zotero.getString('general.locate'),
			null,
			Zotero.getString('general.moreInformation')
			, null, {}
		);
		
		if (index == 0) {
			this.relinkAttachment(item.id);
		}
		else if (index == 2) {
			this.loadURI(supportURL, { metaKey: true, shiftKey: true });
		}
	}


	/**
	 * Prompt the user to relink one or all of the attachment files found in
	 * the LABD.
	 *
	 * @param {Zotero.Item} item
	 * @param {String} path Path to the file matching `item`
	 * @param {Number} numOthers If zero, "Relink All" option is not offered
	 * @return {'one' | 'all' | 'manual' | 'cancel'}
	 */
	this.showLinkedFileFoundAutomaticallyDialog = function (item, path, numOthers) {
		let ps = Services.prompt;

		let title = Zotero.getString('pane.item.attachments.autoRelink.title');
		let text = Zotero.getString('pane.item.attachments.autoRelink.text1') + '\n\n'
			+ Zotero.getString('pane.item.attachments.autoRelink.text2', item.getFilePath()) + '\n\n'
			+ Zotero.getString('pane.item.attachments.autoRelink.text3', path) + '\n\n'
			+ Zotero.getString('pane.item.attachments.autoRelink.text4', Zotero.appName);
		let buttonFlags = ps.BUTTON_POS_0 * ps.BUTTON_TITLE_IS_STRING
			+ ps.BUTTON_POS_1 * ps.BUTTON_TITLE_CANCEL
			+ ps.BUTTON_POS_2 * ps.BUTTON_TITLE_IS_STRING;
		let index = ps.confirmEx(null,
			title,
			text,
			buttonFlags,
			Zotero.getString('pane.item.attachments.autoRelink.relink'),
			null,
			Zotero.getString('pane.item.attachments.autoRelink.locateManually'),
			null, {}
		);
		
		if (index == 1) {
			// Cancel
			return 'cancel';
		}
		else if (index == 2) {
			// Locate Manually...
			return 'manual';
		}
		
		// Relink
		if (!numOthers) {
			return 'one';
		}

		title = Zotero.getString('pane.item.attachments.autoRelinkOthers.title');
		text = Zotero.getString('pane.item.attachments.autoRelinkOthers.text', numOthers, numOthers);
		buttonFlags = ps.BUTTON_POS_0 * ps.BUTTON_TITLE_IS_STRING
			+ ps.BUTTON_POS_1 * ps.BUTTON_TITLE_CANCEL;
		index = ps.confirmEx(null,
			title,
			text,
			buttonFlags,
			Zotero.getString(
				numOthers == 1
					? 'pane.item.attachments.autoRelink.relink'
					: 'pane.item.attachments.autoRelink.relinkAll'
			),
			null, null, null, {}
		);
		
		return index == 0 ? 'all' : 'one';
	};
	
	
	this.recognizeSelected = function () {
		Zotero.RecognizeDocument.recognizeItems(ZoteroPane.getSelectedItems());
		Zotero.ProgressQueues.get('recognize').getDialog().open();
	};
	
	
	this.unrecognizeSelected = async function () {
		var items = ZoteroPane.getSelectedItems();
		for (let item of items) {
			await Zotero.RecognizeDocument.unrecognize(item);
		}
	};
	
	
	this.createParentItemsFromSelected = async function () {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		let items = this.getSelectedItems();

		if (items.length > 1) {
			for (let i = 0; i < items.length; i++) {
				let item = items[i];
				if (!item.isTopLevelItem() || item.isRegularItem()) {
					throw new Error('Item ' + item.id + ' is not a top-level attachment');
				}

				await this.createEmptyParent(item);
			}
		}
		else {
			// Ask for an identifier if there is only one item
			let item = items[0];
			if (!item.isAttachment() || !item.isTopLevelItem()) {
				throw new Error('Item ' + item.id + ' is not a top-level attachment');
			}

			let io = { dataIn: { item }, dataOut: null };
			window.openDialog('chrome://zotero/content/createParentDialog.xhtml', '', 'chrome,modal,centerscreen', io);
			if (!io.dataOut) {
				return false;
			}

			// If we made a parent, attach the child
			if (io.dataOut.parent) {
				await Zotero.DB.executeTransaction(async function () {
					item.parentID = io.dataOut.parent.id;
					await item.save();
				});
			}
			// If they clicked manual entry then make a dummy parent
			else {
				await this.createEmptyParent(item);
			}
		}

		for (let item of items) {
			if (Zotero.Attachments.shouldAutoRenameAttachment(item)) {
				let path = item.getFilePath();
				if (!path) {
					Zotero.debug('No path for attachment ' + item.key);
					continue;
				}
				let fileBaseName = Zotero.Attachments.getFileBaseNameFromItem(item.parentItem, { attachmentTitle: item.getField('title') });
				let ext = Zotero.Attachments.getCorrectFileExtension(item);
				let newName = fileBaseName + (ext ? '.' + ext : '');
				let result = await item.renameAttachmentFile(newName, { overwrite: false, unique: true });
				if (result !== true) {
					throw new Error('Error renaming ' + path);
				}
				item.setAutoAttachmentTitle();
				await item.saveTx();
			}
		}
	};
	
	
	this.addNoteFromAnnotationsForAttachment = async function (attachment, { skipSelect } = {}) {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		if (attachment.isPDFAttachment()) {
			await Zotero.PDFWorker.import(attachment.id, true);
		}
		var annotations = attachment.getAnnotations().filter(x => x.annotationType != 'ink');
		if (!annotations.length) {
			return;
		}
		var note = await Zotero.EditorInstance.createNoteFromAnnotations(
			annotations,
			{
				parentID: attachment.parentID
			}
		);
		if (!skipSelect) {
			await this.selectItem(note.id);
		}
		return note;
	};
	
	
	/**
	 * Add a single child note with the annotations from all selected items, including from all
	 * child attachments of a selected regular item
	 *
	 * Selected items must all have the same top-level item
	 */
	this.addNoteFromAnnotationsFromSelected = async function () {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		var items = this.getSelectedItems();
		var topLevelItems = [...new Set(Zotero.Items.getTopLevel(items))];
		if (topLevelItems.length > 1) {
			throw new Error("Can't create child attachment from different top-level items");
		}
		var topLevelItem = topLevelItems[0];
		if (!topLevelItem.isRegularItem()) {
			throw new Error("Can't add note to standalone attachment");
		}
		
		// Ignore top-level item if specific child items are also selected
		if (items.length > 1) {
			items = items.filter(item => !item.isRegularItem());
		}
		
		var attachments = [];
		var annotations = [];
		for (let item of items) {
			if (item.isRegularItem()) {
				// Find all child items with extractable annotations
				attachments.push(
					...Zotero.Items.get(item.getAttachments())
						.filter(item => isAttachmentWithExtractableAnnotations(item))
				);
			}
			else if (isAttachmentWithExtractableAnnotations(item)) {
				attachments.push(item);
			}
			else if (item.isAnnotation() && item.annotationType != 'ink') {
				annotations.push(item);
			}
			else {
				continue;
			}
		}
		
		if (!attachments.length && !annotations.length) {
			Zotero.debug("No attachments found", 2);
			return;
		}
		
		for (let attachment of attachments) {
			if (attachment.isPDFAttachment()) {
				try {
					await Zotero.PDFWorker.import(attachment.id, true);
				}
				catch (e) {
					Zotero.logError(e);
				}
			}
			annotations.push(...attachment.getAnnotations().filter(x => x.annotationType != 'ink'));
		}
		var note = await Zotero.EditorInstance.createNoteFromAnnotations(
			annotations,
			{
				parentID: topLevelItem.id
			}
		);
		await this.selectItem(note.id);
	};
	
	
	/**
	 * Create separate child notes for each selected item, including all child attachments of
	 * selected regular items
	 *
	 * No longer exposed via UI
	 */
	this.addNotesFromAnnotationsFromSelected = async function () {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		var items = this.getSelectedItems();
		var itemIDsToSelect = [];
		for (let item of items) {
			let attachments = [];
			if (item.isRegularItem()) {
				// Find all child attachments with extractable annotations
				attachments.push(
					...Zotero.Items.get(item.getAttachments())
						.filter(item => isAttachmentWithExtractableAnnotations(item))
				);
			}
			else if (item.isFileAttachment() && !item.isTopLevelItem()) {
				attachments.push(item);
			}
			else if (items.length == 1) {
				throw new Error("Not a regular item or child file attachment");
			}
			else {
				continue;
			}
			for (let attachment of attachments) {
				let note = await this.addNoteFromAnnotationsForAttachment(
					attachment,
					{ skipSelect: true }
				);
				if (note) {
					itemIDsToSelect.push(note.id);
				}
			}
		}
		await this.selectItems(itemIDsToSelect);
	};
	
	
	this.createStandaloneNoteFromAnnotationsFromSelected = async function () {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		var items = this.getSelectedItems();
		
		// Ignore selected top-level items if any descendant items are also selected
		var topLevelOfSelectedDescendants = new Set();
		for (let item of items) {
			if (!item.isTopLevelItem()) {
				topLevelOfSelectedDescendants.add(item.topLevelItem);
			}
		}
		items = items.filter(item => !topLevelOfSelectedDescendants.has(item));
		
		var annotations = [];
		for (let item of items) {
			let attachments = [];
			if (item.isRegularItem()) {
				// Find all child attachments with extractable annotations
				attachments.push(
					...Zotero.Items.get(item.getAttachments())
						.filter(item => isAttachmentWithExtractableAnnotations(item))
				);
			}
			else if (isAttachmentWithExtractableAnnotations(item)) {
				attachments.push(item);
			}
			else if (item.isAnnotation()) {
				annotations.push(item);
			}
			else {
				continue;
			}
			for (let attachment of attachments) {
				if (attachment.isPDFAttachment()) {
					try {
						await Zotero.PDFWorker.import(attachment.id, true);
					}
					catch (e) {
						Zotero.logError(e);
					}
				}
				annotations.push(...attachment.getAnnotations().filter(x => x.annotationType != 'ink'));
			}
		}
		
		if (!annotations.length) {
			Zotero.debug("No annotations found", 2);
			return;
		}
		
		var note = await Zotero.EditorInstance.createNoteFromAnnotations(
			annotations,
			{
				collectionID: this.getSelectedCollections(true)[0]
			}
		);
		await this.selectItem(note.id);
	};
	
	
	this.createEmptyParent = async function (item) {
		await Zotero.DB.executeTransaction(async function () {
			// TODO: remove once there are no top-level web attachments
			if (item.isWebAttachment()) {
				var parent = new Zotero.Item('webpage');
			}
			else {
				var parent = new Zotero.Item('document');
			}
			parent.libraryID = item.libraryID;
			
			let title = item.getField('title');
			// If the attachment was named after its filename, remove the extension
			if (title === item.attachmentFilename) {
				title = title.replace(/\.[^.]+$/, '');
			}
			parent.setField('title', title);
			
			if (item.isWebAttachment()) {
				parent.setField('accessDate', item.getField('accessDate'));
				parent.setField('url', item.getField('url'));
			}
			
			let itemID = await parent.save();
			item.parentID = itemID;
			await item.save();
		});
	};
	
	
	this.exportPDF = async function (itemID) {
		let item = await Zotero.Items.getAsync(itemID);
		if (!item || !item.isPDFAttachment()) {
			throw new Error('Item ' + itemID + ' is not a PDF attachment');
		}
		let filename = Zotero.File.getValidFileName(item.attachmentFilename);
		
		var fp = new FilePicker();
		// TODO: Localize
		fp.init(window, "Export File", fp.modeSave);
		fp.appendFilter("PDF", "*.pdf");
		fp.defaultString = filename;
		
		var rv = await fp.show();
		if (rv === fp.returnOK || rv === fp.returnReplace) {
			let outputFile = fp.file;
			await Zotero.PDFWorker.export(item.id, outputFile, true);
		}
	};
	
	
	// TEMP: Quick implementation
	this.exportSelectedFiles = async function () {
		var items = ZoteroPane.getSelectedItems()
			.reduce((arr, item) => {
				if (item.isPDFAttachment()) {
					return arr.concat([item]);
				}
				if (item.isRegularItem()) {
					return arr.concat(item.getAttachments()
						.map(x => Zotero.Items.get(x))
						.filter(x => x.isPDFAttachment()));
				}
				return arr;
			}, []);
		// Deduplicate, in case parent and child items are both selected
		items = [...new Set(items)];
		
		if (!items.length) return;
		if (items.length == 1) {
			await this.exportPDF(items[0].id);
			return;
		}
		
		var fp = new FilePicker();
		// TODO: Localize
		fp.init(window, "Export Files", fp.modeGetFolder);
		
		var rv = await fp.show();
		if (rv === fp.returnOK || rv === fp.returnReplace) {
			let folder = fp.file;
			for (let item of items) {
				let outputFile = PathUtils.join(
					folder, Zotero.File.getValidFileName(item.attachmentFilename)
				);
				if (await IOUtils.exists(outputFile)) {
					let newNSIFile = Zotero.File.pathToFile(outputFile);
					newNSIFile.createUnique(Components.interfaces.nsIFile.NORMAL_FILE_TYPE, 0o644);
					outputFile = newNSIFile.path;
					newNSIFile.remove(null);
				}
				await Zotero.PDFWorker.export(item.id, outputFile, true);
			}
		}
	};
	
	this.convertLinkedFilesToStoredFiles = async function () {
		if (!this.canEdit() || !this.canEditFiles()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		var items = this.getSelectedItems();
		var attachments = new Set();
		for (let item of items) {
			// Add all child link attachments of regular items
			if (item.isRegularItem()) {
				for (let id of item.getAttachments()) {
					let attachment = await Zotero.Items.getAsync(id);
					if (attachment.isLinkedFileAttachment()) {
						attachments.add(attachment);
					}
				}
			}
			// And all selected link attachments
			else if (item.isLinkedFileAttachment()) {
				attachments.add(item);
			}
		}
		var num = attachments.size;
		
		var ps = Services.prompt;
		var buttonFlags = ps.BUTTON_POS_0 * ps.BUTTON_TITLE_IS_STRING
			+ ps.BUTTON_POS_1 * ps.BUTTON_TITLE_CANCEL;
		var deleteOriginal = {};
		var index = ps.confirmEx(null,
			Zotero.getString('attachment.convertToStored.title', [num], num),
			Zotero.getString('attachment.convertToStored.text', [num], num),
			buttonFlags,
			Zotero.getString('general.continue'),
			null,
			null,
			Zotero.getString('attachment.convertToStored.deleteOriginal', [num], num),
			deleteOriginal
		);
		if (index != 0) {
			return;
		}
		for (let item of attachments) {
			try {
				let converted = await Zotero.Attachments.convertLinkedFileToStoredFile(
					item,
					{
						move: deleteOriginal.value
					}
				);
				if (!converted) {
					// Not found
					continue;
				}
			}
			catch (e) {
				Zotero.logError(e);
				continue;
			}
		}
	};


	/**
	 * Attempt to find a file in the LABD matching the passed attachment
	 * by searching successive subdirectories. Prompt the user if a match is
	 * found and offer to relink one or all matching files in the directory.
	 * The user can also choose to relink manually, which opens a file picker.
	 *
	 * If the synced path is 'C:\Users\user\Documents\Dissertation\Files\Paper.pdf',
	 * the LABD is '/Users/user/Documents', and the (not yet known) correct local
	 * path is '/Users/user/Documents/Dissertation/Files/Paper.pdf', check:
	 *
	 * 1. /Users/user/Documents/Users/user/Documents/Dissertation/Files/Paper.pdf
	 * 2. /Users/user/Documents/user/Documents/Dissertation/Files/Paper.pdf
	 * 3. /Users/user/Documents/Documents/Dissertation/Files/Paper.pdf
	 * 4. /Users/user/Documents/Dissertation/Files/Paper.pdf
	 *
	 * If line 4 had not been the correct local path (in other words, if no file
	 * existed at that path), we would have continued on to check
	 * '/Users/user/Documents/Dissertation/Paper.pdf'. If that did not match,
	 * with no more segments in the synced path to drop, we would have given up.
	 *
	 * Once we find the file, check for other linked files beginning with
	 * C:\Users\user\Documents\Dissertation\Files and see if they exist relative
	 * to /Users/user/Documents/Dissertation/Files, and prompt to relink them
	 * all if so.
	 *
	 * @param {Zotero.Item} item
	 * @return {Promise<Boolean>} True if relinked successfully or canceled
	 */
	this.checkForLinkedFilesToRelink = async function (item) {
		const PATH_SEP = Zotero.isWin ? '\\' : '/';
		
		// Split on any separator, join with the platform separator for PathUtils
		let split = path => path.split(/[/\\]/);
		let join = (base, ...segments) => [base.replace(/\//g, PATH_SEP), ...segments].join(PATH_SEP);
		
		Zotero.debug('Attempting to relink automatically');
		
		let basePath = Zotero.Prefs.get('baseAttachmentPath');
		if (!basePath) {
			Zotero.debug('No LABD');
			return false;
		}
		basePath = Zotero.File.normalizeToUnix(basePath);
		Zotero.debug('LABD path: ' + basePath);

		let syncedPath = item.getFilePath();
		if (!syncedPath) {
			Zotero.debug('No synced path');
			return false;
		}
		syncedPath = Zotero.File.normalizeToUnix(syncedPath);
		Zotero.debug('Synced path: ' + syncedPath);

		if (Zotero.File.directoryContains(basePath, syncedPath)) {
			// Already in the LABD - nothing to do
			Zotero.debug('Synced path is already within LABD');
			return false;
		}

		// We can't use PathUtils.parent because that function expects paths valid for the current platform...
		// but we can't normalize first because we're going to be comparing it to other un-normalized paths
		let unNormalizedDirname = item.getFilePath();
		let lastSlash = Math.max(
			unNormalizedDirname.lastIndexOf('/'),
			unNormalizedDirname.lastIndexOf('\\')
		);
		if (lastSlash != -1) {
			unNormalizedDirname = unNormalizedDirname.substring(0, lastSlash + 1);
		}

		let parts = split(syncedPath);
		for (let segmentsToDrop = 0; segmentsToDrop < parts.length; segmentsToDrop++) {
			let correctedPath = join(basePath, ...parts.slice(segmentsToDrop));

			try {
				if (!(await IOUtils.exists(correctedPath))) {
					Zotero.debug('Does not exist: ' + correctedPath);
					continue;
				}
			}
			catch (e) {
				// IOUtils.exists() throws if the path is invalid - suppress that
				if (e.message.includes('Could not parse path')) {
					Zotero.debug('Invalid path: ' + correctedPath);
					continue;
				}
				// Otherwise this could be a meaningful filesystem error, so re-throw
				throw e;
			}
			Zotero.debug('Exists! ' + correctedPath);

			let otherUnlinked = await Zotero.Items.findMissingLinkedFiles(
				item.libraryID,
				unNormalizedDirname
			);
			let othersToRelink = new Map();
			for (let otherItem of otherUnlinked) {
				if (otherItem.id === item.id) continue;
				let otherParts = split(otherItem.getFilePath())
					// Slice as much off the beginning as when creating correctedPath
					.slice(segmentsToDrop);
				if (!otherParts.length) continue;
				let otherCorrectedPath = join(basePath, ...otherParts);
				if (await IOUtils.exists(otherCorrectedPath)) {
					othersToRelink.set(otherItem, otherCorrectedPath);
				}
			}

			let choice = this.showLinkedFileFoundAutomaticallyDialog(item, correctedPath, othersToRelink.size);
			switch (choice) {
				case 'one':
					await item.relinkAttachmentFile(correctedPath);
					return true;
				case 'all':
					await item.relinkAttachmentFile(correctedPath);
					for (let [otherItem, otherCorrectedPath] of othersToRelink) {
						await otherItem.relinkAttachmentFile(otherCorrectedPath);
					}
					return true;
				case 'manual':
					await this.relinkAttachment(item.id);
					return true;
				case 'cancel':
					return true;
			}
		}
		
		Zotero.debug('No segments left to drop; match not found in LABD');
		return false;
	};
	
	
	this.relinkAttachment = async function (itemID) {
		if (!this.canEdit()) {
			this.displayCannotEditLibraryMessage();
			return;
		}
		
		var item = Zotero.Items.get(itemID);
		if (!item) {
			throw new Error('Item ' + itemID + ' not found in ZoteroPane_Local.relinkAttachment()');
		}

		while (true) {
			let fp = new FilePicker();
			fp.init(window, Zotero.getString('pane.item.attachments.select'), fp.modeOpen);
			
			var file = item.getFilePath();
			if (!file) {
				Zotero.debug("Invalid path", 2);
				break;
			}
			
			var dir = await Zotero.File.getClosestDirectory(file);
			if (dir) {
				try {
					fp.displayDirectory = dir;
				}
				catch (e) {
					// Directory is invalid; ignore and go with the home directory
					fp.displayDirectory = OS.Constants.Path.homeDir;
				}
			}
			
			fp.appendFilters(fp.filterAll);
			
			if ((await fp.show()) == fp.returnOK) {
				let file = Zotero.File.pathToFile(fp.file);
				
				// Disallow hidden files
				// TODO: Display a message
				if (file.leafName.startsWith('.')) {
					continue;
				}
				
				// Disallow Windows shortcuts
				if (file.leafName.endsWith(".lnk")) {
					this.displayCannotAddShortcutMessage(file.path);
					continue;
				}
				
				await item.relinkAttachmentFile(file.path);
				break;
			}
			
			break;
		}
	};
	
	this.normalizeAttachmentTitles = async function () {
		let result = Zotero.Prompt.confirm({
			title: Zotero.getString('normalize-attachment-titles-title'),
			text: Zotero.getString('normalize-attachment-titles-text'),
			button0: Zotero.getString('general-continue'),
			button1: Zotero.Prompt.BUTTON_TITLE_CANCEL,
			button2: Zotero.getString('general.moreInformation'),
		});
		if (result == 1) {
			return;
		}
		if (result == 2) {
			Zotero.launchURL('https://www.zotero.org/support/kb/attachment_title_vs_filename');
			return;
		}
		let attachments = new Set(this.getSelectedItems().flatMap((item) => {
			if (item.isRegularItem()) {
				return Zotero.Items.get(item.getAttachments());
			}
			if (item.isAttachment()) {
				return [item];
			}
			return [];
		}));
		await Zotero.DB.executeTransaction(async () => {
			Zotero.UndoHistory.stageAction('undo-action-normalize-attachment-titles');
			for (let attachment of attachments) {
				if (attachment.getField('title').replace(/\.[^.]+$/, '') !== attachment.attachmentFilename.replace(/\.[^.]+$/, '')) {
					Zotero.debug(`Skipping attachment with modified title: ${attachment.getField('title')}`);
					continue;
				}

				let forceFirstOfType = !!attachment.parentItemID
					&& await attachment.parentItem.getBestAttachment() === attachment;
				attachment.setAutoAttachmentTitle({ forceFirstOfType });
				await attachment.save();
			}
		});
	};
	
	var itemReadTimeout = null;
	this.startItemReadTimeout = function (feedItemID) {
		if (itemReadTimeout) {
			clearTimeout(itemReadTimeout);
			itemReadTimeout = null;
		}
		
		const FEED_READ_TIMEOUT = 1000;
		
		itemReadTimeout = setTimeout(async () => {
			itemReadTimeout = null;
			
			let libraryView = this.libraryView;
			// Check to make sure we're still on the same item
			var items = this.getSelectedItems();
			if (items.length != 1 || items[0].id != feedItemID) {
				return;
			}
			var feedItem = items[0];
			if (!(feedItem instanceof Zotero.FeedItem)) {
				throw new Zotero.Promise.CancellationError('Not a FeedItem');
			}
			if (feedItem.isRead) {
				return;
			}
			
			await feedItem.toggleRead(true);
			if (libraryView?.isConnected) {
				libraryView.itemPane.setReadLabel(true);
			}
		}, FEED_READ_TIMEOUT);
	};
	
	
	function reportErrors() {
		var ww = Components.classes["@mozilla.org/embedcomp/window-watcher;1"]
				   .getService(Components.interfaces.nsIWindowWatcher);
		var data = {
			msg: Zotero.getString('errorReport.followingReportWillBeSubmitted'),
			errorData: Zotero.getErrors(true),
			askForSteps: true
		};
		var io = { wrappedJSObject: { Zotero: Zotero, data:  data } };
		var win = ww.openWindow(null, "chrome://zotero/content/errorReport.xhtml",
					"zotero-error-report", "chrome,centerscreen,modal", io);
	}
	
	this.displayErrorMessage = function (popup) {
		Zotero.debug("ZoteroPane.displayErrorMessage() is deprecated -- use Zotero.crash() instead");
		Zotero.crash(popup);
	}
	
	this.displayStartupError = function (asPaneMessage) {
		if (Zotero) {
			var errMsg = Zotero.startupError;
			var errFunc = Zotero.startupErrorHandler;
		}
		
		var stringBundleService = Services.strings;
		var src = 'chrome://zotero/locale/zotero.properties';
		var stringBundle = stringBundleService.createBundle(src);
		
		var title = stringBundle.GetStringFromName('general.error');
		if (!errMsg) {
			var appName = Zotero && Zotero.appName
				? Zotero.appName
				: stringBundleService
					.createBundle('chrome://branding/locale/brand.properties')
					.GetStringFromName('brandShortName');
			var errMsg = stringBundle.formatStringFromName('startupError', [appName], 1);
		}
		
		if (errFunc) {
			errFunc();
		}
		else {
			// TODO: Add a better error page/window here with reporting
			// instructions
			// window.loadURI('chrome://zotero/content/error.xul');
			//if(asPaneMessage) {
			//	ZoteroPane_Local.setItemsPaneMessage(errMsg, true);
			//} else {
			if (Zotero.test) {
				// During testing, throw an error so the actual error message is logged
				throw new Error(`Startup error: ${errMsg}`);
			}
			Zotero.alert(null, title, errMsg);
			//}
		}
	}
	
	
	/**
	 * Set descending z-index on banner containers so drop-shadow works when multiple are visible
	 */
	this.setBannerZIndexes = function () {
		var containers = document.querySelectorAll('.banner-container');
		var max = containers.length;
		for (let container of containers) {
			container.style.zIndex = max--;
		}
	};
	
	
	/**
	 * Show a retraction banner if there are retracted items that we haven't warned about
	 */
	this.showRetractionBanner = async function (items) {
		var items;
		try {
			items = JSON.parse(Zotero.Prefs.get('retractions.recentItems'));
		}
		catch (e) {
			Zotero.Prefs.clear('retractions.recentItems');
			Zotero.logError(e);
			return;
		}
		if (!items.length) {
			return;
		}
		items = await Zotero.Items.getAsync(items);
		if (!items.length) {
			return;
		}
		
		document.getElementById('retracted-items-container').removeAttribute('collapsed');
		
		var message = document.getElementById('retracted-items-message');
		var link = document.getElementById('retracted-items-link');
		var close = document.getElementById('retracted-items-close');
		
		var suffix = items.length > 1 ? 'multiple' : 'single';
		message.textContent = Zotero.getString('retraction.alert.' + suffix);
		link.textContent = Zotero.getString('retraction.alert.view.' + suffix);
		link.onclick = async function () {
			this.hideRetractionBanner();
			// Select newly detected item if only one
			if (items.length == 1) {
				await this.selectItem(items[0].id);
			}
			// Otherwise select Retracted Items collection
			else {
				let libraryID = this.getSelectedLibraryIDs()[0];
				await this.collectionsView.selectByID("R" + libraryID);
			}
		}.bind(this);
		
		close.onclick = function () {
			this.hideRetractionBanner();
		}.bind(this);
	};
	
	
	this.hideRetractionBanner = function () {
		Zotero.Banners.hide('retracted-items-container');
		Zotero.Prefs.clear('retractions.recentItems');
	};
	
	
	this.promptToHideRetractionForReplacedItem = function (item) {
		var ps = Services.prompt;
		var buttonFlags = ps.BUTTON_POS_0 * ps.BUTTON_TITLE_IS_STRING
			+ ps.BUTTON_POS_1 * ps.BUTTON_TITLE_CANCEL;
		let index = ps.confirmEx(
			null,
			Zotero.getString('retraction.replacedItem.title'),
			Zotero.getString('retraction.replacedItem.text1')
				+ "\n\n"
				+ Zotero.getString('retraction.replacedItem.text2'),
			buttonFlags,
			Zotero.getString('retraction.replacedItem.button'),
			null,
			null,
			null,
			{}
		);
		if (index == 0) {
			Zotero.Retractions.hideRetraction(item);
			this.hideRetractionBanner();
		}
	};

	/**
	 * Shows a Mac Word plugin installation warning (intended to be used with Sequoia and up)
	 * before the installer displays the "scary" OS prompt to access other application data.
	 * @returns {Promise<Object>} Object with either install, dismiss or remindLater set to true.
	 */
	this.showMacWordPluginInstallWarning = function (options = {}) {
		return new Promise((resolve) => {
			const panel = document.getElementById('mac-word-plugin-install-container');
			const message = document.querySelector('#mac-word-plugin-install-banner .message');
			const action = document.getElementById('mac-word-plugin-install-action');
			const remind = document.getElementById('mac-word-plugin-install-remind-later');
			const dontAskAgain = document.getElementById('mac-word-plugin-install-dont-ask-again');

			// On macOS 27 (Golden Gate) and later, the user allows the installation in a
			// folder-selection dialog rather than approving an OS permission prompt
			message.dataset.l10nId = options.folderAccess
				? 'mac-word-plugin-install-folder-message'
				: 'mac-word-plugin-install-message';
			
			// TODO: Replace with ftl string
			dontAskAgain.label = Zotero.getString('general.dontAskAgain');
			
			panel.removeAttribute('collapsed');
			action.onclick = () => {
				this.hideMacWordPluginInstallWarning();
				resolve({ install: true });
			};
			remind.onclick = () => {
				this.hideMacWordPluginInstallWarning();
				resolve({ remindLater: true });
			};
			dontAskAgain.onclick = () => {
				this.hideMacWordPluginInstallWarning();
				resolve({ dontAskAgain: true });
			};
		});
	};
	
	this.hideMacWordPluginInstallWarning = function () {
		document.querySelector('#mac-word-plugin-install-container').setAttribute('collapsed', true);
	};

	this.showArchitectureWarning = async function () {
		const remindInterval = 60 * 60 * 24 * 30;
		const lastDisplayed = Zotero.Prefs.get('architecture.warning.lastDisplayed') ?? 0;
		
		if (lastDisplayed > Math.round(Date.now() / 1000) - remindInterval) {
			return;
		}
		
		const isWow64 = (await Services.sysinfo.processInfo).isWow64;
		const isX64OnArm = Zotero.isWin64EmulatedOnArm() || Zotero.isLinux64EmulatedOnArm();
		
		if ((Zotero.isWin && isWow64) || isX64OnArm) {
			let panel = document.getElementById('architecture-warning-container');
			let action = document.getElementById('architecture-warning-action');
			let close = document.getElementById('architecture-warning-close');
			let remind = document.getElementById('architecture-warning-remind');
			let message = document.getElementById('architecture-warning-message');

			if (isWow64) {
				message.dataset.l10nId = 'architecture-win32-warning-message';
				action.dataset.l10nId = 'architecture-warning-action';
			}
			else if (isX64OnArm) {
				message.dataset.l10nId = 'architecture-x64-on-arm64-message';
				action.dataset.l10nId = 'architecture-x64-on-arm64-action';
			}
			
			panel.removeAttribute('collapsed');
			action.onclick = function () {
				let url = Zotero.isBetaBuild
					? 'https://www.zotero.org/support/beta_builds'
					: 'https://www.zotero.org/download/';
				Zotero.launchURL(url);
			};
			close.onclick = function () {
				this.hideArchitectureWarning();
			}.bind(this);
			remind.onclick = function () {
				Zotero.Prefs.set(`architecture.warning.lastDisplayed`, Math.round(Date.now() / 1000));
				this.hideArchitectureWarning();
			}.bind(this);
		}
	};

	this.hideArchitectureWarning = function () {
		Zotero.Banners.hide('architecture-warning-container');
	};
	
	
	/**
	 * Show or hide the storage quota banner for the libraries that are over their
	 * Zotero Storage quota
	 */
	this.updateStorageQuotaBanner = function () {
		let container = document.getElementById('storage-quota-container');
		let libraryIDs = Zotero.Banners.getStorageQuotaBannerLibraryIDs();
		if (!libraryIDs.length) {
			container.setAttribute('collapsed', true);
			return;
		}
		
		// Groups owned by the current user count against the user's storage
		let userID = Zotero.Users.getCurrentUserID();
		let ownStorage = false;
		let otherGroups = [];
		for (let libraryID of libraryIDs) {
			let library = Zotero.Libraries.get(libraryID);
			if (library.libraryType == 'group' && library.owner != userID) {
				otherGroups.push(library);
			}
			else {
				ownStorage = true;
			}
		}
		
		document.getElementById('storage-quota-personal-message').hidden = !ownStorage;
		let manageLink = document.getElementById('storage-quota-manage');
		manageLink.hidden = !ownStorage;
		manageLink.onclick = () => Zotero.Sync.Storage.Mode.ZFS.openStorageSettings();
		
		let groupMessage = document.getElementById('storage-quota-group-message');
		groupMessage.hidden = !otherGroups.length;
		if (otherGroups.length) {
			document.l10n.setAttributes(groupMessage, 'storage-quota-banner-group-message', {
				count: otherGroups.length,
				ownerCount: new Set(otherGroups.map(group => group.owner)).size,
				group: otherGroups[0].name
			});
		}
		
		document.getElementById('storage-quota-close').onclick = () => {
			Zotero.Banners.deferStorageQuotaBanner();
		};
		
		container.removeAttribute('collapsed');
	};

	
	this.showPostUpgradeBanner = function () {
		// Don't show for non-release builds or if disabled
		if (Zotero.isBetaBuild || Zotero.isDevBuild || Zotero.isSourceBuild
				|| !Zotero.Prefs.get('showPostUpgradeBanner')
				|| Zotero.Banners.isPostUpgradeBannerDeferred()) {
			return;
		}
		// Don't show if we've already shown a banner for this or a higher major version
		let versionShown = Zotero.Prefs.get('postUpgradeBannerVersionShown') || 0;
		let majorVersion = parseInt(Zotero.version.split('.')[0]);
		if (versionShown >= majorVersion) {
			return;
		}
		
		// Set message and link to current version
		let div = document.getElementById('post-upgrade-message');
		document.l10n.setArgs(div, { version: majorVersion });
		let link = document.getElementById('post-upgrade-new-features-link');
		link.href = ZOTERO_CONFIG.NEW_FEATURES_URL.replace('{version}', majorVersion);
		document.getElementById('post-upgrade-container').removeAttribute('collapsed');

		// Workaround for a Fluent issue (possibly triggered by plugin localizations) where
		// $version isn't substituted, leaving "{$version}" visible in the banner. The same issue
		// can cause other problems, and it would be good to figure out what's triggering it, but
		// this one is visible enough that it's worth fixing manually.
		document.l10n.translateElements([div]).then(() => {
			let span = document.getElementById('post-upgrade-appver');
			if (span.textContent.includes('$version')) {
				span.textContent = span.textContent
					.replace(/\{\s*\$version\s*\}/g, majorVersion);
			}
		});
	};
	
	
	this.hidePostUpgradeBanner = function (remindMeLater = false) {
		if (remindMeLater) {
			Zotero.Banners.deferPostUpgradeBanner();
		}
		else {
			Zotero.Banners.hide('post-upgrade-container');
			let majorVersion = parseInt(Zotero.version.split('.')[0]);
			Zotero.Prefs.set('postUpgradeBannerVersionShown', majorVersion);
		}
	};

	this.showFileRenamingBanner = function () {
		if (Zotero.Prefs.get('autoRenameFiles.bannerShown')) {
			return;
		}
		if (Zotero.Prefs.prefHasUserValue('autoRenameFiles.bannerDisplayTime')) {
			const week = 7 * 24 * 60 * 60 * 1000;
			if (Date.now() > parseInt(Zotero.Prefs.get('autoRenameFiles.bannerDisplayTime')) + week) {
				Zotero.Prefs.clear('autoRenameFiles.bannerDisplayTime');
				Zotero.Prefs.set('autoRenameFiles.bannerShown', true);
				return;
			}
		}
		else {
			Zotero.Prefs.set('autoRenameFiles.bannerDisplayTime', Date.now().toString());
		}
		
		document.getElementById('file-renaming-documentation-link').onclick = () => {
			Zotero.launchURL("https://www.zotero.org/support/file_renaming");
			// Do this in the next loop to avoid a visual glitch in Fx140.3 where the background
			// color of the banner remains in part of the item pane header until switching to a
			// different tab and back
			setTimeout(() => {
				this.hideFileRenamingBanner();
			});
		};
		
		this.document.getElementById('file-renaming-banner-close').onclick = () => {
			this.hideFileRenamingBanner();
		};

		this.document.getElementById('file-renaming-banner-container').removeAttribute('collapsed');
	};

	this.hideFileRenamingBanner = function () {
		Zotero.Banners.hide('file-renaming-banner-container');
		Zotero.Prefs.clear('autoRenameFiles.bannerDisplayTime');
		Zotero.Prefs.set('autoRenameFiles.bannerShown', true);
	};

	
	/**
	 * Sets the layout to either a three-vertical-pane layout and a layout where itemsPane is above itemPane
	 */
	this.updateLayout = function () {
		let stacked = Zotero.Prefs.get("layout") === "stacked";
		for (let view of this.libraryViews) {
			view.applyLayout(stacked);
		}
		document.documentElement.classList.toggle("stacked", stacked);

		this.updateLayoutConstraints();
		ZoteroContextPane.update();
		Zotero_Tabs.updateSidebarLayout();
	};
	
	
	/**
	 * @return {Object|null} - The window's session state, or null if it's still restoring
	 *     its saved one
	 */
	this.getState = function () {
		if (getUnrestoredSessionState()) {
			return null;
		}
		return {
			type: 'pane',
			geometry: {
				screenX: window.screenX,
				screenY: window.screenY,
				width: window.outerWidth,
				height: window.outerHeight,
				sizemode: document.documentElement.getAttribute('sizemode')
			},
			tabs: Zotero_Tabs.getState(),
			settings: this.getWindowSettings()
		};
	};
	
	/**
	 * Get a setting that this window keeps for itself, such as an item pane or quick search
	 * setting
	 *
	 * A window's settings are saved with its state and copied to windows opened from it, so
	 * changing one in a window doesn't affect other windows. A setting the window hasn't
	 * changed or been opened with comes from the pref of the same name, which holds the value
	 * set most recently in any window, and a change to the pref from outside of a main window
	 * applies to all windows.
	 *
	 * @param {String} name - Pref name
	 * @return {*}
	 */
	this.getWindowSetting = function (name) {
		observeWindowSettingPref(name);
		if (!(name in _windowSettings.prefs)) {
			_windowSettings.prefs[name] = Zotero.Prefs.get(name);
		}
		let value = _windowSettings.prefs[name];
		return value === null ? undefined : structuredClone(value);
	};
	
	/**
	 * Set a setting for this window, and save it to the pref of the same name for windows that
	 * open without one
	 *
	 * @param {String} name - Pref name
	 * @param {*} value - undefined to clear
	 */
	this.setWindowSetting = function (name, value) {
		observeWindowSettingPref(name);
		// A cleared setting is stored as null, since undefined doesn't survive the JSON of a
		// saved window state
		_windowSettings.prefs[name] = value === undefined ? null : structuredClone(value);
		// Pref observers run synchronously within the write, so other windows see the flag and
		// keep their own values
		Zotero.Prefs.settingForWindow = true;
		try {
			if (value === undefined) {
				Zotero.Prefs.clear(name);
			}
			else {
				Zotero.Prefs.set(name, value);
			}
		}
		finally {
			Zotero.Prefs.settingForWindow = false;
		}
		dispatchWindowSettingChange(name);
	};
	
	/**
	 * Get the column settings this window keeps for an item tree, if it has any
	 *
	 * @param {String} id - The tree's prefsId
	 * @return {Object|null}
	 */
	this.getItemTreeColumnPrefs = function (id) {
		let prefs = _windowSettings.itemTreeColumns[id];
		return prefs ? structuredClone(prefs) : null;
	};
	
	/**
	 * @param {String} id - The tree's prefsId
	 * @param {Object} prefs
	 */
	this.setItemTreeColumnPrefs = function (id, prefs) {
		_windowSettings.itemTreeColumns[id] = structuredClone(prefs);
	};
	
	/**
	 * @return {Object} - The settings this window keeps, for its state
	 */
	this.getWindowSettings = function () {
		return structuredClone(_windowSettings);
	};
	
	function normalizeWindowSettings(settings) {
		return {
			prefs: structuredClone(settings?.prefs || {}),
			itemTreeColumns: structuredClone(settings?.itemTreeColumns || {})
		};
	}
	
	function observeWindowSettingPref(name) {
		if (_windowSettingObservers.has(name)) {
			return;
		}
		_windowSettingObservers.set(name, Zotero.Prefs.registerObserver(name, () => {
			// A change made outside of a main window (e.g., in about:config or the settings)
			// applies to all windows, but a change made in a window, which also writes the pref
			// for windows opened later, applies only to that window, so skip it here
			if (Zotero.Prefs.settingForWindow) {
				return;
			}
			_windowSettings.prefs[name] = Zotero.Prefs.get(name) ?? null;
			dispatchWindowSettingChange(name);
		}));
	}
	
	function dispatchWindowSettingChange(name) {
		window.dispatchEvent(
			new CustomEvent('zotero-window-setting-change', { detail: { name } })
		);
	}
	
	/**
	 * Unserializes zotero-persist elements from preferences
	 *
	 * @param {LibraryView} [view] - Restore only the elements of this library view
	 */
	this.unserializePersist = function (view) {
		_unserialized = true;
		var serializedValues = Zotero.Prefs.get("pane.persist") || "{}";
		serializedValues = JSON.parse(serializedValues);
		
		for (var id in serializedValues) {
			var el = view ? view.getElement(id) : document.getElementById(id);
			if (!el) {
				Zotero.debug(`Trying to restore persist data for #${id} but elem not found`, 5);
				continue;
			}
			
			let allowedAttributes = (el.getAttribute('zotero-persist') || '').split(/[\s,]+/);
			
			var elValues = serializedValues[id];
			for (var attr in elValues) {
				// For some reason, the persisted state of the splitter is empty. This will cause
				// the splitter to behave unexpectedly. We set it to 'collapsed' here.
				if (["zotero-context-splitter-stacked", "zotero-context-splitter"].includes(el.id)
						&& attr === 'state' && elValues[attr] === '') {
					elValues[attr] = 'collapsed';
				}
				// Ignore attributes that are no longer persisted for the element
				if (!allowedAttributes.includes(attr)) {
					Zotero.debug(`Not restoring '${attr}' for #${id}`);
					continue;
				}
				if (["width", "height"].includes(attr)) {
					el.style[attr] = `${elValues[attr]}px`;
				}
				el.setAttribute(attr, elValues[attr]);
			}
		}
		
		if (!view && this.itemsView) {
			// may not yet be initialized
			try {
				this.itemsView.sort();
			}
			catch (e) {}
		}
	};

	/**
	 * Serializes zotero-persist attributes to preferences
	 *
	 * Library views share one set of values, keyed by base id, so only one view's elements
	 * are serialized.
	 *
	 * @param {LibraryView} [view] - The library view to serialize; defaults to the active view
	 */
	this.serializePersist = function (view = this.libraryView) {
		if (!_unserialized) return;
		try {
			var serializedValues = JSON.parse(Zotero.Prefs.get('pane.persist'));
		}
		catch (e) {
			serializedValues = {};
		}
		var persistedElements = new Set();
		var visitedElements = new Set();
		for (let el of document.querySelectorAll("[zotero-persist]")) {
			if (!el.getAttribute) continue;
			var id = el.getAttribute("id");
			if (!id) continue;
			let elView = el.closest('library-view');
			if (elView) {
				if (elView !== view) continue;
				id = elView.getBaseID(id);
			}
			visitedElements.add(id);
			var elValues = {};
			for (let attr of el.getAttribute("zotero-persist").split(/[\s,]+/)) {
				if (el.hasAttribute(attr)) {
					elValues[attr] = el.getAttribute(attr);
					persistedElements.add(id);
				}
			}
			serializedValues[id] = elValues;
		}
		// Remove elements that no longer persist anything, keeping the library view's when
		// there's no library view to read them from
		for (let i in serializedValues) {
			if (!persistedElements.has(i) && (view || visitedElements.has(i))) {
				delete serializedValues[i];
			}
		}
		Zotero.Prefs.set("pane.persist", JSON.stringify(serializedValues));
	}
	
	
	this.updateWindow = function () {
		// Must match value in overlay.css
		var breakpoint = 1000;
		var className = `width-${breakpoint}`;
		for (let view of this.libraryViews) {
			view.classList.toggle(className, window.innerWidth >= breakpoint);
		}
	};
	
	
	/**
	 * Update the window min-width/height, collections search width, tag selector, and sidenav
	 * when the window or elements within it are resized.
	 */
	this.updateLayoutConstraints = function () {
		var paneStack = document.getElementById("zotero-pane-stack");
		if (paneStack.hidden) return;
		// A window without a library view needs room for the tabs deck and the context pane
		if (!this.libraryView) {
			let isContextPaneShown = Zotero.Prefs.get('layout') !== 'stacked'
				&& !document.getElementById('zotero-context-pane').hasAttribute('collapsed');
			// Keep in sync with abstracts/variables.scss > $min-width-context-pane + $width-sidenav
			let contextPaneMinWidth = isContextPaneShown ? 320 + 37 : 0;
			document.documentElement.style.setProperty('--width-of-fixed-components', '0px');
			document.documentElement.style.setProperty('--height-of-fixed-components', '0px');
			document.documentElement.style.setProperty('--width-of-context-pane', `${contextPaneMinWidth}px`);
			return;
		}
		document.documentElement.style.removeProperty('--width-of-context-pane');

		var titlebar = document.getElementById('zotero-title-bar');
		var trees = this.libraryView.getElement('zotero-trees');
		var itemsPaneContainer = this.libraryView.getElement('zotero-items-pane-container');
		var collectionsPane = this.libraryView.getElement("zotero-collections-pane");
		var tagSelector = this.libraryView.getElement("zotero-tag-selector");
		let layoutModeMenus = [
			document.getElementById("view-menuitem-standard"),
			document.getElementById("view-menuitem-stacked"),
		];

		let isStackedMode = Zotero.Prefs.get('layout') === 'stacked';
		let isTempStackedMode = Zotero.Prefs.get('tempStackedMode');
		let isItemPaneCollapsed = ZoteroPane.itemPane.collapsed && ZoteroContextPane.collapsed;

		// Keep in sycn with abstracts/variables.scss > $min-width-collections-pane
		const collectionsPaneMinWidth = collectionsPane.hasAttribute("collapsed") ? 0 : 200;
		// Keep in sycn with abstracts/variables.scss > $min-width-item-pane
		const itemPaneMinWidth = (isStackedMode || isItemPaneCollapsed) ? 0 : 320;
		const libraryItemPaneMinWidth = (isStackedMode || ZoteroPane.itemPane.collapsed) ? 0 : 320;
		// Keep in sycn with abstracts/variables.scss > $width-sidenav
		const sideNavMinWidth = isStackedMode ? 0 : 37;
		// Keep in sycn with abstracts/variables.scss > $min-width-items-pane
		const itemsPaneMinWidth = 370;

		let fixedComponentWidth = collectionsPaneMinWidth + itemPaneMinWidth + sideNavMinWidth;

		// Calculate the heights of the components that aren't able to shrink automatically
		// when the window is resized
		let fixedComponentHeight = titlebar.scrollHeight + trees.scrollHeight - itemsPaneContainer.scrollHeight;
		document.documentElement.style.setProperty('--width-of-fixed-components', `${fixedComponentWidth}px`);
		document.documentElement.style.setProperty('--height-of-fixed-components', `${fixedComponentHeight}px`);

		let layoutChanged = false;
		// The layout is shared by all windows, so only switch it by window size when there's
		// a single window
		let canAutoStack = Zotero.getZoteroPanes().length <= 1;
		// Collections pane + items pane + items pane + sidenav + 3px for draggability
		const windowAutoStackMinWidth = 930;
		if (window.innerWidth < windowAutoStackMinWidth) {
			// Disable layout mode menus because the standard mode is not available
			layoutModeMenus.forEach(menu => menu.toggleAttribute("disabled", "true"));
			// If the window is too small in standard mode, enter stack mode temporarily
			if (canAutoStack && !isStackedMode && !isTempStackedMode) {
				Zotero.Prefs.set('tempStackedMode', true);
				Zotero.Prefs.set('layout', 'stacked');
				layoutChanged = true;
			}
		}
		else {
			layoutModeMenus.forEach(menu => menu.removeAttribute("disabled"));
			if (canAutoStack && isTempStackedMode) {
				Zotero.Prefs.clear('tempStackedMode');
				Zotero.Prefs.set('layout', 'standard');
				layoutChanged = true;
			}
		}

		if (layoutChanged) {
			// Compute the layout constraints again after the layout change to avoid weirdness
			setTimeout(() => {
				this.updateLayoutConstraints();
			}, 0);
		}

		// This is important to avoid other panes be pushed out of the window
		collectionsPane.style.setProperty(
			"--max-width-collections-pane",
			`${window.innerWidth - libraryItemPaneMinWidth - sideNavMinWidth - itemsPaneMinWidth}px`);

		var collectionsPaneWidth = collectionsPane.getBoundingClientRect().width;
		tagSelector.style.maxWidth = collectionsPaneWidth + 'px';

		this.handleTagSelectorResize();

		this.itemPane.handleResize();
	};
	
	
	this.toggleItemPane = function () {
		this.itemPane.collapsed = !this.itemPane.collapsed;
		this.updateLayoutConstraints();
	};
	
	
	// Set the label of the dynamic tooltip. Can be used when we cannot set .tooltiptext
	// property, e.g. if we don't want the tooltip to be announced by screenreaders.
	this.setDynamicTooltip = function (event) {
		let tooltip = event.target;
		let triggerNode = tooltip.triggerNode;
		if (!triggerNode || !triggerNode.getAttribute("dynamic-tooltiptext")) {
			event.preventDefault();
			return;
		}
		tooltip.setAttribute("label", triggerNode.getAttribute("dynamic-tooltiptext"));
	};

	/**
	 * Opens the about dialog
	 */
	this.openAboutDialog = function () {
		let flags = 'chrome,centerscreen';
		if (Zotero.isMac) {
			flags += ',dialog=yes';
		}
		window.openDialog('chrome://zotero/content/about.xhtml', 'about', flags);
	}
	
	/**
	 * Adds or removes a function to be called when Zotero is reloaded by switching into or out of
	 * the connector
	 */
	this.addReloadListener = function (/** @param {Function} **/func) {
		if(_reloadFunctions.indexOf(func) === -1) _reloadFunctions.push(func);
	}
	
	/**
	 * Adds or removes a function to be called just before Zotero is reloaded by switching into or
	 * out of the connector
	 */
	this.addBeforeReloadListener = function (/** @param {Function} **/func) {
		if(_beforeReloadFunctions.indexOf(func) === -1) _beforeReloadFunctions.push(func);
	}
	
	/**
	 * Implements nsIObserver for Zotero reload
	 */
	var _reloadObserver = {

		/**
		 * Called when Zotero is reloaded (i.e., if it is switched into or out of connector mode)
		 */
		observe: function (aSubject, aTopic, aData) {
			if (aTopic == "zotero-reloaded") {
				Zotero.debug("Reloading Zotero pane");
				for (let func of _reloadFunctions) func(aData);
			}
			else if (aTopic == "zotero-before-reload") {
				Zotero.debug("Zotero pane caught before-reload event");
				for (let func of _beforeReloadFunctions) func(aData);
			}
		}
	};

	this.buildFieldTransformMenu = function ({ target, onTransform }) {
		let doc = target.ownerDocument;
		let values = target.values;
		let valuesTitleCased = values.map(v => Zotero.Utilities.capitalizeTitle(v, true));
		let valuesSentenceCased = values.map(v => Zotero.Utilities.sentenceCase(v));

		let menupopup = doc.createXULElement('menupopup');

		let titleCase = doc.createXULElement('menuitem');
		titleCase.setAttribute('label', Zotero.getString('zotero.item.textTransform.titlecase'));
		titleCase.addEventListener('command', () => {
			onTransform(valuesTitleCased);
		});
		titleCase.disabled = values.every((v, i) => valuesTitleCased[i] === v);
		menupopup.append(titleCase);

		let sentenceCase = doc.createXULElement('menuitem');
		sentenceCase.setAttribute('label', Zotero.getString('zotero.item.textTransform.sentencecase'));
		sentenceCase.addEventListener('command', () => {
			onTransform(valuesSentenceCased);
		});
		sentenceCase.disabled = values.every((v, i) => valuesSentenceCased[i] === v);
		menupopup.append(sentenceCase);

		Zotero.Utilities.Internal.updateEditContextMenu(menupopup, target);
	
		return menupopup;
	};
};

/**
 * Keep track of which ZoteroPane was local (since ZoteroPane object might get swapped out for a
 * tab's ZoteroPane)
 */
var ZoteroPane_Local = ZoteroPane;
