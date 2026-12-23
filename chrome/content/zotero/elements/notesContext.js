/*
	***** BEGIN LICENSE BLOCK *****
	
	Copyright © 2024 Corporation for Digital Scholarship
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
	class NotesContext extends XULElementBase {
		content = MozXULElement.parseXULToFragment(`
			<deck class="context-node" flex="1" selectedIndex="0">
				<vbox class="zotero-context-notes-list" flex="1">
					<hbox style="display: flex;">
						<vbox style="flex: 1;">
							<search-textbox data-l10n-id="context-notes-search" data-l10n-attrs="placeholder"
								style="margin: 6px 8px 7px 8px;"
								type="search" timeout="250">
							</search-textbox>
						</vbox>
					</hbox>
					<vbox style="display: flex; min-width: 0; flex-direction: row;" flex="1">
						<html:div class="notes-list-container" tabindex="-1">
							<context-notes-list></context-notes-list>
						</html:div>
					</vbox>
				</vbox>
				<vbox class="zotero-context-note-container context-note-standalone">
					<vbox class="zotero-context-pane-editor-parent-line">
						<html:div class="parent-title-container">
							<toolbarbutton class="zotero-tb-note-return" tabindex="0" data-l10n-id="context-notes-return-button"></toolbarbutton>
							<html:div class="parent-title"></html:div>
						</html:div>
					</vbox>
					<html:div class="divider"></html:div>
				</vbox>
				<vbox class="zotero-context-note-container context-note-child">
					<vbox class="zotero-context-pane-editor-parent-line">
						<html:div class="parent-title-container">
							<toolbarbutton class="zotero-tb-note-return" tabindex="0" data-l10n-id="context-notes-return-button"></toolbarbutton>
							<html:div class="parent-title"></html:div>
						</html:div>
					</vbox>
					<html:div class="divider"></html:div>
					<deck class="zotero-context-pane-tab-notes-deck" flex="1"></deck>
				</vbox>
			</deck>
			
			<popupset>
				<menupopup class="context-pane-add-child-note-button-popup">
					<menuitem class="context-pane-add-child-note" label="&zotero.context.addChildNote;"/>
					<menuitem class="context-pane-add-child-note-from-annotations" label="&zotero.context.addChildNoteFromAnnotations;"/>
				</menupopup>
		
				<menupopup class="context-pane-add-standalone-note-button-popup">
					<menuitem class="context-pane-add-standalone-note" label="&zotero.context.addStandaloneNote;"/>
					<menuitem class="context-pane-add-standalone-note-from-annotations" label="&zotero.context.addStandaloneNoteFromAnnotations;"/>
				</menupopup>
				
				<menupopup class="context-pane-list-popup">
					<menuitem class="context-pane-list-show-in-library" label="&zotero.items.menu.showInLibrary;"/>
					<menuitem class="context-pane-list-open-in-new-tab" data-l10n-id="context-notes-open-in-new-tab"/>
					<menuitem class="context-pane-list-open-in-new-window" data-l10n-id="context-notes-open-in-new-window"/>
					<menuseparator/>
					<menuitem class="context-pane-list-move-to-trash" label="&zotero.general.moveToTrash;"/>
				</menupopup>
			</popupset>
		`, ['chrome://zotero/locale/zotero.dtd']);

		get editable() {
			return this._editable;
		}

		set editable(editable) {
			this._editable = editable;
			this.toggleAttribute('readonly', !editable);
		}

		get libraryID() {
			return Number(this.node.dataset.libraryId);
		}
		
		set libraryID(libraryID) {
			this.node.dataset.libraryId = libraryID;
			this.editable = Zotero.Libraries.get(libraryID).editable;
		}

		get selectedIndex() {
			return this.node.selectedIndex;
		}

		set selectedIndex(selectedIndex) {
			this.setAttribute("selectedIndex", selectedIndex);
			this.node.selectedIndex = selectedIndex;
		}

		get selectedPanel() {
			return this.node.selectedPanel;
		}

		set selectedPanel(selectedPanel) {
			this.node.selectedPanel = selectedPanel;
		}

		get mode() {
			return ["notesList", "standaloneNote", "childNote"][this.node.selectedIndex];
		}

		set mode(mode) {
			let modeMap = {
				notesList: "0",
				standaloneNote: "1",
				childNote: "2",
			};
			if (!(mode in modeMap)) {
				throw new Error(`NotesContext.mode must be one of ["notesList", "standaloneNote", "childNote"], but got ${mode}`);
			}
			// fx115: setting attribute doesn't work
			this.node.selectedIndex = modeMap[mode];
		}

		static get observedAttributes() {
			return ['selectedIndex'];
		}

		attributeChangedCallback(name, oldValue, newValue) {
			switch (name) {
				case 'selectedIndex':
					this.node.selectedIndex = newValue;
					break;
			}
		}

		update = Zotero.Utilities.throttle(this._updateNotesList, 1000, { leading: false });

		cachedNotes = [];

		affectedIDs = new Set();

		init() {
			this.node = this.querySelector(".context-node");
			this.notesList = this.querySelector("context-notes-list");
			this.standaloneNoteContainer = this.querySelector('.context-note-standalone');
			this.tabNotesDeck = this.querySelector('.zotero-context-pane-tab-notes-deck');
			this.input = this.querySelector("search-textbox");
			this.input.addEventListener('command', () => {
				this.notesList.expanded = false;
				this._updateNotesList();
			});

			this._initNotesList();
			this._initNoteEditor();
		}

		focus() {
			if (this.mode == "notesList") {
				this.input.focus();
				return true;
			}
			else {
				this._getCurrentEditor()?.focusFirst();
				return true;
			}
		}

		_initNotesList() {
			this.notesList.addEventListener('note-click', (event) => {
				let { id } = event.detail;
				let item = Zotero.Items.get(id);
				if (item) {
					this._setPinnedNote(item);
				}
			});
			this.notesList.addEventListener('note-contextmenu', (event) => {
				let { id, screenX, screenY } = event.detail;
				let item = Zotero.Items.get(id);
				if (item) {
					this.querySelector('.context-pane-list-move-to-trash').toggleAttribute('disabled', !this.editable);
					let popup = this.querySelector('.context-pane-list-popup');
					popup.dataset.itemId = id;
					popup.openPopupAtScreen(screenX, screenY, true);
				}
			});
			let addChildNotePopup = this.querySelector('.context-pane-add-child-note-button-popup');
			addChildNotePopup.addEventListener("command", (event) => {
				this._handleAddChildNotePopupClick(event);
			});
			this.notesList.addEventListener('add-child', (event) => {
				this.querySelector('.context-pane-add-child-note').toggleAttribute('disabled', !this.editable);
				this.querySelector('.context-pane-add-child-note-from-annotations').toggleAttribute('disabled', !this.editable);
				Zotero.MenuManager.updateMenuPopup(addChildNotePopup, "notesPane/addItemNote", {
					event: undefined,
					getContext: () => {
						let ret = {
							items: [this._getCurrentAttachment()],
						};
						if (typeof Zotero_Tabs !== 'undefined') {
							let { id, type, subType } = Zotero_Tabs.getTabInfo();
							ret.tabID = id;
							ret.tabType = type;
							ret.tabSubType = subType;
						}
						return ret;
					}
				});
				addChildNotePopup.openPopup(event.detail.button, 'after_end');
			});
			let addStandaloneNotePopup = this.querySelector('.context-pane-add-standalone-note-button-popup');
			addStandaloneNotePopup.addEventListener("command", (event) => {
				this._handleAddStandaloneNotePopupClick(event);
			});
			this.notesList.addEventListener('add-standalone', (event) => {
				this.querySelector('.context-pane-add-standalone-note').toggleAttribute('disabled', !this.editable);
				this.querySelector('.context-pane-add-standalone-note-from-annotations').toggleAttribute('disabled', !this.editable);
				Zotero.MenuManager.updateMenuPopup(addStandaloneNotePopup, "notesPane/addStandaloneNote", {
					event: undefined,
					getContext: () => {
						let ret = {
							items: [this._getCurrentAttachment()],
						};
						if (typeof Zotero_Tabs !== 'undefined') {
							let { id, type, subType } = Zotero_Tabs.getTabInfo();
							ret.tabID = id;
							ret.tabType = type;
							ret.tabSubType = subType;
						}
						return ret;
					}
				});
				addStandaloneNotePopup.openPopup(event.detail.button, 'after_end');
			});
			let listPopup = this.querySelector('.context-pane-list-popup');
			listPopup.addEventListener('command', (event) => {
				let id = parseInt(event.currentTarget.dataset.itemId);
				this._handleListPopupCommand(id, event);
			});
		}

		_initNoteEditor() {
			this.querySelectorAll(".zotero-tb-note-return").forEach(
				btn => btn.addEventListener("command", this._handleNoteEditorReturn));
		}

		async _createNoteFromAnnotations(child) {
			let attachment = this._getCurrentAttachment();
			if (!attachment) {
				return;
			}
			let annotations = attachment.getAnnotations().filter(x => x.annotationType != 'ink');
			if (!annotations.length) {
				return;
			}
			let note = await Zotero.EditorInstance.createNoteFromAnnotations(
				annotations,
				{
					parentID: child && attachment.parentID
				}
			);

			ZoteroContextPane.updateAddToNote();

			this.input.value = '';
			this._updateNotesList();

			this._setPinnedNote(note);
		}

		_createNote(child) {
			this.mode = "standaloneNote";
			let item = new Zotero.Item('note');
			item.libraryID = this.libraryID;
			if (child) {
				let attachment = this._getCurrentAttachment();
				if (!attachment) {
					return;
				}
				item.parentID = attachment.parentID;
			}
			this._setPinnedNote(item);
			ZoteroContextPane.updateAddToNote();
			
			this.input.value = '';
			this._updateNotesList();
		}

		_isNotesListVisible() {
			let splitter = ZoteroContextPane.splitter;
			
			return !Zotero_Tabs.selectedIsLibrary
				&& ZoteroContextPane.context.mode == "notes"
				&& this.mode == "notesList"
				&& splitter.getAttribute('state') != 'collapsed';
		}

		_getCurrentEditor() {
			let splitter = ZoteroContextPane.splitter;
			if (splitter.getAttribute('state') == 'collapsed' || ZoteroContextPane.context.mode != "notes") return null;
			switch (this.mode) {
				case "childNote": {
					return this.tabNotesDeck.selectedPanel?.querySelector("note-editor");
				}
				case "standaloneNote": {
					return this.standaloneEditor;
				}
				case "notesList":
				default: {
					return null;
				}
			}
		}

		_getCurrentAttachment() {
			let reader = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID);
			if (reader) {
				return Zotero.Items.get(reader.itemID);
			}
			return null;
		}

		_setPinnedNote(item) {
			let isChild = false;
			let reader = Zotero.Reader.getByTabID(Zotero_Tabs.selectedID);
			if (reader) {
				let attachment = Zotero.Items.get(reader.itemID);
				if (attachment.parentItemID == item.parentItemID) {
					isChild = true;
				}
			}

			let editor;

			if (isChild) {
				let vbox = document.createXULElement('vbox');
				vbox.setAttribute('data-tab-id', Zotero_Tabs.selectedID);
				vbox.style.display = 'flex';

				editor = document.createXULElement('note-editor');
				editor.style.flex = "1";

				vbox.append(editor);

				this.tabNotesDeck.append(vbox);

				this.mode = "childNote";
				this.tabNotesDeck.selectedIndex = this.tabNotesDeck.children.length - 1;
			}
			else {
				// Try to reuse existing editor
				if (this.standaloneEditor) {
					editor = this.standaloneEditor;
				}
				else {
					editor = document.createXULElement('note-editor');
					editor.classList.add("zotero-context-pane-pinned-note");
					editor.style.flex = "1";

					this.standaloneNoteContainer.append(editor);
					this.standaloneEditor = editor;
				}
				this.mode = "standaloneNote";
			}

			editor.mode = this.editable ? 'edit' : 'view';
			editor.item = item;
			editor.parentItem = null;
			editor.focus();

			this.updatePinnedNoteTitle();
			ZoteroContextPane.updateAddToNote();
		}

		updatePinnedNoteTitle() {
			let item = this._getCurrentEditor()?.item;
			let title = this.selectedPanel?.querySelector('.parent-title');
			let parentItem = item.parentItem;
			title.textContent = parentItem?.getDisplayTitle() || '';
		}

		updateNotesListFromCache() {
			this._updateNotesList(true);
		}


		switchToTab(tabID) {
			if (ZoteroContextPane.context.mode !== "notes") {
				return;
			}
			// Use childNote if find one
			let childNoteContainer = this.tabNotesDeck.querySelector(`:scope > [data-tab-id=${tabID}]`);
			if (childNoteContainer) {
				this.tabNotesDeck.selectedPanel = childNoteContainer;
				this.mode = "childNote";
				this.updatePinnedNoteTitle();
			}
			// Use standalone note if find one
			else if (this.standaloneEditor) {
				this.mode = "standaloneNote";
			}
			// Otherwise, show notes list
			else {
				this.mode = "notesList";
			}
			ZoteroContextPane.updateAddToNote();
		}

		/**
		 * Get the beginning of a note as plain text
		 *
		 * Parsing a long note is slow, so try just the beginning of the HTML first, and parse the
		 * whole note only if that doesn't contain enough text (e.g., due to long citation data)
		 *
		 * @param {String} html
		 * @param {Number} length
		 * @return {String}
		 */
		_getTextStart(html, length) {
			let getText = str => Zotero.Utilities.unescapeHTML(str).trim();
			let maxHTMLLength = length * 10;
			if (html.length > maxHTMLLength) {
				let text = getText(html.slice(0, maxHTMLLength));
				// Ignore the end of the text, since the HTML might have been cut off within an entity
				if (text.length >= length + 100) {
					return text.slice(0, length);
				}
			}
			return getText(html).slice(0, length);
		}

		async _updateNotesList(useCached) {
			let query = this.input.value;
			let notes;
			
			// If nothing has been cached yet, this has to load all notes
			useCached = useCached && !!this.cachedNotes.length;
			
			// Calls itself and debounces until notes list becomes
			// visible, and then updates
			if (!useCached && !this._isNotesListVisible()) {
				this.update();
				return;
			}
			
			if (useCached) {
				notes = this.cachedNotes;
			}
			else {
				await Zotero.Schema.schemaUpdatePromise;
				let s = new Zotero.Search();
				s.addCondition('libraryID', 'is', this.libraryID);
				s.addCondition('itemType', 'is', 'note');
				if (query) {
					let parts = Zotero.SearchConditions.parseSearchString(query);
					for (let part of parts) {
						s.addCondition('note', 'contains', part.text);
					}
				}
				notes = await s.search();
				notes = Zotero.Items.get(notes);
				if (Zotero.Prefs.get('sortNotesChronologically.reader')) {
					notes.sort((a, b) => {
						a = a.dateModified;
						b = b.dateModified;
						return (a > b ? -1 : (a < b ? 1 : 0));
					});
				}
				else {
					let collation = Zotero.getLocaleCollation();
					notes.sort((a, b) => {
						let aTitle = Zotero.Items.getSortTitle(a.getNoteTitle());
						let bTitle = Zotero.Items.getSortTitle(b.getNoteTitle());
						return collation.compareString(1, aTitle, bTitle);
					});
				}
				
				let cachedNotesIndex = new Map();
				for (let cachedNote of this.cachedNotes) {
					cachedNotesIndex.set(cachedNote.id, cachedNote);
				}
				notes = notes.map((note) => {
					let parentItem = note.parentItem;
					// If neither note nor parent item is affected try to return the cached note
					if (!this.affectedIDs.has(note.id)
						&& (!parentItem || !this.affectedIDs.has(parentItem.id))) {
						let cachedNote = cachedNotesIndex.get(note.id);
						if (cachedNote) {
							return cachedNote;
						}
					}
					let text = this._getTextStart(note.note, 500);
					let parts = text.split('\n').map(x => x.trim()).filter(x => x.length);
					let title = parts[0] && parts[0].slice(0, Zotero.Notes.MAX_TITLE_LENGTH);
					let date = Zotero.Date.sqlToDate(note.dateModified, true);
					date = Zotero.Date.toFriendlyDate(date);
					
					return {
						id: note.id,
						title: title || Zotero.getString('pane.item.notes.untitled'),
						body: parts[1] || '',
						date,
						parentID: note.parentID,
						parentItemType: parentItem && parentItem.itemType,
						parentTitle: parentItem && parentItem.getDisplayTitle()
					};
				});
				this.cachedNotes = notes;
				this.affectedIDs = new Set();
			}

			let attachment = this._getCurrentAttachment();
			let parentID = attachment && attachment.parentID;
			this.notesList.hasParent = !!parentID;
			this.notesList.notes = notes.map(note => ({
				...note,
				isCurrentChild: parentID && note.parentID == parentID
			}));
		}

		_handleListPopupCommand(id, event) {
			switch (event.originalTarget.classList[0]) {
				case 'context-pane-list-show-in-library':
					ZoteroPane_Local.selectItem(id);
					Zotero_Tabs.selectLibraryTab();
					break;

				case 'context-pane-list-open-in-new-tab':
					ZoteroPane.openNote(id, { openInWindow: false });
					break;

				case 'context-pane-list-open-in-new-window':
					ZoteroPane.openNote(id, { openInWindow: true });
					break;

				case 'context-pane-list-move-to-trash':
					if (this.editable) {
						Zotero.Items.trashTx(id);
						this.cachedNotes = this.cachedNotes.filter(x => x.id != id);
						this._updateNotesList(true);
					}
					break;

				default:
			}
		}
		
		_handleAddChildNotePopupClick = (event) => {
			if (!this.editable) {
				return;
			}
			switch (event.originalTarget.classList[0]) {
				case 'context-pane-add-child-note':
					this._createNote(true);
					break;

				case 'context-pane-add-child-note-from-annotations':
					this._createNoteFromAnnotations(true);
					break;

				default:
			}
		};

		_handleAddStandaloneNotePopupClick = (event) => {
			if (!this.editable) {
				return;
			}
			switch (event.originalTarget.classList[0]) {
				case 'context-pane-add-standalone-note':
					this._createNote();
					break;

				case 'context-pane-add-standalone-note-from-annotations':
					this._createNoteFromAnnotations();
					break;

				default:
			}
		};

		_handleNoteEditorReturn = () => {
			let editor = this._getCurrentEditor();
			if (!editor) {
				return;
			}
			// Immediately save note content before vbox with note-editor iframe is destroyed below
			editor.saveSync();
			ZoteroContextPane.context.mode = "notes";

			switch (this.mode) {
				case "childNote": {
					this.tabNotesDeck.selectedPanel?.remove();
					break;
				}
				case "standaloneNote": {
					this.standaloneEditor?.remove();
					this.standaloneEditor = undefined;
					break;
				}
				default: {
					break;
				}
			}

			this.mode = "notesList";
			ZoteroContextPane.updateAddToNote();
		};
	}
	customElements.define("notes-context", NotesContext);
}
