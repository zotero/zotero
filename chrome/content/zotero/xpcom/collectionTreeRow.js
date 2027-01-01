/*
    ***** BEGIN LICENSE BLOCK *****
    
    Copyright © 2015 Center for History and New Media
                     George Mason University, Fairfax, Virginia, USA
                     http://zotero.org
    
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

"use strict";

Zotero.CollectionTreeRow = function (collectionTreeView, type, ref, level, isOpen) {
	this.view = collectionTreeView;
	this.type = type;
	this.ref = ref;
	this.level = level || 0;
	this.isOpen = isOpen || false;
	this.onUnload = null;
	this.searchText = "";
	this.searchMode = "search";
	this.tags = new Set();
	
	// Per-instance search cache. Within a single refresh cycle, multiple consumers need the
	// same search results — getItems() for the items pane and getTags() for the tag selector
	// both call getSearchResults(), and getSearchResults() calls getSearchObject(). This cache
	// ensures the underlying DB query only runs once per cycle. Call clearCache() to invalidate
	// (e.g., at the start of a refresh, or when filters change).
	//
	// On search failure (e.g., a saved search with invalid conditions), getSearchResults() throws
	// a Zotero.CollectionTreeRow.SearchError. This is caught in
	// CollectionViewItemTreeRowProvider.refresh() to show a load-error message without bricking
	// the UI, so the user can still edit/delete the broken search. See the catch block in
	// refresh() for details.
	this._cachedResults = null;
	this._cachedSearch = null;
	this._cachedTempTable = null;
}

/**
 * Error thrown by CollectionTreeRow.getSearchResults() when the underlying
 * Zotero.Search query fails (e.g., a saved search with invalid conditions).
 * Caught by CollectionViewItemTreeRowProvider.refresh() to show a load-error
 * message without bricking the UI.
 */
Zotero.CollectionTreeRow.SearchError = class SearchError extends Error {
	constructor(cause) {
		super('ZoteroSearchError');
		this.name = 'ZoteroSearchError';
		this.cause = cause;
	}
};

Zotero.CollectionTreeRow.IDCounter = 0;


Zotero.CollectionTreeRow.prototype.__defineGetter__('id', function () {
	switch (this.type) {
		case 'library':
		case 'group':
		case 'feed':
			return 'L' + this.ref.libraryID;
		
		case 'collection':
			return 'C' + this.ref.id;
		
		case 'search':
			return 'S' + this.ref.id;
		
		case 'duplicates':
			return 'D' + this.ref.libraryID;
		
		case 'unfiled':
			return 'U' + this.ref.libraryID;
		
		case 'recentlyRead':
			return 'Y' + this.ref.libraryID;
		
		case 'retracted':
			return 'R' + this.ref.libraryID;
		
		case 'publications':
			return 'P' + this.ref.libraryID;
			
		case 'trash':
			return 'T' + this.ref.libraryID;
		
		case 'feeds':
			return 'F1';
		
		case 'header':
			switch (this.ref.id) {
				case 'group-libraries-header':
					return "HG";
			}
			break;
	}
	
	if (!this._id) {
		this._id = 'I' + Zotero.CollectionTreeRow.IDCounter++;
	}
	return this._id;
});

Zotero.CollectionTreeRow.prototype.isLibrary = function (includeGlobal)
{
	if (includeGlobal) {
		var global = ['library', 'group', 'feed'];
		return global.indexOf(this.type) != -1;
	}
	return this.type == 'library';
}

Zotero.CollectionTreeRow.prototype.isCollection = function ()
{
	return this.type == 'collection';
}

Zotero.CollectionTreeRow.prototype.isSearch = function ()
{
	return this.type == 'search';
}

Zotero.CollectionTreeRow.prototype.isDuplicates = function () {
	return this.type == 'duplicates';
}

Zotero.CollectionTreeRow.prototype.isUnfiled = function () {
	return this.type == 'unfiled';
}

