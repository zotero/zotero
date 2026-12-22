"use strict";

describe("Zotero.Creators", function () {
	describe("#getIDFromData()", function () {
		it("should create creator and cache data", async function () {
			var data1 = {
				firstName: "First",
				lastName: "Last"
			};
			var creatorID;
			await Zotero.DB.executeTransaction(async function () {
				creatorID = await Zotero.Creators.getIDFromData(data1, true);
			});
			assert.typeOf(creatorID, 'number');
			var data2 = Zotero.Creators.get(creatorID);
			assert.isObject(data2);
			assert.propertyVal(data2, "firstName", data1.firstName);
			assert.propertyVal(data2, "lastName", data1.lastName);
		});
	});
	
	describe("#cleanData()", function () {
		it("should allow firstName to be null for fieldMode 1", async function () {
			var data = Zotero.Creators.cleanData({
				firstName: null,
				lastName: "Test",
				fieldMode: 1
			});
			assert.propertyVal(data, 'fieldMode', 1);
			assert.propertyVal(data, 'firstName', '');
			assert.propertyVal(data, 'lastName', 'Test');
		});
	});
	
	describe("#formatName()", function () {
		let format = (lastName, firstName, format) => Zotero.Creators.formatName({ lastName, firstName }, format);
		
		it("should show the last name and initials by default", function () {
			for (let [lastName, firstName, expected] of [
				['Smith', 'John', 'Smith J'],
				['Smith', 'John A.', 'Smith JA'],
				['Smith', 'J.A.', 'Smith JA'],
				['Smith', 'JA', 'Smith JA'],
				['Stevens-Ayers', 'Terry', 'Stevens-Ayers T'],
				['Dupont', 'Jean-Paul', 'Dupont JP'],
				['Dupont', 'Élodie', 'Dupont É'],
				['King', 'Martin L., Jr.', 'King ML Jr.'],
				['World Health Organization', '', 'World Health Organization']
			]) {
				assert.equal(format(lastName, firstName), expected);
			}
		});
		
		it("should support other formats", function () {
			assert.equal(format('King', 'Martin L., Jr.', 'last'), 'King');
			assert.equal(format('King', 'Martin L., Jr.', 'last-first'), 'King Martin L. Jr.');
			assert.equal(format('King', 'Martin L., Jr.', 'first-last'), 'Martin L. King Jr.');
		});
		
		it("shouldn't abbreviate or reorder CJK names", function () {
			for (let nameFormat of ['last-initials', 'last-first', 'first-last']) {
				assert.equal(format('王', '小明', nameFormat), '王小明');
			}
			assert.equal(format('王', '小明', 'last'), '王');
		});
	});
});
