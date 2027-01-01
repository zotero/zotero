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

"use strict";

{
	// The panel CE is defined lazily. Create one now to get
	// panel defined, allowing us to inherit from it.
	if (!customElements.get("panel")) {
		delete document.createXULElement("panel");
	}
	const XULPanelElement = customElements.get("panel");

	// The reader's "more" menu for an annotation, looking as it does there:
	// the annotation colors, a switch between highlight and underline, and
	// Delete. Fires `annotationchange` with the `action` taken -- 'color',
	// 'type' or 'delete' -- once it's saved.
	class AnnotationMenuPanel extends XULElementMixin(XULPanelElement) {
		content = MozXULElement.parseXULToFragment(`
			<html:div class="context-menu">
				<html:div class="group colors"/>
				<html:div class="group">
					<html:button class="row convert"/>
				</html:div>
				<html:div class="group">
					<html:button class="row delete"/>
				</html:div>
			</html:div>
		`);

		_item = null;

		init() {
			this.classList.add('annotation-menu-panel');
			this.setAttribute('animate', 'false');
			// The level of a menu, above a panel it's opened from
			this.setAttribute('level', 'top');
			let colors = this.querySelector('.colors');
			for (let [l10nID, color] of Zotero.Annotations.COLORS) {
				let row = document.createElement('button');
				row.className = 'row';
				row.dataset.color = color;
				let icon = document.createElement('span');
				icon.className = 'icon';
				icon.style.setProperty('--color', color);
				row.append(icon, Zotero.getString(l10nID));
				colors.append(row);
			}
			this._convert = this.querySelector('.convert');
			this.querySelector('.delete').textContent = Zotero.getString('general-delete');
			this.addEventListener('click', (event) => {
				let row = event.target.closest('.row');
				if (!row || row.disabled) {
					return;
				}
				// Closed first, as the reader's is, ahead of any prompt
				this.hidePopup();
				this._run(row).catch(e => Zotero.logError(e));
			});
			this.addEventListener('keydown', this._handleKeyDown);
		}

		/**
		 * Open the menu for an annotation, under the element that asks for it
		 *
		 * @param {Zotero.Item} item
		 * @param {Element} anchor
		 */
		openFor(item, anchor) {
			this._item = item;
			let type = item.annotationType;
			let editable = item.isEditable();
			for (let row of this.querySelectorAll('.row')) {
				row.disabled = !editable;
				row.classList.toggle('checked',
					!!row.dataset.color && row.dataset.color == item.annotationColor?.toLowerCase());
			}
			// Only a highlight and an underline turn into each other
			this._convert.parentElement.hidden = !['highlight', 'underline'].includes(type);
			this._convert.textContent = Zotero.getString(
				type == 'highlight' ? 'reader-convert-to-underline' : 'reader-convert-to-highlight');
			this.openPopup(anchor, 'after_start', 0, 0, false, false);
		}

		async _run(row) {
			let item = this._item;
			let action;
			if (row.dataset.color) {
				action = 'color';
				item.annotationColor = row.dataset.color;
				await item.saveTx({ skipSelect: true });
			}
			else if (row == this._convert) {
				action = 'type';
				item.annotationType = item.annotationType == 'highlight' ? 'underline' : 'highlight';
				await item.saveTx({ skipSelect: true });
			}
			else {
				action = 'delete';
				// Asked first, as when deleting an annotation from the items list
				if (!Services.prompt.confirm(window,
					Zotero.getString('pane.items.delete.title'), Zotero.getString('pane.items.delete'))) {
					return;
				}
				await item.eraseTx();
			}
			this.dispatchEvent(new CustomEvent('annotationchange', { detail: { action, item } }));
		}

		// Up and Down move between the rows
		_handleKeyDown = (event) => {
			if (!['ArrowUp', 'ArrowDown'].includes(event.key)) {
				return;
			}
			let rows = [...this.querySelectorAll('.row:not(:disabled)')]
				.filter(row => !row.parentElement.hidden);
			let index = rows.indexOf(document.activeElement) + (event.key == 'ArrowDown' ? 1 : -1);
			rows[(index + rows.length) % rows.length]?.focus();
			event.preventDefault();
		};
	}

	// An annotation's tags, to edit: a tags box in a panel that's removed
	// once closed
	class AnnotationTagsPanel extends XULElementMixin(XULPanelElement) {
		content = MozXULElement.parseXULToFragment(`
			<tags-box flex="1"/>
		`);

		init() {
			this.classList.add('tags-popup');
			this._tagsBox = this.querySelector('tags-box');
			this.addEventListener('popupshown', () => {
				// Ensure tagsbox is open
				this._tagsBox.open = true;
				if (this._tagsBox.count == 0) {
					this._tagsBox.newTag();
				}
				else {
					// Focus + button
					Services.focus.setFocus(this._tagsBox.querySelector("toolbarbutton"), Services.focus.FLAG_NOSHOWRING);
				}
				this._tagsBox.collapsible = false;
			});
			this.addEventListener('popuphidden', (event) => {
				if (event.target !== this) {
					return;
				}
				document.removeEventListener('keydown', this._handleKeyDown, true);
				this.remove();
			});
		}

		/**
		 * Open the panel for an annotation
		 *
		 * @param {Zotero.Item} item
		 * @param {...*} openArgs - As openPopup() takes them
		 */
		openFor(item, ...openArgs) {
			this._tagsBox.editable = true;
			this._tagsBox.item = item;
			this._tagsBox.render();
			// remove unnecessary tabstop from the section header
			this._tagsBox.querySelector(".head").removeAttribute("tabindex");
			document.addEventListener('keydown', this._handleKeyDown, true);
			this.openPopup(...openArgs);
		}

		// <panel> completely takes over Escape keydown event, by attaching a capturing keydown
		// listener to document which just closes the popup. It leads to unwanted edits being saved.
		// Attach our own listener to the document to properly handle Escape on edited tags
		_handleKeyDown = (event) => {
			if (event.key !== "Escape") return;
			let focusedTag = this.querySelector("editable-text.focused");
			if (focusedTag) {
				if (focusedTag.closest("[isNew]")) {
					// remove newly added tag
					focusedTag.closest(".row").remove();
				}
				else {
					// or reset to initial value if the tag is not new
					focusedTag.value = focusedTag.initialValue;
				}
			}
			// now that all tags values are reset, close the popup
			this.hidePopup();
		};
	}

	customElements.define("annotation-menu-panel", AnnotationMenuPanel, { extends: "panel" });
	customElements.define("annotation-tags-panel", AnnotationTagsPanel, { extends: "panel" });
}
