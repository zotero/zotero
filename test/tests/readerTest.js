"use strict";

describe("Reader", function () {
	var win, zp;

	before(function* () {
		win = yield loadZoteroPane();
		zp = win.ZoteroPane;
	});

	after(function () {
		closeItemTabs(win);
		win.close();
	});

	describe('PDF Reader', function () {
		it('should create/update annotations', async function () {
			var attachment = await importFileAttachment('test.pdf');

			var reader = await Zotero.Reader.open(attachment.itemID);
			await reader._initPromise;
			reader._internalReader._annotationManager._skipAnnotationSavingDebounce = true;

			// Add highlight annotation
			let highlightAnnotation = reader._internalReader._annotationManager.addAnnotation(
				Components.utils.cloneInto({
					type: 'highlight',
					color: '#ffd400',
					sortIndex: '00000|003305|00000',
					position: {
						pageIndex: 0,
						rects: [[0, 0, 100, 100]]
					},
					text: 'test'
				}, reader._iframeWindow)
			);
			await waitForItemEvent("add");
			// Add underline annotation
			let underlineAnnotation = await reader._internalReader._annotationManager.addAnnotation(
				Components.utils.cloneInto({
					type: 'underline',
					color: '#ffd400',
					sortIndex: '00000|003305|00000',
					position: {
						pageIndex: 0,
						rects: [[0, 0, 100, 100]]
					},
					text: 'test'
				}, reader._iframeWindow)
			);
			await waitForItemEvent("add");
			// Add note annotation
			let noteAnnotation = await reader._internalReader._annotationManager.addAnnotation(
				Components.utils.cloneInto({
					type: 'note',
					color: '#ffd400',
					sortIndex: '00000|003305|00000',
					comment: 'test',
					position: {
						pageIndex: 0,
						rects: [[0, 0, 100, 100]]
					},
					text: 'test'
				}, reader._iframeWindow)
			);
			await waitForItemEvent("add");
			// Add text annotation
			let textAnnotation = await reader._internalReader._annotationManager.addAnnotation(
				Components.utils.cloneInto({
					type: 'text',
					color: '#ffd400',
					sortIndex: '00000|003305|00000',
					comment: 'test',
					position: {
						pageIndex: 0,
						rects: [[17.70514027630181, 729.1404633368757, 132.24914027630183, 762.1404633368757]],
						fontSize: 14,
						rotation: 10
					},
					text: 'test'
				}, reader._iframeWindow)
			);
			await waitForItemEvent("add");
			// Add image annotation
			let imageAnnotation = await reader._internalReader._annotationManager.addAnnotation(
				Components.utils.cloneInto({
					type: 'image',
					color: '#ffd400',
					sortIndex: '00000|003305|00000',
					comment: 'test',
					position: {
						pageIndex: 0,
						rects: [[0, 0, 100, 100]]
					}
				}, reader._iframeWindow)
			);
			await waitForItemEvent("add");
			// Add ink annotation
			let inkAnnotation = await reader._internalReader._annotationManager.addAnnotation(
				Components.utils.cloneInto({
					type: 'ink',
					color: '#ffd400',
					sortIndex: '00000|003305|00000',
					position: {
						pageIndex: 0,
						paths: [[517.759, 760.229]],
						width: 2
					},
				}, reader._iframeWindow)
			);
			await waitForItemEvent("add");

			// Modify highlight annotation
			reader._internalReader._annotationManager.updateAnnotations(
				Components.utils.cloneInto([
					{
						id: highlightAnnotation.id,
						text: 'test2'
					}
				], reader._iframeWindow)
			);
			await waitForItemEvent("modify");
			// Modify underline annotation
			await reader._internalReader._annotationManager.updateAnnotations(
				Components.utils.cloneInto([
					{
						id: underlineAnnotation.id,
						text: 'test2'
					}
				], reader._iframeWindow)
			);
			await waitForItemEvent("modify");
			// Modify note annotation
			await reader._internalReader._annotationManager.updateAnnotations(
				Components.utils.cloneInto([
					{
						id: noteAnnotation.id,
						color: '#aabbcc'
					}
				], reader._iframeWindow)
			);
			await waitForItemEvent("modify");
			// Modify text annotation
			await reader._internalReader._annotationManager.updateAnnotations(
				Components.utils.cloneInto([
					{
						id: textAnnotation.id,
						sortIndex: '00000|001491|00283',
						position: {
							pageIndex: 0,
							rects: [[17.70514027630181, 729.1404633368757, 132.24914027630183, 762.1404633368757]],
							fontSize: 16,
							rotation: 10
						},
					}
				], reader._iframeWindow)
			);
			await waitForItemEvent("modify");
			// Modify image annotation
			await reader._internalReader._annotationManager.updateAnnotations(
				Components.utils.cloneInto([
					{
						id: imageAnnotation.id,
						sortIndex: '00000|001491|00283',
						position: {
							pageIndex: 0,
							rects: [[0, 0, 200, 200]]
						}
					}
				], reader._iframeWindow)
			);
			await waitForItemEvent("modify");
			// Modify ink annotation
			await reader._internalReader._annotationManager.updateAnnotations(
				Components.utils.cloneInto([
					{
						id: inkAnnotation.id,
						sortIndex: '00000|001491|00283',
						position: {
							pageIndex: 0,
							paths: [[617.759, 560.229]],
							width: 2,
							unknownField: 'test'
						},
					}
				], reader._iframeWindow)
			);
			await waitForItemEvent("modify");

			var annotations = attachment.getAnnotations();
			assert.equal(annotations.length, 6);

			assert.equal(annotations.find(x => x.key === highlightAnnotation.id).annotationText, 'test2');
			assert.equal(annotations.find(x => x.key === underlineAnnotation.id).annotationText, 'test2');
			assert.equal(annotations.find(x => x.key === noteAnnotation.id).annotationColor, '#aabbcc');
			assert.equal(JSON.parse(annotations.find(x => x.key === textAnnotation.id).annotationPosition).fontSize, 16);
			assert.equal(JSON.parse(annotations.find(x => x.key === imageAnnotation.id).annotationPosition).rects[0][2], 200);
			assert.equal(JSON.parse(annotations.find(x => x.key === inkAnnotation.id).annotationPosition).pageIndex, 0);
			assert.equal(JSON.parse(annotations.find(x => x.key === inkAnnotation.id).annotationPosition).unknownField, 'test');
			reader.close();
		});

		async function cleanupReaders(...readers) {
			for (let reader of readers.filter(Boolean)) {
				reader.close();
			}
			await Zotero.Promise.delay(100);
			for (let reader of readers.filter(Boolean)) {
				let index = Zotero.Reader._readers.indexOf(reader);
				if (index !== -1) {
					reader.uninit();
					Zotero.Reader._readers.splice(index, 1);
				}
			}
		}

		it('should record annotation changes in the app-wide undo history', async function () {
			let attachment = await importFileAttachment('test.pdf');
			let reader = await Zotero.Reader.open(attachment.itemID);
			try {
				await reader._initPromise;
				let annotationManager = reader._internalReader._annotationManager;
				annotationManager._skipAnnotationSavingDebounce = true;
				Zotero.UndoHistory.clear();

				let annotation = annotationManager.addAnnotation(
					Components.utils.cloneInto({
						type: 'highlight',
						color: '#ffd400',
						sortIndex: '00000|003305|00000',
						position: {
							pageIndex: 0,
							rects: [[0, 0, 100, 100]]
						},
						text: 'test'
					}, reader._iframeWindow)
				);
				await waitForItemEvent('add');
				assert.equal(attachment.getAnnotations()[0].key, annotation.id);
				assert.isTrue(Zotero.UndoHistory.canUndo());
				assert.equal(
					Zotero.UndoHistory.getUndoAction().action, 'undo-action-add-annotation'
				);

				// Undoing from outside the reader should remove the annotation
				assert.isTrue(await Zotero.UndoHistory.undo());
				await waitForItemEvent('delete');
				assert.lengthOf(attachment.getAnnotations(), 0);

				// Redoing should bring it back (with a new key, to avoid sync conflicts)
				assert.isTrue(await Zotero.UndoHistory.redo());
				await waitForItemEvent('add');
				assert.lengthOf(attachment.getAnnotations(), 1);

				// An edit should be undoable as its own step
				annotationManager.updateAnnotations(
					Components.utils.cloneInto([{
						id: attachment.getAnnotations()[0].key,
						text: 'test2'
					}], reader._iframeWindow)
				);
				await waitForItemEvent('modify');
				assert.equal(
					Zotero.UndoHistory.getUndoAction().action, 'undo-action-edit-annotation'
				);
				assert.isTrue(await Zotero.UndoHistory.undo());
				await waitForItemEvent('modify');
				assert.equal(attachment.getAnnotations()[0].annotationText, 'test');
			}
			finally {
				await cleanupReaders(reader);
			}

			// A closed reader can't apply its steps anymore
			assert.isFalse(Zotero.UndoHistory.canUndo());
			assert.isFalse(Zotero.UndoHistory.canRedo());
		});

		it('should keep recording annotation edits after the undo history is cleared', async function () {
			let attachment = await importFileAttachment('test.pdf');
			let reader = await Zotero.Reader.open(attachment.itemID);
			try {
				await reader._initPromise;
				let annotationManager = reader._internalReader._annotationManager;
				annotationManager._skipAnnotationSavingDebounce = true;
				Zotero.UndoHistory.clear();

				let annotation = annotationManager.addAnnotation(
					Components.utils.cloneInto({
						type: 'highlight',
						color: '#ffd400',
						sortIndex: '00000|003305|00000',
						position: {
							pageIndex: 0,
							rects: [[0, 0, 100, 100]]
						},
						text: 'test'
					}, reader._iframeWindow)
				);
				await waitForItemEvent('add');

				let editComment = async (comment) => {
					annotationManager.updateAnnotations(
						Components.utils.cloneInto([{ id: annotation.id, comment }], reader._iframeWindow)
					);
					await waitForItemEvent('modify');
				};
				// The second edit is joined into the first one's history step,
				// as continued typing in a comment is
				await editComment('a');
				await editComment('ab');

				// A sync applying remote changes discards the history
				Zotero.UndoHistory.clear();
				assert.isFalse(Zotero.UndoHistory.canUndo());

				// Typing in the same comment is joined into that step again, but
				// it's still a change we haven't recorded, so it has to be undoable
				await editComment('abc');
				assert.isTrue(Zotero.UndoHistory.canUndo());
				assert.isTrue(await Zotero.UndoHistory.undo());
				await waitForItemEvent('modify');
				// The reader's step reverts the last change joined into it
				assert.equal(attachment.getAnnotations()[0].annotationComment, 'ab');
			}
			finally {
				await cleanupReaders(reader);
			}
		});

		it('should select the reader tab when undoing an annotation change from the library', async function () {
			let attachment = await importFileAttachment('test.pdf');
			let reader = await Zotero.Reader.open(attachment.itemID);
			try {
				await reader._initPromise;
				let annotationManager = reader._internalReader._annotationManager;
				annotationManager._skipAnnotationSavingDebounce = true;
				Zotero.UndoHistory.clear();

				annotationManager.addAnnotation(
					Components.utils.cloneInto({
						type: 'highlight',
						color: '#ffd400',
						sortIndex: '00000|003305|00000',
						position: {
							pageIndex: 0,
							rects: [[0, 0, 100, 100]]
						},
						text: 'test'
					}, reader._iframeWindow)
				);
				await waitForItemEvent('add');

				win.Zotero_Tabs.select('zotero-pane');
				assert.isTrue(await Zotero.UndoHistory.undo());
				await waitForItemEvent('delete');
				assert.equal(win.Zotero_Tabs.selectedID, reader.tabID);
			}
			finally {
				await cleanupReaders(reader);
			}
		});

		it('should select the library tab when undoing a library change from a reader', async function () {
			let reader;
			try {
				win.Zotero_Tabs.select('zotero-pane');
				let collection = await createDataObject('collection', { name: 'Original' });
				Zotero.UndoHistory.clear();
				collection.name = 'Modified';
				await collection.saveTx({ undoAction: 'undo-action-rename-collection' });

				let attachment = await importFileAttachment('test.pdf');
				reader = await Zotero.Reader.open(attachment.itemID);
				await reader._initPromise;
				assert.equal(win.Zotero_Tabs.selectedID, reader.tabID);

				assert.isTrue(await Zotero.UndoHistory.undo());
				assert.equal(collection.name, 'Original');
				assert.equal(win.Zotero_Tabs.selectedID, 'zotero-pane');
			}
			finally {
				await cleanupReaders(reader);
			}
		});

		it('should undo a reader change from another window and reveal the reader in its window', async function () {
			let attachment = await importFileAttachment('test.pdf');
			let reader = await Zotero.Reader.open(attachment.itemID, null, { window: win });
			let win2 = await loadZoteroPane();
			try {
				await reader._initPromise;
				let annotationManager = reader._internalReader._annotationManager;
				annotationManager._skipAnnotationSavingDebounce = true;
				Zotero.UndoHistory.clear();

				annotationManager.addAnnotation(
					Components.utils.cloneInto({
						type: 'highlight',
						color: '#ffd400',
						sortIndex: '00000|003305|00000',
						position: {
							pageIndex: 0,
							rects: [[0, 0, 100, 100]]
						},
						text: 'test'
					}, reader._iframeWindow)
				);
				await waitForItemEvent('add');

				win.Zotero_Tabs.select('zotero-pane');
				// Move focus out of the quick search, which handles its own undo
				Services.focus.clearFocus(win2);
				// As the Edit menu and key_undo in the other window do
				win2.goDoCommand('cmd_undo');
				await waitForItemEvent('delete');
				assert.lengthOf(attachment.getAnnotations(), 0);
				assert.equal(win.Zotero_Tabs.selectedID, reader.tabID);

				// A reader moved to another window keeps its history and is
				// revealed in the window it moved to
				let movedTabID = await win.Zotero_Tabs.moveToWindow(reader.tabID, win2);
				win2.Zotero_Tabs.select('zotero-pane');
				Services.focus.clearFocus(win);
				win.goDoCommand('cmd_redo');
				await waitForItemEvent('add');
				assert.lengthOf(attachment.getAnnotations(), 1);
				assert.equal(win2.Zotero_Tabs.selectedID, movedTabID);
			}
			finally {
				await cleanupReaders(reader);
				win2.close();
			}
		});

		async function makeMostRecentWindow(w) {
			w.focus();
			await waitForCallback(
				() => Services.wm.getMostRecentWindow('navigator:browser') === w, 50, 5
			);
		}

		it('should select the library tab in its own window when undoing a library change from another window', async function () {
			let attachment = await importFileAttachment('test.pdf');
			let win2 = await loadZoteroPane();
			let win3;
			let reader;
			try {
				// Changes are recorded against the window the user is working in
				await makeMostRecentWindow(win2);
				win2.Zotero_Tabs.select('zotero-pane');
				let collection = await createDataObject('collection', { name: 'Original' });
				Zotero.UndoHistory.clear();
				collection.name = 'Modified';
				await collection.saveTx({ undoAction: 'undo-action-rename-collection' });

				reader = await Zotero.Reader.open(attachment.itemID, null, { window: win2 });
				await reader._initPromise;
				assert.equal(win2.Zotero_Tabs.selectedID, reader.tabID);

				// Another window, whose library tab has the same ID, is now the most recent
				win3 = await loadZoteroPane();
				await makeMostRecentWindow(win3);
				Services.focus.clearFocus(win3);
				win3.goDoCommand('cmd_undo');
				await waitForCallback(() => collection.name == 'Original', 50, 5);
				assert.equal(win2.Zotero_Tabs.selectedID, 'zotero-pane');
			}
			finally {
				await cleanupReaders(reader);
				win2.close();
				win3?.close();
			}
		});

		it('should run undo commands from the app-wide history while a reader view has focus', async function () {
			let attachment = await importFileAttachment('test.pdf');
			let reader = await Zotero.Reader.open(attachment.itemID);
			try {
				await reader._initPromise;
				let annotationManager = reader._internalReader._annotationManager;
				annotationManager._skipAnnotationSavingDebounce = true;
				Zotero.UndoHistory.clear();

				annotationManager.addAnnotation(
					Components.utils.cloneInto({
						type: 'highlight',
						color: '#ffd400',
						sortIndex: '00000|003305|00000',
						position: {
							pageIndex: 0,
							rects: [[0, 0, 100, 100]]
						},
						text: 'test'
					}, reader._iframeWindow)
				);
				await waitForItemEvent('add');

				await reader.focus();
				await Zotero.Promise.delay(100);
				// Focus only moves into the reader while its window is active.
				// It lands in a view iframe, whose frame tree is rooted at the
				// reader itself.
				if (win.document.commandDispatcher.focusedWindow?.top !== reader._iframeWindow) {
					Zotero.debug("Skipping test -- reader couldn't be focused");
					this.skip();
				}

				assert.isFalse(Zotero.UndoHistory.hasNativeUndo(win.document));
				// As the Edit menu and key_undo do
				win.goDoCommand('cmd_undo');
				await waitForItemEvent('delete');
				assert.lengthOf(attachment.getAnnotations(), 0);
			}
			finally {
				await cleanupReaders(reader);
			}
		});

		it('should leave undo to text editing while a reader text box has focus', async function () {
			let attachment = await importFileAttachment('test.pdf');
			let reader = await Zotero.Reader.open(attachment.itemID);
			try {
				await reader._initPromise;
				await reader._internalReader._primaryView.initializedPromise;
				let doc = reader._iframeWindow.document;
				let pageNumberInput = doc.getElementById('pageNumber');
				pageNumberInput.focus();
				await Zotero.Promise.delay(100);
				// Focus only moves into the reader while its window is active
				if (win.document.commandDispatcher.focusedWindow !== reader._iframeWindow
						|| doc.activeElement !== pageNumberInput) {
					Zotero.debug("Skipping test -- reader text box couldn't be focused");
					this.skip();
				}

				assert.isTrue(Zotero.UndoHistory.hasNativeUndo(win.document));
			}
			finally {
				await cleanupReaders(reader);
			}
		});

		it('should not leave undo to text editing while a reader checkbox has focus', async function () {
			let attachment = await importFileAttachment('test.pdf');
			let reader = await Zotero.Reader.open(attachment.itemID);
			try {
				await reader._initPromise;
				await reader._internalReader._primaryView.initializedPromise;
				reader._internalReader.toggleFindPopup(
					Components.utils.cloneInto({ open: true }, reader._iframeWindow)
				);
				let doc = reader._iframeWindow.document;
				// The find popup focuses its own text box when it opens
				let checkbox = await waitForCallback(() => doc.getElementById('highlight-all'));
				await Zotero.Promise.delay(200);
				checkbox.focus();
				await Zotero.Promise.delay(100);
				// Focus only moves into the reader while its window is active
				if (win.document.commandDispatcher.focusedWindow !== reader._iframeWindow
						|| doc.activeElement !== checkbox) {
					Zotero.debug("Skipping test -- reader checkbox couldn't be focused");
					this.skip();
				}

				// A checkbox has no text editing component, so there's nothing
				// for native text editing to undo
				assert.isFalse(Zotero.UndoHistory.hasNativeUndo(win.document));
			}
			finally {
				await cleanupReaders(reader);
			}
		});

		it('should reopen a reader whose tab closes during a notifier transaction', async function () {
			let reader, reopenedReader;
			let title = Zotero.Promise.defer();
			let updates = [];
			let sandbox = sinon.createSandbox();
			let transactionOpen = false;

			try {
				let attachment = await importFileAttachment('test.pdf');
				reader = await Zotero.Reader.open(attachment.id);
				await reader._initPromise;
				let oldTabContainer = win.document.getElementById(reader.tabID);
				sandbox.stub(attachment, 'getTabTitle').returns(title.promise);
				let updateTitleSpy = sandbox.spy(reader, 'updateTitle');
				let setTitleSpy = sandbox.spy(reader, '_setTitleValue');
				let disposeSpy = sandbox.spy(reader._blockingObserver, 'dispose');
				updates.push(reader.updateTitle());

				Zotero.Notifier.begin();
				transactionOpen = true;
				win.Zotero_Tabs.close(reader.tabID);
				await waitForCallback(() => !oldTabContainer.isConnected, 10, 5);
				assert.isTrue(reader._isTabClosed);
				sinon.assert.calledOnce(disposeSpy);
				assert.isNull(reader._blockingObserver);
				Zotero.Reader.notify('modify', 'item', [attachment.id], {});
				updates.push(...updateTitleSpy.getCalls().slice(1).map(call => call.returnValue));
				assert.equal(updateTitleSpy.callCount, 2);

				reopenedReader = await Zotero.Reader.open(attachment.id);
				assert.notStrictEqual(reopenedReader, reader);

				title.resolve('Stale title');
				await Promise.all(updates);
				sinon.assert.notCalled(setTitleSpy);
				await reopenedReader._initPromise;

				await Zotero.Notifier.commit();
				transactionOpen = false;
				assert.isFalse(Zotero.Reader._readers.includes(reader));
			}
			finally {
				title.resolve('Stale title');
				try {
					await Promise.all(updates);
				}
				catch {}
				sandbox.restore();
				if (transactionOpen) Zotero.Notifier.reset();
				await cleanupReaders(reader, reopenedReader);
			}
		});

		it('should reuse a queued unloaded reader tab and preserve its close callback', async function () {
			let reader, reloadedReader, openResult, tabID, unloadedTab;
			let closeCalls = 0, callbackHadExpectedReceiver, callbackSawOpenReader;
			let transactionOpen = false;

			try {
				let attachment = await importFileAttachment('test.pdf');
				reader = await Zotero.Reader.open(attachment.id);
				await reader._initPromise;
				tabID = reader.tabID;
				let oldTabContainer = win.document.getElementById(tabID);
				win.Zotero_Tabs.select('zotero-pane');
				Zotero.Notifier.begin();
				transactionOpen = true;
				win.Zotero_Tabs.unload(tabID);
				await waitForCallback(() => !oldTabContainer.isConnected, 10, 5);
				unloadedTab = win.Zotero_Tabs._getTab(tabID).tab;
				unloadedTab.onClose = function () {
					closeCalls++;
					callbackHadExpectedReceiver = this === unloadedTab;
					callbackSawOpenReader = reloadedReader && !reloadedReader._isTabClosed;
				};

				openResult = await Zotero.Reader.open(attachment.id);
				assert.isTrue(openResult === undefined, 'should select the unloaded tab');
				reloadedReader = await waitForCallback(
					() => Zotero.Reader._readers.find(r => r !== reader && r.tabID === tabID),
					50, 5
				);
				await reloadedReader._initPromise;

				await Zotero.Notifier.commit();
				transactionOpen = false;
				assert.strictEqual(Zotero.Reader.getByTabID(tabID), reloadedReader);

				win.Zotero_Tabs.close(tabID);
				await waitForCallback(
					() => !Zotero.Reader._readers.includes(reloadedReader), 10, 5);
				assert.equal(closeCalls, 1);
				assert.isTrue(callbackHadExpectedReceiver);
				assert.isTrue(callbackSawOpenReader);
				assert.isTrue(reloadedReader._isTabClosed);
			}
			finally {
				if (transactionOpen) Zotero.Notifier.reset();
				let tab = tabID && win.Zotero_Tabs._getTab(tabID).tab;
				if (tab) tab.onClose = null;
				if (tab) win.Zotero_Tabs.close(tabID);
				await cleanupReaders(reader, reloadedReader, openResult);
			}
		});

		it('should open a reader in a new main window', async function () {
			let reader;
			try {
				let attachment = await importFileAttachment('test.pdf');
				reader = await Zotero.Reader.open(attachment.id, null, { openInWindow: true });
				await reader._initPromise;
				let readerWin = reader._window;
				assert.notEqual(readerWin, win);
				assert.include(Zotero.getMainWindows(), readerWin);
				assert.isNull(readerWin.ZoteroPane.libraryView);
				assert.equal(readerWin.Zotero_Tabs.selectedID, reader.tabID);
				assert.equal(Zotero.Reader.getByTabID(reader.tabID), reader);
				assert.equal(reader.itemID, attachment.id);
				
				// Opening the item in a window again selects the existing tab
				let openWindows = Zotero.getMainWindows();
				let sameReader = await Zotero.Reader.open(attachment.id, null, { openInWindow: true });
				assert.equal(sameReader, reader);
				assert.sameMembers(Zotero.getMainWindows(), openWindows);
			}
			finally {
				await cleanupReaders(reader);
			}
		});

		it('should widen a reader window to fit the context pane', async function () {
			let reader;
			try {
				let attachment = await importFileAttachment('test.pdf');
				reader = await Zotero.Reader.open(attachment.id, null, { openInWindow: true });
				await reader._initPromise;
				let readerWin = reader._window;
				let contextPane = readerWin.document.getElementById('zotero-context-pane');
				readerWin.ZoteroContextPane.collapsed = true;
				readerWin.resizeTo(400, readerWin.outerHeight);
				await waitForCallback(() => readerWin.innerWidth < 900, 10, 5);
				
				readerWin.ZoteroContextPane.collapsed = false;
				await waitForCallback(
					() => contextPane.getBoundingClientRect().right <= readerWin.innerWidth, 10, 5);
				assert.isAbove(contextPane.getBoundingClientRect().width, 0);
			}
			finally {
				await cleanupReaders(reader);
			}
		});
		
		it('should open a reader window while a closed tab reader is pending', async function () {
			let reader, windowReader, unloadedTabID;
			let transactionOpen = false;

			try {
				let attachment = await importFileAttachment('test.pdf');
				reader = await Zotero.Reader.open(attachment.id);
				await reader._initPromise;
				({ id: unloadedTabID } = win.Zotero_Tabs.add({
					type: 'reader-unloaded',
					data: { itemID: attachment.id },
				}));
				Zotero.Notifier.begin();
				transactionOpen = true;
				win.Zotero_Tabs.close(reader.tabID);

				windowReader = await Zotero.Reader.open(
					attachment.id, null, { openInWindow: true });
				await windowReader._initPromise;
				assert.notEqual(windowReader._window, win);
				assert.equal(win.Zotero_Tabs._getTab(unloadedTabID).tab.type, 'reader-unloaded');

				await Zotero.Notifier.commit();
				transactionOpen = false;
			}
			finally {
				if (transactionOpen) Zotero.Notifier.reset();
				if (win.Zotero_Tabs._getTab(unloadedTabID).tab) {
					win.Zotero_Tabs.close(unloadedTabID);
				}
				await cleanupReaders(reader, windowReader);
			}
		});

		it('should open with an invalid custom themes setting', async function () {
			var attachment = await importFileAttachment('test.pdf');
			// Plugins can write anything to a synced setting
			await Zotero.SyncedSettings.set(
				Zotero.Libraries.userLibraryID,
				'readerCustomThemes',
				{ 0: { id: 'custom1', label: 'Custom', background: '#FFFFFF', foreground: '#000000' } }
			);
			
			try {
				var reader = await Zotero.Reader.open(attachment.itemID);
				await reader._initPromise;
				assert.ok(reader._internalReader);
			}
			finally {
				await Zotero.SyncedSettings.clear(Zotero.Libraries.userLibraryID, 'readerCustomThemes');
			}
		});
		
		it('should name a reader action in the Edit menu of the window containing the reader', async function () {
			let attachment = await importFileAttachment('test.pdf');
			// Opens a second main window with the reader in a tab
			let reader = await Zotero.Reader.open(attachment.id, null, { openInWindow: true });
			let readerWin = reader._window;
			try {
				assert.notEqual(readerWin, win);
				await reader._initPromise;
				let annotationManager = reader._internalReader._annotationManager;
				annotationManager._skipAnnotationSavingDebounce = true;
				Zotero.UndoHistory.clear();

				annotationManager.addAnnotation(
					Components.utils.cloneInto({
						type: 'highlight',
						color: '#ffd400',
						sortIndex: '00000|003305|00000',
						position: {
							pageIndex: 0,
							rects: [[0, 0, 100, 100]]
						},
						text: 'test'
					}, reader._iframeWindow)
				);
				await waitForItemEvent('add');

				let doc = readerWin.document;
				doc.getElementById('menu_EditPopup').dispatchEvent(new readerWin.Event('popupshowing'));
				assert.equal(
					doc.getElementById('menu_undo').getAttribute('label'),
					Zotero.ftl.formatValueSync('menu-edit-undo-action', {
						action: Zotero.ftl.formatValueSync('undo-action-add-annotation', { count: 1 })
					})
				);
			}
			finally {
				await cleanupReaders(reader);
				readerWin.close();
			}
		});

		describe("Hover previews", function () {
			const MODE_PREF = 'reader.hoverPreviewMode';
			let reader;

			// Longer than the delay before a hovered preview opens, plus time to render it
			async function waitForPreview() {
				for (let i = 0; i < 40 && !getPreview(); i++) {
					await Zotero.Promise.delay(50);
				}
				return getPreview();
			}

			async function assertNoPreview() {
				await Zotero.Promise.delay(500);
				assert.notOk(getPreview());
			}

			function getPreview() {
				return reader._internalReader._state.primaryViewOverlayPopup;
			}

			function sendPointer(type, target, [x, y], modifier = false) {
				target = Components.utils.unwaiveXrays(target);
				let win = target.ownerDocument.defaultView;
				target.dispatchEvent(new win.PointerEvent(type, {
					bubbles: true,
					cancelable: true,
					composed: true,
					view: win,
					clientX: x,
					clientY: y,
					pointerType: 'mouse',
					isPrimary: true,
					[Zotero.isMac ? 'metaKey' : 'ctrlKey']: modifier,
				}));
			}

			function pressModifier(target) {
				target = Components.utils.unwaiveXrays(target);
				let win = target.ownerDocument.defaultView;
				target.dispatchEvent(new win.KeyboardEvent('keydown', {
					bubbles: true,
					cancelable: true,
					key: Zotero.isMac ? 'Meta' : 'Control',
					code: Zotero.isMac ? 'MetaLeft' : 'ControlLeft',
					[Zotero.isMac ? 'metaKey' : 'ctrlKey']: true,
				}));
			}

			async function openReader(filename) {
				let attachment = await importFileAttachment(filename);
				reader = await Zotero.Reader.open(attachment.itemID);
				await reader._initPromise;
				let view = reader._internalReader._primaryView;
				await view.initializedPromise;
				return view;
			}

			// Returns functions to hover over and press a key on a link in a PDF
			async function openPDFLink() {
				let view = await openReader('recognizePDF_test_arXiv.pdf');
				// The first link is on the second page
				let pageIndex = 1;
				let findOverlay = () => view._pdfPages[pageIndex]?.overlays
					?.find(x => ['internal-link', 'citation'].includes(x.type));
				// Overlays are replaced, and any open preview closed, when document analysis finishes,
				// so wait until they've stopped changing
				let overlay;
				let stableCount = 0;
				for (let i = 0; i < 150 && stableCount < 15; i++) {
					// Navigating has no effect until the PDF is ready
					if (!overlay && i % 10 == 0) {
						await view.navigate(Components.utils.cloneInto({ pageIndex }, reader._iframeWindow));
					}
					await Zotero.Promise.delay(100);
					let newOverlay = findOverlay();
					stableCount = newOverlay && newOverlay === overlay ? stableCount + 1 : 0;
					overlay = newOverlay;
				}
				assert.ok(overlay, 'PDF has an internal link');
				// Bring the link into view, and wait for scrolling to end, since hovering is ignored
				// until then
				await view.navigate(Components.utils.cloneInto({
					position: { pageIndex, rects: [[...overlay.position.rects[0]]] }
				}, reader._iframeWindow));
				await Zotero.Promise.delay(500);
				let doc = view._iframeWindow.document;
				let getPoint = () => {
					let [x1, y1, x2, y2] = view.getClientRect(overlay.position.rects[0], pageIndex);
					return [(x1 + x2) / 2, (y1 + y2) / 2];
				};
				let [x, y] = getPoint();
				let target = doc.elementFromPoint(x, y);
				assert.ok(target, 'Link is visible');
				return {
					// The view ignores the pointer while it's still settling, so make sure it noticed
					hover: async (modifier) => {
						for (let i = 0; i < 50 && (!i || !view._hoveredPreviewOverlay); i++) {
							sendPointer('pointermove', target, getPoint(), modifier);
							await Zotero.Promise.delay(100);
						}
						assert.ok(view._hoveredPreviewOverlay, 'Link is hovered');
					},
					press: () => pressModifier(doc.body),
				};
			}

			// Same, for a footnote in an EPUB
			async function openEPUBFootnote() {
				let view = await openReader('moby_dick/book.epub');
				let doc = view._iframeWindow.document;
				let link;
				let href;
				for (let { container, section } of view._sectionRenderers) {
					link = container.querySelector('a[role="doc-noteref"]');
					if (link) {
						href = section.href + '#' + link.id;
						break;
					}
				}
				assert.ok(link, 'EPUB has a footnote');
				// Sections that are out of view aren't attached to the document
				await view.navigate(Components.utils.cloneInto({ href }, reader._iframeWindow));
				for (let i = 0; i < 50 && !doc.documentElement.contains(link); i++) {
					await Zotero.Promise.delay(100);
				}
				assert.isTrue(doc.documentElement.contains(link), 'Footnote is in view');
				return {
					hover: async (modifier) => {
						sendPointer('pointerover', link, [0, 0], modifier);
						assert.ok(view._hoveredFootnote, 'Footnote is hovered');
					},
					press: () => pressModifier(doc.body),
				};
			}

			afterEach(async function () {
				Zotero.Prefs.clear(MODE_PREF);
				await cleanupReaders(reader);
			});

			for (let [type, open] of [['a PDF link', openPDFLink], ['an EPUB footnote', openEPUBFootnote]]) {
				it(`should show a preview when hovering over ${type} by default`, async function () {
					let { hover } = await open();
					await hover();
					assert.ok(await waitForPreview());
				});

				it(`should show a preview for ${type} only with the modifier key in "modifier" mode`, async function () {
					Zotero.Prefs.set(MODE_PREF, 'modifier');
					let { hover } = await open();
					await hover();
					await assertNoPreview();
					await hover(true);
					assert.ok(await waitForPreview());
					// Releasing the key while still on the link shouldn't close the preview
					await hover();
					await Zotero.Promise.delay(800);
					assert.ok(getPreview());
				});

				it(`should show a preview for ${type} when the modifier key is pressed while already hovering`, async function () {
					Zotero.Prefs.set(MODE_PREF, 'modifier');
					let { hover, press } = await open();
					press();
					await assertNoPreview();
					await hover();
					await assertNoPreview();
					press();
					assert.ok(await waitForPreview());
				});

				it(`should apply "never" mode to ${type} in an open reader`, async function () {
					let { hover, press } = await open();
					Zotero.Prefs.set(MODE_PREF, 'never');
					await hover(true);
					press();
					await assertNoPreview();
				});
			}
		});

		describe("#importFromEPUB()", function () {
			let bookEpubPath; // The EPUB itself
			let bookSdrPath; // The KOReader "sidecar" folder
			let calibreBookmarksPath; // The calibre_bookmarks.txt file (we'll copy this into META_INF for some tests)
			let metadataOpfPath; // The Calibre metadata.opf file

			let tempPath;
			let tempBookEpubPath;

			async function waitForReader(reader) {
				await reader._initPromise;
				// Shouldn't this just be included in _initPromise?
				await reader._internalReader._primaryView.initializedPromise;
			}
			
			async function waitForAdds(n) {
				while (n > 0) {
					n -= (await waitForItemEvent('add')).length;
				}
			}
			
			before(function () {
				bookEpubPath = getTestDataDirectory();
				bookEpubPath.append('moby_dick');
				bookEpubPath.append('book.epub');
				bookEpubPath = bookEpubPath.path;
				
				calibreBookmarksPath = getTestDataDirectory();
				calibreBookmarksPath.append('moby_dick');
				calibreBookmarksPath.append('calibre_bookmarks.txt');
				calibreBookmarksPath = calibreBookmarksPath.path;

				metadataOpfPath = getTestDataDirectory();
				metadataOpfPath.append('moby_dick');
				metadataOpfPath.append('metadata.opf');
				metadataOpfPath = metadataOpfPath.path;

				bookSdrPath = getTestDataDirectory();
				bookSdrPath.append('moby_dick');
				bookSdrPath.append('book.sdr');
				bookSdrPath = bookSdrPath.path;
			});
			
			beforeEach(async function () {
				tempPath = await getTempDirectory();
				tempBookEpubPath = PathUtils.join(tempPath, 'book.epub');
				await IOUtils.copy(bookEpubPath, tempBookEpubPath);
			});
			
			it("should import EPUB annotations from KOReader (stored alongside EPUB)", async function () {
				await IOUtils.copy(bookSdrPath, PathUtils.join(tempPath, 'book.sdr'), { recursive: true });
				
				let attachment = await Zotero.Attachments.linkFromFile({ file: tempBookEpubPath });
				let reader = await Zotero.Reader.open(attachment.id);
				await waitForReader(reader);
				
				let donePromise = Promise.all([waitForDialog(), waitForAdds(2)]);
				await reader.importFromEPUB();
				await donePromise;
				
				assert.equal(attachment.getAnnotations().length, 2);
			});
			
			it("should import EPUB annotations from KOReader (stored elsewhere)", async function () {
				let attachment = await Zotero.Attachments.linkFromFile({ file: tempBookEpubPath });
				let reader = await Zotero.Reader.open(attachment.id);
				await waitForReader(reader);

				let donePromise = Promise.all([waitForDialog(), waitForAdds(2)]);
				// Import annotations from the *original* EPUB (alongside its book.sdr/metadata.epub.lua)
				await reader.importFromEPUB(bookEpubPath);
				await donePromise;
				
				assert.equal(attachment.getAnnotations().length, 2);
			});

			it("should import EPUB annotations from Calibre (stored alongside EPUB)", async function () {
				await IOUtils.copy(metadataOpfPath, PathUtils.join(tempPath, 'metadata.opf'));

				let attachment = await Zotero.Attachments.linkFromFile({ file: tempBookEpubPath });
				let reader = await Zotero.Reader.open(attachment.id);
				await waitForReader(reader);

				let donePromise = Promise.all([waitForDialog(), waitForAdds(2)]);
				await reader.importFromEPUB();
				await donePromise;

				assert.equal(attachment.getAnnotations().length, 2);
			});

			it("should import EPUB annotations from Calibre (stored within EPUB)", async function () {
				let zipWriter = Cc['@mozilla.org/zipwriter;1'].createInstance(Ci.nsIZipWriter);
				zipWriter.open(Zotero.File.pathToFile(tempBookEpubPath), 0x04 /* RDWR */);
				zipWriter.addEntryFile(
					'META-INF/calibre_bookmarks.txt',
					Ci.nsIZipWriter.COMPRESSION_DEFAULT,
					Zotero.File.pathToFile(calibreBookmarksPath),
					false,
				);
				zipWriter.close();
				
				let attachment = await Zotero.Attachments.linkFromFile({ file: tempBookEpubPath });
				let reader = await Zotero.Reader.open(attachment.id);
				await waitForReader(reader);

				let donePromise = Promise.all([waitForDialog(), waitForAdds(2)]);
				await reader.importFromEPUB();
				await donePromise;

				assert.equal(attachment.getAnnotations().length, 2);
			});
		});
	});
});
