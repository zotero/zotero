const { getCSSIcon, getCSSItemTypeIcon } = require('components/icons');
const { renderCell: baseRenderCell } = require('components/virtualized-table');
const { XPCOMUtils } = ChromeUtils.importESModule("resource://gre/modules/XPCOMUtils.sys.mjs");

const lazy = {};
XPCOMUtils.defineLazyPreferenceGetter(
	lazy,
	"BIDI_BROWSER_UI",
	"bidi.browser.ui",
	false
);

const ATTACHMENT_STATE_LOAD_DELAY = 150;

// Headings named above a search match. The path from the document's root can
// be several levels deep, and the deepest are the ones that place the passage.
const LOCATION_HEADINGS = 2;

/**
 * Base row in an ItemTree.
 *
 * Provides safe defaults for all row types. Subclass for specific reference
 * types (ZoteroItemTreeRow, CollectionItemTreeRow, SearchItemTreeRow, etc.).
 */
class ItemTreeRow {
	constructor(ref, level, isOpen, id) {
		this.ref = ref;
		this.level = level;
		this.isOpen = isOpen;
		this.id = id ?? ref.treeViewID;
		if (this.id == null) {
			throw new Error('ItemTreeRow: ref.treeViewID is required (or pass id explicitly)');
		}
	}

	get type() {
		return 'item';
	}

	/**
	 * Whether the row represents an object in the view, as opposed to a
	 * library header or spacer. Callers that operate on the view's contents
	 * (counting rows, collecting items, walking top-level rows) should skip
	 * rows where this is false.
	 */
	get isObjectRow() {
		return true;
	}

	get isDraggable() {
		return false;
	}

	/**
	 * Whether child rows should be sorted by the tree's active comparator
	 * when this container is opened. Default false preserves the order
	 * returned by getChildItems().
	 */
	get sortChildren() {
		return false;
	}

	isContainer() {
		return false;
	}

	isContainerOpen() {
		return this.isOpen;
	}

	isContainerEmpty() {
		return true;
	}

	getChildItems() {
		return [];
	}

	getBestAttachmentStateCached() {
		return null;
	}

	getBestAttachmentState() {
		return null;
	}

	numNotes() {
		return 0;
	}

	getField(field) {
		if (Zotero.ItemTreeManager.isCustomColumn(field)) {
			return Zotero.ItemTreeManager.getCustomCellData(this.ref, field);
		}
		return '';
	}

	getTypeLabel() {
		return '';
	}

	getDisplayTitle() {
		return '';
	}

	getIcon() {
		return getCSSItemTypeIcon('document');
	}

	/**
	 * The 0-1 fraction the Relevance column's bar shows for this row on its
	 * own, for rows carrying their own relevance rather than taking it from
	 * the view's best-match scores, or null for rows that don't
	 *
	 * @return {Number|Object|null} - One fraction, or each engine's as
	 *     { lexical, semantic }
	 */
	getRelevanceFraction() {
		return null;
	}

	renderRow(div, index, columns, rowData, renderCtx) {
		for (let column of columns) {
			if (column.hidden) continue;
			div.appendChild(renderCtx.renderCell(index, rowData[column.dataKey], column, column === renderCtx.firstColumn));
		}
	}

	renderCell(index, data, column, isFirstColumn) {
		let cell;
		if (column.primary) {
			cell = this.renderPrimaryCell(index, data, column);
		}
		else {
			cell = baseRenderCell(index, data, column, isFirstColumn);
			if (column.dataKey === 'numNotes' && data) {
				cell.dataset.l10nId = 'items-table-cell-notes';
				cell.dataset.l10nArgs = JSON.stringify({ count: data });
			}
			else if (column.dataKey === 'itemType') {
				cell.setAttribute('aria-hidden', true);
			}
		}
		if (column.noPadding) {
			cell.classList.add('no-padding');
		}
		return cell;
	}

	renderPrimaryCell(index, data, column) {
		let span = document.createElement('span');
		span.className = `cell ${column.className}`;
		span.classList.add('primary');

		let textSpan = document.createElement('span');
		textSpan.className = 'cell-text';
		Zotero.Utilities.Internal.renderItemTitle(data, textSpan);
		span.append(textSpan);

		return span;
	}
}

