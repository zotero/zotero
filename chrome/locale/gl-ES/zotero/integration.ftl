integration-docPrefs-window =
    .title = { -app-name } - Preferencias de documento
integration-addEditCitation-window =
    .title = { -app-name } - Engadir/Editar cita
integration-editBibliography-window =
    .title = { -app-name } - Editar bibliografía
integration-editBibliography-add-button =
    .aria-label = { general-add }
integration-editBibliography-remove-button =
    .aria-label = { general-remove }
integration-editBibliography-editor =
    .aria-label = Editar referencia
-integration-editBibliography-include-uncited = Para incluír un elemento non citado na bibliografía, seleccióneo na lista de elementos e prema { general-add }.
-integration-editBibliography-exclude-cited = Tamén pode excluír un elemento citado seleccionándoo na lista de referencias e premendo { general-remove }.
-integration-editBibliography-edit-reference = Empregue oo editor de texto para cambiar o formato dunha referencia.
integration-editBibliography-wrapper =
    .aria-label = Diálogo de edición da bibliografía
    .aria-description =
        { -integration-editBibliography-include-uncited }
        { -integration-editBibliography-exclude-cited }
        { -integration-editBibliography-edit-reference }
integration-citationDialog = Diálogo de citas
integration-citationDialog-section-open = Open Documents ({ $count })
integration-citationDialog-section-selected = Elementos seleccionados ({ $count }/{ $total })
integration-citationDialog-section-selectedAnnotations = Anotacións seleccionadas
integration-citationDialog-section-selectedItems = Elementos seleccionados
integration-citationDialog-section-cited =
    { $count ->
        [0] Cited Items
       *[other] Cited Items ({ $count })
    }
integration-citationDialog-details-suffix = Sufixo
integration-citationDialog-details-prefix = Prefixo
integration-citationDialog-details-suppressAuthor = Obviar autor
integration-citationDialog-details-locator-info = Consello: Pode escribir números de páxina e outros localizadores directamente no campo principal. <a data-l10n-name="docs-link">Saber máis</a>
integration-citationDialog-details-includeComments = Incluír comentarios
integration-citationDialog-details-remove = { general-remove }
integration-citationDialog-details-done =
    .label = { general-done }
integration-citationDialog-details-showInLibrary = { general-show-in-library }
integration-citationDialog-settings-title = Preferencias de cita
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
integration-citationDialog-settings-keepSorted = Manter as fontes ordenadas
integration-citationDialog-preview-error = Vista previa non dispoñíbel
integration-citationDialog-preview-loading = Cargando vista previa...
integration-citationDialog-btn-displayPreview =
    .title = Mostrar vista previa da cita
integration-citationDialog-btn-settings =
    .title = { general-open-settings }
integration-citationDialog-mode-library = Biblioteca
integration-citationDialog-mode-list = Lista
integration-citationDialog-btn-type-citation =
    .title = Engadir/Editar a cita
integration-citationDialog-btn-type-add-note =
    .title = Engadir nota
integration-citationDialog-btn-type-annotations =
    .title = Engadir anotacións
integration-citationDialog-btn-accept =
    .title = { general-accept }
integration-citationDialog-btn-cancel =
    .title = { general-cancel }
integration-citationDialog-general-instructions = Empregue as teclas de frecha esquerda/dereita para navegar polos elementos desta cita. Prema Tab para escoller elementos que engadir a esta cita.
integration-citationDialog-enter-to-add-item = Prema { return-or-enter } para engadir este elemento á cita.
integration-citationDialog-search-for-items = Busque elementos para engadir á cita
integration-citationDialog-aria-bubble =
    .aria-description = Este elemento está incluído na cita. Prema a barra de espazo para personaliza-lo elemento. { integration-citationDialog-general-instructions }
integration-citationDialog-single-input-citation =
    .placeholder = { integration-citationDialog-search-for-items }
    .aria-description = Prema Tab para escoller elementos que engadir a esta cita. Prema Esc para descarta-los cambios e pecha-lo diálogo.
integration-citationDialog-just-added-input-placeholder = Prema  “10-15” para citar páxinas, ou buscar elementos
integration-citationDialog-just-added-input-citation =
    .placeholder = { $placeholder }
    .title = { $title }
    .aria-description = { integration-citationDialog-general-instructions }
