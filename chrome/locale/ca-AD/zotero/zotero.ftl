general-sentence-separator = { " " }
general-key-control = Control
general-key-shift = Maj
general-key-alt = Alt
general-key-option = Opció
general-key-command = Ordre
option-or-alt =
    { PLATFORM() ->
        [macos] { general-key-option }
       *[other] { general-key-alt }
    }
command-or-control =
    { PLATFORM() ->
        [macos] { general-key-command }
       *[other] { general-key-control }
    }
return-or-enter =
    { PLATFORM() ->
        [macos] Return
       *[other] Enter
    }
delete-or-backspace =
    { PLATFORM() ->
        [macos] Delete
       *[other] Backspace
    }
-os-name =
    { PLATFORM() ->
        [macos] macOS
        [windows] Windows
       *[other] Linux
    }
general-print = Imprimeix
general-remove = Elimina
general-add = Afegeix
general-remind-me-later = Recorda-m'ho més tard
general-dont-ask-again = No m'ho tornis a demanar
general-choose-file = Trieu un fitxer...
general-open-settings = Obre els paràmetres
general-settings = Settings…
general-help = Ajuda
general-tag = Etiqueta
general-got-it = Got It
general-done = Fet
general-view-troubleshooting-instructions = Mostra les instruccions de resolució de problemes
general-go-back = Vés enrere
general-accept = Accepta
general-cancel = Cancel·la
cancel-button =
    .label = { general-cancel }
general-show-in-library = Mostra a la biblioteca
general-open-in-new-tab = Open in New Tab
general-open-in-new-window = Open in New Window
general-restartApp = Restart { -app-name }
general-restartInTroubleshootingMode = Restart in Troubleshooting Mode
general-save = Desa
general-clear = Neteja
clear-button =
    .label = { general-clear }
general-update = Actualitza
general-reset-to-default = Reset to Default
general-back = Enrere
general-edit = Edita
general-cut = Retalla
general-copy = Copia
general-paste = Enganxa
general-find = Cerca
general-delete = Suprimeix
general-hide = Oculta
general-insert = Insereix
general-and = i
general-et-al = et al.
general-previous = Anterior
general-next = Següent
general-learn-more = Més informació
general-more-information = Més informació
general-warning = Avís
general-type-to-continue = Type “{ $text }” to continue.
general-continue = Continua
general-allow = Allow
general-always-allow = Always Allow
general-deny = Deny
general-red = Vermell
general-orange = Taronja
general-yellow = Groc
general-green = Verd
general-teal = Verd blavós
general-blue = Blau
general-purple = Lila
general-magenta = Magenta
general-violet = Violeta
general-maroon = Vermelló
general-gray = Gris
general-black = Negre
general-loading = S'està carregant…
db-checking-integrity = Checking database integrity…
db-repairing = Repairing database…
citation-style-label = Estil de la cita:
language-label = Llengua:
menu-custom-group-submenu =
    .label = Més opcions…
menu-file-show-in-finder =
    .label = Mostra-ho en el Finder
menu-file-show-file =
    .label = Mostra el fitxer
menu-file-show-files =
    .label = Mostra els fitxers
menu-print =
    .label = { general-print }
menu-density =
    .label = Densitat
add-attachment = Afegeix una adjunció
new-note = Nota nova
menu-add-by-identifier =
    .label = Afegeix per identificador…
menu-add-attachment =
    .label = { add-attachment }
menu-add-standalone-file-attachment =
    .label = Afegeix un fitxer...
menu-add-standalone-linked-file-attachment =
    .label = Afegeix un enllaç al fitxer…
menu-add-child-file-attachment =
    .label = Adjunta un fitxer...
menu-add-child-linked-file-attachment =
    .label = Adjunta un enllaç al fitxer...
menu-add-child-linked-url-attachment =
    .label = Adjunta un enllaç web…
menu-new-note =
    .label = { new-note }
menu-new-standalone-note =
    .label = Nova nota independent
menu-new-item-note =
    .label = New Item Note
menu-restoreToLibrary =
    .label = Restaura a la biblioteca
menu-deletePermanently =
    .label = Elimina permanentment…
menu-tools-plugins =
    .label = Connectors
menu-view-columns-move-left =
    .label = Mou la columna a l'esquerra
menu-view-columns-move-right =
    .label = Mou la columna a la dreta
menu-view-hide-context-annotation-rows =
    .label = Hide Non-Matching Annotations
menu-view-note-font-size =
    .label = Mida de lletra de les notes
menu-view-note-tab-font-size =
    .label = Note Tab Font Size
menu-show-tabs-menu =
    .label = Mostra el menú de pestanyes
menu-new-library-tab =
    .label = New Library Tab
menu-new-window =
    .label = New Window
menu-edit-copy-annotation =
    .label =
        { $count ->
            [one] Copy Annotation
           *[other] Copy { $count } Annotations
        }
main-window-command =
    .label = Biblioteca
main-window-key =
    .key = g
zotero-toolbar-tabs-menu =
    .tooltiptext = Llista totes les pestanyes
filter-collections = Filtra les col·leccions
zotero-collections-search =
    .placeholder = { filter-collections }
zotero-collections-search-btn =
    .tooltiptext = { filter-collections }
zotero-tabs-menu-filter =
    .placeholder = Cerca a les pestanyes
zotero-tabs-menu-close-button =
    .title = Tanca la pestanya
zotero-toolbar-tabs-scroll-forwards =
    .title = Desplaça cap endavant
zotero-toolbar-tabs-scroll-backwards =
    .title = Desplaça cap enrere
toolbar-add-attachment =
    .tooltiptext = { add-attachment }
recently-read = Recently Read
collections-menu-show-recently-read =
    .label = Show { recently-read }
item-menu-remove-from-recently-read =
    .label = Remove from { recently-read }…
collections-menu-clear-all-last-read =
    .label = Clear All Last Read Dates…
recently-read-clear-all-confirm = All Last Read dates in this library will be erased.
items-list-load-error-plugin = Error loading items list. Disabling the “{ $plugin }” plugin and restarting { -app-name } may fix this.
items-section-collections-selected =
    { $count ->
        [one] { $count } collection selected
       *[other] { $count } collections selected
    }
items-section-searches-selected =
    { $count ->
        [one] { $count } saved search selected
       *[other] { $count } saved searches selected
    }
items-section-sources-selected =
    { $count ->
        [one] { $count } source selected
       *[other] { $count } sources selected
    }