/**
 * Row wrapping a Zotero.Item (regular items, notes, and non-file attachments).
 *
 * Provides field access, container logic for child notes/attachments,
 * and full primary-cell rendering (tags, retraction marks, BIDI handling).
 */
class ZoteroItemTreeRow extends ItemTreeRow {
	get isDraggable() {
		return true;
	}

	getField(field, unformatted) {
		if (this.ref.hasOwnProperty(field) && this.ref[field] != null) {
			return this.ref[field];
		}
		else if (!Zotero.ItemTreeManager.isCustomColumn(field)) {
			return this.ref.getField(field, unformatted, true);
		}
		return Zotero.ItemTreeManager.getCustomCellData(this.ref, field);
	}

	numNotes() {
		if (this.ref.isNote()) {
			return 0;
		}
		if (this.ref.isAttachment()) {
			return this.ref.note !== '' ? 1 : 0;
		}
		return this.ref.numNotes(false, true) || 0;
	}

	isContainer() {
		return this.ref.isRegularItem();
	}

	isContainerEmpty({ includeTrashed } = {}) {
		if (!this.ref.isRegularItem()) {
			return true;
		}
		return this.ref.numNotes(includeTrashed) === 0
			&& this.ref.numAttachments(includeTrashed) == 0;
	}

	getChildItems({ includeTrashed, filterChildItems } = {}) {
		if (!this.ref.isRegularItem()) {
			return [];
		}

		let attachments = this.ref.getAttachments(includeTrashed);
		let notes = this.ref.getNotes(includeTrashed);
		let childIDs;
		if (attachments.length && notes.length) {
			childIDs = notes.concat(attachments);
		}
		else if (attachments.length) {
			childIDs = attachments;
		}
		else if (notes.length) {
			childIDs = notes;
		}
		else {
			return [];
		}

		let items = Zotero.Items.get(childIDs);
		// TODO: This is a bad pattern after item tree refactor and needs to be fixed (should not be used as an example)
		// Skip unwanted child items (e.g. in citation dialog)
		if (filterChildItems) {
			items = items.filter(filterChildItems);
		}
		return items;
	}

	_supportsBestAttachmentState() {
		return this.ref.isRegularItem() && this.ref.numAttachments();
	}

	getBestAttachmentStateCached() {
		if (!this._supportsBestAttachmentState()) {
			return null;
		}
		return this.ref.getBestAttachmentStateCached();
	}

	getBestAttachmentState() {
		if (!this._supportsBestAttachmentState()) {
			return null;
		}
		return this.ref.getBestAttachmentState();
	}

	getTypeLabel() {
		if (!this.ref.itemTypeID) {
			return '';
		}
		try {
			return Zotero.ItemTypes.getLocalizedString(this.ref.itemTypeID);
		}
		catch (e) {
			Zotero.debug(`Error getting localized item type for ${this.ref.itemTypeID}`, 1);
			Zotero.debug(e, 1);
			return '';
		}
	}

	getDisplayTitle() {
		return this.ref.getDisplayTitle();
	}
	
	getAddedBy() {
		return this.ref.createdByUserID
			? Zotero.Users.getName(this.ref.createdByUserID) : "";
	}
	
	getLastModifiedBy() {
		return this.ref.lastModifiedByUserID
			? Zotero.Users.getName(this.ref.lastModifiedByUserID) : this.getAddedBy();
	}
	
	getIcon() {
		return getCSSItemTypeIcon(this.ref.getItemTypeIconName());
	}

	renderCell(index, data, column, isFirstColumn, renderCtx) {
		if (column.dataKey === 'hasAttachment') {
			return this.renderHasAttachmentCell(index, data, column, renderCtx);
		}
		return super.renderCell(index, data, column, isFirstColumn, renderCtx);
	}

