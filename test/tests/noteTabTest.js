describe("Note Tab", function () {
	var win, doc, ZoteroPane, Zotero_Tabs, ZoteroContextPane;

	before(async function () {
		win = await loadZoteroPane();
		doc = win.document;
		ZoteroPane = win.ZoteroPane;
		Zotero_Tabs = win.Zotero_Tabs;
		ZoteroContextPane = win.ZoteroContextPane;
	});
	
	after(function () {
		closeItemTabs(win);
		win.close();
	});

	describe("Notes list in context pane", function () {
		var notesContext;
		
		async function createNote(html) {
			let item = new Zotero.Item('note');
			item.setNote(html);
			await item.saveTx();
			return item;
		}
		
		function getListedNote(item) {
			return notesContext.cachedNotes.find(x => x.id == item.id);
		}
		
		beforeEach(async function () {
			closeItemTabs(win);
			let item = await createNote('<p>Open note</p>');
			await Zotero.Notes.open(item.id);
			ZoteroContextPane.context.mode = 'notes';
			ZoteroContextPane.collapsed = true;
			notesContext = await waitForCallback(() => doc.querySelector('notes-context'), 50, 10);
			notesContext.cachedNotes = [];
		});
		
		afterEach(function () {
			ZoteroContextPane.context.mode = 'item';
			closeItemTabs(win);
		});
		
		it("shouldn't load notes until the list is visible", async function () {
			let item = await createNote('<p>Title</p><p>Body</p>');
			let spy = sinon.spy(notesContext, '_getTextStart');
			try {
				notesContext.updateNotesListFromCache();
				await Zotero.Promise.delay(1500);
				assert.isFalse(spy.called);
				assert.lengthOf(notesContext.cachedNotes, 0);
				
				ZoteroContextPane.collapsed = false;
				await waitForCallback(() => getListedNote(item), 50, 10);
			}
			finally {
				spy.restore();
			}
		});
		
		it("should show the title and beginning of long notes", async function () {
			let filler = '<p>Lorem ipsum dolor sit amet</p>\n'.repeat(1000);
			let item1 = await createNote('<p>Title 1</p>\n<p>Body &amp; 1</p>\n' + filler);
			// Not enough text at the beginning of the HTML
			let item2 = await createNote(
				`<div data-citation-items="${'x'.repeat(10000)}"><p>Title 2</p>\n<p>Body 2</p>\n${filler}</div>`
			);
			
			ZoteroContextPane.collapsed = false;
			await waitForCallback(() => getListedNote(item1) && getListedNote(item2), 50, 10);
			assert.include(getListedNote(item1), { title: 'Title 1', body: 'Body & 1' });
			assert.include(getListedNote(item2), { title: 'Title 2', body: 'Body 2' });
		});
	});

	describe("Note Tab Operations", function () {
		beforeEach(function () {
			// Reset the state before each test
			closeItemTabs(win);
		});

		it("should open note in tab", async function () {
			let item = new Zotero.Item('note');
			item.setNote('This is a test note.');
			await item.saveTx();

			let editorInstance = await Zotero.Notes.open(item.id);

			assert.isNotNull(editorInstance, "Note editor should be opened");
			assert.equal(editorInstance.itemID, item.id, "Note editor should be associated with the correct item");

			let sameNoteEditor = await Zotero.Notes.open(item.id, undefined, {
				tabID: Zotero_Tabs.selectedID,
			});
			assert.equal(editorInstance, sameNoteEditor, "Opening the same note should return the existing editor");

			let duplicateEditorInstance = await Zotero.Notes.open(item.id, undefined, {
				allowDuplicate: true,
			});

			assert.isNotNull(duplicateEditorInstance, "Duplicate note editor should be opened");
			assert.notEqual(editorInstance, duplicateEditorInstance, "Duplicate note editor should be a new instance");
			assert.equal(duplicateEditorInstance.itemID, item.id, "Duplicate note editor should be associated with the correct item");

			closeItemTabs(win);

			await waitForCallback(
				() => !Zotero.Notes._editorInstances.find(e => e.tabID),
				100, 10);

			await Zotero.Notes.open(item.id, undefined, {
				openInBackground: true,
			});

			assert.equal(Zotero_Tabs.selectedType, 'library', "Tab should be opened in background");
		});

		it("should open unloaded note tab", async function () {
			// https://forums.zotero.org/discussion/128954/
			let item = new Zotero.Item("note");
			item.setNote("This is a test note.");
			await item.saveTx();

			let editorInstance = await Zotero.Notes.open(item.id);
			let tabID = editorInstance.tabID;
			Zotero_Tabs.unload(tabID);

			let editor2 = await ZoteroPane.openNote(item.id);

			assert.equal(editorInstance, editor2, "Unloaded note tab should be reloaded");
		});

		it("should select opened note tab", async function () {
			// https://forums.zotero.org/discussion/128917/
			let item = new Zotero.Item("note");
			item.setNote("This is a test note.");
			await item.saveTx();

			let editorInstance = await Zotero.Notes.open(item.id);
			let tabID = editorInstance.tabID;

			let promise = waitForNotifierEvent("select", "tab");
			
			Zotero_Tabs.select("zotero-pane");
			await promise;

			promise = waitForNotifierEvent("select", "tab");

			let editor2 = await ZoteroPane.openNote(item.id);
			await promise;

			assert.equal(Zotero_Tabs.selectedID, tabID, "Should select the opened note tab");
			assert.equal(editor2, editorInstance, "Should return the same editor instance");
		});
	});
});