Zotero.CollectionTreeRow.prototype.isRecentlyRead = function () {
	return this.type == 'recentlyRead';
}

Zotero.CollectionTreeRow.prototype.isRetracted = function () {
	return this.type == 'retracted';
}

Zotero.CollectionTreeRow.prototype.isTrash = function ()
{
	return this.type == 'trash';
}

Zotero.CollectionTreeRow.prototype.isHeader = function () {
	return this.type == 'header';
}

Zotero.CollectionTreeRow.prototype.isPublications = function () {
	return this.type == 'publications';
}

Zotero.CollectionTreeRow.prototype.isGroup = function () {
	return this.type == 'group';
}

Zotero.CollectionTreeRow.prototype.isFeed = function () {
	return this.type == 'feed';
}

Zotero.CollectionTreeRow.prototype.isFeeds = function () {
	return this.type == 'feeds';
}

Zotero.CollectionTreeRow.prototype.isFeedsOrFeed = function () {
	return this.isFeeds() || this.isFeed();
}

Zotero.CollectionTreeRow.prototype.isSeparator = function () {
	return this.type == 'separator';
}

Zotero.CollectionTreeRow.prototype.isBucket = function ()
{
	return this.type == 'bucket';
}

Zotero.CollectionTreeRow.prototype.isShare = function ()
{
	return this.type == 'share';
}

Zotero.CollectionTreeRow.prototype.isContainer = function () {
	return this.isLibrary(true) || this.isCollection() || this.isPublications() || this.isBucket() || this.isFeeds();
}



// Special
Zotero.CollectionTreeRow.prototype.isWithinGroup = function () {
	return this.ref && !this.isHeader()
		&& Zotero.Libraries.get(this.ref.libraryID).libraryType == 'group';
}

Zotero.CollectionTreeRow.prototype.isWithinEditableGroup = function () {
	if (!this.isWithinGroup()) {
		return false;
	}
	var groupID = Zotero.Groups.getGroupIDFromLibraryID(this.ref.libraryID);
	return Zotero.Groups.get(groupID).editable;
}

Zotero.CollectionTreeRow.prototype.__defineGetter__('editable', function () {
	if (this.isTrash() || this.isShare() || this.isBucket()) {
		return false;
	}
	if (this.isGroup() || this.isFeedsOrFeed()) {
		return this.ref.editable;
	}
	if (!this.isWithinGroup() || this.isPublications()) {
		return true;
	}
	var libraryID = this.ref.libraryID;
	if (this.isCollection() || this.isSearch() || this.isDuplicates() || this.isUnfiled() || this.isRecentlyRead() || this.isRetracted()) {
		var type = Zotero.Libraries.get(libraryID).libraryType;
		if (type == 'group') {
			var groupID = Zotero.Groups.getGroupIDFromLibraryID(libraryID);
			var group = Zotero.Groups.get(groupID);
			return group.editable;
		}
		throw ("Unknown library type '" + type + "' in Zotero.CollectionTreeRow.editable");
	}
	return false;
});

Zotero.CollectionTreeRow.prototype.__defineGetter__('filesEditable', function () {
	if (this.isTrash() || this.isShare() || this.isFeed()) {
		return false;
	}
	if (!this.isWithinGroup() || this.isPublications()) {
		return true;
	}
	var libraryID = this.ref.libraryID;
	if (this.isGroup()) {
		return this.ref.editable && this.ref.filesEditable;
	}
	if (this.isCollection() || this.isSearch() || this.isDuplicates() || this.isUnfiled() || this.isRecentlyRead() || this.isRetracted()) {
		var type = Zotero.Libraries.get(libraryID).libraryType;
		if (type == 'group') {
			var groupID = Zotero.Groups.getGroupIDFromLibraryID(libraryID);
			var group = Zotero.Groups.get(groupID);
			return group.editable && group.filesEditable;
		}
		throw ("Unknown library type '" + type + "' in Zotero.CollectionTreeRow.filesEditable");
	}
	return false;
});


