// Microsoft Word's native bibliography format (ECMA-376 / ISO 29500).
const NS = "http://schemas.openxmlformats.org/officeDocument/2006/bibliography";

let SOURCE_TYPES = {
	book: "Book",
	bookSection: "BookSection",
	journalArticle: "JournalArticle",
	magazineArticle: "ArticleInAPeriodical",
	newspaperArticle: "ArticleInAPeriodical",
	conferencePaper: "ConferenceProceedings",
	report: "Report",
	thesis: "Report",
	preprint: "Report",
	standard: "Report",
	webpage: "InternetSite",
	blogPost: "DocumentFromInternetSite",
	forumPost: "DocumentFromInternetSite",
	encyclopediaArticle: "BookSection",
	dictionaryEntry: "BookSection",
	patent: "Patent",
	film: "Film",
	videoRecording: "Film",
	audioRecording: "SoundRecording",
	podcast: "SoundRecording",
	interview: "Interview",
	artwork: "Art",
	case: "Case",
	presentation: "Misc",
};

let FIELDS = {
	Title: ["title"],
	BookTitle: ["bookTitle", "encyclopediaTitle", "dictionaryTitle"],
	JournalName: ["publicationTitle"],
	PeriodicalTitle: ["publicationTitle"],
	ConferenceName: ["conferenceName", "proceedingsTitle"],
	InternetSiteTitle: ["websiteTitle", "blogTitle", "forumTitle"],
	Publisher: ["publisher", "institution", "university", "label"],
	City: ["place"],
	Volume: ["volume"],
	Issue: ["issue"],
	Pages: ["pages"],
	Edition: ["edition"],
	NumberVolumes: ["numberOfVolumes"],
	StandardNumber: ["ISBN", "ISSN", "reportNumber", "standardNumber"],
	DOI: ["DOI"],
	URL: ["url"],
	PatentNumber: ["patentNumber"],
	Court: ["court"],
	CaseNumber: ["docketNumber"],
	Medium: ["medium", "format", "artworkMedium", "audioRecordingFormat", "videoRecordingFormat"],
	ProductionCompany: ["studio", "distributor"],
};

let CREATOR_ROLES = {
	author: "Author",
	editor: "Editor",
	translator: "Translator",
	bookAuthor: "BookAuthor",
	director: "Director",
	producer: "ProducerName",
	artist: "Artist",
	inventor: "Inventor",
	scriptwriter: "Writer",
	interviewer: "Interviewer",
	interviewee: "Interviewee",
	composer: "Composer",
	performer: "Performer",
};

function child(parent, name, value) {
	if (value === undefined || value === null || value === "") {
		return null;
	}
	let element = parent.ownerDocument.createElementNS(NS, "b:" + name);
	// XML 1.0 cannot represent some control characters or unpaired surrogates.
	element.textContent = String(value).replace(/[^\u0009\u000A\u000D\u0020-\uD7FF\uE000-\uFFFD\u{10000}-\u{10FFFF}]/gu, "");
	parent.appendChild(element);
	return element;
}

function container(parent, name) {
	let element = parent.ownerDocument.createElementNS(NS, "b:" + name);
	parent.appendChild(element);
	return element;
}

function directChild(parent, name) {
	return Array.from(parent.children).find(el => el.namespaceURI === NS && el.localName === name);
}

function addDate(source, date, suffix = "") {
	if (!date) return;
	child(source, "Year" + suffix, date.year);
	if (Number.isInteger(date.month) && date.month >= 0 && date.month < 12) {
		child(source, "Month" + suffix, date.month + 1);
	}
	if (date.day >= 1 && date.day <= 31) {
		child(source, "Day" + suffix, date.day);
	}
}

function addCreators(source, creators, primaryCreator) {
	let roles = new Map();
	for (const creator of creators || []) {
		let role = CREATOR_ROLES[creator.creatorType]
			|| (creator.creatorType === primaryCreator ? "Author" : null);
		if (!role || !(creator.name || creator.firstName || creator.lastName)) continue;
		if (!roles.has(role)) roles.set(role, []);
		roles.get(role).push(creator);
	}
	if (!roles.size) return;

	let author = container(source, "Author");
	for (const [role, names] of roles) {
		let group = container(author, role);
		if (names.length === 1 && names[0].name) {
			child(group, "Corporate", names[0].name);
		}
		else {
			// Word supports either one corporate name or a list of people, not both.
			// Preserve mixed names in the original order by using a single last-name field.
			let list = container(group, "NameList");
			for (const name of names) {
				let person = container(list, "Person");
				child(person, "Last", name.name || name.lastName);
				child(person, "First", name.firstName);
			}
		}
	}
}

function createSource(root, record, tag) {
	let { data, guid, date, accessDate, primaryCreator } = record;
	let source = root.ownerDocument.createElementNS(NS, "b:Source");
	let type = SOURCE_TYPES[data.itemType] || "Misc";
	child(source, "Tag", tag);
	child(source, "SourceType", type);
	child(source, "Guid", guid);
	for (const [name, keys] of Object.entries(FIELDS)) {
		if (name === "JournalName" && type !== "JournalArticle") continue;
		if (name === "PeriodicalTitle" && type !== "ArticleInAPeriodical") continue;
		child(source, name, keys.map(key => data[key]).find(Boolean));
	}
	addDate(source, date);
	addDate(source, accessDate, "Accessed");
	addCreators(source, data.creators, primaryCreator);
	return source;
}

