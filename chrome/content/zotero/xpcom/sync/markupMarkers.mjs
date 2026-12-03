/*
	***** BEGIN LICENSE BLOCK *****

	Copyright © 2026 Corporation for Digital Scholarship
					 Falls Church, Virginia, USA
					 https://digitalscholar.org

	This file is part of Zotero.

	Zotero is free software: you can redistribute it and/or modify
	it under the terms of the GNU Affero General Public License as published by
	the Free Software Foundation, either version 3 of the License, or
	(at your option) any later version.

	Zotero is distributed in the hope that it will be useful,
	but WITHOUT ANY WARRANTY; without even the implied warranty of
	MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE.  See the
	GNU Affero General Public License for more details.

	You should have received a copy of the GNU Affero General Public License
	along with Zotero.  If not, see <http://www.gnu.org/licenses/>.

	***** END LICENSE BLOCK *****
*/

const lazy = {};
ChromeUtils.defineESModuleGetters(lazy, {
	Zotero: "chrome://zotero/content/zotero.mjs",
});


/**
 * Remove zero-width spaces after "<" in title-like fields, creator names, annotation page
 * labels, and note citation and annotation data, and restore note links prefixed with
 * "#blocked:", in local data and in the sync cache
 *
 * The cleaned values match the values stored on the server, so synced state and versions are
 * left unchanged. Runs before objects are loaded, so it updates the database directly.
 */
export async function removeMarkupMarkers() {
	lazy.Zotero.DB.requireTransaction();
	var marker = '\u200B';
	
	var fieldIDs = await lazy.Zotero.DB.columnQueryAsync(
		"SELECT fieldID FROM fieldsCombined WHERE fieldName IN "
			+ "('title', 'caseName', 'nameOfAct', 'subject')"
	);
	var rows = await lazy.Zotero.DB.queryAsync(
		"SELECT DISTINCT valueID, value FROM itemData JOIN itemDataValues USING (valueID) "
			+ `WHERE fieldID IN (${fieldIDs.join(', ')}) AND instr(value, ?) > 0`,
		marker
	);
	for (let { valueID, value } of rows) {
		let newValue = removeMarkers(value);
		if (newValue === value) {
			continue;
		}
		// Values are unique, so use the existing row for the value if there is one
		let existingID = await lazy.Zotero.DB.valueQueryAsync(
			"SELECT valueID FROM itemDataValues WHERE value=?", newValue
		);
		if (existingID) {
			await lazy.Zotero.DB.queryAsync(
				"UPDATE itemData SET valueID=? WHERE valueID=?", [existingID, valueID]
			);
			await lazy.Zotero.DB.queryAsync("DELETE FROM itemDataValues WHERE valueID=?", valueID);
		}
		else {
			await lazy.Zotero.DB.queryAsync(
				"UPDATE itemDataValues SET value=?, valueNormalized=? WHERE valueID=?",
				[newValue, lazy.Zotero.Utilities.Internal.normalizeForSearchStorage(newValue), valueID]
			);
		}
	}
	
	rows = await lazy.Zotero.DB.queryAsync(
		"SELECT creatorID, firstName, lastName, fieldMode FROM creators "
			+ "WHERE instr(firstName, ?) > 0 OR instr(lastName, ?) > 0",
		[marker, marker]
	);
	for (let { creatorID, firstName, lastName, fieldMode } of rows) {
		let newFirstName = removeMarkers(firstName);
		let newLastName = removeMarkers(lastName);
		if (newFirstName === firstName && newLastName === lastName) {
			continue;
		}
		// Names are unique, so use the existing creator with the names if there is one
		let existingID = await lazy.Zotero.DB.valueQueryAsync(
			"SELECT creatorID FROM creators WHERE firstName IS ? AND lastName IS ? "
				+ "AND fieldMode IS ?",
			[newFirstName, newLastName, fieldMode]
		);
		if (existingID) {
			await lazy.Zotero.DB.queryAsync(
				"UPDATE itemCreators SET creatorID=? WHERE creatorID=?", [existingID, creatorID]
			);
			await lazy.Zotero.DB.queryAsync("DELETE FROM creators WHERE creatorID=?", creatorID);
		}
		else {
			await lazy.Zotero.DB.queryAsync(
				"UPDATE creators SET firstName=?, lastName=?, firstNameNormalized=?, "
					+ "lastNameNormalized=? WHERE creatorID=?",
				[
					newFirstName,
					newLastName,
					lazy.Zotero.Utilities.Internal.normalizeForSearchStorage(newFirstName),
					lazy.Zotero.Utilities.Internal.normalizeForSearchStorage(newLastName),
					creatorID
				]
			);
		}
	}
	
	rows = await lazy.Zotero.DB.queryAsync(
		"SELECT itemID, pageLabel FROM itemAnnotations WHERE instr(pageLabel, ?) > 0", marker
	);
	for (let { itemID, pageLabel } of rows) {
		let newPageLabel = removeMarkers(pageLabel);
		if (newPageLabel !== pageLabel) {
			await lazy.Zotero.DB.queryAsync(
				"UPDATE itemAnnotations SET pageLabel=? WHERE itemID=?", [newPageLabel, itemID]
			);
		}
	}
	
	rows = await lazy.Zotero.DB.queryAsync(
		"SELECT itemID, note FROM itemNotes WHERE ((note LIKE ? OR note LIKE ?) "
			+ "AND (instr(note, ?) > 0 OR note LIKE ? ESCAPE '\\' OR note LIKE ?)) "
			+ "OR note LIKE ?",
		[
			'%data-citation%',
			'%data-annotation%',
			marker,
			'%\\%E2\\%80\\%8B%',
			'%u200b%',
			'%#blocked:%'
		]
	);
	for (let { itemID, note } of rows) {
		let newNote = removeNoteMarkers(note);
		if (newNote !== note) {
			await lazy.Zotero.DB.queryAsync(
				"UPDATE itemNotes SET note=? WHERE itemID=?", [newNote, itemID]
			);
		}
	}
	
	rows = await lazy.Zotero.DB.queryAsync(
		"SELECT libraryID, key, syncObjectTypeID, version, data FROM syncCache "
			+ "WHERE syncObjectTypeID=(SELECT syncObjectTypeID FROM syncObjectTypes WHERE name='item') "
			+ "AND (instr(data, ?) > 0 OR data LIKE ? ESCAPE '\\' OR data LIKE ? OR data LIKE ?)",
		[marker, '%\\%E2\\%80\\%8B%', '%u200b%', '%#blocked:%']
	);
	for (let row of rows) {
		let json;
		try {
			json = JSON.parse(row.data);
		}
		catch (e) {
			lazy.Zotero.logError(e);
			continue;
		}
		if (!removeMarkersFromItemJSON(json.data)) {
			continue;
		}
		await lazy.Zotero.DB.queryAsync(
			"UPDATE syncCache SET data=? WHERE libraryID=? AND key=? AND syncObjectTypeID=? "
				+ "AND version=?",
			[JSON.stringify(json), row.libraryID, row.key, row.syncObjectTypeID, row.version]
		);
	}
}


