integration-docPrefs-window =
    .title = { -app-name } – Dokumentinställningar
integration-addEditCitation-window =
    .title = { -app-name } – Lägg till/redigera referens
integration-editBibliography-window =
    .title = { -app-name } – Redigera källförteckning
integration-editBibliography-add-button =
    .aria-label = { general-add }
integration-editBibliography-remove-button =
    .aria-label = { general-remove }
integration-editBibliography-editor =
    .aria-label = Redigera referens
-integration-editBibliography-include-uncited = För att ta med en post som inte refereras i dokumentet i källförteckningen väljer du den i postlistan och trycker på { general-add }.
-integration-editBibliography-exclude-cited = Du kan också utesluta en refererad post genom att välja den i källförteckningen och trycka på { general-remove }.
-integration-editBibliography-edit-reference = Använd textredigeraren för att ändra formateringen av en referens.
integration-editBibliography-wrapper =
    .aria-label = Dialogrutan Redigera källförteckning
    .aria-description =
        { -integration-editBibliography-include-uncited }
        { -integration-editBibliography-exclude-cited }
        { -integration-editBibliography-edit-reference }
integration-citationDialog = Referensdialogruta
integration-citationDialog-section-open = Öppna dokument ({ $count })
integration-citationDialog-section-selected = Markerade poster ({ $count }/{ $total })
integration-citationDialog-section-selectedAnnotations = Markerade annoteringar
integration-citationDialog-section-selectedItems = Valda poster
integration-citationDialog-section-cited =
    { $count ->
        [0] Citerade poster
       *[other] Citerade poster ({ $count })
    }
integration-citationDialog-details-suffix = Suffix
integration-citationDialog-details-prefix = Prefix
integration-citationDialog-details-suppressAuthor = Utelämna författare
integration-citationDialog-details-locator-info = Tips: Du kan också skriva sidnummer och andra platsangivelser direkt i huvudfältet. <a data-l10n-name="docs-link">Läs mer</a>
integration-citationDialog-details-includeComments = Inkludera kommentarer
integration-citationDialog-details-remove = { general-remove }
integration-citationDialog-details-done =
    .label = { general-done }
integration-citationDialog-details-showInLibrary = { general-show-in-library }
integration-citationDialog-settings-title = Referensinställningar
integration-citationDialog-lib-message-citation =
    { $search ->
        [true] Inga markerade, öppna eller citerade poster matchar den aktuella sökningen
       *[other] Inga markerade eller öppna poster
    }
integration-citationDialog-lib-message-add-note =
    { $search ->
        [true] Inga markerade eller öppna anteckningar matchar den aktuella sökningen
       *[other] Inga markerade eller öppna anteckningar
    }
integration-citationDialog-lib-message-annotations =
    { $search ->
        [true] Inga poster med annoteringar matchar den aktuella sökningen
       *[other] Inga markerade eller öppna poster med annoteringar
    }
integration-citationDialog-settings-keepSorted = Håll källorna sorterade
integration-citationDialog-preview-error = Förhandsvisning är inte tillgänglig
integration-citationDialog-preview-loading = Läser in förhandsgranskning…
integration-citationDialog-btn-displayPreview =
    .title = Visa förhandsvisning av referens
integration-citationDialog-btn-settings =
    .title = { general-open-settings }
integration-citationDialog-mode-library = Bibliotek
integration-citationDialog-mode-list = Lista
integration-citationDialog-btn-type-citation =
    .title = Lägg till/redigera referens
integration-citationDialog-btn-type-add-note =
    .title = Lägg till anteckning
integration-citationDialog-btn-type-annotations =
    .title = Lägg till annoteringar
integration-citationDialog-btn-accept =
    .title = { general-accept }
integration-citationDialog-btn-cancel =
    .title = { general-cancel }
integration-citationDialog-general-instructions = Använd vänster-/högerpilen för att navigera mellan posterna i den här referensen. Tryck på Tabb för att välja poster att lägga till i referensen.
integration-citationDialog-enter-to-add-item = Tryck på { return-or-enter } för att lägga till posten i referensen.
integration-citationDialog-search-for-items = Sök efter poster att lägga till i referensen
integration-citationDialog-aria-bubble =
    .aria-description = Den här posten ingår i referensen. Tryck på mellanslag för att anpassa posten. { integration-citationDialog-general-instructions }
integration-citationDialog-single-input-citation =
    .placeholder = { integration-citationDialog-search-for-items }
    .aria-description = Tryck på Tabb för att välja poster att lägga till i referensen. Tryck på Escape för att förkasta ändringarna och stänga dialogrutan.
