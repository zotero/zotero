"use strict";

describe("Duplicate Items", function () {
	var win, zp, cv;
	
	before(function* () {
		yield resetDB({
			thisArg: this,
			skipBundledFiles: true
		});
		
		Zotero.Prefs.clear('duplicateLibraries');
		win = yield loadZoteroPane();
		zp = win.ZoteroPane;
		cv = zp.collectionsView;
	});
	beforeEach(function* () {
		return selectLibrary(win);
	})
	after(function () {
		win.close();
	});
	
	
	describe("Title matching", function () {
		it("should ignore differences in Unicode punctuation", async function () {
			var item1 = await createDataObject('item', { title: 'Librarians’ Decisions – A “Study”' });
			var item2 = await createDataObject('item', { title: 'Librarians\' decisions - a "study".' });
			
			var duplicates = new Zotero.Duplicates(Zotero.Libraries.userLibraryID);
			await duplicates.getSearchObject();
			assert.sameMembers(duplicates.getSetItemsByItemID(item1.id), [item1.id, item2.id]);
		});
	});
	
	
	describe("ISBN matching", function () {
		it("should match books with equivalent ISBN-10 and ISBN-13", async function () {
			var item1 = await createDataObject('item', { itemType: 'book', title: 'Effective Java' });
			item1.setField('ISBN', '0134685997');
			await item1.saveTx();
			
			var item2 = await createDataObject('item', { itemType: 'book', title: 'Effective Java, 3rd Edition' });
			item2.setField('ISBN', '9780134685991');
			await item2.saveTx();
			
			var duplicates = new Zotero.Duplicates(Zotero.Libraries.userLibraryID);
			await duplicates.getSearchObject();
			assert.sameMembers(duplicates.getSetItemsByItemID(item1.id), [item1.id, item2.id]);
		});
	});
	
	
	async function merge(itemID) {
		var userLibraryID = Zotero.Libraries.userLibraryID;
			
		var selected = await cv.selectByID('D' + userLibraryID);
		assert.ok(selected);
		await waitForItemsLoad(win);
		
		// Select the first item, which should select both
		var iv = zp.itemsView;
		var row = iv.getRowIndexByID(itemID);
		var promise = iv.waitForSelect();
		clickOnItemsRow(win, iv, row);
		await promise;
		
		// Click merge button
		var button = win.document.getElementById('zotero-duplicates-merge-button');
		button.click();
		
		await waitForNotifierEvent('refresh', 'trash');
	}
	
	describe("Merging", function () {
		it("should merge two items in duplicates view", async function () {
			var item1 = await createDataObject('item', { setTitle: true });
			var item2 = item1.clone();
			await item2.saveTx();
			var uri2 = Zotero.URI.getItemURI(item2);
			
			await merge(item1.id);
			
			// Items should be gone
			var iv = zp.itemsView;
			assert.isFalse(iv.getRowIndexByID(item1.id));
			assert.isFalse(iv.getRowIndexByID(item2.id));
			assert.isTrue(item2.deleted);
			var rels = item1.getRelations();
			var pred = Zotero.Relations.replacedItemPredicate;
			assert.property(rels, pred);
			assert.equal(rels[pred], uri2);
		});
		
		it("should combine collections from all items", async function () {
			var collection1 = await createDataObject('collection');
			var collection2 = await createDataObject('collection');
			
			var item1 = await createDataObject('item', { setTitle: true, collections: [collection1.id] });
			var item2 = item1.clone();
			item2.setCollections([collection2.id]);
			await item2.saveTx();

			await merge(item1.id);
			
			// Items should be gone
			var iv = zp.itemsView;
			assert.isFalse(iv.getRowIndexByID(item1.id));
			assert.isFalse(iv.getRowIndexByID(item2.id));
			assert.isTrue(item2.deleted);
			assert.isTrue(collection1.hasItem(item1.id));
			assert.isTrue(collection2.hasItem(item1.id));
		});

		it("should not create a relation to self if related items are merged", async function () {
			// Create 3 items related to each other
			// item1 <-> item2, item2 <-> item3
			var item1 = await createDataObject('item', { setTitle: true });
			var item2 = item1.clone();
			var item3 = item1.clone();
			await item2.saveTx();
			await item3.saveTx();

			item1.addRelatedItem(item2);
			item2.addRelatedItem(item1);
			
			item2.addRelatedItem(item3);
			item3.addRelatedItem(item2);

			await item1.saveTx();
			await item2.saveTx();
			await item3.saveTx();

			// Merge all 3 items into item1
			await merge(item1.id);
			
			// Item 1 should now be related to item2 and item3
			assert.sameMembers(item1.relatedItems, [item2.key, item3.key]);
			assert.sameMembers(item2.relatedItems, [item1.key]);
			assert.sameMembers(item3.relatedItems, [item1.key]);
		});
	});

	describe("Different-Item Relations", function () {
		it("should prevent items from showing in Duplicate Items", async function () {
			let item1 = await createDataObject('item', { setTitle: true });
			let item2 = item1.clone();
			await item2.saveTx();

			item1.addRelation(Zotero.Relations.differentItemPredicate, Zotero.URI.getItemURI(item2));
			item2.addRelation(Zotero.Relations.differentItemPredicate, Zotero.URI.getItemURI(item1));
			await item1.saveTx();
			await item2.saveTx();

			let userLibraryID = Zotero.Libraries.userLibraryID;

			let selected = await cv.selectByID('D' + userLibraryID);
			assert.ok(selected);
			await waitForItemsLoad(win);

			let iv = zp.itemsView;
			assert.isFalse(iv.getRowIndexByID(item1.id));
			assert.isFalse(iv.getRowIndexByID(item2.id));
		});
	});

	describe("Merge All Duplicates", function () {
		it("should merge two duplicate sets", async function () {
			let item1 = createUnsavedDataObject('item', { setTitle: true, dateAdded: '2000-01-01 00:00:00' });
			item1.setField('abstractNote', 'Abstract 1');
			await item1.saveTx();
			let item2 = item1.clone();
			item2.dateAdded = '2001-01-01 00:00:00';
			item2.setField('abstractNote', 'Abstract 2');
			await item2.saveTx();

			let item3 = await createDataObject('item', { setTitle: true, dateAdded: '2022-05-17 01:00:00' });
			let item4 = item3.clone();
			item4.dateAdded = '2022-05-17 00:00:00';
			item4.setField('abstractNote', 'Abstract 4');
			await item4.saveTx();

			let userLibraryID = Zotero.Libraries.userLibraryID;

			let selected = await cv.selectByID('D' + userLibraryID);
			assert.ok(selected);
			await waitForItemsLoad(win);

			let iv = zp.itemsView;
			let items = [item1, item2, item3, item4];
			for (let item of items) {
				assert.isNumber(iv.getRowIndexByID(item.id));
			}
			await zp.selectItems(items.map(item => item.id));
			await zp.mergeAllDuplicates('dateAdded', true);

			for (let item of items) {
				assert.isFalse(iv.getRowIndexByID(item.id));
			}
			assert.isTrue(item1.deleted);
			assert.isFalse(item2.deleted);
			assert.isFalse(item3.deleted);
			assert.isTrue(item4.deleted);
			assert.equal(item2.dateAdded, item1.dateAdded);
			assert.equal(item3.dateAdded, '2022-05-17 00:00:00');
			assert.equal(item2.getField('abstractNote'), 'Abstract 2');
			assert.equal(item3.getField('abstractNote'), 'Abstract 4');
		});
	});
});