	renderPrimaryCell(index, data, column) {
		let span = document.createElement('span');
		span.className = `cell ${column.className}`;
		span.classList.add('primary');

		const item = this.ref;
		let retracted = '';
		let retractedAriaLabel = '';
		if (Zotero.Retractions.isRetracted(item)) {
			retracted = getCSSIcon('cross');
			retracted.classList.add('icon-16');
			retracted.classList.add('retracted');
			retractedAriaLabel = Zotero.getString('retraction.banner');
		}

		let tagAriaLabel = '';
		let tagSpans = [];
		let coloredTags = item.getItemsListTags();
		if (coloredTags.length) {
			let { emoji, colored } = coloredTags.reduce((acc, tag) => {
				acc[Zotero.Utilities.Internal.containsEmoji(tag.tag) ? 'emoji' : 'colored'].push(tag);
				return acc;
			}, { emoji: [], colored: [] });

			if (colored.length) {
				let coloredTagSpans = colored.map(x => this.getTagSwatch(x.tag, x.color));
				let coloredTagSpanWrapper = document.createElement('span');
				coloredTagSpanWrapper.className = 'colored-tag-swatches';
				coloredTagSpanWrapper.append(...coloredTagSpans);
				tagSpans.push(coloredTagSpanWrapper);
			}

			tagSpans.push(...emoji.map(x => this.getTagSwatch(x.tag)));

			tagAriaLabel = coloredTags.length == 1 ? Zotero.getString('search-conditions-tag') : Zotero.getString('itemFields.tags');
			tagAriaLabel += ' ' + coloredTags.map(x => x.tag).join(', ') + '.';
		}

		let itemTypeAriaLabel = this.getTypeLabel();
		if (itemTypeAriaLabel) {
			itemTypeAriaLabel += '.';
		}

		let textSpan = document.createElement('span');
		let textWithFullStop = Zotero.Utilities.Internal.renderItemTitle(data, textSpan);
		if (!textWithFullStop.match(/\.$/)) {
			textWithFullStop += '.';
		}
		let textSpanAriaLabel = [textWithFullStop, itemTypeAriaLabel, tagAriaLabel, retractedAriaLabel]
			.filter(Boolean)
			.join(' ');
		textSpan.className = 'cell-text';
		if (item.itemTypeID && lazy.BIDI_BROWSER_UI) {
			textSpan.dir = Zotero.ItemFields.getDirection(
				item.itemTypeID, column.dataKey, item.getField('language')
			);
		}
		textSpan.setAttribute('aria-label', textSpanAriaLabel);

		if (Zotero.Prefs.get('ui.tagsAfterTitle')) {
			span.append(retracted, textSpan, ...tagSpans);
		}
		else {
			span.append(retracted, ...tagSpans, textSpan);
		}

		return span;
	}

	getTagSwatch(tag, color) {
		let span = document.createElement('span');
		span.className = 'tag-swatch';
		let extractedEmojis = Zotero.Tags.extractEmojiForItemsList(tag);
		if (extractedEmojis) {
			span.textContent = extractedEmojis;
			span.className += ' emoji';
		}
		else {
			span.className += ' colored';
			span.dataset.color = color.toLowerCase();
			span.style.color = color;
		}
		return span;
	}