items-section-library-collections =
    { $count ->
        [one] { $library } ({ $count } collection selected)
       *[other] { $library } ({ $count } collections selected)
    }
items-section-library-searches =
    { $count ->
        [one] { $library } ({ $count } saved search selected)
       *[other] { $library } ({ $count } saved searches selected)
    }
items-section-library-sources =
    { $count ->
        [one] { $library } ({ $count } source selected)
       *[other] { $library } ({ $count } sources selected)
    }
items-section-library-recently-read = { $library } ({ recently-read })
items-section-library = { $library }
collections-menu-open-in-new-tab =
    .label =
        { $count ->
            [one] Open in New Tab
           *[other] Open in New Tabs
        }
collections-menu-open-in-new-window =
    .label = Open in New Window
collections-menu-rename =
    .label = Rename
edit-saved-search = Edita la cerca desada
collections-menu-edit-search =
    .label = Edit Search
collections-menu-duplicate-search =
    .label = Duplicate Search
collections-menu-move-collection =
    .label = Mou a
collections-menu-copy-collection =
    .label = Copia a
collections-menu-export =
    .label = Exporta...
collections-menu-generate-report =
    .label = Generate Report…
collections-menu-create-bibliography =
    .label = Create Bibliography…
collections-menu-unsubscribe =
    .label = Unsubscribe…
collections-menu-delete =
    .label =
        { $count ->
            [one] Delete Collection…
           *[other] Delete Collections…
        }
collections-menu-delete-with-items =
    .label =
        { $count ->
            [one] Delete Collection and Items…
           *[other] Delete Collections and Items…
        }
collections-menu-delete-search =
    .label =
        { $count ->
            [one] Delete Search…
           *[other] Delete Searches…
        }
collections-menu-hide =
    .label = { general-hide }
collections-delete-title =
    { $count ->
        [one] Delete Collection
       *[other] Delete Collections
    }
collections-delete-message =
    { $count ->
        [one] Are you sure you want to delete this collection?
       *[other] Are you sure you want to delete { $count } collections?
    }
collections-delete-keep-items =
    { $count ->
        [one] Items within this collection will not be deleted.
       *[other] Items within these collections will not be deleted.
    }
collections-delete-with-items-title =
    { $count ->
        [one] Delete Collection and Items
       *[other] Delete Collections and Items
    }
collections-delete-with-items-message =
    { $count ->
        [one] Are you sure you want to delete this collection and move all items within it to the Trash?
       *[other] Are you sure you want to delete { $count } collections and move all items within them to the Trash?
    }
collections-delete-search-title =
    { $count ->
        [one] Delete Search
       *[other] Delete Searches
    }
collections-delete-search-message =
    { $count ->
        [one] Are you sure you want to delete this search?
       *[other] Are you sure you want to delete { $count } searches?
    }
item-creator-moveDown =
    .label = Mou avall
item-creator-moveToTop =
    .label = Mou a dalt
item-creator-moveUp =
    .label = Mou amunt
item-menu-viewAttachment =
    .label =
        Open { $numAttachments ->
            [one]
                { $attachmentType ->
                    [pdf] PDF
                    [epub] EPUB
                    [snapshot] Snapshot
                    [note] Note
                   *[other] Attachment
                }
           *[other]
                { $attachmentType ->
                    [pdf] PDFs
                    [epub] EPUBs
                    [snapshot] Snapshots
                    [note] Notes
                   *[other] Attachments
                }
        } { $openIn ->
            [tab] in New Tab
            [window] in New Window
           *[other] { "" }
        }
item-menu-add-file =
    .label = Fitxer
item-menu-add-linked-file =
    .label = Fitxer enllaçat
item-menu-add-url =
    .label = Enllaç web
item-menu-change-parent-item =
    .label = Canvia l'element pare…
item-menu-relate-items =
    .label = Elements relacionats
item-menu-unrelate-items =
    .label = Unrelate Items
view-online = Mira en línia
item-menu-option-view-online =
    .label = { view-online }
item-button-view-online =
    .tooltiptext = { view-online }
locate-view-on-service =
    .label = View on { $service }
file-renaming-file-renamed-to = File renamed to { $filename }
file-access-error-fs-corrupted = { -os-name } reported that the file or disk is corrupted. Run a disk check on the drive containing the file.
itembox-button-options =
    .tooltiptext = Obre el menú contextual
itembox-button-merge =
    .aria-label = Select version of { $field } field
create-parent-intro = Afegiu un DOI, ISBN, PMID, arXiv ID o ADS Bibcode per identificar aquest fitxer:
reader-use-dark-mode-for-content =
    .label = Fes servir el mode fosc per al contingut
update-updates-found-intro-minor = An update for { -app-name } is available:
update-updates-found-desc = Es recomana que apliqueu l'actualització tan aviat com pugueu.
import-window =
    .title = Importa
import-where-from = D'on voldríeu importar?
import-online-intro-title = Introducció
import-source-file =
    .label = Un fitxer (BibTex, RIS, Zotero RDF, etc.)
import-source-folder =
    .label = Una carpeta amb fitxers PDF o d'altre tipus
import-source-online =
    .label = { $targetApp } online import
import-options = Opcions
import-importing = S'està important…
import-create-collection =
    .label = Col·loca les col·leccions importades i elements en una col·lecció nova
import-recreate-structure =
    .label = Recrea l'estructura de carpetes com a col·leccions
import-fileTypes-header = Tipus de fitxer per importar:
import-fileTypes-pdf =
    .label = PDFs
import-fileTypes-other =
    .placeholder = Other files by pattern, comma-separated (e.g., *.jpg,*.png)
import-file-handling = Gestió de fitxers
import-file-handling-store =
    .label = Copia els fitxers a la carpeta d'emmagatzematge del { -app-name }
import-file-handling-link =
    .label = Enllaça als fitxers en la ubicació original
import-fileHandling-description = Linked files cannot be synced by { -app-name }.
import-online-new =
    .label = Baixa només els elements nous; no actualitzis els elements importats anteriorment
import-mendeley-username = Nom d'usuari
import-mendeley-password = Contrasenya
general-error = Error
file-interface-import-error = S'ha produït un error quan s'intentava importar el fitxer seleccionat. Assegureu-vos que el fitxer és correcte i torneu-ho a intentar.
file-interface-import-complete = S'ha completat la importació
file-interface-items-were-imported =
    { $numItems ->
        [0] No items were imported
        [one] One item was imported
       *[other] { $numItems } items were imported
    }
