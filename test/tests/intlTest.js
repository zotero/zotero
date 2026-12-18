"use strict";

describe("Zotero.Intl", function () {
	describe("#getString()", function () {
		it("should return the right plural form", async function () {
			if (Zotero.locale != 'en-US') {
				this.skip();
			}
			var str1 = Zotero.getString('fileInterface.itemsWereImported')
				.split(/;/)[1]
				.replace('%1$S', 2);
			var str2 = Zotero.getString('fileInterface.itemsWereImported', 2, 2);
			assert.equal(str1, str2);
		});
	});

	describe("#getAcceptLanguagesForLocale()", function () {
		it("should put an English locale without its own intl.properties first", function () {
			for (let locale of ['en-AU', 'en-CA', 'en-NZ']) {
				assert.equal(
					Zotero.Intl.getAcceptLanguagesForLocale(locale, 'en-US, en'),
					`${locale}, en-US, en`
				);
			}
		});
		
		it("shouldn't change a value that already starts with the locale", function () {
			assert.equal(Zotero.Intl.getAcceptLanguagesForLocale('en-US', 'en-US, en'), 'en-US, en');
			assert.equal(Zotero.Intl.getAcceptLanguagesForLocale('en-GB', 'en-GB, en'), 'en-GB, en');
			assert.equal(Zotero.Intl.getAcceptLanguagesForLocale('hu-HU', 'hu-hu, hu, en-US, en'), 'hu-hu, hu, en-US, en');
		});
		
		it("shouldn't change a value that starts with a language without a region", function () {
			assert.equal(Zotero.Intl.getAcceptLanguagesForLocale('ja-JP', 'ja, en-US, en'), 'ja, en-US, en');
			assert.equal(Zotero.Intl.getAcceptLanguagesForLocale('fr-FR', 'fr, fr-fr, en-us, en'), 'fr, fr-fr, en-us, en');
		});
		
		it("shouldn't change a value for another language", function () {
			assert.equal(Zotero.Intl.getAcceptLanguagesForLocale('de', 'de, en-US, en'), 'de, en-US, en');
			assert.equal(Zotero.Intl.getAcceptLanguagesForLocale('sr-Latn-RS', 'en-US, en'), 'en-US, en');
		});
		
		it("should start intl.accept_languages with the app locale's region", function () {
			let first = new Intl.Locale(Zotero.Prefs.get('intl.accept_languages', true).split(',')[0].trim());
			let app = new Intl.Locale(Zotero.locale);
			if (first.language != app.language || !first.region || !app.region) {
				this.skip();
			}
			assert.equal(first.region, app.region);
		});
	});
	
	describe("#localeCompare", function () {
		it("shouldn't ignore whitespace", function () {
			assert.equal(Zotero.localeCompare("Chang", "Chan H"), 1);
		});
		
		it("shouldn't ignore leading punctuation", function () {
			assert.equal(Zotero.localeCompare("_Abcd", "Abcd"), -1);
		});
	});
	
	it("there should not be duplicate string keys in .dtd and .properties files", function () {
		let dtdStrings = Object.keys(Zotero.Intl.strings);
		for (let key of dtdStrings) {
			assert.throws(() => Zotero.Intl._bundle.GetStringFromName(key));
		}
	});
});
