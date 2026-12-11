describe("Zotero.Annotations", function() {
	var exampleHighlight = {
		"libraryID": null,
		"key": "92JLMCVT",
		"type": "highlight",
		"isExternal": false,
		"readOnly": false,
		"text": "This is an <b>extracted</b> text with rich-text\nAnd a new line",
		"comment": "This is a comment with <i>rich-text</i>\nAnd a new line",
		"color": "#ffec00",
		"pageLabel": "15",
		"sortIndex": "00015|002431|00000",
		"position": {
			"pageIndex": 1,
			"rects": [
				[231.284, 402.126, 293.107, 410.142],
				[54.222, 392.164, 293.107, 400.18],
				[54.222, 382.201, 293.107, 390.217],
				[54.222, 372.238, 293.107, 380.254],
				[54.222, 362.276, 273.955, 370.292]
			]
		},
		"tags": [
			{
				"name": "math",
				"color": "#ff0000"
			},
			{
				"name": "chemistry"
			}
		],
		"dateModified": "2019-05-14 06:50:40"
	};
	var exampleHighlightAlt = jsonPositionToString(exampleHighlight);
	
	var exampleNote = {
		"libraryID": null,
		"key": "5TKU34XX",
		"type": "note",
		"isExternal": false,
		"readOnly": false,
		"comment": "This is a note",
		"color": "#ffec00",
		"pageLabel": "14",
		"sortIndex": "00014|001491|00283",
		"position": {
			"pageIndex": 0,
			"rects": [
				[371.395, 266.635, 486.075, 274.651]
			]
		},
		"dateModified": "2019-05-14 06:50:54"
	};
	var exampleNoteAlt = jsonPositionToString(exampleNote);
	
	var exampleImage = {
		"libraryID": null,
		"key": "QD32MQJF",
		"type": "image",
		"isExternal": false,
		"readOnly": false,
		"image": "zotero://attachment/library/items/LB417FR4",
		"comment": "This is a comment",
		"color": "#ffec00",
		"pageLabel": "XVI",
		"sortIndex": "00016|003491|00683",
		"position": {
			"pageIndex": 123,
			"rects": [
				[314.4, 412.8, 556.2, 609.6]
			],
			"width": 400,
			"height": 200
		},
		"dateModified": "2019-05-14 06:51:22"
	};
	var exampleImageAlt = jsonPositionToString(exampleImage);
	
	var exampleGroupHighlight = {
		"libraryID": null,
		"key": "PE57YAYH",
		"type": "highlight",
		"isExternal": false,
		"authorName": "Kate Smith",
		"text": "This is an <b>extracted</b> text with rich-text\nAnd a new line",
		"comment": "This is a comment with <i>rich-text</i>\nAnd a new line",
		"color": "#ffec00",
		"pageLabel": "15",
		"sortIndex": "00015|002431|00000",
		"position": {
			"pageIndex": 1,
			"rects": [
				[231.284, 402.126, 293.107, 410.142],
				[54.222, 392.164, 293.107, 400.18],
				[54.222, 382.201, 293.107, 390.217],
				[54.222, 372.238, 293.107, 380.254],
				[54.222, 362.276, 273.955, 370.292]
			]
		},
		"dateModified": "2019-05-14 06:50:40"
	};
	var exampleGroupHighlightAlt = jsonPositionToString(exampleGroupHighlight);
	
	// Item.position is a string, so when using the annotation JSON as input or when comparing we
	// have to use a version where 'position' has been stringified
	function jsonPositionToString(json) {
		var o = Object.assign({}, json);
		o.position = JSON.stringify(o.position);
		return o;
	}
	
	var item;
	var attachment;
	var group;
	var groupItem;
	var groupAttachment;
	
	before(async function () {
		item = await createDataObject('item');
		attachment = await importFileAttachment('test.pdf', { parentID: item.id });
		exampleHighlight.libraryID = item.libraryID;
		exampleNote.libraryID = item.libraryID;
		exampleImage.libraryID = item.libraryID;
		
		group = await getGroup();
		exampleGroupHighlight.libraryID = group.libraryID;
		groupItem = await createDataObject('item', { libraryID: group.libraryID });
		groupAttachment = await importFileAttachment(
			'test.pdf',
			{ libraryID: group.libraryID, parentID: groupItem.id }
		);
	});
	
	describe("#toJSON()", function () {
		it("should generate an object for a highlight", async function () {
			var annotation = new Zotero.Item('annotation');
			annotation.libraryID = attachment.libraryID;
			annotation.key = exampleHighlight.key;
			await annotation.loadPrimaryData();
			annotation.parentID = attachment.id;
			annotation.annotationType = 'highlight';
			for (let prop of ['text', 'comment', 'color', 'pageLabel', 'sortIndex', 'position']) {
				let itemProp = 'annotation' + prop[0].toUpperCase() + prop.substr(1);
				annotation[itemProp] = exampleHighlightAlt[prop];
			}
			annotation.addTag("math");
			annotation.addTag("chemistry");
			await annotation.saveTx();
			await Zotero.Tags.setColor(annotation.libraryID, "math", "#ff0000", 0);
			var json = await Zotero.Annotations.toJSON(annotation);
			
			assert.sameMembers(Object.keys(json), Object.keys(exampleHighlight));
			for (let prop of Object.keys(exampleHighlight)) {
				if (prop == 'dateModified') {
					continue;
				}
				assert.deepEqual(json[prop], exampleHighlight[prop], `'${prop}' doesn't match`);
			}
			
			await annotation.eraseTx();
		});
		
		it("should generate an object for a note", async function () {
			var annotation = new Zotero.Item('annotation');
			annotation.libraryID = attachment.libraryID;
			annotation.key = exampleNote.key;
			await annotation.loadPrimaryData();
			annotation.parentID = attachment.id;
			annotation.annotationType = 'note';
			for (let prop of ['comment', 'color', 'pageLabel', 'sortIndex', 'position']) {
				let itemProp = 'annotation' + prop[0].toUpperCase() + prop.substr(1);
				annotation[itemProp] = exampleNoteAlt[prop];
			}
			await annotation.saveTx();
			var json = await Zotero.Annotations.toJSON(annotation);
			
			assert.sameMembers(Object.keys(json), Object.keys(exampleNote));
			for (let prop of Object.keys(exampleNote)) {
				if (prop == 'dateModified') {
					continue;
				}
				assert.deepEqual(json[prop], exampleNote[prop], `'${prop}' doesn't match`);
			}
			
			await annotation.eraseTx();
		});
		
		it("should generate an object for an image", async function () {
			var annotation = new Zotero.Item('annotation');
			annotation.libraryID = attachment.libraryID;
			annotation.key = exampleImage.key;
			await annotation.loadPrimaryData();
			annotation.parentID = attachment.id;
			annotation.annotationType = 'image';
			for (let prop of ['comment', 'color', 'pageLabel', 'sortIndex', 'position']) {
				let itemProp = 'annotation' + prop[0].toUpperCase() + prop.substr(1);
				annotation[itemProp] = exampleImageAlt[prop];
			}
			await annotation.saveTx();
			
			// Get Blob from file and attach it
			var path = OS.Path.join(getTestDataDirectory().path, 'test.png');
			var imageData = await Zotero.File.getBinaryContentsAsync(path);
			var array = new Uint8Array(imageData.length);
			for (let i = 0; i < imageData.length; i++) {
				array[i] = imageData.charCodeAt(i);
			}
			var blob = new Blob([array], { type: 'image/png' });
			var file = await Zotero.Annotations.saveCacheImage(annotation, blob);
			
			var json = await Zotero.Annotations.toJSON(annotation);
			
			assert.sameMembers(Object.keys(json), Object.keys(exampleImage));
			for (let prop of Object.keys(exampleImage)) {
				if (prop == 'image'
						|| prop == 'dateModified') {
					continue;
				}
				assert.deepEqual(json[prop], exampleImage[prop], `'${prop}' doesn't match`);
			}
			
			var imageVal = await new Zotero.Promise((resolve) => {
				var reader = new FileReader();
				reader.readAsDataURL(blob);
				reader.onloadend = function() {
					resolve(reader.result);
				}
			});
			assert.equal(json.image, imageVal);
			
			await annotation.eraseTx();
		});
		
		it("should generate an object for a highlight by another user in a group library", async function () {
			await Zotero.Users.setName(12345, 'First Last');
			
			var annotation = new Zotero.Item('annotation');
			annotation.libraryID = groupAttachment.libraryID;
			annotation.key = exampleGroupHighlight.key;
			await annotation.loadPrimaryData();
			annotation.createdByUserID = 12345;
			annotation.parentID = groupAttachment.id;
			annotation.annotationType = 'highlight';
			for (let prop of ['text', 'comment', 'color', 'pageLabel', 'sortIndex', 'position']) {
				let itemProp = 'annotation' + prop[0].toUpperCase() + prop.substr(1);
				annotation[itemProp] = exampleGroupHighlightAlt[prop];
			}
			await annotation.saveTx({
				skipEditCheck: true
			});
			var json = await Zotero.Annotations.toJSON(annotation);
			
			assert.equal(json.authorName, 'First Last');
			
			await annotation.eraseTx({
				skipEditCheck: true
			});
		});
		
		it("should generate an object for a highlight by another user modified by the current user in a group library", async function () {
			await Zotero.Users.setName(1, 'My Name');
			await Zotero.Users.setName(12345, 'Their Name');
			
			var annotation = await createAnnotation('highlight', groupAttachment);
			annotation.createdByUserID = 12345;
			annotation.lastModifiedByUserID = 1;
			await annotation.saveTx({
				skipEditCheck: true
			});
			var json = await Zotero.Annotations.toJSON(annotation);
			
			assert.equal(json.authorName, 'Their Name');
			assert.equal(json.lastModifiedByUser, 'My Name');
			
			await annotation.eraseTx({
				skipEditCheck: true
			});
		});
		
		it("should generate an object for an annotation by another user in a personal library", async function () {
			var annotation = await createAnnotation('highlight', attachment);
			annotation.annotationAuthorName = 'First Last';
			await annotation.saveTx();
			
			var json = await Zotero.Annotations.toJSON(annotation);
			
			assert.equal(json.authorName, 'First Last');
			
			await annotation.eraseTx();
		});
	});
	
	
	describe("#saveFromJSON()", function () {
		it("should create an item from a highlight", async function () {
			var annotation = await Zotero.Annotations.saveFromJSON(attachment, exampleHighlight);
			
			assert.equal(annotation.key, exampleHighlight.key);
			for (let prop of ['text', 'comment', 'color', 'pageLabel', 'sortIndex', 'position']) {
				let itemProp = 'annotation' + prop[0].toUpperCase() + prop.substr(1);
				assert.deepEqual(annotation[itemProp], exampleHighlightAlt[prop], `'${prop}' doesn't match`);
			}
			var itemTags = annotation.getTags().map(t => t.tag);
			var jsonTags = exampleHighlight.tags.map(t => t.name);
			assert.sameMembers(itemTags, jsonTags);
		});
		
		it("should create an item from a note", async function () {
			var annotation = await Zotero.Annotations.saveFromJSON(attachment, exampleNote);
			
			assert.equal(annotation.key, exampleNote.key);
			for (let prop of ['comment', 'color', 'pageLabel', 'sortIndex', 'position']) {
				let itemProp = 'annotation' + prop[0].toUpperCase() + prop.substr(1);
				assert.deepEqual(annotation[itemProp], exampleNoteAlt[prop], `'${prop}' doesn't match`);
			}
		});
		
		it("should create an item from an image", async function () {
			var annotation = await Zotero.Annotations.saveFromJSON(attachment, exampleImage);
			
			// Note: Image is created separately using Zotero.Annotations.saveCacheImage()
			
			assert.equal(annotation.key, exampleImage.key);
			for (let prop of ['comment', 'color', 'pageLabel', 'sortIndex', 'position']) {
				let itemProp = 'annotation' + prop[0].toUpperCase() + prop.substr(1);
				assert.deepEqual(annotation[itemProp], exampleImageAlt[prop], `'${prop}' doesn't match`);
			}
		});
		
		it("should remove empty fields", async function () {
			var annotation = await Zotero.Annotations.saveFromJSON(attachment, exampleHighlight);
			var json = Object.assign({}, exampleHighlight);
			json.comment = '';
			json.pageLabel = '';
			await Zotero.Annotations.saveFromJSON(attachment, json);
			
			assert.isNull(annotation.annotationComment);
			assert.isNull(annotation.annotationPageLabel);
		});
	});

	describe("#createFromRanges()", function () {
		it("should annotate content ranges in a PDF's structured text", async function () {
			// The structured text is extracted and the selection annotated
			// in the document worker
			this.timeout(120000);
			let item = await importFileAttachment('test.pdf');
			let cut = await Zotero.SDT.getItemChunks(item.id, { segments: true });
			assert.isTrue(cut.ok, cut.reason);
			let chunk = cut.chunks.find(chunk => chunk.text.includes('easy-to-use tool'));
			assert.ok(chunk?.segments?.length);
			// Each segment: a stretch of the text from one node of one block
			for (let segment of chunk.segments) {
				assert.isAtMost(segment.end, chunk.text.length);
				assert.isArray(segment.ref);
				assert.equal(segment.blocks.at(-1).type, 'paragraph');
			}
			let phrase = 'easy-to-use tool';
			let start = chunk.text.indexOf(phrase);
			let end = start + phrase.length;
			let ranges = rangesBetween(chunk, start, end);

			let result = await Zotero.Annotations.createFromRanges(item.id, ranges);
			assert.isTrue(result.ok, result.reason);
			assert.lengthOf(result.items, 1);
			let [annotation] = result.items;
			assert.equal(annotation.parentID, item.id);
			assert.equal(annotation.annotationType, 'highlight');
			assert.equal(annotation.annotationText, phrase);
			assert.equal(annotation.annotationColor, Zotero.Annotations.DEFAULT_COLOR);
			assert.equal(annotation.annotationPageLabel, '1');
			assert.match(annotation.annotationSortIndex, /^00000\|\d{6}\|\d{5}$/);
			assert.isFalse(annotation.annotationIsExternal);
			let position = JSON.parse(annotation.annotationPosition);
			assert.equal(position.pageIndex, 0);
			assert.isAtLeast(position.rects.length, 1);
			assert.sameMembers(item.getAnnotations().map(x => x.id), [annotation.id]);

			// A later one takes the type and color asked for
			let again = await Zotero.Annotations.createFromRanges(item.id, ranges,
				{ type: 'underline', color: '#ff6666' });
			assert.isTrue(again.ok, again.reason);
			assert.equal(again.items[0].annotationType, 'underline');
			assert.equal(again.items[0].annotationColor, '#ff6666');
			assert.equal(again.items[0].annotationPageLabel, '1');
			assert.deepEqual(JSON.parse(again.items[0].annotationPosition), position);

			// Both read back over the ranges they were made from
			let { chunks: [read, nothing] } = await Zotero.SDT.readAnchors(item.id, [chunk.anchor, null]);
			assert.isNull(nothing);
			assert.include(read.text, phrase);
			assert.deepEqual(read.segments, chunk.segments);
			assert.sameDeepMembers(read.annotations.map(a => [a.key, a.type, a.color, a.ranges]), [
				[annotation.key, 'highlight', Zotero.Annotations.DEFAULT_COLOR, ranges],
				[again.items[0].key, 'underline', '#ff6666', ranges],
			]);
			// The cut gives the same when asked
			let recut = await Zotero.SDT.getItemChunks(item.id, { annotations: true });
			assert.isTrue(recut.ok, recut.reason);
			assert.deepEqual(recut.chunks.find(other => other.text == read.text).annotations, read.annotations);
			assert.notProperty(cut.chunks[0], 'annotations');

			// What can't be annotated is reported
			assert.deepEqual(
				await Zotero.Annotations.createFromRanges(item.id, [[[99, 0, 0], [99, 0, 3]]]),
				{ ok: false, reason: 'unresolved' }
			);
			let image = await importFileAttachment('test.png');
			assert.deepEqual(
				await Zotero.Annotations.createFromRanges(image.id, ranges),
				{ ok: false, reason: 'unsupported' }
			);
		});

		// The ranges of a chunk's segments between two offsets into its text,
		// one per segment, as the card describes a selection, leaving out the
		// text of tables and images, which it shows as placeholders
		function rangesBetween(chunk, start, end) {
			let point = (s, offset) => [...s.ref, s.offset + offset - s.start];
			return chunk.segments
				.filter(s => Math.max(start, s.start) < Math.min(end, s.end)
					&& !s.blocks.some(block => ['table', 'image'].includes(block.type)))
				.map(s => [point(s, Math.max(start, s.start)), point(s, Math.min(end, s.end))]);
		}

		// The selection over the chunk that spans the most blocks, from inside
		// its first word to inside its last, with the text it covers
		async function selectAcrossBlocks(item) {
			let cut = await Zotero.SDT.getItemChunks(item.id, { segments: true });
			assert.isTrue(cut.ok, cut.reason);
			let blocks = chunk => new Set(chunk.segments.map(s => s.blocks.at(-1).ref.join())).size;
			let chunk = cut.chunks.filter(chunk => chunk.anchor).sort((a, b) => blocks(b) - blocks(a))[0];
			assert.isAbove(blocks(chunk), 1, 'The document must chunk across blocks');
			let start = chunk.segments[0].start + 1;
			let end = chunk.segments.at(-1).end - 1;
			return { chunk, ranges: rangesBetween(chunk, start, end), text: chunk.text.slice(start, end) };
		}

		// The annotations made of a selection in an EPUB or snapshot: one
		// per position the reader stores it as, each provisionally at the
		// top of its section or document, with a zero offset for the reader
		// to replace, together covering the selection and whatever the
		// document has between the blocks selected
		async function checkProvisional(item, chunk, result, { ranges, text, type, sortIndex }) {
			assert.isTrue(result.ok, result.reason);
			assert.isAtLeast(result.items.length, 1);
			for (let annotation of result.items) {
				assert.equal(annotation.annotationType, type);
				// No page label, dropped as empty when saved
				assert.notOk(annotation.annotationPageLabel);
				assert.equal(annotation.annotationSortIndex, sortIndex(JSON.parse(annotation.annotationPosition)));
			}
			let [head, tail] = [text.split('\n\n')[0], text.split('\n\n').at(-1)];
			assert.isTrue(result.items[0].annotationText.startsWith(head), result.items[0].annotationText);
			assert.isTrue(result.items.at(-1).annotationText.endsWith(tail), result.items.at(-1).annotationText);
			// Their positions read back from the selection's first point to its last
			let { chunks: [read] } = await Zotero.SDT.readAnchors(item.id, [chunk.anchor]);
			// Content points in document order
			let before = (a, b) => {
				let i = a.findIndex((n, j) => n != b[j]);
				return i == -1 ? a.length - b.length : a[i] - (b[i] ?? -1);
			};
			let covered = result.items.flatMap(a => read.annotations.find(found => found.key == a.key).ranges)
				.sort((a, b) => before(a[0], b[0]));
			assert.deepEqual(covered[0][0], ranges[0][0]);
			assert.deepEqual(covered.at(-1)[1], ranges.at(-1)[1]);
		}

		it("should annotate a selection across blocks of an EPUB at the top of its section", async function () {
			this.timeout(120000);
			let item = await importFileAttachment('recognizeEPUB_test_content.epub');
			let { chunk, ranges, text } = await selectAcrossBlocks(item);
			assert.include(text, '\n\n');
			let result = await Zotero.Annotations.createFromRanges(item.id, ranges);
			await checkProvisional(item, chunk, result, {
				ranges, text, type: 'highlight',
				// The section the CFI's base step counts to
				sortIndex: (position) => {
					assert.equal(position.type, 'FragmentSelector');
					let [, step] = position.value.match(/^epubcfi\(\/\d+\/(\d+)!/);
					return String(step / 2 - 1).padStart(5, '0') + '|00000000';
				},
			});
		});

		it("should annotate a selection across blocks of a snapshot at the top of the document", async function () {
			this.timeout(120000);
			let paragraphs = Array.from({ length: 6 }, (_, i) => `<p>Paragraph ${i + 1} of the page keeps owls, hawks and other birds of prey in view for the reader to annotate at length.</p>`);
			let file = Zotero.getTempDirectory();
			file.append('snapshot-' + Zotero.Utilities.randomString() + '.html');
			await Zotero.File.putContentsAsync(file, `<!DOCTYPE html><html><head><meta charset="utf-8"><title>Birds</title></head>
				<body><article><h1>Birds of prey</h1>${paragraphs.join('\n')}</article></body></html>`);
			let parent = await createDataObject('item');
			let item = await Zotero.Attachments.importSnapshotFromFile({
				title: 'Birds', url: 'http://example.com/birds', file, parentItemID: parent.id,
				contentType: 'text/html', charset: 'utf-8'
			});
			let { chunk, ranges, text } = await selectAcrossBlocks(item);
			assert.include(text, '\n\n');
			let result = await Zotero.Annotations.createFromRanges(item.id, ranges, { type: 'underline' });
			await checkProvisional(item, chunk, result, {
				ranges, text, type: 'underline',
				sortIndex: (position) => {
					assert.equal(position.type, 'TextPositionSelector');
					return '0000000';
				},
			});
		});
	});

	describe("#splitAnnotations()", function () {
		it("should split a highlight annotation", async function () {
			await Zotero.Items.erase(attachment.getAnnotations().map(x => x.id));
			let annotation = await createAnnotation('highlight', attachment);
			let position = {
				pageIndex: 1,
				rects: []
			};
			for (let i = 0; i < 10000; i++) {
				position.rects.push([100, 200, 100, 200]);
			}
			annotation.annotationPosition = JSON.stringify(position);
			annotation.annotationText = 'test';
			await annotation.saveTx();

			await Zotero.Annotations.splitAnnotations([annotation]);

			let splitAnnotations = attachment.getAnnotations();
			assert.equal(splitAnnotations.length, 3);
			assert.equal(splitAnnotations[0].annotationPosition.length, 64987);
			assert.equal(splitAnnotations[1].annotationPosition.length, 64987);
			assert.equal(splitAnnotations[2].annotationPosition.length, 50101);
			assert.equal(splitAnnotations[0].annotationText, 'test');
			assert.equal(splitAnnotations[1].annotationText, 'test');
			assert.equal(splitAnnotations[2].annotationText, 'test');

			assert.equal(Zotero.Items.get(annotation.id), false);
			await Zotero.Items.erase(splitAnnotations.map(x => x.id));
		});

		it("should split an ink annotation", async function () {
			await Zotero.Items.erase(attachment.getAnnotations().map(x => x.id));
			let annotation = await createAnnotation('ink', attachment);
			let position = {
				pageIndex: 1,
				width: 2,
				paths: []
			};
			for (let i = 0; i < 100; i++) {
				let path = [];
				for (let j = 0; j < 200; j++) {
					path.push(100, 200);
				}
				position.paths.push(path);
			}
			annotation.annotationPosition = JSON.stringify(position);
			annotation.annotationComment = 'test';
			await annotation.saveTx();

			await Zotero.Annotations.splitAnnotations([annotation]);

			let splitAnnotations = attachment.getAnnotations();
			assert.equal(splitAnnotations.length, 3);
			assert.equal(splitAnnotations[0].annotationPosition.length, 64957);
			assert.equal(splitAnnotations[1].annotationPosition.length, 64951);
			assert.equal(splitAnnotations[2].annotationPosition.length, 30401);
			assert.equal(splitAnnotations[0].annotationComment, 'test');
			assert.equal(splitAnnotations[1].annotationComment, 'test');
			assert.equal(splitAnnotations[2].annotationComment, 'test');

			assert.equal(Zotero.Items.get(annotation.id), false);
			await Zotero.Items.erase(splitAnnotations.map(x => x.id));
		});
	});
});

describe("Create a note from annotations from multiple items and attachments", function () {
	it("should create a note from single PDF file containing multiple annotations", async function () {
		let annotations = [];
		let attachment = await importPDFAttachment();
		let annotation1 = await createAnnotation('highlight', attachment);
		annotations.push(annotation1);
		let annotation2 = await createAnnotation('highlight', attachment);
		annotations.push(annotation2);
		let note = await Zotero.EditorInstance.createNoteFromAnnotations(annotations);
		assert.equal(note.note.split('test').length - 1, 1);
		assert.equal(note.note.split(annotation1.annotationText).length - 1, 1);
		assert.equal(note.note.split(annotation2.annotationText).length - 1, 1);
	});

	it("should create a note from multiple PDF files containing single annotation", async function () {
		let annotations = [];
		let item = await createDataObject('item', { setTitle: true });
		let attachment1 = await importPDFAttachment(item);
		let attachment2 = await importPDFAttachment(item);
		let annotation1 = await createAnnotation('highlight', attachment1);
		annotations.push(annotation1);
		let annotation2 = await createAnnotation('highlight', attachment2);
		annotations.push(annotation2);
		let note = await Zotero.EditorInstance.createNoteFromAnnotations(annotations);
		assert.equal(note.note.split('test').length - 1, 2);
		assert.equal(note.note.split('>' + item.getField('title') + '<').length - 1, 0);
		assert.equal(note.note.split(annotation1.annotationText).length - 1, 1);
		assert.equal(note.note.split(annotation2.annotationText).length - 1, 1);
	});

	it("should create a note from multiple parent items containing single PDF file with single annotation", async function () {
		let annotations = [];
		let item1 = await createDataObject('item', { setTitle: true });
		let item2 = await createDataObject('item', { setTitle: true });
		let attachment1 = await importPDFAttachment(item1);
		let attachment2 = await importPDFAttachment(item2);
		let annotation1 = await createAnnotation('highlight', attachment1);
		annotations.push(annotation1);
		let annotation2 = await createAnnotation('highlight', attachment2);
		annotations.push(annotation2);
		let note = await Zotero.EditorInstance.createNoteFromAnnotations(annotations);
		assert.equal(note.note.split('test').length - 1, 0);
		assert.equal(note.note.split('>' + item1.getField('title') + '<').length - 1, 1);
		assert.equal(note.note.split('>' + item2.getField('title') + '<').length - 1, 1);
		assert.equal(note.note.split(annotation1.annotationText).length - 1, 1);
		assert.equal(note.note.split(annotation2.annotationText).length - 1, 1);
	});

	it("should create a note from multiple parent items containing multiple PDF files with multiple annotations", async function () {
		let annotations = [];
		let item1 = await createDataObject('item', { setTitle: true });
		let item2 = await createDataObject('item', { setTitle: true });
		let attachment1 = await importPDFAttachment(item1);
		let attachment2 = await importPDFAttachment(item2);
		let attachment3 = await importPDFAttachment(item2);
		let annotation1 = await createAnnotation('highlight', attachment1);
		annotations.push(annotation1);
		let annotation2 = await createAnnotation('highlight', attachment2);
		annotations.push(annotation2);
		let annotation3 = await createAnnotation('highlight', attachment3);
		annotations.push(annotation3);
		let annotation4 = await createAnnotation('highlight', attachment3);
		annotations.push(annotation4);
		let note = await Zotero.EditorInstance.createNoteFromAnnotations(annotations);
		Zotero.debug(note.note);
		assert.equal(note.note.split('test').length - 1, 2);
		assert.equal(note.note.split('>' + item1.getField('title') + '<').length - 1, 1);
		assert.equal(note.note.split('>' + item2.getField('title') + '<').length - 1, 1);
		assert.equal(note.note.split(annotation1.annotationText).length - 1, 1);
		assert.equal(note.note.split(annotation2.annotationText).length - 1, 1);
		// Check item URIs count
		assert.equal(note.note.split('zotero.org').length - 1, 16);
	});

	it("should create a note from annotations without saving to DB", async function () {
		// Fetch .png file for image and ink annotations
		let path = OS.Path.join(getTestDataDirectory().path, 'test.png');
		let imageData = await Zotero.File.getBinaryContentsAsync(path);
		let array = new Uint8Array(imageData.length);
		for (let i = 0; i < imageData.length; i++) {
			array[i] = imageData.charCodeAt(i);
		}
		let blob = new Blob([array], { type: 'image/png' });

		// Create two items with an attachment each
		let item1 = await createDataObject('item', { setTitle: true });
		let item2 = await createDataObject('item', { setTitle: true });
		let attachment1 = await importPDFAttachment(item1);
		let attachment2 = await importPDFAttachment(item2);
		
		// Create an ink and a highlight annotation for the first attachment
		let inkAnnotation = await createAnnotation('ink', attachment1);
		let position = {
			pageIndex: 1,
			width: 2,
			paths: []
		};
		for (let i = 0; i < 10; i++) {
			let path = [];
			for (let j = 0; j < 20; j++) {
				path.push(100, 200);
			}
			position.paths.push(path);
		}
		inkAnnotation.annotationPosition = JSON.stringify(position);
		inkAnnotation.annotationComment = 'ink test';
		await inkAnnotation.saveTx();
		await Zotero.Annotations.saveCacheImage(inkAnnotation, blob);

		let highlightAnnotation = await createAnnotation('highlight', attachment1);
		highlightAnnotation.annotationText = 'highlighted text';
		highlightAnnotation.annotationComment = 'highlight test';
		await highlightAnnotation.saveTx();
		
		// Create an underline and an image annotation for the second attachment
		let underlineAnnotation = await createAnnotation('underline', attachment2);
		underlineAnnotation.annotationText = 'underlined text';
		underlineAnnotation.annotationComment = 'underline test';
		await underlineAnnotation.saveTx();
		
		let imageAnnotation = await createAnnotation('image', attachment2);
		imageAnnotation.annotationComment = 'image test';
		let imagePosition = {
			pageIndex: 0,
			rects: [[314.4, 412.8, 556.2, 609.6]],
			width: 400,
			height: 200
		};
		imageAnnotation.annotationPosition = JSON.stringify(imagePosition);
		await imageAnnotation.saveTx();
		await Zotero.Annotations.saveCacheImage(imageAnnotation, blob);
		
		// Create a note without saving to DB
		let annotations = [inkAnnotation, highlightAnnotation, underlineAnnotation, imageAnnotation];
		let note = await Zotero.EditorInstance.createNoteFromAnnotations(annotations, { noSave: true });
		assert.notOk(note.id);
		
		// Verify the note contains all annotation texts
		assert.include(note.note, 'highlighted text');
		assert.include(note.note, 'underlined text');
		assert.include(note.note, 'ink test');
		assert.include(note.note, 'image test');

		// Verify all annotation nodes appear in the note
		let parser = new DOMParser();
		let doc = parser.parseFromString(note.note, 'text/html');
		assert.ok(doc.querySelector('img.image[src]'));
		assert.ok(doc.querySelector('img.ink[src'));
		assert.ok(doc.querySelector('span.underline'));
		assert.ok(doc.querySelector('span.highlight'));
	});

	it("should escape item titles", async function () {
		let title1 = '<img src="x" class="injected">Title 1';
		let title2 = 'Title 2 & "more"';
		let item1 = await createDataObject('item', { title: title1 });
		let item2 = await createDataObject('item', { title: title2 });
		let attachment1 = await importPDFAttachment(item1);
		let attachment2 = await importPDFAttachment(item2);
		let annotation1 = await createAnnotation('highlight', attachment1);
		let annotation2 = await createAnnotation('highlight', attachment2);
		let note = await Zotero.EditorInstance.createNoteFromAnnotations([annotation1, annotation2]);
		let doc = new DOMParser().parseFromString(note.note, 'text/html');
		assert.isNull(doc.querySelector('.injected'));
		let headings = Array.from(doc.querySelectorAll('h2')).map(h => h.textContent);
		assert.sameMembers(headings, [title1, title2]);
	});

	it("should escape annotation fields when serializing annotations", async function () {
		let attachment = await importPDFAttachment();
		let injected = '"><img src="x" class="injected">';
		let { html } = Zotero.EditorInstanceUtilities.serializeAnnotations([
			{
				attachmentItemID: attachment.id,
				id: 'AAAAAAAA',
				type: 'image',
				position: { pageIndex: 0, rects: [[0, 0, 10, 10]] },
				imageAttachmentKey: 'KEY' + injected
			},
			{
				attachmentItemID: attachment.id,
				id: 'BBBBBBBB',
				type: 'image',
				position: { pageIndex: 0, rects: [[0, 0, 10, 10]] },
				image: 'data:image/png;base64,AAAA' + injected
			},
			{
				attachmentItemID: attachment.id,
				id: 'CCCCCCCC',
				type: 'highlight' + injected,
				position: { pageIndex: 0, rects: [[0, 0, 10, 10]] },
				text: 'Text'
			}
		]);
		let doc = new DOMParser().parseFromString(html, 'text/html');
		assert.isNull(doc.querySelector('.injected'));
		assert.equal(doc.querySelector('img[data-attachment-key]').getAttribute('data-attachment-key'), 'KEY' + injected);
	});

	it("should escape the annotation color in note templates", async function () {
		let attachment = await importPDFAttachment();
		let injected = '"><img src="x" class="injected">';
		let template = Zotero.Prefs.get('annotations.noteTemplates.highlight');
		Zotero.Prefs.set('annotations.noteTemplates.highlight', '<p><span data-color="{{color}}">{{highlight}}</span></p>');
		try {
			let { html } = Zotero.EditorInstanceUtilities.serializeAnnotations([{
				attachmentItemID: attachment.id,
				id: 'AAAAAAAA',
				type: 'highlight',
				color: '#ffd400' + injected,
				position: { pageIndex: 0, rects: [[0, 0, 10, 10]] },
				text: 'Text'
			}]);
			let doc = new DOMParser().parseFromString(html, 'text/html');
			assert.isNull(doc.querySelector('.injected'));
			assert.equal(doc.querySelector('[data-color]').getAttribute('data-color'), '#ffd400' + injected);
		}
		finally {
			Zotero.Prefs.set('annotations.noteTemplates.highlight', template);
		}
	});

	it("should show placeholder for image annotation with comment but without cache image", async function () {
		let attachment = await importPDFAttachment();
		let annotation = await createAnnotation('image', attachment);
		let cachePath = Zotero.Annotations.getCacheImagePath(annotation);
		await OS.File.remove(cachePath, { ignoreAbsent: true });
		let note = await Zotero.EditorInstance.createNoteFromAnnotations([annotation]);
		let placeholder = Zotero.getString('annotation-image-not-available');
		assert.include(note.note, placeholder);
		assert.include(note.note, annotation.annotationComment);
	});

	it("should show placeholder for image annotation without comment or cache image", async function () {
		let attachment = await importPDFAttachment();
		let annotation = await createAnnotation('image', attachment, { comment: '' });
		let cachePath = Zotero.Annotations.getCacheImagePath(annotation);
		await OS.File.remove(cachePath, { ignoreAbsent: true });
		let note = await Zotero.EditorInstance.createNoteFromAnnotations([annotation]);
		let placeholder = Zotero.getString('annotation-image-not-available');
		assert.include(note.note, placeholder);
	});
});