file-interface-items-were-relinked =
    { $numRelinked ->
        [0] No items were relinked
        [one] One item was relinked
       *[other] { $numRelinked } items were relinked
    }
import-mendeley-cannot-decrypt = The selected Mendeley database could not be decrypted. This can happen if the database file has been renamed. See <a data-l10n-name="mendeley-import-kb">How do I import a Mendeley library into Zotero?</a> for more information.
import-mendeley-unsupported = The selected file does not appear to be a Mendeley database. See <a data-l10n-name="mendeley-import-kb">How do I import a Mendeley library into Zotero?</a> for more information.
import-mendeley-db-in-use = The selected Mendeley database is in use. Please quit Mendeley Desktop and try again.
file-interface-import-error-translator = An error occurred importing the selected file with “{ $translator }”. Please ensure that the file is valid and try again.
import-online-intro = In the next step you will be asked to log in to { $targetAppOnline } and grant { -app-name } access. This is necessary to import your { $targetApp } library into { -app-name }.
import-online-intro2 = { -app-name } will never see or store your { $targetApp } password.
import-online-form-intro = Please enter your credentials to log in to { $targetAppOnline }. This is necessary to import your { $targetApp } library into { -app-name }.
import-online-wrong-credentials = Login to { $targetApp } failed. Please re-enter credentials and try again.
import-online-blocked-by-plugin = The import cannot continue with { $plugin } installed. Please disable this plugin and try again.
import-online-relink-only =
    .label = Relink Mendeley Desktop citations
import-online-relink-kb = { general-more-information }
import-online-connection-error = { -app-name } could not connect to { $targetApp }. Please check your internet connection and try again.
tab-title-multiple-collections = Multiple
tabs-reopen-closed-window =
    .label = Reopen Closed Window
tabs-pin =
    .label = Pin Tab
tabs-unpin =
    .label = Unpin Tab
items-table-cell-notes =
    .aria-label =
        { $count ->
            [one] { $count } Note
           *[other] { $count } Notes
        }
items-column-added-by = Added By
items-column-modified-by = Modified By
items-column-last-read = Last Read
report-error =
    .label = Notifica un error...
rtfScan-wizard =
    .title = Escaneig de l'RTF
rtfScan-introPage-description = { -app-name } can automatically extract and reformat citations and insert a bibliography into RTF files. It currently supports citations in variations of the following formats:
rtfScan-introPage-description2 = Per començar, seleccioneu un fitxer d'entrada RTF i un fitxer de sortida:
rtfScan-input-file = Fitxer d'entrada:
rtfScan-output-file = Fitxer de sortida:
rtfScan-no-file-selected = No heu seleccionat cap fitxer
rtfScan-choose-input-file =
    .label = { general-choose-file }
    .aria-label = Trieu el fitxer d'entrada
rtfScan-choose-output-file =
    .label = { general-choose-file }
    .aria-label = Trieu el fitxer de sortida
rtfScan-intro-page = Introducció
rtfScan-scan-page = Escaneig en cerca de cites
rtfScan-scanPage-description = { -app-name } is scanning your document for citations. Please be patient.
rtfScan-citations-page = Verifica els elements citats
rtfScan-citations-page-description = Please review the list of recognized citations below to ensure that { -app-name } has selected the corresponding items correctly. Any unmapped or ambiguous citations must be resolved before proceeding to the next step.
rtfScan-style-page = Formatació del document
rtfScan-format-page = Formatant les cites
rtfScan-format-page-description = { -app-name } is processing and formatting your RTF file. Please be patient.
rtfScan-complete-page = Escaneig de l'RFT completat
rtfScan-complete-page-description = El document ja s'ha analitzat i processat. Comproveu que s'ha formatat correctament.
rtfScan-action-find-match =
    .title = Selecciona l'element coincident
rtfScan-action-accept-match =
    .title = Accepta la coincidència
runJS-title = Executa el JavaScript
runJS-editor-label = Codi:
runJS-run = Executa
runJS-help = { general-help }
runJS-completed = completed successfully
runJS-result =
    { $type ->
        [async] Return value:
       *[other] Result:
    }
runJS-run-async = Run as async function
bibliography-window =
    .title = { -app-name } - Create Citation/Bibliography
bibliography-style-label = { citation-style-label }
bibliography-locale-label = { language-label }
bibliography-displayAs-label = Mostra les cites com a:
bibliography-advancedOptions-label = Opcions avançades
bibliography-outputMode-label = Mode de sortida:
bibliography-outputMode-citations =
    .label =
        { $type ->
            [citation] Citations
            [note] Notes
           *[other] Citations
        }
bibliography-outputMode-bibliography =
    .label = Bibliografia
bibliography-outputMethod-label = Mètode de sortida:
bibliography-outputMethod-saveAsRTF =
    .label = Desa com a RTF
bibliography-outputMethod-saveAsHTML =
    .label = Desa com a HTML
bibliography-outputMethod-copyToClipboard =
    .label = Copia al portaretalls
bibliography-outputMethod-print =
    .label = Imprimeix
bibliography-manageStyles-label = Gestiona els estils…
styleEditor-locatorType =
    .aria-label = Tipus d'ubicador
styleEditor-locatorInput = Entrada de l'ubicador
styleEditor-citationStyle = { citation-style-label }
styleEditor-locale = { language-label }
styleEditor-editor =
    .aria-label = Editor d'estil
styleEditor-preview =
    .aria-label = Previsualització
stylePreview-generating = Generating previews…
publications-intro-page = Les meves publicacions
publications-intro = Els elements que afegiu a «Les meves publicacions» es mostraran en la pàgina de perfil de zotero.org. Si trieu incloure els fitxers adjunts, es posaran disponibles sota la llicència que hi especifiqueu. Només afegiu-hi treballs que hàgiu creat, i només incloeu-hi fitxers que tingueu els drets de distribució i vulgueu compartir.
publications-include-checkbox-files =
    .label = Inclou els fitxers
publications-include-checkbox-notes =
    .label = Inclou les notes
publications-include-adjust-at-any-time = Podeu ajustar el que voleu mostrar en qualsevol moment des de la col·lecció «Les meves publicacions».
publications-intro-authorship =
    .label = He creat aquesta obra.
publications-intro-authorship-files =
    .label = He creat aquest treball i tinc els drets per a distribuir els fitxers inclosos.