/**
 * Merge selected records by stable GUID without deleting sources not in the
 * current selection. Preserve existing tags so Word citations can still refer
 * to the same source, and avoid reusing tags owned by other sources.
 */
export function mergeWordBibliography(xml, records, { DOMParser, XMLSerializer }) {
	let parser = new DOMParser();
	if (/<!DOCTYPE/i.test(xml || "")) {
		throw new Error("Unexpected DTD in Word bibliography");
	}
	let doc = parser.parseFromString(xml ?? (
		'<b:Sources xmlns:b="' + NS + '" xmlns="' + NS + '" SelectedStyle=""/>'
	), "application/xml");
	let root = doc.documentElement;
	if (root.namespaceURI !== NS || root.localName !== "Sources") {
		throw new Error("Invalid Word bibliography XML");
	}

	let byGuid = new Map();
	let tags = new Set();
	for (const source of root.children) {
		if (source.namespaceURI !== NS || source.localName !== "Source") continue;
		let guid = directChild(source, "Guid")?.textContent.toUpperCase();
		let tag = directChild(source, "Tag")?.textContent;
		if (guid) byGuid.set(guid, source);
		if (tag) tags.add(tag.toLowerCase());
	}
	for (const record of records) {
		let guid = record.guid.toUpperCase();
		let existing = byGuid.get(guid);
		let tag = existing && directChild(existing, "Tag")?.textContent;
		if (!tag) {
			tag = "Zotero_" + guid.replace(/[{}-]/g, "");
			let base = tag;
			for (let n = 2; tags.has(tag.toLowerCase()); n++) {
				tag = base + "_" + n;
			}
		}
		tags.add(tag.toLowerCase());
		let source = createSource(root, record, tag);
		if (existing) {
			root.replaceChild(source, existing);
		}
		else {
			root.appendChild(source);
		}
		byGuid.set(guid, source);
	}
	return '<?xml version="1.0" encoding="UTF-8"?>\n'
		+ new XMLSerializer().serializeToString(root) + "\n";
}

// Serialize read/merge/write operations across Zotero windows, so simultaneous
// exports cannot both read the same old file and then overwrite each other.
let pendingExport = Promise.resolve();

/**
 * Export regular items into the managed sources file, without touching Word's
 * own Sources.xml. A path override also allows isolated tests.
 */
export function exportWordBibliography(items, window, path = null) {
	let operation = pendingExport.then(async () => {
		let { Zotero } = ChromeUtils.importESModule("chrome://zotero/content/zotero.mjs");
		if (!path) {
			if (!Zotero.isWin) throw new Error("Word bibliography export requires Windows");
			let appData = Services.dirsvc.get("AppData", Ci.nsIFile).path;
			path = PathUtils.join(appData, "Microsoft", "Bibliography", "ZoteroSources.xml");
		}
		let regularItems = items.filter(item => item.isRegularItem() && !item.deleted);
		regularItems = [...new Map(regularItems.map(item => [item.id, item])).values()];
		if (!regularItems.length) throw new Error("No regular items to export");
		await Zotero.Items.loadDataTypes(regularItems, ["itemData", "creators"]);
		let records = [];
		for (const item of regularItems) {
			let data = {
				itemType: Zotero.ItemTypes.getName(item.itemTypeID),
				creators: item.getCreatorsJSON(),
			};
			for (const field of item.getUsedFields(true)) {
				data[field] = item.getField(field);
			}
			data.title ||= item.getField("title", false, true);
			// This file belongs to the local profile. Use its persistent user key
			// and library/item identifiers, which also survive initial account sync.
			let hash = Zotero.Utilities.Internal.md5(
				"ZoteroWordBibliography:" + Zotero.Users.getLocalUserKey() + ":" + item.libraryID + ":" + item.key
			).toUpperCase();
			let guid = "{" + hash.replace(/^(........)(....)(....)(....)(............)$/, "$1-$2-$3-$4-$5") + "}";
			let primaryID = Zotero.CreatorTypes.getPrimaryIDForType(item.itemTypeID);
			let date = item.getField("date", false, true);
			records.push({
				data,
				guid,
				date: Zotero.Date.strToDate(date),
				accessDate: Zotero.Date.strToDate((data.accessDate || "").slice(0, 10)),
				primaryCreator: primaryID ? Zotero.CreatorTypes.getName(primaryID) : null,
			});
		}

		let existing = null;
		if (await IOUtils.exists(path)) {
			existing = await IOUtils.readUTF8(path);
		}
		let xml = mergeWordBibliography(existing, records, window);
		await IOUtils.makeDirectory(PathUtils.parent(path), { createAncestors: true, ignoreExisting: true });
		await Zotero.File.putContentsAsync(path, xml);
		return path;
	});
	pendingExport = operation.catch(() => {});
	return operation;
}
