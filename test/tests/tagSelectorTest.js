"use strict";

describe("Tag Selector", function () {
	var libraryID, win, doc, collectionsView, tagSelectorElem, tagSelector;
	
	var clearTagColors = async function (libraryID) {
		var tagColors = Zotero.Tags.getColors(libraryID);
		for (let name of tagColors.keys()) {
			await Zotero.Tags.setColor(libraryID, name, false);
		}
	};
	
	function getColoredTags() {
		return [...getColoredTagElements()].map(elem => elem.textContent);
	}
	
	function getColoredTagElements() {
		return tagSelectorElem.querySelectorAll('.tag-selector-item.colored');
	}
	
	function getRegularTags() {
		return [...getRegularTagElements()].map(elem => elem.textContent);
	}
	
	function getRegularTagElements() {
		return tagSelectorElem.querySelectorAll('.tag-selector-item:not(.colored)');
	}
	
	
	before(function* () {
		libraryID = Zotero.Libraries.userLibraryID;
		
		win = yield loadZoteroPane();
		doc = win.document;
		collectionsView = win.ZoteroPane.collectionsView;
		tagSelectorElem = doc.getElementById('zotero-tag-selector');
		tagSelector = win.ZoteroPane.tagSelector;
		
		// Wait for things to settle
		yield Zotero.Promise.delay(100);
	});
	
	beforeEach(async function () {
		await selectLibrary(win);
		await clearTagColors(libraryID);
		// Default "Display All Tags in This Library" off
		tagSelector.displayAllTags = false;
		tagSelector.selectedTags = new Set();
		tagSelector.handleSearch('');
		tagSelector.onItemViewChanged({
			collectionTreeRows: win.ZoteroPane.getCollectionTreeRows(),
			libraryID
		});
		await waitForTagSelector(win);
	});
	
	after(function () {
		win.close();
	});
	
	it("should sort colored tags by assigned number key", async function () {
		var collection = await createDataObject('collection');
		await select(win, collection);
		
		await Zotero.Tags.setColor(libraryID, "B", '#AAAAAA', 1);
		await Zotero.Tags.setColor(libraryID, "A", '#BBBBBB', 2);
		await Zotero.Tags.setColor(libraryID, "C", '#CCCCCC', 3);
		
		var item = createUnsavedDataObject('item', { collections: [collection.id] });
		await item.setTags(["A", "B"]);
		var promise = waitForTagSelector(win);
		await item.saveTx();
		await promise;
		
		var tags = getColoredTags();
		assert.sameOrderedMembers(tags, ['B', 'A', 'C']);
	});
	
	it('should not display duplicate tags when automatic and manual tag with same name exists', async function () {
		var collection = await createDataObject('collection');
		await select(win, collection);
		var item1 = createUnsavedDataObject('item', { collections: [collection.id] });
		item1.setTags([{
			tag: "A",
			type: 1
		}]);
		var item2 = createUnsavedDataObject('item', { collections: [collection.id] });
		item2.setTags(["A", "B"]);	
		await Zotero.DB.executeTransaction(async function () {
			await item1.save();
			await item2.save();
		});
		await waitForCallback(() => getRegularTags().length == 2, 50, 5);
		
		assert.sameMembers(getRegularTags(), ['A', 'B']);
	});
	
	it("should show a manual tag when automatic tags are hidden and an automatic tag has the same name", async function () {
		var collection = await createDataObject('collection');
		var item1 = createUnsavedDataObject('item', { collections: [collection.id] });
		item1.setTags([{ tag: "A", type: 1 }]);
		var item2 = createUnsavedDataObject('item', { collections: [collection.id] });
		item2.setTags(["A"]);
		await Zotero.DB.executeTransaction(async function () {
			await item1.save();
			await item2.save();
		});
		var emptyCollection = await createDataObject('collection');
		await select(win, emptyCollection);
		await waitForCallback(() => !tagSelector.state.tags.length);
		
		// Same-name tags come back in no particular order, so return the automatic one first
		var getAllWithin = Zotero.Tags.getAllWithin;
		var stub = sinon.stub(Zotero.Tags, 'getAllWithin').callsFake(async function (...args) {
			let tags = await getAllWithin.apply(this, args);
			return tags.sort((a, b) => b.type - a.type);
		});
		tagSelector.toggleShowAutomatic(false);
		try {
			await select(win, collection);
			await waitForCallback(() => tagSelector.state.tags.length);
			assert.sameMembers(getRegularTags(), ['A']);
		}
		finally {
			stub.restore();
			tagSelector.toggleShowAutomatic(true);
		}
	});
	
	it("should hide a tag that's only automatic in the new view when automatic tags are hidden", async function () {
		var collection1 = await createDataObject('collection');
		var collection2 = await createDataObject('collection');
		var item1 = createUnsavedDataObject('item', { collections: [collection1.id] });
		item1.setTags(["A", "B"]);
		var item2 = createUnsavedDataObject('item', { collections: [collection2.id] });
		item2.setTags([{ tag: "A", type: 1 }, "B"]);
		await Zotero.DB.executeTransaction(async function () {
			await item1.save();
			await item2.save();
		});
		
		tagSelector.toggleShowAutomatic(false);
		try {
			await select(win, collection1);
			await waitForCallback(() => getRegularTags().length == 2);
			
			var spy = sinon.spy(tagSelector, 'onItemViewChanged');
			try {
				await select(win, collection2);
				await waitForCallback(() => spy.called);
				await spy.lastCall.returnValue;
			}
			finally {
				spy.restore();
			}
			assert.sameMembers(getRegularTags(), ['B']);
		}
		finally {
			tagSelector.toggleShowAutomatic(true);
		}
	});
	
	it("should show tags from annotations for attachments in scope", async function () {
		var collection = await createDataObject('collection');
		await select(win, collection);
		var item = await createDataObject('item', { collections: [collection.id] });
		var attachment = await importPDFAttachment(item);
		var annotation = await createAnnotation('highlight', attachment);
		var tag = Zotero.Utilities.randomString();
		annotation.addTag(tag);
		var promise = waitForTagSelector(win)
		await annotation.saveTx();
		await promise;
		
		var tags = getRegularTags();
		assert.sameMembers(tags, [tag]);
	});
	
	it("should show only tags of the items a best-match search kept", async function () {
		var stub = sinon.stub(Zotero.Embeddings, 'isEnabled').returns(false);
		Zotero.Prefs.set('search.quicksearch-mode', 'bestMatch');
		try {
			// Unrelated items, so the query's words separate documents in
			// this corpus and the match earns a score
			for (let i = 0; i < 6; i++) {
				await createDataObject('item', { title: `unrelated filler number ${i}` });
			}
			var collection = await createDataObject('collection');
			await select(win, collection);
			// Updates from before can still be landing, so wait on the
			// tags themselves rather than count updates
			await waitForCallback(() => !tagSelector.state.tags.length);
			var matched = createUnsavedDataObject('item',
				{ title: 'Tagbm owl migration', collections: [collection.id] });
			matched.setTags(['kept']);
			await matched.saveTx();
			var other = createUnsavedDataObject('item',
				{ title: 'Something else entirely', collections: [collection.id] });
			other.setTags(['dropped']);
			await other.saveTx();
			// Under the matched item's attachment, an annotation that
			// matches the query itself and one that doesn't
			var attachment = await importFileAttachment('test.pdf', { parentID: matched.id });
			var context = await createAnnotation('highlight', attachment);
			context.addTag('silent');
			await context.saveTx({ skipSelect: true });
			var quoted = await createAnnotation('highlight', attachment);
			quoted.annotationText = 'Tagbm owl migration';
			quoted.addTag('quoted');
			await quoted.saveTx({ skipSelect: true });
			await waitForCallback(() => tagSelector.state.tags.length == 4);
			assert.sameMembers(getRegularTags(), ['kept', 'dropped', 'silent', 'quoted']);

			// Only the tags of what the search kept: the unmatched annotation
			// shown as a context row under the matched attachment, when
			// context rows are shown, is no match, and its tag would
			// filter to nothing
			Zotero.Prefs.set('hideContextAnnotationRows', false);
			await win.ZoteroPane.itemsView.setFilter('search', 'tagbm owl migration');
			await waitForCallback(() => tagSelector.state.tags.length == 2);
			assert.sameMembers(getRegularTags(), ['kept', 'quoted']);
		}
		finally {
			Zotero.Prefs.clear('hideContextAnnotationRows');
			Zotero.Prefs.set('search.quicksearch-mode', 'fields');
			await win.ZoteroPane.itemsView.setFilter('search', '');
			stub.restore();
		}
	});

	describe("#handleSearch()", function () {
		it("should filter to tags matching the search", async function () {
			var collection = await createDataObject('collection');
			await select(win, collection);
			var item = createUnsavedDataObject('item', { collections: [collection.id] });
			item.setTags(['a', 'b', 'c']);
			var promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			promise = waitForTagSelector(win);
			tagSelector.handleSearch('a');
			await Zotero.Promise.delay(500);
			
			await promise;
			
			var tags = getRegularTags();
			assert.sameMembers(tags, ['a']);

			tagSelector.handleSearch('');
			await Zotero.Promise.delay(500);

			// Wait for the update the erase brings, so it doesn't land in
			// the next test's wait
			promise = waitForTagSelector(win);
			await item.eraseTx();
			await promise;
		});

		it("should match accented tags from an unaccented search term", async function () {
			var collection = await createDataObject('collection');
			await select(win, collection);
			var item = createUnsavedDataObject('item', { collections: [collection.id] });
			item.setTags(['résumé', 'other']);
			var promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;

			promise = waitForTagSelector(win);
			tagSelector.handleSearch('resume');
			await promise;

			assert.sameMembers(getRegularTags(), ['résumé']);

			promise = waitForTagSelector(win);
			tagSelector.handleSearch('');
			await promise;

			// Wait for the update the erase brings, so it doesn't land in
			// the next test's wait
			promise = waitForTagSelector(win);
			await item.eraseTx();
			await promise;
		});
	});
	
	describe("#handleTagSelected()", function () {
		it("should remove tags not on matching items on tag click", async function () {
			var collection = await createDataObject('collection');
			await select(win, collection);
			var item1 = createUnsavedDataObject('item', { collections: [collection.id] });
			item1.setTags([
				{
					tag: "A"
				}
			]);
			var item2 = createUnsavedDataObject('item', { collections: [collection.id] });
			item2.setTags([
				{
					tag: "A"
				},
				{
					tag: "B"
				}
			]);
			var item3 = createUnsavedDataObject('item', { collections: [collection.id] });
			item3.setTags([
				{
					tag: "C"
				}
			]);
			var promise = waitForTagSelector(win);
			await Zotero.DB.executeTransaction(async function () {
				await item1.save();
				await item2.save();
				await item3.save();
			});
			await promise;
			
			tagSelector.handleTagSelected('A');
			await waitForTagSelector(win);
			
			var tags = getRegularTags();
			assert.sameMembers(tags, ['A', 'B']);
		});
	});
	
	
	describe("#displayAllTags", function () {
		it("should show all tags in library when true", async function () {
			tagSelector.displayAllTags = true;
			
			var tag1 = 'A ' + Zotero.Utilities.randomString();
			var tag2 = 'B ' + Zotero.Utilities.randomString();
			var tag3 = 'C ' + Zotero.Utilities.randomString();
			
			var collection = await createDataObject('collection');
			await select(win, collection);
			var item1 = createUnsavedDataObject('item');
			item1.setTags([tag1]);
			var item2 = createUnsavedDataObject('item', { collections: [collection.id] });
			item2.setTags([tag2]);
			var item3 = createUnsavedDataObject('item', { collections: [collection.id] });
			item3.setTags([tag3]);
			await Zotero.DB.executeTransaction(async function () {
				await item1.save();
				await item2.save();
				await item3.save();
			});
			await waitForCallback(
				() => [tag1, tag2, tag3].every(tag => getRegularTags().includes(tag)), 50, 5
			);
			
			var tags = getRegularTags();
			assert.includeMembers(tags, [tag1, tag2, tag3]);
			assert.isBelow(tags.indexOf(tag1), tags.indexOf(tag2));
			assert.isBelow(tags.indexOf(tag2), tags.indexOf(tag3));
			
			var elems = getRegularTagElements();
			// Tag not associated with any items in this collection should be disabled
			assert.isTrue(elems[tags.indexOf(tag1)].classList.contains('disabled'));
			assert.isFalse(elems[tags.indexOf(tag2)].classList.contains('disabled'));
			assert.isFalse(elems[tags.indexOf(tag3)].classList.contains('disabled'));
		});
	});
	
	
	describe("#notify()", function () {
		it("should add a tag when added to an item in the library root", async function () {
			var promise;
			
			if (collectionsView.selection.pivot != 0) {
				promise = waitForTagSelector(win);
				await collectionsView.selectLibrary();
				await promise;
			}
			
			// Add item with tags to library root
			var tag1 = 'A ' + Zotero.Utilities.randomString();
			var tag2 = 'M ' + Zotero.Utilities.randomString();
			var tag3 = 'Z ' + Zotero.Utilities.randomString();
			
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: tag3
				},
				{
					tag: tag1,
					type: 1
				}
			]);
			promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			var tags = getRegularTags();
			assert.includeMembers(tags, [tag1, tag3]);
			assert.isBelow(tags.indexOf(tag1), tags.indexOf(tag3));
			
			// Add another tag to the item, sorted between the two other tags
			promise = waitForTagSelector(win);
			item.addTag(tag2);
			await item.saveTx();
			await promise;
			
			var tags = getRegularTags();
			assert.includeMembers(tags, [tag1, tag2, tag3]);
			assert.isBelow(tags.indexOf(tag1), tags.indexOf(tag2));
			assert.isBelow(tags.indexOf(tag2), tags.indexOf(tag3));
		});
		
		it("should add a tag when an item is added in a collection", async function () {
			var promise, tagSelector;
			
			// Add collection
			promise = waitForTagSelector(win);
			var collection = await createDataObject('collection');
			await select(win, collection);
			await promise;
			
			// Tag selector should be empty in new collection
			assert.equal(getRegularTags().length, 0);
			
			// Add item with tag to collection
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: 'C'
				}
			]);
			item.setCollections([collection.id]);
			promise = waitForTagSelector(win)
			await item.saveTx();
			await promise;
			
			// Tag selector should show the new item's tag
			assert.equal(getRegularTags().length, 1);
		});
		
		it("should update colored tag disabled state when items are added to and removed from collection", async function () {
			var tag1 = 'A ' + Zotero.Utilities.randomString();
			var tag2 = 'B ' + Zotero.Utilities.randomString();
			var tag3 = 'C ' + Zotero.Utilities.randomString();
			
			// Add collection
			var promise = waitForTagSelector(win);
			var collection = await createDataObject('collection');
			await select(win, collection);
			await promise;
			
			var elems = getColoredTagElements();
			assert.lengthOf(elems, 0);
			
			await Zotero.Tags.setColor(libraryID, tag1, '#AAAAAA', 1);
			await Zotero.Tags.setColor(libraryID, tag2, '#BBBBBB', 2);
			await Zotero.Tags.setColor(libraryID, tag3, '#CCCCCC', 3);
			
			await waitForTagSelector(win);
			// Colored tags should appear initially as disabled
			elems = getColoredTagElements();
			assert.lengthOf(elems, 3);
			assert.isTrue(elems[0].classList.contains('disabled'));
			assert.isTrue(elems[1].classList.contains('disabled'));
			assert.isTrue(elems[2].classList.contains('disabled'));
			
			// Add items with tags to collection
			promise = waitForTagSelector(win)
			var item1;
			var item2;
			await Zotero.DB.executeTransaction(async function () {
				item1 = createUnsavedDataObject('item', { collections: [collection.id], tags: [tag1, tag2] });
				item2 = createUnsavedDataObject('item', { collections: [collection.id], tags: [tag2] });
				await item1.save();
				await item2.save();
			});
			await promise;
			
			elems = getColoredTagElements();
			assert.lengthOf(elems, 3);
			// Assigned tags should be enabled
			assert.isFalse(elems[0].classList.contains('disabled'));
			assert.isFalse(elems[1].classList.contains('disabled'));
			// Unassigned tag should still be disabled
			assert.isTrue(elems[2].classList.contains('disabled'));
			
			// Remove item from collection
			promise = waitForTagSelector(win)
			item1.removeFromCollection(collection.id);
			await item1.saveTx();
			await promise;
			
			// A and C should be disabled
			elems = getColoredTagElements();
			assert.lengthOf(elems, 3);
			assert.isTrue(elems[0].classList.contains('disabled'));
			assert.isFalse(elems[1].classList.contains('disabled'));
			assert.isTrue(elems[2].classList.contains('disabled'));
		});
		
		it("should update colored tag disabled state when tags are added to and removed from items", async function () {
			var tag1 = 'A ' + Zotero.Utilities.randomString();
			var tag2 = 'B ' + Zotero.Utilities.randomString();
			var tag3 = 'C ' + Zotero.Utilities.randomString();
			
			var elems = getColoredTagElements();
			assert.lengthOf(elems, 0);
			
			await Zotero.Tags.setColor(libraryID, tag1, '#AAAAAA', 1);
			await Zotero.Tags.setColor(libraryID, tag2, '#BBBBBB', 2);
			await Zotero.Tags.setColor(libraryID, tag3, '#CCCCCC', 3);
			
			// Add items to collection
			var item1 = await createDataObject('item');
			var item2 = await createDataObject('item');
			
			var promise = waitForTagSelector(win)
			await Zotero.DB.executeTransaction(async function () {
				item1.setTags([tag1, tag2]);
				item2.setTags([tag1]);
				await item1.save();
				await item2.save();
			});
			await promise;
			
			elems = getColoredTagElements();
			assert.lengthOf(elems, 3);
			// Assigned tags should be enabled
			assert.isFalse(elems[0].classList.contains('disabled'));
			assert.isFalse(elems[1].classList.contains('disabled'));
			// Unassigned tag should still be disabled
			assert.isTrue(elems[2].classList.contains('disabled'));
			
			// Remove tags from one item
			promise = waitForTagSelector(win)
			item1.setTags([]);
			await item1.saveTx();
			await promise;
			
			// B and C should be disabled
			elems = getColoredTagElements();
			assert.lengthOf(elems, 3);
			assert.isFalse(elems[0].classList.contains('disabled'));
			assert.isTrue(elems[1].classList.contains('disabled'));
			assert.isTrue(elems[2].classList.contains('disabled'));
		});
		
		it("should add a tag when an item is added to a collection", async function () {
			var promise, tagSelector;
			
			// Add collection
			var collection = await createDataObject('collection');
			await select(win, collection);
			await waitForTagSelector(win);
			
			// Tag selector should be empty in new collection
			assert.equal(getRegularTags().length, 0);
			
			// Add item with tag to library root
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: 'C'
				}
			]);
			await item.saveTx();
			
			// Tag selector should still be empty in collection
			assert.equal(getRegularTags().length, 0);
			
			item.setCollections([collection.id]);
			promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			// Tag selector should show the new item's tag
			assert.equal(getRegularTags().length, 1);
		})
		
		it("should show a colored tag at the top of the list even when linked to no items", async function () {
			await Zotero.Tags.setColor(libraryID, "Top", '#AAAAAA');
			await waitForCallback(() => getColoredTags().includes("Top"), 50, 5);

			assert.equal(tagSelectorElem.querySelector('.tag-selector-item').textContent, "Top");
		});
		
		it("shouldn't re-insert a new tag that matches an existing color", async function () {
			// Add A and B as colored tags without any items
			await Zotero.Tags.setColor(libraryID, "A", '#CC9933', 1);
			await Zotero.Tags.setColor(libraryID, "B", '#990000', 2);
			
			// Add A to an item to make it a real tag
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: "A"
				}
			]);
			var promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;

			var tagElems = tagSelectorElem.querySelectorAll('.tag-selector-item');
			
			// Make sure the colored tags are still in the right position
			var tags = new Map();
			for (let i = 0; i < tagElems.length; i++) {
				tags.set(tagElems[i].textContent, i);
			}
			assert.isAbove(tags.get("B"), tags.get("A"));
		})
		
		it("should remove a tag when an item is removed from a collection", async function () {
			// Add collection
			var promise = waitForTagSelector(win);
			var collection = await createDataObject('collection');
			await select(win, collection);
			await promise;
			
			// Add item with tag to collection
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: 'A'
				}
			]);
			item.setCollections([collection.id]);
			promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			// Tag selector should show the new item's tag
			assert.equal(getRegularTags().length, 1);
			
			item.setCollections();
			promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;

			// Tag selector shouldn't show the removed item's tag
			assert.equal(getRegularTags().length, 0);
		})
		
		it("should remove a tag when an item in a collection is moved to the trash", async function () {
			// Add collection
			var promise = waitForTagSelector(win);
			var collection = await createDataObject('collection');
			await select(win, collection);
			await promise;
			
			// Add item with tag to collection
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: 'A'
				}
			]);
			item.setCollections([collection.id]);
			promise = waitForTagSelector(win)
			await item.saveTx();
			await promise;
			
			// Tag selector should show the new item's tag
			assert.equal(getRegularTags().length, 1);
			
			// Move item to trash
			item.deleted = true;
			promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			// Tag selector shouldn't show the deleted item's tag
			assert.equal(getRegularTags().length, 0);
		})
		
		it("should add a tag when an item in a collection is restored from the trash", async function () {
			var promise = waitForTagSelector(win);
			var collection = await createDataObject('collection');
			await select(win, collection);
			await promise;
			
			// Add trashed item with tag to collection
			var item = await createDataObject('item', {
				collections: [collection.id],
				tags: ['A'],
				deleted: true
			});
			
			// Tag selector shouldn't show the trashed item's tag
			assert.equal(getRegularTags().length, 0);
			
			// Restore item from trash
			item.deleted = false;
			promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			// Tag selector should show the restored item's tag
			assert.sameMembers(getRegularTags(), ['A']);
		});
		
		it("shouldn't remove a tag when a tag is removed from an item in a collection in displayAllTags mode", async function () {
			tagSelector.displayAllTags = true;
			
			var tag = Zotero.Utilities.randomString();
			
			// Add item with tag not in collection
			var promise = waitForTagSelector(win);
			var item1 = await createDataObject('item', { tags: [tag] });
			await promise;
			
			promise = waitForTagSelector(win);
			var collection = await createDataObject('collection');
			await select(win, collection);
			await promise;
			
			// Add item with tag to collection
			promise = waitForTagSelector(win);
			var item2 = await createDataObject('item', { collections: [collection.id], tags: [tag] });
			await promise;
			
			// Tag selector should show the new item's tag
			var tags = getRegularTags();
			assert.include(tags, tag);
			var elems = getRegularTagElements();
			assert.isFalse(elems[tags.indexOf(tag)].classList.contains('disabled'));
			
			item2.removeTag(tag);
			promise = waitForTagSelector(win);
			await item2.saveTx();
			await promise;
			
			// Tag selector should still show the removed item's tag
			tags = getRegularTags();
			assert.include(tags, tag);
			elems = getRegularTagElements();
			assert.isTrue(elems[tags.indexOf(tag)].classList.contains('disabled'));
		});
		
		it("should remove a tag when a tag is deleted for a library", async function () {
			await selectLibrary(win);
			
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: 'A'
				}
			]);
			var promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			// Tag selector should show the new tag
			assert.include(getRegularTags(), "A");
			
			// Remove tag from library
			promise = waitForTagSelector(win);
			waitForDialog();
			tagSelector.contextTag = {name: "A"};
			await tagSelector.openDeletePrompt();
			await promise;
			
			// Tag selector shouldn't show the deleted tag
			assert.notInclude(getRegularTags(), "A");
		});
		
		it("should deselect a tag when removed from the last item in this view", async function () {
			await selectLibrary(win);
			
			var tag1 = Zotero.Utilities.randomString();
			var tag2 = Zotero.Utilities.randomString();
			var item1 = createUnsavedDataObject('item', { tags: [{ tag: tag1 }] });
			var item2 = createUnsavedDataObject('item', { tags: [{ tag: tag2 }] });
			var promise = waitForTagSelector(win);
			await Zotero.DB.executeTransaction(async function () {
				await item1.save();
				await item2.save();
			});
			await promise;
			
			tagSelector.handleTagSelected(tag1);
			await waitForTagSelector(win);
			
			// Tag selector should show the selected tag
			assert.include(getRegularTags(), tag1);
			// And not the unselected one
			assert.notInclude(getRegularTags(), tag2);
			
			// Remove tag from item
			promise = waitForTagSelector(win, 2);
			item1.removeTag(tag1);
			await item1.saveTx();
			await promise;
			
			// Removed tag should no longer be shown or selected
			assert.notInclude(getRegularTags(), tag1);
			assert.notInclude(Array.from(tagSelector.getTagSelection()), tag1);
			// Other tags should be shown again
			assert.include(getRegularTags(), tag2);
		});
		
		it("should deselect a tag when deleted from a library", async function () {
			await selectLibrary(win);
			
			var promise = waitForTagSelector(win, 2);
			var tag1 = Zotero.Utilities.randomString();
			var tag2 = Zotero.Utilities.randomString();
			var item1 = await createDataObject('item', { tags: [{ tag: tag1 }] });
			var item2 = await createDataObject('item', { tags: [{ tag: tag2 }] });
			await Zotero.DB.executeTransaction(async function () {
				await item1.save();
				await item2.save();
			});
			await promise;
			
			tagSelector.handleTagSelected(tag1);
			await waitForTagSelector(win);
			
			// Tag selector should show the selected tag
			assert.include(getRegularTags(), tag1);
			// And not the unselected one
			assert.notInclude(getRegularTags(), tag2);
			
			// Remove tag from library
			promise = waitForTagSelector(win, 2);
			await Zotero.Tags.removeFromLibrary(libraryID, Zotero.Tags.getID(tag1));
			await promise;
			
			// Deleted tag should no longer be shown or selected
			assert.notInclude(getRegularTags(), tag1);
			assert.notInclude(Array.from(tagSelector.getTagSelection()), tag1);
			// Other tags should be shown again
			assert.include(getRegularTags(), tag2);
		});
	});
	
	describe("#openRenamePrompt", function () {
		it("should rename a tag and update the tag selector", async function () {
			await selectLibrary(win);
			
			var tag = Zotero.Utilities.randomString();
			var newTag = Zotero.Utilities.randomString();
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: tag
				}
			]);
			var promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			promise = waitForTagSelector(win);
			var promptPromise = waitForDialog(function (dialogWindow, dialog) {
				dialogWindow.document.getElementById('loginTextbox').value = newTag;
				dialog.acceptDialog();
			})
			tagSelector.contextTag = {name: tag};
			await tagSelector.openRenamePrompt();
			await promise;
			await promptPromise;
			
			var tags = getRegularTags();
			assert.include(tags, newTag);
		});
		
		it("should rename a non-matching colored tag and update the tag selector", async function () {
			await selectLibrary(win);
			
			var oldTag = Zotero.Utilities.randomString();
			var newTag = Zotero.Utilities.randomString();
			
			var promise = waitForTagSelector(win);
			await Zotero.Tags.setColor(libraryID, oldTag, "#F3F3F3");
			await promise;
			
			waitForDialog(function (dialogWindow, dialog) {
				dialogWindow.document.getElementById('loginTextbox').value = newTag;
				dialog.acceptDialog();
			});
			tagSelector.contextTag = {name: oldTag};
			await tagSelector.openRenamePrompt();
			await waitForTagSelector(win);;
			
			var tags = getColoredTags();
			assert.notInclude(tags, oldTag);
			assert.include(tags, newTag);
		});
	})
	
	describe("#openColorPickerWindow()", function () {
		it("should assign a color to a tag", async function () {
			await selectLibrary(win);
			var tag = "b " + Zotero.Utilities.randomString();
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: "a"
				},
				{
					tag: tag
				}
			]);
			var promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			
			assert.include(getRegularTags(), "a");
			
			var dialogPromise = waitForDialog(false, undefined, 'chrome://zotero/content/tagColorChooser.xhtml');
			var tagSelectorPromise = waitForTagSelector(win);
			tagSelector.contextTag = {name: tag};
			await tagSelector.openColorPickerWindow();
			await dialogPromise;
			await tagSelectorPromise;
			
			assert.include(getColoredTags(), tag);
			assert.notInclude(getRegularTags(), tag);
		})
	});
	
	describe("#deleteAutomatic()", function () {
		it('should delete automatic tags', async function () {
			await selectLibrary(win);
			var item = createUnsavedDataObject('item');
			item.setTags([
				{
					tag: "automatic",
					type: 1
				},
				{
					tag: 'manual'
				}
			]);
			var promise = waitForTagSelector(win);
			await item.saveTx();
			await promise;
			
			assert.include(getRegularTags(), "automatic");
			assert.include(getRegularTags(), "manual");
			
			var dialogPromise = waitForDialog();
			var tagSelectorPromise = waitForTagSelector(win);
			await tagSelector.deleteAutomatic();
			await dialogPromise;
			await tagSelectorPromise;
			
			assert.include(getRegularTags(), 'manual');
			assert.notInclude(getRegularTags(), 'automatic');
		});
	});

	describe("Cross-library selection", function () {
		var group, groupLibraryID;
		
		before(async function () {
			group = await createGroup();
			groupLibraryID = group.libraryID;
			await collectionsView.expandLibrary(groupLibraryID);
		});
		
		after(async function () {
			await group.eraseTx();
		});
		
		async function selectCrossLibrary(userCollection, groupCollection) {
			let cv = collectionsView;
			await cv.selectByID("C" + userCollection.id);
			await waitForItemsLoad(win);
			cv.selection.toggleSelect(cv.getRowIndexByID("C" + groupCollection.id));
			await win.ZoteroPane.onCollectionSelected();
			await win.ZoteroPane.itemsView.waitForLoad();
			tagSelector.onItemViewChanged({
				collectionTreeRows: win.ZoteroPane.getCollectionTreeRows(),
				libraryID: win.ZoteroPane.getSelectedLibraryIDs()[0]
			});
			await waitForTagSelector(win);
		}
		
		it("should show tags from all selected libraries", async function () {
			let userTag = 'U ' + Zotero.Utilities.randomString();
			let groupTag = 'G ' + Zotero.Utilities.randomString();
			let userCollection = await createDataObject('collection');
			let groupCollection = await createDataObject('collection', { libraryID: groupLibraryID });
			let userItem = createUnsavedDataObject('item', { collections: [userCollection.id] });
			userItem.setTags([userTag]);
			let groupItem = createUnsavedDataObject(
				'item', { libraryID: groupLibraryID, collections: [groupCollection.id] }
			);
			groupItem.setTags([groupTag]);
			await Zotero.DB.executeTransaction(async function () {
				await userItem.save();
				await groupItem.save();
			});
			
			await selectCrossLibrary(userCollection, groupCollection);

			assert.isTrue(tagSelector.multiLibrary);
			let tags = getRegularTags();
			assert.includeMembers(tags, [userTag, groupTag]);
		});
		
		it("shouldn't show colored tags in the selector across libraries", async function () {
			let coloredTag = 'C ' + Zotero.Utilities.randomString();
			let userCollection = await createDataObject('collection');
			let groupCollection = await createDataObject('collection', { libraryID: groupLibraryID });
			// Color the tag in the user library and apply it to an item there
			await Zotero.Tags.setColor(libraryID, coloredTag, '#990000', 0);
			let userItem = createUnsavedDataObject('item', { collections: [userCollection.id] });
			userItem.setTags([coloredTag]);
			let groupItem = createUnsavedDataObject(
				'item', { libraryID: groupLibraryID, collections: [groupCollection.id] }
			);
			groupItem.setTags(['G ' + Zotero.Utilities.randomString()]);
			await Zotero.DB.executeTransaction(async function () {
				await userItem.save();
				await groupItem.save();
			});
			
			await selectCrossLibrary(userCollection, groupCollection);
			
			// The tag is still listed, just not as a colored tag
			assert.include(getRegularTags(), coloredTag);
			assert.notInclude(getColoredTags(), coloredTag);
			
			await Zotero.Tags.setColor(libraryID, coloredTag, false);
		});
		
		it("should disable rename, color, and split but allow delete", async function () {
			let userCollection = await createDataObject('collection');
			let groupCollection = await createDataObject('collection', { libraryID: groupLibraryID });
			await selectCrossLibrary(userCollection, groupCollection);
			
			let menu = doc.getElementById('tag-menu');
			let mockEvent = { preventDefault() {}, screenX: 0, screenY: 0 };
			try {
				tagSelector.handleTagContext({ name: 'whatever' }, mockEvent);
				assert.isTrue(doc.getElementById('assign-color-tag').disabled);
				assert.isTrue(doc.getElementById('rename-tag').disabled);
				assert.isTrue(doc.getElementById('split-tag').disabled);
				assert.isFalse(doc.getElementById('delete-tag').disabled);
			}
			finally {
				menu.hidePopup();
			}
		});
		
		it("should delete a tag from all selected libraries", async function () {
			let sharedTag = 'shared ' + Zotero.Utilities.randomString();
			let userCollection = await createDataObject('collection');
			let groupCollection = await createDataObject('collection', { libraryID: groupLibraryID });
			let userItem = createUnsavedDataObject('item', { collections: [userCollection.id] });
			userItem.setTags([sharedTag]);
			let groupItem = createUnsavedDataObject(
				'item', { libraryID: groupLibraryID, collections: [groupCollection.id] }
			);
			groupItem.setTags([sharedTag]);
			await Zotero.DB.executeTransaction(async function () {
				await userItem.save();
				await groupItem.save();
			});
			
			await selectCrossLibrary(userCollection, groupCollection);
			
			tagSelector.contextTag = { name: sharedTag };
			let dialogPromise = waitForDialog();
			await tagSelector.openDeletePrompt();
			await dialogPromise;
			
			assert.isFalse(userItem.hasTag(sharedTag), "Tag removed from user library item");
			assert.isFalse(groupItem.hasTag(sharedTag), "Tag removed from group library item");
		});
	});
	
	describe("Search error handling", function () {
		it("should degrade gracefully when getTags() throws SearchError", async function () {
			// _safeGetTags wraps collectionTreeRow.getTags(), which calls getSearchResults().
			// If the underlying search query fails, getSearchResults() throws SearchError.
			// The tag selector should catch this and return [] rather than throwing upwards and breaking the UI.
			var collectionTreeRow = win.ZoteroPane.getCollectionTreeRows()[0];
			collectionTreeRow.clearCache();
			var stub = sinon.stub(collectionTreeRow, 'getSearchObject').resolves({
				search: () => { throw new Error('simulated search failure'); }
			});
			try {
				var tags = await tagSelector._safeGetTags();
				assert.isArray(tags);
				assert.equal(tags.length, 0);
			}
			finally {
				stub.restore();
			}
		});
	});
})