publications-sharing-page = Trieu com podeu compartir el vostre treball
publications-sharing-keep-rights-field =
    .label = Conserva el camp de Drets que existeix
publications-sharing-keep-rights-field-where-available =
    .label = Conserva el camp de Drets existent quan sigui disponible
publications-sharing-text = Podeu reservar-vos tots els drets del vostre treball, llicenciar-lo sota una llicència Creative Commons, o dedicar-lo al domini públic. En tots els casos el treball serà disponible públicament des de zotero.org.
publications-sharing-prompt = Voldríeu permetre que altres comparteixin el vostre treball?
publications-sharing-reserved =
    .label = No, només publica el meu treball a zotero.org
publications-sharing-cc =
    .label = Sí, i sota una llicència Creative Commons
publications-sharing-cc0 =
    .label = Sí, i posa el meu treball en domini públic
publications-license-page = Trieu una llicència de Creative Commons
publications-choose-license-text = Una llicència Creative Commons permet als altres copiar i redistribuir el vostre treball sempre que en proporcionin el reconeixement adequat, proporcionin un enllaç a la llicència i indiquin si s'han fet canvis. Es poden especificar condicions addicionals a continuació.
publications-choose-license-adaptations-prompt = Voldríeu permetre que es comparteixin adaptacions del vostre treball?
publications-choose-license-yes =
    .label = Sí
    .accesskey = Y
publications-choose-license-no =
    .label = No
    .accesskey = N
publications-choose-license-sharealike =
    .label = Sí, sempre que els altres també ho comparteixin així
    .accesskey = S
publications-choose-license-commercial-prompt = Voldríeu permetre'n usos comercials?
publications-buttons-add-to-my-publications =
    .label = Afegeix a les meves publicacions
publications-buttons-next-sharing =
    .label = Next: Sharing
publications-buttons-next-choose-license =
    .label = Trieu una llicència
licenses-cc-0 = CC0 1.0 Universal Public Domain Dedication
licenses-cc-by = Creative Commons Reconeixement 4.0 Llicència Internacional
licenses-cc-by-nd = Creative Commons Reconeixement-SenseObraDerivada 4.0 Llicència Internacional
licenses-cc-by-sa = Creative Commons Reconeixement-CompartirIgual 4.0 Llicència Internacional
licenses-cc-by-nc = Creative Commons Reconeixement-NoComercial 4.0 Llicència Internacional
licenses-cc-by-nc-nd = Creative Commons Reconeixement-NoComercial-SenseObraDerivada 4.0 Llicència Internacional
licenses-cc-by-nc-sa = Creative Commons Reconeixement-NoComercial-CompartirIgual 4.0 Llicència Internacional
licenses-cc-more-info = Be sure you have read the Creative Commons <a data-l10n-name="license-considerations">Considerations for licensors</a> before placing your work under a CC license. Note that the license you apply cannot be revoked, even if you later choose different terms or cease publishing the work.
licenses-cc0-more-info = Be sure you have read the Creative Commons <a data-l10n-name="license-considerations">CC0 FAQ</a> before applying CC0 to your work. Please note that dedicating your work to the public domain is irreversible, even if you later choose different terms or cease publishing the work.
debug-output-logging-restart-in-troubleshooting-mode-checkbox = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-menuitem =
    .label = Restart in Troubleshooting Mode…
    .accesskey = p
restart-in-troubleshooting-mode-dialog-title = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-dialog-description = { -app-name } will restart with all plugins disabled. Some features may not function correctly while Troubleshooting Mode is enabled.
menu-ui-density =
    .label = Densitat
menu-ui-density-comfortable =
    .label = Confortable
menu-ui-density-compact =
    .label = Compacte
pane-item-details = Detalls de l'element
pane-info = Informació
pane-abstract = Resum
pane-attachments = Adjuncions
pane-notes = Notes
pane-note-info = Informació de la nota
pane-libraries-collections = Biblioteques i col·leccions
pane-tags = Etiquetes
pane-related = Elements relacionats
pane-attachment-info = Informació de l'adjunció
pane-attachment-preview = Previsualització
pane-attachment-annotations = Anotacions
pane-header-attachment-associated =
    .label = Canvia el nom del fitxer associat
item-details-pane =
    .aria-label = { pane-item-details }
section-info =
    .label = { pane-info }
section-abstract =
    .label = { pane-abstract }
section-attachments =
    .label =
        { $count ->
            [one] { $count } Attachment
           *[other] { $count } Attachments
        }
section-attachment-preview =
    .label = { pane-attachment-preview }
section-attachments-annotations =
    .label =
        { $count ->
            [one] { $count } Annotation
           *[other] { $count } Annotations
        }
section-attachments-move-to-trash-message = Esteu segur que voleu moure «{ $title }» a la paperera?
section-notes =
    .label =
        { $count ->
            [one] { $count } Note
           *[other] { $count } Notes
        }
section-libraries-collections =
    .label = { pane-libraries-collections }
section-tags =
    .label =
        { $count ->
            [one] { $count } Tag
           *[other] { $count } Tags
        }
section-related =
    .label = { $count } Related
section-attachment-info =
    .label = { pane-attachment-info }
section-button-remove =
    .tooltiptext = { general-remove }
section-button-add =
    .tooltiptext = { general-add }
section-button-expand =
    .dynamic-tooltiptext = Amplia la secció
    .label = Amplia la secció { $section }
section-button-collapse =
    .dynamic-tooltiptext = Replega la secció
    .label = Replega la secció { $section }
annotations-count =
    { $count ->
        [one] { $count } Annotation
       *[other] { $count } Annotations
    }
section-button-annotations =
    .title = { annotations-count }
    .aria-label = { annotations-count }
attachment-preview =
    .aria-label = { pane-attachment-preview }
sidenav-info =
    .tooltiptext = { pane-info }
sidenav-abstract =
    .tooltiptext = { pane-abstract }
sidenav-attachments =
    .tooltiptext = { pane-attachments }
sidenav-notes =
    .tooltiptext = { pane-notes }
sidenav-note-info =
    .tooltiptext = { pane-note-info }
sidenav-attachment-info =
    .tooltiptext = { pane-attachment-info }
sidenav-attachment-preview =
    .tooltiptext = { pane-attachment-preview }
sidenav-attachment-annotations =
    .tooltiptext = { pane-attachment-annotations }
sidenav-libraries-collections =
    .tooltiptext = { pane-libraries-collections }
