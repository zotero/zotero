/*
	***** BEGIN LICENSE BLOCK *****

	Copyright © 2026 Corporation for Digital Scholarship
					 Vienna, Virginia, USA
					 https://www.zotero.org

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

{
	const { ItemPaneSectionElementBase } = ChromeUtils.importESModule(
		"chrome://zotero/content/elements/itemPaneSectionElementBase.mjs",
		{ global: "current" }
	);

	// A card per passage in `entries`: passages of an item that a
	// best-match search matched
	class SearchResultsBox extends ItemPaneSectionElementBase {
		content = MozXULElement.parseXULToFragment(`
			<collapsible-section data-l10n-id="section-search-results" data-pane="search-results">
				<html:div class="body">
				</html:div>
			</collapsible-section>
		`);

		// The passages to show
		_entries = [];

		// Whether each card marks the line the tree quotes
		highlightSnippet = false;

		// Whether the first card is shown whole, with nothing to toggle
		firstFull = false;

		get item() {
			return this._item;
		}

		set item(item) {
			super.item = item instanceof Zotero.Item ? item : null;
		}

		get entries() {
			return this._entries;
		}

		set entries(entries) {
			this._entries = entries || [];
		}

		// The section head's summary, such as the item's title when the box
		// stands among those of other items
		set summary(summary) {
			this._section.summary = summary;
		}

		init() {
			this.initCollapsibleSection();
			this._body = this.querySelector('.body');
			// The header's count placeholder needs a value before the first
			// async render fills in the real one
			this._section.setCount(0);
			this._notifierID = Zotero.Notifier.registerObserver(this, ['item'], 'searchResultsBox');
		}

		destroy() {
			Zotero.Notifier.unregisterObserver(this._notifierID);
		}

		// An annotation of the shown item saved or gone: redraw the cards'
		// annotations. A deleted annotation's parent isn't known any more,
		// so any deletion redraws them.
		notify(event, type, ids) {
			if (!this.item || !['add', 'modify', 'delete'].includes(event)) {
				return;
			}
			if (event != 'delete' && !ids.some((id) => {
				let changed = Zotero.Items.get(id);
				return changed?.isAnnotation() && changed.parentID == this.item.id;
			})) {
				return;
			}
			this._refreshAnnotations().catch(e => Zotero.logError(e));
		}

		// Read the item's annotations over every card's passage at once --
		// one read of the attachment -- and hand each card its own
		async _refreshAnnotations() {
			let item = this.item;
			let rows = [...this._body.querySelectorAll('search-result-row')];
			let anchors = rows.map(row => row.result?.anchor ?? null);
			if (!item || !anchors.some(Boolean)) {
				return;
			}
			let read = await Zotero.SDT.readAnchors(item.id, anchors, { isPriority: true });
			if (!read.ok || this.item !== item) {
				return;
			}
			rows.forEach((row, i) => row.isConnected && row.setAnnotations(read.chunks[i]));
		}

		// Other passages re-render even when the item didn't change
		get _renderDependencies() {
			return [...super._renderDependencies, this._entries];
		}

		render() {}

		async asyncRender() {
			if (!this.initialized) return;
			if (this._isAlreadyRendered("async")) return;

			let item = this.item;
			this._body.replaceChildren();
			let entries = item ? this._entries : [];
			this._section.setCount(entries.length);
			this.hidden = !entries.length;
			for (let entry of entries) {
				let row = document.createXULElement('search-result-row');
				row.itemID = item.id;
				row.result = entry;
				row.highlightSnippet = this.highlightSnippet;
				row.full = this.firstFull && entry == entries[0];
				this._body.append(row);
			}
		}
	}

	customElements.define("search-results-box", SearchResultsBox);
}