	renderHasAttachmentCell(index, data, column, renderCtx = {}) {
		let span = document.createElement('span');
		span.className = `cell ${column.className}`;

		if (renderCtx.includeTrashed) {
			return span;
		}

		const item = this.ref;
		if ((!this.isContainer() || !this.isContainerOpen())) {
			let progressValue = Zotero.Sync.Storage.getItemDownloadProgress(item);
			if (progressValue) {
				let progress = document.createElement('progress');
				progress.value = progressValue;
				progress.max = 100;
				progress.style.setProperty('--progress', `${progressValue}%`);
				progress.className = 'attachment-progress';
				span.append(progress);
				return span;
			}
		}

		const attachmentState = this.getBestAttachmentStateCached();
		if (!attachmentState) {
			return span;
		}
		const { type, exists } = attachmentState;
		let icon;
		let ariaLabel;
		if (type !== null && type != 'none') {
			if (type == 'pdf') {
				icon = getCSSItemTypeIcon('attachmentPDF', 'attachment-type');
				ariaLabel = Zotero.getString('pane.item.attachments.hasPDF');
			}
			else if (type == 'snapshot') {
				icon = getCSSItemTypeIcon('attachmentSnapshot', 'attachment-type');
				ariaLabel = Zotero.getString('pane.item.attachments.hasSnapshot');
			}
			else if (type == 'epub') {
				icon = getCSSItemTypeIcon('attachmentEPUB', 'attachment-type');
				ariaLabel = Zotero.getString('pane.item.attachments.hasEPUB');
			}
			else if (type == 'image') {
				icon = getCSSItemTypeIcon('attachmentImage', 'attachment-type');
				ariaLabel = Zotero.getString('pane.item.attachments.hasImage');
			}
			else if (type == 'video') {
				icon = getCSSItemTypeIcon('attachmentVideo', 'attachment-type');
				ariaLabel = Zotero.getString('pane.item.attachments.hasVideo');
			}
			else {
				icon = getCSSItemTypeIcon('attachmentFile', 'attachment-type');
				ariaLabel = Zotero.getString('pane.item.attachments.has');
			}

			if (!exists) {
				icon.classList.add('icon-missing-file');
			}
		}
		if (icon && ariaLabel) {
			icon.setAttribute('aria-label', ariaLabel + '.');
			span.setAttribute('title', ariaLabel);
		}
		if (icon) {
			span.append(icon);
		}

		let invalidateRow = renderCtx.invalidateRow;
		if (!invalidateRow) {
			return span;
		}

		setTimeout(() => {
			let statePromise = this.getBestAttachmentState();
			if (!statePromise?.then) {
				return;
			}
			statePromise
				.then(({ type: newType, exists: newExists } = {}) => {
					if (newType !== type || newExists !== exists) {
						invalidateRow(index);
					}
				})
				.catch((e) => Zotero.logError(e));
		}, ATTACHMENT_STATE_LOAD_DELAY);

		return span;
	}
}

/**
 * Row wrapping a file attachment (PDF, snapshot, EPUB, etc.).
 *
 * Acts as a container for annotation child rows and overrides title display
 * to show attachment filenames when configured.
 */
class FileItemTreeRow extends ZoteroItemTreeRow {
	isContainer() {
		return true;
	}

	isContainerEmpty({ getMatchPreviews } = {}) {
		// An attachment with search matches to show can be expanded even
		// with no annotations of its own
		if (getMatchPreviews?.(this.ref.id)?.state == 'filled') {
			return false;
		}
		return this.ref.numAnnotations() == 0;
	}

	getChildItems({ searchMode, searchItemIDs, getMatchPreviews } = {}) {
		let annotations = this.ref.getAnnotations();
		let matchRows = SearchMatch.forItem(this.ref, getMatchPreviews);
		// With "Hide Non-Matching Annotations" enabled, show only the annotations
		// that matched a search. When none of them did, they're shown anyway rather
		// than leaving an attachment that can't be expanded to browse them at all --
		// unless it has match rows, which are already something to expand to.
		if (searchMode && Zotero.Prefs.get("hideContextAnnotationRows")) {
			let matches = annotations.filter(annotation => searchItemIDs.has(annotation.id));
			if (matches.length || matchRows.length) {
				annotations = matches;
			}
		}
		// Fulltext match rows come after the annotations
		return [...annotations, ...matchRows];
	}

	_supportsBestAttachmentState() {
		return this.ref.isTopLevelItem();
	}

	getDisplayTitle() {
		if (!(this.ref.isSnapshotAttachment()
				&& /snapshot/i.test(this.ref.getField('title')))
				&& Zotero.Prefs.get('showAttachmentFilenames')) {
			try {
				return this.ref.attachmentFilename;
			}
			catch {
				// Path wasn't parseable - it could be truly invalid, or just
				// invalid for this platform (e.g., Windows path on macOS/Linux)
				return this.ref.attachmentPath;
			}
		}
		return this.ref.getDisplayTitle();
	}
}

/**
 * Row wrapping an annotation item.
 *
 * Never a container. Uses the annotation-specific icon and custom row content
 * layout used in the items tree.
 */
class AnnotationItemTreeRow extends ZoteroItemTreeRow {
	get type() {
		return 'annotation';
	}

	isContainer() {
		return false;
	}

