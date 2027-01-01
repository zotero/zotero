/*
	***** BEGIN LICENSE BLOCK *****
	
	Copyright © 2026 Corporation for Digital Scholarship
                     Vienna, Virginia, USA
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

/*

Handlers for the MCP tools defined in resource://zotero/mcp/tools.json, keyed by tool name in
camelCase without "zotero_", e.g. getItems for zotero_get_items.

Each takes the tool's arguments, already checked against its inputSchema, and the call's
context ({ clientID, signal, deadline }), and returns an MCP CallToolResult by the deadline (see
Zotero.MCP.CALL_BUDGET). It stops waiting for slow work then, and leaves it to finish in the
background. Tools with an outputSchema return Zotero.MCP.jsonResult() of a value matching it.
Permissions declared in tools.json are checked before the handler runs (see mcp.js); a handler
that needs one only sometimes asks for it with Zotero.MCP.Permissions.require(). Throw
Zotero.MCP.ToolError for errors the model should see, such as a key that doesn't exist; other
errors are logged and reported to the model by message.

Items are referred to by key, in the library given by the libraryID argument, by default My
Library, as in the Zotero web and local APIs. A tool that reads several returns keys that
don't exist, or are in the trash (except zotero_get_items, which returns trashed items with
deleted: true), as missing; a tool that changes things throws for them.

See README.md in this directory for the MCP server and tool design rules.

*/

