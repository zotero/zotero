describe("Scaffold", function () {
	const { HttpServer } = ChromeUtils.importESModule("chrome://remote/content/server/httpd.sys.mjs");
	const { Downloads } = ChromeUtils.importESModule("resource://gre/modules/Downloads.sys.mjs");

	var httpd;
	var port = 16214;
	var baseURL = `http://127.0.0.1:${port}/`;
	var win;
	var translatorsDir;

	before(async function () {
		httpd = new HttpServer();
		httpd.start(port);
		httpd.registerPathHandler('/download.dat', {
			handle(request, response) {
				response.setHeader('Content-Type', 'application/octet-stream', false);
				response.setStatusLine(null, 200, 'OK');
				response.write('');
			}
		});
		httpd.registerPathHandler('/file.pdf', {
			handle(request, response) {
				response.setHeader('Content-Type', 'application/pdf', false);
				response.setStatusLine(null, 200, 'OK');
				response.write('%PDF-1.4\n%%EOF\n');
			}
		});
		httpd.registerPathHandler('/embed.html', {
			handle(request, response) {
				response.setHeader('Content-Type', 'text/html', false);
				response.setStatusLine(null, 200, 'OK');
				response.write('<html><body><embed src="/file.pdf" type="application/pdf"></body></html>');
			}
		});

		// Don't show file picker on download - prevents tests from hanging on failure
		Zotero.Prefs.set('browser.download.useDownloadDir', true, true);

		// Skip the translators directory prompt
		translatorsDir = await getTempDirectory();
		Zotero.Prefs.set('scaffold.translatorsDir', translatorsDir);

		win = await loadWindow('chrome://scaffold/content/scaffold.xhtml');
	});

	after(async function () {
		win?.close();
		await new Promise(resolve => httpd.stop(resolve));
		Zotero.Prefs.clear('browser.download.useDownloadDir', true);
		Zotero.Prefs.clear('scaffold.translatorsDir');
	});

	describe("Browser tab", function () {
		var downloadList;
		var downloads;
		var view;

		beforeEach(async function () {
			downloads = [];
			downloadList = await Downloads.getList(Downloads.ALL);
			view = {
				onDownloadAdded(download) {
					downloads.push(download);
				}
			};
			await downloadList.addView(view);
		});

		afterEach(async function () {
			await downloadList.removeView(view);
			for (let download of downloads) {
				await download.finalize(true);
				await downloadList.remove(download);
			}
		});

		async function loadAndWait(path) {
			let browser = win.document.getElementById('browser');
			win.document.getElementById('browser-url').value = baseURL + path;
			await win.Scaffold.loadURLInBrowser();
			// Give any download triggered by the load time to start
			await Zotero.Promise.delay(2000);
			return browser;
		}

		it("should not download a binary file", async function () {
			await loadAndWait('download.dat');
			assert.lengthOf(downloads, 0);
		});

		it("should not download an embedded PDF", async function () {
			let browser = await loadAndWait('embed.html');
			assert.equal(browser.currentURI.spec, baseURL + 'embed.html');
			assert.lengthOf(downloads, 0);
		});
	});
});
