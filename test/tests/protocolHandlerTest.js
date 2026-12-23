function runHandler(url) {
	var [_, extension] = url.match(/^zotero:\/\/([a-z]+)\//);
	var handler = Services.io.getProtocolHandler('zotero').wrappedJSObject;
	var uri = Services.io.newURI(url, null, null);
	return handler._extensions['zotero://' + extension].newChannel(uri);
}

describe("Protocol Handler", function () {
	var win;
	var zp;
	
	before(async function () {
		win = await loadZoteroPane();
		zp = win.ZoteroPane;
	});
	
	after(function () {
		win.close();
	});
	
	describe("zotero://select", function () {
		async function waitForItemSelect(items) {
			if (items instanceof Zotero.Item) {
				items = [items];
			}
			while (true) {
				let selected = zp.getSelectedItems();
				if (selected.every(item => items.includes(item))) {
					return;
				}
				await Zotero.Promise.delay(20);
			}
		}
		
		it("should select an item", async function () {
			var item1 = await createDataObject('item', { title: 'A' });
			var item2 = await createDataObject('item', { title: 'B' });
			runHandler(`zotero://select/library/items/${item1.key}`);
			await waitForItemSelect(item1);
		});
		
		it("should select multiple items", async function () {
			var item1 = await createDataObject('item', { title: 'A' });
			var item2 = await createDataObject('item', { title: 'B' });
			var item3 = await createDataObject('item', { title: 'C' });
			runHandler(`zotero://select/library/items?itemKey=${item1.key},${item2.key}`);
			await waitForItemSelect([item1, item2]);
		});
	});
	
	describe("zotero://report", function () {
		var viewerWin;
		
		afterEach(function () {
			viewerWin?.close();
			viewerWin = null;
		});
		
		// Open a report on an item with an XHTML attachment and a child note linking to it
		async function openReportWithAttachmentLink() {
			var item = await createDataObject('item');
			var path = PathUtils.join(await getTempDirectory(), 'test.xhtml');
			await IOUtils.writeUTF8(
				path,
				'<html xmlns="http://www.w3.org/1999/xhtml"><head><title>Test</title></head><body>'
					+ '<p id="attachment">Test</p>'
					+ '<script>document.documentElement.setAttribute("data-ran", "true");</script>'
					+ '</body></html>'
			);
			var attachment = await Zotero.Attachments.importFromFile({
				file: path,
				parentItemID: item.id,
				contentType: 'application/xhtml+xml'
			});
			var attachmentURL = `zotero://attachment/library/items/${attachment.key}`;
			var note = new Zotero.Item('note');
			note.parentID = item.id;
			note.setNote(`<p><a href="${attachmentURL}"><strong>Link</strong></a></p>`);
			await note.saveTx();
			
			viewerWin = Zotero.openInViewer(
				`zotero://report/library/items?itemKey=${item.key}`,
				{ allowJavaScript: false }
			);
			await waitForDOMEvent(viewerWin, 'load');
			var browser = viewerWin.document.querySelector('browser');
			await waitForElement(browser, 'ul.report strong');
			return { browser, attachmentURL };
		}
		
		async function waitForElement(browser, selector) {
			while (!browser.contentDocument?.querySelector(selector)) {
				await delay(10);
			}
		}
		
		it("should open a link with nested markup externally", async function () {
			var { browser, attachmentURL } = await openReportWithAttachmentLink();
			var launched = new Promise((resolve) => {
				sinon.stub(Zotero, 'launchURL').callsFake(resolve);
			});
			try {
				browser.contentDocument.querySelector('strong').click();
				assert.equal(await launched, attachmentURL);
			}
			finally {
				Zotero.launchURL.restore();
			}
		});
		
		it("shouldn't run scripts or grant privileges in an attachment loaded from a report", async function () {
			var { browser, attachmentURL } = await openReportWithAttachmentLink();
			assert.isFalse(browser.contentPrincipal.isSystemPrincipal);
			browser.contentWindow.location.href = attachmentURL;
			await waitForElement(browser, '#attachment');
			assert.isFalse(browser.contentPrincipal.isSystemPrincipal);
			assert.isFalse(browser.contentDocument.documentElement.hasAttribute('data-ran'));
		});
	});
});