/**
 * Remove zero-width spaces directly after "<", literal or as an entity
 */
function removeMarkers(str) {
	if (typeof str != 'string' || !str.includes('\u200B')) {
		return str;
	}
	return str.replace(/(<|&lt;?|&#0*60;?|&#x0*3c;?)\u200B/gi, '$1');
}


/**
 * Remove markers from the raw values of a note's data-citation, data-citation-items, and
 * data-annotation attributes
 *
 * The values are left encoded. Markers can appear only in their JSON strings, URI-encoded or
 * not, after a "<" in any of its forms.
 */
function removeNoteDataMarkers(html) {
	if (typeof html != 'string') {
		return html;
	}
	var lowerHTML = html.toLowerCase();
	if ((!lowerHTML.includes('data-citation') && !lowerHTML.includes('data-annotation'))
			|| (!lowerHTML.includes('%e2%80%8b')
				&& !html.includes('\u200B')
				&& !lowerHTML.includes('u200b'))) {
		return html;
	}
	var lt = '%3C|<|%26lt(?:%3B)?|&lt;?|%26%230*60(?:%3B)?|&#0*60;?|%26%23x0*3c(?:%3B)?'
		+ '|&#x0*3c;?|%5Cu003c|\\\\u003c';
	var marker = '%E2%80%8B|\u200B|%5Cu200b|\\\\u200b';
	var markerRE = new RegExp(`(${lt})(?:${marker})`, 'gi');
	return replaceAttributeValues(
		html,
		'data-citation-items|data-citation|data-annotation',
		value => value.replace(markerRE, '$1')
	);
}


/**
 * Restore note links prefixed with "#blocked:"
 *
 * Only values that round-trip exactly, for chrome:, resource:, and file: URLs, are restored.
 */
function restoreNoteLinks(html) {
	if (typeof html != 'string' || !html.toLowerCase().includes('#blocked:')) {
		return html;
	}
	return replaceAttributeValues(html, 'href', getOriginalLinkValue);
}


/**
 * @param {String} value - Raw href value, possibly quoted
 * @return {String} - Original raw value, or the value itself if it isn't a blocked link
 */
function getOriginalLinkValue(value) {
	var prefix = '#blocked:';
	var inner = unquoteAttributeValue(value);
	if (!inner.startsWith(prefix)) {
		return value;
	}
	var originalInner = inner.slice(prefix.length).match(/^[^"'>\t\n\v\f\r ]*/)[0]
		.replace(/%([0-9a-f]{2})/gi, (_, hex) => String.fromCharCode(parseInt(hex, 16)));
	var quote = inner !== value ? value[0] : '';
	var original = quote + originalInner + quote;
	// Browsers ignore whitespace and control characters in URL schemes
	var compact = originalInner.replace(new RegExp('[\\x00-\\x20\\x7F]+', 'g'), '').toLowerCase();
	if (!/^(?:view-source:)?(?:chrome|resource|file):/.test(compact)
			|| requoteLinkValue(original, prefix + encodeLinkValue(originalInner)) !== value) {
		return value;
	}
	return original;
}


/**
 * Percent-encode the characters in a raw href value that are encoded in blocked links
 */
function encodeLinkValue(str) {
	return str.replace(
		new RegExp('[%"\'<>&=`\\x00-\\x20\\x7F]', 'g'),
		c => '%' + c.charCodeAt(0).toString(16)
			.toUpperCase()
			.padStart(2, '0')
	);
}


/**
 * Replace the content of a raw attribute value, keeping its quotes and the characters that
 * end it in other quoting
 */
function requoteLinkValue(value, content) {
	var inner = unquoteAttributeValue(value);
	var quote = inner !== value ? value[0] : '';
	return quote
		+ content.replace(/"/g, '%22').replace(/'/g, '%27')
		+ (inner.match(/["'>\t\n\v\f\r ]/g) || []).join('')
		+ quote;
}


function unquoteAttributeValue(value) {
	if (value.length >= 2 && (value[0] == '"' || value[0] == "'") && value.at(-1) == value[0]) {
		return value.slice(1, -1);
	}
	return value;
}


function removeNoteMarkers(html) {
	return restoreNoteLinks(removeNoteDataMarkers(html));
}


/**
 * Replace the raw values, possibly quoted, of attributes with the given names
 *
 * Every place a browser could see one of the attributes is included, even inside other
 * attributes' values.
 *
 * @param {String} names - Alternation of attribute names, as a regular expression
 * @param {Function} fn - Returns the new raw value for a raw value
 */
function replaceAttributeValues(html, names, fn) {
	var attrRE = new RegExp(
		`(?:${names})[\\x00-\\x20]*=[\\x00-\\x20]*("[^"]*"|'[^']*'|[^\\t\\n\\v\\f\\r >]*)`, 'iy'
	);
	var parseAttributeAt = (offset) => {
		attrRE.lastIndex = offset;
		var match = attrRE.exec(html);
		if (!match) {
			return null;
		}
		return {
			value: match[1],
			valueOffset: offset + match[0].length - match[1].length
		};
	};
	
	// From the end, so earlier offsets stay valid
	var offsets = [
		...html.matchAll(new RegExp(`(?<![a-z0-9_-])(?=(?:${names})[\\x00-\\x20]*=)`, 'gi'))
	]
		.map(match => match.index)
		.filter(offset => parseAttributeAt(offset));
	for (let i = offsets.length - 1; i >= 0; i--) {
		let attr = parseAttributeAt(offsets[i]);
		if (!attr) {
			continue;
		}
		let newValue = fn(attr.value);
		if (newValue === attr.value) {
			continue;
		}
		html = html.slice(0, attr.valueOffset)
			+ newValue
			+ html.slice(attr.valueOffset + attr.value.length);
	}
	return html;
}


/**
 * Remove markers from item API JSON
 *
 * @param {Object} json - Item API JSON, modified in place
 * @return {Boolean} - Whether anything changed
 */
function removeMarkersFromItemJSON(json) {
	if (!json || typeof json != 'object') {
		return false;
	}
	var changed = false;
	var clean = (obj, prop, fn) => {
		if (typeof obj[prop] != 'string') {
			return;
		}
		let value = fn(obj[prop]);
		if (value !== obj[prop]) {
			obj[prop] = value;
			changed = true;
		}
	};
	for (let field of ['title', 'caseName', 'nameOfAct', 'subject', 'annotationPageLabel']) {
		clean(json, field, removeMarkers);
	}
	if (Array.isArray(json.creators)) {
		for (let creator of json.creators) {
			if (!creator || typeof creator != 'object') {
				continue;
			}
			for (let prop of ['firstName', 'lastName', 'name']) {
				clean(creator, prop, removeMarkers);
			}
		}
	}
	clean(json, 'note', removeNoteMarkers);
	return changed;
}
