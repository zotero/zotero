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
	// The reader's comment formats, kept in the comment's text as tags, and
	// the editing command for each
	const FORMATS = { b: 'bold', i: 'italic', sub: 'subscript', sup: 'superscript' };
	const MAX_UNDO = 10;
	// The elements of pasted HTML whose content isn't text to paste
	const SKIPPED = new Set('script style head meta title link template'.split(' '));

	// An annotation's comment with the reader's formatting, edited in place
	// where its annotation can be. It saves when it's left.
	//
	// In this window the platform's editor loses the focus on an arrow key
	// and can't delete, so the caret keys, deleting, line breaks and undo
	// are done here; typing, pasting and the formats are the editor's.
	class AnnotationComment extends XULElementBase {
		content = MozXULElement.parseXULToFragment(`
			<html:div class="content"/>
			<html:div class="formats" hidden="true">
				<html:button data-format="b" tabindex="-1"><html:b>B</html:b></html:button>
				<html:button data-format="i" tabindex="-1"><html:i>I</html:i></html:button>
				<html:button data-format="sub" tabindex="-1">X<html:sub>2</html:sub></html:button>
				<html:button data-format="sup" tabindex="-1">X<html:sup>2</html:sup></html:button>
			</html:div>
		`);

		_item = null;

		_highlightTerms = null;

		_undo = [];

		_redo = [];

		// Whether the comment is edited here, where its annotation can be
		editable = false;

		get item() {
			return this._item;
		}

		set item(item) {
			this._item = item;
			this.render();
		}

		/**
		 * Words to mark in the comment while it isn't edited, as
		 * Zotero.Lexical.findHighlightRanges() takes them, or null for none
		 */
		get highlightTerms() {
			return this._highlightTerms;
		}

		set highlightTerms(terms) {
			this._highlightTerms = terms?.length ? terms : null;
			this.render();
		}

		get editing() {
			return !!this._content && document.activeElement == this._content;
		}

		// The comment as it stands, its formats as tags
		get value() {
			return this.editing
				? AnnotationComment.serialize(this._content).trim()
				: this._item?.annotationComment || '';
		}

		init() {
			this._content = this.querySelector('.content');
			this._formats = this.querySelector('.formats');
			this._content.setAttribute('placeholder', Zotero.getString('pdfReader.addComment'));
			this._content.addEventListener('mousedown', (event) => {
				this._clearMarks();
				// Editable before the press puts the caret
				if (event.button == 0) {
					this._makeEditable();
				}
			});
			this._content.addEventListener('focus', this._handleFocus);
			this._content.addEventListener('blur', this._handleBlur);
			this._content.addEventListener('keydown', this._handleKeyDown);
			this._content.addEventListener('beforeinput', this._handleBeforeInput);
			this._content.addEventListener('paste', this._handlePaste);
			this._content.addEventListener('copy', this._handleCopy);
			this._content.addEventListener('cut', this._handleCopy);
			// The window's own handlers don't act on what's typed here
			for (let type of ['keypress', 'keyup']) {
				this._content.addEventListener(type, event => event.stopPropagation());
			}
			// Dropped content would bring formats of its own
			for (let type of ['dragover', 'drop']) {
				this._content.addEventListener(type, event => event.preventDefault());
			}
			for (let button of this._formats.children) {
				button.title = Zotero.getString('note-editor-' + FORMATS[button.dataset.format]);
				// The press leaves the focus and the selection alone. The
				// buttons go with the focus, so Tab passes them by.
				button.addEventListener('mousedown', event => event.preventDefault());
				button.addEventListener('click', () => this._format(button.dataset.format));
			}
			this.render();
		}

		render() {
			// What's being typed is left alone
			if (!this.initialized || !this._item || this.editing) {
				return;
			}
			let text = this._item.annotationComment || '';
			let canEdit = this._canEdit = this.editable && this._item.isEditable();
			// A text annotation's comment is its text, which has no formats
			this._formatted = this._item.annotationType != 'text';
			this.classList.toggle('empty', !text);
			this.hidden = !text && !canEdit;
			this._formats.hidden = true;
			this._content.replaceChildren();
			if (this._formatted) {
				AnnotationComment.renderMarkup(text, this._content);
			}
			else {
				this._content.textContent = text;
			}
			this._markRanges(Zotero.Lexical.findHighlightRanges(
				this._highlightTerms, this._content.textContent));
			// Editable only while it's edited: an editable element in the
			// window answers the window's undo and redo, in place of the
			// app-wide history, even without the focus
			this._content.removeAttribute('contenteditable');
			this._content.classList.toggle('editable', canEdit);
			if (canEdit) {
				this._content.setAttribute('tabindex', 0);
			}
			else {
				this._content.removeAttribute('tabindex');
			}
		}

		_makeEditable() {
			if (this._canEdit) {
				this._content.setAttribute('contenteditable', 'true');
			}
		}

		/**
		 * Add a text to an element with its format tags as elements, read as
		 * the reader reads them: the first tag that's closed, then what's
		 * inside it, then what follows it. Anything else stays text.
		 *
		 * @param {String} text
		 * @param {Element} parent
		 */
		static renderMarkup(text, parent) {
			let lower = text.toLowerCase();
			let first = null;
			for (let format in FORMATS) {
				let start = lower.indexOf(`<${format}>`);
				let end = start < 0 ? -1 : lower.indexOf(`</${format}>`, start);
				if (end >= 0 && (!first || start < first.start)) {
					first = { format, start, end };
				}
			}
			if (!first) {
				parent.append(text);
				return;
			}
			let { format, start, end } = first;
			let element = document.createElement(format);
			AnnotationComment.renderMarkup(text.slice(start + format.length + 2, end), element);
			parent.append(text.slice(0, start), element);
			AnnotationComment.renderMarkup(text.slice(end + format.length + 3), parent);
		}

		/**
		 * An element's content as a comment's text: its format elements as
		 * tags around what they hold, everything else as its text
		 *
		 * @param {Node} node
		 * @return {String}
		 */
		static serialize(node, inside = []) {
			let text = '';
			for (let child of node.childNodes) {
				if (child.nodeType == Node.TEXT_NODE) {
					text += child.nodeValue;
					continue;
				}
				let name = child.localName == 'strong' ? 'b' : child.localName;
				// A format inside itself would close at the inner one's tag
				let format = name in FORMATS && !inside.includes(name);
				let inner = AnnotationComment.serialize(child, format ? [...inside, name] : inside);
				if (name == 'br') {
					text += '\n';
				}
				else if (format && inner.trim()) {
					text += `<${name}>${inner}</${name}>`;
				}
				else {
					text += inner;
				}
			}
			return text;
		}

		/**
		 * An element's content as HTML for the clipboard: its format
		 * elements, and its line breaks as elements
		 *
		 * @param {Node} node
		 * @return {String}
		 */
		static toHTML(node) {
			let html = '';
			for (let child of node.childNodes) {
				if (child.nodeType == Node.TEXT_NODE) {
					html += child.nodeValue.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
						.replace(/\n/g, '<br>');
				}
				else if (child.localName in FORMATS) {
					html += `<${child.localName}>${AnnotationComment.toHTML(child)}</${child.localName}>`;
				}
				else {
					html += AnnotationComment.toHTML(child);
				}
			}
			return html;
		}

		/**
		 * Pasted HTML as a comment's content, with what the reader keeps of
		 * it: its format elements, and `br` and `div` as line breaks. Every
		 * other element leaves its text.
		 *
		 * @param {String} html
		 * @return {DocumentFragment}
		 */
		static fromHTML(html) {
			let fragment = document.createDocumentFragment();
			let started = false;
			// A line break owed before the next text, at a div's edge
			let pending = false;
			let add = (parent, text) => {
				if (pending && started) {
					parent.append('\n');
				}
				pending = false;
				started = true;
				parent.append(text);
			};
			let copy = (node, parent) => {
				for (let child of node.childNodes) {
					let name = child.localName == 'strong' ? 'b' : child.localName;
					if (child.nodeType == Node.TEXT_NODE) {
						let text = child.nodeValue.replace(/\s+/g, ' ');
						if (text.trim() || (started && !pending)) {
							add(parent, text);
						}
					}
					else if (child.nodeType != Node.ELEMENT_NODE || SKIPPED.has(name)) {
						continue;
					}
					else if (name == 'br') {
						add(parent, '\n');
					}
					else if (name in FORMATS) {
						let element = document.createElement(name);
						copy(child, element);
						parent.append(element);
					}
					else {
						pending ||= name == 'div';
						copy(child, parent);
						pending ||= name == 'div';
					}
				}
			};
			copy(new DOMParser().parseFromString(html, 'text/html').body, fragment);
			return fragment;
		}

		// Wrap ranges of the comment's text in marks, across the elements
		// its formats put it in
		_markRanges(ranges) {
			if (!ranges.length) {
				return;
			}
			let walker = document.createTreeWalker(this._content, NodeFilter.SHOW_TEXT);
			let nodes = [];
			while (walker.nextNode()) {
				nodes.push(walker.currentNode);
			}
			let offset = 0;
			for (let node of nodes) {
				let text = node.nodeValue;
				let nodeStart = offset;
				offset += text.length;
				let pieces = [];
				let last = 0;
				for (let [start, end] of ranges) {
					let from = Math.max(start - nodeStart, last);
					let to = Math.min(end - nodeStart, text.length);
					if (from >= to) {
						continue;
					}
					let mark = document.createElement('span');
					mark.className = 'search-match';
					mark.textContent = text.slice(from, to);
					pieces.push(text.slice(last, from), mark);
					last = to;
				}
				if (pieces.length) {
					node.replaceWith(...pieces, text.slice(last));
				}
			}
		}

		// The marks aren't part of the comment, so they go before it's edited
		_clearMarks() {
			let marks = this._content.querySelectorAll('.search-match');
			for (let mark of marks) {
				mark.replaceWith(...mark.childNodes);
			}
			if (marks.length) {
				this._content.normalize();
			}
		}

		/**
		 * Put the caret at the end of the comment, to edit it
		 */
		startEditing() {
			if (!this._canEdit || this.editing) {
				return;
			}
			this._makeEditable();
			this._content.focus();
			// An inactive window fires no focus event
			this._handleFocus();
			window.getSelection().selectAllChildren(this._content);
			window.getSelection().collapseToEnd();
		}

		/**
		 * Save the comment as edited to the annotation, when changed, and
		 * show it as it's read again
		 */
		async save() {
			let item = this._item;
			let comment = AnnotationComment.serialize(this._content).trim();
			if (this.editing) {
				this._leaving = true;
				this._content.blur();
				this._leaving = false;
			}
			this._formats.hidden = true;
			// An annotation deleted meanwhile has nothing to save to
			if (this._canEdit && Zotero.Items.get(item.id) && comment != (item.annotationComment || '')) {
				item.annotationComment = comment;
				await item.saveTx({ skipSelect: true });
			}
			this.render();
		}

		_handleFocus = () => {
			this._makeEditable();
			this._clearMarks();
			this._undo = [];
			this._redo = [];
			this._formats.hidden = !this._formatted;
		};

		_handleBlur = () => {
			if (!this._leaving) {
				this.save().catch(e => Zotero.logError(e));
			}
		};

		// Leave the comment as it was before it was edited
		_cancel() {
			this._leaving = true;
			this._content.blur();
			this._leaving = false;
			this._formats.hidden = true;
			this.render();
		}

		// The selection as offsets into the comment's text, or null when
		// it's elsewhere
		_getSelectionOffsets() {
			let selection = window.getSelection();
			if (!selection.rangeCount || !this._content.contains(selection.anchorNode)) {
				return null;
			}
			let range = selection.getRangeAt(0);
			let before = document.createRange();
			before.selectNodeContents(this._content);
			before.setEnd(range.startContainer, range.startOffset);
			let start = before.toString().length;
			before.setEnd(range.endContainer, range.endOffset);
			return [start, before.toString().length];
		}

		// The text node and offset in it of an offset into the comment's text
		_getPoint(offset) {
			let walker = document.createTreeWalker(this._content, NodeFilter.SHOW_TEXT);
			let seen = 0;
			while (walker.nextNode()) {
				let length = walker.currentNode.nodeValue.length;
				if (offset <= seen + length) {
					return [walker.currentNode, offset - seen];
				}
				seen += length;
			}
			return [this._content, this._content.childNodes.length];
		}

		_snapshot() {
			return { html: this._content.innerHTML, selection: this._getSelectionOffsets() };
		}

		_restore({ html, selection }) {
			this._content.innerHTML = html;
			if (selection) {
				window.getSelection().setBaseAndExtent(
					...this._getPoint(selection[0]), ...this._getPoint(selection[1]));
			}
		}

		// Remember the comment as it is, ahead of a change to it
		_record() {
			this._undo.push(this._snapshot());
			if (this._undo.length > MAX_UNDO) {
				this._undo.shift();
			}
			this._redo = [];
		}

		_deleteSelected() {
			window.getSelection().deleteFromDocument();
			this._content.normalize();
		}

		// Put a text, or nodes, in place of the selection, the caret after
		_insert(content) {
			let selection = window.getSelection();
			let node = typeof content == 'string' ? document.createTextNode(content) : content;
			let last = node.nodeType == Node.DOCUMENT_FRAGMENT_NODE ? node.lastChild : node;
			if (!selection.rangeCount || !last) {
				return;
			}
			let range = selection.getRangeAt(0);
			range.deleteContents();
			range.insertNode(node);
			range.setStartAfter(last);
			range.collapse(true);
			selection.removeAllRanges();
			selection.addRange(range);
			this._content.normalize();
		}

		// What's selected in the comment, for the clipboard: with the
		// formats it's in, as HTML and as text
		_getSelected() {
			let selection = window.getSelection();
			if (!selection.rangeCount || selection.isCollapsed
					|| !this._content.contains(selection.anchorNode)) {
				return null;
			}
			let range = selection.getRangeAt(0);
			let holder = document.createElement('div');
			holder.append(range.cloneContents());
			// The formats around the whole selection come with it
			for (let node = range.commonAncestorContainer; node && node != this._content; node = node.parentNode) {
				if (node.localName in FORMATS) {
					let wrapper = document.createElement(node.localName);
					wrapper.append(...holder.childNodes);
					holder.append(wrapper);
				}
			}
			return { html: AnnotationComment.toHTML(holder), text: holder.textContent };
		}

		// A line break is a character of the text. The last of a text draws
		// no line of its own, so one at the end is followed by another.
		_insertLineBreak() {
			this._deleteSelected();
			let offsets = this._getSelectionOffsets();
			let text = this._content.textContent;
			let atEnd = offsets && offsets[1] == text.length && !text.endsWith('\n');
			this._insert(atEnd ? '\n\n' : '\n');
			if (atEnd) {
				window.getSelection().modify('move', 'backward', 'character');
			}
		}

		// Put the selection in a format, or take it out of it
		_format(format) {
			if (!this._formatted || !this.editing) {
				return;
			}
			this._record();
			document.execCommand(FORMATS[format], false, null);
		}

		_handleKeyDown = (event) => {
			let selection = window.getSelection();
			let word = Zotero.isMac ? event.altKey : event.ctrlKey;
			let line = Zotero.isMac && event.metaKey;
			let mod = Zotero.isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey;
			let granularity = line ? 'lineboundary' : word ? 'word' : 'character';
			let moves = {
				ArrowLeft: ['backward', granularity],
				ArrowRight: ['forward', granularity],
				ArrowUp: ['backward', line ? 'documentboundary' : 'line'],
				ArrowDown: ['forward', line ? 'documentboundary' : 'line'],
				Home: ['backward', 'lineboundary'],
				End: ['forward', 'lineboundary']
			};
			let key = event.key.length == 1 ? event.key.toLowerCase() : event.key;
			if (moves[key]) {
				selection.modify(event.shiftKey ? 'extend' : 'move', ...moves[key]);
			}
			else if (key == 'Backspace' || key == 'Delete') {
				this._record();
				if (selection.isCollapsed) {
					selection.modify('extend', key == 'Delete' ? 'forward' : 'backward', granularity);
				}
				this._deleteSelected();
			}
			// Shift-Enter is done with the comment, as in the multi-line
			// text fields
			else if (key == 'Enter' && event.shiftKey) {
				this.save().catch(e => Zotero.logError(e));
			}
			else if (key == 'Enter') {
				this._record();
				this._insertLineBreak();
			}
			else if (key == 'Escape') {
				this._cancel();
			}
			else if (mod && !event.altKey && key == 'z') {
				let [from, to] = event.shiftKey ? [this._redo, this._undo] : [this._undo, this._redo];
				if (from.length) {
					to.push(this._snapshot());
					this._restore(from.pop());
				}
			}
			else if (mod && !event.altKey && !event.shiftKey && ['b', 'i'].includes(key)) {
				this._format(key);
			}
			else {
				// Typed by the editor, and kept from the handlers above
				event.stopPropagation();
				return;
			}
			event.preventDefault();
			event.stopPropagation();
		};

		_handleBeforeInput = (event) => {
			// Undo and redo are done above; the editor's would go by a
			// history that doesn't know of what was deleted here
			if (event.inputType.startsWith('history')) {
				event.preventDefault();
				return;
			}
			if (!event.inputType.startsWith('format')) {
				this._record();
			}
			if (event.inputType.startsWith('delete')) {
				event.preventDefault();
				this._deleteSelected();
			}
			// What's selected goes before what's typed over it
			else if (event.inputType.startsWith('insert') && !window.getSelection().isCollapsed) {
				this._deleteSelected();
			}
		};

		// Pasted with the formats a comment has, and none of the others of
		// where it's from
		_handlePaste = (event) => {
			event.preventDefault();
			let html = this._formatted ? event.clipboardData?.getData('text/html') : '';
			let pasted = html ? AnnotationComment.fromHTML(html) : null;
			if (!pasted?.hasChildNodes()) {
				pasted = event.clipboardData?.getData('text/plain');
			}
			if (!pasted) {
				return;
			}
			this._record();
			this._insert(pasted);
		};

		// Copied and cut with its formats; in text kept as typed, the
		// platform would copy the text alone
		_handleCopy = (event) => {
			let selected = this._getSelected();
			if (!selected) {
				return;
			}
			event.preventDefault();
			event.clipboardData.setData('text/html', selected.html);
			event.clipboardData.setData('text/plain', selected.text);
			if (event.type == 'cut') {
				this._record();
				this._deleteSelected();
			}
		};
	}

	customElements.define('annotation-comment', AnnotationComment);
}