sidenav-tags =
    .tooltiptext = { pane-tags }
sidenav-related =
    .tooltiptext = { pane-related }
sidenav-main-btn-grouping =
    .aria-label = { pane-item-details }
sidenav-reorder-up =
    .label = Move Section Up
sidenav-reorder-down =
    .label = Move Section Down
sidenav-reorder-reset =
    .label = Reset Section Order
toggle-item-pane =
    .tooltiptext = Toggle Item Pane
toggle-context-pane =
    .tooltiptext = Commuta la subfinestra contextual
pin-section =
    .label = Fixa la secció
unpin-section =
    .label = Desfixa la secció
collapse-other-sections =
    .label = Replega les altres seccions
expand-all-sections =
    .label = Amplia totes les seccions
abstract-field =
    .placeholder = Afegeix un resum...
tag-field =
    .aria-label = { general-tag }
tagselector-search =
    .placeholder = Filtra les etiquetes
context-notes-search =
    .placeholder = Cerca notes
context-notes-return-button =
    .aria-label = { general-go-back }
context-notes-open-in-new-tab =
    .label = { general-open-in-new-tab }
context-notes-open-in-new-window =
    .label = { general-open-in-new-window }
new-collection = Col·lecció nova...
menu-new-collection =
    .label = { new-collection }
toolbar-new-collection =
    .tooltiptext = { new-collection }
new-collection-dialog =
    .title = Nova col·lecció
    .buttonlabelaccept = Crea una col·lecció
new-collection-name = Nom:
new-collection-create-in = Crea a:
show-publications-menuitem =
    .label = Mostra les meves publicacions
attachment-info-title = Títol
attachment-info-filename = Nom de fitxer
attachment-info-accessed = Últim accés
attachment-info-page-count = Page Count
attachment-info-modified = Modificat
attachment-info-index = Indexat
attachment-info-convert-note =
    .label =
        Migrate to { $type ->
            [standalone] Standalone
            [child] Item
           *[unknown] New
        } Note
    .tooltiptext = Adding notes to attachments is no longer supported, but you can edit this note by migrating it to a separate note.
section-note-info =
    .label = { pane-note-info }
note-info-title = Títol
note-info-parent-item = Parent Item
note-info-parent-item-button =
    { $hasParentItem ->
        [true] { $parentItemTitle }
       *[false] None
    }
    .title =
        { $hasParentItem ->
            [true] View parent item in library
           *[false] View note item in library
        }
note-info-date-created = Creat
note-info-date-modified = Modificat
note-info-size = Mida
note-info-word-count = Recompte de paraules
note-info-character-count = Recompte de caràcters
item-title-empty-note = Nota sense títol
attachment-preview-placeholder = Cap adjunció per previsualitzar
attachment-rename-from-parent =
    .tooltiptext = Rename File to Match Parent Item
account-log-in = Log In
account-not-logged-in-text = Log in to your Zotero account to sync your data.
account-error-login-session-expired = Your login session has expired. Please try again.
toggle-preview =
    .label =
        { $type ->
            [open] Hide
            [collapsed] Show
           *[unknown] Toggle
        } Attachment Preview
annotation-image-not-available = [Image not available]
quicksearch-mode =
    .aria-label = Mode de cerca ràpid
quicksearch-input =
    .aria-label = Cerca ràpida
    .placeholder = { $placeholder }
    .aria-description = { $placeholder }
advanced-search = Cerca avançada
menuitem-advanced-search =
    .label = { advanced-search }
quicksearch-advanced-search-button =
    .tooltiptext = { advanced-search }
    .aria-label = { advanced-search }
advanced-search-close =
    .tooltiptext = Close Advanced Search
advanced-search-expand =
    .tooltiptext = Expand Advanced Search
advanced-search-collapse =
    .tooltiptext = Collapse Advanced Search
item-pane-header-view-as =
    .label = Mostra com a
item-pane-header-none =
    .label = Cap
item-pane-header-title =
    .label = Títol
item-pane-header-titleCreatorYear =
    .label = Títol, autor, any
item-pane-header-bibEntry =
    .label = Entrada de bibliografia
item-pane-header-more-options =
    .label = Més opcions
item-pane-message-items-selected =
    { $count ->
        [0] No items selected
        [one] { $count } item selected
       *[other] { $count } items selected
    }
item-pane-message-collections-selected =
    { $count ->
        [one] { $count } collection selected
       *[other] { $count } collections selected
    }
item-pane-message-searches-selected =
    { $count ->
        [one] { $count } search selected
       *[other] { $count } searches selected
    }
item-pane-message-objects-selected =
    { $count ->
        [one] { $count } object selected
       *[other] { $count } objects selected
    }
item-pane-message-unselected =
    { $count ->
        [0] No items in this view
        [one] { $count } item in this view
       *[other] { $count } items in this view
    }
item-pane-message-objects-unselected =
    { $count ->
        [0] No objects in this view
        [one] { $count } object in this view
       *[other] { $count } objects in this view
    }
item-pane-duplicates-merge-items =
    .label =
        { $count ->
            [one] Fusiona { $count } element
           *[other] Fusiona { $count } elements
        }
locate-library-lookup-no-resolver = You must choose a resolver from the { $pane } pane of the { -app-name } settings.
architecture-win32-warning-message = Switch to 64-bit { -app-name } for the best performance. Your data won’t be affected.
architecture-warning-action = Download 64-bit { -app-name }
architecture-x64-on-arm64-message = { -app-name } is running in emulated mode. A native version of { -app-name } will run more efficiently.
architecture-x64-on-arm64-action = Download { -app-name } for ARM64
first-run-guidance-authorMenu = { -app-name } lets you specify editors and translators too. You can turn an author into an editor or translator by selecting from this menu.
first-run-guidance-readAloud = { -app-name } can now read your documents to you using natural-sounding voices.
advanced-search-remove-btn =
    .tooltiptext = Remove Condition
advanced-search-add-btn =
    .tooltiptext = Add Condition
advanced-search-group-btn =
    .tooltiptext = Add Condition Group
advanced-search-remove-group-btn =
    .tooltiptext = Remove Group
advanced-search-ungroup-btn =
    .tooltiptext = Ungroup Conditions
advanced-search-result-level-menu =
    .aria-label = Result type
advanced-search-result-level-prefix-root =
    .value = Cerca
advanced-search-join-prefix-root =
    .value = matching
advanced-search-result-level-any =
    .label = any items
