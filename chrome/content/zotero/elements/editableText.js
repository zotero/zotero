/*
	***** BEGIN LICENSE BLOCK *****
	
	Copyright © 2020 Corporation for Digital Scholarship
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
	const { XPCOMUtils } = ChromeUtils.importESModule("resource://gre/modules/XPCOMUtils.sys.mjs");

	// The backgrounds marking a search's words in a field: the accent
	// highlight over the item pane's background, light and dark. The find
	// selection reads its colors as legacy HTML colors -- a hex triplet or a
	// name; rgb() and alpha come out as unrelated colors.
	const HIGHLIGHT_COLOR = '#f9ee79';
	const HIGHLIGHT_COLOR_DARK = '#4f4829';
	let darkScheme = window.matchMedia('(prefers-color-scheme: dark)');

	const lazy = {};
	XPCOMUtils.defineLazyPreferenceGetter(
		lazy,
		"BIDI_BROWSER_UI",
		"bidi.browser.ui",
		false
	);

	class EditableText extends XULElementBase {
		_input;

		_ignoredWindowInactiveBlur = false;
		
		_focusMousedownEvent = false;
		
		static observedAttributes = [
			'multiline',
			'readonly',
			'placeholder',
			'aria-label',
			'aria-labelledby',
			'value',
			'nowrap',
			'autocomplete',
			'min-lines',
			'max-lines',
			'dir'
		];
		
		static get _textMeasurementSpan() {
			let span = document.createElement('span');
			span.style.position = 'absolute';
			span.style.visibility = 'hidden';
			span.style.whiteSpace = 'pre';
			document.documentElement.append(span);

			window.addEventListener('unload', () => {
				span.remove();
			});

			// Replace the getter with a value
			Object.defineProperty(this, '_textMeasurementSpan', {
				value: span
			});
			return span;
		}

		/**
		 * A single ResizeObserver shared by every EditableText in the document.
		 * When inputs resize, recompute the 'overflowing' state for all affected
		 * fields at once, batching layout reads before writes:
		 * toggling 'overflowing' makes the layout dirty, and measuring the width
		 * requires a clean layout, so interleaving the two would force a reflow
		 * per measurement, which adds up to multiple seconds of layout
		 * calculations on outlier items with thousands of creators.
		 *
		 * See {@link #batchSizeToContent()}.
		 */
		static _resizeObserver = new ResizeObserver((entries) => {
			let editableTexts = entries
				.map(entry => entry.target.closest('editable-text'))
				.filter(editableText => editableText?._input);
			// Read phase: measure everything first
			let overflowing = editableTexts.map(editableText => editableText._isOverflowing());
			// Write phase: apply the class changes in one batch
			for (let i = 0; i < editableTexts.length; i++) {
				editableTexts[i].classList.toggle('overflowing', overflowing[i]);
			}
		});

		get noWrap() {
			return this.hasAttribute('nowrap');
		}
		
		set noWrap(noWrap) {
			this.toggleAttribute('nowrap', noWrap);
		}

		get minLines() {
			return this.getAttribute('min-lines') || 0;
		}

		get maxLines() {
			return this.getAttribute('max-lines') || 0;
		}

		get multiline() {
			return this.hasAttribute('multiline');
		}
		
		set multiline(multiline) {
			this.toggleAttribute('multiline', multiline);
		}
		
		get readOnly() {
			return this.hasAttribute('readonly');
		}
		
		set readOnly(readOnly) {
			this.toggleAttribute('readonly', readOnly);
		}

		get placeholder() {
			return this.getAttribute('placeholder') || '';
		}
		
		set placeholder(placeholder) {
			this.setAttribute('placeholder', placeholder || '');
		}
		
		get ariaLabel() {
			return this.getAttribute('aria-label') || '';
		}

		get ariaLabelledBy() {
			return this.getAttribute('aria-labelledby') || '';
		}
		
		set ariaLabel(ariaLabel) {
			this.setAttribute('aria-label', ariaLabel);
		}
		
		get value() {
			return this.getAttribute('value') || '';
		}
		
		set value(value) {
			this.setAttribute('value', value || '');
		}
		
		get values() {
			return this._values ? this._values : [this.value];
		}
		
		set values(values) {
			this._values = values;
		}
		
		get initialValue() {
			return this._input?.dataset.initialValue ?? '';
		}
		
		set initialValue(initialValue) {
			this._input.dataset.initialValue = initialValue ?? '';
		}
		
		get autocomplete() {
			let val = this.getAttribute('autocomplete');
			try {
				let props = JSON.parse(val);
				if (typeof props === 'object') {
					return props;
				}
			}
			catch {
				// Ignore
			}
			return null;
		}
		
		set autocomplete(val) {
			if (val) {
				this.setAttribute('autocomplete', JSON.stringify(val));
			}
			else {
				this.removeAttribute('autocomplete');
			}
		}
		
		get dir() {
			return this.getAttribute('dir');
		}
		
		set dir(dir) {
			this.setAttribute('dir', dir);
		}
		
		get ref() {
			return this._input;
		}

		/**
		 * Words to mark in the text while it isn't being edited, as
		 * Zotero.Lexical.findHighlightRanges() takes them, or null for none
		 */
		get highlightTerms() {
			return this._highlightTerms ?? null;
		}

		set highlightTerms(terms) {
			this._highlightTerms = terms?.length ? terms : null;
			this._applyHighlights();
		}

		get multipleValues() {
			return this.hasAttribute('multiple-values');
		}
		
		set multipleValues(multipleValues) {
			this.toggleAttribute('multiple-values', !!multipleValues);
		}
		
		// true if the value is unchanged since the last blur event. Relevant for batch editing.
		get cancelled() {
			return this.hasAttribute('cancelled');
		}

		set cancelled(cancelled) {
			this.toggleAttribute('cancelled', !!cancelled);
		}

		_resetTextDirection() {
			this._input?.removeAttribute('dir');
		}
		
		_getContentWidth() {
			let span = this.constructor._textMeasurementSpan;
			let { font, paddingLeft, paddingRight, borderLeftWidth, borderRightWidth } = getComputedStyle(this._input);
			span.style.font = font;
			span.textContent = this.value || this.placeholder;
			return span.getBoundingClientRect().width
				+ parseFloat(paddingLeft)
				+ parseFloat(paddingRight)
				+ parseFloat(borderLeftWidth)
				+ parseFloat(borderRightWidth);
		}
		
		sizeToContent = () => {
			this.style.maxWidth = this._getContentWidth() + 'px';
		};

		/**
		 * Size multiple elements to their content in a single batch.
		 *
		 * sizeToContent() reads layout and then updates layout styles.
		 * Calling it once per element interleaves those reads and writes,
		 * forcing a full synchronous reflow on every call. That's extremely
		 * slow, especially if it occurs in a loop that also adds new elements
		 * to the DOM on each iteration, as in the InfoBox.
		 * Measuring everything first and only then applying the widths collapses
		 * that to a single reflow regardless of how many elements are sized.
		 *
		 * @param {EditableText[]} elements
		 */
		static batchSizeToContent(elements) {
			elements = [...elements];
			let widths = elements.map(el => el._getContentWidth());
			for (let i = 0; i < elements.length; i++) {
				elements[i].style.maxWidth = widths[i] + 'px';
			}
		}
		
		attributeChangedCallback(name) {
			if (name === 'value' || name === 'dir') {
				this._resetTextDirection();
			}
			this.render();
		}

		init() {
			darkScheme.addEventListener('change', this._handleSchemeChange);
			this.render();
		}

		destroy() {
			darkScheme.removeEventListener('change', this._handleSchemeChange);
			// Stop the shared observer from holding a reference to our input
			if (this._input) {
				EditableText._resizeObserver.unobserve(this._input);
			}
			if (this._highlightFrame) {
				cancelAnimationFrame(this._highlightFrame);
				this._highlightFrame = null;
			}
		}

		render() {
			let autocompleteParams = this.autocomplete;
			let autocompleteEnabled = !this.multiline && !!autocompleteParams;
			if (!this._input
					|| (this._input.hasAttribute('autocomplete')) !== autocompleteEnabled
					|| this._input.tagName !== (this.noWrap ? 'input' : 'textarea')) {
				let input;
				let inputTagName = this.noWrap ? 'input' : 'textarea';
				if (autocompleteEnabled) {
					input = document.createElement(inputTagName, { is: `autocomplete-${inputTagName}` });
				}
				else {
					input = document.createElement(inputTagName);
				}
				input.rows = 1;
				input.classList.add('input');
				input.toggleAttribute("no-native", true);
				input.addEventListener('input', this._handleInput);
				input.addEventListener('change', this._handleChange);
				input.addEventListener('focus', this._handleFocus);
				input.addEventListener('blur', this._handleBlur);
				input.addEventListener('keydown', this._handleKeyDown);
				input.addEventListener('mousedown', this._handleMouseDown);
				input.addEventListener('dragover', this._handleDragOver);
				input.addEventListener('drop', this._handleDrop);
				if (autocompleteEnabled) {
					// Even through this may run multiple times on editable-text, the listener
					// is added only once because we pass the reference to the same exact function.
					this.addEventListener('keydown', this._captureAutocompleteKeydown, true);
				}
				else {
					this.removeEventListener('keydown', this._captureAutocompleteKeydown, true);
				}
				
				let oldInput = this._input;
				let focused = this.focused;
				let selectionStart = this._input?.selectionStart;
				let selectionEnd = this._input?.selectionEnd;
				let selectionDirection = this._input?.selectionDirection;
				
				if (focused) {
					input.dataset.initialValue = this._input?.dataset.initialValue;
				}
				if (this._input) {
					this._input.replaceWith(input);
				}
				else {
					this.append(input);
				}
				this._input = input;
				
				if (focused) {
					this._input.focus();
				}
				if (selectionStart !== undefined && selectionEnd !== undefined) {
					this._input.setSelectionRange(selectionStart, selectionEnd, selectionDirection);
				}
				
				if (oldInput) {
					EditableText._resizeObserver.unobserve(oldInput);
				}
				// Only nowrap fields can overflow horizontally; textareas wrap
				if (this.noWrap) {
					EditableText._resizeObserver.observe(this._input);
				}
			}
			this._input.readOnly = this.readOnly;
			this._input.removeAttribute('tabindex');
			// Read-only multiple-values fields are focusable (for keyboard access) but
			// can't be edited, so keep their "Multiple" placeholder visible while focused.
			// Editable fields clear it on focus (see _handleFocus), so don't reset it here.
			if (!(this.multipleValues && this.focused && !this.readOnly)) {
				this._input.placeholder = this.placeholder;
			}

			if (this._input.tagName == "textarea") {
				// Reset to initial state
				this.style.removeProperty("--min-visible-lines");
				this.style.removeProperty("--max-visible-lines");
				// Set how tall the textarea can/must be
				if (this.minLines > 0) {
					this.style.setProperty("--min-visible-lines", this.minLines);
				}
				if (this.maxLines > 0) {
					this.style.setProperty("--max-visible-lines", this.maxLines);
				}
				
				// Calculate line-height in ems so we don't need to recalculate if font-size changes
				// TODO: Revisit once we can use the css 'lh' unit (fx >=120)
				let { lineHeight, fontSize } = getComputedStyle(this._input);
				let lineHeightRelative = parseFloat(lineHeight) / parseFloat(fontSize);
				if (isNaN(lineHeightRelative)) {
					this.style.setProperty('--line-height', '2ex');
				}
				else {
					this.style.setProperty('--line-height', lineHeightRelative + 'em');
				}
			}

			if (this.ariaLabel.length) {
				this._input.setAttribute('aria-label', this.ariaLabel);
			}
			if (this.ariaLabelledBy.length) {
				this._input.setAttribute('aria-labelledby', this.ariaLabelledBy);
			}
			this._input.value = this.value;
			
			// The actual input node can disappear if the component is moved
			if (this.childElementCount == 0) {
				this.replaceChildren(this._input);
			}

			if (autocompleteEnabled) {
				this._input.setAttribute('autocomplete', 'on');
				this._input.setAttribute('autocompletepopup', autocompleteParams.popup || '');
				this._input.setAttribute('autocompletesearch', autocompleteParams.search || '');
				delete autocompleteParams.popup;
				delete autocompleteParams.search;
				Object.assign(this._input, autocompleteParams);
				
				this._input.onTextEntered = () => {
					if (this.onTextEntered) {
						return this.onTextEntered();
					}
					return false;
				};
			}

			// Set text direction automatically if user has enabled bidi utilities
			if ((!this._input.dir || this._input.dir === 'auto') && lazy.BIDI_BROWSER_UI) {
				// If we haven't already guessed (or been given) a direction,
				// see if we can guess from the text
				if (!this.dir) {
					switch (window.windowUtils.getDirectionFromText(this._input.value)) {
						case Ci.nsIDOMWindowUtils.DIRECTION_RTL:
							this.dir = 'rtl';
							break;
						case Ci.nsIDOMWindowUtils.DIRECTION_LTR:
							this.dir = 'ltr';
							break;
						case Ci.nsIDOMWindowUtils.DIRECTION_NOT_SET:
						default:
							this.dir = 'auto';
							break;
					}
				}
				// If all we have is 'auto' but the input has no text, use the
				// app locale
				if (this.dir === 'auto' && !this._input.value) {
					this._input.dir = Zotero.dir;
				}
				// Otherwise, use the direction we guessed/were given
				else {
					this._input.dir = this.dir;
				}
			}

			// The value or the input itself may have changed
			this._applyHighlights();
		}
		
		_handleInput = () => {
			if (!this.multiline) {
				this._input.value = this._input.value.replace(/\n/g, ' ');
			}
			this.setAttribute('value', this._input.value);
		};
		
		_handleChange = (event) => {
			if (Services.focus.activeWindow !== window) {
				event.stopPropagation();
			}
			this.setAttribute('value', this._input.value);
		};
		
		_handleFocus = () => {
			// If the last blur was ignored because it was caused by the window becoming inactive,
			// ignore this focus event as well
			if (this._ignoredWindowInactiveBlur) {
				this._ignoredWindowInactiveBlur = false;
				return;
			}
			
			this.cancelled = false;
			this._clearValue = false;

			let valueBeforeFocus = this.value;
			this.dispatchEvent(new CustomEvent('focus'));
			let valueAfterFocus = this.value;
			this.classList.add("focused");
			this._applyHighlights();

			// Select all text if focused via keyboard
			if (!this._focusMousedownEvent) {
				this.select();
			}
			// Fix the cursor position if value or text alignment changed on mouse focus
			else if (valueBeforeFocus !== valueAfterFocus || getComputedStyle(this._input).direction !== Zotero.dir) {
				let pos = document.caretPositionFromPoint(this._focusMousedownEvent.clientX, this._focusMousedownEvent.clientY);
				if (pos.offsetNode === this._input) {
					this._input.selectionStart = this._input.selectionEnd = pos.offset;
				}
			}

			if (!('initialValue' in this._input.dataset)) {
				this._input.dataset.initialValue = this.value;
			}
			
			if (this.multipleValues) {
				if (!this.readOnly) {
					this._input.placeholder = '';
				}
				this._input.value = '';
				if (this._input.mController) {
					this._input.mController.startSearch("");
				}
			}
		};
		
		_handleBlur = () => {
			// Ignore this blur if it was caused by the window becoming inactive (see above)
			if (Services.focus.activeWindow !== window) {
				this._ignoredWindowInactiveBlur = true;
				return;
			}

			if (this.multipleValues) {
				if (this.cancelled || (this._input.value === '' && !this._clearValue)) {
					this.value = '';
					this.placeholder = Zotero.getString('item-pane-batch-editing-multiple-values-placeholder');
					this.cancelled = true;
				}
			}
			
			this.dispatchEvent(new Event('blur'));
			this._resetStateAfterBlur();
		};
		
		_resetStateAfterBlur() {
			this._ignoredWindowInactiveBlur = false;
			this._clearValue = false;
			this._focusMousedownEvent = null;
			this.classList.remove('focused');
			this._input.scrollLeft = 0;
			this._input.setSelectionRange(0, 0);
			delete this._input.dataset.initialValue;
			this._applyHighlights();
		}

		_handleKeyDown = (event) => {
			if (event.key === 'Enter') {
				if (this.multiline === event.shiftKey) {
					event.preventDefault();
					this._input.blur();
				}
				// Do not let out shift-enter event on multiline, since it should never do
				// anything but add a linebreak to textarea
				if (this.multiline && !event.shiftKey) {
					event.stopPropagation();
				}
			}
			else if (event.key === 'Escape') {
				if (this.multipleValues) {
					this.cancelled = true;
				}
				else {
					let initialValue = this._input.dataset.initialValue ?? '';
					this.setAttribute('value', initialValue);
					this._input.value = initialValue;
				}
				this._input.blur();
			}
		};

		_captureAutocompleteKeydown = (event) => {
			// On Enter or Escape, mozilla stops propagation of the event which may interfere with out handling
			// of the focus. E.g. the event should be allowed to reach itemDetails from itemBox so that focus
			// can be moved to the itemTree or the reader.
			// https://searchfox.org/mozilla-central/source/toolkit/content/widgets/autocomplete-input.js#564
			// To avoid it, capture Enter and Escape keydown events and handle them without stopping propagation.
			if (this._input.autocomplete !== "on" || !["Enter", "Escape"].includes(event.key)) return;
			event.preventDefault();
			if (event.key == "Enter") {
				this._input.handleEnter();
			}
			else if (event.key == "Escape") {
				this._input.mController.handleEscape();
			}
		};
		
		_handleMouseDown = (event) => {
			// Prevent a right-click from focusing the input when unfocused
			if (event.button === 2 && document.activeElement !== this._input) {
				event.preventDefault();
			}
			else {
				this._focusMousedownEvent = event;
			}
		};
		
		_handleDragOver = (event) => {
			// If the input is not focused, override the default drop behavior
			if ((document.activeElement !== this._input || Services.focus.activeWindow !== window)
					&& !this.readOnly
					&& event.dataTransfer.getData('text/plain')) {
				event.preventDefault();
				event.dataTransfer.dropEffect = 'copy';
			}
		};
		
		_handleDrop = (event) => {
			// If the input is not focused, replace its entire value with the dropped text
			// Otherwise, the normal drop effect takes place and the text is inserted at the cursor
			if ((document.activeElement !== this._input || Services.focus.activeWindow !== window)
					&& !this.readOnly
					&& event.dataTransfer.getData('text/plain')) {
				event.preventDefault();
				document.activeElement?.blur();
				// Wait a tick to work around an apparent Firefox bug where the cursor stays inside the old
				// input even though the new input becomes visually focused
				setTimeout(() => {
					this.focus();
					this._input.value = event.dataTransfer.getData('text/plain');
					this._handleInput();
				});
			}
		};
		
		// Mark the highlight terms in the input's text, or clear the marks
		// while the field is being edited. Marks go through the input's own
		// editor as its find selection, the one thing that paints inside a
		// text control, where document markup can't reach. Accessing the
		// editor creates it, so a field with nothing to mark, that never had
		// marks, is left alone.
		//
		// Deferred a frame: a field marked while its box is still being laid
		// out -- the info box builds its table as a block and turns it back
		// into a grid -- gets a new editor when the frames settle, and marks
		// put on the old one go with it.
		_applyHighlights() {
			if (!this._input || (!this._highlightTerms && !this._highlighted)
					|| this._highlightFrame) {
				return;
			}
			this._highlightFrame = requestAnimationFrame(() => {
				this._highlightFrame = null;
				this._applyHighlightsNow();
			});
		}

		// The marks take their color when made, so they're made again
		_handleSchemeChange = () => {
			this._applyHighlights();
		};

		_applyHighlightsNow() {
			if (!this._input || (!this._highlightTerms && !this._highlighted)) {
				return;
			}
			let editor = this._input.editor;
			let controller = editor?.selectionController;
			let selection;
			try {
				selection = controller?.getSelection(Ci.nsISelectionController.SELECTION_FIND);
			}
			catch {
				// Not laid out yet: marked on its next render
			}
			if (!selection) {
				return;
			}
			selection.removeAllRanges();
			this._highlighted = false;
			if (this._highlightTerms && !this.focused) {
				// The editor keeps the value in text nodes under its root
				let nodes = [];
				let text = '';
				let walker = document.createTreeWalker(editor.rootElement, NodeFilter.SHOW_TEXT);
				for (let node = walker.nextNode(); node; node = walker.nextNode()) {
					nodes.push({ node, start: text.length });
					text += node.data;
				}
				for (let [start, end] of Zotero.Lexical.findHighlightRanges(this._highlightTerms, text)) {
					let entry = nodes.findLast(entry => entry.start <= start);
					if (!entry) {
						continue;
					}
					let range = document.createRange();
					range.setStart(entry.node, start - entry.start);
					range.setEnd(entry.node, Math.min(end - entry.start, entry.node.data.length));
					selection.addRange(range);
					this._highlighted = true;
				}
				if (this._highlighted) {
					let color = darkScheme.matches ? HIGHLIGHT_COLOR_DARK : HIGHLIGHT_COLOR;
					selection.setColors('currentColor', color, 'currentColor', color);
				}
			}
			controller.repaintSelection(Ci.nsISelectionController.SELECTION_FIND);
		}

		_isOverflowing() {
			// Very small floating-point-error allowance
			const EPSILON = 0.001;
			return (
				// We're overflowing if the field can scroll at least a pixel
				this._input.scrollLeftMax > 0
				// But sometimes it can scroll a *sub*pixel, and every single
				// scroll size-related method, including privileged JS hacks,
				// rounds scroll-related values to the nearest int.
				// If integer math puts us within a pixel of overflow,
				// rerun the calculations using exact floating-point values
				|| (
					Math.abs(this._input.scrollWidth - this._input.clientWidth) <= 1
					&& this._getContentWidth() > this._input.getBoundingClientRect().width + EPSILON
				)
			);
		}

		focus(options) {
			// If the window isn't active, the focus event won't fire yet,
			// so store the initial value now
			if (this._input && Services.focus.activeWindow !== window && !('initialValue' in this._input.dataset)) {
				this._input.dataset.initialValue = this._input.value;
			}
			this._input?.focus(options);
		}
		
		blur() {
			this._input?.blur();
			
			// This is a programmatic blur, so reset our state even if the
			// window is inactive
			this._resetStateAfterBlur();
		}
		
		get focused() {
			return this._input && document.activeElement === this._input;
		}
		
		select() {
			this._input.setSelectionRange(0, this._input.value.length, "backward");
		}
	}
	customElements.define("editable-text", EditableText);
	
	document.addEventListener('contextmenu', (event) => {
		if (event.defaultPrevented
				|| !event.target.closest('editable-text')
				|| document.activeElement && event.target.contains(document.activeElement)) {
			return;
		}
		
		event.preventDefault();
		
		let editableText = event.target.closest('editable-text');
		let menupopup = document.getElementById('zotero-editable-text-menu');
		if (!menupopup) {
			menupopup = document.createXULElement('menupopup');
			menupopup.id = 'zotero-editable-text-menu';
			
			let popupset = document.querySelector('popupset');
			if (!popupset) {
				popupset = document.createXULElement('popupset');
				document.documentElement.append(popupset);
			}
			popupset.append(menupopup);
		}

		menupopup.addEventListener('popupshowing', () => {
			Zotero.Utilities.Internal.updateEditContextMenu(menupopup, editableText);
		}, { once: true });
		menupopup.openPopupAtScreen(event.screenX + 1, event.screenY + 1, true);
	});
}
