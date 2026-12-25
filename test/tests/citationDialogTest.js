describe("Citation Dialog", function () {
	let io = {
		accept() {},
		cancel() {},
		sort() {},
		sortable: false,
		citation: {
			citationItems: [],
			properties: {
				unsorted: false,
			}
		},
		getItems() {
			return [];
		},
		preview: () => {},
		allCitedDataLoadedPromise: Promise.resolve(),
	};
	let dialog, win, doc, IOManager, CitationDataManager, SearchHandler, Helpers;

	before(async function () {
		// Zotero.Cite.getLocatorString() requires styles to be initialized
		await Zotero.Styles.init();
		// one of helper functions of searchHandler uses zotero pane
		win = await loadZoteroPane();
		let dialogPromise = waitForWindow("chrome://zotero/content/integration/citationDialog.xhtml");
		Services.ww.openWindow(null, "chrome://zotero/content/integration/citationDialog.xhtml", "", "", io);
		dialog = await dialogPromise;
		doc = dialog.document;
		IOManager = dialog.IOManager;
		CitationDataManager = dialog.CitationDataManager;
		SearchHandler = dialog.SearchHandler;
		Helpers = dialog.Helpers;
		// wait for everything (e.g. itemTree/collectionTree) inside of the dialog to be loaded.
		while (!dialog.DIALOG_STATE.loaded) {
			await Zotero.Promise.delay(10);
		}
	});

	beforeEach(async function () {
		// Many operations (e.g. IOManager.addItemsToCitation) are disabled
		// when search runs. Search can be triggered by a variety of events
		// (notably the window "focus" listener, which kicks off a search after
		// a 100ms delay). Before each test, wait out that delay, then wait for
		// any searches — including ones that only just started during the
		// delay — to finish running.
		await Zotero.Promise.delay(150);
		while (SearchHandler.searching) {
			await Zotero.Promise.delay(10);
		}
	});

	after(function () {
		dialog.close();
		win.close();
	});

	describe("Manage entries in the citation", function () {
		let citedItemNotInLibrary = {
			id: "o7HzMbH6/6iMXHx6s",
			itemData: {
				id: "o7HzMbH6/6iMXHx6s",
				type: "book",
				title: "cited_not_in_library_test_title",
				author: [
					{
						family: "Last",
						given: "First"
					}
				]
			},
			uris: [
				"http://zotero.org/users/11573780/items/K22KNVZL"
			],
			item: {
				id: "o7HzMbH6/6iMXHx6s",
				type: "book",
				title: "cited_not_in_library_test_title",
				author: [
					{
						family: "Last",
						given: "First"
					}
				],
				"title-main": "cited_not_in_library_test_title",
				"title-sub": "",
				"title-subjoin": ""
			},
			label: undefined,
			locator: undefined,
			prefix: undefined,
			suffix: undefined,
			"suppress-author": undefined
		};
		let citedItemOne = {
			id: null,
			item: {
				id: null,
				type: "book",
				title: "cited_in_library_test_title",
				author: [
					{
						family: "Last",
						given: "First"
					}
				],
				"title-main": "cited_in_library_test_title",
				"title-sub": "",
				"title-subjoin": ""
			},
			label: undefined,
			locator: undefined,
			prefix: undefined,
			suffix: undefined,
			"suppress-author": undefined
		};
		let itemOne, itemTwo, bubbleInput, ZoteroCiteGetItemStub, surrogateCitedItem;

		before(async function () {
			bubbleInput = dialog.document.querySelector("bubble-input");
	
			// Virtual Zotero.Item for a cited item that does not exist in the library.
			// Same logic as in Zotero.Integration.Citation.loadItemData.
			surrogateCitedItem = new Zotero.Item();
			Zotero.Utilities.itemFromCSLJSON(surrogateCitedItem, citedItemNotInLibrary.itemData);
			surrogateCitedItem.cslItemID = citedItemNotInLibrary.id;
			surrogateCitedItem.cslURIs = citedItemNotInLibrary.uris;
			surrogateCitedItem.cslItemData = citedItemNotInLibrary.itemData;
			// Zotero.Cite.getItem called with citedItemNotInLibrary returns virtual Zotero.Item from above
			ZoteroCiteGetItemStub = sinon.stub(Zotero.Cite, 'getItem').callsFake(function (id) {
				if (id === citedItemNotInLibrary.id) {
					return surrogateCitedItem;
				}
				return Zotero.Items.get(id);
			});
	
			itemOne = await createDataObject('item', { title: "one" });
			itemOne.setCreators([
				{
					firstName: "First_One",
					lastName: "Last_One",
					creatorType: "author"
				}
			]);
			await itemOne.saveTx();
			// citedItemOne is an earlier cited itemOne
			citedItemOne.id = itemOne.id;
			citedItemOne.item.id = itemOne.id;
	
			itemTwo = await createDataObject('item', { title: "two" });
			itemTwo.setCreators([
				{
					firstName: "First_Two",
					lastName: "Last_Two",
					creatorType: "author"
				}
			]);
			await itemTwo.saveTx();
		});

		after(function () {
			ZoteroCiteGetItemStub.restore();
		});

		beforeEach(function () {
			io.citation.citationItems = [];
			io.citation.sortable = false;
			dialog.document.getElementById("keepSorted").checked = false;
			io.sort = () => {};
			CitationDataManager.items = [];
			IOManager.updateBubbleInput();
		});

		it("should add an item to citation", async function () {
			await IOManager.addItemsToCitation([itemOne]);
			
			let bubbles = bubbleInput.getAllBubbles();
			assert.equal(CitationDataManager.items.length, 1);
			assert.equal(bubbles.length, 1);
			assert.equal(bubbles[0].textContent, itemOne.getCreator(0).lastName);
		});
	
		it("should remove an item from citation", async function () {
			await IOManager.addItemsToCitation([itemOne, itemTwo]);
			let bubbles = bubbleInput.getAllBubbles();
			assert.equal(bubbles.length, 2);
	
			let firstBubbleItem = CitationDataManager.items[0];
			IOManager._deleteItem(firstBubbleItem.dialogReferenceID);
	
			bubbles = bubbleInput.getAllBubbles();
			assert.equal(CitationDataManager.items.length, 1);
			assert.equal(CitationDataManager.items[0].id, itemTwo.id);
			assert.equal(bubbles.length, 1);
			assert.equal(bubbles[0].textContent, itemTwo.getCreator(0).lastName);
		});
	
		it("should build citation with a cited item in library", async function () {
			io.citation.citationItems = [citedItemOne];
	
			await CitationDataManager.buildCitation();
			IOManager.updateBubbleInput();
			
			let bubbles = bubbleInput.getAllBubbles();
			assert.equal(CitationDataManager.items.length, 1);
			assert.equal(bubbles.length, 1);
			assert.equal(bubbles[0].textContent, itemOne.getCreator(0).lastName);
		});
	
		it("should build citation with a cited item not in library", async function () {
			io.citation.citationItems = [citedItemNotInLibrary];
	
			await CitationDataManager.buildCitation();
			IOManager.updateBubbleInput();
	
			let bubbles = bubbleInput.getAllBubbles();
			assert.equal(CitationDataManager.items.length, 1);
			assert.equal(bubbles.length, 1);
			assert.equal(bubbles[0].textContent, surrogateCitedItem.getCreator(0).lastName);
		});
	
		it("should add a locator/suffix/prefix to a bubble", async function () {
			// add two bubbles for the same item
			await IOManager.addItemsToCitation([itemOne, itemOne]);
			assert.equal(CitationDataManager.items.length, 2);
	
			// open popup
			let firstBubble = CitationDataManager.items[0];
			let popup = dialog.document.getElementById("itemDetails");
			let popupOpenPromise = popup.state == "open"
				? Promise.resolve()
				: waitForDOMEvent(popup, "popupshown");
			IOManager._openItemDetailsPopup(firstBubble.dialogReferenceID);
			await popupOpenPromise;
			assert.equal(popup.state, "open");
	
			// set locator/suffix/prefix values
			popup.querySelector("#locator").value = "10";
			popup.querySelector("#suffix").value = "suffix";
			popup.querySelector("#prefix").value = "prefix";
			popup.querySelector("#prefix").dispatchEvent(new Event('input', { bubbles: true }));
	
			// make sure they are set on the bubbleItem
			assert.equal(firstBubble.locator, "10");
			assert.equal(firstBubble.suffix, "suffix");
			assert.equal(firstBubble.prefix, "prefix");
			let bubble = dialog.document.querySelector(`.bubble[dialogReferenceID="${firstBubble.dialogReferenceID}"]`);
			assert.equal(bubble.textContent, "prefix Last_One, p. 10 suffix");
	
			// make sure the other bubbleItem is not affected
			let secondBubble = CitationDataManager.items[1];
			assert.notOk(secondBubble.locator);
			assert.notOk(secondBubble.suffix);
			assert.notOk(secondBubble.prefix);
		});
	
		it("should change the order of bubbles", async function () {
			// add two items
			await IOManager.addItemsToCitation([itemOne, itemTwo]);
			let bubbleItemOne = CitationDataManager.items[0];
			let bubbleItemTwo = CitationDataManager.items[1];
	
			// check initial order
			let bubbles = bubbleInput.getAllBubbles();
			assert.equal(bubbles[0].getAttribute("dialogReferenceID"), bubbleItemOne.dialogReferenceID);
			assert.equal(bubbles[1].getAttribute("dialogReferenceID"), bubbleItemTwo.dialogReferenceID);
	
			// move the second item to the first position
			IOManager._moveItem(bubbleItemTwo.dialogReferenceID, 0);
	
			// ensure the order is correct
			assert.equal(CitationDataManager.items[0].dialogReferenceID, bubbleItemTwo.dialogReferenceID);
			assert.equal(CitationDataManager.items[1].dialogReferenceID, bubbleItemOne.dialogReferenceID);
			bubbles = dialog.document.querySelector("bubble-input").getAllBubbles();
			assert.equal(bubbles[0].getAttribute("dialogReferenceID"), bubbleItemTwo.dialogReferenceID);
			assert.equal(bubbles[1].getAttribute("dialogReferenceID"), bubbleItemOne.dialogReferenceID);
		});
	
		it("should sort the citation", async function () {
			// Make dialog sortable
			io.citation.sortable = true;
			dialog.document.getElementById("keepSorted").checked = true;
			// Mock sort.io implementation that sorts itemOne to the first position
			io.sort = () => {
				let items = io.citation.citationItems;
				items.sort((a, b) => {
					if (a.id === itemOne.id) return -1;
					if (b.id === itemOne.id) return 1;
					return 0;
				});
				io.citation.sortedItems = [
					[null, items[0]],
					[null, items[1]]
				];
			};
	
			// Add items to citation in wrong order
			await IOManager.addItemsToCitation([itemTwo, itemOne]);
	
			// Make sure the bubbleItems are sorted with itemOne being first
			let firstBubbleItem = CitationDataManager.items[0];
			let secondBubbleItem = CitationDataManager.items[1];
			assert.equal(firstBubbleItem.id, itemOne.id);
			assert.equal(secondBubbleItem.id, itemTwo.id);
			let bubbles = bubbleInput.getAllBubbles();
			assert.equal(bubbles[0].getAttribute("dialogReferenceID"), firstBubbleItem.dialogReferenceID);
			assert.equal(bubbles[1].getAttribute("dialogReferenceID"), secondBubbleItem.dialogReferenceID);
		});
	
		it("should update io.citation.items from bubbles", async function () {
			let bubbleItems = CitationDataManager.items;
			// Build citation with several cited items
			io.citation.citationItems = [citedItemOne, citedItemNotInLibrary];
			await CitationDataManager.buildCitation();
	
			// Add another item
			await IOManager.addItemsToCitation([itemTwo], { index: 2 });
	
			// Add modifications
			bubbleItems[0].label = "page";
			bubbleItems[0].locator = "10";
	
			bubbleItems[1].prefix = "prefix";
			bubbleItems[1].suffix = "suffix";
	
			bubbleItems[2].suppressAuthor = true;
	
			// Update io.citation.items and make sure it looks right
			CitationDataManager.updateCitationObject(true);
			let expected = [
				{
					id: itemOne.id,
					locator: "10",
					label: "page"
				},
				{
					id: citedItemNotInLibrary.id,
					suffix: "suffix",
					prefix: "prefix",
					itemData: citedItemNotInLibrary.itemData,
					uris: citedItemNotInLibrary.uris,
				},
				{
					id: itemTwo.id,
					"suppress-author": true
				}
			];
			assert.deepEqual(io.citation.citationItems, expected);
		});

		it("should add a locator to a just added bubble", async function () {
			let itemOne = await createDataObject('item');
			await IOManager.addItemsToCitation([itemOne]);

			let itemTwo = await createDataObject('item');
			await IOManager.addItemsToCitation([itemTwo], { index: 0 });

			// Make sure item two is marked as just-added
			assert.sameMembers([CitationDataManager.items[0].dialogReferenceID], IOManager._justAddedBubbles.map(b => b.dialogReferenceID));

			// Type a locator and press Enter
			let currentInput = dialog.document.getElementById("bubble-input").getCurrentInput();
			currentInput.value = "p. 10-15";
			currentInput.dispatchEvent(new KeyboardEvent('keydown', { key: "Enter", bubbles: true }));

			// Locator added to just-added itemTwo (at the start)
			assert.equal(CitationDataManager.items[0].locator, "10-15");
			assert.equal(CitationDataManager.items[0].label, "page");

			// Locator not added to the item right before the input
			assert.notOk(CitationDataManager.items[1].locator);
			assert.notOk(CitationDataManager.items[1].label);
		});

		it("should add a locator to a bubble before the input", async function () {
			let itemOne = await createDataObject('item');
			let itemTwo = await createDataObject('item');
			await IOManager.addItemsToCitation([itemOne, itemTwo]);

			// A multi-item add does not record just-added bubbles
			assert.notOk(IOManager._justAddedBubbles);

			// Type a locator and press Enter
			let currentInput = dialog.document.getElementById("bubble-input").getCurrentInput();
			currentInput.value = "p. 10-15";
			currentInput.dispatchEvent(new KeyboardEvent('keydown', { key: "Enter", bubbles: true }));

			// Locator added to the last bubble (to the left of the input)
			assert.equal(CitationDataManager.items[1].locator, "10-15");
			assert.equal(CitationDataManager.items[1].label, "page");

			// Locator not added to the first item
			assert.notOk(CitationDataManager.items[0].locator);
			assert.notOk(CitationDataManager.items[0].label);
		});

		it("should count numeric value as a locator only after a bubble is added", async function () {
			let itemOne = await createDataObject('item');
			let itemTwo = await createDataObject('item', { title: "60" });
			await IOManager.addItemsToCitation([itemOne]);

			// Type a locator and make sure it didn't trigger search
			let currentInput = dialog.document.getElementById("bubble-input").getCurrentInput();
			currentInput.value = "15-30";
			currentInput.dispatchEvent(new Event('input', { bubbles: true }));
			assert.equal(SearchHandler.searchValue, "");

			// Wait for the locator to be added after debounce
			await Zotero.Promise.delay(dialog.NUMERIC_LOCATOR_TIMEOUT);

			// Make sure it is added as a locator (without pressing Enter);
			assert.equal(currentInput.value, "");
			assert.equal(CitationDataManager.items[0].locator, "15-30");
			assert.equal(CitationDataManager.items[0].label, "page");

			// Clear just-added bubbles and repeat
			IOManager._clearJustAddedBubbles();

			// Now, numeric entry should be part of the query
			currentInput = dialog.document.getElementById("bubble-input").getCurrentInput();
			currentInput.value = "60";
			currentInput.dispatchEvent(new Event('input', { bubbles: true }));
			assert.equal(SearchHandler.searchValue, "60");
			// Wait for search to finish
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			// An new item matching the query should be added to citation on Enter
			currentInput.dispatchEvent(new KeyboardEvent('keydown', { key: "Enter", bubbles: true }));
			assert.equal(CitationDataManager.items[1].id, itemTwo.id);
			
			// Cleanup
			SearchHandler.searchValue = "";
		});
	});

	describe("Page suggestion", function () {
		let panel, option, getOpenTabPageStub;

		// Add an item to the citation, pretending that it is opened in a reader tab
		// displaying the given page, and wait for the suggestion popup to appear
		async function addItemWithOpenTabPage(page = "12") {
			let item = await createDataObject('item');
			getOpenTabPageStub = sinon.stub(Helpers, "getOpenTabPage").returns(page);
			await IOManager.addItemsToCitation([item]);
			await waitForCallback(() => panel.state == "open");
			return item;
		}

		function keydown(key) {
			let input = doc.getElementById("bubble-input").getCurrentInput();
			input.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
		}

		function pageSuggestionText(page) {
			return Zotero.Cite.getLocatorString("page", "short").toLowerCase() + " " + page;
		}

		// The suggestion reads the reader's current page directly, so it can update before the
		// view state that saves the page label arrives
		async function waitForSavedPageLabel(reader, attachment, page) {
			let savedPage;
			for (let i = 0; i < 100 && savedPage !== page; i++) {
				await reader._flushState();
				savedPage = await Zotero.Reader.getSavedPageLabel(attachment.id);
				await Zotero.Promise.delay(10);
			}
			assert.equal(savedPage, page);
		}

		// Pretend that the reader tab of the given attachment scrolled to the given page
		async function changeReaderPage(attachment, page) {
			getOpenTabPageStub.returns(page);
			await Zotero.Notifier.trigger('pageChange', 'file', [attachment.id]);
		}

		before(function () {
			panel = doc.getElementById("page-suggestion");
			option = doc.getElementById("page-suggestion-option");
		});

		beforeEach(function () {
			CitationDataManager.items = [];
			IOManager.updateBubbleInput();
			// The guidance panel is displayed next to the same bubble, so the suggestion
			// is not shown until it has been seen
			Zotero.Prefs.set("firstRunGuidanceShown.citationDialog", true);
		});

		afterEach(async function () {
			getOpenTabPageStub?.restore();
			getOpenTabPageStub = null;
			// Wait for the popup to be fully hidden, since a popup that is still
			// hiding cannot be opened again by the next test
			if (panel.state != "closed") {
				panel.hidePopup();
				await waitForCallback(() => panel.state == "closed");
			}
		});

		it("should suggest the current page of an item opened in a reader tab", async function () {
			let item = await createDataObject('item');
			// A multi-page PDF, so that the reader can be navigated to another page
			let attachment = await importFileAttachment('wonderland_short.pdf', {
				contentType: 'application/pdf',
				parentID: item.id
			});
			await Zotero.Reader.open(attachment.id);
			let reader = Zotero.Reader.getByTabID(win.Zotero_Tabs.selectedID);
			await reader._waitForReader();
			// View stats, which the current page comes from, are set after the view renders
			await waitForCallback(() => reader.getCurrentPage());
			assert.equal(reader.getCurrentPage(), "1");

			// Opening a tab refocuses the dialog, which kicks off a search
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			assert.equal(await Helpers.getOpenTabPage(item), "1");

			await IOManager.addItemsToCitation([item]);
			await waitForCallback(() => panel.state == "open");
			assert.equal(option.textContent, pageSuggestionText("1"));

			// Navigating the reader to another page fires a 'pageChange' notification,
			// which the dialog picks up to refresh the suggestion
			await reader.navigate({ pageIndex: 2 });
			await waitForCallback(() => option.textContent == pageSuggestionText("3"));
			assert.equal(panel.state, "open");

			// Cleanup
			panel.hidePopup();
			win.Zotero_Tabs.close(win.Zotero_Tabs.selectedID);
			SearchHandler.clearNonLibraryItemsCache();
		});

		it("should suggest the last saved page of an item opened in an unloaded tab", async function () {
			let item = await createDataObject('item');
			let attachment = await importPDFAttachment(item);
			await Zotero.Reader.open(attachment.id);
			let tabID = win.Zotero_Tabs.selectedID;
			let reader = Zotero.Reader.getByTabID(tabID);
			await reader._waitForReader();
			await waitForCallback(() => reader.getCurrentPage());
			// The reader saves its state on a debounce, and there is nothing to flush
			// until it has done so at least once
			await waitForCallback(() => Number.isInteger(attachment.getAttachmentLastPageIndex()));

			// Only an unselected tab can be unloaded. Unloading closes the reader,
			// which flushes its state -- including the page -- to disk.
			win.Zotero_Tabs.select("zotero-pane");
			win.Zotero_Tabs.unload(tabID);
			// The reader is discarded once the tab close notification is processed
			await waitForCallback(() => !Zotero.Reader.getByTabID(tabID));
			// The state is written asynchronously
			let savedPage;
			for (let i = 0; i < 100 && !savedPage; i++) {
				savedPage = await Zotero.Reader.getSavedPageLabel(attachment.id);
				await Zotero.Promise.delay(10);
			}
			assert.equal(savedPage, "1");
			assert.equal(await Helpers.getOpenTabPage(item), "1");

			// A last page index that moved past the saved state (e.g. via sync) makes the
			// saved page stale, so nothing is suggested until the reader saves again
			await attachment.setAttachmentLastPageIndex(5);
			assert.isNull(await Zotero.Reader.getSavedPageLabel(attachment.id));
			await attachment.setAttachmentLastPageIndex(0);
			assert.equal(await Zotero.Reader.getSavedPageLabel(attachment.id), "1");

			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			await IOManager.addItemsToCitation([item]);
			await waitForCallback(() => panel.state == "open");
			assert.equal(option.textContent, pageSuggestionText("1"));

			// Cleanup
			panel.hidePopup();
			win.Zotero_Tabs.close(tabID);
			SearchHandler.clearNonLibraryItemsCache();
		});

		it("should suggest the page of the active split view of a reader tab", async function () {
			let item = await createDataObject('item');
			let attachment = await importFileAttachment('wonderland_short.pdf', {
				contentType: 'application/pdf',
				parentID: item.id
			});
			// A split tab, as one is restored from a session
			await Zotero.Reader.open(attachment.id, null, {
				secondViewState: { pageIndex: 0, scale: 1, top: 0, left: 0, splitType: 'vertical' }
			});
			let tabID = win.Zotero_Tabs.selectedID;
			let reader = Zotero.Reader.getByTabID(tabID);
			await reader._waitForReader();
			// View stats, which the current page comes from, are set after the view renders
			await waitForCallback(() => reader.getCurrentPage());

			// Opening a tab refocuses the dialog, which kicks off a search
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			await IOManager.addItemsToCitation([item]);
			await waitForCallback(() => panel.state == "open");
			assert.equal(option.textContent, pageSuggestionText("1"));

			// Navigate the secondary view, which becomes the active one when focused
			reader.focusView(false);
			await reader.navigate({ pageIndex: 4 });
			await waitForCallback(() => option.textContent == pageSuggestionText("5"));

			// The page of the active view is saved, so that it is available once the tab is unloaded
			await waitForSavedPageLabel(reader, attachment, "5");

			// Focusing the other view switches to its page without either view moving
			reader.focusView(true);
			await waitForCallback(() => option.textContent == pageSuggestionText("1"));
			await waitForSavedPageLabel(reader, attachment, "1");
			reader.focusView(false);
			await waitForCallback(() => option.textContent == pageSuggestionText("5"));

			// Removing the split view switches back to the page of the primary view
			reader.toggleVerticalSplit(false);
			await waitForCallback(() => option.textContent == pageSuggestionText("1"));

			// Cleanup
			panel.hidePopup();
			win.Zotero_Tabs.close(tabID);
			SearchHandler.clearNonLibraryItemsCache();
		});

		it("should suggest the page of the selected duplicate reader tab", async function () {
			let item = await createDataObject('item');
			let attachment = await importFileAttachment('wonderland_short.pdf', {
				contentType: 'application/pdf',
				parentID: item.id
			});
			// Two tabs for the same attachment, the second of which is selected
			await Zotero.Reader.open(attachment.id);
			let firstTabID = win.Zotero_Tabs.selectedID;
			await Zotero.Reader.open(attachment.id, null, { allowDuplicate: true });
			let secondTabID = win.Zotero_Tabs.selectedID;
			assert.notEqual(firstTabID, secondTabID);

			let reader = Zotero.Reader.getByTabID(secondTabID);
			await reader._waitForReader();
			// View stats, which the current page comes from, are set after the view renders
			await waitForCallback(() => reader.getCurrentPage());
			await reader.navigate({ pageIndex: 2 });
			await waitForCallback(() => reader.getCurrentPage() == "3");

			assert.equal(await Helpers.getOpenTabPage(item), "3");

			// Cleanup
			win.Zotero_Tabs.close(secondTabID);
			win.Zotero_Tabs.close(firstTabID);
			SearchHandler.clearNonLibraryItemsCache();
		});

		it("should suggest the page of an item opened in a reader window", async function () {
			let item = await createDataObject('item');
			let attachment = await importFileAttachment('wonderland_short.pdf', {
				contentType: 'application/pdf',
				parentID: item.id
			});
			let reader = await Zotero.Reader.open(attachment.id, null, { openInWindow: true });
			let readerWin = reader._window;
			try {
				assert.notEqual(readerWin, win);
				await reader._waitForReader();
				await waitForCallback(() => reader.getCurrentPage());
				await reader.navigate({ pageIndex: 2 });
				await waitForCallback(() => reader.getCurrentPage() == "3");

				assert.equal(await Helpers.getOpenTabPage(item), "3");
			}
			finally {
				readerWin.close();
				SearchHandler.clearNonLibraryItemsCache();
			}
		});

		it("should not suggest a saved EPUB page whose position is out of date", async function () {
			let item = await createDataObject('item');
			let attachment = await importFileAttachment('stub.epub', {
				contentType: 'application/epub+zip',
				parentID: item.id
			});
			// Write the state the reader would have saved for an EPUB with physical page numbers
			let cfi = 'epubcfi(/6/4!/4/2/1:0)';
			let directory = Zotero.Attachments.getStorageDirectory(attachment);
			await Zotero.Attachments.createDirectoryForItem(attachment);
			await IOUtils.writeJSON(PathUtils.join(directory.path, '.zotero-reader-state'), { cfi, pageLabel: "42" });

			// No synced position yet, so the saved page is trusted
			assert.equal(await Zotero.Reader.getSavedPageLabel(attachment.id), "42");
			await attachment.setAttachmentLastPageIndex(cfi);
			assert.equal(await Zotero.Reader.getSavedPageLabel(attachment.id), "42");
			// The synced position moved on, so the saved page is stale
			await attachment.setAttachmentLastPageIndex('epubcfi(/6/8!/4/2/1:0)');
			assert.isNull(await Zotero.Reader.getSavedPageLabel(attachment.id));
		});

		it("should add the suggested page as a locator on ArrowDown and Enter", async function () {
			await addItemWithOpenTabPage("12");

			keydown("ArrowDown");
			assert.isTrue(option.classList.contains("highlighted"));

			keydown("Enter");
			assert.equal(CitationDataManager.items[0].locator, "12");
			assert.equal(CitationDataManager.items[0].label, "page");
			assert.equal(panel.state, "closed");
			// The bubble no longer awaits a typed locator
			assert.notOk(IOManager._justAddedBubbles);
		});

		it("should hide the input placeholder while the suggestion is highlighted", async function () {
			await addItemWithOpenTabPage("12");
			let input = doc.getElementById("bubble-input").getCurrentInput();
			let placeholderColor = () => dialog.getComputedStyle(input, "::placeholder").color;
			let visibleColor = placeholderColor();
			assert.notEqual(visibleColor, "rgba(0, 0, 0, 0)");

			keydown("ArrowDown");
			assert.equal(placeholderColor(), "rgba(0, 0, 0, 0)");

			keydown("ArrowUp");
			assert.equal(placeholderColor(), visibleColor);

			keydown("ArrowDown");
			keydown("Escape");
			await waitForCallback(() => panel.state == "closed");
			assert.equal(placeholderColor(), visibleColor);
		});

		it("should add the suggested page as a locator on click", async function () {
			await addItemWithOpenTabPage("iv");

			option.click();
			assert.equal(CitationDataManager.items[0].locator, "iv");
			assert.equal(CitationDataManager.items[0].label, "page");
			assert.equal(panel.state, "closed");
		});


		it("should dismiss the suggestion when the bubble is no longer just-added", async function () {
			await addItemWithOpenTabPage("12");

			IOManager._clearJustAddedBubbles();
			assert.equal(panel.state, "closed");
		});

		it("should update the suggestion when the reader tab changes page", async function () {
			let item = await addItemWithOpenTabPage("12");
			let attachment = await importPDFAttachment(item);
			// Highlight the suggestion to make sure the highlight survives the update
			keydown("ArrowDown");

			await changeReaderPage(attachment, "13");
			assert.equal(option.textContent, pageSuggestionText("13"));
			assert.equal(panel.state, "open");
			assert.isTrue(option.classList.contains("highlighted"));

			// The updated page is what gets added as a locator
			keydown("Enter");
			assert.equal(CitationDataManager.items[0].locator, "13");
		});
	});

	describe("UI", function () {
		beforeEach(function () {
			CitationDataManager.items = [];
			IOManager.updateBubbleInput();
		});

		it("should switch dialog mode", async function () {
			await IOManager.toggleDialogMode("list");
			assert.isFalse(dialog.document.getElementById("list-layout").hidden);
			assert.isTrue(dialog.document.getElementById("library-layout").hidden);
			await IOManager.toggleDialogMode("library");
			assert.isFalse(dialog.document.getElementById("library-layout").hidden);
			assert.isTrue(dialog.document.getElementById("list-layout").hidden);
		});

		it("should show the citation preview only when the citation has items", async function () {
			let prefWas = Zotero.Prefs.get("integration.citationPreviewShown");
			Zotero.Prefs.set("integration.citationPreviewShown", true);
			try {
				IOManager.updateBubbleInput();
				assert.isTrue(dialog.document.getElementById("citation-preview").hidden);
				assert.isTrue(dialog.document.getElementById("display-preview-button").hidden);

				let item = await createDataObject('item');
				await IOManager.addItemsToCitation([item]);
				assert.isFalse(dialog.document.getElementById("citation-preview").hidden);
				assert.isFalse(dialog.document.getElementById("display-preview-button").hidden);
			}
			finally {
				Zotero.Prefs.set("integration.citationPreviewShown", prefWas);
			}
		});

		it("should highlight bubbles whose items are selected", async function () {
			let itemOne = await createDataObject('item');
			let itemTwo = await createDataObject('item');

			await IOManager.toggleDialogMode("library");
			await IOManager.addItemsToCitation([itemOne, itemTwo]);

			// Select row of the first bubble
			var promise = dialog.libraryLayout.itemsView.waitForSelect();
			dialog.libraryLayout.itemsView.selectItem(itemOne.id);
			await promise;
			// Check that the bubble is highlighted
			let bubbleOne = dialog.document.querySelector(`.bubble[dialogReferenceID="${CitationDataManager.items[0].dialogReferenceID}"]`);
			assert.isTrue(bubbleOne.classList.contains("has-item-selected"));
			// Check the other bubble is unaffected
			let bubbleTwo = dialog.document.querySelector(`.bubble[dialogReferenceID="${CitationDataManager.items[1].dialogReferenceID}"]`);
			assert.isFalse(bubbleTwo.classList.contains("has-item-selected"));
		});

		it("should highlight rows of items in the citation", async function () {
			let itemOne = await createDataObject('item');
			await IOManager.toggleDialogMode("library");

			// Add the item to citation
			await IOManager.addItemsToCitation([itemOne]);
			// Select the row in itemTree, so it is visible
			await dialog.libraryLayout.itemsView.selectItem(itemOne.id);
			// Make sure the row node is highlighted
			let rowIndex = dialog.libraryLayout.itemsView.getRowIndexByID(itemOne.id);
			let rowID = `${dialog.libraryLayout.itemsView.id}-row-${rowIndex}`;
			let rowNode = dialog.document.getElementById(rowID);
			assert.isTrue(rowNode.classList.contains("highlighted"));
		});

		it("should add all selected items when clicking + on a selected row", async function () {
			let collection = await createDataObject('collection');
			let itemOne = await createDataObject('item', { collections: [collection.id] });
			let itemTwo = await createDataObject('item', { collections: [collection.id] });

			await IOManager.toggleDialogMode("library");
			let cv = dialog.libraryLayout.collectionsView;
			let itemsView = dialog.libraryLayout.itemsView;
			await cv.selectByID("C" + collection.id);
			await itemsView.waitForLoad();

			await itemsView.selectItems([itemOne.id, itemTwo.id]);
			IOManager.focusItemTree();
			dialog.libraryLayout._handleItemsViewIconClick(itemsView.getRowIndexByID(itemOne.id));
			// the add is done once focus returns to the input
			while (!dialog.document.activeElement.closest("bubble-input")) {
				await Zotero.Promise.delay(10);
			}

			assert.sameMembers(CitationDataManager.items.map(item => item.id), [itemOne.id, itemTwo.id]);

			// a number typed after a multi-item add is not applied as a page locator
			let input = dialog.document.querySelector("bubble-input").refocusInput();
			input.value = "123";
			IOManager._handleInputEnter(input);
			assert.isTrue(CitationDataManager.items.every(item => !item.locator));
			input.value = "";

			await cv.selectByID("L" + Zotero.Libraries.userLibraryID);
			await itemsView.waitForLoad();
		});

		it("should add only the clicked item when clicking + on an unselected row", async function () {
			let collection = await createDataObject('collection');
			let itemOne = await createDataObject('item', { collections: [collection.id] });
			let itemTwo = await createDataObject('item', { collections: [collection.id] });

			await IOManager.toggleDialogMode("library");
			let cv = dialog.libraryLayout.collectionsView;
			let itemsView = dialog.libraryLayout.itemsView;
			await cv.selectByID("C" + collection.id);
			await itemsView.waitForLoad();

			await itemsView.selectItem(itemTwo.id);
			IOManager.focusItemTree();
			dialog.libraryLayout._handleItemsViewIconClick(itemsView.getRowIndexByID(itemOne.id));
			// the add is done once focus returns to the input
			while (!dialog.document.activeElement.closest("bubble-input")) {
				await Zotero.Promise.delay(10);
			}

			assert.sameMembers(CitationDataManager.items.map(item => item.id), [itemOne.id]);

			await cv.selectByID("L" + Zotero.Libraries.userLibraryID);
			await itemsView.waitForLoad();
		});

		it("should focus the input after adding an item with Enter in the items list", async function () {
			let collection = await createDataObject('collection');
			let item = await createDataObject('item', { collections: [collection.id] });

			await IOManager.toggleDialogMode("library");
			let cv = dialog.libraryLayout.collectionsView;
			let itemsView = dialog.libraryLayout.itemsView;
			await cv.selectByID("C" + collection.id);
			await itemsView.waitForLoad();

			await itemsView.selectItem(item.id);
			IOManager.focusItemTree();
			let treeElem = dialog.document.querySelector("#zotero-items-tree [tabindex]");
			treeElem.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
			// the post-add handling returns focus to the input
			while (!dialog.document.activeElement.closest("bubble-input")) {
				await Zotero.Promise.delay(10);
			}

			await cv.selectByID("L" + Zotero.Libraries.userLibraryID);
			await itemsView.waitForLoad();
		});

		it("should show the union of items from multiple selected collections", async function () {
			let collectionOne = await createDataObject('collection');
			let collectionTwo = await createDataObject('collection');
			let itemOne = await createDataObject('item', { collections: [collectionOne.id] });
			let itemTwo = await createDataObject('item', { collections: [collectionTwo.id] });

			await IOManager.toggleDialogMode("library");
			let cv = dialog.libraryLayout.collectionsView;
			let itemsView = dialog.libraryLayout.itemsView;

			// Select both collections
			await cv.selectByID("C" + collectionOne.id);
			cv.selection.toggleSelect(cv.getRowIndexByID("C" + collectionTwo.id));
			await dialog.libraryLayout._onCollectionSelection();
			await itemsView.waitForLoad();

			assert.isNumber(itemsView.getRowIndexByID(itemOne.id),
				"Item from first selected collection should be shown");
			assert.isNumber(itemsView.getRowIndexByID(itemTwo.id),
				"Item from second selected collection should be shown");

			// Restore the default single-row selection so later tests that rely on the
			// library root being selected aren't affected by the leftover multi-selection
			await cv.selectByID("L" + Zotero.Libraries.userLibraryID);
			await itemsView.waitForLoad();
		});
	});

	describe("Window focus", function () {
		// Dispatch the window events that come with focus moving away and back, then wait
		// past the focus handler's 100ms delay, and return whether it reran the search
		async function didRerunSearch(eventsWhileUnfocused) {
			let spy = sinon.spy(SearchHandler, "clearNonLibraryItemsCache");
			try {
				dialog.dispatchEvent(new dialog.Event("blur"));
				eventsWhileUnfocused();
				dialog.dispatchEvent(new dialog.Event("focus"));
				await Zotero.Promise.delay(150);
				while (SearchHandler.searching) {
					await Zotero.Promise.delay(10);
				}
				return spy.called;
			}
			finally {
				spy.restore();
			}
		}

		it("should rerun the search when the dialog is refocused", async function () {
			assert.isTrue(await didRerunSearch(() => {}));
		});

		it("shouldn't rerun the search when the dialog was only resized while unfocused", async function () {
			assert.isFalse(await didRerunSearch(() => {
				dialog.dispatchEvent(new dialog.Event("resize"));
			}));
		});

		it("should rerun the search when another Zotero window was activated while the dialog was resized", async function () {
			assert.isTrue(await didRerunSearch(() => {
				dialog.dispatchEvent(new dialog.Event("resize"));
				win.dispatchEvent(new win.Event("activate"));
			}));
		});

		it("should rerun the search on the next refocus after skipping one", async function () {
			assert.isFalse(await didRerunSearch(() => {
				dialog.dispatchEvent(new dialog.Event("resize"));
			}));
			assert.isTrue(await didRerunSearch(() => {}));
		});
	});

	describe("Search", function () {
		let selectedOne, selectedTwo, openOne, openTwo, selectedAndOpenOne, citedOne, citedAndOpenOne, libraryOne, libraryTwo;

		before(async function () {
			selectedOne = await createDataObject('item', { title: "one_selected" });
			selectedTwo = await createDataObject('item', { title: "two_selected" });
			openOne = await createDataObject('item', { title: "one_open" });
			openTwo = await createDataObject('item', { title: "two_open" });
			selectedAndOpenOne = await createDataObject('item', { title: "one_selected_open" });
			libraryOne = await createDataObject('item', { title: "one_library" });
			libraryTwo = await createDataObject('item', { title: "two_library" });
			citedOne = await createDataObject('item', { title: "one_cited" });
			citedAndOpenOne = await createDataObject('item', { title: "one_open_cited" });

			// Present these items are selected/open/cited
			SearchHandler.selectedItems = [selectedOne, selectedTwo, selectedAndOpenOne];
			SearchHandler.openItems = [openOne, openTwo, selectedAndOpenOne, citedAndOpenOne];
			SearchHandler.citedItems = [citedOne, citedAndOpenOne];
		});

		after(function () {
			SearchHandler.openItems = [];
			SearchHandler.selectedItems = [];
		});

		it("should perform search in list mode", async function () {
			await IOManager.toggleDialogMode("list");

			// Wait for search triggered after switching dialog modes to finish
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			// Re-set cached items right before search to guard against
			// the window focus handler clearing them
			SearchHandler.selectedItems = [selectedOne, selectedTwo, selectedAndOpenOne];
			SearchHandler.openItems = [openOne, openTwo, selectedAndOpenOne, citedAndOpenOne];
			SearchHandler.citedItems = [citedOne, citedAndOpenOne];
			// Search for "one"
			await dialog.currentLayout.search("one", { skipDebounce: true });
			// Selected items should have "one_selected" but not "one_selected_open", since it is open
			let selectedIDs = SearchHandler.results.selected.map(item => item.id);
			assert.sameMembers(selectedIDs, [selectedOne.id]);
			// Open items should have "one_open", "one_selected_open", and "one_open_cited"
			let openIDs = SearchHandler.results.open.map(item => item.id);
			assert.sameMembers(openIDs, [openOne.id, selectedAndOpenOne.id, citedAndOpenOne.id]);
			// Cited items should have "one_cited"
			let citedIDs = SearchHandler.results.cited.map(item => item.id);
			assert.sameMembers(citedIDs, [citedOne.id]);
			// Library items should have "one_library" but not "two_library", "one_cited", or "one_open_cited"
			let libraryIDs = SearchHandler.results.found.map(item => item.id);
			assert.include(libraryIDs, libraryOne.id);
			assert.notInclude(libraryIDs, libraryTwo.id);
			assert.notInclude(libraryIDs, citedOne.id);
			// Make sure actual nodes for search matches are rendered
			let expectedItemCardIDs = [...selectedIDs, ...openIDs, ...citedIDs, ...libraryIDs];
			for (let itemID of expectedItemCardIDs) {
				let node = dialog.document.querySelector(`.item[id="${itemID}"]`);
				assert.isOk(node);
			}
		});

		it("should perform search in library mode", async function () {
			await IOManager.toggleDialogMode("library");

			// Wait for search triggered after switching dialog modes to finish
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			// Re-set cached items right before search to guard against
			// the window focus handler clearing them
			SearchHandler.selectedItems = [selectedOne, selectedTwo, selectedAndOpenOne];
			SearchHandler.openItems = [openOne, openTwo, selectedAndOpenOne, citedAndOpenOne];
			SearchHandler.citedItems = [citedOne, citedAndOpenOne];
			// Search for "one"
			await dialog.currentLayout.search("one", { skipDebounce: true });
			// Selected items should have "one_selected" but not "one_selected_open", since it is open
			let selectedIDs = SearchHandler.results.selected.map(item => item.id);
			assert.sameMembers(selectedIDs, [selectedOne.id]);
			// Open items should have "one_open", "one_selected_open", and "one_open_cited"
			let openIDs = SearchHandler.results.open.map(item => item.id);
			assert.sameMembers(openIDs, [openOne.id, selectedAndOpenOne.id, citedAndOpenOne.id]);
			// Cited items should have "one_cited"
			let citedIDs = SearchHandler.results.cited.map(item => item.id);
			assert.sameMembers(citedIDs, [citedOne.id]);
			// In library mode, library is searched via itemTree, so this should be empty
			assert.equal(SearchHandler.results.found.length, 0);
			// Make sure actual nodes for search matches are rendered
			let expectedItemCardIDs = [...selectedIDs, ...openIDs, ...citedIDs];
			for (let itemID of expectedItemCardIDs) {
				let node = dialog.document.querySelector(`.item[id="${itemID}"]`);
				assert.isOk(node);
			}
		});

		it("should sort libraries in list mode by cited count, with user library first and others alphabetical on tie", async function () {
			let gammaGroup = await createGroup({ name: "gamma_group" });
			let betaGroup = await createGroup({ name: "beta_group" });
			let alphaGroup = await createGroup({ name: "alpha_group" });

			// One search-matching item per library
			let userItem = await createDataObject('item', { title: "libsort_user" });
			let gammaItem = await createDataObject('item', { title: "libsort_gamma", libraryID: gammaGroup.libraryID });
			let betaItem = await createDataObject('item', { title: "libsort_beta", libraryID: betaGroup.libraryID });
			let alphaItem = await createDataObject('item', { title: "libsort_alpha", libraryID: alphaGroup.libraryID });
			// Cited item with a title that doesn't match the search query, so it
			// isn't removed from results.found by deduplication. Goes in gamma_group
			// so that group has a higher cited count than the rest.
			let citedItem = await createDataObject('item', { title: "cited_item", libraryID: gammaGroup.libraryID });

			io.getItems = async () => [citedItem];
			io.isAllCitedDataLoaded = true;

			await IOManager.toggleDialogMode("list");
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}

			SearchHandler.selectedItems = [];
			SearchHandler.openItems = [];
			// Reset so refreshCitedItems re-fetches via io.getItems and
			// populates citedItemCountsByLibrary
			SearchHandler.citedItems = null;
			SearchHandler.citedItemCountsByLibrary = {};
			await SearchHandler.refreshCitedItems();

			await dialog.currentLayout.search("libsort", { skipDebounce: true });

			let libraryGroupKeys = SearchHandler.getOrderedSearchResultGroups()
				.filter(g => g.isLibrary)
				.map(g => g.key);

			// Expected order:
			//   1. gamma_group  -- only library with a cited item (cited count wins)
			//   2. user library -- userLibraryID wins ties over other libraries
			//   3. alpha_group -- alphabetical fallback among remaining libraries
			//   4. beta_group
			assert.deepEqual(libraryGroupKeys, [
				gammaGroup.libraryID,
				userItem.libraryID,
				alphaGroup.libraryID,
				betaGroup.libraryID
			]);

			// Reset cited state so subsequent tests aren't affected
			SearchHandler.citedItems = [];
			SearchHandler.citedItemCountsByLibrary = {};

			io.getItems = () => [];
			delete io.isAllCitedDataLoaded;
		});

		it("should include items open in reader tabs in every main window in open items", async function () {
			let tabItem = await createDataObject('item');
			let tabAttachment = await importPDFAttachment(tabItem);
			let windowItem = await createDataObject('item');
			let windowAttachment = await importPDFAttachment(windowItem);

			let tabReader = await Zotero.Reader.open(tabAttachment.id, null, { openInBackground: true });
			let windowReader = await Zotero.Reader.open(windowAttachment.id, null, { openInWindow: true });
			let readerWin = windowReader._window;
			try {
				await tabReader._initPromise;
				await windowReader._initPromise;
				assert.notEqual(readerWin, win);
				assert.includeMembers(await SearchHandler._getOpenTabItems(), [tabItem, windowItem]);
			}
			finally {
				readerWin.close();
				win.Zotero_Tabs.close(tabReader.tabID);
				SearchHandler.clearNonLibraryItemsCache();
			}
		});
	});

	describe("Dialog loading", function () {
		let newDialog;

		after(() => {
			newDialog.close();
		});

		it("the dialog should be interactable even if io functions are not loaded", async function () {
			let io = {
				accept() {},
				cancel() {},
				sortable: true,
				citation: {
					citationItems: [],
					properties: {
						unsorted: false,
					}
				},
				// allCitedDataLoadedPromise is what citation dialog checks
				// but make all functions unresolved promises just to be sure
				sort() {
					return new Zotero.Promise(() => {});
				},
				getItems() {
					return new Zotero.Promise(() => {});
				},
				preview: () => {},
				allCitedDataLoadedPromise: new Zotero.Promise(() => {}),
			};

			let newDialogPromise = waitForWindow("chrome://zotero/content/integration/citationDialog.xhtml");
			Services.ww.openWindow(null, "chrome://zotero/content/integration/citationDialog.xhtml", "", "", io);
			newDialog = await newDialogPromise;

			while (!newDialog.DIALOG_STATE.loaded || newDialog.SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			let item = await createDataObject('item', { title: "test" });
			await newDialog.IOManager.addItemsToCitation([item]);
			// verify that the new bubbles was added
			let addedBubble = newDialog.document.querySelector(".bubble");
			assert.isOk(addedBubble);
		});
	});

	describe("Add Note", function () {
		let item, note;

		before(async function () {
			item = await createDataObject('item', { title: "result" });
			note = await createDataObject('item', { itemType: 'note' });
			note.setNote("result");
			await note.saveTx();

			await IOManager.toggleDialogMode("list");

			// Wait for search triggered after switching dialog modes to finish
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			// Search for "result"
			await dialog.currentLayout.search("result", { skipDebounce: true });
		});
		it("should switch dialog from add/edit citation to add note", async function () {
			// Start from Add/Edit Citation type
			await dialog.setDialogType("citation");
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}

			// Before switching to add-note, note should not appear in search results
			let results = dialog.SearchHandler.getOrderedSearchResultGroups()[0].group;
			assert.notIncludeMembers(results, [note]);

			// Switch to add-note type
			await dialog.setDialogType("add-note");
			assert.equal(dialog.DIALOG_STATE.type, "add-note");
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}

			// After switching to add-note, the note must appear in search results
			results = dialog.SearchHandler.getOrderedSearchResultGroups()[0].group;
			assert.includeMembers(results, [note]);
			// And it's node is rendered
			let noteNode = dialog.document.querySelector(`.item[id="${note.id}"]`);
			assert.isOk(noteNode);
		});

		it("should switch dialog from add note to add/edit citation", async function () {
			// Start from Add Note type
			await dialog.setDialogType("citation");
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}

			// Before switching to add/edit citation, item should not appear in search results
			assert.equal(dialog.DIALOG_STATE.type, "citation");
			let results = dialog.SearchHandler.getOrderedSearchResultGroups()[0].group;

			// Switch to add/edit citation
			await dialog.setDialogType("citation");
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}

			// Item must now appear in search results
			results = dialog.SearchHandler.getOrderedSearchResultGroups()[0].group;
			assert.includeMembers(results, [item]);
			// Item node must be rendered
			let itemNode = dialog.document.querySelector(`.item[id="${item.id}"]`);
			assert.isOk(itemNode);
		});

		it("should not display empty note child rows", async function () {
			await dialog.setDialogType("add-note");
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			await IOManager.toggleDialogMode("library");
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}

			let parentItem = await createDataObject('item', { title: "parent_with_notes" });
			let noteWithContent = await createDataObject('item', {
				itemType: 'note',
				parentID: parentItem.id
			});
			noteWithContent.setNote('<p>Some note content</p>');
			await noteWithContent.saveTx();

			let emptyNote = await createDataObject('item', {
				itemType: 'note',
				parentID: parentItem.id
			});
			await emptyNote.saveTx();

			// Refresh itemTree
			await dialog.libraryLayout.search("", { skipDebounce: true });

			// The empty note should not be among the itemTree rows
			let emptyNoteRowIndex = dialog.libraryLayout.itemsView.getRowIndexByID(emptyNote.id);
			assert.isFalse(emptyNoteRowIndex);

			// The note with content should be present
			let noteRowIndex = dialog.libraryLayout.itemsView.getRowIndexByID(noteWithContent.id);
			assert.isOk(noteRowIndex !== false);

			await parentItem.eraseTx();
		});

		it("should include notes open in tabs in open items", async function () {
			await dialog.setDialogType("add-note");
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}

			// Open the note in a tab in the main window
			let win = Zotero.getMainWindow();
			await Zotero.Notes.open(note.id, undefined, { openInBackground: true });
			let tabID = win.Zotero_Tabs.getTabIDByItemID(note.id);

			// Re-fetch open items
			SearchHandler.setSearchValue("");
			SearchHandler.clearNonLibraryItemsCache();
			await SearchHandler.refreshSelectedAndOpenItems();
			win.Zotero_Tabs.close(tabID);

			assert.includeMembers(SearchHandler.results.open, [note]);
		});
	});


	describe("Add annotations dialog", function () {
		let parentItem, attachment, highlightAnnotation, underlineAnnotation;

		before(async function () {
			// Create items and annotations
			parentItem = await createDataObject('item', { title: "parent_item_with_annotations" });
			parentItem.setCreators([
				{
					firstName: "First_One",
					lastName: "Last_One",
					creatorType: "author"
				}
			]);
			await parentItem.saveTx();
			attachment = await importFileAttachment('test.pdf', { parentID: parentItem.id });

			highlightAnnotation = await createAnnotation('highlight', attachment);
			highlightAnnotation.annotationText = 'highlighted text';
			highlightAnnotation.annotationComment = 'highlight comment';
			highlightAnnotation.annotationPageLabel = '5';
			await highlightAnnotation.saveTx();

			underlineAnnotation = await createAnnotation('underline', attachment);
			underlineAnnotation.annotationText = 'underlined text';
			underlineAnnotation.annotationComment = 'underline';
			underlineAnnotation.annotationPageLabel = '7';
			await underlineAnnotation.saveTx();
		});

		beforeEach(async function () {
			await dialog.setDialogType("annotations");

			dialog.CitationDataManager.items = [];
			dialog.IOManager.updateBubbleInput();
			// Reset search
			await dialog.currentLayout.search("", { skipDebounce: true });
			
			// Wait for any ongoing search to complete
			while (SearchHandler.searching) {
				await Zotero.Promise.delay(10);
			}
			dialog.IOManager._lastClickTime = null;
		});

		after(function () {
			dialog.close();
			win.close();
		});

		it("should bubbleize selected annotations", async function () {
			// Pretend that highlight annotation is selected
			SearchHandler.results.selectedAnnotations = [highlightAnnotation];
			await dialog.currentLayout.refreshItemsList();

			// Click on selected annotation
			dialog.document.querySelector(`.item[id="${highlightAnnotation.id}"]`).click();
			await Zotero.Promise.delay();
			// Expect that it becomes a bubble
			let bubbles = dialog.document.querySelector("bubble-input").getAllBubbles();
			assert.equal(bubbles.length, 1);
			assert.equal(bubbles[0].textContent, `Last_One “highlighted text”`);
		});

		it("should carry annotations over as cited parent items when switching to citation mode", async function () {
			// Second annotation on the same page as the highlight, to be merged with it
			let samePageAnnotation = await createAnnotation('highlight', attachment);
			samePageAnnotation.annotationPageLabel = '5';
			await samePageAnnotation.saveTx();
			// Annotation of a standalone attachment has no item to cite
			let standaloneAttachment = await importFileAttachment('test.pdf');
			let standaloneAnnotation = await createAnnotation('highlight', standaloneAttachment);
			await standaloneAnnotation.saveTx();

			let waitForSearch = async () => {
				while (SearchHandler.searching) {
					await Zotero.Promise.delay(10);
				}
			};
			try {
				await IOManager.addItemsToCitation([highlightAnnotation, underlineAnnotation, samePageAnnotation, standaloneAnnotation]);
				assert.equal(CitationDataManager.items.length, 4);
				await dialog.setDialogType("citation");
				await waitForSearch();

				// Annotations become their parent item with page locators
				let citationItems = CitationDataManager.items
					.map(bubbleItem => bubbleItem.getCitationItem())
					.sort((a, b) => a.locator - b.locator);
				assert.deepEqual(citationItems, [
					{ id: parentItem.id, locator: '5', label: 'page' },
					{ id: parentItem.id, locator: '7', label: 'page' }
				]);
				let bubbles = dialog.document.querySelector("bubble-input").getAllBubbles();
				assert.equal(bubbles.length, 2);
				assert.isFalse(dialog.document.getElementById("accept-button").disabled);
				// Focus is placed into the last input
				let inputs = [...dialog.document.querySelectorAll("bubble-input .input")];
				assert.equal(dialog.document.activeElement, inputs[inputs.length - 1]);
				// The parent item's row is highlighted in the rebuilt itemTree
				while (dialog.currentLayout.itemsView.getRowIndexByID(parentItem.id) === false) {
					await Zotero.Promise.delay(10);
				}
				assert.isTrue(dialog.currentLayout.itemsView._highlightedRows.has(parentItem.id));
			}
			finally {
				await samePageAnnotation.eraseTx();
				await standaloneAttachment.eraseTx();
				// Go back to the annotations dialog type and wait for the rebuilt itemTree to load
				await dialog.setDialogType("annotations");
				await waitForSearch();
				while (dialog.currentLayout.itemsView.getRowIndexByID(parentItem.id) === false) {
					await Zotero.Promise.delay(10);
				}
			}
		});

		it("should merge all neighboring inputs when bubbles are replaced", async function () {
			await IOManager.addItemsToCitation([highlightAnnotation, underlineAnnotation]);
			let bubbleInput = dialog.document.getElementById("bubble-input");
			let inputs = [...bubbleInput.querySelectorAll(".input")];
			assert.equal(inputs.length, 3);
			inputs[0].value = "one";
			inputs[1].value = "two";
			inputs[2].value = "three";

			// Replace all bubbles, which leaves the three inputs next to each other
			CitationDataManager.items = CitationDataManager.buildParentCitationBubbleItems();
			IOManager.updateBubbleInput();

			// There must be exactly one input between bubbles, with all values combined
			let nodes = [...bubbleInput.querySelector(".body").children];
			assert.equal(nodes.filter(node => node.classList.contains("bubble")).length, 2);
			assert.equal(nodes.filter(node => node.classList.contains("input")).length, 3);
			for (let i = 1; i < nodes.length; i++) {
				assert.notEqual(nodes[i].classList.contains("input"), nodes[i - 1].classList.contains("input"));
			}
			assert.equal(nodes[0].value, "one two three");
		});

		it("should select itemTree row on click of selected non-annotation item", async function () {
			// Pretend that highlight annotation is selected
			SearchHandler.results.selectedItems = [parentItem];
			await dialog.currentLayout.refreshItemsList();

			// Due to some kind of race condition with itemTree loading in tests,
			// sometimes _itemTreeLoadingDeferred won't be resolved.
			// This ensures collectionTree.selectItems doesn't get stuck.
			dialog.libraryLayout.itemsView._itemTreeLoadingDeferred.resolve();
			// Click on selected item
			dialog.document.querySelector(`.item[id="${parentItem.id}"]`).click();
			await Zotero.Promise.delay();
			// Expect that itemTree row is selected and itemTree is focused
			assert.equal(dialog.libraryLayout.itemsView.getSelectedItems(true)[0], parentItem.id);
			assert.equal(dialog.document.activeElement.id, "item-tree-citationDialog-default");
		});

		it("should display selected items and selected annotations in separate decks", async function () {
			SearchHandler.results.selectedAnnotations = [highlightAnnotation];
			SearchHandler.results.selectedItems = [parentItem];

			await dialog.currentLayout.refreshItemsList();

			let selectedAnnotationsDeck = dialog.document.getElementById("library-selectedAnnotations-items");
			let selectedItemsDeck = dialog.document.getElementById("library-selectedItems-items");
			assert.equal(selectedAnnotationsDeck.querySelectorAll(".item").length, 1);
			assert.equal(selectedAnnotationsDeck.querySelector(".item").id, highlightAnnotation.id);
			assert.equal(selectedItemsDeck.querySelectorAll(".item").length, 1);
			assert.equal(selectedItemsDeck.querySelector(".item").id, parentItem.id);
		});

		it("should only include selected/open items that have annotations", async function () {
			// 2 top-level items, one attachment per each item, no annotations
			let itemNoAnnotations1 = await createDataObject('item', { title: "item_no_annotations_1" });
			let itemNoAnnotations2 = await createDataObject('item', { title: "item_no_annotations_2" });
			
			await importFileAttachment('test.pdf', { parentID: itemNoAnnotations1.id });
			await importFileAttachment('test.pdf', { parentID: itemNoAnnotations2.id });

			// 2 more top-level items, one attachment per each item, one annotation per attachment
			let itemWithAnnotations1 = await createDataObject('item', { title: "item_with_annotations_1" });
			let itemWithAnnotations2 = await createDataObject('item', { title: "item_with_annotations_2" });

			let attachmentWithAnnotations1 = await importFileAttachment('test.pdf', { parentID: itemWithAnnotations1.id });
			let attachmentWithAnnotations2 = await importFileAttachment('test.pdf', { parentID: itemWithAnnotations2.id });

			await createAnnotation('highlight', attachmentWithAnnotations1);
			await createAnnotation('highlight', attachmentWithAnnotations2);

			// Pretend that these are selected/opened items
			let selectedStub = sinon.stub(SearchHandler, "_getSelectedLibraryItems");
			let selectedWithAnnotations = SearchHandler.keepItemsWithAnnotations([itemNoAnnotations1, itemWithAnnotations1]);
			selectedStub.returns(selectedWithAnnotations);
			let openStub = sinon.stub(SearchHandler, "_getOpenTabItems");
			let openWithAnnotations = SearchHandler.keepItemsWithAnnotations([itemNoAnnotations2, itemWithAnnotations2]);
			openStub.resolves(openWithAnnotations);

			// Clear the cache so that selected/open items are re-freshed
			// using the stubs below
			SearchHandler.selectedItems = null;
			SearchHandler.openItems = null;
			
			// Refresh all items
			await SearchHandler.refreshSelectedAndOpenItems();

			// Restore all stubs
			selectedStub.restore();
			openStub.restore();

			// Only 2 items with annotations should be included in the results
			assert.sameMembers(SearchHandler.results.selected, [itemWithAnnotations1]);
			assert.sameMembers(SearchHandler.results.open, [itemWithAnnotations2]);
		});

		it("should display all selected annotations in side pane", async function () {
			// Actual annotations are selected
			await dialog.currentLayout.itemsView.selectItems([highlightAnnotation.id, underlineAnnotation.id]);
			let annotationPreviews = dialog.document.querySelectorAll("#annotations-list annotation-row");
			assert.equal(annotationPreviews.length, 2);
			let annotationRowIDs = [annotationPreviews[0]._annotation.id, annotationPreviews[1]._annotation.id];
			assert.sameMembers(annotationRowIDs, [highlightAnnotation.id, underlineAnnotation.id]);

			// A top-level item is selected
			await dialog.currentLayout.itemsView.selectItems([parentItem.id]);
			annotationPreviews = dialog.document.querySelectorAll("#annotations-list annotation-row");
			assert.equal(annotationPreviews.length, 2);
			annotationRowIDs = [annotationPreviews[0]._annotation.id, annotationPreviews[1]._annotation.id];
			assert.sameMembers(annotationRowIDs, [highlightAnnotation.id, underlineAnnotation.id]);
		});

		it("should display preview popup on bubble click", async function () {
			await dialog.IOManager.addItemsToCitation([highlightAnnotation]);
			let bubble = dialog.document.querySelector("bubble-input .bubble");
			let popup = dialog.document.getElementById("itemDetails");

			let popupOpenPromise = popup.state == "open"
				? Promise.resolve()
				: waitForDOMEvent(popup, "popupshown");
			bubble.click();
			await popupOpenPromise;
			assert.equal(popup.state, "open");

			// make sure the annotation-row preview is visible in the popup
			let annotationPreview = popup.querySelector("annotation-row");
			assert.isOk(annotationPreview);
			assert.notOk(annotationPreview.closest("[hidden]"));
		});

		it("should not display note child rows", async function () {
			let note = await createDataObject('item', {
				itemType: 'note',
				parentID: parentItem.id
			});
			note.setNote('<p>Test note content</p>');
			await note.saveTx();

			// Refresh itemTree
			await dialog.libraryLayout.search("", { skipDebounce: true });

			// Check that the note is not among the itemTree rows
			let noteRowIndex = dialog.libraryLayout.itemsView.getRowIndexByID(note.id);
			assert.isFalse(noteRowIndex);

			await note.eraseTx();
		});
	});

	describe("Helpers.extractLocator", function () {
		let locator;
		describe("Invalid locators", function () {
			it("has no locator label with numeric locator value", function () {
				locator = dialog.Helpers.extractLocator('history of the US 10-15');
				assert.isNull(locator);
				locator = dialog.Helpers.extractLocator('10-15');
				assert.isNull(locator);
			});

			it("has no locator label with textual locator value", function () {
				locator = dialog.Helpers.extractLocator('history of the US "test"');
				assert.isNull(locator);
				locator = dialog.Helpers.extractLocator('"test"');
				assert.isNull(locator);
			});
			
			it("has no quotes around textual locator value", function () {
				locator = dialog.Helpers.extractLocator('history of the US chapter something');
				assert.isNull(locator);
				locator = dialog.Helpers.extractLocator('chapter search query');
				assert.isNull(locator);
			});
			
			it("has no locator value", function () {
				locator = dialog.Helpers.extractLocator('history of the US p');
				assert.isNull(locator);
				locator = dialog.Helpers.extractLocator('page');
				assert.isNull(locator);
			});
			
			it("has textual locator value that does not follow locator label", function () {
				locator = dialog.Helpers.extractLocator('history of the US note blank "testing"');
				assert.isNull(locator);
			});
			
			it("has numeric locator value that does not follow locator label", function () {
				locator = dialog.Helpers.extractLocator('history of the US p blank 11-12');
				assert.isNull(locator);
			});
			
			it("has textual locator value not in the end of the string", function () {
				locator = dialog.Helpers.extractLocator('history of the US chapter "some quotations" some more text');
				assert.isNull(locator);
			});
			
			it("has numeric locator value not in the end of the string", function () {
				locator = dialog.Helpers.extractLocator('history of the US page 10-15 some more text');
				assert.isNull(locator);
			});

			it("is an invalid special page locator with a colon in the middle", function () {
				locator = dialog.Helpers.extractLocator('history of the US: 10 something else');
				assert.isNull(locator);
			});

			it("is an invalid special page locator with a colon and non-numeric value", function () {
				locator = dialog.Helpers.extractLocator('history of the US:"not a locator"');
				assert.isNull(locator);
			});
		});

		describe("Valid locator labels", function () {
			it("is a valid numeric locator by itself", function () {
				let locators = [
					'line 10-15',
					'line10-15',
					'l. 10-15',
					'l.10-15',
					'l    10-15',
					' l10-15'
				];
				for (let locatorString of locators) {
					let locator = dialog.Helpers.extractLocator(locatorString);
					assert.isOk(locator);
					assert.equal(locator.label, 'line');
					assert.equal(locator.locator, '10-15');
					assert.equal(locator.onlyLocator, true);
					assert.equal(locator.fullLocatorString, locatorString.trim());
				}
			});

			it("is a valid textual locator by itself", function () {
				let locators = [
					'note "this is a note"',
					'note"this is a note"',
					'n. "this is a note"',
					'n."this is a note"',
					'n    "this is a note"',
					' n"this is a note"'
				];
				
				for (let locatorString of locators) {
					let locator = dialog.Helpers.extractLocator(locatorString);
					assert.isOk(locator);
					assert.equal(locator.label, 'note');
					assert.equal(locator.locator, 'this is a note');
					assert.equal(locator.onlyLocator, true);
					assert.equal(locator.fullLocatorString, locatorString.trim());
				}
			});

			it("is a valid numeric locator with other text", function () {
				let locators = [
					{ str: 'history of the US page 10-15', locatorStr: 'page 10-15' },
					{ str: 'history of the US page10-15', locatorStr: 'page10-15' },
					{ str: 'history of the US p. 10-15', locatorStr: 'p. 10-15' },
					{ str: 'history of the US p.10-15', locatorStr: 'p.10-15' },
					{ str: 'history of the US p    10-15', locatorStr: 'p    10-15' },
					{ str: 'history of the US  p10-15', locatorStr: 'p10-15' }
				];
				
				for (let locatorObj of locators) {
					let locator = dialog.Helpers.extractLocator(locatorObj.str);
					assert.isOk(locator);
					assert.equal(locator.label, 'page');
					assert.equal(locator.locator, '10-15');
					assert.equal(locator.onlyLocator, false);
					assert.equal(locator.fullLocatorString, locatorObj.locatorStr);
				}
			});

			it("is a valid textual locator with other text", function () {
				let locators = [
					{ str: 'history of the US chapter  "one and two"', locatorStr: 'chapter  "one and two"' },
					{ str: 'history of the US chapter"one and two"', locatorStr: 'chapter"one and two"' },
					{ str: 'history of the US chap. "one and two"', locatorStr: 'chap. "one and two"' },
					{ str: 'history of the US chap."one and two"', locatorStr: 'chap."one and two"' },
					{ str: 'history of the US chap    "one and two"', locatorStr: 'chap    "one and two"' },
					{ str: 'history of the US chap"one and two"', locatorStr: 'chap"one and two"' }
				];
				
				for (let locatorObj of locators) {
					let locator = dialog.Helpers.extractLocator(locatorObj.str);
					assert.isOk(locator);
					assert.equal(locator.label, 'chapter');
					assert.equal(locator.locator, 'one and two');
					assert.equal(locator.onlyLocator, false);
					assert.equal(locator.fullLocatorString, locatorObj.locatorStr);
				}
			});

			it("is a valid special page locator with a colon and a query before it", function () {
				let locator = dialog.Helpers.extractLocator('history of the US: 10-15');
				assert.isOk(locator);
				assert.equal(locator.label, 'page');
				assert.equal(locator.locator, '10-15');
				assert.equal(locator.onlyLocator, false);
				assert.equal(locator.fullLocatorString, ': 10-15');
			});

			it("is a valid special page locator with a colon and no query before it", function () {
				let locator = dialog.Helpers.extractLocator(':10');
				assert.isOk(locator);
				assert.equal(locator.label, 'page');
				assert.equal(locator.locator, '10');
				assert.equal(locator.onlyLocator, true);
				assert.equal(locator.fullLocatorString, ':10');
			});
		});
	});

	describe("SearchHandler.cleanSearchQuery", function () {
		it("should not override numeric locator in the end of the string", function () {
			let query = 'US history p10-15';
			let cleanedQuery = dialog.SearchHandler.cleanSearchQuery(query);
			assert.equal(cleanedQuery, query);
		});
	});
});