advanced-search-result-level-item =
    .label = top-level items
advanced-search-result-level-attachment =
    .label = attachments
advanced-search-result-level-note =
    .label = notes
advanced-search-result-level-annotation =
    .label = anotacions
advanced-search-binding-menu =
    .aria-label = Match against the same item
advanced-search-binding-separate =
    .label = separately
advanced-search-binding-same-attachment =
    .label = in the same attachment
advanced-search-binding-same-note =
    .label = in the same note
advanced-search-binding-same-annotation =
    .label = in the same annotation
advanced-search-of-the-following =
    .value = of the following
advanced-search-binding-hint-attachment =
    .value = These conditions can match separate attachments.
advanced-search-binding-hint-note =
    .value = These conditions can match separate notes.
advanced-search-binding-hint-annotation =
    .value = These conditions can match separate annotations.
advanced-search-level-warning-mixed = These conditions cannot all match the same item, so this search will never return results. Try matching “{ $matchAny }” of them, or set the result type to “{ $topLevelItems }”.
advanced-search-level-warning-unreachable = This search has a condition that cannot apply to the chosen result type. Set the result type to “{ $topLevelItems }” or remove the incompatible condition.
advanced-search-group-warning-unreachable =
    A condition here cannot be in the same { $entity ->
        [attachment] attachment
        [note] note
       *[annotation] annotation
    }. Match these separately or remove the incompatible condition.
advanced-search-group-warning-mixed = These conditions cannot all match the same item, so this group will never match. Try matching “{ $matchAny }” of them, or set the result type to “{ $topLevelItems }”.
advanced-search-bind-same-attachment =
    .label = Match the same attachment
advanced-search-bind-same-note =
    .label = Match the same note
advanced-search-bind-same-annotation =
    .label = Match the same annotation
advanced-search-conditions-menu =
    .aria-label = Condició de cerca
    .label = { $label }
advanced-search-operators-menu =
    .aria-label = Operador
    .label = { $label }
advanced-search-condition-input =
    .aria-label = Valor
    .label = { $label }
search-operator-isEmpty = is empty
search-operator-isNotEmpty = is not empty
search-conditions-tooltip-fields = Camps:
search-conditions-collection = Col·lecció
search-conditions-savedSearch = Cerca desada
search-conditions-itemTypeID = Tipus d'element
search-query-keyword-creator = by
search-query-keyword-publication = in, publication, journal
search-query-keyword-item-type = type
search-query-keyword-language = lang
search-query-keyword-abstract = abstract
search-query-keyword-fulltext = fulltext, text
search-query-keyword-date = year
search-query-keyword-date-before = before
search-query-keyword-date-after = after, since
search-query-keyword-date-added = added
search-query-keyword-date-modified = modified
search-query-keyword-no-annotations = no annotations
search-query-keyword-has-annotations = has annotations
search-query-keyword-no-notes = no notes
search-query-keyword-has-notes = has notes
search-query-keyword-no-tags = no tags
search-query-keyword-has-tags = has tags
search-query-keyword-no-attachments = no attachments
search-query-keyword-has-attachments = has attachments
search-query-keyword-and = i
search-query-keyword-or = or
search-query-keyword-no = no
search-query-keyword-has = has
search-query-keyword-days = day, days
search-query-keyword-weeks = week, weeks
search-query-keyword-months = month, months
search-query-keyword-years = year, years
search-query-keyword-range = between 2020 and 2025, from 2020 to 2025, 2020 to 2025
search-query-keyword-range-excluded = not between 2020 and 2025
search-conditions-tag = Etiqueta
search-conditions-numTags = # of Tags
search-conditions-numNotes = # of Notes
search-conditions-numAttachments = # of Attachments
search-conditions-numAnnotations = # of Annotations
search-conditions-note = Nota
search-conditions-childNote = Nota filla
search-conditions-creator = Creador
search-conditions-thesisType = Tipus de tesi
search-conditions-reportType = Tipus d'informe
search-conditions-videoRecordingFormat = Format de gravació de vídeo
search-conditions-audioFileType = Tipus de fitxer d'àudio
search-conditions-audioRecordingFormat = Format de gravació d'àudio
search-conditions-letterType = Tipus de carta
search-conditions-interviewMedium = Mitjà de l'entrevista
search-conditions-manuscriptType = Tipus de manuscrit
search-conditions-presentationType = Tipus de presentació
search-conditions-mapType = Tipus de mapa
search-conditions-artworkMedium = Mitjà artístic
search-conditions-dateModified = Data de modificació
search-conditions-fulltextContent = Contingut de l'adjunció
search-conditions-programmingLanguage = Llengua de programació
search-conditions-fileTypeID = Tipus de fitxer de l'adjunció
search-conditions-attachmentStorageType = Attachment Storage Type
search-conditions-lastRead = Attachment Last Read
search-conditions-annotationText = Text d'anotació
search-conditions-annotationComment = Comentari d'anotació
search-conditions-annotationType = Annotation Type
search-conditions-annotationColor = Annotation Color
search-conditions-annotationAuthor = Annotation Author
search-conditions-anyField = Qualsevol camp
search-conditions-titleCreatorYear = Títol, autor, any
search-conditions-submenu-attachment = Adjunció
search-conditions-submenu-annotation = Anotació
search-conditions-short-fulltextContent = Content
search-conditions-short-fileTypeID = Tipus de fitxer
search-conditions-short-attachmentStorageType = Storage Type
search-conditions-short-lastRead = Last Read
search-conditions-short-annotationText = Text
search-conditions-short-annotationComment = Comment
search-conditions-short-annotationType = Tipus
search-conditions-short-annotationColor = Color
search-conditions-short-annotationAuthor = Autor
find-pdf-files-added =
    { $count ->
        [one] { $count } file added
       *[other] { $count } files added
    }
select-items-window =
    .title = Selecciona elements
select-items-dialog =
    .buttonlabelaccept = Selecciona
select-items-convertToStandalone =
    .label = Convert to Standalone
select-items-convertToStandaloneAttachment =
    .label =
        { $count ->
            [one] Convert to Standalone Attachment
           *[other] Convert to Standalone Attachments
        }
select-items-convertToStandaloneNote =
    .label =
        { $count ->
            [one] Convert to Standalone Note
           *[other] Convert to Standalone Notes
        }