Zotero.CollectionTreeRow.visibilityGroups = {'feed': 'feed', 'feeds': 'feeds', 'recentlyRead': 'recentlyRead'};


Zotero.CollectionTreeRow.prototype.__defineGetter__('visibilityGroup', function () {
	return Zotero.CollectionTreeRow.visibilityGroups[this.type] || 'default';
});


Zotero.CollectionTreeRow.prototype.getName = function ()
{
	switch (this.type) {
		case 'library':
			return Zotero.getString('pane.collections.library');
		
		case 'publications':
			return Zotero.getString('pane.collections.publications');
		
		case 'feeds':
			return Zotero.getString('pane.collections.feedLibraries');
		
		case 'trash':
			return Zotero.getString('pane.collections.trash');
		
		case 'header':
			return this.ref.label;
		
		case 'separator':
			return "";
		
		default:
			return this.ref.name;
	}
}

Zotero.CollectionTreeRow.prototype.getChildren = function () {
	if (this.isLibrary(true)) {
		return Zotero.Collections.getByLibrary(this.ref.libraryID);
	}
	else if (this.isCollection()) {
		return Zotero.Collections.getByParent(this.ref.id);
	}
	else if (this.isFeeds()) {
		return Zotero.Feeds.getAll().sort((a, b) => Zotero.localeCompare(a.name, b.name));
	}
}

// Returns the list of deleted collections in the trash.
// Subcollections of deleted collections are filtered out.
Zotero.CollectionTreeRow.prototype.getTrashedCollections = async function () {
	if (!this.isTrash()) {
		return [];
	}
	let deleted = await Zotero.Collections.getDeleted(this.ref.libraryID);

	let deletedParents = new Set();
	for (let d of deleted) {
		deletedParents.add(d.key);
	}
	return deleted.filter(d => !d.parentKey || !deletedParents.has(d.parentKey));
};


/**
 * @param {Object} [options]
 * @param {Boolean} [options.unfiltered=false] - If true, ignore quicksearch, tag, and
 *     advanced search filters
 */
Zotero.CollectionTreeRow.prototype.getItems = async function (options = {}) {
	switch (this.type) {
		// Fake results if this is a shared library
		case 'share':
			return this.ref.getAll();
		
		case 'bucket':
			return this.ref.getItems();
	}
	
	var ids = await this.getSearchResults(false, { unfiltered: options.unfiltered });
	
	// Filter out items that exist in the items table (where search results come from) but that haven't
	// yet been registered. This helps prevent unloaded-data crashes when switching collections while
	// items are being added (e.g., during sync).
	var len = ids.length;
	ids = ids.filter(id => Zotero.Items.getLibraryAndKeyFromID(id));
	if (len > ids.length) {
		let diff = len - ids.length;
		Zotero.debug(`Not showing ${diff} unloaded item${diff != 1 ? 's' : ''}`);
	}
	
	if (!ids.length) {
		return []
	}
	
	return Zotero.Items.getAsync(ids);
};

/**
 * @param {Boolean} [asTempTable=false]
 * @param {Object} [options]
 * @param {Boolean} [options.unfiltered=false] - If true, ignore quicksearch, tag, and
 *     advanced search filters and bypass the cache
 */
Zotero.CollectionTreeRow.prototype.getSearchResults = async function (asTempTable, options = {}) {
	if (options.unfiltered) {
		let s = await this.getSearchObject({ unfiltered: true });
		let ids = await s.search();
		if (asTempTable) {
			return Zotero.Search.idsToTempTable(ids);
		}
		return ids;
	}
	
	if (!this._cachedResults) {
		let s = await this.getSearchObject();
		try {
			this._cachedResults = await s.search();
		}
		catch (e) {
			Zotero.logError(e);
			throw new Zotero.CollectionTreeRow.SearchError(e);
		}
	}
	
	if (asTempTable) {
		if (!this._cachedTempTable) {
			this._cachedTempTable = await Zotero.Search.idsToTempTable(this._cachedResults);
		}
		return this._cachedTempTable;
	}
	return this._cachedResults;
};

