/*
	***** BEGIN LICENSE BLOCK *****
	
	Copyright © 2023 Corporation for Digital Scholarship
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
	class AnnotationRow extends XULElementBase {
		content = MozXULElement.parseXULToFragment(`
			<html:div class="head">
				<image class="icon"/>
				<html:div class="title"/>
				<html:div class="action"/>
				<html:button class="annotation-more" hidden="true"/>
			</html:div>
			<html:div class="body"/>
			<annotation-comment hidden="true"/>
			<html:div class="tags"/>
		`);

		_annotation = null;

		// Whether the annotation, where it can be edited, is edited from its
		// row: its comment, its tags and the reader's menu
		editable = false;

		static get observedAttributes() {
			return ['annotation-id', 'action'];
		}

		attributeChangedCallback(name, oldValue, newValue) {
			switch (name) {
				case 'annotation-id':
					this._annotation = Zotero.Items.get(newValue);
					break;
				case 'action':
					this.action = newValue;
					break;
			}
			this.render();
		}

		get annotation() {
			return this._annotation;
		}

		set annotation(annotation) {
			this._annotation = annotation;
			this.setAttribute('annotation-id', annotation.id);
		}

		/**
		 * Words to mark in the annotation's text, comment and tags, as
		 * Zotero.Lexical.findHighlightRanges() takes them, or null for none
		 */
		get highlightTerms() {
			return this._highlightTerms ?? null;
		}

		set highlightTerms(terms) {
			this._highlightTerms = terms?.length ? terms : null;
			if (this.initialized) {
				for (let element of this.querySelectorAll('.quote, .tags:not(.empty)')) {
					this._mark(element, element.textContent);
				}
				this._comment.highlightTerms = this._highlightTerms;
			}
		}

		get action() {
			return this._action;
		}

		set action(val) {
			if (!val) {
				this._action = null;
				return;
			}
			if (val !== "plus") {
				throw new Error("Invalid button value: " + val);
			}
			this._action = val;
		}

		init() {
			this._head = this.querySelector('.head');
			this._title = this.querySelector('.title');
			this._body = this.querySelector('.body');
			this._tags = this.querySelector('.tags');
			this._more = this.querySelector('.annotation-more');
			this._more.title = Zotero.getString('reader-open-menu');
			this._more.addEventListener('click', (event) => {
				// The row's own clicks aren't meant
				event.stopPropagation();
				if (!this._menu) {
					this._menu = document.createXULElement('panel', { is: 'annotation-menu-panel' });
					this.append(this._menu);
				}
				this._menu.openFor(this._annotation, this._more);
			});
			this._comment = this.querySelector('annotation-comment');
			// The tags open their editor on a click, or Enter or Space
			let openTags = (event) => {
				if (!this._canEdit || (event.type == 'keydown' && !['Enter', ' '].includes(event.key))) {
					return;
				}
				event.stopPropagation();
				event.preventDefault();
				this._openTagsPopup();
			};
			this._tags.addEventListener('click', openTags);
			this._tags.addEventListener('keydown', openTags);
			this.render();
		}

		// The annotation's tags in the reader's popup for them, under the
		// tags. It's kept out of the row, which may be redrawn under it.
		_openTagsPopup() {
			let popup = document.createXULElement('panel', { is: 'annotation-tags-panel' });
			(document.querySelector('popupset') ?? document.documentElement).append(popup);
			popup.openFor(this._annotation, this._tags, 'after_start', 0, 0, false, false);
		}

		render() {
			if (!this.initialized || !this._annotation) return;

			this._title.textContent = Zotero.getString('pdfReader.page') + ' '
				+ (this._annotation.annotationPageLabel || '-');
			
			let type = this._annotation.annotationType;
			if (type == 'image') {
				type = 'area';
			}
			this.querySelector('.icon').src = 'chrome://zotero/skin/16/universal/annotate-' + type + '.svg';
			this.querySelector('.action').replaceChildren();
			if (this.action) {
				let icon = document.createXULElement('toolbarbutton');
				icon.classList.add('zotero-clicky');
				icon.classList.add('zotero-clicky-' + this.action);
				icon.setAttribute('action', this.action);
				this.querySelector('.action').append(icon);
			}
			let canEdit = this._canEdit = this.editable && this._annotation.isEditable();
			this._more.hidden = !canEdit;
			this._body.replaceChildren();
			
			if (['image', 'ink'].includes(this._annotation.annotationType)) {
				let imagePath = Zotero.Annotations.getCacheImagePath(this._annotation);
				if (imagePath) {
					let img = document.createElement('img');
					img.src = Zotero.File.pathToFileURI(imagePath);
					img.draggable = false;
					this._body.append(img);
					// if the image could not be loaded for some reason (e.g. file is not there),
					// show a placeholder text
					img.addEventListener('error', () => {
						let placeholder = document.createElement('div');
						placeholder.classList.add('comment');
						document.l10n.setAttributes(placeholder, 'annotation-image-not-available');
						this._body.replaceChildren(placeholder);
					});
				}
			}
			
			// Strip all html tags from comment and text for now until the algorithm for safe
			// rendering of relevant html tags is carried over from the reader
			let parserUtils = Cc["@mozilla.org/parserutils;1"].getService(Ci.nsIParserUtils);

			if (this._annotation.annotationText) {
				let text = document.createElement('div');
				text.classList.add('quote');
				let plainQuote = parserUtils.convertToPlainText(this._annotation.annotationText, Ci.nsIDocumentEncoder.OutputRaw, 0);
				this._mark(text, plainQuote);
				this._body.append(text);
			}

			this._comment.editable = canEdit;
			this._comment.highlightTerms = this._highlightTerms;
			this._comment.item = this._annotation;

			// The tags, or the offer to add some where they can be edited
			let tags = this._annotation.getTags();
			this._tags.hidden = !tags.length && !canEdit;
			this._tags.classList.toggle('empty', !tags.length);
			this._tags.classList.toggle('editable', canEdit);
			if (canEdit) {
				this._tags.setAttribute('tabindex', 0);
				this._tags.setAttribute('role', 'button');
			}
			else {
				this._tags.removeAttribute('tabindex');
				this._tags.removeAttribute('role');
			}
			if (tags.length) {
				this._mark(this._tags, tags.map(tag => tag.tag).sort(Zotero.localeCompare).join(Zotero.getString('punctuation.comma') + ' '));
			}
			else {
				this._tags.textContent = canEdit ? Zotero.getString('pdfReader.addTags') : '';
			}
			
			this.style.setProperty('--annotation-color', this._annotation.annotationColor);
			// A11y - make focusable + add screen reader's labels
			this.setAttribute("tabindex", 0);
			let annotationTypeStr = Zotero.getString(`reader-${this.annotation.annotationType}-annotation`);
			let a11yLabel = this._annotation.annotationText ? `${Zotero.getString('pdfReader.annotationText')}: ${this._annotation.annotationText}.` : annotationTypeStr;
			let ariaComment = this._annotation.annotationComment ? `${Zotero.getString('pdfReader.annotationComment')}: ${this._annotation.annotationComment}.` : '';
			let ariaTags = tags.length ? `${Zotero.getString('itemFields.tags')}: ${tags.map(tag => tag.tag).join(', ')}.` : '';
			let a11yDescription = `${ariaComment} ${ariaTags}`;
			this.setAttribute("aria-label", a11yLabel);
			this.setAttribute("aria-description", a11yDescription);
		}

		// Set an element's text, with the highlight terms wrapped in marks
		_mark(element, text) {
			let nodes = [];
			let last = 0;
			for (let [start, end] of Zotero.Lexical.findHighlightRanges(this._highlightTerms, text)) {
				nodes.push(text.slice(last, start));
				let mark = document.createElement('span');
				mark.className = 'search-match';
				mark.textContent = text.slice(start, end);
				nodes.push(mark);
				last = end;
			}
			nodes.push(text.slice(last));
			element.replaceChildren(...nodes);
		}
	}

	customElements.define('annotation-row', AnnotationRow);
}