	getIcon() {
		let itemType = this.ref.getItemTypeIconName();
		return getCSSItemTypeIcon(itemType, `annotation-${this.ref.annotationType}-${this.ref.annotationColor}`);
	}

	renderRow(div, index, columns, rowData, renderCtx) {
		div.classList.add('annotation-row');
		div.classList.remove('tight');

		let titleRowData = Object.assign({}, columns.find(column => column.dataKey == 'title'));
		titleRowData.className = 'title';

		let title;
		let parserUtils = Cc["@mozilla.org/parserutils;1"].getService(Ci.nsIParserUtils);
		let plainText = parserUtils.convertToPlainText(this.ref.annotationText || "", Ci.nsIDocumentEncoder.OutputRaw, 0);
		let plainComment = parserUtils.convertToPlainText(this.ref.annotationComment || "", Ci.nsIDocumentEncoder.OutputRaw, 0);
		if (["highlight", "underline"].includes(this.ref.annotationType)) {
			title = renderCtx.renderCell(index, plainText, titleRowData, true);
			let titleCell = title.querySelector('.cell-text');
			titleCell.classList.add('italics');
			titleCell.setAttribute('q-mark-open', Zotero.getString('punctuation.openingQMark'));
			title.setAttribute('q-mark-close', Zotero.getString('punctuation.closingQMark'));
			if (this.ref.annotationComment) {
				let comment = baseRenderCell(null, plainComment, { className: 'annotation-comment' });
				div.appendChild(comment);
			}
			let containsCJK = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u.test(this.ref.annotationText);
			div.classList.toggle('tight', !containsCJK);
		}
		else if (this.ref.annotationComment) {
			title = renderCtx.renderCell(index, plainComment, titleRowData, true);
		}
		else {
			let annotationTypeName = Zotero.getString(`reader-${this.ref.annotationType}-annotation`);
			title = renderCtx.renderCell(index, annotationTypeName, titleRowData, true);
		}
		div.prepend(title);

		let addToCitationColumn = columns.find(column => column.dataKey == 'addToCitation');
		if (addToCitationColumn) {
			let data = rowData?.[addToCitationColumn.dataKey];
			let cell = renderCtx.renderCell(index, data, addToCitationColumn, false);
			if (cell) {
				div.append(cell);
			}
		}

		// The relevance bar while a best-match search shows the Relevance column
		let relevanceColumn = columns.find(column => column.dataKey == 'relevance');
		if (relevanceColumn && !relevanceColumn.hidden) {
			let cell = renderCtx.renderCell(index, rowData?.relevance, relevanceColumn, false);
			if (cell) {
				div.append(cell);
			}
		}
	}
}

/**
 * The reference a search-match row wraps: one place a best-match search
 * matched inside an item.
 *
 * Item tree rows normally wrap data objects. A preview isn't a stored
 * object, so this stands in as the tree's reference to one.
 */
class SearchMatch {
	constructor(itemID, entry) {
		this.itemID = itemID;
		// A preview entry (see Zotero.BestMatch.Session#getPreviews())
		this.entry = entry;
		this.treeViewID = 'SM' + itemID + '-' + entry.key;
		this.id = this.treeViewID;
	}

	/**
	 * The refs to materialize under an item from its best-match preview:
	 * one per passage shown, then one for the passages left out. None
	 * without a filled preview.
	 *
	 * @param {Zotero.Item} item
	 * @param {Function} [getMatchPreviews] - itemID -> preview, with the
	 *     `entries` to show and `hidden`, how many more the item has
	 * @return {(SearchMatch|SearchMatchMore)[]}
	 */
	static forItem(item, getMatchPreviews) {
		let preview = getMatchPreviews?.(item.id);
		if (preview?.state != 'filled') {
			return [];
		}
		let refs = preview.entries.map(entry => new SearchMatch(item.id, entry));
		if (preview.hidden) {
			refs.push(new SearchMatchMore(item.id, preview.hidden));
		}
		return refs;
	}
}

/**
 * The ref of the row standing for an item's passages not shown yet
 */
class SearchMatchMore {
	constructor(itemID, count) {
		this.itemID = itemID;
		// How many passages aren't shown
		this.count = count;
		this.treeViewID = 'SMM' + itemID;
		this.id = this.treeViewID;
	}
}