/*
 * Returns the search object for the currently display
 *
 * This accounts for the collection, saved search, quicksearch, tags, etc.
 *
 * @param {Object} [options]
 * @param {Boolean} [options.unfiltered=false] - If true, ignore quicksearch, tag, and
 *     advanced search filters and bypass the cache
 */
Zotero.CollectionTreeRow.prototype.getSearchObject = async function (options = {}) {
	if (!options.unfiltered && this._cachedSearch) {
		return this._cachedSearch;
	}
	
	var s;
	var includeScopeChildren = false;
	
	// Create/load the inner search
	if (this.isRecentlyRead()) {
		let ids = await Zotero.Items.getLastRead(this.ref.libraryID);
		let tmpTable = await Zotero.Search.idsToTempTable(ids, { idColumn: 'id' });
		s = new Zotero.Search();
		s.libraryID = this.ref.libraryID;
		s.addCondition('tempTable', 'is', tmpTable);
		this.onUnload = async function () {
			await Zotero.DB.queryAsync(`DROP TABLE IF EXISTS ${tmpTable}`, false, { noCache: true });
		};
	}
	else if (this.ref instanceof Zotero.Search) {
		s = this.ref;
	}
	else if (this.isDuplicates()) {
		s = await this.ref.getSearchObject();
		if (!options.unfiltered) {
			let tmpTable;
			for (let id in s.conditions) {
				let c = s.conditions[id];
				if (c.condition == 'tempTable') {
					tmpTable = c.value;
					break;
				}
			}
			// Called by ItemTreeView::unregister()
			this.onUnload = async function () {
				await Zotero.DB.queryAsync(`DROP TABLE IF EXISTS ${tmpTable}`, false, { noCache: true });
			};
		}
	}
	else {
		s = new Zotero.Search();
		if (!this.isFeeds()) {
			s.libraryID = this.ref.libraryID;
		}
		// Library root
		if (this.isLibrary(true)) {
			s.addCondition('noChildren', 'true');
			// Allow tag selector to match child items in "Title, Creator, Year" mode
			includeScopeChildren = true;
		}
		else if (this.isCollection()) {
			s.addCondition('noChildren', 'true');
			s.addCondition('collectionID', 'is', this.ref.id);
			if (Zotero.Prefs.get('recursiveCollections')) {
				s.addCondition('recursive', 'true');
			}
			// Allow tag selector to match child items in "Title, Creator, Year" mode
			includeScopeChildren = true;
		}
		else if (this.isPublications()) {
			s.addCondition('publications', 'true');
		}
		else if (this.isTrash()) {
			s.addCondition('deleted', 'true');
		}
		else if (this.isFeeds()) {
			s.addCondition('feed', 'true');
		}
		else {
			throw new Error('Invalid search mode ' + this.type);
		}
	}
	
	// Create the outer (filter) search
	var s2 = new Zotero.Search();
	if (this.isFeeds()) {
		s2.addCondition('feed', true);
	}
	else {
		s2.libraryID = this.ref.libraryID;
	}
	
	if (this.isTrash()) {
		s2.addCondition('deleted', 'true');
	}
	s2.setScope(s, includeScopeChildren);
	
	if (!options.unfiltered) {
		// Add Quick Search unless advanced search is enabled
		if (this.searchText && !this.advancedSearch) {
			let mode = this.searchMode || Zotero.Prefs.get('search.quicksearch-mode');
			// The best-match mode isn't a SQL condition -- the base search returns
			// the full scope and the items view's row provider ranks it
			// semantically.
			if (mode !== 'bestMatch') {
				s2.addCondition('quicksearch-' + mode, 'contains', this.searchText);
			}
		}
	
		if (this.tags) {
			for (let tag of this.tags) {
				s2.addCondition('tag', 'is', tag);
			}
		}
	}
	
	let s3;
	if (!options.unfiltered && this.advancedSearch) {
		if (this.advancedSearch.libraryID === null) {
			// A library-less search (Feeds pseudo-library) can't be clone()d
			s3 = new Zotero.Search();
			s3.fromJSON(this.advancedSearch.toJSON());
		}
		else {
			s3 = this.advancedSearch.clone();
		}
		// In the trash, the scope (s2) returns only deleted items, so the
		// advanced search itself has to include deleted items in order to match
		// them. Outside the trash, deleted items are excluded by default, the
		// same as for a quick search. Special condition -- unaffected by joinMode.
		if (this.isTrash()) {
			s3.addCondition('includeDeleted', 'true');
		}
		s3.setScope(s2, includeScopeChildren);
	}
	else {
		s3 = s2;
	}
	
	if (!options.unfiltered) {
		this._cachedSearch = s3;
	}
	return s3;
};