Zotero.MCP.Tools = new function () {
	// What untilDeadline() gives when the deadline comes first
	const TIMED_OUT = Symbol('timedOut');
	
	const LAST_RESORT = 'As a last resort, ask the user to save it with the Zotero Connector from a '
		+ "browser where they're signed in to the site.";
	
	//
	// Library and schema -- Zotero itself, and the item types items can have
	//
	
	/**
	 * Zotero's version and profile, the libraries, and the permissions the app has been granted
	 */
	this.status = async function (_args, { clientID }) {
		// Null for a profile started by path that isn't in profiles.ini
		let { currentProfile } = Cc['@mozilla.org/toolkit/profile-service;1']
			.getService(Ci.nsIToolkitProfileService);
		let libraries = Zotero.Libraries.getAll().map(library => ({
			libraryID: library.libraryID,
			type: library.libraryType,
			name: library.name,
			editable: library.editable,
		}));
		return Zotero.MCP.jsonResult({
			zoteroVersion: Zotero.version,
			profile: { name: currentProfile?.name, path: Zotero.Profile.dir },
			client: clientID,
			libraries,
			// Reading needs no permission. Other actions ask the user unless granted here.
			permissions: Zotero.MCP.Permissions.getGrants(clientID),
		});
	};
	
	/**
	 * The item types an item can be, with their fields and creator types, as the web API's
	 * /itemTypes, /itemTypeFields and /itemTypeCreatorTypes give them
	 */
	this.getItemTypes = async function ({ itemTypes }) {
		let types = getRegularItemTypes().filter(type => itemTypes.includes(type.name));
		return Zotero.MCP.jsonResult({
			itemTypes: types.map(({ id, name }) => {
				let fieldIDs = Zotero.ItemFields.getItemTypeFields(id);
				let baseFields = {};
				for (let fieldID of fieldIDs) {
					let baseID = Zotero.ItemFields.getBaseIDFromTypeAndField(id, fieldID);
					if (baseID && baseID != fieldID) {
						baseFields[Zotero.ItemFields.getName(fieldID)] = Zotero.ItemFields.getName(baseID);
					}
				}
				return {
					itemType: name,
					fields: fieldIDs.map(fieldID => Zotero.ItemFields.getName(fieldID)),
					baseFields: nonEmpty(baseFields),
					// The primary one first
					creatorTypes: Zotero.CreatorTypes.getTypesForItemType(id).map(type => type.name),
				};
			}),
		});
	};
	
	/**
	 * Item types an item can be created as or changed to: not notes, attachments or annotations
	 */
	function getRegularItemTypes() {
		return Zotero.ItemTypes.getAll()
			.filter(type => !['note', 'attachment', 'annotation'].includes(type.name));
	}
	
	//
	// Items -- Regular items: finding, reading, adding, editing, retyping and merging them
	//
	
	const FILES_NOT_FOUND = "Zotero found no PDF or EPUB for items with fileSearch notFound. Find "
		+ "one elsewhere (e.g. arXiv, PubMed Central or the author's site) and attach it with "
		+ 'zotero_add_attachment. ' + LAST_RESORT;
	
	const FILES_PENDING = 'Zotero is still looking for files for items with fileSearch pending. '
		+ 'Call zotero_get_items later to see what it found.';
	
	const LOOKUPS_PENDING = 'Zotero is still looking up the identifiers with status pending. It '
		+ 'adds each item when its lookup finishes, and looks for its file if asked to. To get their '
		+ 'keys, search for them later with zotero_search, by anyField contains the identifier. If one '
		+ "doesn't turn up, Zotero couldn't find it: give its metadata as items.";
	
	const ITEMS_EXIST = 'Items with status exists were already in the library with the same DOI, '
		+ "ISBN, arXiv ID or PubMed ID, so they weren't added again, only to collectionKey if given. "
		+ 'Give allowDuplicates to add copies.';
	
	// Identifiers zotero_add_items looks up at a time, and max per call
	const LOOKUP_CONCURRENCY = 3;
	const MAX_IDENTIFIERS = 10;
	
	// Properties of item JSON from Zotero (e.g. zotero_get_items) that a new item doesn't take
	const EXISTING_ITEM_PROPERTIES = new Set([
		'key',
		'version',
		'parentItem',
		'collections',
		'relations',
		'deleted',
		'inPublications',
		'dateAdded',
		'dateModified',
		'link',
		'attachments',
		'notes',
	]);
	
	/**
	 * Search by Advanced Search conditions, in the library, a collection or a saved search, with
	 * matches in notes, attachments and annotations standing for the item they belong to
	 */
	this.search = async function ({
		conditions = [], libraryID, collectionKey, includeSubcollectionItems = false, savedSearchKey,
		inTrash = false, sortField = 'dateModified', sortDirection, limit = 25, offset = 0,
	}) {
		libraryID = getLibraryID(libraryID);
		if (collectionKey && savedSearchKey) {
			throw new Zotero.MCP.ToolError('Give collectionKey or savedSearchKey, not both');
		}
		if (inTrash && (collectionKey || savedSearchKey)) {
			throw new Zotero.MCP.ToolError('The trash is searched on its own, without collectionKey or savedSearchKey');
		}
		
		let items;
		// Conditions that name a child type (itemType is note) return those, not their items
		let resultLevel = 'item';
		if (savedSearchKey) {
			({ items, resultLevel } = await searchSavedSearch(
				getSavedSearch(libraryID, savedSearchKey), conditions
			));
		}
		else {
			// The scope, as in Zotero.CollectionTreeRow#getSearchObject()
			let scope = new Zotero.Search();
			scope.libraryID = libraryID;
			// The trash has notes and attachments trashed on their own too
			scope.addCondition(inTrash ? 'deleted' : 'noChildren', 'true');
			if (collectionKey) {
				let collection = getCollection(libraryID, collectionKey);
				scope.addCondition('collectionID', 'is', collection.id);
				if (includeSubcollectionItems) {
					scope.addCondition('recursive', 'true');
				}
			}
			let search = new Zotero.Search();
			search.libraryID = libraryID;
			search.setScope(scope, true);
			if (conditions.length) {
				let built;
				({ search: built, resultLevel } = buildSearch(libraryID, conditions));
				built.setScope(search, true);
				search = built;
			}
			// A search leaves out the trash unless told otherwise, so each search over it is
			// told, as in the trash's view (Zotero.CollectionTreeRow#getSearchObject())
			if (inTrash) {
				for (let each = search; each != scope; each = each.scope) {
					each.addCondition('deleted', 'true');
				}
			}
			items = await Zotero.Items.getAsync(await search.search());
		}
		if (inTrash) {
			items = items.filter(item => item.deleted);
		}
		else {
			if (resultLevel == 'item') {
				items = Zotero.Items.getTopLevel(items);
			}
			items = items.filter(item => !item.deleted);
		}
		sortItems(items, sortField, sortDirection);
		let page = items.slice(offset, offset + limit);
		return Zotero.MCP.jsonResult({
			libraryID,
			total: items.length,
			items: await Promise.all(page.map(describeItem)),
			nextOffset: offset + limit < items.length ? offset + limit : undefined,
		});
	};
	
	/**
	 * A saved search's results, narrowed by conditions. They're at the level the conditions
	 * name, e.g. the notes of the items it finds, or else at the saved search's own level.
	 */
	async function searchSavedSearch(savedSearch, conditions) {
		let savedLevel = getResultLevel(savedSearch);
		let found = await Zotero.Items.getAsync(await savedSearch.search());
		if (!conditions.length) {
			return { items: found, resultLevel: savedLevel };
		}
		let { search, resultLevel } = buildSearch(savedSearch.libraryID, conditions, savedLevel);
		let items = await Zotero.Items.getAsync(await search.search());
		// The same notes, attachments or annotations, or else those of the same items
		if (resultLevel == savedLevel && resultLevel != 'item') {
			let ids = new Set(found.map(item => item.id));
			items = items.filter(item => ids.has(item.id));
		}
		else {
			let topLevel = new Set(Zotero.Items.getTopLevel(found));
			items = items.filter(item => topLevel.has(item.topLevelItem));
		}
		return { items, resultLevel };
	}
	
	/**
	 * The kind of item a search returns: attachment, note or annotation, or else item, with
	 * matches in children standing for their items
	 */
	function getResultLevel(search) {
		let level = search.getResultLevel();
		return level == 'any' ? 'item' : level;
	}
	
	/**
	 * Items, notes and attachments as Zotero item JSON, with a regular item's attachments and
	 * notes, and an attachment's file
	 */
	this.getItems = async function ({ itemKeys, libraryID }) {
		libraryID = getLibraryID(libraryID);
		let { items: found, missing } = await getItemsByKey(libraryID, itemKeys, { includeTrashed: true });
		let items = [];
		for (let item of found) {
			// No tool takes the version, and pages are by index only
			let { version: _version, annotationPageLabel: _pageLabel, ...json } = item.toJSON();
			json.link = getSelectLink(item);
			json.relations = nonEmpty(json.relations);
			if (item.isTopLevelItem()) {
				json.collections = nonEmpty(item.getCollections().map((id) => {
					let collection = Zotero.Collections.get(id);
					return { key: collection.key, name: collection.name };
				}));
			}
			if (item.isRegularItem()) {
				json.attachments = nonEmpty(await Promise.all(
					Zotero.Items.get(item.getAttachments()).map(describeAttachment)
				));
				json.notes = nonEmpty(Zotero.Items.get(item.getNotes()).map(note => ({
					key: note.key,
					title: note.getNoteTitle(),
				})));
			}
			else if (item.isFileAttachment()) {
				let { link: _link, ...file } = await describeAttachment(item);
				Object.assign(json, file);
			}
			items.push(json);
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			items,
			missing: nonEmpty(missing),
		});
	};
	
	/**
	 * Sets of items Zotero considers duplicates, as its Duplicate Items view shows them
	 */
	this.listDuplicates = async function ({ libraryID, limit = 20, offset = 0 }) {
		libraryID = getLibraryID(libraryID);
		let sets = await Promise.all(
			(await new Zotero.Duplicates(libraryID).getSets()).map(ids => Zotero.Items.getAsync(ids))
		);
		for (let set of sets) {
			set.sort((a, b) => (a.dateAdded < b.dateAdded ? -1 : a.dateAdded > b.dateAdded ? 1 : 0));
		}
		sets.sort((a, b) => Zotero.localeCompare(a[0].getDisplayTitle(), b[0].getDisplayTitle()));
		let page = sets.slice(offset, offset + limit);
		return Zotero.MCP.jsonResult({
			libraryID,
			total: sets.length,
			sets: await Promise.all(page.map(set => Promise.all(set.map(async item => ({
				...await describeItem(item),
				DOI: item.getField('DOI') || undefined,
				ISBN: item.getField('ISBN') || undefined,
				dateAdded: Zotero.Date.sqlToISO8601(item.dateAdded),
			}))))),
			nextOffset: offset + limit < sets.length ? offset + limit : undefined,
		});
	};
	
	/**
	 * Add items by identifier or from item JSON, and look for their files
	 *
	 * Translators save in their own transactions, which can't be nested, so their items are
	 * made one undo step afterwards, with any JSON items.
	 *
	 * Identifiers are looked up a few at a time. Lookups still running at the call's deadline
	 * can't be stopped, as each saves its items when it finishes, so they're reported as
	 * pending and go on in the background, where their items become a later undo step.
	 */
	this.addItems = async function ({
		identifiers = [], items: json = [], collectionKey,
		findFiles = true, allowDuplicates = false, libraryID,
	}, { clientID, deadline }) {
		libraryID = getLibraryID(libraryID);
		if (!identifiers.length && !json.length) {
			throw new Zotero.MCP.ToolError('Give identifiers or items');
		}
		let collections = collectionKey ? [getCollection(libraryID, collectionKey).id] : false;
		
		// Checked before anything is added
		let jsonItems = json.map((data, i) => itemFromJSON(libraryID, data, `items[${i}]`));
		// Items already in the library aren't added again, only to the collection
		let findExisting = async keys => (allowDuplicates ? null : findExistingItem(libraryID, keys));
		let jsonResults = [];
		for (let [i, item] of jsonItems.entries()) {
			let existing = await findExisting(getItemIdentifierKeys(item));
			jsonResults.push(existing
				? { input: `items[${i}]`, status: 'exists', item: existing }
				: { input: `items[${i}]`, status: 'added', item });
		}
		jsonItems = jsonResults.filter(result => result.status == 'added').map(result => result.item);
		
		// { input, status, item, error }, or { lookup } in place of a lookup's results
		let results = [];
		let lookups = [];
		for (let input of identifiers) {
			let found = extractIdentifiers(input);
			if (!found.length) {
				results.push({
					input,
					status: 'failed',
					error: 'No DOI, ISBN, arXiv ID or PubMed ID found. Zotero only adds web pages '
						+ 'through the Zotero Connector. Find an identifier, or give the metadata '
						+ 'as items.',
				});
				continue;
			}
			for (let identifier of found) {
				let existing = await findExisting(getIdentifierKeys(identifier));
				if (existing) {
					results.push({ input, status: 'exists', item: existing });
					continue;
				}
				let lookup = { input, identifier, results: null };
				lookups.push(lookup);
				results.push({ lookup });
			}
		}
		if (lookups.length > MAX_IDENTIFIERS) {
			throw new Zotero.MCP.ToolError(`Give at most ${MAX_IDENTIFIERS} identifiers at once`);
		}
		// Save JSON items before lookups start so a failure in save() rolls back cleanly
		// without leaving looked-up items behind
		if (jsonItems.length) {
			await Zotero.DB.executeTransaction(async () => {
				for (let [i, item] of jsonItems.entries()) {
					if (collections) {
						item.setCollections(collections);
					}
					try {
						await item.save({ skipSelect: true });
					}
					catch (e) {
						throw new Zotero.MCP.ToolError(`items[${i}]: ${e.message}`);
					}
				}
			});
		}
		let queue = [...lookups];
		let lookUpNext = async () => {
			for (let lookup = queue.shift(); lookup; lookup = queue.shift()) {
				lookup.results = await lookUp(lookup, libraryID, collections);
			}
		};
		let lookedUp = Promise.all(Array.from({ length: LOOKUP_CONCURRENCY }, lookUpNext));
		await untilDeadline(lookedUp, deadline);
		let pending = lookups.filter(lookup => !lookup.results);
		results = results.flatMap(({ lookup, ...result }) => {
			if (!lookup) {
				return [result];
			}
			return lookup.results ?? [{ input: lookup.input, status: 'pending' }];
		});
		// Saved by translators
		let translated = results.filter(result => result.status == 'added').map(result => result.item);
		results.push(...jsonResults);
		let existing = [...new Set(results.filter(result => result.status == 'exists').map(result => result.item))];
		let toCollect = collections ? existing.filter(item => !item.inCollection(collections[0])) : [];
		
		if (translated.length || jsonItems.length || toCollect.length) {
			await edit(clientID, async () => {
				for (let item of [...translated, ...jsonItems]) {
					Zotero.UndoHistory.stageCreation(item);
				}
				for (let item of toCollect) {
					item.addToCollection(collections[0]);
					await item.save();
				}
			}, toCollect);
		}
		let canFindFiles = findFiles && Zotero.Libraries.get(libraryID).filesEditable;
		if (pending.length) {
			lookedUp.then(() => addLookedUpLate(pending, clientID, canFindFiles)).catch(e => Zotero.logError(e));
		}
		
		// Like Find Full Text, for new items that can have one
		let searched = new Set();
		let searching = false;
		if (canFindFiles) {
			let items = [...translated, ...jsonItems].filter(item => Zotero.Attachments.canFindFileForItem(item));
			items.forEach(item => searched.add(item));
			if (items.length) {
				let search = Zotero.Attachments.addAvailableFiles(items).catch(e => Zotero.logError(e));
				searching = await untilDeadline(search, deadline) === TIMED_OUT;
			}
		}
		
		let notices = new Set();
		if (pending.length) {
			notices.add(LOOKUPS_PENDING);
		}
		if (existing.length) {
			notices.add(ITEMS_EXIST);
		}
		let output = [];
		for (let { input, status, item, error } of results) {
			if (!item) {
				output.push({ input, status, error });
				continue;
			}
			// All of a new item's attachments, rather than the best one and counts
			let {
				bestAttachment: _bestAttachment, attachmentCount: _attachmentCount, noteCount: _noteCount,
				annotationCount: _annotationCount, ...summary
			} = await describeItem(item);
			summary.attachments = nonEmpty(await Promise.all(
				Zotero.Items.get(item.getAttachments()).map(describeAttachment)
			));
			if (searched.has(item) && !summary.attachments) {
				summary.fileSearch = searching ? 'pending' : 'notFound';
				notices.add(searching ? FILES_PENDING : FILES_NOT_FOUND);
			}
			output.push({ input, status, ...summary });
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			results: output,
			notice: notices.size ? [...notices].join(' ') : undefined,
		});
	};
	
	// What a zotero_update_items change has besides fields
	const CHANGE_PROPERTIES = new Set([
		'key', 'creators', 'addTags', 'removeTags', 'addToCollections', 'removeFromCollections',
		'addRelatedItems', 'removeRelatedItems',
	]);
	
	/**
	 * Change items' fields, creators, tags, collections and related items, all or none:
	 * everything is checked before anything changes
	 */
	this.updateItems = async function ({ changes, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		let checked = [];
		for (let change of changes) {
			// Fields are the change's other properties, as in item JSON
			let fields = Object.entries(change).filter(([name]) => !CHANGE_PROPERTIES.has(name));
			let item = await getItem(libraryID, change.key);
			if (!item.isEditable()) {
				throw new Zotero.MCP.ToolError(`${item.key} can't be edited`);
			}
			for (let [field, value] of fields) {
				checkField(item, field, value);
			}
			if (change.creators) {
				checkCreators(item, change.creators);
			}
			let tags = [...change.addTags ?? [], ...change.removeTags ?? []];
			if (tags.some(tag => !tag.trim())) {
				throw new Zotero.MCP.ToolError('Tags must not be empty');
			}
			let addTo = (change.addToCollections ?? []).map(key => getCollection(libraryID, key));
			let removeFrom = (change.removeFromCollections ?? []).map(key => getCollection(libraryID, key));
			if ((addTo.length || removeFrom.length) && !item.isTopLevelItem()) {
				throw new Zotero.MCP.ToolError(
					`${item.key} is a child item, which is in the collections of its parent item `
						+ `${item.parentKey}`
				);
			}
			// Relating writes to both items
			let getRelated = async (keys = []) => Promise.all(keys.map(async (key) => {
				let other = await getItem(libraryID, key);
				if (other == item) {
					throw new Zotero.MCP.ToolError(`${item.key} can't be related to itself`);
				}
				if (!other.isEditable()) {
					throw new Zotero.MCP.ToolError(`${other.key} can't be edited`);
				}
				return other;
			}));
			let relate = await getRelated(change.addRelatedItems);
			let unrelate = await getRelated(change.removeRelatedItems);
			checked.push({ item, change, fields, addTo, removeFrom, relate, unrelate });
		}
		
		let items = [...new Set(checked.map(({ item }) => item))];
		let others = new Set(checked.flatMap(({ relate, unrelate }) => [...relate, ...unrelate]));
		await edit(clientID, async () => {
			for (let { item, change, fields, addTo, removeFrom, relate, unrelate } of checked) {
				for (let [field, value] of fields) {
					item.setField(field, value);
				}
				if (change.creators) {
					item.setCreators(change.creators, { strict: true });
				}
				for (let tag of change.addTags ?? []) {
					item.addTag(tag.trim());
				}
				for (let tag of change.removeTags ?? []) {
					item.removeTag(tag.trim());
				}
				for (let collection of addTo) {
					item.addToCollection(collection.id);
				}
				for (let collection of removeFrom) {
					item.removeFromCollection(collection.id);
				}
				for (let other of relate) {
					item.addRelatedItem(other);
					other.addRelatedItem(item);
				}
				for (let other of unrelate) {
					await item.removeRelatedItem(other);
					await other.removeRelatedItem(item);
				}
				await item.save();
			}
			// As Relate Items does, relating doesn't count as modifying the other item
			for (let other of others) {
				await other.save({ skipDateModifiedUpdate: true });
			}
		}, [...items, ...others]);
		return Zotero.MCP.jsonResult({
			libraryID,
			items: items.map(item => ({ key: item.key, link: getSelectLink(item) })),
		});
	};
	
	/**
	 * Change items' types, as the item pane's Item Type menu does, all or none
	 */
	this.changeItemTypes = async function ({ changes, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		let items = [];
		for (let { key } of changes) {
			let item = await getItem(libraryID, key);
			if (!item.isEditable()) {
				throw new Zotero.MCP.ToolError(`${item.key} can't be edited`);
			}
			// Zotero.Item.setType() doesn't change notes, attachments or annotations
			if (!item.isRegularItem()) {
				throw new Zotero.MCP.ToolError(
					`${item.key} is ${item.isNote() ? 'a note' : 'an ' + item.itemType}, whose type can't be changed`
				);
			}
			if (items.includes(item)) {
				throw new Zotero.MCP.ToolError(`${item.key} is in changes more than once`);
			}
			items.push(item);
		}
		
		let changed = await edit(clientID, async () => {
			let changed = [];
			for (let [i, item] of items.entries()) {
				let oldItemType = item.itemType;
				let {
					movedFields,
					removedFields,
					changedCreatorTypes,
				} = item.setType(Zotero.ItemTypes.getID(changes[i].itemType));
				await item.save();
				changed.push({
					item,
					oldItemType,
					movedFields: nonEmpty(movedFields),
					removedFields: nonEmpty(removedFields),
					changedCreatorTypes: nonEmpty(changedCreatorTypes.map(({ index, from, to }) => {
						let creator = item.getCreator(index);
						return {
							name: [creator.firstName, creator.lastName].filter(Boolean).join(' '),
							from,
							to,
						};
					})),
				});
			}
			return changed;
		}, items);
		return Zotero.MCP.jsonResult({
			libraryID,
			items: changed.map(({ item, ...change }) => ({
				key: item.key,
				itemType: item.itemType,
				link: getSelectLink(item),
				...change,
			})),
		});
	};
	
	/**
	 * Merge duplicates as Zotero's merge pane does: the master item gets the others' notes,
	 * attachments, tags, collections and relations, and the others go to the trash
	 */
	this.mergeItems = async function ({ itemKeys, masterKey, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		itemKeys = [...new Set(itemKeys)];
		if (itemKeys.length < 2) {
			throw new Zotero.MCP.ToolError('Give at least two items to merge');
		}
		let items = [];
		for (let key of itemKeys) {
			let item = await getItem(libraryID, key);
			if (!item.isRegularItem()) {
				throw new Zotero.MCP.ToolError(
					`${item.key} is ${item.isNote() ? 'a note' : 'an ' + item.itemType}. Only regular items can be merged.`
				);
			}
			if (!item.isEditable()) {
				throw new Zotero.MCP.ToolError(`${item.key} can't be changed`);
			}
			items.push(item);
		}
		if (new Set(items.map(item => item.itemTypeID)).size > 1) {
			throw new Zotero.MCP.ToolError(
				'Items of different types can\'t be merged. Change their types with zotero_change_item_types first.'
			);
		}
		// The oldest by default, as in the merge pane
		let master = masterKey
			? items.find(item => item.key == masterKey)
			: items.reduce((oldest, item) => (item.dateAdded < oldest.dateAdded ? item : oldest));
		if (!master) {
			throw new Zotero.MCP.ToolError('masterKey must be one of itemKeys');
		}
		let others = items.filter(item => item != master);
		let { mergeItems } = ChromeUtils.importESModule('chrome://zotero/content/mergeItems.mjs');
		await mergeItems(master, others, {
			undoAction: 'undo-action-mcp-changes',
			undoActionArgs: { app: Zotero.MCP.Apps.getDisplayName(clientID) },
		});
		return Zotero.MCP.jsonResult({
			libraryID,
			key: master.key,
			trashed: others.map(item => item.key),
			link: getSelectLink(master),
		});
	};
	
	/**
	 * Look up an identifier for zotero_add_items, saving the items found
	 *
	 * @return {Promise<Object[]>} Its results, { input, status, item, error }
	 */
	async function lookUp({ input, identifier }, libraryID, collections) {
		try {
			let translate = new Zotero.Translate.Search();
			translate.setIdentifier(identifier);
			translate.setTranslator(await translate.getTranslators());
			// Files are found afterwards instead, so the call doesn't wait for downloads
			let items = await translate.translate({ libraryID, collections, saveAttachments: false });
			if (!items.length) {
				throw new Error('No items');
			}
			return items.map(item => ({ input, status: 'added', item }));
		}
		catch (e) {
			Zotero.debug(e, 2);
			return [{
				input,
				status: 'failed',
				error: `Zotero couldn't find ${Object.keys(identifier)[0]} `
					+ `${Object.values(identifier)[0]}. Check it, or give the metadata as items.`,
			}];
		}
	}
	
	/**
	 * Make the items of lookups that finished after zotero_add_items returned one undo step of
	 * their own, and look for their files
	 */
	async function addLookedUpLate(lookups, clientID, findFiles) {
		let items = lookups.flatMap(lookup => lookup.results)
			.filter(result => result.status == 'added')
			.map(result => result.item);
		if (!items.length) {
			return;
		}
		await edit(clientID, async () => {
			for (let item of items) {
				Zotero.UndoHistory.stageCreation(item);
			}
		});
		let findable = findFiles ? items.filter(item => Zotero.Attachments.canFindFileForItem(item)) : [];
		if (findable.length) {
			await Zotero.Attachments.addAvailableFiles(findable);
		}
	}
	
	/**
	 * A new item from item JSON, checked but not saved
	 *
	 * @param {String} input - Where the JSON is in the arguments, for errors
	 */
	function itemFromJSON(libraryID, data, input) {
		let json = { ...data };
		for (let property of EXISTING_ITEM_PROPERTIES) {
			delete json[property];
		}
		let item = new Zotero.Item();
		item.libraryID = libraryID;
		try {
			item.fromJSON(json, { strict: true });
		}
		catch (e) {
			throw new Zotero.MCP.ToolError(`${input}: ${e.message}`);
		}
		return item;
	}
	
	/**
	 * Identifiers in a string, as in Add Item by Identifier, also from PubMed URLs, whose
	 * IDs extractIdentifiers() doesn't take after a slash
	 *
	 * @return {Object[]} e.g. [{ DOI: '10.1000/xyz' }]
	 */
	function extractIdentifiers(text) {
		text = text.replace(/^https?:\/\/(?:pubmed\.ncbi\.nlm\.nih\.gov|www\.ncbi\.nlm\.nih\.gov\/pubmed)\/(\d+)\/?$/i, '$1');
		return Zotero.Utilities.extractIdentifiers(text);
	}
	
	/**
	 * Keys for the identifiers that make two items the same work, as "doi:…", "isbn:…",
	 * "arxiv:…" and "pmid:…", which match however the identifier is written: an ISBN-10 and
	 * its ISBN-13, an arXiv ID with and without its version or as an arXiv DOI
	 *
	 * @param {Object} identifiers - { DOI, ISBN, arXiv, PMID }, each a string or strings
	 * @return {String[]}
	 */
	function getIdentifierKeys({ DOI = [], ISBN = [], arXiv = [], PMID = [] }) {
		let keys = [];
		let addArXiv = id => keys.push('arxiv:' + id.replace(/^arxiv:/i, '').replace(/v\d+$/, '').toLowerCase());
		for (let value of [DOI].flat()) {
			let doi = Zotero.Utilities.cleanDOI(value);
			if (doi) {
				doi = doi.toLowerCase();
				keys.push('doi:' + doi);
				let arXivID = doi.match(/^10\.48550\/arxiv\.(.+)$/)?.[1];
				if (arXivID) {
					addArXiv(arXivID);
				}
			}
		}
		// A field can have several ISBNs
		for (let isbn of [ISBN].flat().flatMap(value => value.split(/[\s,;]+/))) {
			if (Zotero.Utilities.cleanISBN(isbn)) {
				keys.push('isbn:' + Zotero.Utilities.toISBN13(isbn));
			}
		}
		[arXiv].flat().filter(Boolean).forEach(addArXiv);
		for (let pmid of [PMID].flat()) {
			if (/^\d+$/.test(pmid)) {
				keys.push('pmid:' + pmid);
			}
		}
		return keys;
	}
	
	// Fields an item's identifiers are in
	const IDENTIFIER_FIELDS = ['DOI', 'ISBN', 'extra', 'archiveID', 'url'];
	
	/**
	 * @return {String[]} getIdentifierKeys() of an item, from its fields, Extra and arXiv URL
	 */
	function getItemIdentifierKeys(item) {
		let extra = item.getField('extra');
		let fromExtra = name => [...extra.matchAll(new RegExp(`^${name}:\\s*(\\S+)`, 'gim'))].map(m => m[1]);
		let archiveID = item.getField('archiveID');
		let arXivURL = item.getField('url').match(/arxiv\.org\/(?:abs|pdf)\/([^?#]+?)(?:\.pdf)?$/i);
		return getIdentifierKeys({
			DOI: [item.getField('DOI'), ...fromExtra('DOI')],
			ISBN: item.getField('ISBN'),
			arXiv: [
				...fromExtra('arXiv'),
				/^arxiv:/i.test(archiveID) ? archiveID : '',
				arXivURL?.[1] ?? '',
			],
			PMID: fromExtra('PMID'),
		});
	}
	
	/**
	 * The oldest regular item outside the trash with any of the identifier keys
	 *
	 * @param {String[]} keys - From getIdentifierKeys()
	 * @return {Promise<Zotero.Item|null>}
	 */
	async function findExistingItem(libraryID, keys) {
		if (!keys.length) {
			return null;
		}
		let escape = value => value.replace(/[\\%_]/g, '\\$&');
		// ISBNs are written with and without hyphens, so every ISBN field is a candidate
		let isbnFieldID = Zotero.ItemFields.getID('ISBN');
		let needles = keys.filter(key => !key.startsWith('isbn:')).map(key => key.slice(key.indexOf(':') + 1));
		let conditions = needles.map(() => "value LIKE ? ESCAPE '\\'");
		if (keys.some(key => key.startsWith('isbn:'))) {
			conditions.push('fieldID = ' + isbnFieldID);
		}
		let fieldIDs = IDENTIFIER_FIELDS.map(field => Zotero.ItemFields.getID(field));
		let ids = await Zotero.DB.columnQueryAsync(
			'SELECT DISTINCT itemID FROM items JOIN itemData USING (itemID) JOIN itemDataValues USING (valueID) '
				+ `WHERE libraryID = ? AND fieldID IN (${fieldIDs.join(', ')}) `
				+ 'AND itemID NOT IN (SELECT itemID FROM deletedItems) '
				+ `AND (${conditions.join(' OR ')})`,
			[libraryID, ...needles.map(needle => `%${escape(needle)}%`)]
		);
		let matches = (await Zotero.Items.getAsync(ids))
			.filter(item => item.isRegularItem() && getItemIdentifierKeys(item).some(key => keys.includes(key)))
			.sort((a, b) => (a.dateAdded < b.dateAdded ? -1 : 1));
		return matches[0] ?? null;
	}
	
	function sortItems(items, sort, direction) {
		let value = {
			dateModified: item => item.dateModified,
			dateAdded: item => item.dateAdded,
			title: item => item.getDisplayTitle(),
			creator: item => (item.isRegularItem() ? item.getField('firstCreator', true) : ''),
			// Multipart dates ("2020-05-00 May 2020") sort by their first part
			date: item => (item.isRegularItem() ? item.getField('date', true, true).slice(0, 10) : ''),
		}[sort];
		let compare = sort == 'title' || sort == 'creator'
			? (a, b) => Zotero.localeCompare(a, b)
			: (a, b) => (a < b ? -1 : a > b ? 1 : 0);
		// Newest first for dates, A to Z otherwise
		let sign = (direction ?? (sort.startsWith('date') ? 'desc' : 'asc')) == 'desc' ? -1 : 1;
		let values = new Map(items.map(item => [item, value(item)]));
		items.sort((a, b) => sign * compare(values.get(a), values.get(b)));
	}
	
	/**
	 * @throws {Zotero.MCP.ToolError} If a field isn't valid for the item's type
	 */
	function checkField(item, field, value) {
		let fieldID = Zotero.ItemFields.getID(field);
		// Base fields (e.g. publicationTitle) stand for the type's own (e.g. bookTitle)
		fieldID = fieldID && (Zotero.ItemFields.getFieldIDFromTypeAndBase(item.itemTypeID, fieldID) || fieldID);
		if (!fieldID || !Zotero.ItemFields.isValidForType(fieldID, item.itemTypeID)) {
			let fields = Zotero.ItemFields.getItemTypeFields(item.itemTypeID)
				.map(id => Zotero.ItemFields.getName(id));
			throw new Zotero.MCP.ToolError(
				`${item.key}: ${field} isn't a field of item type ${item.itemType}. `
					+ (fields.length ? `Its fields are ${fields.join(', ')}.` : 'It has no fields.')
			);
		}
		if (fieldID == Zotero.ItemFields.getID('accessDate')
				&& value && value != 'CURRENT_TIMESTAMP'
				&& !Zotero.Date.isISODate(value)
				&& !Zotero.Date.isSQLDate(value)
				&& !Zotero.Date.isSQLDateTime(value)) {
			throw new Zotero.MCP.ToolError(
				`${item.key}: invalid value ${JSON.stringify(value)} for accessDate. `
					+ 'Use an ISO 8601 date like 2024-01-15 or 2024-01-15T12:00:00Z.'
			);
		}
	}
	
	/**
	 * @throws {Zotero.MCP.ToolError} If a creator type isn't valid for the item's type
	 */
	function checkCreators(item, creators) {
		let types = Zotero.CreatorTypes.getTypesForItemType(item.itemTypeID).map(type => type.name);
		for (let creator of creators) {
			if (!types.includes(creator.creatorType)) {
				throw new Zotero.MCP.ToolError(
					`${item.key}: ${creator.creatorType} isn't a creator type of item type ${item.itemType}. `
						+ (types.length ? `Its creator types are ${types.join(', ')}.` : 'It has no creators.')
				);
			}
			if ((creator.lastName !== undefined && !creator.lastName.trim())
					|| (creator.name !== undefined && !creator.name.trim())) {
				throw new Zotero.MCP.ToolError(`${item.key}: creator name must not be empty`);
			}
		}
	}
	
	//
	// Collections -- The collection tree
	//
	
	/**
	 * All the library's collections, or all those inside a collection, at every depth
	 */
	this.listCollections = async function ({
		libraryID, collectionKey, includeSubcollectionItems = false, inTrash = false,
	}) {
		libraryID = getLibraryID(libraryID);
		if (inTrash && collectionKey) {
			throw new Zotero.MCP.ToolError('Give inTrash without collectionKey');
		}
		let collections;
		if (collectionKey) {
			let parent = getCollection(libraryID, collectionKey);
			collections = Zotero.Collections.getByParent(parent.id, true, inTrash);
		}
		else {
			collections = Zotero.Collections.getByLibrary(libraryID, true, inTrash);
		}
		if (inTrash) {
			collections = collections.filter(collection => collection.deleted);
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			collections: collections.map(collection => ({
				key: collection.key,
				name: collection.name,
				parentCollection: collection.parentKey || undefined,
				itemCount: includeSubcollectionItems
					? new Set([collection, ...Zotero.Collections.getByParent(collection.id, true)]
						.flatMap(c => c.getChildItems(true))).size
					: collection.getChildItems(true).length,
				link: getSelectLink(collection),
			})),
		});
	};
	
	/**
	 * Create a collection
	 */
	this.addCollection = async function ({ name, parentCollection: parentKey, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		return saveCollection(clientID, new Zotero.Collection({ libraryID }), { name, parentKey });
	};
	
	/**
	 * Rename a collection, or move it
	 */
	this.updateCollection = async function ({ collectionKey, name, parentCollection: parentKey, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		if (name === undefined && parentKey === undefined) {
			throw new Zotero.MCP.ToolError('Give name, or parentCollection to move it (null for the top level)');
		}
		return saveCollection(clientID, getCollection(libraryID, collectionKey), { name, parentKey });
	};
	
	async function saveCollection(clientID, collection, { name, parentKey }) {
		let { libraryID } = collection;
		name = name?.trim();
		if (name === '') {
			throw new Zotero.MCP.ToolError('name must not be empty');
		}
		let parent = parentKey ? getCollection(libraryID, parentKey) : null;
		let result;
		// Checked and changed inside the transaction, so that concurrent calls can't
		// interleave, e.g. two moves that together put a collection inside itself
		await edit(clientID, async () => {
			if (parent && collection.id
					&& (parent.id == collection.id || collection.hasDescendent('collection', parent.id))) {
				throw new Zotero.MCP.ToolError(`${collection.key} can't be moved into itself or a subcollection`);
			}
			if (name) {
				collection.name = name;
			}
			if (parentKey !== undefined) {
				collection.parentKey = parent?.key ?? false;
			}
			// New collections aren't selected, so as not to disturb the user
			await collection.save({ skipSelect: true });
			result = {
				libraryID,
				key: collection.key,
				name: collection.name,
				parentCollection: collection.parentKey || undefined,
				link: getSelectLink(collection),
			};
		}, [collection]);
		return Zotero.MCP.jsonResult(result);
	}
	
	//
	// Tags -- Tags across a library
	//
	
	/**
	 * Tags in the library, colored tags first (in the tag selector's order), then by how
	 * many items have them
	 */
	this.listTags = async function ({ libraryID, query, limit = 100, offset = 0 }) {
		libraryID = getLibraryID(libraryID);
		let rows = await Zotero.DB.queryAsync(
			'SELECT name, COUNT(DISTINCT itemID) AS count FROM tags '
				+ 'JOIN itemTags USING (tagID) JOIN items USING (itemID) '
				+ 'WHERE libraryID=? AND itemID NOT IN (SELECT itemID FROM deletedItems) '
				+ 'GROUP BY name',
			libraryID
		);
		let counts = new Map(rows.map(row => [row.name, row.count]));
		let colors = Zotero.Tags.getColors(libraryID);
		// Colored tags show in the tag selector even when no item has them
		let names = new Set([...counts.keys(), ...colors.keys()]);
		let tags = [...names].map(name => ({
			tag: name,
			itemCount: counts.get(name) ?? 0,
			color: getTagColorName(colors.get(name)?.color),
		}));
		if (query) {
			query = Zotero.Utilities.Internal.normalizeForSearch(query);
			tags = tags.filter(tag => Zotero.Utilities.Internal.normalizeForSearch(tag.tag).includes(query));
		}
		let position = name => colors.get(name)?.position ?? Infinity;
		tags.sort((a, b) => position(a.tag) - position(b.tag)
			|| b.itemCount - a.itemCount
			|| Zotero.localeCompare(a.tag, b.tag));
		return Zotero.MCP.jsonResult({
			libraryID,
			total: tags.length,
			tags: tags.slice(offset, offset + limit),
			nextOffset: offset + limit < tags.length ? offset + limit : undefined,
		});
	};
	
	/**
	 * Rename tags across a library, merging them if they're renamed to one name
	 */
	this.renameTags = async function ({ tags, newName, libraryID }, { clientID }) {
		return changeTags(clientID, getLibraryID(libraryID), tags, newName);
	};
	
	/**
	 * Remove tags from every item in a library that has them
	 */
	this.deleteTags = async function ({ tags, libraryID }, { clientID }) {
		return changeTags(clientID, getLibraryID(libraryID), tags);
	};
	
	/**
	 * Set or remove a tag's color, or its number key
	 */
	this.setTagColor = async function ({ tag, color, position, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		tag = tag.trim();
		if (!tag) {
			throw new Zotero.MCP.ToolError('Tags must not be empty');
		}
		let colors = Zotero.Tags.getColors(libraryID);
		// Without a color, the tag keeps its own, e.g. to move it to another number key
		if (color === undefined) {
			color = colors.get(tag)?.color;
			if (!color) {
				throw new Zotero.MCP.ToolError(`${tag} has no color. Give color too.`);
			}
		}
		else if (color) {
			color = Zotero.Tags.COLORS.find(([key]) => key == 'general.' + color)?.[1];
		}
		if (color && !colors.has(tag) && colors.size >= Zotero.Tags.MAX_COLORED_TAGS) {
			throw new Zotero.MCP.ToolError(
				`Only ${Zotero.Tags.MAX_COLORED_TAGS} tags can have colors, one per number key. `
					+ 'Remove the color of another tag first.'
			);
		}
		await edit(clientID, () => Zotero.Tags.setColor(libraryID, tag, color || false, position && position - 1));
		let set = Zotero.Tags.getColor(libraryID, tag);
		// A colored tag no items have is allowed, but usually a typo, and takes one of the slots
		let notice;
		let tagID = Zotero.Tags.getID(tag);
		if (set && !(tagID && (await Zotero.Tags.getTagItems(libraryID, tagID)).length)) {
			let similar = await Zotero.DB.columnQueryAsync(
				'SELECT DISTINCT name FROM tags JOIN itemTags USING (tagID) JOIN items USING (itemID) '
					+ 'WHERE libraryID = ? AND LOWER(name) = LOWER(?) AND name != ?',
				[libraryID, tag, tag]
			);
			notice = `No items have the tag ${tag}, but it's colored anyway.`
				+ (similar.length ? ` Tags are case-sensitive: did you mean ${similar.join(' or ')}?` : '');
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			tag,
			color: getTagColorName(set?.color),
			position: set ? set.position + 1 : undefined,
			notice,
		});
	};
	
	/**
	 * Rename the tags to newName on each item that has them, or remove them without one
	 *
	 * This changes each item, as one undo step, rather than going through Zotero.Tags.rename()
	 * and removeFromLibrary(), which write to the database directly and so can't be undone.
	 */
	async function changeTags(clientID, libraryID, tags, newName) {
		let library = Zotero.Libraries.get(libraryID);
		tags = [...new Set(tags.map(tag => tag.trim()))];
		newName = newName?.trim();
		if (tags.some(tag => !tag) || newName === '') {
			throw new Zotero.MCP.ToolError('Tags must not be empty');
		}
		let colors = Zotero.Tags.getColors(libraryID);
		if (newName !== undefined) {
			tags = tags.filter(tag => tag != newName);
			if (!tags.length) {
				throw new Zotero.MCP.ToolError(`The tag is already named ${JSON.stringify(newName)}`);
			}
		}
		let itemIDs = new Set();
		let missing = [];
		for (let tag of tags) {
			let tagID = Zotero.Tags.getID(tag);
			let ids = tagID ? await Zotero.Tags.getTagItems(libraryID, tagID) : [];
			if (!ids.length && !colors.has(tag)) {
				missing.push(tag);
			}
			ids.forEach(id => itemIDs.add(id));
		}
		if (missing.length) {
			throw new Zotero.MCP.ToolError(
				`No items in ${library.name} have the tags ${missing.map(tag => JSON.stringify(tag)).join(', ')}. `
					+ 'Tags match exactly, including case: see zotero_list_tags.'
			);
		}
		let items = await Zotero.Items.getAsync([...itemIDs]);
		let uneditable = items.filter(item => !item.isEditable());
		if (uneditable.length) {
			let sample = uneditable.slice(0, 5).map(item => item.key).join(', ');
			throw new Zotero.MCP.ToolError(
				`Can't change tags on ${uneditable.length} non-editable `
					+ `${uneditable.length == 1 ? 'item' : 'items'} in ${library.name} `
					+ `(e.g. ${sample})`
			);
		}
		await Zotero.Items.loadDataTypes(items);
		// A renamed tag keeps its color, as when the user renames it, unless the new name has one
		let keptColor = newName !== undefined && !colors.has(newName)
			? tags.map(tag => colors.get(tag)).find(Boolean)
			: null;
		await edit(clientID, async () => {
			for (let item of items) {
				for (let tag of tags) {
					if (newName !== undefined && !item.hasTag(newName)) {
						item.replaceTag(tag, newName);
					}
					else {
						item.removeTag(tag);
					}
				}
				await item.save({ skipSelect: true, skipDateModifiedUpdate: true });
			}
			for (let tag of tags) {
				if (colors.has(tag)) {
					await Zotero.Tags.setColor(libraryID, tag, false);
				}
			}
			if (keptColor) {
				await Zotero.Tags.setColor(libraryID, newName, keptColor.color, keptColor.position);
			}
		}, items);
		// Removes the tags no item has anymore
		Zotero.Prefs.set('purge.tags', true);
		return Zotero.MCP.jsonResult({
			libraryID,
			itemCount: items.length,
		});
	}
	
	/**
	 * A tag color's name from Zotero.Tags.COLORS, or its hex value if it isn't one of them,
	 * e.g. one set by a plugin
	 */
	function getTagColorName(hex) {
		if (!hex) {
			return undefined;
		}
		return Zotero.Tags.COLORS.find(([, color]) => color.toUpperCase() == hex.toUpperCase())?.[0]
			.replace(/^general\./, '') ?? hex;
	}
	
	//
	// Saved searches -- Saved searches and their conditions
	//
	
	/**
	 * Saved searches, with their conditions. Not how many items each finds, which would run
	 * every saved search.
	 */
	this.listSavedSearches = async function ({ libraryID, inTrash = false }) {
		libraryID = getLibraryID(libraryID);
		let searches = Zotero.Searches.getByLibrary(libraryID).filter(search => search.deleted == inTrash);
		return Zotero.MCP.jsonResult({
			libraryID,
			savedSearches: searches.map(search => ({
				key: search.key,
				name: search.name,
				conditions: describeConditions(search),
				link: getSelectLink(search),
			})),
		});
	};
	
	/**
	 * Create a saved search from conditions
	 */
	this.addSavedSearch = async function ({ name, conditions, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		return saveSavedSearch(clientID, new Zotero.Search({ libraryID }), { name, conditions });
	};
	
	/**
	 * Rename a saved search, or replace its conditions
	 */
	this.updateSavedSearch = async function ({ savedSearchKey, name, conditions, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		if (name === undefined && !conditions) {
			throw new Zotero.MCP.ToolError('Give name or conditions');
		}
		return saveSavedSearch(clientID, getSavedSearch(libraryID, savedSearchKey), { name, conditions });
	};
	
	async function saveSavedSearch(clientID, search, { name, conditions }) {
		let { libraryID } = search;
		name = name?.trim();
		if (name === '') {
			throw new Zotero.MCP.ToolError('name must not be empty');
		}
		if (!search.isEditable()) {
			throw new Zotero.MCP.ToolError(`${search.key} can't be changed`);
		}
		let newTree = conditions && buildSearch(libraryID, conditions).search.getConditionTree();
		let existingOptions = search.getConditionTree().options;
		let itemCount;
		if (newTree) {
			let preview = new Zotero.Search({ libraryID });
			preview.setConditionTree({ ...newTree, options: existingOptions });
			try {
				itemCount = await countSearchItems(preview);
			}
			catch (e) {
				throw new Zotero.MCP.ToolError(e.message);
			}
		}
		await edit(clientID, async () => {
			if (name) {
				search.name = name;
			}
			if (newTree) {
				search.setConditionTree({ ...newTree, options: existingOptions });
			}
			// Not selected, so as not to disturb the user
			await search.save({ skipSelect: true });
		}, [search]);
		return Zotero.MCP.jsonResult({
			libraryID,
			key: search.key,
			name: search.name,
			conditions: describeConditions(search),
			itemCount: itemCount ?? await countSearchItems(search),
			link: getSelectLink(search),
		});
	}
	
	/**
	 * A saved search's conditions as zotero_search and zotero_add_saved_search take them,
	 * converted from Zotero.Search.prototype.getConditionTree(). Search options such as Search
	 * subcollections are left out, and kept when the conditions are replaced.
	 */
	function describeConditions(search) {
		let tree = search.getConditionTree();
		let toNode = (node) => {
			if (node.children) {
				let level = node.level == 'item' ? undefined : node.level;
				return { joinMode: node.joinMode, level, conditions: node.children.map(toNode) };
			}
			let { condition, operator, value, mode, level } = node;
			// Annotation types are stored by number
			if (condition == 'annotationType') {
				value = ['highlight', 'underline', 'note', 'text', 'image', 'ink']
					.find(type => Zotero.Annotations['ANNOTATION_TYPE_' + type.toUpperCase()] == value)
					?? value;
			}
			if (condition == 'fileTypeID') {
				condition = 'fileType';
				value = Zotero.FileTypes.getName(value) || value;
			}
			return {
				condition,
				operator,
				value: value || undefined,
				mode: mode || undefined,
				level: level == 'item' ? undefined : level,
			};
		};
		let conditions = tree.children.map(toNode);
		if (tree.joinMode == 'any') {
			conditions = [{ joinMode: 'any', conditions }];
		}
		// The level of the whole search is the kind of item it finds, as zotero_search takes it,
		// so it goes outside a match-any group
		if (tree.level && tree.level != 'item') {
			conditions.unshift({ condition: 'itemType', operator: 'is', value: tree.level });
		}
		return conditions;
	}
	
	/**
	 * What a saved search finds, as zotero_search returns it: the notes, attachments or
	 * annotations it's for, or else top-level items, and not in the trash
	 */
	async function countSearchItems(search) {
		let items = await Zotero.Items.getAsync(await search.search());
		if (getResultLevel(search) == 'item') {
			items = Zotero.Items.getTopLevel(items);
		}
		return items.filter(item => !item.deleted).length;
	}
	
	//
	// Notes and annotations -- Notes, and the annotations made in the reader
	//
	
	// Annotations Zotero keeps an image of
	const IMAGE_ANNOTATION_TYPES = ['image', 'ink'];
	
	// Characters of notes and annotations zotero_get_notes returns, after which it leaves the
	// remaining keys for another call
	const MAX_NOTES_CHARS = 50000;
	
	/**
	 * Notes and annotations, as Markdown or HTML
	 */
	this.getNotes = async function ({ itemKeys, format = 'markdown', libraryID }) {
		libraryID = getLibraryID(libraryID);
		let { items, missing } = await getItemsByKey(libraryID, itemKeys);
		let notes = new Set();
		let annotations = new Set();
		let noteResults = [];
		let annotationResults = new Map();
		let chars = 0;
		let nextItemKeys;
		for (let [i, item] of items.entries()) {
			// At least the first key's, however long
			if (chars > MAX_NOTES_CHARS) {
				nextItemKeys = items.slice(i).map(item => item.key);
				break;
			}
			let itemNotes = [];
			let itemAnnotations = [];
			if (item.isNote()) {
				itemNotes.push(item);
			}
			else if (item.isAnnotation()) {
				itemAnnotations.push(item);
			}
			else if (item.isRegularItem()) {
				itemNotes.push(...Zotero.Items.get(item.getNotes()));
				for (let attachment of Zotero.Items.get(item.getAttachments())) {
					if (attachment.isFileAttachment()) {
						itemAnnotations.push(...attachment.getAnnotations());
					}
				}
			}
			else if (item.isFileAttachment()) {
				itemAnnotations.push(...item.getAnnotations());
			}
			for (let note of itemNotes.filter(note => !notes.has(note))) {
				notes.add(note);
				let result = await describeNote(note, format);
				chars += result.content.length;
				noteResults.push(result);
			}
			for (let annotation of itemAnnotations.filter(annotation => !annotations.has(annotation))) {
				annotations.add(annotation);
				let result = await describeAnnotation(annotation);
				chars += (result.annotationText?.length ?? 0) + (result.annotationComment?.length ?? 0);
				annotationResults.set(annotation, result);
			}
		}
		// In the order they're in the file, as in the reader's sidebar
		let sorted = [...annotations]
			.sort((a, b) => a.parentID - b.parentID
				|| (a.annotationSortIndex < b.annotationSortIndex ? -1 : 1));
		return Zotero.MCP.jsonResult({
			libraryID,
			notes: noteResults,
			annotations: sorted.map(annotation => annotationResults.get(annotation)),
			nextItemKeys,
			missing: nonEmpty(missing),
			notice: nextItemKeys
				? 'These are too long to return at once. Call again with nextItemKeys for the rest.'
				: undefined,
		});
	};
	
	async function describeNote(note, format) {
		// Embedded images, in the order they're in the note
		let imageKeys = [...note.getNote().matchAll(/<img\b[^>]*\bdata-attachment-key="([^"]+)"/g)]
			.map(match => match[1]);
		let images = [];
		for (let key of imageKeys) {
			let image = Zotero.Items.getByLibraryAndKey(note.libraryID, key);
			let path = image && await image.getFilePathAsync();
			images.push({ key, path: path || undefined });
		}
		return {
			key: note.key,
			parentItem: note.parentKey || undefined,
			title: note.getNoteTitle(),
			tags: nonEmpty(note.getTags()),
			dateModified: Zotero.Date.sqlToISO8601(note.dateModified),
			content: format == 'html'
				? note.getNote()
				: await noteToMarkdown(note),
			images: nonEmpty(images),
			link: getSelectLink(note),
		};
	}
	
	/**
	 * Image files of image and ink annotations, rendering those not rendered yet from their
	 * PDFs, as the attachment pane does when it shows them
	 *
	 * Zotero renders all of a PDF's missing images at once, so asking for one also renders the
	 * others in its PDF.
	 */
	this.renderAnnotationImages = async function ({ itemKeys, libraryID }, { deadline }) {
		libraryID = getLibraryID(libraryID);
		let { items: annotations, missing } = await getItemsByKey(libraryID, itemKeys);
		for (let annotation of annotations) {
			let { key } = annotation;
			if (!annotation.isAnnotation() || !IMAGE_ANNOTATION_TYPES.includes(annotation.annotationType)) {
				throw new Zotero.MCP.ToolError(`${key} isn't an image or ink annotation`);
			}
			if (!annotation.parentItem.isPDFAttachment()) {
				throw new Zotero.MCP.ToolError(`${key} isn't in a PDF, and only PDFs' annotations can be rendered`);
			}
		}
		let attachmentIDs = new Set();
		for (let annotation of annotations) {
			if (!await Zotero.Annotations.hasCacheImage(annotation)) {
				attachmentIDs.add(annotation.parentID);
			}
		}
		// Render sequentially rather than queueing every PDF up front, so we stop starting new
		// ones once the deadline is reached
		let unfinishedIDs = new Set(attachmentIDs);
		for (let id of attachmentIDs) {
			if (Date.now() >= deadline) {
				break;
			}
			let rendering = Zotero.PDFWorker.renderAttachmentAnnotations(id, true)
				.catch(e => Zotero.logError(e));
			if (await untilDeadline(rendering, deadline) === TIMED_OUT) {
				break;
			}
			unfinishedIDs.delete(id);
		}
		let images = [];
		for (let annotation of annotations) {
			let rendered = await Zotero.Annotations.hasCacheImage(annotation);
			let status = rendered
				? 'rendered'
				: unfinishedIDs.has(annotation.parentID) ? 'timedOut' : 'failed';
			images.push({
				key: annotation.key,
				path: rendered ? Zotero.Annotations.getCacheImagePath(annotation) : undefined,
				status,
			});
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			images,
			missing: nonEmpty(missing),
			notice: [
				images.some(image => image.status == 'timedOut')
					&& 'Timed out before rendering the images with status timedOut. Call again for those keys.',
				images.some(image => image.status == 'failed')
					&& "Zotero couldn't render the images with status failed, e.g. because the PDF isn't "
						+ 'on this computer.',
			].filter(Boolean).join(' ') || undefined,
		});
	};
	
	/**
	 * A note from Markdown, under an item, in a collection, or standalone
	 */
	this.addNote = async function ({ markdown, parentItem: parentKey, collectionKey, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		if (!markdown.trim()) {
			throw new Zotero.MCP.ToolError('The note must not be empty');
		}
		if (parentKey && collectionKey) {
			throw new Zotero.MCP.ToolError(
				'Give parentItem or collectionKey, not both: a note under an item shows wherever the item is'
			);
		}
		let note = new Zotero.Item('note');
		note.libraryID = libraryID;
		if (parentKey) {
			let parent = await getItem(libraryID, parentKey);
			if (!parent.isRegularItem()) {
				throw new Zotero.MCP.ToolError(
					`${parent.key} is ${parent.isNote() ? 'a note' : 'an ' + parent.itemType}. Notes can `
						+ "only be added under regular items, such as a journal article."
				);
			}
			note.parentID = parent.id;
		}
		if (collectionKey) {
			note.addToCollection(getCollection(libraryID, collectionKey).id);
		}
		note.setNote(markdownToNoteHTML(markdown));
		// Not selected, so as not to disturb the user
		await edit(clientID, () => note.save({ skipSelect: true }));
		return Zotero.MCP.jsonResult({
			libraryID,
			key: note.key,
			parentItem: note.parentKey || undefined,
			title: note.getNoteTitle(),
			dateModified: Zotero.Date.sqlToISO8601(note.dateModified),
			link: getSelectLink(note),
		});
	};
	
	/**
	 * Add Markdown to the end of a note, or replace its content
	 *
	 * Refuses if the note changed since the model read it, so an edit the user made in the
	 * meantime isn't lost, and refuses to replace content Markdown can't hold: highlights and
	 * citations linked to items, and images stored in Zotero.
	 */
	this.editNote = async function ({ itemKey, markdown, mode = 'append', dateModified, libraryID }, { clientID }) {
		libraryID = getLibraryID(libraryID);
		if (!markdown.trim()) {
			throw new Zotero.MCP.ToolError('The Markdown must not be empty');
		}
		let note = await getItem(libraryID, itemKey);
		if (!note.isNote()) {
			throw new Zotero.MCP.ToolError(`${note.key} isn't a note`);
		}
		if (!note.isEditable()) {
			throw new Zotero.MCP.ToolError(`${note.key} can't be edited`);
		}
		if (mode == 'replace' && dateModified === undefined) {
			throw new Zotero.MCP.ToolError(
				'dateModified is required when mode is replace. Get it from zotero_get_notes first.'
			);
		}
		if (dateModified !== undefined && Zotero.Date.sqlToISO8601(note.dateModified) != dateModified) {
			throw new Zotero.MCP.ToolError(
				`The note has changed since ${dateModified}, maybe because the user edited it. `
					+ 'Get it again with zotero_get_notes, then make the edit to what it is now.'
			);
		}
		let html = markdownToNoteHTML(markdown);
		if (mode == 'replace') {
			if (/\sdata-(annotation|citation|attachment-key)=/.test(note.getNote())) {
				throw new Zotero.MCP.ToolError(
					"The note has highlights, citations or images that Markdown can't hold, which "
						+ 'replacing it would lose. Append to it instead, or ask the user to make the change.'
				);
			}
		}
		else {
			// Inside the note's own wrapper, which carries its schema version and citation data
			let [, wrapper, content] = note.getNote()
				.match(/^\s*(<div\b[^>]*\bdata-schema-version="[^"]*"[^>]*>)([\s\S]*)<\/div>\s*$/)
				?? [null, `<div data-schema-version="${NOTE_SCHEMA_VERSION}">`, note.getNote()];
			html = wrapper + content + html.replace(/^<div[^>]*>|<\/div>$/g, '') + '</div>';
		}
		await edit(clientID, () => {
			note.setNote(html);
			return note.save({ skipSelect: true });
		}, [note]);
		return Zotero.MCP.jsonResult({
			libraryID,
			key: note.key,
			parentItem: note.parentKey || undefined,
			title: note.getNoteTitle(),
			dateModified: Zotero.Date.sqlToISO8601(note.dateModified),
			link: getSelectLink(note),
		});
	};
	
	async function noteToMarkdown(note) {
		await Zotero.Translators.init();
		let markdown = await new Promise((resolve, reject) => {
			let translation = new Zotero.Translate.Export();
			translation.setItems([note]);
			translation.setTranslator(Zotero.Translators.TRANSLATOR_ID_NOTE_MARKDOWN);
			translation.setHandler('done', () => resolve(translation.string));
			translation.setHandler('error', (_, error) => reject(error));
			translation.translate();
		});
		return markdown.replace(/\r\n/g, '\n').trim();
	}
	
	// Keep in sync with editorInstance.js
	const NOTE_SCHEMA_VERSION = 9;
	
	let _markdownIt;
	
	/**
	 * Note HTML from Markdown, as the note editor makes from pasted Markdown (CommonMark with
	 * tables, strikethrough and TeX math, and no raw HTML), and with bare URLs made links.
	 *
	 * TODO: Deliberate on how to share/merge this Markdown-to-note-HTML conversion (and its
	 * TeX math heuristics) with note-editor (note-editor/src/core/plugins/markdown-parser.js),
	 * e.g. via a headless export from the note-editor module.
	 */
	function markdownToNoteHTML(markdown) {
		if (!_markdownIt) {
			// The note editor's configuration (note-editor/src/core/plugins/markdown-parser.js),
			// plus the linkify rule, which the commonmark preset leaves off even with
			// linkify: true
			_markdownIt = require('markdown-it')('commonmark', { html: false, linkify: true, breaks: false })
				.enable(['table', 'strikethrough', 'linkify']);
			addMath(_markdownIt);
			// Notes only show images stored in Zotero, so other images become links
			_markdownIt.renderer.rules.image = (tokens, i, options, env, self) => {
				let src = _markdownIt.utils.escapeHtml(tokens[i].attrGet('src'));
				let alt = self.renderInlineAsText(tokens[i].children, options, env);
				return `<a href="${src}">${_markdownIt.utils.escapeHtml(alt) || src}</a>`;
			};
		}
		return `<div data-schema-version="${NOTE_SCHEMA_VERSION}">${_markdownIt.render(markdown)}</div>`;
	}
	
	/**
	 * TeX math as the note editor stores it: <span class="math">$…$</span> and
	 * <pre class="math">$$…$$</pre>
	 *
	 * The same rules as when Markdown is pasted into a note, copied from the note editor
	 * (note-editor/src/core/plugins/markdown-parser.js), so a note reads the same either way:
	 * dollar signs become math only around content that looks like math (a TeX command,
	 * braces or an operator), and display math is fenced by lines of just $$.
	 */
	function addMath(md) {
		let { escapeHtml } = md.utils;
		
		function isMathish(content) {
			let text = String(content).trim();
			if (!text) return false;
			// Ignore trivial numeric values (helps with currency like "$20")
			if (/^\d+(?:[.,]\d+)?$/.test(text)) return false;
			let hasCommand = /\\[a-zA-Z]+/.test(text);
			// Leading +/- of a number isn't an operator
			let sanitized = text.replace(/(^|\s)[+-](?=\d)/g, ' ');
			let hasOperator = /[+\-*/=^_]/.test(sanitized);
			let open = (text.match(/{/g) || []).length;
			let close = (text.match(/}/g) || []).length;
			if ((open || close) && open !== close) return false;
			return hasCommand || open > 0 || hasOperator;
		}
		
		md.inline.ruler.after('escape', 'math_inline', (state, silent) => {
			let start = state.pos;
			if (state.src[start] !== '$' || state.src[start + 1] === '$') return false;
			// Avoid matching inside code spans
			if (state.tokens && state.tokens.some(t => t.type === 'code_inline')) return false;
			let pos = start + 1;
			let found = false;
			while (pos < state.posMax) {
				if (state.src[pos] === '$') {
					// An odd number of backslashes escapes it
					let backslashes = 0;
					for (let prev = pos - 1; prev >= 0 && state.src[prev] === '\\'; prev--) {
						backslashes++;
					}
					if (backslashes % 2 === 0) {
						found = true;
						break;
					}
				}
				pos++;
			}
			if (!found) return false;
			let content = state.src.slice(start + 1, pos);
			if (!content || /^\s+$/.test(content) || !isMathish(content)) return false;
			if (!silent) {
				state.push('math_inline', '', 0).content = content;
			}
			state.pos = pos + 1;
			return true;
		});
		
		md.block.ruler.after('fence', 'math_block', (state, startLine, endLine, silent) => {
			// A line of $$ and nothing else but spaces and tabs
			let isFence = (line) => {
				let start = state.bMarks[line] + state.tShift[line];
				return /^\$\$[ \t]*$/.test(state.src.slice(start, state.eMarks[line]));
			};
			if (!isFence(startLine)) return false;
			let contentStart = state.bMarks[startLine] + state.tShift[startLine] + 2;
			let nextLine = startLine;
			let contentEnd;
			while (true) {
				nextLine++;
				if (nextLine >= endLine) return false;
				if (isFence(nextLine)) {
					contentEnd = state.bMarks[nextLine];
					break;
				}
			}
			if (silent) return true;
			let content = state.src.slice(contentStart, contentEnd).replace(/^\s*\n?|\n?\s*$/g, '');
			if (!isMathish(content)) return false;
			state.line = nextLine + 1;
			let token = state.push('math_block', '', 0);
			token.block = true;
			token.map = [startLine, nextLine + 1];
			token.content = content;
			return true;
		});
		
		// eslint-disable-next-line camelcase
		md.renderer.rules.math_inline = (tokens, i) => `<span class="math">$${escapeHtml(tokens[i].content)}$</span>`;
		// eslint-disable-next-line camelcase
		md.renderer.rules.math_block = (tokens, i) => `<pre class="math">$$${escapeHtml(tokens[i].content)}$$</pre>\n`;
	}
	
	//
	// Files and full text -- Attachments: the text of their files, and getting files for items
	//
	
	// Pages zotero_read_text extracts at a time beyond those Zotero indexed
	const EXTRACT_PAGES = 10;
	
	// In-flight indexing promises, so retries attach instead of queueing duplicate PDFWorker jobs
	let _indexingPromises = new Map();
	
	// Characters of context around a zotero_search_fulltext match, and the longest a passage
	// of nearby matches grows
	const PASSAGE_CONTEXT = 200;
	
	const MAX_PASSAGE = 1000;
	
	const CJK_RE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u;
	
	/**
	 * Where words or phrases occur in the full text of attachments, with the passage around
	 * each match. Zotero's full-text index only says which attachments match, so the matches
	 * are found again in the text the index was built from.
	 */
	this.searchFulltext = async function ({
		query, itemKeys, collectionKey, includeSubcollectionItems = false, libraryID, limit = 10, offset = 0,
		passagesPerFile = 3,
	}, { deadline }) {
		libraryID = getLibraryID(libraryID);
		let terms = Zotero.SearchConditions.parseSearchString(query)
			.map(part => part.text.trim())
			.filter(Boolean);
		if (!terms.length) {
			throw new Zotero.MCP.ToolError('query has no words to search for');
		}
		// Attachments with every term, as in the search box
		let { ids, missing } = await getScopeAttachmentIDs(libraryID, { itemKeys, collectionKey, includeSubcollectionItems });
		for (let term of terms) {
			if (ids && !ids.length) {
				break;
			}
			ids = await Zotero.FullText.findItemsWithContent(term, libraryID, ids);
			if (!ids) {
				throw new Zotero.MCP.ToolError(
					`"${term}" can't be searched for in full text. Search for whole words, or for `
						+ 'two or more Chinese, Japanese or Korean characters.'
				);
			}
		}
		let attachments = (await Zotero.Items.getAsync(ids))
			.filter(item => !item.deleted && !item.parentItem?.deleted);
		// The index doesn't rank matches, so files are listed as zotero_search lists items
		let modified = item => (item.parentItem || item).dateModified;
		attachments.sort((a, b) => (modified(a) < modified(b) ? 1 : modified(a) > modified(b) ? -1 : 0));
		
		let regExps = terms.map(getTermRegExp).filter(Boolean);
		let results = [];
		let timedOutKeys = [];
		for (let attachment of attachments.slice(offset, offset + limit)) {
			let text = await getIndexedText(attachment, deadline);
			let summary = {
				key: attachment.key,
				parentItem: attachment.parentKey || undefined,
				title: getTitle(attachment),
				contentType: attachment.attachmentContentType || undefined,
			};
			if (text === TIMED_OUT) {
				timedOutKeys.push(attachment.key);
				results.push(summary);
				continue;
			}
			text ??= '';
			let passages = [];
			let matchCount = 0;
			if (attachment.isPDFAttachment()) {
				// The PDF worker separates pages with form feeds
				text.split('\f').forEach((pageText, i) => {
					let found = findPassages(pageText, regExps);
					matchCount += found.matchCount;
					passages.push(...found.passages.map(passage => ({
						page: i + 1,
						termCount: passage.termCount,
						text: passage.text,
						link: getOpenLink(attachment, { page: i + 1 }),
					})));
				});
			}
			else {
				let found = findPassages(text, regExps);
				matchCount = found.matchCount;
				passages = found.passages.map(passage => ({
					offset: passage.start,
					termCount: passage.termCount,
					text: passage.text,
					link: getOpenLink(attachment),
				}));
			}
			// Passages with more of the terms first, then in document order
			passages.sort((a, b) => b.termCount - a.termCount);
			results.push({
				...summary,
				matchCount,
				passages: nonEmpty(passages.slice(0, passagesPerFile).map(({ termCount: _termCount, ...passage }) => passage)),
			});
		}
		if (results.length && timedOutKeys.length == results.length) {
			throw new Zotero.MCP.ToolError(
				'Zotero is still getting the text of the matching files. Search again shortly.'
			);
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			total: attachments.length,
			files: results,
			nextOffset: offset + limit < attachments.length ? offset + limit : undefined,
			missing: nonEmpty(missing),
			notice: timedOutKeys.length
				? `Zotero is still getting the text of ${timedOutKeys.join(', ')}. `
					+ 'Search again shortly for missing passages.'
				: undefined,
		});
	};
	
	/**
	 * An attachment's text: a PDF by page, other files by character offset
	 */
	this.readText = async function ({
		itemKey, libraryID, startPage, endPage, offset, maxChars = 20000,
	}, { deadline }) {
		libraryID = getLibraryID(libraryID);
		let attachment = await getTextAttachment(libraryID, itemKey);
		let text = await getIndexedText(attachment, deadline);
		let fileExists = await attachment.fileExists();
		let result = {
			libraryID,
			key: attachment.key,
			parentItem: attachment.parentKey || undefined,
			title: getTitle(attachment),
			contentType: attachment.attachmentContentType || undefined,
			link: getOpenLink(attachment),
		};
		// A PDF's pages can still be read from the file
		if (text === TIMED_OUT && !attachment.isPDFAttachment()) {
			throw new Zotero.MCP.ToolError(
				`Zotero is still getting the text from ${attachment.key}. Call zotero_read_text again shortly.`
			);
		}
		if (text === null && !(fileExists && attachment.isPDFAttachment())) {
			throw new Zotero.MCP.ToolError(fileExists
				? `Zotero couldn't get any text from the file of ${attachment.key}`
				: `The file of ${attachment.key} isn't on this computer, and Zotero has no text for it`);
		}
		
		if (!attachment.isPDFAttachment()) {
			if (startPage || endPage) {
				throw new Zotero.MCP.ToolError(`${attachment.key} has no pages. Read it by offset.`);
			}
			offset ??= 0;
			if (offset > text.length) {
				throw new Zotero.MCP.ToolError(`${attachment.key} has ${text.length} characters`);
			}
			let end = Math.min(text.length, offset + maxChars);
			// End after a line break, or else between words, unless that leaves much less
			if (end < text.length) {
				let cut = [text.lastIndexOf('\n', end - 1), text.lastIndexOf(' ', end - 1)]
					.find(i => i > offset + maxChars / 2);
				if (cut !== undefined) {
					end = cut + 1;
				}
			}
			let { indexedChars, total: totalChars } = await Zotero.FullText.getChars(attachment.id) || {};
			Object.assign(result, {
				totalChars: text.length,
				offset,
				text: text.slice(offset, end),
				nextOffset: end < text.length ? end : undefined,
				notice: indexedChars < totalChars
					? `Zotero extracted only the first ${indexedChars} of ${totalChars} characters`
					: undefined,
			});
			return Zotero.MCP.jsonResult(result);
		}
		
		if (offset !== undefined) {
			throw new Zotero.MCP.ToolError(`${attachment.key} is a PDF. Read it by page.`);
		}
		// The PDF worker separates pages with form feeds. Pages Zotero didn't index are
		// extracted from the file.
		let pages = typeof text == 'string' ? text.split('\f') : [];
		let totalPages = (await Zotero.FullText.getPages(attachment.id))?.total;
		if (!totalPages) {
			let extracted = await extractPages(attachment, [0], deadline);
			if (extracted === TIMED_OUT) {
				throw new Zotero.MCP.ToolError(
					`Zotero is still getting the text from ${attachment.key}. Call zotero_read_text again shortly.`
				);
			}
			totalPages = extracted.totalPages;
			pages[0] = extracted.texts[0];
		}
		startPage ??= 1;
		if (startPage > totalPages) {
			throw new Zotero.MCP.ToolError(`${attachment.key} has ${totalPages} pages`);
		}
		endPage = Math.min(endPage ?? totalPages, totalPages);
		if (endPage < startPage) {
			throw new Zotero.MCP.ToolError('endPage is before startPage');
		}
		let pageResults = [];
		let chars = 0;
		let page = startPage;
		let partialTimeout = false;
		let missingFilePastIndexed = false;
		for (; page <= endPage && (!pageResults.length || chars < maxChars); page++) {
			// Such as pages past the index limit (the fulltext.pdfMaxPages pref), a batch at a time
			if (pages[page - 1] === undefined) {
				if (!fileExists) {
					if (!pageResults.length) {
						throw new Zotero.MCP.ToolError(
							`The file of ${attachment.key} isn't on this computer, so pages past `
								+ `${pages.length} can't be read`
						);
					}
					missingFilePastIndexed = true;
					break;
				}
				let pageIndexes = [];
				for (let i = page - 1; i < Math.min(endPage, page - 1 + EXTRACT_PAGES); i++) {
					pageIndexes.push(i);
				}
				let extracted = await extractPages(attachment, pageIndexes, deadline);
				if (extracted === TIMED_OUT) {
					if (!pageResults.length) {
						throw new Zotero.MCP.ToolError(
							`Zotero is still getting the text from ${attachment.key}. `
								+ 'Call zotero_read_text again shortly with the same arguments.'
						);
					}
					partialTimeout = true;
					break;
				}
				pageIndexes.forEach((pageIndex, i) => {
					pages[pageIndex] = extracted.texts[i] ?? '';
				});
			}
			let pageText = (pages[page - 1] ?? '').trim();
			chars += pageText.length;
			pageResults.push({ page, text: pageText });
		}
		let notice;
		if (missingFilePastIndexed) {
			notice = `Stopped at page ${page - 1} because the file of ${attachment.key} isn't on this computer.`;
		}
		else if (partialTimeout) {
			notice = 'Stopped early because extracting further pages took too long. '
				+ 'Call zotero_read_text again from nextPage.';
		}
		else if (pageResults.every(({ text }) => !text)) {
			notice = 'These pages have no text. If the PDF is scanned, it may need OCR.';
		}
		Object.assign(result, {
			totalPages,
			pages: pageResults,
			nextPage: !missingFilePastIndexed && page <= endPage ? page : undefined,
			notice,
		});
		return Zotero.MCP.jsonResult(result);
	};
	
	/**
	 * A document's table of contents / outline, from its structured document text (see sdt.js)
	 *
	 * Generated if uncached, at the front of the worker's queue, and waited for up to the call's
	 * deadline. Generation goes on after a timeout so a retry gets the cached outline.
	 */
	this.getOutline = async function ({ itemKey, libraryID }, { deadline }) {
		libraryID = getLibraryID(libraryID);
		let attachment = await getTextAttachment(libraryID, itemKey);
		if (!await attachment.fileExists()) {
			throw new Zotero.MCP.ToolError(`The file of ${attachment.key} isn't on this computer.`);
		}
		let reader = await untilDeadline(Zotero.SDT.getReader(attachment.id, { isPriority: true }), deadline);
		if (reader === TIMED_OUT) {
			throw new Zotero.MCP.ToolError(
				`Zotero is still preparing the outline for ${attachment.key}. Call zotero_get_outline again shortly.`
			);
		}
		if (!reader) {
			throw new Zotero.MCP.ToolError(`Zotero couldn't get an outline for ${attachment.key}.`);
		}
		let { outline = [], pages = [] } = await reader.getCatalog();
		// A path into the content sorts before the paths it's a prefix of
		let comparePaths = (a, b) => {
			for (let i = 0; i < Math.min(a.length, b.length); i++) {
				if (a[i] != b[i]) {
					return a[i] - b[i];
				}
			}
			return a.length - b.length;
		};
		// A PDF's detected headings have no target, only the block they're in, so their page
		// is the one whose content range the block starts in
		let getPageIndex = (entry) => {
			let pageIndex = entry.target?.position?.pageIndex;
			if (Number.isInteger(pageIndex) || !attachment.isPDFAttachment() || !Array.isArray(entry.ref)) {
				return pageIndex;
			}
			return pages.findIndex((page) => {
				let [start, end] = page?.contentRange || [];
				return Array.isArray(start) && Array.isArray(end)
					&& comparePaths(start, entry.ref) <= 0 && comparePaths(entry.ref, end) < 0;
			});
		};
		let toOutline = entries => entries.map((entry) => {
			let pageIndex = getPageIndex(entry);
			return {
				title: entry.title,
				page: Number.isInteger(pageIndex) && pageIndex >= 0 ? pageIndex + 1 : undefined,
				children: entry.children?.length ? toOutline(entry.children) : undefined,
			};
		});
		return Zotero.MCP.jsonResult({
			libraryID,
			key: attachment.key,
			parentItem: attachment.parentKey || undefined,
			title: getTitle(attachment),
			contentType: attachment.attachmentContentType || undefined,
			link: getOpenLink(attachment),
			outline: toOutline(outline),
		});
	};
	
	/**
	 * Find Full Text for existing items, as the item menu does, with what it found for each
	 *
	 * The files found become one undo step once the search ends, which can be after the
	 * call's deadline.
	 */
	this.findFulltextAttachments = async function ({ itemKeys, libraryID }, { clientID, deadline }) {
		libraryID = getLibraryID(libraryID);
		let library = Zotero.Libraries.get(libraryID);
		if (!library.editable || !library.filesEditable) {
			throw new Zotero.MCP.ToolError(`Files can't be added to ${library.name}`);
		}
		let items = [];
		for (let key of new Set(itemKeys)) {
			items.push(await getItem(libraryID, key));
		}
		let eligible = new Set(items.filter(item => Zotero.Attachments.canFindFileForItem(item)));
		// The attachment found for each item, once the search ends
		let found = new Map();
		let finding = (async () => {
			if (!eligible.size) {
				return;
			}
			found = await Zotero.Attachments.addAvailableFiles([...eligible]);
			let attachments = [...found.values()].filter(Boolean);
			if (attachments.length) {
				await edit(clientID, async () => {
					for (let attachment of attachments) {
						Zotero.UndoHistory.stageCreation(attachment);
					}
				});
			}
		})();
		finding.catch(e => Zotero.logError(e));
		let searching = await untilDeadline(finding, deadline) === TIMED_OUT;
		let results = await Promise.all(items.map(async (item) => {
			let result = { key: item.key, title: item.getDisplayTitle() };
			if (!eligible.has(item)) {
				result.status = 'skipped';
				result.reason = !item.isRegularItem()
					? 'Only regular items, such as a journal article, can have files found'
					: Zotero.Attachments.FIND_AVAILABLE_FILE_TYPES
						.some(type => item.numFileAttachmentsWithContentType(type))
						? 'It already has a PDF or EPUB'
						: 'It has no DOI, URL or PMCID to look for a file by';
				return result;
			}
			let attachment = found.get(item);
			if (attachment) {
				result.status = 'found';
				result.attachment = await describeAttachment(attachment);
			}
			else {
				result.status = searching ? 'pending' : 'notFound';
			}
			return result;
		}));
		return Zotero.MCP.jsonResult({
			libraryID,
			results,
			notice: [
				searching && 'Zotero is still looking for files for the items with status pending. '
					+ 'Call zotero_get_items on them later to see whether it found one.',
				results.some(result => result.status == 'notFound')
					&& "Zotero found no PDF or EPUB for items with status notFound. Find one elsewhere "
						+ "(e.g. arXiv, PubMed Central or the author's site) and attach it with "
						+ 'zotero_add_attachment. ' + LAST_RESORT,
			].filter(Boolean).join(' ') || undefined,
		});
	};
	
	/**
	 * Attach a file to an item from a URL or this computer, or add a file from this computer
	 * as a standalone attachment, which Zotero identifies as with Retrieve Metadata
	 */
	this.addAttachment = async function ({
		parentItem: parentKey, url, path, linkFile = false, title, collectionKey, libraryID,
	}, call) {
		let { clientID, deadline } = call;
		libraryID = getLibraryID(libraryID);
		let library = Zotero.Libraries.get(libraryID);
		if (!library.editable || !library.filesEditable) {
			throw new Zotero.MCP.ToolError(`Files can't be added to ${library.name}`);
		}
		if (!url == !path) {
			throw new Zotero.MCP.ToolError('Give url or path');
		}
		if (url && linkFile) {
			throw new Zotero.MCP.ToolError('Only a file from path can be linked');
		}
		if (linkFile && library.libraryType != 'user') {
			throw new Zotero.MCP.ToolError('Files can be linked only in My Library');
		}
		if (!parentKey) {
			if (url) {
				throw new Zotero.MCP.ToolError('Give parentItem to attach a file from a URL');
			}
			return addStandaloneFile({ path, linkFile, title, collectionKey, libraryID }, call);
		}
		if (collectionKey) {
			throw new Zotero.MCP.ToolError("Give collectionKey only without parentItem. A file is in its parent's collections.");
		}
		let parent = await getItem(libraryID, parentKey);
		if (!parent.isRegularItem()) {
			throw new Zotero.MCP.ToolError(
				`${parent.key} is ${parent.isNote() ? 'a note' : 'an ' + parent.itemType}. Files can only `
					+ 'be attached to regular items, such as a journal article.'
			);
		}
		// Makes the new attachment an undo step
		let finish = async (attachment) => {
			await edit(clientID, async () => {
				Zotero.UndoHistory.stageCreation(attachment);
				// The title of a downloaded file comes from where it was found, e.g. "Full Text PDF"
				if (title) {
					attachment.setField('title', title);
					await attachment.save();
				}
			});
			return attachment;
		};
		let attachment;
		if (url) {
			if (!/^https?:\/\//i.test(url)) {
				throw new Zotero.MCP.ToolError('Only http and https URLs can be attached');
			}
			// A link to the file, or a page that links to it, as Find Full Text follows
			let download = Zotero.Attachments.addFileFromURLs(parent, [{ pageURL: url }])
				.catch((e) => {
					Zotero.debug(e, 2);
					return false;
				})
				// Finished also when the download outlasts the call
				.then(attachment => attachment && finish(attachment));
			attachment = await untilDeadline(download, deadline);
			if (attachment === TIMED_OUT) {
				return Zotero.MCP.jsonResult({
					libraryID,
					parentItem: parent.key,
					status: 'pending',
					notice: 'Zotero is still downloading the file. Call zotero_get_items on the '
						+ 'parent item later to see whether it was attached.',
				});
			}
			if (!attachment) {
				throw new Zotero.MCP.ToolError(
					`Zotero couldn't get a PDF or EPUB from ${url}: it isn't a link to one, the `
						+ "page doesn't link to one Zotero recognizes, or the site requires signing in "
						+ 'or blocks automated downloads. Try a direct link to the file. ' + LAST_RESORT
				);
			}
		}
		else {
			let info = await statPath(path);
			if (info?.type != 'regular') {
				throw new Zotero.MCP.ToolError(`There's no file at ${path} on this computer.`);
			}
			await Zotero.MCP.Permissions.require(clientID, Zotero.MCP.Permissions.READ_FILES, null, { ...call, path });
			if (linkFile) {
				if (await Zotero.Attachments.getAutoRenamedFileBaseName(parent, path, true)) {
					await Zotero.MCP.Permissions.require(
						clientID, Zotero.MCP.Permissions.WRITE_FILES, null, { ...call, path, rename: true }
					);
				}
				attachment = await finish(await Zotero.Attachments.linkFromFile({
					file: path,
					parentItemID: parent.id,
					autoRename: true,
					saveOptions: { skipSelect: true },
				}));
			}
			else {
				attachment = await finish(await Zotero.Attachments.importFromFile({
					file: path,
					parentItemID: parent.id,
					autoRename: true,
					saveOptions: { skipSelect: true },
				}));
			}
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			parentItem: parent.key,
			status: 'attached',
			attachment: await describeAttachment(attachment),
		});
	};
	
	/**
	 * Add a file as a standalone attachment and identify it, creating its parent item from the
	 * metadata found, as when the user adds a PDF or EPUB on its own
	 *
	 * The file and its new parent become one undo step once identifying ends, which can be
	 * after the call's deadline.
	 */
	async function addStandaloneFile({ path, linkFile, title, collectionKey, libraryID }, call) {
		let { clientID, deadline } = call;
		let collection = collectionKey ? getCollection(libraryID, collectionKey) : null;
		let info = await statPath(path);
		if (info?.type != 'regular') {
			throw new Zotero.MCP.ToolError(`There's no file at ${path} on this computer.`);
		}
		await Zotero.MCP.Permissions.require(clientID, Zotero.MCP.Permissions.READ_FILES, null, { ...call, path });
		if (linkFile && Zotero.Attachments.shouldAutoRenameFile(true, libraryID)) {
			let mimeType = await Zotero.MIME.getMIMETypeFromFile(path);
			if (Zotero.Attachments.isRenameAllowedForType(mimeType, libraryID)) {
				await Zotero.MCP.Permissions.require(
					clientID, Zotero.MCP.Permissions.WRITE_FILES, null, { ...call, path, rename: true }
				);
			}
		}
		let options = {
			file: path,
			libraryID,
			collections: collection ? [collection.id] : undefined,
			saveOptions: { skipSelect: true },
		};
		let attachment = linkFile
			? await Zotero.Attachments.linkFromFile(options)
			: await Zotero.Attachments.importFromFile(options);
		let identifying = (async () => {
			if (Zotero.RecognizeDocument.canRecognize(attachment)) {
				await Zotero.RecognizeDocument.recognizeItems([attachment]);
			}
			let parent = attachment.parentItem;
			await edit(clientID, async () => {
				if (parent) {
					Zotero.UndoHistory.stageCreation(parent);
				}
				Zotero.UndoHistory.stageCreation(attachment);
				if (title) {
					attachment.setField('title', title);
					await attachment.save();
				}
			});
			return parent || false;
		})();
		let parent = await untilDeadline(identifying, deadline);
		let result = {
			libraryID,
			status: 'attached',
			attachment: await describeAttachment(attachment),
		};
		if (parent === TIMED_OUT) {
			result.identification = 'pending';
			result.notice = 'Zotero is still identifying the file. Call zotero_get_items on the '
				+ 'attachment later to see whether it has a parent item.';
		}
		else if (parent) {
			result.parent = await describeItem(parent);
			result.parentItem = parent.key;
		}
		else {
			result.identification = 'notFound';
			result.notice = Zotero.RecognizeDocument.canRecognize(attachment)
				? "Zotero couldn't identify the file, so it's a standalone attachment. If you know "
					+ 'what it is, add the item with zotero_add_items and attach the file to it.'
				: 'Zotero identifies only PDFs and EPUBs, so the file is a standalone attachment.';
		}
		return Zotero.MCP.jsonResult(result);
	}
	
	/**
	 * The attachments of the items given by keys or in a collection, with ids null for the whole
	 * library, and the keys with no item
	 *
	 * @return {Promise<Object>} { ids, missing }
	 */
	async function getScopeAttachmentIDs(libraryID, { itemKeys, collectionKey, includeSubcollectionItems }) {
		if (itemKeys && collectionKey) {
			throw new Zotero.MCP.ToolError('Give itemKeys or collectionKey, not both');
		}
		let items = [];
		let missing = [];
		if (itemKeys) {
			({ items, missing } = await getItemsByKey(libraryID, itemKeys));
		}
		else if (collectionKey) {
			let collection = getCollection(libraryID, collectionKey);
			let collections = [collection];
			if (includeSubcollectionItems) {
				collections.push(...Zotero.Collections.get(
					collection.getDescendents(false, 'collection').map(descendant => descendant.id)
				));
			}
			for (let collection of collections) {
				items.push(...collection.getChildItems());
			}
		}
		else {
			return { ids: null, missing };
		}
		let ids = new Set();
		for (let item of items) {
			if (item.isRegularItem()) {
				item.getAttachments().forEach(id => ids.add(id));
			}
			else if (item.isAttachment()) {
				ids.add(item.id);
			}
		}
		return { ids: [...ids], missing };
	}
	
	/**
	 * A file attachment Zotero can get text from, or the best one of a parent item
	 */
	async function getTextAttachment(libraryID, key) {
		let item = await Zotero.Items.getByLibraryAndKeyAsync(libraryID, key);
		if (!item || item.isInTrash()) {
			throw new Zotero.MCP.ToolError(`No item ${key} in library ${libraryID}`);
		}
		if (item.isRegularItem()) {
			item = await item.getBestAttachment();
			if (!item) {
				throw new Zotero.MCP.ToolError(`${key} has no PDF, EPUB, snapshot or other file`);
			}
		}
		if (!Zotero.FullText.canIndex(item)) {
			throw new Zotero.MCP.ToolError(
				`${item.key} isn't a file Zotero can get text from: only PDFs, EPUBs, web page `
					+ 'snapshots and text files'
			);
		}
		return item;
	}
	
	/**
	 * The text Zotero extracted from an attachment for its full-text index (indexing it now if
	 * it hasn't been), or a text file's contents
	 *
	 * @param {Number} deadline - Date.now() time to stop waiting for indexing at
	 * @return {Promise<String|null|Symbol>} Null if there's no text, or the file is missing;
	 *     TIMED_OUT if indexing didn't finish by the deadline
	 */
	async function getIndexedText(attachment, deadline) {
		if (!Zotero.FullText.isCachedMIMEType(attachment.attachmentContentType)) {
			let path = await attachment.getFilePathAsync();
			return path ? Zotero.File.getContentsAsync(path, attachment.attachmentCharset) : null;
		}
		let path = Zotero.FullText.getItemCacheFile(attachment).path;
		if (!await IOUtils.exists(path) && await attachment.fileExists()) {
			let indexing = _indexingPromises.get(attachment.id);
			if (!indexing) {
				if (Date.now() >= deadline) {
					return TIMED_OUT;
				}
				indexing = Zotero.FullText.indexItems([attachment.id], { isPriority: true })
					.finally(() => _indexingPromises.delete(attachment.id));
				_indexingPromises.set(attachment.id, indexing);
			}
			if (await untilDeadline(indexing, deadline) === TIMED_OUT) {
				return TIMED_OUT;
			}
		}
		return await IOUtils.exists(path) ? Zotero.File.getContentsAsync(path) : null;
	}
	
	/**
	 * Text of PDF pages, from the file
	 *
	 * @param {Integer[]} pageIndexes - Consecutive
	 * @param {Number} deadline - Date.now() time to stop waiting at
	 * @return {Promise<Object|Symbol>} { texts, totalPages }, with texts in the order of
	 *     pageIndexes, or TIMED_OUT
	 */
	async function extractPages(attachment, pageIndexes, deadline) {
		if (Date.now() >= deadline) {
			return TIMED_OUT;
		}
		let result = await untilDeadline(Zotero.PDFWorker.getFullText(attachment.id, pageIndexes, true), deadline);
		if (result === TIMED_OUT) {
			return result;
		}
		return { texts: result.text.split('\f'), totalPages: result.totalPages };
	}
	
	/**
	 * A RegExp for a search term in text normalized with normalizeWithOffsets(), matching as
	 * Zotero.FullText.findItemsWithContent() does: ignoring case and diacritics, with any
	 * whitespace and hyphens between words, from the start of a word except in CJK text
	 */
	function getTermRegExp(term) {
		let pattern = Zotero.Utilities.Internal.normalizeForSearch(term)
			.split(/[\s-]+/)
			.filter(Boolean)
			.map(word => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
			.join('[\\s-]+');
		if (!pattern) {
			return null;
		}
		if (/^[\p{L}\p{N}]/u.test(pattern) && !CJK_RE.test(pattern)) {
			pattern = '(?<![\\p{L}\\p{N}])' + pattern;
		}
		return new RegExp(pattern, 'gu');
	}
	
	/**
	 * Text normalized with normalizeForSearch(), and for each character of it, the offset in
	 * the text of the character it came from, so a match can be cut from the original text
	 */
	function normalizeWithOffsets(text) {
		let pieces = [];
		let offsets = [];
		let offset = 0;
		for (let char of text) {
			let piece = char.charCodeAt(0) < 0x80
				? char.toLowerCase()
				: Zotero.Utilities.Internal.normalizeForSearch(char);
			pieces.push(piece);
			for (let i = 0; i < piece.length; i++) {
				offsets.push(offset);
			}
			offset += char.length;
		}
		offsets.push(offset);
		return { normalized: pieces.join(''), offsets };
	}
	
	/**
	 * Passages of text around matches of the RegExps, with nearby matches in one passage
	 *
	 * @return {Object} { matchCount, passages: [{ start, text, termCount }] }, termCount being
	 *     how many of the RegExps match in the passage
	 */
	function findPassages(text, regExps) {
		let { normalized, offsets } = normalizeWithOffsets(text);
		let matches = [];
		regExps.forEach((regExp, term) => {
			for (let match of normalized.matchAll(regExp)) {
				matches.push({
					term,
					start: offsets[match.index],
					end: offsets[match.index + match[0].length],
				});
			}
		});
		matches.sort((a, b) => a.start - b.start);
		let ranges = [];
		for (let match of matches) {
			let start = Math.max(0, match.start - PASSAGE_CONTEXT);
			let end = Math.min(text.length, match.end + PASSAGE_CONTEXT);
			let last = ranges.at(-1);
			if (last && start <= last.end && end - last.start <= MAX_PASSAGE) {
				last.end = end;
				last.terms.add(match.term);
			}
			else {
				ranges.push({ start, end, terms: new Set([match.term]) });
			}
		}
		let passages = ranges.map(({ start, end, terms }) => {
			let passage = text.slice(start, end);
			// Start and end between words
			if (start > 0) {
				let cut = passage.match(/^\S*\s+/)?.[0].length ?? 0;
				passage = passage.slice(cut);
				start += cut;
			}
			if (end < text.length) {
				passage = passage.replace(/\s+\S*$/, '');
			}
			return {
				start,
				text: (start > 0 ? '…' : '') + passage.replace(/\s+/g, ' ').trim()
					+ (end < text.length ? '…' : ''),
				termCount: terms.size,
			};
		});
		return { matchCount: matches.length, passages };
	}
	
	//
	// Trash -- Items, collections and saved searches, to the trash and back
	//
	
	/**
	 * Move items, collections and saved searches to the trash
	 */
	this.trash = async function (args, { clientID }) {
		let { libraryID, items, collections, searches } = await getTrashObjects(args, false);
		// Subcollections go to the trash with their collection
		let trashed = new Set(collections);
		for (let collection of collections) {
			for (let descendant of collection.getDescendents(false, 'collection')) {
				trashed.add(Zotero.Collections.get(descendant.id));
			}
		}
		await edit(clientID, async () => {
			await Zotero.Items.trash(items.map(item => item.id));
			for (let object of [...collections, ...searches]) {
				object.deleted = true;
				await object.save();
			}
		}, [...items, ...trashed, ...searches]);
		return trashResult(libraryID, [...items, ...trashed, ...searches]);
	};
	
	/**
	 * Restore items, collections and saved searches from the trash
	 */
	this.restoreFromTrash = async function (args, { clientID }) {
		let { libraryID, items, collections, searches } = await getTrashObjects(args, true);
		let objects = [...items, ...collections, ...searches];
		let restored = await edit(clientID, () => Zotero.Items.restoreFromTrash(objects), objects);
		return trashResult(libraryID, restored);
	};
	
	/**
	 * The objects zotero_trash or zotero_restore_from_trash was given, which must be in the trash
	 * or not
	 */
	async function getTrashObjects({ itemKeys = [], collectionKeys = [], savedSearchKeys = [], libraryID }, inTrash) {
		libraryID = getLibraryID(libraryID);
		let library = Zotero.Libraries.get(libraryID);
		if (!library.editable || !library.hasTrash) {
			throw new Zotero.MCP.ToolError(`${library.name} is read-only`);
		}
		if (!itemKeys.length && !collectionKeys.length && !savedSearchKeys.length) {
			throw new Zotero.MCP.ToolError('Give itemKeys, collectionKeys or savedSearchKeys');
		}
		let check = (object, type, key) => {
			if (!object) {
				throw new Zotero.MCP.ToolError(`No ${type} ${key} in library ${libraryID}`);
			}
			if (object.deleted != inTrash) {
				throw new Zotero.MCP.ToolError(
					`${key} ${inTrash ? "isn't in the trash" : 'is already in the trash'}`
				);
			}
			if (!object.isEditable()) {
				throw new Zotero.MCP.ToolError(`${key} can't be changed`);
			}
			return object;
		};
		let items = [];
		for (let key of new Set(itemKeys)) {
			let item = check(await Zotero.Items.getByLibraryAndKeyAsync(libraryID, key), 'item', key);
			if (item.isAnnotation()) {
				throw new Zotero.MCP.ToolError(`${key} is an annotation, which can't be moved to the trash`);
			}
			// Merging moves an item's children to the item it's merged into, and doesn't record
			// what it moved, so restoring the item would bring back an empty copy
			if (inTrash) {
				let [mergedInto] = await Zotero.Relations.getByPredicateAndObject(
					'item', Zotero.Relations.replacedItemPredicate, Zotero.URI.getItemURI(item)
				);
				if (mergedInto) {
					throw new Zotero.MCP.ToolError(
						`${key} was merged into ${mergedInto.key}, which now has its notes, files and `
							+ `annotations. Restoring ${key} would bring back a copy without them.`
					);
				}
			}
			items.push(item);
		}
		let collections = [...new Set(collectionKeys)]
			.map(key => check(Zotero.Collections.getByLibraryAndKey(libraryID, key), 'collection', key));
		// The trash shows a subcollection only with its collection, so it's restored with it,
		// rather than left out of the trash with no collection to be in
		if (inTrash) {
			for (let collection of collections) {
				let trashedAncestor;
				for (let parent = collection; parent.parentID;) {
					parent = Zotero.Collections.get(parent.parentID);
					if (parent.deleted) {
						trashedAncestor = parent;
					}
				}
				if (trashedAncestor && !collections.includes(trashedAncestor)) {
					throw new Zotero.MCP.ToolError(
						`${collection.key} is in ${trashedAncestor.key}, which is in the trash. `
							+ `Restore ${trashedAncestor.key} instead, which restores its subcollections.`
					);
				}
			}
		}
		let searches = [...new Set(savedSearchKeys)]
			.map(key => check(Zotero.Searches.getByLibraryAndKey(libraryID, key), 'saved search', key));
		return { libraryID, items, collections, searches };
	}
	
	/**
	 * @param {Zotero.DataObject[]} objects - Each object that went to the trash or came back
	 */
	function trashResult(libraryID, objects) {
		let keys = type => nonEmpty(objects.filter(object => object.objectType == type).map(object => object.key));
		return Zotero.MCP.jsonResult({
			libraryID,
			itemKeys: keys('item'),
			collectionKeys: keys('collection'),
			savedSearchKeys: keys('search'),
		});
	}
	
	//
	// Zotero windows -- What the user sees: the selection, the open tabs, and showing things to them
	//
	
	// Most selected items zotero_get_context lists
	const MAX_CONTEXT_ITEMS = 50;
	
	/**
	 * What the user is looking at in the most recently used main window: the selection of its
	 * library tab, and the open reader or note, and the tabs of every main window
	 */
	this.getContext = async function () {
		let win = Zotero.getMainWindow();
		if (!win?.Zotero_Tabs) {
			return Zotero.MCP.jsonResult({ window: false, windows: [] });
		}
		let { ZoteroPane, Zotero_Tabs } = win;
		let result = {
			window: true,
			windowID: Zotero_Tabs.windowID,
			tabID: Zotero_Tabs.selectedID,
			tabType: Zotero_Tabs.selectedType,
		};
		// A window can have only reader and note tabs
		if (ZoteroPane.libraryView?.loaded) {
			let items = ZoteroPane.getSelectedItems(false, { libraryTabOnly: true });
			// Rows from several libraries can be selected
			Object.assign(result, {
				libraryTabID: ZoteroPane.libraryView.tabID,
				libraries: nonEmpty(ZoteroPane.getSelectedLibraryIDs().map(libraryID => ({
					libraryID,
					name: Zotero.Libraries.get(libraryID).name,
				}))),
				collections: nonEmpty(ZoteroPane.getSelectedCollections().map(collection => ({
					libraryID: collection.libraryID,
					key: collection.key,
					name: collection.name,
				}))),
				savedSearches: nonEmpty(ZoteroPane.getSelectedSavedSearches().map(search => ({
					libraryID: search.libraryID,
					key: search.key,
					name: search.name,
				}))),
				selectedItemCount: items.length || undefined,
				// Only when the user is looking at them
				selectedItems: Zotero_Tabs.selectedType == 'library'
					? nonEmpty(await Promise.all(items.slice(0, MAX_CONTEXT_ITEMS).map(async item => ({
						libraryID: item.libraryID,
						...await describeItem(item),
					}))))
					: undefined,
			});
		}
		
		if (Zotero_Tabs.selectedType == 'reader') {
			let reader = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID);
			let attachment = reader && Zotero.Items.get(reader.itemID);
			if (attachment) {
				result.reader = await describeReader(reader, attachment);
			}
		}
		else if (Zotero_Tabs.selectedType == 'note') {
			let note = Zotero.Items.get(Zotero_Tabs.getTabInfo(Zotero_Tabs.selectedID)?.data.itemID);
			if (note) {
				result.note = {
					libraryID: note.libraryID,
					key: note.key,
					parentItem: note.parentKey || undefined,
					title: note.getNoteTitle(),
					link: getSelectLink(note),
				};
			}
		}
		result.windows = Zotero.getMainWindows()
			.filter(mainWindow => mainWindow.Zotero_Tabs)
			.map(mainWindow => ({
				windowID: mainWindow.Zotero_Tabs.windowID,
				current: mainWindow == win || undefined,
				tabs: getTabIDs(mainWindow).map(tabID => describeTab(mainWindow, tabID)),
			}));
		return Zotero.MCP.jsonResult(result);
	};
	
	/**
	 * Show a library, collection or saved search in a library tab, with some or all of its
	 * items selected
	 *
	 * This replaces what the tab shows, including any search and tag filter, so the items show.
	 * The window stays behind other apps' windows unless focus is given.
	 */
	this.select = async function ({
		libraryID, collectionKey, savedSearchKey, itemKeys = [], allItems = false, windowID, tabID,
		newWindow = false, newTab = false, focus = false,
	}, { deadline }) {
		libraryID = getLibraryID(libraryID);
		if (collectionKey && savedSearchKey) {
			throw new Zotero.MCP.ToolError('Give collectionKey or savedSearchKey, not both');
		}
		if (itemKeys.length && allItems) {
			throw new Zotero.MCP.ToolError('Give itemKeys or allItems, not both');
		}
		checkWhere({ windowID, tabID, newWindow, newTab });
		let rowID = 'L' + libraryID;
		if (collectionKey) {
			rowID = 'C' + getCollection(libraryID, collectionKey).id;
		}
		else if (savedSearchKey) {
			rowID = 'S' + getSavedSearch(libraryID, savedSearchKey).id;
		}
		let { items, missing } = await getItemsByKey(libraryID, itemKeys);
		// As a library tab saves what it shows (see LibraryView#captureLibraryTabState())
		let state = { collections: [rowID], focusedCollection: rowID, items: items.map(item => item.id) };
		
		// By default, the most recently used window, or a new one if there's none
		let win = newWindow ? null : getWindowByID(windowID, tabID) ?? Zotero.getMainWindow();
		let isNewWindow = !win;
		let viewTabID;
		let restore = false;
		if (isNewWindow) {
			win = Zotero.openMainWindow({ libraryTabState: state });
		}
		else {
			let { Zotero_Tabs, ZoteroPane } = win;
			if (tabID && !Zotero_Tabs.isLibraryTab(tabID)) {
				throw new Zotero.MCP.ToolError(`${tabID} isn't a library tab`);
			}
			viewTabID = tabID ?? ZoteroPane.libraryView?.tabID;
			if (newTab || !viewTabID) {
				Zotero_Tabs.addLibraryTab({ state, select: true });
				viewTabID = Zotero_Tabs.selectedID;
			}
			else {
				Zotero_Tabs.select(viewTabID);
				restore = true;
			}
		}
		if (focus) {
			Zotero.Utilities.Internal.activate(win);
		}
		let ready = (async () => {
			if (isNewWindow) {
				await new Promise(resolve => win.addEventListener('load', resolve, { once: true }));
				await win.ZoteroPane.loadedPromise;
				viewTabID = win.Zotero_Tabs.selectedID;
			}
			let view = await win.ZoteroPane.waitForLibraryView(viewTabID);
			if (!view) {
				throw new Zotero.MCP.ToolError('The window was closed before the library tab opened');
			}
			if (restore) {
				await view.restoreLibraryTabState(state);
			}
			return view;
		})();
		let view = await untilDeadline(ready, deadline);
		if (view === TIMED_OUT) {
			let opened = [
				win.Zotero_Tabs?.windowID && `window ${win.Zotero_Tabs.windowID}`,
				viewTabID && `tab ${viewTabID}`,
			].filter(Boolean).join(', ');
			throw new Zotero.MCP.ToolError(
				'Timed out waiting for the library tab to load'
					+ (opened ? ` (${opened} is already open)` : '')
					+ '. Do not repeat newTab or newWindow; check zotero_get_context.'
			);
		}
		if (allItems) {
			view.itemsView.selection.selectAll();
		}
		let selected = view.itemsView.getSelectedObjects();
		return Zotero.MCP.jsonResult({
			windowID: win.Zotero_Tabs.windowID,
			tabID: view.tabID,
			libraryID,
			selectedItemCount: selected.length || undefined,
			// Items that aren't in the collection or saved search
			notShown: nonEmpty(items.filter(item => !selected.includes(item)).map(item => item.key)),
			missing: nonEmpty(missing),
		});
	};
	
	/**
	 * Open a file in Zotero's reader, or a note, in a tab or a window of its own, and scroll the
	 * reader to a page or an annotation. If the file or note is already open, its tab is
	 * selected instead, unless newTab is given.
	 */
	this.open = async function ({
		itemKey, page, annotationKey, windowID, newWindow = false, newTab = false,
		focus = false, libraryID,
	}, { deadline }) {
		libraryID = getLibraryID(libraryID);
		checkWhere({ windowID, newWindow, newTab });
		if (page !== undefined && annotationKey) {
			throw new Zotero.MCP.ToolError('Give page or annotationKey, not both');
		}
		let item = await getItem(libraryID, itemKey);
		if (item.isRegularItem()) {
			item = await item.getBestAttachment();
			if (!item) {
				throw new Zotero.MCP.ToolError(`${itemKey} has no PDF, EPUB or snapshot to open`);
			}
		}
		let location;
		if (annotationKey) {
			let annotation = await getItem(libraryID, annotationKey);
			if (!annotation.isAnnotation() || annotation.parentItemID != item.id) {
				throw new Zotero.MCP.ToolError(`${annotationKey} isn't an annotation of ${item.key}`);
			}
			location = { annotationID: annotation.key };
		}
		else if (page !== undefined) {
			if (!item.isPDFAttachment()) {
				throw new Zotero.MCP.ToolError(`${item.key} isn't a PDF, so it has no pages`);
			}
			location = { pageIndex: page - 1 };
		}
		
		let options = {
			// Zotero can be running without a window, on macOS
			openInWindow: newWindow || !Zotero.getMainWindow(),
			allowDuplicate: newTab,
			// By default, where the file or note is already open, or else the most recent window
			window: getWindowByID(windowID)
				?? (newTab ? null : Zotero.getMainWindows().find(win => getTabIDs(win, item).length))
				?? Zotero.getMainWindow(),
		};
		let openPromise;
		if (item.isNote()) {
			if (location) {
				throw new Zotero.MCP.ToolError(`${item.key} is a note, which has no pages or annotations`);
			}
			openPromise = Zotero.Notes.open(item.id, null, options);
		}
		else if (item.isAttachment() && item.attachmentReaderType) {
			if (!await item.fileExists()) {
				throw new Zotero.MCP.ToolError(`The file of ${item.key} isn't on this computer`);
			}
			openPromise = Zotero.Reader.open(item.id, location, options);
		}
		else {
			throw new Zotero.MCP.ToolError(
				`${item.key} can't be opened in Zotero: only PDFs, EPUBs, web page snapshots and notes can`
			);
		}
		let opened = await untilDeadline(openPromise, deadline);
		if (opened === TIMED_OUT || !opened) {
			let knownWin = options.window?.Zotero_Tabs?.windowID;
			throw new Zotero.MCP.ToolError(
				`Timed out waiting for ${item.key} to open`
					+ (knownWin ? ` (in window ${knownWin})` : '')
					+ '. Do not repeat newTab or newWindow; check zotero_get_context.'
			);
		}
		let { window: win, tabID } = opened;
		if (focus && win) {
			Zotero.Utilities.Internal.activate(win);
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			key: item.key,
			title: item.isNote() ? item.getNoteTitle() : getTitle(item),
			windowID: win?.Zotero_Tabs.windowID,
			tabID,
		});
	};
	
	/**
	 * Close tabs and main windows. Zotero's last main window, or its last tab, stays open except
	 * on macOS, since closing it quits Zotero.
	 */
	this.close = async function ({ tabIDs = [], windowID, windowIDs = [] }) {
		if (!tabIDs.length && !windowIDs.length) {
			throw new Zotero.MCP.ToolError('Give tabIDs or windowIDs');
		}
		let windows = new Set(windowIDs.map(id => getWindowByID(id)));
		// Tabs to close, by window
		let tabs = new Map();
		for (let tabID of new Set(tabIDs)) {
			let win = getWindowByID(windowID, tabID);
			if (windows.has(win)) {
				continue;
			}
			let tab = win.Zotero_Tabs.getTabInfo(tabID);
			if (tab.pinned) {
				throw new Zotero.MCP.ToolError(`${tabID} is pinned. The user can unpin it.`);
			}
			if (!tab.closable) {
				throw new Zotero.MCP.ToolError(`${tabID} can't be closed`);
			}
			tabs.set(win, [...tabs.get(win) ?? [], tabID]);
		}
		let remaining = Zotero.getMainWindows().filter(
			win => !windows.has(win) && getTabIDs(win).length > (tabs.get(win)?.length ?? 0)
		);
		if (!remaining.length && !Zotero.isMac) {
			throw new Zotero.MCP.ToolError(
				"That would close Zotero's last window, which quits Zotero. Leave a tab open."
			);
		}
		let closedWindows = [...windows].map(win => win.Zotero_Tabs.windowID);
		for (let [win, ids] of tabs) {
			win.Zotero_Tabs.close(ids);
		}
		for (let win of windows) {
			win.close();
		}
		return Zotero.MCP.jsonResult({
			closedTabs: nonEmpty([...tabs.values()].flat()),
			closedWindows: nonEmpty(closedWindows),
		});
	};
	
	/**
	 * The file open in a reader tab, where the user is in it, and what they've selected
	 */
	async function describeReader(reader, attachment) {
		let { position, selection, selectedAnnotationKeys } = getReaderState(reader);
		let page;
		if (attachment.isPDFAttachment()) {
			let pageIndex = position?.pageIndex ?? attachment.getAttachmentLastPageIndex();
			page = Number.isInteger(pageIndex) ? pageIndex + 1 : undefined;
			position = undefined;
		}
		let description = {
			libraryID: attachment.libraryID,
			key: attachment.key,
			parentItem: attachment.parentKey || undefined,
			title: getTitle(attachment),
			contentType: attachment.attachmentContentType || undefined,
			path: attachment.getFilePath() || undefined,
			type: reader.type,
			page,
			link: getOpenLink(attachment, { page, position }),
			selectedAnnotations: nonEmpty(await Promise.all(selectedAnnotationKeys
				.map(key => Zotero.Items.getByLibraryAndKey(attachment.libraryID, key))
				.filter(annotation => annotation?.isAnnotation())
				.map(describeAnnotation))),
		};
		if (selection?.text) {
			let selectionPageIndex = selection.position?.pageIndex;
			description.selection = {
				text: selection.text,
				page: Number.isInteger(selectionPageIndex) ? selectionPageIndex + 1 : undefined,
			};
		}
		return description;
	}
	
	/**
	 * Where the user is in a reader tab's file (see the reader's getCurrentPosition()) and
	 * what they've selected, in the view they last used. A reader that hasn't loaded yet has
	 * none of these.
	 */
	function getReaderState(reader) {
		// TODO: Expose a public method/getters on ReaderInstance (e.g. reader.getState()) that
		// safely clones position, selection, and selectedAnnotationIDs out of the reader iframe
		// instead of reaching into _internalReader here.
		let internalReader = reader._internalReader;
		if (!internalReader) {
			return { selectedAnnotationKeys: [] };
		}
		try {
			// Copied out of the reader's window, so they can be passed on
			let copy = value => (value ? JSON.parse(JSON.stringify(value)) : undefined);
			return {
				position: copy(internalReader.getCurrentPosition()),
				selection: copy(internalReader.getSelection()),
				selectedAnnotationKeys: copy(internalReader.selectedAnnotationIDs) || [],
			};
		}
		catch (e) {
			Zotero.logError(e);
			return { selectedAnnotationKeys: [] };
		}
	}
	
	/**
	 * A main window by its ID, or the one with a tab
	 *
	 * @param {String} [windowID]
	 * @param {String} [tabID]
	 * @return {ChromeWindow|null} Null if neither is given
	 */
	function getWindowByID(windowID, tabID) {
		let windows = Zotero.getMainWindows().filter(win => win.Zotero_Tabs);
		if (windowID) {
			let win = windows.find(win => win.Zotero_Tabs.windowID == windowID);
			if (!win) {
				throw new Zotero.MCP.ToolError(
					`No window ${windowID}. zotero_get_context lists Zotero's windows.`
				);
			}
			if (tabID && !getTabIDs(win).includes(tabID)) {
				throw new Zotero.MCP.ToolError(`${tabID} isn't a tab of window ${windowID}`);
			}
			return win;
		}
		if (tabID) {
			let found = windows.filter(win => getTabIDs(win).includes(tabID));
			if (!found.length) {
				throw new Zotero.MCP.ToolError(`No tab ${tabID}. zotero_get_context lists Zotero's tabs.`);
			}
			// Tab IDs are only unique in a window: each window's first library tab is zotero-pane
			if (found.length > 1) {
				throw new Zotero.MCP.ToolError(
					`${tabID} is a tab in ${found.length} windows. Give windowID too.`
				);
			}
			return found[0];
		}
		return null;
	}
	
	/**
	 * @throws {Zotero.MCP.ToolError} If arguments for where to show something conflict
	 */
	function checkWhere({ windowID, tabID, newWindow, newTab }) {
		if (newWindow && (windowID || tabID || newTab)) {
			throw new Zotero.MCP.ToolError(
				'newWindow opens a window of its own. Leave out windowID, tabID and newTab.'
			);
		}
		if (newTab && tabID) {
			throw new Zotero.MCP.ToolError('Give tabID or newTab, not both');
		}
	}
	
	/**
	 * The IDs of a main window's tabs, in order, or only of those showing an item
	 */
	function getTabIDs(win, item) {
		return item ? win.Zotero_Tabs.getTabIDsByItemID(item.id) : win.Zotero_Tabs.getTabIDs();
	}
	
	function describeTab(win, tabID) {
		let { Zotero_Tabs, ZoteroPane } = win;
		let info = Zotero_Tabs.getTabInfo(tabID);
		let tab = {
			tabID,
			type: info.type,
			title: info.title,
			selected: tabID == Zotero_Tabs.selectedID || undefined,
		};
		let item = info.data?.itemID && Zotero.Items.get(info.data.itemID);
		if (item) {
			Object.assign(tab, { libraryID: item.libraryID, key: item.key });
			let reader = Zotero.Reader.getByTabID(tabID);
			if (reader && item.isPDFAttachment()) {
				let pageIndex = getReaderState(reader).position?.pageIndex;
				tab.page = Number.isInteger(pageIndex) ? pageIndex + 1 : undefined;
			}
		}
		let view = ZoteroPane.getLibraryView(tabID);
		if (view?.loaded) {
			let rows = view.getCollectionTreeRows();
			let row = rows.length == 1 ? rows[0] : null;
			Object.assign(tab, {
				libraryID: row?.ref.libraryID,
				collectionKey: row?.isCollection() ? row.ref.key : undefined,
				savedSearchKey: row?.isSearch() ? row.ref.key : undefined,
			});
		}
		return tab;
	}
	
	//
	// Citations, import and export -- Formatted citations, and items in and out of Zotero as files
	//
	
	const STYLE_REPOSITORY = 'https://www.zotero.org/styles/';
	
	const STYLE_ID_PREFIX = 'http://www.zotero.org/styles/';
	
	// Most new items zotero_import lists
	const MAX_LISTED_ITEMS = 50;
	
	// Longest export zotero_export returns as text, in characters
	const MAX_EXPORT_CHARS = 50000;
	
	// Most items zotero_export gives the BibTeX citation keys of
	const MAX_CITATION_KEYS = 500;
	
	const BIBTEX_TRANSLATOR_ID = '9cb70025-a888-4a29-a210-93ec52da40d4';
	
	const BIBLATEX_TRANSLATOR_ID = 'b6e39b57-8942-4d11-8259-342c46ce395f';
	
	/**
	 * Citations and bibliographies in a CSL style
	 */
	this.generateCitations = async function ({
		items: refs, citations: clusters, format, style, locale, html = false, libraryID,
	}, call) {
		libraryID = getLibraryID(libraryID);
		if (format == 'document' ? !clusters?.length || refs : !refs?.length || clusters) {
			throw new Zotero.MCP.ToolError(
				'Give citations for format document, and items for format citation or bibliography'
			);
		}
		let items = [];
		let missing = [];
		for (let ref of format == 'document' ? clusters.flat() : refs) {
			let item = await Zotero.Items.getByLibraryAndKeyAsync(libraryID, ref.key);
			if (!item || item.deleted) {
				missing.push(ref.key);
			}
			items.push(item);
		}
		if (missing.length) {
			throw new Zotero.MCP.ToolError(`No items ${missing.join(', ')} in library ${libraryID}`);
		}
		
		let notCitable = items.filter(item => !item.isRegularItem());
		if (notCitable.length) {
			throw new Zotero.MCP.ToolError(
				`${notCitable.map(item => item.key).join(', ')} can't be cited: only regular items `
					+ 'can, not notes, attachments or annotations'
			);
		}
		style = await getStyle(style ?? 'apa', call);
		locale = locale || Zotero.locale;
		let outputFormat = html ? 'html' : 'text';
		let engine = style.getCiteProc(locale, outputFormat);
		let itemIDs = new Map(items.map(item => [item.key, item.id]));
		let toCitationItem = ref => ({
			id: itemIDs.get(ref.key),
			locator: ref.locator,
			label: ref.locator ? (ref.label ?? 'page') : undefined,
		});
		let result = {
			libraryID,
			format,
			style: style.styleID,
			styleTitle: style.title,
			locale: engine.opt.lang,
		};
		if (format == 'document') {
			// Formatted together, as in a word processor document, so that numbering,
			// disambiguation and ibid. follow from the citations before each one
			let noteStyle = engine.opt.xclass == 'note';
			let formatted = engine.rebuildProcessorState(
				clusters.map((cluster, i) => ({
					citationID: String(i),
					citationItems: cluster.map(toCitationItem),
					// Each citation in a footnote of its own
					properties: { noteIndex: noteStyle ? i + 1 : 0 },
				})),
				outputFormat
			);
			result.noteStyle = noteStyle;
			result.citations = formatted.map(([, , output]) => output);
			result.bibliography = nonEmpty((Zotero.Cite.makeFormattedBibliography(engine, outputFormat, { includeCOinS: false }) || '').trim());
		}
		else if (format == 'citation') {
			engine.updateItems(items.map(item => item.id));
			let citation = { citationItems: refs.map(toCitationItem), properties: {} };
			result.output = engine.previewCitationCluster(citation, [], [], outputFormat).trim();
		}
		else {
			result.output = Zotero.Cite.makeFormattedBibliographyOrCitationList(
				engine, items, outputFormat, false, { includeCOinS: false }
			).trim();
		}
		return Zotero.MCP.jsonResult(result);
	};
	
	/**
	 * Import a file, or text, in a format Zotero imports, such as BibTeX, RIS or Zotero RDF,
	 * with the files a file refers to
	 *
	 * Translators save in their own transactions, so the new collections and items are made one
	 * undo step afterwards. An import still running at the call's deadline goes on in the
	 * background and becomes an undo step when it finishes.
	 */
	this.import = async function ({
		path, text, collectionKey, newCollection, linkFiles = false, libraryID,
	}, call) {
		let { clientID, deadline } = call;
		libraryID = getLibraryID(libraryID);
		if (!path == !text?.trim()) {
			throw new Zotero.MCP.ToolError('Give path or text');
		}
		if (collectionKey && newCollection) {
			throw new Zotero.MCP.ToolError('Give collectionKey or newCollection, not both');
		}
		if (linkFiles && text) {
			throw new Zotero.MCP.ToolError('Only files a file from path refers to can be linked');
		}
		if (linkFiles && Zotero.Libraries.get(libraryID).libraryType != 'user') {
			throw new Zotero.MCP.ToolError('Files can be linked only in My Library');
		}
		// Like File → Import, a file goes into a collection of its own
		newCollection ??= !!path && !collectionKey;
		let collections = collectionKey ? [getCollection(libraryID, collectionKey).id] : [];
		
		let translation = new Zotero.Translate.Import();
		let name;
		if (path) {
			let info = await statPath(path);
			if (info?.type != 'regular') {
				throw new Zotero.MCP.ToolError(`There's no file at ${path} on this computer.`);
			}
			await Zotero.MCP.Permissions.require(clientID, Zotero.MCP.Permissions.READ_FILES, null, { ...call, path });
			translation.setLocation(Zotero.File.pathToFile(path));
			name = PathUtils.filename(path).replace(/\.[^.]*$/, '') || PathUtils.filename(path);
		}
		else {
			translation.setString(text);
			name = Zotero.getString('fileInterface.imported') + ' ' + new Date().toLocaleString();
		}
		let translators = await translation.getTranslators();
		if (!translators.length) {
			throw new Zotero.MCP.ToolError(
				`${path ? path + " isn't" : "text isn't"} in a format Zotero can import, such as `
					+ 'BibTeX, RIS, Zotero RDF or CSL JSON'
			);
		}
		translation.setTranslator(translators[0]);
		
		let created = null;
		if (newCollection) {
			if (Zotero.Collections.getByLibrary(libraryID).some(collection => collection.name == name)) {
				name += ' ' + new Date().toLocaleString();
			}
			created = new Zotero.Collection({ libraryID, name });
			await created.saveTx({ skipSelect: true });
			collections = [created.id];
		}
		let importing = translation.translate({
			libraryID,
			collections: collections.length ? collections : null,
			autoCreatedCollectionID: created?.id ?? null,
			linkFiles,
			// Text can't refer to files
			saveAttachments: !!path,
		}).then(async (items) => {
			await edit(clientID, async () => {
				for (let object of new Set([created, ...translation.newCollections ?? [], ...items])) {
					if (object) {
						Zotero.UndoHistory.stageCreation(object);
					}
				}
			});
			return items;
		}).catch(async (e) => {
			// Items saved before the failure can be undone. Collections from the file are only
			// saved at the end, so there are none. newItems is set once the translator loads.
			let objects = translation.newItems ?? [];
			if (created && !created.getChildItems(true).length && !created.getChildCollections(true).length) {
				await created.eraseTx();
			}
			else if (created) {
				objects = [created, ...objects];
			}
			if (objects.length) {
				await edit(clientID, async () => {
					for (let object of objects) {
						Zotero.UndoHistory.stageCreation(object);
					}
				});
			}
			throw e;
		});
		let items;
		try {
			items = await untilDeadline(importing, deadline);
		}
		catch (e) {
			throw new Zotero.MCP.ToolError(
				`Zotero couldn't import ${path || 'text'}: ${e.message || e}`
			);
		}
		if (items === TIMED_OUT) {
			return Zotero.MCP.jsonResult({
				libraryID,
				status: 'pending',
				collectionKey: created?.key ?? collectionKey,
				notice: created || collectionKey
					? 'Zotero is still importing. Call zotero_search on the collection later to see the items.'
					: 'Zotero is still importing. Call zotero_search with sortField dateAdded later to see '
						+ 'the items.',
			});
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			status: 'imported',
			collectionKey: created?.key ?? collectionKey,
			itemCount: items.length,
			items: await Promise.all(items.slice(0, MAX_LISTED_ITEMS).map(describeItem)),
		});
	};
	
	/**
	 * Items, a collection or a library in an export format, as text or written to a file, with
	 * the item's files beside it if asked
	 */
	this.export = async function ({
		format, itemKeys, collectionKey, includeSubcollectionItems = false, path, includeFiles = false,
		overwrite = false, libraryID,
	}, call) {
		libraryID = getLibraryID(libraryID);
		if (itemKeys && collectionKey) {
			throw new Zotero.MCP.ToolError('Give itemKeys or collectionKey, not both');
		}
		if (includeFiles && !path) {
			throw new Zotero.MCP.ToolError('includeFiles needs a path to write the files to');
		}
		let translator = await getExportTranslator(format);
		if (includeFiles && !canExportFiles(translator)) {
			let formats = (await Zotero.Translators.getAllForType('export')).filter(canExportFiles);
			throw new Zotero.MCP.ToolError(
				`${translator.label} can't include files. Formats that can: `
					+ formats.map(each => each.label).sort().join(', ') + '.'
			);
		}
		let translation = new Zotero.Translate.Export();
		let items;
		if (itemKeys) {
			items = [];
			for (let key of new Set(itemKeys)) {
				let item = await getItem(libraryID, key);
				if (item.isAnnotation()) {
					throw new Zotero.MCP.ToolError(
						`${key} is an annotation, which is exported with its file, not on its own`
					);
				}
				items.push(item);
			}
			// A copy, as Zotero.Translate.ItemGetter takes items off the array it gets
			translation.setItems([...items]);
		}
		else if (collectionKey) {
			let collection = getCollection(libraryID, collectionKey);
			let collections = includeSubcollectionItems
				? [collection, ...Zotero.Collections.getByParent(collection.id, true)]
				: [collection];
			items = [...new Set(collections.flatMap(each => each.getChildItems()))];
			// Zotero.Translate.ItemGetter.setCollections() adds the subcollections, with their
			// items, only for formats that keep collections (configOptions.getCollections), so
			// those are given the collection, and other formats its items
			if (includeSubcollectionItems && translator.configOptions?.getCollections) {
				translation.setCollection(collection);
			}
			else {
				translation.setItems([...items]);
			}
		}
		else {
			translation.setLibraryID(libraryID);
			items = await Zotero.Items.getAll(libraryID, true);
		}
		translation.setTranslator(translator);
		
		let file;
		if (path) {
			let existing = await statPath(path);
			if (existing && (!overwrite || includeFiles || existing.type != 'regular')) {
				throw new Zotero.MCP.ToolError(
					!overwrite
						? `${path} already exists. Give another path, or overwrite: true to replace the file.`
						: `${path} already exists, and only a file can be overwritten, not a folder `
							+ 'or an export with its files.'
				);
			}
			// Require the translator's extension so a text export can't overwrite arbitrary files
			if (!includeFiles) {
				let ext = Zotero.File.getExtension(path).toLowerCase();
				let expected = translator.target ? [translator.target.toLowerCase()] : ['html', 'txt'];
				if (!expected.includes(ext)) {
					throw new Zotero.MCP.ToolError(
						`${translator.label} exports must use ${expected.map(e => '.' + e).join(' or ')}`
					);
				}
			}
			if ((await statPath(PathUtils.parent(path)))?.type != 'directory') {
				throw new Zotero.MCP.ToolError(`There's no folder ${PathUtils.parent(path)} to write to.`);
			}
			await Zotero.MCP.Permissions.require(call.clientID, Zotero.MCP.Permissions.WRITE_FILES, null, {
				...call, path, replace: !!existing,
			});
			translation.setLocation(Zotero.File.pathToFile(path));
			// With its files, the export is a folder named by the path, as with File → Export
			if (includeFiles) {
				file = PathUtils.join(path, PathUtils.filename(path) + '.' + translator.target);
			}
			else {
				file = path;
			}
		}
		// Always set, as some formats copy files unless told not to, e.g. RefWorks Tagged
		translation.setDisplayOptions({
			...translator.displayOptions,
			exportFileData: includeFiles,
			includeAnnotations: includeFiles || undefined,
		});
		let exporting = new Promise((resolve, reject) => {
			translation.setHandler('done', (_, worked) => (worked ? resolve() : reject(new Error('Export failed'))));
			translation.setHandler('error', (_, error) => reject(error));
			translation.translate();
		});
		let result;
		try {
			result = await untilDeadline(exporting, call.deadline);
		}
		catch (e) {
			throw new Zotero.MCP.ToolError(`Zotero couldn't export: ${e.message || e}`);
		}
		if (path) {
			return Zotero.MCP.jsonResult({
				libraryID,
				format: translator.label,
				path: file,
				folder: includeFiles ? path : undefined,
				status: result === TIMED_OUT ? 'pending' : 'written',
				citationKeys: result === TIMED_OUT
					? undefined
					: await getCitationKeys(translator, items, undefined, file),
				notice: result === TIMED_OUT
					? "Zotero is still writing the file, which is incomplete until it's done. Wait a "
						+ 'minute before using it.'
					: undefined,
			});
		}
		if (result === TIMED_OUT || translation.string.length > MAX_EXPORT_CHARS) {
			throw new Zotero.MCP.ToolError(
				'The export is too large to return. Give a path to write it to a file.'
			);
		}
		return Zotero.MCP.jsonResult({
			libraryID,
			format: translator.label,
			output: translation.string,
			citationKeys: await getCitationKeys(translator, items, translation.string),
		});
	};
	
	/**
	 * The citation key each item got in a BibTeX or BibLaTeX export, which the translator
	 * makes up for items without one of their own
	 *
	 * The translators write an entry for each regular item, in the order Zotero gives them
	 * items in: by ID (Zotero.Translate.ItemGetter). Without as many entries as regular items,
	 * the keys can't be matched to items, so there are none.
	 *
	 * @param {Zotero.Item[]} items - The items exported
	 * @param {String} [output] - Exported text, or omit to read from `file` if needed
	 * @param {String} [file] - Path to exported file
	 * @return {Promise<Object|undefined>} Item keys to citation keys
	 */
	async function getCitationKeys(translator, items, output, file) {
		if (![BIBTEX_TRANSLATOR_ID, BIBLATEX_TRANSLATOR_ID].includes(translator.translatorID)) {
			return undefined;
		}
		let regular = items.filter(item => item.isRegularItem()).sort((a, b) => a.id - b.id);
		if (regular.length > MAX_CITATION_KEYS) {
			return undefined;
		}
		if (output === undefined) {
			try {
				output = await IOUtils.readUTF8(file);
			}
			catch (e) {
				Zotero.logError(e);
				return undefined;
			}
		}
		let citationKeys = [...output.matchAll(/^@\w+\{([^,\s]*),/gm)].map(match => match[1]);
		if (citationKeys.length != regular.length) {
			return undefined;
		}
		return Object.fromEntries(regular.map((item, i) => [item.key, citationKeys[i]]));
	}
	
	/**
	 * An export translator by its label, ignoring case, spaces and punctuation (e.g. "csljson"
	 * for CSL JSON), or by its ID
	 */
	// Formats that can copy the items' files declare the option for it
	function canExportFiles(translator) {
		return 'exportFileData' in (translator.displayOptions || {});
	}
	
	async function getExportTranslator(format) {
		let normalize = label => label.toLowerCase().replace(/[^a-z0-9]/g, '');
		let translators = await Zotero.Translators.getAllForType('export');
		let translator = translators.find(
			translator => translator.translatorID == format || normalize(translator.label) == normalize(format)
		);
		if (!translator) {
			throw new Zotero.MCP.ToolError(
				`Zotero has no export format ${format}. Its formats are `
					+ translators.map(translator => translator.label).sort().join(', ') + '.'
			);
		}
		return translator;
	}
	
	/**
	 * An installed style, or one installed from the Zotero Style Repository with the user's
	 * permission
	 *
	 * @param {String} id - A style ID, a short name (e.g. "apa") or a repository URL
	 * @param {Object} call - The tool call's context, to ask for permission with and for its
	 *     deadline
	 */
	async function getStyle(id, call) {
		if (!Zotero.Styles.initialized()) {
			await Zotero.Styles.init();
		}
		let shortName = id.startsWith(STYLE_ID_PREFIX) || id.startsWith(STYLE_REPOSITORY)
			? id.replace(STYLE_ID_PREFIX, '').replace(STYLE_REPOSITORY, '')
			: id;
		let style = Zotero.Styles.get(id) || Zotero.Styles.get(STYLE_ID_PREFIX + shortName);
		if (style) {
			return style;
		}
		if (!/^[a-z0-9-]+$/.test(shortName)) {
			throw new Zotero.MCP.ToolError(
				`No installed style ${id}. Styles can only be installed from the Zotero Style `
					+ `Repository, by its short name (e.g. "apa") or URL (${STYLE_REPOSITORY}apa).`
			);
		}
		// Fetched before asking, so a style that doesn't exist doesn't cost the user a prompt
		let url = STYLE_REPOSITORY + shortName;
		let xml;
		try {
			xml = (await Zotero.HTTP.request('GET', url, {
				responseType: 'text',
				timeout: Math.max(1, call.deadline - Date.now()),
				// Not retried after an error, which can take minutes
				errorDelayMax: 0,
			})).response;
		}
		catch (e) {
			if (e instanceof Zotero.HTTP.TimeoutException) {
				throw new Zotero.MCP.ToolError("The Zotero Style Repository didn't respond in time. Try again later.");
			}
			if (e instanceof Zotero.HTTP.UnexpectedStatusException && e.status == 404) {
				throw new Zotero.MCP.ToolError(
					`No style "${shortName}" in the Zotero Style Repository. Find style names at `
						+ STYLE_REPOSITORY
				);
			}
			throw e;
		}
		await Zotero.MCP.Permissions.require(call.clientID, Zotero.MCP.Permissions.INSTALL_STYLES, null, call);
		// Fetches the parent of a dependent style
		let installed = await untilDeadline(Zotero.Styles.install({ string: xml }, url, true), call.deadline);
		if (installed === TIMED_OUT) {
			throw new Zotero.MCP.ToolError('Zotero is still installing the style. Try again shortly.');
		}
		return Zotero.Styles.get(installed.styleID);
	}
	
	//
	// Shared: finding objects by key
	//
	
	function getLibraryID(libraryID = Zotero.Libraries.userLibraryID) {
		if (!Zotero.Libraries.exists(libraryID)) {
			throw new Zotero.MCP.ToolError(`No library ${libraryID}. zotero_status lists the libraries.`);
		}
		return libraryID;
	}
	
	async function getItem(libraryID, key) {
		let item = await Zotero.Items.getByLibraryAndKeyAsync(libraryID, key);
		if (!item || item.isInTrash()) {
			throw new Zotero.MCP.ToolError(`No item ${key} in library ${libraryID}`);
		}
		return item;
	}
	
	/**
	 * The items of keys, and the keys with no item, or with one in the trash unless
	 * includeTrashed, for tools that read several and return the others as missing
	 */
	async function getItemsByKey(libraryID, keys, { includeTrashed = false } = {}) {
		let items = [];
		let missing = [];
		for (let key of new Set(keys)) {
			let item = await Zotero.Items.getByLibraryAndKeyAsync(libraryID, key);
			if (!item || item.isInTrash() && !includeTrashed) {
				missing.push(key);
			}
			else {
				items.push(item);
			}
		}
		return { items, missing };
	}
	
	function getCollection(libraryID, key) {
		let collection = Zotero.Collections.getByLibraryAndKey(libraryID, key);
		if (!collection || collection.deleted) {
			throw new Zotero.MCP.ToolError(`No collection ${key} in library ${libraryID}`);
		}
		return collection;
	}
	
	function getSavedSearch(libraryID, key) {
		let search = Zotero.Searches.getByLibraryAndKey(libraryID, key);
		if (!search || search.deleted) {
			throw new Zotero.MCP.ToolError(`No saved search ${key} in library ${libraryID}`);
		}
		return search;
	}
	
	/**
	 * A search for the conditions zotero_search and zotero_add_saved_search take, built as
	 * Zotero.SearchQuery builds a query typed in the search box: it returns items, with a match on a child (e.g. an annotation's comment)
	 * mapped up to its item
	 *
	 * @return {Object} { search, resultLevel }, where resultLevel is the kind of item it returns
	 */
	function buildSearch(libraryID, conditions, defaultLevel = 'item') {
		let toNode = (node) => {
			if (node.conditions) {
				return { joinMode: node.joinMode, level: node.level, children: node.conditions.map(toNode) };
			}
			let { condition, operator, value = '', mode, level } = node;
			if (mode && condition != 'fulltextContent') {
				throw new Zotero.MCP.ToolError('mode is only for fulltextContent');
			}
			// Stored by ID, as fileTypeID
			let internalCondition = condition == 'fileType' ? 'fileTypeID' : condition;
			if (!Zotero.SearchConditions.hasOperator(internalCondition, operator)) {
				let operators = Object.keys(Zotero.SearchConditions.get(internalCondition).operators);
				throw new Zotero.MCP.ToolError(`${condition} takes the operators ${operators.join(', ')}`);
			}
			if (condition == 'fileType') {
				let id = Zotero.FileTypes.getID(value);
				if (!id) {
					throw new Zotero.MCP.ToolError(
						`fileType takes ${Zotero.FileTypes.getTypes().map(type => type.name).join(', ')}`
					);
				}
				value = String(id);
			}
			if (condition == 'attachmentStorageType'
					&& !['storedFile', 'linkedFile', 'webLink'].includes(value)) {
				throw new Zotero.MCP.ToolError('attachmentStorageType takes storedFile, linkedFile, webLink');
			}
			if (condition == 'itemType' && !Zotero.ItemTypes.getID(value)) {
				throw new Zotero.MCP.ToolError(
					`Unknown itemType "${value}". See zotero_get_item_types, or use note, attachment or annotation.`
				);
			}
			condition = internalCondition;
			// Annotation types are stored by number
			if (condition == 'annotationType') {
				value = String(Zotero.Annotations['ANNOTATION_TYPE_' + value.toUpperCase()] ?? value);
			}
			return { condition, mode, operator, value, level };
		};
		// A child type names the rows to return rather than filtering items, as in
		// Zotero.SearchQuery.getSearch()
		let { tree, resultLevel } = Zotero.Search.extractResultLevel(
			{ joinMode: 'all', children: conditions.map(toNode) },
			defaultLevel
		);
		let search = new Zotero.Search({ libraryID });
		search.addConditionTree({ ...tree, level: resultLevel });
		return { search, resultLevel };
	}
	
	//
	// Shared: describing objects in results
	//
	
	/**
	 * The value, or undefined if it's an empty array, object or string, which results leave out
	 */
	function nonEmpty(value) {
		if (!value || (typeof value == 'object' && !Object.keys(value).length)) {
			return undefined;
		}
		return value;
	}
	
	/**
	 * An item as a search result
	 */
	async function describeItem(item) {
		let summary = {
			key: item.key,
			itemType: item.itemType,
			parentItem: item.parentKey || undefined,
			link: getSelectLink(item),
		};
		if (item.isAnnotation()) {
			summary.title = Zotero.Utilities.ellipsize(item.annotationText || item.annotationComment || '', 200);
			return summary;
		}
		summary.title = item.getDisplayTitle();
		if (item.isRegularItem()) {
			summary.creatorSummary = item.getField('firstCreator', true) || undefined;
			summary.date = item.getField('date', false, true) || undefined;
			let attachment = await item.getBestAttachment();
			if (attachment) {
				summary.bestAttachment = {
					key: attachment.key,
					contentType: attachment.attachmentContentType || undefined,
				};
			}
			let attachments = Zotero.Items.get(item.getAttachments());
			summary.attachmentCount = attachments.length || undefined;
			summary.noteCount = item.numNotes() || undefined;
			summary.annotationCount = attachments
				.filter(each => each.isFileAttachment())
				.reduce((count, each) => count + each.numAnnotations(), 0) || undefined;
		}
		return summary;
	}
	
	async function describeAttachment(attachment) {
		let description = {
			key: attachment.key,
			title: attachment.getField('title'),
			contentType: attachment.attachmentContentType || undefined,
			linkMode: Zotero.Attachments.linkModeToName(attachment.attachmentLinkMode),
		};
		if (attachment.isFileAttachment()) {
			// For the AI app to open the file itself, e.g. to see a figure
			description.path = await attachment.fileExists() ? attachment.getFilePath() : undefined;
			description.annotationCount = attachment.getAnnotations().length || undefined;
		}
		// zotero://open opens only files
		description.link = attachment.isFileAttachment()
			? getOpenLink(attachment)
			: getSelectLink(attachment);
		return description;
	}
	
	async function describeAnnotation(annotation) {
		let attachment = annotation.parentItem;
		let pageIndex = attachment.isPDFAttachment()
			? JSON.parse(annotation.annotationPosition).pageIndex
			: undefined;
		// Only an image already rendered, as rendering means opening the PDF
		let imagePath = IMAGE_ANNOTATION_TYPES.includes(annotation.annotationType)
				&& await Zotero.Annotations.hasCacheImage(annotation)
			? Zotero.Annotations.getCacheImagePath(annotation)
			: undefined;
		return {
			key: annotation.key,
			parentItem: attachment.key,
			annotationType: annotation.annotationType,
			annotationText: annotation.annotationText || undefined,
			annotationComment: annotation.annotationComment || undefined,
			annotationColor: annotation.annotationColor || undefined,
			page: Number.isInteger(pageIndex) ? pageIndex + 1 : undefined,
			tags: nonEmpty(annotation.getTags()),
			link: getOpenLink(attachment, { annotation: annotation.key }),
			imagePath,
		};
	}
	
	/**
	 * For an attachment, its parent's title
	 */
	function getTitle(attachment) {
		return attachment.parentItem?.getDisplayTitle() || attachment.getField('title');
	}
	
	/**
	 * A link that selects an item, collection or saved search in Zotero, for the AI app to show
	 * the user
	 */
	function getSelectLink(object) {
		// TODO: Expose a public objectTypePlural getter on DataObject or a Zotero.URI.getSelectURI()
		// helper instead of accessing _objectTypePlural directly.
		return `zotero://select/${Zotero.API.getLibraryPrefix(object.libraryID)}/`
			+ `${object._objectTypePlural}/${object.key}`;
	}
	
	/**
	 * A link that opens an attachment in Zotero, at a PDF page (1-based), an annotation, or a
	 * reader position in an EPUB (a CFI) or a snapshot (a CSS selector)
	 */
	function getOpenLink(attachment, { page, annotation, position } = {}) {
		let link = `zotero://open/${Zotero.API.getLibraryPrefix(attachment.libraryID)}/items/${attachment.key}`;
		if (annotation) {
			return `${link}?annotation=${annotation}`;
		}
		if (page) {
			return `${link}?page=${page}`;
		}
		if (position?.type == 'FragmentSelector') {
			return `${link}?cfi=${encodeURIComponent(position.value)}`;
		}
		if (position?.type == 'CssSelector') {
			return `${link}?sel=${encodeURIComponent(position.value)}`;
		}
		return link;
	}
	
	//
	// Shared: deadlines
	//
	
	/**
	 * The promise's value, or TIMED_OUT if the deadline comes first. The work goes on, and an
	 * error after the deadline is logged.
	 *
	 * @param {Number} deadline - Date.now() time to stop waiting at
	 */
	async function untilDeadline(promise, deadline) {
		let timedOut = false;
		promise.catch((e) => {
			if (timedOut) {
				Zotero.logError(e);
			}
		});
		let result = await Promise.race([
			promise,
			Zotero.Promise.delay(Math.max(0, deadline - Date.now())).then(() => TIMED_OUT),
		]);
		timedOut = result === TIMED_OUT;
		return result;
	}
	
	//
	// Shared: changing the library
	//
	
	/**
	 * Run an app's changes in one transaction, which the user undoes in one step (Edit → Undo
	 * Changes by <app>). Undo moves new items and collections to the trash.
	 *
	 * @param {Zotero.DataObject[]} [objects] - Objects fn changes, reloaded from the database if
	 *     the transaction fails, as the rollback leaves their changes in memory
	 */
	async function edit(clientID, fn, objects = []) {
		try {
			return await Zotero.DB.executeTransaction(async () => {
				let result = await fn();
				// After fn(), as the last label staged wins over e.g. Zotero.Items.trash()'s own
				Zotero.UndoHistory.stageAction('undo-action-mcp-changes', {
					app: Zotero.MCP.Apps.getDisplayName(clientID)
				});
				return result;
			});
		}
		catch (e) {
			// The transaction was rolled back, but the objects still have the changes in memory
			for (let object of objects) {
				if (object.id) {
					await object.reload(null, true);
				}
			}
			throw e;
		}
	}
	
	//
	// Shared: files on this computer
	//
	
	/**
	 * @return {Promise<Object|null>} IOUtils.stat() of an absolute path, or null if there's
	 *     nothing there or it can't be read
	 * @throws {Zotero.MCP.ToolError} If the path isn't absolute
	 */
	async function statPath(path) {
		if (!PathUtils.isAbsolute(path)) {
			throw new Zotero.MCP.ToolError(`${path} isn't an absolute path. Give the full path.`);
		}
		try {
			return await IOUtils.stat(path);
		}
		catch {
			return null;
		}
	}
};
