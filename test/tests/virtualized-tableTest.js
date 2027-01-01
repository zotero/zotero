/* global assert, describe, it, before, beforeEach, after, afterEach, sinon, loadZoteroPane, selectLibrary,
	createDataObject, waitForItemsLoad, importFileAttachment, createAnnotation */
"use strict";

describe("VirtualizedTable", function () {
	let win, zp, itemsView;

	before(async function () {
		win = await loadZoteroPane();
		zp = win.ZoteroPane;
	});

	beforeEach(async function () {
		await selectLibrary(win);
		itemsView = zp.itemsView;
		await createDataObject('item');
		await waitForItemsLoad(win);
	});

	after(function () {
		win.close();
	});

	describe("#selectEventsSuppressed", function () {
		it("should not trigger updates when set to false repeatedly", function () {
			let selection = itemsView.selection;
			selection.selectEventsSuppressed = false;

			let updateSpy = sinon.spy(selection, '_updateTree');
			let invalidateSpy = sinon.spy(itemsView.tree, 'invalidate');

			try {
				selection.selectEventsSuppressed = false;
				assert.equal(updateSpy.callCount, 0);
				assert.equal(invalidateSpy.callCount, 0);
			}
			finally {
				updateSpy.restore();
				invalidateSpy.restore();
			}
		});

		it("should trigger updates when changed from true to false", function () {
			let selection = itemsView.selection;
			selection.selectEventsSuppressed = true;

			let updateSpy = sinon.spy(selection, '_updateTree');
			let invalidateSpy = sinon.spy(itemsView.tree, 'invalidate');

			try {
				selection.selectEventsSuppressed = false;
				assert.equal(updateSpy.callCount, 1);
				assert.equal(invalidateSpy.callCount, 1);
			}
			finally {
				updateSpy.restore();
				invalidateSpy.restore();
			}
		});
	});

	describe("first column width", function () {
		let originalPrefs, tree;
		let headerWidth = key => tree._topDiv.querySelector('.virtualized-table-header .cell.' + key)
			.getBoundingClientRect().width;

		beforeEach(async function () {
			tree = itemsView.tree;
			originalPrefs = itemsView._getColumnPrefs();
			itemsView._columnPrefs = {
				title: { ordinal: 0, width: 24 },
				year: { ordinal: 1, hidden: false, width: 60 },
				firstCreator: { ordinal: 2, width: 100 }
			};
			await itemsView._resetColumns();
		});

		afterEach(async function () {
			itemsView._columnPrefs = originalPrefs;
			itemsView._storeColumnPrefs(originalPrefs);
			await itemsView._resetColumns();
		});

		it("should preserve text width when moving and resizing a column", async function () {
			assert.equal(headerWidth('year'), 60);
			tree._columns.setOrder(1, 0);
			await new Promise(resolve => tree.forceUpdate(resolve));
			assert.equal(headerWidth('year'), 60 + tree.firstColumnExtraWidth);
			await itemsView._resetColumns();
			assert.equal(headerWidth('year'), 60 + tree.firstColumnExtraWidth);

			// Resizing measures the entire header, including the tree controls.
			tree._columns.onResize({ year: 80 + tree.firstColumnExtraWidth }, true);
			await itemsView._resetColumns();
			assert.equal(headerWidth('year'), 80 + tree.firstColumnExtraWidth);
			tree._columns.setOrder(0, 2);
			await new Promise(resolve => tree.forceUpdate(resolve));
			assert.equal(headerWidth('year'), 80);
			await itemsView._resetColumns();
			assert.equal(headerWidth('year'), 80);
		});

		it("should leave narrow saved widths intact after moving a column away and back", async function () {
			let initialWidth = headerWidth('title');
			tree._columns.setOrder(1, 0);
			await itemsView._resetColumns();
			assert.equal(itemsView._getColumnPrefs().title.width, 24);
			assert.equal(itemsView._getColumnPrefs().year.width, 60);
			tree._columns.setOrder(0, 2);
			await itemsView._resetColumns();
			assert.equal(headerWidth('title'), initialWidth);
			assert.equal(itemsView._getColumnPrefs().title.width, 24);
		});

		it("should account for the first column when toggling its visibility", async function () {
			tree._columns.setOrder(1, 0);
			tree._columns.toggleHidden(0);
			await itemsView._resetColumns();
			tree._columns.toggleHidden(0);
			await itemsView._resetColumns();
			assert.equal(headerWidth('year'), 60 + tree.firstColumnExtraWidth);
			tree._columns.restoreDefaultOrder();
			await itemsView._resetColumns();
			assert.equal(headerWidth('year'), 60);
		});
	});

	describe("VirtualizedTree rendering", function () {
		it("should render tree indentation and ARIA attributes", async function () {
			let parentItem = await createDataObject('item', { title: 'Parent Item' });
			let attachment = await importFileAttachment('test.pdf', { parentItemID: parentItem.id });
			let annotation = await createAnnotation('highlight', attachment);

			await waitForItemsLoad(win);
			await itemsView.selectItem(annotation.id);
			
			let parentIndex = itemsView.getRowIndexByID(parentItem.id);
			let attachmentIndex = itemsView.getRowIndexByID(attachment.id);
			let annotationIndex = itemsView.getRowIndexByID(annotation.id);
			
			let parentNode = itemsView.tree._renderItem(parentIndex);
			let attachmentNode = itemsView.tree._renderItem(attachmentIndex);
			let annotationNode = itemsView.tree._renderItem(annotationIndex);
			
			assert.equal(parentNode.getAttribute('role'), 'treeitem');
			assert.equal(attachmentNode.getAttribute('role'), 'treeitem');
			assert.equal(annotationNode.getAttribute('role'), 'treeitem');
			
			assert.equal(parentNode.getAttribute('aria-level'), '1');
			assert.equal(attachmentNode.getAttribute('aria-level'), '2');
			assert.equal(annotationNode.getAttribute('aria-level'), '3');
			
			assert.equal(parentNode.getAttribute('aria-expanded'), 'true');
			assert.equal(attachmentNode.getAttribute('aria-expanded'), 'true');
			assert.isNull(annotationNode.getAttribute('aria-expanded'));
			
			let getIndent = (node) => parseInt(node.querySelector('.cell-indent').style.paddingInlineStart || 0);
			assert.equal(getIndent(parentNode), 0);
			assert.equal(getIndent(attachmentNode), 16);
			assert.equal(getIndent(annotationNode), 32);
		});
	});
});