/**
 * Row showing one place a best-match search matched inside its parent row's
 * item: a derived excerpt with its matches highlighted. The ref is a
 * SearchMatch carrying the preview entry it shows.
 */
class SearchMatchItemTreeRow extends ItemTreeRow {
	get type() {
		return 'search-match';
	}

	/**
	 * The line of the passage this row shows: its snippet, with ellipses
	 * where it cuts -- none before a line opening on a sentence -- and the
	 * query's matches located within it. The whole passage stays on the
	 * entry.
	 *
	 * @return {Object} - { text, ranges }
	 */
	getQuotedLine() {
		let { text, ranges, snippet } = this.ref.entry;
		let start = snippet ? snippet.start : 0;
		let end = snippet ? snippet.end : text.length;
		let prefix = start > 0 && !snippet?.startsSentence ? '…' : '';
		let quoted = prefix + text.slice(start, end) + (end < text.length ? '…' : '');
		let quotedRanges = [];
		for (let [rangeStart, rangeEnd] of ranges || []) {
			let from = Math.max(rangeStart, start);
			let to = Math.min(rangeEnd, end);
			if (from >= to) {
				continue;
			}
			quotedRanges.push([
				from - start + prefix.length,
				to - start + prefix.length
			]);
		}
		return { text: quoted, ranges: quotedRanges };
	}

	getDisplayTitle() {
		return this.getQuotedLine().text;
	}

	getField(field) {
		if (field == 'title') {
			return this.getDisplayTitle();
		}
		return super.getField(field);
	}

	/**
	 * Where in the document this row's passage sits, for the line above the
	 * quote: the headings it falls under and the page it starts on. Only the
	 * deepest headings are named -- a full outline path is longer than the
	 * line, and the leaf is what says where you'd land.
	 *
	 * Empty for a passage that knows neither, which is what a document with
	 * no structured text to read gives.
	 *
	 * @return {String}
	 */
	getLocationLabel() {
		let { sections, pageLabel } = this.ref.entry;
		let outlinePath = sections?.[0]?.outlinePath || [];
		let parts = [];
		if (outlinePath.length) {
			parts.push(outlinePath.slice(-LOCATION_HEADINGS).join(' › '));
		}
		if (pageLabel) {
			parts.push(Zotero.ftl.formatValueSync(
				'items-search-match-page', { page: pageLabel }));
		}
		return parts.join(' · ');
	}

	/**
	 * A match row's bars show what each engine found in the passage it
	 * displays, rather than its item's relevance; a passage that doesn't
	 * say gets one bar of its strength
	 *
	 * @return {Object|Number|null} - { lexical, semantic }, each a 0-1 fraction
	 */
	getRelevanceFraction() {
		let { fractions, strength } = this.ref.entry ?? {};
		if (!fractions) {
			return strength ?? null;
		}
		return {
			lexical: Math.min(1, fractions.lexical),
			semantic: Math.min(1, fractions.semantic)
		};
	}

	/**
	 * No icon: every match row would carry the same one, which would say
	 * nothing while taking room from the quote
	 */
	getIcon() {
		return null;
	}

	/**
	 * A match row spans the tree's whole width with one cell. It shows a
	 * passage rather than an item, so the columns describe nothing about it
	 * -- including the relevance bar, which would rank passages against each
	 * other where the eye is meant to be reading them.
	 */
	renderRow(div, index, columns, rowData, renderCtx) {
		let titleColumn = Object.assign(
			{},
			columns.find(column => column.dataKey == 'title'),
			{ className: 'title' }
		);
		div.appendChild(renderCtx.renderCell(index, rowData.title, titleColumn, true));
	}

	/**
	 * Stack the row's lines beside the tree's indent and twisty, which are
	 * added to the first cell of every row and would otherwise be stacked
	 * along with them
	 *
	 * @param {...Element} lines
	 * @return {Element}
	 */
	_renderLines(...lines) {
		let wrapper = document.createElement('span');
		wrapper.className = 'search-match-lines';
		wrapper.append(...lines);
		return wrapper;
	}