Zotero.CollectionTreeRow.prototype.getChildTags = function () {
	Zotero.warn("Zotero.CollectionTreeRow::getChildTags() is deprecated -- use getTags() instead");
	return this.getTags();
};

/**
 * Returns all the tags used by items in the current view
 *
 * @param {Number[]} [types]
 * @param {Number[]} [tagIDs]
 * @return {Promise<Object[]>}
 */
Zotero.CollectionTreeRow.prototype.getTags = async function (types, tagIDs) {
	switch (this.type) {
		// TODO: implement?
		case 'share':
			return [];

		case 'bucket':
			return [];

		case 'feeds':
			return [];
	}
	var results = await this.getSearchResults(true);
	return Zotero.Tags.getAllWithin({ tmpTable: results, types, tagIDs });
};


/**
 * Returns all the tags used by items across rows' views
 *
 * A single row queries its own cached temp table. Multiple rows' search results
 * are combined into one temporary table and queried once, rather than creating
 * a temp table and running a separate query per row.
 *
 * @param {Zotero.CollectionTreeRow[]} rows
 * @param {Number[]} [types]
 * @param {Number[]} [tagIDs]
 * @return {Promise<Object[]>}
 */
Zotero.CollectionTreeRow.getTagsAcrossRows = async function (rows, types, tagIDs) {
	// share/bucket/feeds rows never contribute tags (see getTags())
	var tagRows = rows.filter(row => !['share', 'bucket', 'feeds'].includes(row.type));
	if (!tagRows.length) {
		return [];
	}
	if (tagRows.length == 1) {
		return tagRows[0].getTags(types, tagIDs);
	}
	// Combine the rows' search results into a single set of item IDs
	var itemIDs = new Set();
	for (let ids of await Promise.all(tagRows.map(row => row.getSearchResults(false)))) {
		for (let id of ids) {
			itemIDs.add(id);
		}
	}
	return Zotero.CollectionTreeRow.getTagsWithin([...itemIDs], types, tagIDs);
};


/**
 * Returns the items in the given rows' views as one list. Where a best-match
 * query ranks them, the rows' results are scored together, each with the
 * attachments, notes and annotations beneath it and never with what's above
 * it, and only those within the margin of the best are kept, along with what
 * matched beneath them.
 *
 * @param {Object[]} rows - Collection tree rows, or stand-ins with part of their API
 * @param {Object} [options]
 * @param {Zotero.BestMatch.Session} [options.session] - The session an earlier
 *     call returned, which is kept while the query stays the same
 * @param {Function} [options.shouldCancel] - Return true to abandon the scoring
 * @return {Promise<Object>} - { items, session }, the session being the one
 *     that ranked the items, or null when they aren't ranked
 * @throws {Zotero.BestMatch.ScoringCancelledError}
 */
