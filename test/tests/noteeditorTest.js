"use strict";

describe("Note Editor", function () {
	var win, zp;
	
	before(function* () {
		win = yield loadZoteroPane();
		zp = win.ZoteroPane;
	});
	
	after(function () {
		win.close();
	});
	
	var waitForNoteEditor = async function (item) {
		var noteEditor = win.document.getElementById('zotero-note-editor');
		while (noteEditor.item != item) {
			Zotero.debug("Waiting for note editor");
			await Zotero.Promise.delay(50);
			noteEditor = win.document.getElementById('zotero-note-editor');
		}
		return new Zotero.Promise((resolve, reject) => {
			noteEditor.onInit(() => resolve(noteEditor));
		});
	};

	async function openEditor(options = {}) {
		let item = new Zotero.Item('note');
		item.setNote('<p>Test note</p>');
		await item.saveTx();

		let { instance: editorInstance } = await Zotero.Notes.open(item.id, null, options);
		await editorInstance._initPromise;
		return editorInstance;
	}

	async function focusEditor(editorInstance, chromeWindow) {
		let iframeWindow = editorInstance._iframeWindow;
		editorInstance.focus();
		await waitForCallback(
			() => chromeWindow.document.commandDispatcher.focusedWindow == iframeWindow
				&& iframeWindow.document.activeElement?.isContentEditable,
			50, 10
		);
	}

	function isCommandEnabled(chromeWindow, command) {
		chromeWindow.goUpdateCommand(command);
		return chromeWindow.document.getElementById(command).getAttribute('disabled') != 'true';
	}

	function insertTextWithNativeUndo(input, text) {
		input.focus();
		let textInputProcessor = Components.classes['@mozilla.org/text-input-processor;1']
			.createInstance(Components.interfaces.nsITextInputProcessor);
		assert.isTrue(textInputProcessor.beginInputTransactionForTests(win));
		assert.isTrue(textInputProcessor.commitCompositionWith(text));
	}

	describe("Edit menu", function () {
		afterEach(function () {
			closeItemTabs(win);
		});

		it("should dispatch history commands to a focused note editor", async function () {
			let editorInstance = await openEditor();
			let iframeWindow = editorInstance._iframeWindow;
			let editorWindow = iframeWindow.wrappedJSObject;

			await focusEditor(editorInstance, win);
			assert.isFalse(isCommandEnabled(win, 'cmd_undo'));

			editorInstance._postMessage({ action: 'insertHTML', pos: null, html: '<p>redo me</p>' });
			await waitForCallback(() => editorWindow.canUndo(), 50, 10);
			assert.isTrue(isCommandEnabled(win, 'cmd_undo'));

			win.goDoCommand('cmd_undo');
			await waitForCallback(() => editorWindow.canRedo(), 50, 10);
			assert.isFalse(editorWindow.canUndo());
			assert.isTrue(isCommandEnabled(win, 'cmd_redo'));

			win.goDoCommand('cmd_redo');
			await waitForCallback(() => editorWindow.canUndo(), 50, 10);
			assert.isFalse(editorWindow.canRedo());

			let noteBeforeCrash = editorWindow.getDataSync(false).html;
			editorInstance._postMessage({ action: 'crash' });
			await waitForCallback(() => !editorWindow.canUndo(), 50, 10);
			assert.isFalse(isCommandEnabled(win, 'cmd_undo'));
			assert.isFalse(editorWindow.doUndo());
			assert.equal(editorWindow.getDataSync(false).html, noteBeforeCrash);
		});

		it("should open a note in a new main window whose only tab is the note", async function () {
			let editorInstance = await openEditor({ openInWindow: true });
			let noteWin = editorInstance._window;
			try {
				assert.notEqual(noteWin, win);
				assert.include(Zotero.getMainWindows(), noteWin);
				assert.equal(noteWin.Zotero_Tabs.numTabs, 1);
				assert.equal(noteWin.Zotero_Tabs.selectedID, editorInstance.tabID);
				
				// Opening it in a new window again goes to that tab
				let windowCount = Zotero.getMainWindows().length;
				let { instance: reopened } = await Zotero.Notes.open(editorInstance.itemID, null, { openInWindow: true });
				assert.equal(reopened, editorInstance);
				assert.lengthOf(Zotero.getMainWindows(), windowCount);
			}
			finally {
				noteWin.close();
			}
		});
		
		it("should dispatch history commands in a separate note window", async function () {
			let editorInstance = await openEditor({ openInWindow: true });
			let iframeWindow = editorInstance._iframeWindow;
			let noteWin = iframeWindow.browsingContext.topChromeWindow;
			let editorWindow = iframeWindow.wrappedJSObject;

			try {
				await focusEditor(editorInstance, noteWin);
				editorInstance._postMessage({ action: 'insertHTML', pos: null, html: '<p>redo me</p>' });
				await waitForCallback(() => editorWindow.canUndo(), 50, 10);
				assert.isTrue(isCommandEnabled(noteWin, 'cmd_undo'));

				noteWin.goDoCommand('cmd_undo');
				await waitForCallback(() => editorWindow.canRedo(), 50, 10);
				assert.isTrue(isCommandEnabled(noteWin, 'cmd_redo'));

				noteWin.goDoCommand('cmd_redo');
				await waitForCallback(() => editorWindow.canUndo(), 50, 10);
				assert.isFalse(editorWindow.canRedo());
			}
			finally {
				noteWin.close();
			}
		});

		it("should preserve native history in a focused Find input", async function () {
			let editorInstance = await openEditor();
			let iframeWindow = editorInstance._iframeWindow;
			let editorWindow = iframeWindow.wrappedJSObject;

			editorInstance._postMessage({ action: 'insertHTML', pos: null, html: '<p>note edit</p>' });
			await waitForCallback(() => editorWindow.canUndo(), 50, 10);
			let noteBeforeUndo = editorWindow.getDataSync(false).html;

			editorInstance._postMessage({ action: 'openFindBar' });
			let input = await waitForCallback(
				() => iframeWindow.document.querySelector('.findbar > input[type="text"]'),
				50, 20
			);
			input.focus();
			await waitForCallback(
				() => win.document.commandDispatcher.focusedWindow == iframeWindow
					&& iframeWindow.document.activeElement == input,
				50, 10
			);

			assert.isFalse(isCommandEnabled(win, 'cmd_undo'));
			insertTextWithNativeUndo(input, 'typed');
			assert.equal(input.value, 'typed');
			assert.isTrue(isCommandEnabled(win, 'cmd_undo'));

			win.goDoCommand('cmd_undo');
			await waitForCallback(() => input.value == '', 50, 10);
			assert.isTrue(isCommandEnabled(win, 'cmd_redo'));

			win.goDoCommand('cmd_redo');
			await waitForCallback(() => input.value == 'typed', 50, 10);
			assert.isTrue(editorWindow.canUndo());
			assert.equal(editorWindow.getDataSync(false).html, noteBeforeUndo);
		});

		it("should replace its controller during reinitialization", async function () {
			let editorInstance = await openEditor();
			let controllers = editorInstance._iframeWindow.controllers;
			let controllerCount = controllers.getControllerCount();
			let oldControllerID = controllers.getControllerId(
				editorInstance._undoRedoController
			);

			await editorInstance.reinit();
			await editorInstance._initPromise;

			assert.equal(controllers.getControllerCount(), controllerCount);
			let controllerIDs = [];
			for (let i = 0; i < controllerCount; i++) {
				controllerIDs.push(controllers.getControllerId(controllers.getControllerAt(i)));
			}
			assert.notInclude(controllerIDs, oldControllerID);
			assert.equal(
				controllers.getControllerId(controllers.getControllerAt(0)),
				controllers.getControllerId(editorInstance._undoRedoController)
			);
		});
	});

	describe("More menu", function () {
		afterEach(function () {
			closeItemTabs(win);
		});

		it("should open a note from the item pane in a new tab without tab actions", async function () {
			let item = await createDataObject('item', { itemType: 'note', note: '<p>Test note</p>' });
			await zp.selectItem(item.id);
			let noteEditor = await waitForNoteEditor(item);
			let paneDoc = noteEditor._editorInstance._iframeWindow.document;
			let button = await waitForCallback(
				() => paneDoc.querySelector('.more-dropdown button'), 50, 20
			);
			button.click();
			let options = await waitForCallback(
				() => paneDoc.querySelectorAll('.more-dropdown .option').length
					&& [...paneDoc.querySelectorAll('.more-dropdown .option')],
				50, 20
			);
			assert.deepEqual(
				options.map(x => x.textContent),
				[
					Zotero.ftl.formatValueSync('general-open-in-new-tab'),
					Zotero.ftl.formatValueSync('general-open-in-new-window')
				]
			);
			
			options[0].click();
			let editorInstance = await waitForCallback(
				() => Zotero.Notes.getByTabID(win.Zotero_Tabs.selectedID), 50, 40
			);
			assert.equal(editorInstance.itemID, item.id);
			await editorInstance._initPromise;
			let tabDoc = editorInstance._iframeWindow.document;
			await waitForCallback(() => tabDoc.querySelector('.toolbar .end'), 50, 20);
			// Show in Library and the open options are on the tab itself, leaving no options
			assert.isNull(tabDoc.querySelector('.more-dropdown'));
		});
	});

	describe("Saving", function () {
		it("should retry a save that times out waiting for the database", async function () {
			let editorInstance = await openEditor();
			let crash = sinon.stub(Zotero, 'crash');
			let executeTransaction = sinon.stub(Zotero.DB, 'executeTransaction');
			executeTransaction.onFirstCall().rejects(new Zotero.DBConnection.TimeoutError());
			executeTransaction.callThrough();
			try {
				await editorInstance._save({ state: {}, html: '<p>Retried note</p>' });
			}
			finally {
				executeTransaction.restore();
				crash.restore();
			}
			assert.isTrue(crash.notCalled);
			assert.equal(editorInstance._item.getNote(), '<p>Retried note</p>');
		});

		it("shouldn't let a retried save overwrite newer note content", async function () {
			let editorInstance = await openEditor();
			let crash = sinon.stub(Zotero, 'crash');
			let executeTransaction = sinon.stub(Zotero.DB, 'executeTransaction');
			executeTransaction.onFirstCall().rejects(new Zotero.DBConnection.TimeoutError());
			executeTransaction.callThrough();
			try {
				let timedOut = editorInstance._save({ state: {}, html: '<p>Older note</p>' });
				await editorInstance._save({ state: {}, html: '<p>Newer note</p>' });
				await timedOut;
			}
			finally {
				executeTransaction.restore();
				crash.restore();
			}
			assert.equal(editorInstance._item.getNote(), '<p>Newer note</p>');
		});

		it("shouldn't let a save with nothing to save supersede a pending retry", async function () {
			let editorInstance = await openEditor();
			let crash = sinon.stub(Zotero, 'crash');
			let executeTransaction = sinon.stub(Zotero.DB, 'executeTransaction');
			executeTransaction.onFirstCall().rejects(new Zotero.DBConnection.TimeoutError());
			executeTransaction.callThrough();
			try {
				let timedOut = editorInstance._save({ state: {}, html: '<p>Pending note</p>' });
				// What saveSync() passes through when the editor has no unsaved changes
				await editorInstance._save(null);
				await timedOut;
			}
			finally {
				executeTransaction.restore();
				crash.restore();
			}
			assert.equal(editorInstance._item.getNote(), '<p>Pending note</p>');
		});
	});

	describe("Untrusted content", function () {
		const PAYLOAD = '<b id="zc-inj">INJ</b><img src="data:," onerror="window.zcInjected = true">';

		afterEach(function () {
			closeItemTabs(win);
		});

		async function openNote(html) {
			let item = new Zotero.Item('note');
			item.setNote(html);
			await item.saveTx();
			let editorInstance = await Zotero.Notes.open(item.id);
			await editorInstance._initPromise;
			return editorInstance;
		}

		function citationHTML(citationItems, text) {
			let citation = { citationItems, properties: {} };
			return `<span class="citation" data-citation="${encodeURIComponent(JSON.stringify(citation))}">`
				+ Zotero.Utilities.htmlSpecialChars(text) + '</span>';
		}

		async function assertNotInjected(editorInstance) {
			let doc = editorInstance._iframeWindow.document;
			await waitForCallback(() => doc.querySelector('.ProseMirror .citation'), 50, 20);
			// Give a failed image load time to call its error handler
			await Zotero.Promise.delay(200);
			assert.isNull(doc.getElementById('zc-inj'));
			assert.isUndefined(editorInstance._iframeWindow.wrappedJSObject.zcInjected);
			assert.include(doc.querySelector('.ProseMirror .citation').textContent, 'INJ');
		}

		it("should render citation item data from the library as text", async function () {
			let item = await createDataObject('item', { title: '<i>Foo</i> ' + PAYLOAD });
			let uri = Zotero.URI.getItemURI(item);
			let editorInstance = await openNote(
				'<div data-schema-version="9"><p>'
				+ citationHTML([{ uris: [uri] }], '(Citation)')
				+ '</p></div>'
			);
			await assertNotInjected(editorInstance);
			let doc = editorInstance._iframeWindow.document;
			assert.equal(doc.querySelector('.ProseMirror .citation i').textContent, 'Foo');
		});

		it("should render citation item data stored in the note as text", async function () {
			let uris = ['http://zotero.org/users/local/abcdefgh/items/ABCD2345'];
			let citationItems = [{ uris, itemData: { type: 'book', title: PAYLOAD } }];
			let editorInstance = await openNote(
				'<div data-schema-version="9" data-citation-items="'
				+ encodeURIComponent(JSON.stringify(citationItems)) + '"><p>'
				+ citationHTML([{ uris }], '(Citation)')
				+ '</p></div>'
			);
			await assertNotInjected(editorInstance);
		});

		it("should insert HTML without running its event handlers", async function () {
			let editorInstance = await openNote('<p>Test</p>');
			editorInstance._postMessage({ action: 'insertHTML', pos: null, html: '<p>' + PAYLOAD + '</p>' });
			let doc = editorInstance._iframeWindow.document;
			await waitForCallback(() => doc.querySelector('.ProseMirror').textContent.includes('INJ'), 50, 20);
			await Zotero.Promise.delay(200);
			assert.isUndefined(editorInstance._iframeWindow.wrappedJSObject.zcInjected);
		});
		
		function sendMessage(editorInstance, message) {
			return editorInstance._messageHandler({
				source: editorInstance._iframeWindow,
				data: { instanceID: editorInstance.instanceID, message }
			});
		}
		
		it("should insert a dropped note without running its event handlers", async function () {
			let other = await createDataObject('item', { itemType: 'note', note: '<p>' + PAYLOAD + '</p>' });
			let editorInstance = await openNote('<p>Test</p>');
			await sendMessage(editorInstance, { action: 'insertObject', type: 'zotero/item', data: String(other.id) });
			let doc = editorInstance._iframeWindow.document;
			await waitForCallback(() => doc.querySelector('.ProseMirror').textContent.includes('INJ'), 50, 20);
			await Zotero.Promise.delay(200);
			assert.isUndefined(editorInstance._iframeWindow.wrappedJSObject.zcInjected);
		});
		
		it("should block inline scripts", async function () {
			let editorInstance = await openNote('<p>Test</p>');
			let doc = editorInstance._iframeWindow.document;
			let img = doc.createElement('img');
			img.setAttribute('onerror', 'window.zcInjected = true');
			img.src = 'data:,';
			doc.body.append(img);
			await Zotero.Promise.delay(200);
			assert.isUndefined(editorInstance._iframeWindow.wrappedJSObject.zcInjected);
		});
		
		it("shouldn't import an image from a local file", async function () {
			let file = getTestDataDirectory();
			file.append('test.png');
			let importImage = sinon.spy(Zotero.EditorInstance.prototype, '_importImage');
			let request = sinon.spy(Zotero.HTTP, 'request');
			try {
				let editorInstance = await openNote(
					`<div data-schema-version="9"><p>Test</p><img src="${Zotero.File.pathToFileURI(file.path)}"></div>`
				);
				await waitForCallback(() => importImage.called, 50, 100);
				await importImage.firstCall.returnValue;
				assert.isFalse(request.called);
				assert.lengthOf(editorInstance._item.getAttachments(), 0);
			}
			finally {
				importImage.restore();
				request.restore();
			}
		});
	});
});
