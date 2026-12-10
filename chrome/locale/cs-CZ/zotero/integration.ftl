integration-docPrefs-window =
    .title = { -app-name } - Předvolby dokumentů
integration-addEditCitation-window =
    .title = { -app-name } - Přidat/upravit citaci
integration-editBibliography-window =
    .title = { -app-name } - Upravit bibliografii
integration-editBibliography-add-button =
    .aria-label = { general-add }
integration-editBibliography-remove-button =
    .aria-label = { general-remove }
integration-editBibliography-editor =
    .aria-label = Upravit odkaz
-integration-editBibliography-include-uncited = Chcete-li do bibliografie zahrnout necitovanou položku, vyberte ji v seznamu položek a stiskněte tlačítko { general-add }.
-integration-editBibliography-exclude-cited = Citovanou položku můžete také vyloučit tak, že ji vyberete ze seznamu odkazů a stisknete tlačítko { general-remove }.
-integration-editBibliography-edit-reference = Chcete-li změnit formátování odkazu, použijte textový editor.
integration-editBibliography-wrapper =
    .aria-label = Dialog Upravit bibliografii
    .aria-description =
        { -integration-editBibliography-include-uncited }
        { -integration-editBibliography-exclude-cited }
        { -integration-editBibliography-edit-reference }
integration-citationDialog = Citation Dialog
integration-citationDialog-section-open = Open Documents ({ $count })
integration-citationDialog-section-selected = Selected Items ({ $count }/{ $total })
integration-citationDialog-section-selectedAnnotations = Selected Annotations
integration-citationDialog-section-selectedItems = Vybrané položky
integration-citationDialog-section-cited =
    { $count ->
        [0] Cited Items
       *[other] Cited Items ({ $count })
    }
integration-citationDialog-details-suffix = Suffix
integration-citationDialog-details-prefix = Prefix
integration-citationDialog-details-suppressAuthor = Vynechat autora
integration-citationDialog-details-locator-info = Tip: You can also type page numbers and other locators directly into the main field. <a data-l10n-name="docs-link">Learn more</a>
integration-citationDialog-details-includeComments = Include Comments
integration-citationDialog-details-remove = { general-remove }
integration-citationDialog-details-done =
    .label = { general-done }
integration-citationDialog-details-showInLibrary = { general-show-in-library }
integration-citationDialog-settings-title = Citation Settings
integration-citationDialog-lib-message-citation =
    { $search ->
        [true] No selected, open, or cited items match the current search
       *[other] No selected or open items
    }
integration-citationDialog-lib-message-add-note =
    { $search ->
        [true] No selected or open notes match the current search
       *[other] No selected or open notes
    }
integration-citationDialog-lib-message-annotations =
    { $search ->
        [true] No items with annotations match the current search
       *[other] No selected or open items with annotations
    }
integration-citationDialog-settings-keepSorted = Keep sources sorted
integration-citationDialog-preview-error = Preview unavailable
integration-citationDialog-preview-loading = Loading preview…
integration-citationDialog-btn-displayPreview =
    .title = Display citation preview
integration-citationDialog-btn-settings =
    .title = { general-open-settings }
integration-citationDialog-mode-library = Knihovna
integration-citationDialog-mode-list = List
integration-citationDialog-btn-type-citation =
    .title = Přidat/Upravit citaci
integration-citationDialog-btn-type-add-note =
    .title = Přidat poznámku
integration-citationDialog-btn-type-annotations =
    .title = Add Annotations
integration-citationDialog-btn-accept =
    .title = { general-accept }
integration-citationDialog-btn-cancel =
    .title = { general-cancel }
integration-citationDialog-general-instructions = Use Left/Right-Arrow to navigate the items of this citation. Press Tab to select items to add to this citation.
integration-citationDialog-enter-to-add-item = Press { return-or-enter } to add this item to the citation.
integration-citationDialog-search-for-items = Search for items to add to the citation
integration-citationDialog-aria-bubble =
    .aria-description = This item is included in the citation. Press space bar to customize the item. { integration-citationDialog-general-instructions }
integration-citationDialog-single-input-citation =
    .placeholder = { integration-citationDialog-search-for-items }
    .aria-description = Press Tab to select items to add to this citation. Press Escape to discard the changes and close the dialog.