file-type-webpage = Pàgina web
file-type-image = Imatge
file-type-pdf = PDF
file-type-audio = Àudio
file-type-video = Vídeo
file-type-presentation = Presentació
file-type-document = Document
file-type-ebook = Llibre electrònic
attachment-storage-type-storedFile = Stored File
attachment-storage-type-linkedFile = Fitxer enllaçat
attachment-storage-type-webLink = Enllaç web
attachment-open-from-link-title = Open File
attachment-open-from-link-confirm = “{ $filename }” will open in another application. Only open files from people you trust.
attachment-open-from-link-button = Open
attachment-open-executable = “{ $filename }” can’t be opened from { -app-name } because it’s an application or script.
post-upgrade-message = You’ve been upgraded to <span data-l10n-name="post-upgrade-appver">{ -app-name } { $version }</span>! Learn about <a data-l10n-name="new-features-link">what’s new</a>.
post-upgrade-remind-me-later =
    .label = { general-remind-me-later }
post-upgrade-done =
    .label = { general-done }
text-action-paste-and-search =
    .label = Enganxa i cerca
mac-word-plugin-install-message = El Zotero necessita accés a les dades del Word per a instal·lar el connector de Word.
mac-word-plugin-install-folder-message = { -app-name } needs access to Word’s startup folder to install the Word plugin.
mac-word-plugin-install-action-button =
    .label = Instal·la el connector del Word
mac-word-plugin-install-remind-later-button =
    .label = { general-remind-me-later }
mac-word-plugin-install-dont-ask-again-button =
    .label = { general-dont-ask-again }
mac-word-plugin-install-folder-dialog-title = Install the plugin in the Word startup folder
mac-word-plugin-install-folder-dialog-button = Instal·la
mac-word-plugin-install-wrong-folder-selected = The suggested folder must be selected. Please try again without choosing a different folder.
mac-word-plugin-install-folder-missing =
    { $source ->
        [settings] Word hasn’t finished setting up its startup folder. Open Word once, and then try again.
       *[other] Word hasn’t finished setting up its startup folder. Open Word once, and then install the Word plugin from the Cite pane of the { -app-name } settings.
    }
integration-upgrade-template-title = Plugin Update Available
integration-upgrade-template-faster = An update to the { -app-name } plugin for Word makes updating citations much faster, especially in long documents. You’ll need to restart Word after updating.
integration-upgrade-template-outdated = The { -app-name } plugin for { $client } is outdated.
integration-upgrade-template-update-button = Update Plugin
file-renaming-banner-message = { -app-name } now automatically keeps attachment filenames in sync as you make changes to items.
file-renaming-banner-documentation-link = { general-learn-more }
file-renaming-banner-settings-link = { general-settings }
storage-quota-banner-personal-message = Your { -app-name } Storage is full, so some files aren’t being uploaded.
storage-quota-banner-group-message =
    { $count ->
        [one] Files can’t be uploaded to the group “{ $group }” because the owner’s { -app-name } Storage is full.
       *[other]
            { $ownerCount ->
                [one] Files can’t be uploaded to { $count } groups because the owner’s { -app-name } Storage is full.
               *[other] Files can’t be uploaded to { $count } groups because the owners’ { -app-name } Storage is full.
            }
    }
storage-quota-banner-manage-storage = Manage Storage
connector-version-warning = The { -app-name } Connector must be updated to work with this version of { -app-name }.
userjs-pref-warning = Some { -app-name } settings have been overridden using an unsupported method. { -app-name } will revert them and restart.
migrate-extra-fields-progress-headline = Updating Items…
migrate-extra-fields-progress-message = Migrating new fields from Extra field
fulltext-indexing-progress-title = Indexing
fulltext-indexing-progress-message = Full-text search results may be incomplete until indexing finishes.
long-tag-fixer-window-title =
    .title = Split Tags
long-tag-fixer-button-dont-split =
    .label = Don’t Split
menu-normalize-attachment-titles =
    .label = Normalize Attachment Titles…
normalize-attachment-titles-title = Normalize Attachment Titles
normalize-attachment-titles-text =
    { -app-name } automatically renames files on disk using parent item metadata, but it uses separate, simpler titles such as “Full Text PDF”, “Preprint PDF”, or “PDF” for primary attachments to keep the items list cleaner and avoid duplicating information.
    
    In older versions of { -app-name }, as well as when using certain plugins, attachment titles could be changed unnecessarily to match the filenames.
    
    Would you like to update the selected attachments to use simpler titles? Only primary attachments with titles that match the filename will be changed.
banner-close-button =
    .aria-label = Dismiss notification
plugins-blocked-plugin =
    .message = This plugin has been disabled by { -app-name }.
plugins-blocked-plugin-reason =
    .message = This plugin has been disabled by { -app-name }: { $reason }
data-dir-unsupported-storage = This can happen if the { -app-name } data directory is in a cloud storage folder (OneDrive, Dropbox, etc.) or on a network share.
data-dir-not-writable = { -app-name } can’t write to { $path }.
data-dir-use-default-location = You may be able to fix this by using the default location in your home folder instead. If your { -app-name } data is in the current location, move it to the recommended location before selecting “{ $button }”.
data-dir-check-parent-write-access = Make sure you have write access to { $path } and that security software isn’t preventing { -app-name } from writing to the disk.
data-dir-in-installation-dir-selected = The data directory cannot be inside the { -app-name } installation folder.
data-dir-in-installation-dir-existing = Your { -app-name } data directory is inside the { -app-name } installation folder, where it could be lost when { -app-name } is updated or uninstalled.
startup-error-incomplete-update = A { -app-name } update wasn’t installed completely. Download and reinstall { -app-name } from { $domain }.
login-manager-reset = { -app-name } was unable to read your saved login information, so it has been reset. Please log in again in the { preferences-pane-account } pane of the { -app-name } settings.
login-manager-open-profile-directory = Open Profile Directory
os-keystore-save-failed =
    { PLATFORM() ->
        [macos] { -app-name } couldn’t access the { -os-name } Keychain to securely save your credentials. Make sure your Keychain is accessible and try again.
        [windows] { -app-name } couldn’t use { -os-name } Credential Manager to securely save your credentials. Try again or restart { -app-name }.
       *[other] { -app-name } couldn’t access your { -os-name } keyring to securely save your credentials. Make sure a keyring service such as GNOME Keyring or KWallet is installed and running, and try again.
    }