	/**
	 * Two lines: where the passage is, and the line of it worth reading --
	 * or the line alone, for a passage that doesn't know where it sits.
	 * Neither wraps, so a match row's height follows from which lines it
	 * has and the tree can tell it without measuring (see
	 * ItemTree#_getSearchMatchRowHeight()).
	 */
	renderPrimaryCell(index, data, column) {
		let span = document.createElement('span');
		span.className = `cell ${column.className} primary`;

		let lines = [];
		let location = this.getLocationLabel();
		if (location) {
			let locationSpan = document.createElement('span');
			locationSpan.className = 'search-match-location';
			locationSpan.textContent = location;
			lines.push(locationSpan);
		}

		let textSpan = document.createElement('span');
		textSpan.className = 'cell-text';
		let { text, ranges } = this.getQuotedLine();
		let last = 0;
		for (let [start, end] of ranges || []) {
			if (start > last) {
				textSpan.append(text.slice(last, start));
			}
			let mark = document.createElement('span');
			mark.className = 'search-match-highlight';
			mark.textContent = text.slice(start, end);
			textSpan.append(mark);
			last = end;
		}
		if (last < text.length) {
			textSpan.append(text.slice(last));
		}
		lines.push(textSpan);

		span.append(this._renderLines(...lines));
		return span;
	}
}

/**
 * Row under an item's search-match rows saying how many more passages it
 * has. The ref is a SearchMatchMore.
 */
class SearchMatchMoreItemTreeRow extends ItemTreeRow {
	get type() {
		return 'search-match-more';
	}

	getDisplayTitle() {
		return Zotero.ftl.formatValueSync('items-search-match-more', { count: this.ref.count });
	}

	getField(field) {
		if (field == 'title') {
			return this.getDisplayTitle();
		}
		return super.getField(field);
	}

	getIcon() {
		return null;
	}

	// One cell across the row: the columns say nothing about it
	renderRow(div, index, columns, rowData, renderCtx) {
		let titleColumn = Object.assign(
			{},
			columns.find(column => column.dataKey == 'title'),
			{ className: 'title' }
		);
		div.appendChild(renderCtx.renderCell(index, rowData.title, titleColumn, true));
	}
}

/**
 * Row wrapping a Zotero.Collection (shown in trash view).
 */
class CollectionItemTreeRow extends ItemTreeRow {
	get type() {
		return 'collection';
	}

	getIcon() {
		let icon = getCSSIcon('collection');
		icon.classList.add('icon-item-type');
		return icon;
	}

	getTypeLabel() {
		return Zotero.getString('search-conditions-collection');
	}

	getDisplayTitle() {
		return this.ref.name;
	}

	getField(field) {
		if (field == 'title') {
			return this.ref.name;
		}
		if (Zotero.ItemTreeManager.isCustomColumn(field)) {
			return Zotero.ItemTreeManager.getCustomCellData(this.ref, field);
		}
		return '';
	}

	renderPrimaryCell(index, data, column) {
		return super.renderPrimaryCell(index, data, column);
	}
}

/**
 * Row wrapping a Zotero.Search (saved search, shown in trash view).
 */
class SearchItemTreeRow extends ItemTreeRow {
	get type() {
		return 'search';
	}

	getIcon() {
		let icon = getCSSIcon('search');
		icon.classList.add('icon-item-type');
		return icon;
	}

	getTypeLabel() {
		return Zotero.getString('search-conditions-savedSearch');
	}

	getDisplayTitle() {
		return this.ref.name;
	}

	getField(field) {
		if (field == 'title') {
			return this.ref.name;
		}
		if (Zotero.ItemTreeManager.isCustomColumn(field)) {
			return Zotero.ItemTreeManager.getCustomCellData(this.ref, field);
		}
		return '';
	}

	renderPrimaryCell(index, data, column) {
		return super.renderPrimaryCell(index, data, column);
	}
}

/**
 * Create the appropriate ItemTreeRow subclass for a reference object.
 *
 * Dispatch order: Collection, Search, annotation item, file attachment item,
 * generic Zotero.Item, and finally the base ItemTreeRow fallback.
 */