integration-citationDialog-just-added-input-placeholder = Skriv ”10–15” för att hänvisa till sidor eller sök efter poster
integration-citationDialog-just-added-input-citation =
    .placeholder = { $placeholder }
    .title = { $title }
    .aria-description = { integration-citationDialog-general-instructions }
integration-citationDialog-input-citation =
    .placeholder = { integration-citationDialog-search-for-items }
    .aria-description = { integration-citationDialog-general-instructions }
integration-citationDialog-single-input-add-note =
    .placeholder = Sök efter en anteckning att infoga i dokumentet
integration-citationDialog-single-input-annotations =
    .placeholder = Sök efter annoteringar att infoga i dokumentet
integration-citationDialog-aria-item-list =
    .aria-description = Använd upp-/nedpilen för att ändra vilka poster som är valda. { integration-citationDialog-enter-to-add-item }
integration-citationDialog-aria-item-library =
    .aria-description = Använd höger-/vänsterpilen för att ändra vilka poster som är valda. { integration-citationDialog-enter-to-add-item }
integration-citationDialog-collections-table =
    .aria-label = Samlingar.
    .aria-description = Välj en samling och tryck på Tabb för att navigera bland dess poster.
integration-citationDialog-items-table =
    .title = { integration-citationDialog-add-to-citation-tooltip }
    .aria-label = { integration-citationDialog-enter-to-add-item }
integration-citationDialog-items-table-added =
    .title = { integration-citationDialog-add-to-citation-tooltip }
    .aria-label = Den här posten har lagts till i referensen. Tryck på { return-or-enter } för att lägga till den igen eller { delete-or-backspace } för att ta bort den.
integration-citationDialog-add-to-citation-tooltip =
    { $count ->
        [one] Lägg till i referens
       *[other] Lägg till { $count } poster i referensen
    }
integration-citationDialog-add-all = Lägg till alla
integration-citationDialog-collapse-section =
    .title = Fäll ihop avsnitt
integration-citationDialog-bubble-empty = (utan titel)
integration-citationDialog-add-to-citation = Lägg till i referens
integration-citationDialog-annotations-filter =
    .placeholder = Filtrera annoteringar
integration-citationDialog-annotations-empty = Välj en post, en bilaga eller en annotering för att visa information om annoteringen
integration-prefs-displayAs-label = Visa referenser som:
integration-prefs-footnotes =
    .label = Fotnoter
integration-prefs-endnotes =
    .label = Slutnoter
integration-prefs-bookmarks =
    .label = Spara referenser som bokmärken
integration-prefs-bookmarks-description = Bokmärken kan delas mellan Word och LibreOffice, men kan orsaka fel om de ändras av misstag. De kan inte infogas i fotnoter.
integration-prefs-bookmarks-formatNotice =
    { $show ->
        [true] Dokumentet måste sparas som .doc eller .docx.
       *[other] { "" }
    }
integration-prefs-automaticCitationUpdates =
    .label = Uppdatera referenser automatiskt
    .tooltip = Referenser med väntande uppdateringar markeras i dokumentet
integration-prefs-automaticCitationUpdates-description = Slå av uppdateringar för att snabba upp infogandet av referenser i stora dokument. Klicka på Uppdatera för att manuellt uppdatera referenserna.
integration-prefs-automaticJournalAbbeviations =
    .label = Använd MEDLINE:s tidskriftsförkortningar
integration-prefs-automaticJournalAbbeviations-description = Tidskriftsförkortningsfältet kommer att ignoreras.
integration-prefs-exportDocument =
    .label = Byt till en annan ordbehandlare…
integration-error-unable-to-find-winword = { -app-name } kunde inte hitta en aktiv Word-instans.
integration-warning-citation-changes-will-be-lost = Du har gjort ändringar i en referens som går förlorade om du fortsätter.
integration-warning-bibliography-changes-will-be-lost = Du har gjort ändringar i källförteckningen som går förlorade om du fortsätter.
integration-warning-documentPreferences-changes-will-be-lost = Du har gjort ändringar i dokumentinställningarna som går förlorade om du fortsätter.
integration-warning-discard-changes = Förkasta ändringar
integration-warning-command-is-running = Ett integrationskommando för ordbehandlaren körs redan.
first-run-guidance-citationDialog =
    Klicka på bubblan eller använd tangenterna ← och ↓ för att visa referensdetaljerna och anpassa alternativ som sidnummer, prefix och suffix.
    
    Du kan också lägga till ett sidnummer eller en annan platsangivelse genom att ta med den i söktermerna (t.ex. ”historia { $locator }”) eller genom att skriva den efter bubblan och trycka på { return-or-enter }.
