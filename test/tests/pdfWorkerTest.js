describe("Zotero.PDFWorker", function () {
	describe("#getFullText()", function () {
		it("should restart the worker and fail when extraction times out", async function () {
			let item = await importFileAttachment('test.pdf');
			// Start the worker, then make it ignore the next extraction request, as if it hung
			Zotero.PDFWorker._init();
			let hungWorker = Zotero.PDFWorker._worker;
			let postMessage = hungWorker.postMessage.bind(hungWorker);
			let stub = sinon.stub(hungWorker, 'postMessage').callsFake((message, transfer) => {
				if (message.action == 'pdf.getFulltext') {
					return;
				}
				postMessage(message, transfer);
			});
			let terminate = sinon.spy(hungWorker, 'terminate');
			try {
				let e = await getPromiseError(
					Zotero.PDFWorker.getFullText(item.id, null, false, undefined, { timeout: 100 })
				);
				assert.ok(e);
				assert.equal(e.name, 'TimeoutError');
				assert.isTrue(terminate.calledOnce);
				assert.notStrictEqual(Zotero.PDFWorker._worker, hungWorker);
			}
			finally {
				stub.restore();
				terminate.restore();
			}

			// The next request starts a new worker and succeeds
			let { text } = await Zotero.PDFWorker.getFullText(item.id, null);
			assert.isAbove(text.length, 0);
			assert.ok(Zotero.PDFWorker._worker);
			assert.notStrictEqual(Zotero.PDFWorker._worker, hungWorker);
		});

		it("should keep the worker when extraction finishes within the timeout", async function () {
			let item = await importFileAttachment('test.pdf');
			Zotero.PDFWorker._init();
			let worker = Zotero.PDFWorker._worker;
			let { text } = await Zotero.PDFWorker.getFullText(
				item.id, null, false, undefined, { timeout: 60 * 1000 }
			);
			assert.isAbove(text.length, 0);
			assert.strictEqual(Zotero.PDFWorker._worker, worker);
		});
	});
});