Zotero.CollectionTreeRow.getItemsAcrossRows = async function (rows, { session = null, shouldCancel } = {}) {
	let items = new Set();
	for (let rowItems of await Promise.all(rows.map(row => row.getItems()))) {
		for (let item of rowItems) {
			items.add(item);
		}
	}
	items = [...items];
	// A saved search's own conditions aren't necessarily loaded, since its
	// search runs on a clone
	await Promise.all(rows
		.filter(row => row.isSearch?.() && row.ref instanceof Zotero.Search)
		.map(row => row.ref.loadDataType('conditions')));
	let ranking = Zotero.CollectionTreeRow.findBestMatchQuery(rows);
	if (!ranking) {
		session?.dispose();
		return { items, session: null };
	}
	// The earlier session stays as it is until this pass is through, so that
	// an abandoned one leaves it usable
	let earlier = session;
	if (!session || session.queryText !== ranking.query || session.engine !== ranking.engine) {
		session = Zotero.BestMatch.createSession(ranking.query, { engine: ranking.engine });
	}
	let results = items.filter(item => item instanceof Zotero.Item);
	let resultIDs = new Set(results.map(item => item.id));
	let includeTrashed = !!rows[0]?.isTrash?.();
	let beneath = [...new Set(results.flatMap(item => item.getDescendants(includeTrashed)))]
		.filter(item => !resultIDs.has(item.id));
	try {
		await session.score([...resultIDs, ...beneath.map(item => item.id)], { shouldCancel });
		// A cancellation that lands after the last passage is derived lets
		// score() resolve
		if (shouldCancel?.()) {
			throw new Zotero.BestMatch.ScoringCancelledError();
		}
	}
	catch (e) {
		if (session !== earlier) {
			session.dispose();
		}
		if (e instanceof Zotero.BestMatch.ScoringCancelledError) {
			throw e;
		}
		Zotero.logError(e);
		earlier?.dispose();
		// A search's results are shown unranked; a quick search's scope shows
		// nothing rather than everything
		return { items: ranking.source == 'quick' ? [] : items, session: null };
	}
	if (session !== earlier) {
		earlier?.dispose();
	}
	// The ranks cover every item with a match anywhere beneath it
	return {
		items: [...results, ...beneath].filter(item => session.ranks.has(item.treeViewID)),
		session
	};
};


/**
 * Returns all the tags used by the given items
 *
 * @param {Number[]} itemIDs
 * @param {Number[]} [types]
 * @param {Number[]} [tagIDs]
 * @return {Promise<Object[]>}
 */
Zotero.CollectionTreeRow.getTagsWithin = async function (itemIDs, types, tagIDs) {
	var tmpTable = await Zotero.Search.idsToTempTable(itemIDs);
	try {
		return await Zotero.Tags.getAllWithin({ tmpTable, types, tagIDs });
	}
	finally {
		await Zotero.DB.queryAsync(`DROP TABLE IF EXISTS ${tmpTable}`, false, { noCache: true });
	}
};


/**
 * Clear the per-instance search cache. Call this at the start of a refresh cycle
 * or when search/tag filters change, so the next getSearchResults()/getSearchObject()
 * call runs a fresh DB query.
 */
Zotero.CollectionTreeRow.prototype.clearCache = function () {
	this._cachedSearch = null;
	if (this._cachedTempTable) {
		let tableName = this._cachedTempTable;
		let id = Zotero.DB.addCallback('commit', async function () {
			await Zotero.DB.queryAsync(
				"DROP TABLE IF EXISTS " + tableName, false, { noCache: true }
			);
			Zotero.DB.removeCallback('commit', id);
		});
	}
	this._cachedTempTable = null;
	this._cachedResults = null;
};

Zotero.CollectionTreeRow.prototype.setSearch = function (searchText, mode = null) {
	// An empty search matches everything in every mode, so callers can pass any mode
	// when clearing an already-empty search without triggering a change
	if (!searchText && !this.searchText) {
		return false;
	}
	if (this.searchText === searchText && this.searchMode === mode) {
		return false;
	}
	this.clearCache();
	this.searchText = searchText;
	this.searchMode = mode;
	return true;
};

