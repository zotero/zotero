/* global describe, it, beforeEach, afterEach, assert, loadWindow */

describe("Feed Settings", function () {
	let win, data;

	beforeEach(async function () {
		data = { url: "https://example.com/feed", urlIsValid: true, title: "Test" };
		win = await loadWindow("chrome://zotero/content/feedSettings.xhtml", data);
	});

	afterEach(function () {
		if (win && !win.closed) {
			win.close();
		}
	});

	it("should keep the dialog open until all intervals are positive integers", function () {
		let doc = win.document;
		let dialog = doc.querySelector("dialog");
		let original = { ...data };
		doc.getElementById("feed-title").value = "Edited";
		for (let id of ["feed-cleanupReadAfter", "feed-cleanupUnreadAfter", "feed-ttl"]) {
			let input = doc.getElementById(id);
			for (let value of ["0", "-1", "0.5", "1.5", "1e21"]) {
				input.value = value;
				assert.isFalse(dialog.acceptDialog(), `${id} = ${value}`);
				assert.deepEqual(data, original);
			}
			input.value = "1";
		}
		assert.isFalse(doc.getElementById("advanced-options-togglable").hidden);
		doc.getElementById("feed-cleanupUnreadAfter").value = "1e2";
		assert.isTrue(dialog.acceptDialog());
		assert.strictEqual(data.cleanupReadAfter, 1);
		assert.strictEqual(data.cleanupUnreadAfter, 100);
		assert.strictEqual(data.ttl, 60);
	});

	it("should use the configured defaults for empty fields", function () {
		let doc = win.document;
		doc.getElementById("feed-cleanupReadAfter").value = "";
		doc.getElementById("feed-cleanupUnreadAfter").value = "";
		doc.getElementById("feed-ttl").value = "";
		assert.isTrue(doc.querySelector("dialog").acceptDialog());
		assert.strictEqual(data.cleanupReadAfter,
			Zotero.Prefs.get("feeds.defaultCleanupReadAfter"));
		assert.strictEqual(data.cleanupUnreadAfter,
			Zotero.Prefs.get("feeds.defaultCleanupUnreadAfter"));
		assert.strictEqual(data.ttl, Zotero.Prefs.get("feeds.defaultTTL") * 60);
	});
});