/**
 * Non-selectable section header row shown above each library's items when the
 * items list displays a multi-library selection. Wraps a Zotero.Library.
 */
class LibraryHeaderItemTreeRow extends ItemTreeRow {
	constructor(library, label, iconName) {
		super(library, 0, false);
		// Label and icon are computed from the selection (see
		// CollectionViewItemTreeRow._computeSectionHeaders); fall back to the library's
		// own name/icon when not provided
		this._label = label;
		this._iconName = iconName;
	}

	get type() {
		return 'library-header';
	}

	get isObjectRow() {
		return false;
	}

	getDisplayTitle() {
		return this._label ?? Zotero.Libraries.getName(this.ref.libraryID);
	}

	getField(field) {
		if (field == 'title') {
			return this.getDisplayTitle();
		}
		return '';
	}

	getIcon() {
		// An explicit null icon name means render no icon (e.g. the single-library
		// summary header), distinct from undefined (use the library's own icon)
		if (this._iconName === null) {
			return null;
		}
		let iconName = this._iconName
			?? (this.ref.libraryType == 'group' ? 'library-group' : 'library');
		let icon = getCSSIcon(iconName);
		icon.classList.add('icon-item-type');
		return icon;
	}

	renderRow(div, _index, _columns, _rowData, _renderCtx) {
		// Single cell with an optional icon and the label, spanning the row
		let span = document.createElement('span');
		span.className = 'cell primary library-header';
		let textSpan = document.createElement('span');
		textSpan.className = 'cell-text';
		textSpan.textContent = this.getDisplayTitle();
		let icon = this.getIcon();
		if (icon) {
			span.append(icon, textSpan);
		}
		else {
			// No icon, but reserve its space so the label still lines up with item titles
			let spacer = document.createElement('span');
			spacer.className = 'library-header-icon-spacer';
			span.append(spacer, textSpan);
		}
		div.appendChild(span);
	}
}

/**
 * A blank, non-selectable row providing one row of whitespace above a library header
 * (see CollectionViewItemTreeRow._insertLibraryHeaders). Kept separate from the header
 * row so the header stays a uniform height and pins flush to the top when sticky.
 */
class SpacerItemTreeRow extends ItemTreeRow {
	constructor(library) {
		super(library, 0, false, 'spacer-' + library.libraryID);
	}

	get type() {
		return 'spacer';
	}

	get isObjectRow() {
		return false;
	}

	getField() {
		return '';
	}

	renderRow(_div, _index, _columns, _rowData, _renderCtx) {
		// Intentionally empty -- the row's height alone provides the whitespace
	}
}

ItemTreeRow.create = function (ref, level, isOpen) {
	if (ref instanceof Zotero.Collection) return new CollectionItemTreeRow(ref, level, isOpen);
	if (ref instanceof Zotero.Search) return new SearchItemTreeRow(ref, level, isOpen);
	if (ref instanceof SearchMatch) return new SearchMatchItemTreeRow(ref, level, isOpen);
	if (ref instanceof SearchMatchMore) return new SearchMatchMoreItemTreeRow(ref, level, isOpen);
	if (ref.isAnnotation?.()) return new AnnotationItemTreeRow(ref, level, isOpen);
	if (ref.isFileAttachment?.()) return new FileItemTreeRow(ref, level, isOpen);
	return new ZoteroItemTreeRow(ref, level, isOpen);
};

module.exports = ItemTreeRow;
module.exports.ItemTreeRow = ItemTreeRow;
module.exports.ZoteroItemTreeRow = ZoteroItemTreeRow;
module.exports.FileItemTreeRow = FileItemTreeRow;
module.exports.AnnotationItemTreeRow = AnnotationItemTreeRow;
module.exports.SearchMatchItemTreeRow = SearchMatchItemTreeRow;
module.exports.SearchMatch = SearchMatch;
module.exports.SearchMatchMore = SearchMatchMore;
module.exports.CollectionItemTreeRow = CollectionItemTreeRow;
module.exports.SearchItemTreeRow = SearchItemTreeRow;
module.exports.SpacerItemTreeRow = SpacerItemTreeRow;
module.exports.LibraryHeaderItemTreeRow = LibraryHeaderItemTreeRow;