os-keystore-read-failed =
    { PLATFORM() ->
        [macos] { -app-name } couldn’t access the { -os-name } Keychain to read your saved credentials. Make sure your Keychain is accessible and try again.
        [windows] { -app-name } couldn’t use { -os-name } Credential Manager to read your saved credentials. Try again or restart { -app-name }.
       *[other] { -app-name } couldn’t access your { -os-name } keyring to read your saved credentials. Make sure a keyring service such as GNOME Keyring or KWallet is installed and running, and try again.
    }
os-keystore-read-unrecoverable =
    { PLATFORM() ->
        [macos] { -app-name } couldn’t read your saved credentials from the { -os-name } Keychain.
        [windows] { -app-name } couldn’t read your saved credentials from { -os-name } Credential Manager.
       *[other] { -app-name } couldn’t read your saved credentials from your { -os-name } keyring.
    } You’ll need to set up syncing again in the { -app-name } settings.
os-keystore-save-unencrypted = { -app-name } can save your credentials unencrypted instead. Anyone with access to your { -app-name } profile folder would then be able to read them.
os-keystore-save-unencrypted-button = Save Anyway
os-keystore-migrate-failed =
    { PLATFORM() ->
        [macos] { -app-name } couldn’t access the { -os-name } Keychain to encrypt your stored credentials. Your credentials remain stored unencrypted on disk. Make sure your Keychain is accessible and restart { -app-name }.
        [windows] { -app-name } couldn’t encrypt your stored credentials. Your credentials remain stored unencrypted on disk. Restart { -app-name } and try again.
       *[other] { -app-name } couldn’t access your { -os-name } keyring to encrypt your stored credentials. Your credentials remain stored unencrypted on disk. Make sure a keyring service such as GNOME Keyring or KWallet is installed and running, and restart { -app-name }.
    }
search-button =
    .label = Cerca
save-search-new-button =
    .label = Save Search…
save-search-edit-button =
    .label = Desa
save-search-name-title = Desa la cerca
save-search-name-message = Enter a name for the saved search:
saved-search-close-confirmation-title = Editing Saved Search
saved-search-close-confirmation-body = Do you want to save changes you made to this saved search?
item-pane-batch-editing-prompt =
    .aria-label = Batch editing
item-pane-batch-editing-enable =
    .label = Edit Multiple Items…
item-pane-batch-editing-multiple-values-placeholder = Multiple
item-pane-batch-editing-clear-values = Clear all values
item-pane-batch-editing-header =
    { $count ->
        [one] Editing { $count } item
       *[other] Editing { $count } items
    }
item-pane-batch-editing-done =
    .label = { general-done }
undo-action-edit-metadata =
    { $count ->
        [one] Edit Metadata
       *[other] Edit Metadata for { $count } Items
    }
undo-action-edit-field =
    { $count ->
        [one] Edit of “{ $field }”
       *[other] Edit of “{ $field }” for { $count } Items
    }
undo-action-normalize-attachment-titles = Normalize Attachment Title
undo-action-trash =
    { $count ->
        [one] Trash Item
       *[other] Trash { $count } Items
    }
undo-action-restore-items =
    { $count ->
        [one] Restore Item
       *[other] Restore { $count } Items
    }
undo-action-trash-collection =
    { $count ->
        [one] Trash Collection
       *[other] Trash { $count } Collections
    }
undo-action-trash-search =
    { $count ->
        [one] Trash Saved Search
       *[other] Trash { $count } Saved Searches
    }
undo-action-restore-collection =
    { $count ->
        [one] Restore Collection
       *[other] Restore { $count } Collections
    }
undo-action-restore-objects =
    { $count ->
        [one] Restore Object
       *[other] Restore { $count } Objects
    }
undo-action-add-to-collection =
    { $count ->
        [one] Add to Collection
       *[other] Add { $count } Items to Collection
    }
undo-action-remove-from-collection =
    { $count ->
        [one] Remove from Collection
       *[other] Remove { $count } Items from Collection
    }
undo-action-move-to-collection =
    { $count ->
        [one] Move to Collection
       *[other] Move { $count } Items to Collection
    }
undo-action-rename-collection = Reanomena la col·lecció
undo-action-move-collection = Move Collection
undo-action-add-tag =
    { $count ->
        [one] Add Tag
       *[other] Add Tag to { $count } Items
    }
undo-action-change-tag = Change Tag
undo-action-split-tag = Split Tag
undo-action-remove-tag =
    { $count ->
        [one] Remove Tag
       *[other] Remove Tag from { $count } Items
    }
undo-action-remove-tags-from-item =
    { $count ->
        [one] Remove Tag
       *[other] Remove { $count } Tags
    }
undo-action-remove-all-tags = Remove All Tags
undo-action-edit-note = Edita la nota
undo-action-add-creator = Add Creator
undo-action-remove-creator = Remove Creator
undo-action-edit-creator = Edit Creator
undo-action-reorder-creator = Reorder Creator
undo-action-change-type = Canvia el tipus d'element
undo-action-change-parent-item =
    { $count ->
        [one] Change Parent Item
       *[other] Change Parent for { $count } Items
    }
undo-action-convert-to-standalone =
    { $count ->
        [one] Convert to Standalone
       *[other] Convert { $count } Items to Standalone
    }
undo-action-add-related = Add Related
undo-action-remove-related = Remove Related
undo-action-relate-items = Elements relacionats
undo-action-unrelate-items = Unrelate Items
undo-action-merge-items =
    { $count ->
        [one] Merge Item
       *[other] Merge { $count } Items
    }
undo-action-add-annotation =
    { $count ->
        [1] Add Annotation
        [one] Add { $count } Annotation
       *[other] Add { $count } Annotations
    }
undo-action-edit-annotation =
    { $count ->
        [1] Edit Annotation
        [one] Edit { $count } Annotation
       *[other] Edit { $count } Annotations
    }
undo-action-delete-annotation =
    { $count ->
        [1] Delete Annotation
        [one] Delete { $count } Annotation
       *[other] Delete { $count } Annotations
    }
undo-action-convert-annotation =
    { $count ->
        [1] Convert Annotation
        [one] Convert { $count } Annotation
       *[other] Convert { $count } Annotations
    }
undo-action-merge-annotations =
    { $count ->
        [one] Merge { $count } Annotation
       *[other] Merge { $count } Annotations
    }
menu-edit-undo-action = Undo { $action }
menu-edit-redo-action = Redo { $action }
local-api-authorize-title = Local API Authorization
local-api-authorize-text = “{ $appName }”, an application running on your computer, wants to modify your { -app-name } library.