Zotero.CollectionTreeRow.prototype.setAdvancedSearch = function (advancedSearch) {
	// Clearing an already-clear filter is a no-op. A passed search is always
	// applied, even if it's the same object, since its conditions may have been
	// edited in place.
	if (!advancedSearch && !this.advancedSearch) {
		return false;
	}
	this.clearCache();
	if (!advancedSearch) {
		this.advancedSearch = undefined;
	}
	else if (this.ref.libraryID === undefined) {
		// Feeds pseudo-library -- leave the library unset so that the search
		// spans all feed libraries
		this.advancedSearch = new Zotero.Search();
		this.advancedSearch.fromJSON(advancedSearch.toJSON());
	}
	else {
		this.advancedSearch = advancedSearch.clone(this.ref.libraryID);
	}
	return true;
};

Zotero.CollectionTreeRow.prototype.setTags = function (tags) {
	let oldTags = this.tags instanceof Set ? this.tags : new Set(this.tags || []);
	let newTags = tags instanceof Set ? new Set(tags) : new Set(tags || []);
	if (oldTags.size === newTags.size) {
		let hasChanges = false;
		for (let tag of newTags) {
			if (!oldTags.has(tag)) {
				hasChanges = true;
				break;
			}
		}
		if (!hasChanges) {
			return false;
		}
	}
	this.clearCache();
	this.tags = newTags;
	return true;
}

/*
 * Returns TRUE if saved search, quicksearch or tag filter
 */
Zotero.CollectionTreeRow.prototype.isSearchMode = function () {
	switch (this.type) {
		case 'search':
		case 'publications':
		case 'trash':
		case 'unfiled':
		case 'recentlyRead':
			return true;
	}
	
	// Search filters
	if (this.advancedSearch || this.searchText != '') {
		return true;
	}
	
	// Tag filter
	if (this.tags && this.tags.size) {
		return true;
	}
}

/**
 * What this row's results are ranked by, or false when they aren't ranked: a
 * saved search's own bestMatch condition ahead of any other, then the Advanced
 * Search's, then a quick search in best-match mode, which ranks with both
 * engines. The results are a scored set that the items list orders by the
 * Relevance column.
 *
 * @return {Object|false} - { query, engine, source }, the source being
 *     'saved', 'advanced' or 'quick'
 */
Zotero.CollectionTreeRow.prototype.getBestMatchQuery = function () {
	let saved = this.isSearch() && this.ref.getBestMatchQuery?.();
	if (saved) {
		return { ...saved, source: 'saved' };
	}
	if (this.advancedSearch) {
		let advanced = this.advancedSearch.getBestMatchQuery();
		return advanced ? { ...advanced, source: 'advanced' } : false;
	}
	let mode = this.searchMode || Zotero.Prefs.get('search.quicksearch-mode');
	if (mode === 'bestMatch' && this.searchText && Zotero.BestMatch.isSearchableQuery(this.searchText)) {
		return { query: this.searchText, engine: 'hybrid', source: 'quick' };
	}
	return false;
};

/**
 * What the items list of the given rows is ranked by, or false: a saved
 * search's query ahead of any other, then the first row's that has one
 *
 * @param {Object[]} rows - Collection tree rows, or stand-ins with part of their API
 * @return {Object|false} - As getBestMatchQuery() gives it
 */
Zotero.CollectionTreeRow.findBestMatchQuery = function (rows) {
	let queries = rows.map(row => row.getBestMatchQuery?.()).filter(Boolean);
	return queries.find(query => query.source == 'saved') || queries[0] || false;
};

Zotero.CollectionTreeRow.prototype.isSortable = function () {
	return !this.isFeedsOrFeed() && !this.isRecentlyRead();
}
