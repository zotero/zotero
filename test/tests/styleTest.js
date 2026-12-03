"use strict";

describe("Zotero.Styles", function () {
	var styleID = "http://www.zotero.org/styles/cell";
	var stylePath = OS.Path.join(getTestDataDirectory().path, 'cell.csl');
	var styleFile = Zotero.File.pathToFile(stylePath);
	var style;
	
	before(function* () {
		yield Zotero.Styles.init();
		style = yield Zotero.File.getContentsAsync(stylePath);
	});
	
	describe("Zotero.Styles.install", function () {
		afterEach(`${styleID} style should be installed`, function* (){
			assert.isOk(Zotero.Styles.get(styleID));
			yield Zotero.Styles.get(styleID).remove();
		});
		
		it("should install the style from string", async function () {
			await Zotero.Styles.install(style, styleID, true);
		});
		
		it("should install the style from nsIFile", async function () {
			await Zotero.Styles.install(styleFile, styleID, true);
		});

		it("should install the style from url", async function () {
			var getContentsFromURLAsync = Zotero.File.getContentsFromURLAsync;
			sinon.stub(Zotero.File, 'getContentsFromURLAsync').callsFake(function (url) {
				if (url === styleID) {
					return Promise.resolve(style);
				} else {
					return getContentsFromURLAsync.apply(Zotero.File, arguments);
				}
			});
			await Zotero.Styles.install({url: styleID}, styleID, true);
			Zotero.File.getContentsFromURLAsync.restore();
		});
		
		it("should install the style from file path", async function () {
			await Zotero.Styles.install({file: stylePath}, styleID, true);
		})
	});

	describe("Zotero.Styles.isRepositoryURL", function () {
		it("should only match styles on zotero.org", function () {
			assert.isTrue(Zotero.Styles.isRepositoryURL('http://www.zotero.org/styles/apa'));
			assert.isTrue(Zotero.Styles.isRepositoryURL('https://zotero.org/styles/apa'));
			assert.isFalse(Zotero.Styles.isRepositoryURL('https://zotero.org.example.com/styles/apa'));
			assert.isFalse(Zotero.Styles.isRepositoryURL('https://www.zotero.org/groups/apa'));
		});
	});

	describe("replacing installed styles", function () {
		beforeEach(async function () {
			await Zotero.Styles.install(style, styleID, true);
		});

		afterEach(async function () {
			for (let id of [styleID, 'https://example.com/styles/other']) {
				let installed = Zotero.Styles.get(id);
				if (installed) {
					await installed.remove();
				}
			}
		});

		it("shouldn't replace a style with the same ID if `replace` is false", async function () {
			let newStyle = style.replace('<title>Cell</title>', '<title>Not Cell</title>');
			let { styleID: installedID } = await Zotero.Styles.install(
				newStyle, 'https://example.com/styles/cell', true, { replace: false }
			);
			assert.equal(installedID, styleID);
			assert.equal(Zotero.Styles.get(styleID).title, 'Cell');
		});

		it("shouldn't replace a style with the same title if `replace` is false", async function () {
			let newStyle = style.replace(/http:\/\/www\.zotero\.org\/styles\/cell/g,
				'https://example.com/styles/other');
			let e = await getPromiseError(Zotero.Styles.install(
				newStyle, 'https://example.com/styles/other', true, { replace: false }
			));
			assert.ok(e);
			assert.isOk(Zotero.Styles.get(styleID));
			assert.isFalse(Zotero.Styles.get('https://example.com/styles/other'));
		});

		it("shouldn't let a dependent style's parent replace an installed style", async function () {
			let dependentStyle = `<?xml version="1.0" encoding="utf-8"?>
				<style xmlns="http://purl.org/net/xbiblio/csl" version="1.0">
					<info>
						<title>Dependent</title>
						<id>https://example.com/styles/other</id>
						<link href="https://example.com/styles/parent" rel="independent-parent"/>
						<updated>2024-01-01T00:00:00+00:00</updated>
					</info>
				</style>`;
			let stub = sinon.stub(Zotero.HTTP, 'request').resolves({ responseText: style });
			try {
				let e = await getPromiseError(Zotero.Styles.install(
					dependentStyle, 'https://example.com/styles/other', true
				));
				assert.ok(e);
			}
			finally {
				stub.restore();
			}
			assert.isTrue(Zotero.Styles.getVisible().some(s => s.styleID == styleID));
			assert.isFalse(Zotero.Styles.get('https://example.com/styles/other'));
		});
	});

	describe("subtitle capitalization", function () {
		var item;
		
		before(async function () {
			item = createUnsavedDataObject(
				'item',
				{
					itemType: 'journalArticle',
					title: 'Foo bar: baz qux'
				}
			);
			item.setField('shortTitle', 'Foo bar');
			item.setField('date', '2019');
			await item.saveTx();
		});
		
		it("should capitalize subtitles in APA", async function () {
			var o = Zotero.QuickCopy.getContentFromItems(
				[item],
				'bibliography=http://www.zotero.org/styles/apa'
			);
			assert.equal(o.text, 'Foo bar: Baz qux. (2019).\n');
		});
		
		it("shouldn't capitalize subtitles in AMA", async function () {
			var o = Zotero.QuickCopy.getContentFromItems(
				[item],
				'bibliography=http://www.zotero.org/styles/american-medical-association'
			);
			assert.equal(o.text, '1. Foo bar: baz qux. Published online 2019.\n');
		});
		
		it("shouldn't capitalize subtitles in Vancouver", async function () {
			var o = Zotero.QuickCopy.getContentFromItems(
				[item],
				'bibliography=http://www.zotero.org/styles/nlm-citation-sequence'
			);
			assert.equal(o.text, '1. Foo bar: baz qux. 2019.\n');
		});
	});
	
	describe("event-title replacement", function () {
		var item;
		var eventStyleXML = `<?xml version="1.0" encoding="utf-8"?>
		<style xmlns="http://purl.org/net/xbiblio/csl" class="in-text" version="1.0">
		  <info>
			<title>Test</title>
			<id>http://www.zotero.org/styles/test</id>
			<link href="http://www.zotero.org/styles/test" rel="self"/>
			<updated>2022-04-14T13:48:43+00:00</updated>
		  </info>
		  <bibliography>
			<layout>
			  <text variable="event"/>
			  <text value=" - "/>
			  <text variable="event foo"/>
			  <text value=" - "/>
			  <text variable="event-place"/>
			</layout>
		  </bibliography>
		</style>
		`;
		
		before(async function () {
			item = createUnsavedDataObject(
				'item',
				{
					itemType: 'conferencePaper',
					title: 'Conference Paper'
				}
			);
			item.setField('conferenceName', 'Conference');
			item.setField('eventPlace', 'Place');
			await item.saveTx();
		});
		
		it("should substitute `event-title` in style using `event`", function () {
			var style = new Zotero.Style(eventStyleXML);
			var cslEngine = style.getCiteProc('en-US', 'text');
			var text = Zotero.Cite.makeFormattedBibliographyOrCitationList(cslEngine, [item], "text");
			cslEngine.free();
			assert.equal(text, 'Conference - Conference - Place\n');
		});
	});

	describe("Zotero.Styles.resolveLocale", function () {
		it("should return available locale unchanged", function () {
			assert.equal(Zotero.Styles.resolveLocale('de-AT'), 'de-AT');
		});

		it("should return primary dialect for a language code", function () {
			assert.equal(Zotero.Styles.resolveLocale('fa'), 'fa-IR');
		});

		it("should return closest available locale for locale without a CSL locale", function () {
			assert.equal(Zotero.Styles.resolveLocale('sr-RS'), 'sr-Cyrl-RS');
		});
	});

	describe("Cached CSL.Engine instances", function () {
		if (Zotero.Prefs.get('cite.useCiteprocRs')) {
			this.skip();
		}
		
		it("should correctly handle disambiguation", async function () {
			let style = Zotero.Styles.get('http://www.zotero.org/styles/apa');
			
			let testItem1 = await createDataObject('item');
			testItem1.setField('title', `title1`);
			testItem1.setCreator(0, { creatorType: 'author', firstName: "Foo", lastName: "Bar" });
			testItem1.setField('date', '2022-01-01');
			let testItem2 = await createDataObject('item');
			testItem2.setField('title', `title2`);
			testItem2.setCreator(0, { creatorType: 'author', firstName: "Foo", lastName: "Bar" });
			testItem2.setField('date', '2022-01-01');

			function getCitation() {
				let cslEngine = style.getCiteProc('en-US', 'text', { cache: true });
				cslEngine.updateItems([testItem1.id, testItem2.id]);
				var citation = {
					citationItems: [{ id: testItem1.id }, { id: testItem2.id }],
					properties: {}
				};
				return cslEngine.previewCitationCluster(citation, [], [], 'text');
			}

			assert.equal(getCitation(), '(Bar, 2022a, 2022b)');

			testItem2.setCreator(0, { creatorType: 'author', firstName: "Foo F", lastName: "Bar" });
			assert.equal(getCitation(), '(F. Bar, 2022; F. F. Bar, 2022)');

			testItem2.setCreator(0, { creatorType: 'author', firstName: "Foo", lastName: "Bar" });
			assert.equal(getCitation(), '(Bar, 2022a, 2022b)');
		});
	});

	describe("renamed styles", function () {
		var oldName = "vancouver";
		var newName = "nlm-citation-sequence";
		var prefix = "http://www.zotero.org/styles/";

		it("should map a renamed style to its new ID via get()", function () {
			var style = Zotero.Styles.get(prefix + oldName);
			assert.isOk(style);
			assert.equal(style.styleID, prefix + newName);
		});

		it("should delete a renamed style on init if the new style is also installed", async function () {
			var oldCSL = `<?xml version="1.0" encoding="utf-8"?>
			<style xmlns="http://purl.org/net/xbiblio/csl" class="in-text" version="1.0">
			  <info>
				<title>${oldName}</title>
				<id>${prefix}${oldName}</id>
				<link href="${prefix}${oldName}" rel="self"/>
				<updated>2024-01-01T00:00:00+00:00</updated>
			  </info>
			  <citation><layout><text variable="title"/></layout></citation>
			  <bibliography><layout><text variable="title"/></layout></bibliography>
			</style>`;

			var stylesDir = Zotero.getStylesDirectory().path;
			var oldPath = OS.Path.join(stylesDir, oldName + '.csl');
			await Zotero.File.putContentsAsync(oldPath, oldCSL);

			await Zotero.Styles.reinit();

			assert.isFalse(await OS.File.exists(oldPath));
			var style = Zotero.Styles.get(prefix + oldName);
			assert.isOk(style);
			assert.equal(style.styleID, prefix + newName);
			var visible = Zotero.Styles.getVisible();
			assert.isFalse(visible.some(s => s.styleID === prefix + oldName));
		});
	});

	describe("Zotero.Style#effectiveLocale", function () {
		it("should return the style's own default-locale", function () {
			let xml = `<?xml version="1.0" encoding="utf-8"?>
			<style xmlns="http://purl.org/net/xbiblio/csl" class="in-text" version="1.0" default-locale="fr-FR">
			  <info>
				<title>Test</title>
				<id>http://www.zotero.org/styles/test-own-locale</id>
				<link href="http://www.zotero.org/styles/test-own-locale" rel="self"/>
				<updated>2024-01-01T00:00:00+00:00</updated>
			  </info>
			  <citation><layout><text variable="title"/></layout></citation>
			</style>`;
			let style = new Zotero.Style(xml);
			assert.equal(style.effectiveLocale, "fr-FR");
		});

		it("should fall back to the parent's default-locale when the dependent has none", function () {
			let parentID = "http://www.zotero.org/styles/american-medical-association";
			assert.equal(Zotero.Styles.get(parentID).locale, "en-US");

			let xml = `<?xml version="1.0" encoding="utf-8"?>
			<style xmlns="http://purl.org/net/xbiblio/csl" class="in-text" version="1.0">
			  <info>
				<title>Test Dependent</title>
				<id>http://www.zotero.org/styles/test-dependent</id>
				<link href="http://www.zotero.org/styles/test-dependent" rel="self"/>
				<link href="${parentID}" rel="independent-parent"/>
				<updated>2024-01-01T00:00:00+00:00</updated>
			  </info>
			</style>`;
			let style = new Zotero.Style(xml);
			assert.isNull(style.locale);
			assert.equal(style.effectiveLocale, "en-US");
		});
	});

	describe("CSL 0.8 styles", function () {
		var csl08Style = `<?xml version="1.0" encoding="utf-8"?>
		<style xmlns="http://purl.org/net/xbiblio/csl" class="in-text" xml:lang="en">
		  <info>
			<title>Test 0.8 Style</title>
			<id>http://www.zotero.org/styles/test-08</id>
			<updated>2010-01-01T00:00:00+00:00</updated>
		  </info>
		  <bibliography>
			<layout>
			  <text variable="title"/>
			</layout>
		  </bibliography>
		</style>
		`;
		
		it("should upgrade a style to CSL 1.0 and format a bibliography", async function () {
			var item = await createDataObject('item', { title: 'Foo Bar' });
			var style = new Zotero.Style(csl08Style);
			assert.equal(style._version, "0.8");
			var cslEngine = style.getCiteProc('en-US', 'text');
			var text = Zotero.Cite.makeFormattedBibliographyOrCitationList(cslEngine, [item], "text");
			assert.equal(text, 'Foo Bar\n');
		});
	});
});
