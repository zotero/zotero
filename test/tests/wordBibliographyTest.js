describe("Word bibliography XML", function () {
	const { mergeWordBibliography, exportWordBibliography } = ChromeUtils.importESModule(
		"chrome://zotero/content/modules/wordBibliography.mjs"
	);
	const NS = "http://schemas.openxmlformats.org/officeDocument/2006/bibliography";
	const guid = "{12345678-1234-1234-1234-123456789012}";
	let win;

	before(async function () {
		win = await loadZoteroPane();
	});

	after(function () {
		win?.close();
	});

	function parse(xml) {
		const doc = new win.DOMParser().parseFromString(xml, "application/xml");
		assert.equal(doc.documentElement.namespaceURI, NS);
		assert.equal(doc.documentElement.localName, "Sources");
		return doc;
	}

	function value(source, field) {
		return source.getElementsByTagNameNS(NS, field)[0]?.textContent;
	}

	it("should export escaped metadata, journal fields, dates and personal names", function () {
		let xml = mergeWordBibliography(null, [{
			guid,
			data: {
				itemType: "journalArticle",
				title: 'R&D <AI> "🦋"',
				publicationTitle: "Journal of Science",
				DOI: "10.1234/example",
				url: "https://example.org/?a=1&b=2",
				volume: "4",
				issue: "2",
				pages: "12–15",
				creators: [
					{ creatorType: "author", firstName: "Ana", lastName: "García" },
					{ creatorType: "author", firstName: "Robert", lastName: "Smith" },
				],
			},
			date: { year: 2024, month: 0, day: 5 },
			accessDate: { year: 2025, month: 3, day: 10 },
		}], win);
		let source = parse(xml).getElementsByTagNameNS(NS, "Source")[0];
		assert.equal(value(source, "Title"), 'R&D <AI> "🦋"');
		assert.equal(value(source, "SourceType"), "JournalArticle");
		assert.equal(value(source, "JournalName"), "Journal of Science");
		assert.equal(value(source, "DOI"), "10.1234/example");
		assert.equal(value(source, "URL"), "https://example.org/?a=1&b=2");
		assert.equal(value(source, "Month"), "1");
		assert.equal(value(source, "MonthAccessed"), "4");
		assert.equal(value(source, "DayAccessed"), "10");
		assert.deepEqual(Array.from(source.getElementsByTagNameNS(NS, "Last"), x => x.textContent),
			["García", "Smith"]);
	});

	it("should add, update, and retain unselected sources with stable tags", function () {
		let existing = '<b:Sources xmlns:b="' + NS + '" SelectedStyle="custom">'
			+ '<b:Source><b:Tag>Manual</b:Tag><b:SourceType>Book</b:SourceType>'
			+ '<b:Title>Existing source</b:Title></b:Source></b:Sources>';
		let record = {
			guid,
			data: {
				itemType: "webpage",
				title: "Before",
				websiteTitle: "Example",
				creators: [{ creatorType: "author", name: "Example Organization" }],
			},
		};
		let xml = mergeWordBibliography(existing, [record], win);
		let original = parse(xml).getElementsByTagNameNS(NS, "Source")[1];
		let tag = value(original, "Tag");
		record.data.title = "After";
		xml = mergeWordBibliography(xml, [record, record], win);
		let doc = parse(xml);
		let sources = doc.getElementsByTagNameNS(NS, "Source");
		assert.lengthOf(sources, 2);
		assert.equal(doc.documentElement.getAttribute("SelectedStyle"), "custom");
		assert.equal(value(sources[0], "Title"), "Existing source");
		assert.equal(value(sources[1], "Title"), "After");
		assert.equal(value(sources[1], "Tag"), tag);
		assert.equal(value(sources[1], "Guid"), guid);
		assert.equal(value(sources[1], "Corporate"), "Example Organization");
		assert.equal(value(sources[1], "InternetSiteTitle"), "Example");
		assert.equal(value(sources[1], "SourceType"), "InternetSite");
	});

	it("should avoid a tag collision with an unrelated source", function () {
		let tag = "Zotero_" + guid.replace(/[{}-]/g, "");
		let xml = '<Sources xmlns="' + NS + '"><Source><Tag>' + tag
			+ '</Tag><SourceType>Book</SourceType></Source></Sources>';
		let doc = parse(mergeWordBibliography(xml, [{
			guid, data: { itemType: "book", title: "New book" },
		}], win));
		let sources = doc.getElementsByTagNameNS(NS, "Source");
		assert.equal(value(sources[0], "Tag"), tag);
		assert.equal(value(sources[1], "Tag"), tag + "_2");
	});

	it("should refuse malformed and unrelated XML", function () {
		for (let xml of ["", "<Sources>", "<root/>", '<!DOCTYPE Sources><Sources xmlns="' + NS + '"/>']) {
			assert.throws(() => mergeWordBibliography(xml, [], win));
		}
	});

	it("should update a managed file and exclude notes without modifying Sources.xml", async function () {
		let dir = await getTempDirectory();
		let path = PathUtils.join(dir, "ZoteroSources.xml");
		let wordPath = PathUtils.join(dir, "Sources.xml");
		await IOUtils.writeUTF8(wordPath, "Word's master list");
		let item = await createDataObject("item", { itemType: "book", title: "Before" });
		let note = await createDataObject("item", { itemType: "note" });
		await exportWordBibliography([item, note], win, path);
		item.setField("title", "After");
		await item.saveTx();
		await exportWordBibliography([item], win, path);
		let sources = parse(await IOUtils.readUTF8(path)).getElementsByTagNameNS(NS, "Source");
		assert.lengthOf(sources, 1);
		assert.equal(value(sources[0], "Title"), "After");
		assert.equal(await IOUtils.readUTF8(wordPath), "Word's master list");
	});

	it("should leave a malformed managed file untouched", async function () {
		let path = PathUtils.join(await getTempDirectory(), "ZoteroSources.xml");
		let item = await createDataObject("item", { itemType: "book", title: "Example" });
		await IOUtils.writeUTF8(path, "<broken");
		let rejected = false;
		try {
			await exportWordBibliography([item], win, path);
		}
		catch (e) {
			rejected = true;
		}
		assert.isTrue(rejected);
		assert.equal(await IOUtils.readUTF8(path), "<broken");
	});
});