integration-citationDialog-just-added-input-placeholder = Type “10-15” to cite pages, or search for items
integration-citationDialog-just-added-input-citation =
    .placeholder = { $placeholder }
    .title = { $title }
    .aria-description = { integration-citationDialog-general-instructions }
integration-citationDialog-input-citation =
    .placeholder = { integration-citationDialog-search-for-items }
    .aria-description = { integration-citationDialog-general-instructions }
integration-citationDialog-single-input-add-note =
    .placeholder = Search for a note to insert into the document
integration-citationDialog-single-input-annotations =
    .placeholder = Search for annotations to insert into the document
integration-citationDialog-aria-item-list =
    .aria-description = Use Up/Down Arrow to change item selection. { integration-citationDialog-enter-to-add-item }
integration-citationDialog-aria-item-library =
    .aria-description = Use Right/Left Arrow to change item selection. { integration-citationDialog-enter-to-add-item }
integration-citationDialog-collections-table =
    .aria-label = Collections.
    .aria-description = Select a collection and press Tab to navigate its items.
integration-citationDialog-items-table =
    .title = { integration-citationDialog-add-to-citation-tooltip }
    .aria-label = { integration-citationDialog-enter-to-add-item }
integration-citationDialog-items-table-added =
    .title = { integration-citationDialog-add-to-citation-tooltip }
    .aria-label = This item has been added to the citation. Press { return-or-enter } to add it again or { delete-or-backspace } to remove it.
integration-citationDialog-add-to-citation-tooltip =
    { $count ->
        [one] Add to Citation
       *[other] Add { $count } Items to Citation
    }
integration-citationDialog-add-all = Add all
integration-citationDialog-collapse-section =
    .title = Sbalit sekci
integration-citationDialog-bubble-empty = (no title)
integration-citationDialog-add-to-citation = Add to Citation
integration-citationDialog-annotations-filter =
    .placeholder = Filter annotations
integration-citationDialog-annotations-empty = Select an item, attachment, or annotation to view annotation details
integration-prefs-displayAs-label = Zobrazit citaci jako:
integration-prefs-footnotes =
    .label = Poznámky pod čarou
integration-prefs-endnotes =
    .label = Koncové poznámky
integration-prefs-bookmarks =
    .label = Uložit citace jako záložky
integration-prefs-bookmarks-description = Záložky mohou být sdíleny mezi Wordem a LibreOffice, mohou však vést ke vzniku chyby při náhodné úpravě a nemohou být vloženy do poznámek pod čarou.
integration-prefs-bookmarks-formatNotice =
    { $show ->
        [true] Dokument musí být uložen ve formátu .doc nebo .docx.
       *[other] { "" }
    }
integration-prefs-automaticCitationUpdates =
    .label = Automaticky aktualizovat citace
    .tooltip = Citace s nevyřešenými změnami budou v dokumentu zvýrazněny
integration-prefs-automaticCitationUpdates-description = Vypnutí automatických aktualizací může urychlit vkládání citací v rozsáhlejších dokumentech. Pro manuální aktualizaci citací klikněte na tlačítko Obnovit.
integration-prefs-automaticJournalAbbeviations =
    .label = Použít zkrácené názvy časopisů MEDLINE
integration-prefs-automaticJournalAbbeviations-description = Pole "Zkrácený název časopisu" bude ignorováno
integration-prefs-exportDocument =
    .label = Přepnout do jiného textového editoru...
integration-error-unable-to-find-winword = { -app-name } se nepodařilo najít spuštěnou instanci aplikace Word.
integration-warning-citation-changes-will-be-lost = You have made changes to a citation that will be lost if you continue.
integration-warning-bibliography-changes-will-be-lost = You have made changes to the bibliography that will be lost if you continue.
integration-warning-documentPreferences-changes-will-be-lost = You have made changes to the document preferences that will be lost if you continue.
integration-warning-discard-changes = Discard Changes
integration-warning-command-is-running = A word processor integration command is already running.
first-run-guidance-citationDialog =
    Click the bubble or use the ← and ↓ keys to view the citation details and customize options such as page number, prefix, and suffix.
    
    You can also add a page number or other locator by including it with your search terms (e.g., “history { $locator }”) or by typing it after the bubble and pressing { return-or-enter }.