integration-citationDialog-input-citation =
    .placeholder = { integration-citationDialog-search-for-items }
    .aria-description = { integration-citationDialog-general-instructions }
integration-citationDialog-single-input-add-note =
    .placeholder = Busque unha nota para insertala no documento
integration-citationDialog-single-input-annotations =
    .placeholder = Busque anotacións para insertalas no documento
integration-citationDialog-aria-item-list =
    .aria-description = Empregue as frechas arriba/abaixo para cambia-la escolla de elementos. { integration-citationDialog-enter-to-add-item }
integration-citationDialog-aria-item-library =
    .aria-description = Empregue as frechas dereita/esquerda para cambia-la escolla de elementos. { integration-citationDialog-enter-to-add-item }
integration-citationDialog-collections-table =
    .aria-label = Coleccións.
    .aria-description = Escolla unha colección e prema Tab para navegar polos seus elementos.
integration-citationDialog-items-table =
    .title = { integration-citationDialog-add-to-citation-tooltip }
    .aria-label = { integration-citationDialog-enter-to-add-item }
integration-citationDialog-items-table-added =
    .title = { integration-citationDialog-add-to-citation-tooltip }
    .aria-label = Este elemento foi engadido á cita. Prema { return-or-enter } para engadilo de novo ou { delete-or-backspace } para eliminalo.
integration-citationDialog-add-to-citation-tooltip =
    { $count ->
        [one] Engadir á cita
       *[other] Engadir { $count } elementos á cita
    }
integration-citationDialog-add-all = Engadir todo
integration-citationDialog-collapse-section =
    .title = Colapsar sección
integration-citationDialog-bubble-empty = (no title)
integration-citationDialog-add-to-citation = Engadir á cita
integration-citationDialog-annotations-filter =
    .placeholder = Filtrar anotacións
integration-citationDialog-annotations-empty = Seleccionar un elemento, anexo ou anotación para ver os detalles
integration-prefs-displayAs-label = Mostrar as citas como:
integration-prefs-footnotes =
    .label = Notas ao pé de páxina
integration-prefs-endnotes =
    .label = Notas no rodapé
integration-prefs-bookmarks =
    .label = Almacene a cita como marcador
integration-prefs-bookmarks-description = Os marcapáxinas pódense compartir entre Word e LibreOffice. Porén, se se modifican por erro xa non se poden introducir nas notas ao pé do texto.
integration-prefs-bookmarks-formatNotice =
    { $show ->
        [true] The document must be saved as .doc or .docx.
       *[other] { "" }
    }
integration-prefs-automaticCitationUpdates =
    .label = Actualizar as citas automaticamente
    .tooltip = Vanse marcar as citas con actualizacións pendentes no documento
integration-prefs-automaticCitationUpdates-description = Desactivar as actualizacións pode acelerar a introdución de citas nos documentos grandes. Preme en refrescar para actualizar as citas de xeito manual.
integration-prefs-automaticJournalAbbeviations =
    .label = Empregar as abreviaturas de MEDLINE
integration-prefs-automaticJournalAbbeviations-description = O campo «Abrv. Xornal» hase ignorar.
integration-prefs-exportDocument =
    .label = Mudar a outro editor de textos...
integration-error-unable-to-find-winword = { -app-name } non puido atopar un Microsoft Word en execución.
integration-warning-citation-changes-will-be-lost = Fixo cambios nunha cita que se van perder se continúa.
integration-warning-bibliography-changes-will-be-lost = Fixo cambios na bibliografía que se van perder se continúa.
integration-warning-documentPreferences-changes-will-be-lost = Fixo cambios nas preferencias do documento que se perderán se continúa.
integration-warning-discard-changes = Descartar os cambios
integration-warning-command-is-running = Xa está sendo executado un proceso de integración con Microsoft Word.
first-run-guidance-citationDialog =
    Prema na burbulla ou empregue as teclas frecha esquerda (←) e abaixo (↓) para ver os detalles da cita e personalizar opcións tales como o número de páxina, prefixo, e sufixo.
    
    Tamén pode engadir un número de páxina ou outro localizador incluíndoo cos seus termos de busca (e.g., "historia { $locator }") ou escribíndoo despois da burbulla e premendo { return-or-enter }.
