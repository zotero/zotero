general-sentence-separator = { " " }
general-key-control = Ctrl
general-key-shift = Maiús
general-key-alt = Alt
general-key-option = Opción
general-key-command = Comando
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
general-print = Imprimir
general-remove = Eliminar
general-add = Engadir
general-remind-me-later = Acórdamo despois
general-dont-ask-again = Non preguntar de novo
general-choose-file = Escoller ficheiro...
general-open-settings = Abrir axustes
general-settings = Axustes...
general-help = Axuda
general-tag = Etiqueta
general-got-it = Acadado
general-done = Feito
general-view-troubleshooting-instructions = Ver instrucións para solución de problemas
general-go-back = Voltar
general-accept = Aceptar
general-cancel = Cancelar
cancel-button =
    .label = { general-cancel }
general-show-in-library = Amosar na biblioteca
general-open-in-new-tab = Abrir en nova lapela
general-open-in-new-window = Abrir en nova fiestra
general-restartApp = Reiniciar { -app-name }
general-restartInTroubleshootingMode = Reiniciar en modo solución de erros
general-save = Gardar
general-clear = Borrar
clear-button =
    .label = { general-clear }
general-update = Actualizar
general-reset-to-default = Restituír os valores predeterminados
general-back = Atrás
general-edit = Editar
general-cut = Cortar
general-copy = Copiar
general-paste = Pegar
general-find = Procurar
general-delete = Eliminar
general-hide = Agochar
general-insert = Inserir
general-and = e
general-et-al = et al.
general-previous = Anterior
general-next = Seguinte
general-learn-more = Saber máis
general-more-information = Máis información
general-warning = Advertencia
general-type-to-continue = Escribe “{ $text }” para continuar.
general-continue = Continuar
general-allow = Permitir
general-always-allow = Permitir sempre
general-deny = Denegar
general-red = Vermello
general-orange = Laranxa
general-yellow = Amarelo
general-green = Verde
general-teal = Turquesa
general-blue = Azul
general-purple = Morado
general-magenta = Maxenta
general-violet = Violeta
general-maroon = Marrón
general-gray = Gris
general-black = Negro
general-loading = Cargando...
db-checking-integrity = Revisando a integridade da base de datos...
db-repairing = Reparando a base de datos...
citation-style-label = Estilo de cita:
language-label = Lingua:
menu-custom-group-submenu =
    .label = Máis opcións...
menu-file-show-in-finder =
    .label = Mostrar no Finder
menu-file-show-file =
    .label = Mostrar o ficheiro
menu-file-show-files =
    .label = Mostrar ficheiros
menu-print =
    .label = { general-print }
menu-density =
    .label = Densidade
add-attachment = Engadir un anexo
new-note = Nota nova
menu-add-by-identifier =
    .label = Engadir por Identificador...
menu-add-attachment =
    .label = { add-attachment }
menu-add-standalone-file-attachment =
    .label = Engadir ficheiro...
menu-add-standalone-linked-file-attachment =
    .label = Engadir ligazón a un ficheiro...
menu-add-child-file-attachment =
    .label = Anexar ficheiro...
menu-add-child-linked-file-attachment =
    .label = Anexar a ligazón do ficheiro...
menu-add-child-linked-url-attachment =
    .label = Anexar ligazón web...
menu-new-note =
    .label = { new-note }
menu-new-standalone-note =
    .label = Nova nota aillada
menu-new-item-note =
    .label = Nova nota de elemento
menu-restoreToLibrary =
    .label = Restaurar na biblioteca
menu-deletePermanently =
    .label = Borrar permanentemente
menu-tools-plugins =
    .label = Complementos
menu-view-columns-move-left =
    .label = Mover a columna á esquerda
menu-view-columns-move-right =
    .label = Mover a columna á dereita
menu-view-hide-context-annotation-rows =
    .label = Esconder as anotacións non concordantes
menu-view-note-font-size =
    .label = Tamaño tipográfico das notas
menu-view-note-tab-font-size =
    .label = Tamaño de fonte da lapela de nota
menu-show-tabs-menu =
    .label = Amosar menú das lapelas
menu-new-library-tab =
    .label = Nova lapela de biblioteca
menu-new-window =
    .label = Nova fiestra
menu-edit-copy-annotation =
    .label =
        { $count ->
            [one] Copiar anotación
           *[other] Copiar { $count } anotacións
        }
main-window-command =
    .label = Biblioteca
main-window-key =
    .key = L
zotero-toolbar-tabs-menu =
    .tooltiptext = Listar todas as lapelas
filter-collections = Filtrar coleccións
zotero-collections-search =
    .placeholder = { filter-collections }
zotero-collections-search-btn =
    .tooltiptext = { filter-collections }
zotero-tabs-menu-filter =
    .placeholder = Buscar lapelas
zotero-tabs-menu-close-button =
    .title = Pechar lapela
zotero-toolbar-tabs-scroll-forwards =
    .title = Desprazar cara adiante
zotero-toolbar-tabs-scroll-backwards =
    .title = Desprazar cara atrás
toolbar-add-attachment =
    .tooltiptext = { add-attachment }
recently-read = Lido recentemente
collections-menu-show-recently-read =
    .label = Amosar { recently-read }
item-menu-remove-from-recently-read =
    .label = Eliminar de { recently-read }
collections-menu-clear-all-last-read =
    .label = Limpar tódalas datas das últimas lecturas...
recently-read-clear-all-confirm = Tódalas datas das últimas lecturas nesta biblioteca serán borradas.
items-list-load-error-plugin = Error cargando a lista de elementos. Desabilitar o complemento “{ $plugin }” e reiniciar  { -app-name } pode resolver este problema.
items-section-collections-selected =
    { $count ->
        [one] { $count } colección seleccionada
       *[other] { $count } coleccións seleccionadas
    }
items-section-searches-selected =
    { $count ->
        [one] { $count } busca gardada seleccionada
       *[other] { $count } buscas gardadas seleccionadas
    }
items-section-sources-selected =
    { $count ->
        [one] { $count } fonte seleccionada
       *[other] { $count } fontes seleccionadas
    }
items-section-library-collections =
    { $count ->
        [one] { $library } ({ $count } colección seleccionada)
       *[other] { $library } ({ $count } coleccións seleccionadas)
    }
items-section-library-searches =
    { $count ->
        [one] { $library } ({ $count } busca gardada seleccionada)
       *[other] { $library } ({ $count } buscas gardadas seleccionadas)
    }
items-section-library-sources =
    { $count ->
        [one] { $library } ({ $count } fonte seleccionada)
       *[other] { $library } ({ $count } fontes seleccionadas)
    }
items-section-library-recently-read = { $library } ({ recently-read })
items-section-library = { $library }
collections-menu-open-in-new-tab =
    .label =
        { $count ->
            [one] Abrir en nova lapela
           *[other] Abrir en novas lapelas
        }
collections-menu-open-in-new-window =
    .label = Abrir en nova fiestra
collections-menu-rename =
    .label = Renomear
edit-saved-search = Editar Procura Gravada
collections-menu-edit-search =
    .label = Editar busca
collections-menu-duplicate-search =
    .label = Duplicar busca
collections-menu-move-collection =
    .label = Mover a
collections-menu-copy-collection =
    .label = Copiar a
collections-menu-export =
    .label = Exportar...
collections-menu-generate-report =
    .label = Xerar informe
collections-menu-create-bibliography =
    .label = Crear bibliografía
collections-menu-unsubscribe =
    .label = Cancela-la subscrición...
collections-menu-delete =
    .label =
        { $count ->
            [one] Eliminar colección...
           *[other] Eliminar coleccións...
        }
collections-menu-delete-with-items =
    .label =
        { $count ->
            [one] Eliminar colección e elementos...
           *[other] Eliminar coleccións e elementos...
        }
collections-menu-delete-search =
    .label =
        { $count ->
            [one] Eliminar busca...
           *[other] Eliminar buscas...
        }
collections-menu-hide =
    .label = { general-hide }
collections-delete-title =
    { $count ->
        [one] Eliminar colección
       *[other] Eliminar coleccións
    }
collections-delete-message =
    { $count ->
        [one] Seguro que quere eliminar esta colección?
       *[other] Seguro que quere eliminar { $count } coleccións?
    }
collections-delete-keep-items =
    { $count ->
        [one] Os elementos nesta colección non serán eliminados.
       *[other] Os elementos nestas coleccións non serán eliminados.
    }
collections-delete-with-items-title =
    { $count ->
        [one] Eliminar colección e elementos
       *[other] Eliminar coleccións e elementos
    }
collections-delete-with-items-message =
    { $count ->
        [one] Seguro que quere eliminar esta colección e mover tódolos elementos nela ao Lixo?
       *[other] Seguro que quere eliminar { $count } coleccións e mover tódolos elementos nelas ao Lixo?
    }
collections-delete-search-title =
    { $count ->
        [one] Eliminar busca
       *[other] Eliminar buscas
    }
collections-delete-search-message =
    { $count ->
        [one] Seguro que quere eliminar esta busca?
       *[other] Seguro que quere eliminar { $count } buscas?
    }
item-creator-moveDown =
    .label = Baixar
item-creator-moveToTop =
    .label = Mover a arriba
item-creator-moveUp =
    .label = Subir
item-menu-viewAttachment =
    .label =
        Abrir { $numAttachments ->
            [one]
                { $attachmentType ->
                    [pdf] PDF
                    [epub] EPUB
                    [snapshot] captura
                    [note] nota
                   *[other] anexo
                }
           *[other]
                { $attachmentType ->
                    [pdf] PDFs
                    [epub] EPUBs
                    [snapshot] capturas
                    [note] notas
                   *[other] anexos
                }
        } { $openIn ->
            [tab] en nova lapela
            [window] en nova fiestra
           *[other] { "" }
        }
item-menu-add-file =
    .label = Ficheiro
item-menu-add-linked-file =
    .label = Arquivo ligado
item-menu-add-url =
    .label = Ligazón web
item-menu-change-parent-item =
    .label = Cambiar o elemento superior...
item-menu-relate-items =
    .label = Conectar elementos
item-menu-unrelate-items =
    .label = Desconectar elementos
view-online = Ver en liña
item-menu-option-view-online =
    .label = { view-online }
item-button-view-online =
    .tooltiptext = { view-online }
locate-view-on-service =
    .label = Ver en { $service }
file-renaming-file-renamed-to = Arquivo renomeado como  { $filename }
file-access-error-fs-corrupted = Segundo { -os-name }, o arquivo ou disco está corrompido. Chequee o disco que contén o arquivo.
itembox-button-options =
    .tooltiptext = Abrir o menú de contexto
itembox-button-merge =
    .aria-label = Escoller versión do campo { $field }
create-parent-intro = Introduce un DOI, ISBN, PMID, arXiv ID, ou bibcode ADS para identificar este ficheiro
reader-use-dark-mode-for-content =
    .label = Usar modo escuro para Contido
update-updates-found-intro-minor = Unha actualización para { -app-name } está dispoñíbel:
update-updates-found-desc = Recomendamos que actualice o máis axiña posíbel.
import-window =
    .title = Importar
import-where-from = De onde queres importar?
import-online-intro-title = Introdución
import-source-file =
    .label = Un ficheiro (BibTeX, RIS, Zotero RDF, etc.)
import-source-folder =
    .label = Un cartafol de PDFs ou doutros ficheiros
import-source-online =
    .label = { $targetApp } online import
import-options = Opcións
import-importing = Importando...
import-create-collection =
    .label = Poñer as coleccións e elementos importados nunha nova colección
import-recreate-structure =
    .label = Reconstruí-la estrutura de carpetas como coleccións
import-fileTypes-header = Tipos de arquivo para ser importados:
import-fileTypes-pdf =
    .label = PDFs
import-fileTypes-other =
    .placeholder = Outros arquivos segundo modelo, separado por comas (por ex., *.jpg,*.png)
import-file-handling = Xestión de ficheiros
import-file-handling-store =
    .label = Copiar arquivos á carpeta de almacenamento de  { -app-name }
import-file-handling-link =
    .label = Ligar os ficheiros coa posición orixinal
import-fileHandling-description = Os arquivos ligados non poden ser sincronizados por { -app-name }.
import-online-new =
    .label = Descargar só os novos elementos; non actualizar os elementos importados con anterioridade
import-mendeley-username = Nome de usuario
import-mendeley-password = Contrasinal
general-error = Erro
file-interface-import-error = Erro ao intentar importar o ficheiro seleccionado. Asegúrese de que o ficheiro é válido e volva intentalo.
file-interface-import-complete = Completouse a importación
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
import-mendeley-cannot-decrypt = A base de datos de Mendeley seleccionada non pode ser descifrada. Isto pode ocorrer se o arquivo da base de datos foi renomeado. Mirar <a data-l10n-name="mendeley-import-kb">Como importo unha biblioteca de Mendeley a Zotero?</a> para máis información.
import-mendeley-unsupported = O arquivo seleccionado non parece ser unha base de datos de Mendeley. Ver <a data-l10n-name="mendeley-import-kb">Como importo unha biblioteca de Mendeley a Zotero?</a> para máis información.
import-mendeley-db-in-use = A dase de datos de Mendeley seleccionada está en uso. Peche o escritorio de Mendeley e inténteo de novo.
file-interface-import-error-translator = Ocorreu un erro importando o arquivo seleccionado con “{ $translator }”. Asegúrese que o arquivo é válido e inténteo de novo.
import-online-intro = No seguinte paso pediráselle iniciar a sesión en { $targetAppOnline } e permitir o acceso de { -app-name }. Isto é necesario para importar a súa biblioteca de { $targetApp } a { -app-name }.
import-online-intro2 = { -app-name } nunca terá acceso ao seu contrasinal de { $targetApp }.
import-online-form-intro = Entre as súas credenciais para iniciar sesión en { $targetAppOnline }. Isto é necesario para importar a súa biblioteca en { $targetApp } a { -app-name }.
import-online-wrong-credentials = O inicio de sesión en { $targetApp } fallou. Entre de novo as súas credenciais.
import-online-blocked-by-plugin = A importación non pode continuar co complemento { $plugin } instalado. Desabilite este complemento e inténteo de novo.
import-online-relink-only =
    .label = Volver a ligar as citas de Mendeley Desktop
import-online-relink-kb = { general-more-information }
import-online-connection-error = { -app-name } non puido conectar con { $targetApp }. Por favor, comprobe a súa conexión a internet e vólvao intentar.
tab-title-multiple-collections = Múltiple
tabs-reopen-closed-window =
    .label = Abrir de novo a fiestra pechada
tabs-pin =
    .label = Prender lapela
tabs-unpin =
    .label = Desprender lapela
items-table-cell-notes =
    .aria-label =
        { $count ->
            [one] { $count } nota
           *[other] { $count } notas
        }
items-column-added-by = Engadido por
items-column-modified-by = Modificado por
items-column-last-read = Lido por última vez
report-error =
    .label = Informar dun erro ...
rtfScan-wizard =
    .title = Esculcar RTF
rtfScan-introPage-description = { -app-name } pode extraer e reformatear citas, e insertar unha bibliografía en arquivos RTF automáticamente. Actualmente soporta citas en variantes dos seguintes formatos:
rtfScan-introPage-description2 = Para comezar escolla abaixo un ficheiro RTF de entrada e un ficheiro de saída:
rtfScan-input-file = Ficheiro de entrada:
rtfScan-output-file = Ficheiro de saída:
rtfScan-no-file-selected = Ningún ficheiro seleccionado
rtfScan-choose-input-file =
    .label = { general-choose-file }
    .aria-label = Escoller ficheiro de entrada
rtfScan-choose-output-file =
    .label = { general-choose-file }
    .aria-label = Escoller ficheiro de saída
rtfScan-intro-page = Introdución
rtfScan-scan-page = Esculcando as citas
rtfScan-scanPage-description = { -app-name } está escaneando o seu documento en busca de citas. Sexa paciente.
rtfScan-citations-page = Comproba os elementos citados
rtfScan-citations-page-description = Revise a lista de citas identificadas abaixo para asegurarse que { -app-name } seleccionou os elementos relativos correctamente. Calquera cita non relacionada ou ambigua debe ser resolta andte de proceder ao seguinte paso.
rtfScan-style-page = Formato de documentos
rtfScan-format-page = Formato de citas
rtfScan-format-page-description = { -app-name } está procesando e formateando o seu arquivo RTF. Sexa paciente.
rtfScan-complete-page = Esculcado completo do RTF
rtfScan-complete-page-description = O seu documento xa foi esculcado e procesado. Asegúrate de que o formato é correcto.
rtfScan-action-find-match =
    .title = Seleccionar elemento coincidente
rtfScan-action-accept-match =
    .title = Aceptar esta coincidencia
runJS-title = Executar JavaScript
runJS-editor-label = Código:
runJS-run = Executar
runJS-help = { general-help }
runJS-completed = completado con éxito
runJS-result =
    { $type ->
        [async] Return value:
       *[other] Result:
    }
runJS-run-async = Run as async function
bibliography-window =
    .title = { -app-name } - Crear cita/Bibliografía
bibliography-style-label = { citation-style-label }
bibliography-locale-label = { language-label }
bibliography-displayAs-label = Expor citas como:
bibliography-advancedOptions-label = Opcións avanzadas
bibliography-outputMode-label = Modo de saída:
bibliography-outputMode-citations =
    .label =
        { $type ->
            [citation] Citations
            [note] Notes
           *[other] Citations
        }
bibliography-outputMode-bibliography =
    .label = Bibliografía
bibliography-outputMethod-label = Método de saída:
bibliography-outputMethod-saveAsRTF =
    .label = Gardar como RTF
bibliography-outputMethod-saveAsHTML =
    .label = Gardar como HTML
bibliography-outputMethod-copyToClipboard =
    .label = Copiar no portaretallos
bibliography-outputMethod-print =
    .label = Imprimir
bibliography-manageStyles-label = Xestionar os estilos...
styleEditor-locatorType =
    .aria-label = Tipo de localizador
styleEditor-locatorInput = Locator input
styleEditor-citationStyle = { citation-style-label }
styleEditor-locale = { language-label }
styleEditor-editor =
    .aria-label = Editor de estilo
styleEditor-preview =
    .aria-label = Vista previa
stylePreview-generating = Xerando vistas previas...
publications-intro-page = As miñas publicacións
publications-intro = Os elementos que se engaden ás Miñas publicacións móstranse no teu perfil público na páxina de zotero.org. Se escolleu engadir ficheiros anexos, estes van a estar accesibles ao público baixo a licenza que especificase. Engade só aquel traballo que fixeras ti, e só aqueles ficheiros dos cales teñas permiso e queiras distribuílos.
publications-include-checkbox-files =
    .label = Incluír ficheiros
publications-include-checkbox-notes =
    .label = Incluír notas
publications-include-adjust-at-any-time = Podes precisar que se amosa e cando desde a colección As miñas publicacións
publications-intro-authorship =
    .label = Creei este traballo.
publications-intro-authorship-files =
    .label = Creei eu este traballo co que teño todos os dereitos para difundir os ficheiros que inclúe.
publications-sharing-page = Escolle como se comparte a túa obra
publications-sharing-keep-rights-field =
    .label = Manter o campo de dereitos de propiedade
publications-sharing-keep-rights-field-where-available =
    .label = Manter os mesmos dereitos de autor onde sexa posible
publications-sharing-text = Pode reservar todos os dereitos da túa obra, darlle unha licenza Creative Commons ou cedela ao dominio público. En calquera caso, a obra estará dispoñible para o público en zotero.org.
publications-sharing-prompt = Queres permitir que a túa obra se comparta con outros?
publications-sharing-reserved =
    .label = Non, só publicala en zotero.org.
publications-sharing-cc =
    .label = Si, baixo unha licenza Creative Commons
publications-sharing-cc0 =
    .label = Si, e que esa obra estea baixo o dominio público.
publications-license-page = Escolle unha licenza Creative Commons
publications-choose-license-text = Unha licenza Creative Commons permítelle aos demais facer copias de redistribuír a túa obra sempre e cando che dean crédito pola obra e fornezan dunha ligazón coa licenza, así como indicar se se fixeron máis cambios na obra. Pódense especificar máis condicións embaixo.
publications-choose-license-adaptations-prompt = Permite facer adaptacións da obra e que se compartan?
publications-choose-license-yes =
    .label = Si
    .accesskey = Y
publications-choose-license-no =
    .label = Non
    .accesskey = N
publications-choose-license-sharealike =
    .label = Si, sempre que os demais fagan o mesmo
    .accesskey = G
publications-choose-license-commercial-prompt = Permite un uso comercial da obra?
publications-buttons-add-to-my-publications =
    .label = Engadir ás miñas publicacións
publications-buttons-next-sharing =
    .label = Seguinte: Compartir
publications-buttons-next-choose-license =
    .label = Escoller unha licenza
licenses-cc-0 = CC0 1.0 Universal Public Domain Dedication
licenses-cc-by = Licenza Creative Commons Atribución 4.0 Internacional
licenses-cc-by-nd = Licenza Creative Commons Recoñecemento-Sen obra derivada  4.0 Internacional
licenses-cc-by-sa = Licenza Creative Commons Atribución - Compartir igual  4.0 Internacional
licenses-cc-by-nc = Licenza Creative Commons Recoñecemento-Non comercial  4.0 Internacional
licenses-cc-by-nc-nd = Licenza Creative Commons Atribución-Non comercial-Sen obra derivada  4.0 Internacional
licenses-cc-by-nc-sa = Licenza Creative Commons Atribución-Non comercial-Compartir igual  4.0 Internacional
licenses-cc-more-info = Be sure you have read the Creative Commons <a data-l10n-name="license-considerations">Considerations for licensors</a> before placing your work under a CC license. Note that the license you apply cannot be revoked, even if you later choose different terms or cease publishing the work.
licenses-cc0-more-info = Be sure you have read the Creative Commons <a data-l10n-name="license-considerations">CC0 FAQ</a> before applying CC0 to your work. Please note that dedicating your work to the public domain is irreversible, even if you later choose different terms or cease publishing the work.
debug-output-logging-restart-in-troubleshooting-mode-checkbox = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-menuitem =
    .label = Reiniciar en modo solución de erros...
    .accesskey = P
restart-in-troubleshooting-mode-dialog-title = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-dialog-description = { -app-name } se reiniciará con tódolos complementos desabilitados. Algunhas características podes non funcionar correctamente mentres o Modo de reparación está habilitado.
menu-ui-density =
    .label = Densidade
menu-ui-density-comfortable =
    .label = Confortábel
menu-ui-density-compact =
    .label = Compacto
pane-item-details = Detalles do elemento
pane-info = Información
pane-abstract = Sinopse
pane-attachments = Anexos
pane-notes = Notas
pane-note-info = Información da nota
pane-libraries-collections = Bibliotecas e coleccións
pane-tags = Etiquetas
pane-related = Relacionado(s)
pane-attachment-info = Información do anexo
pane-attachment-preview = Vista previa
pane-attachment-annotations = Anotacións
pane-header-attachment-associated =
    .label = Renomear o ficheiro asociado
item-details-pane =
    .aria-label = { pane-item-details }
section-info =
    .label = { pane-info }
section-abstract =
    .label = { pane-abstract }
section-attachments =
    .label =
        { $count ->
            [one] { $count } anexo
           *[other] { $count } anexos
        }
section-attachment-preview =
    .label = { pane-attachment-preview }
section-attachments-annotations =
    .label =
        { $count ->
            [one] { $count } anotación
           *[other] { $count } anotacións
        }
section-attachments-move-to-trash-message = Seguro que queres mover “{ $title }” ao lixo?
section-notes =
    .label =
        { $count ->
            [one] { $count } nota
           *[other] { $count } notas
        }
section-libraries-collections =
    .label = { pane-libraries-collections }
section-tags =
    .label =
        { $count ->
            [one] { $count } etiqueta
           *[other] { $count } etiquetas
        }
section-related =
    .label = { $count } relacionado(s)
section-attachment-info =
    .label = { pane-attachment-info }
section-button-remove =
    .tooltiptext = { general-remove }
section-button-add =
    .tooltiptext = { general-add }
section-button-expand =
    .dynamic-tooltiptext = Expandir sección
    .label = Expandir a sección { $section }
section-button-collapse =
    .dynamic-tooltiptext = Colapsar sección
    .label = Colapsar a sección { $section }
annotations-count =
    { $count ->
        [one] { $count } anotación
       *[other] { $count } anotacións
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
    .label = Subir a sección
sidenav-reorder-down =
    .label = Baixar a sección
sidenav-reorder-reset =
    .label = Restituír a orde das seccións
toggle-item-pane =
    .tooltiptext = Alternar panel de elementos
toggle-context-pane =
    .tooltiptext = Alternar panel de contexto
pin-section =
    .label = Fixar sección
unpin-section =
    .label = Desfixar sección
collapse-other-sections =
    .label = Colapsar outras seccións
expand-all-sections =
    .label = Expandir todas as seccións
abstract-field =
    .placeholder = Engadir sinopse...
tag-field =
    .aria-label = { general-tag }
tagselector-search =
    .placeholder = Filtrar etiquetas
context-notes-search =
    .placeholder = Buscar notas
context-notes-return-button =
    .aria-label = { general-go-back }
context-notes-open-in-new-tab =
    .label = { general-open-in-new-tab }
context-notes-open-in-new-window =
    .label = { general-open-in-new-window }
new-collection = Colección nova
menu-new-collection =
    .label = { new-collection }
toolbar-new-collection =
    .tooltiptext = { new-collection }
new-collection-dialog =
    .title = Nova colección
    .buttonlabelaccept = Crear colección
new-collection-name = Nome:
new-collection-create-in = Crear en:
show-publications-menuitem =
    .label = Mostrar As miñas publicacións
attachment-info-title = Título
attachment-info-filename = Nome de ficheiro
attachment-info-accessed = Consultado
attachment-info-page-count = Contador de páxinas
attachment-info-modified = Modificado
attachment-info-index = Indexado
attachment-info-convert-note =
    .label =
        Migrar a nota { $type ->
            [standalone] aillada
            [child] inferior
           *[unknown] nova
        }
    .tooltiptext = Non se soporta engadir notas a anexos, pero pode editar esta nota logo de migrala a unha nota independente.
section-note-info =
    .label = { pane-note-info }
note-info-title = Título
note-info-parent-item = Elemento superior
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
note-info-date-created = Creado
note-info-date-modified = Modificado
note-info-size = Tamaño
note-info-word-count = Número de palabras
note-info-character-count = Número de caracteres
item-title-empty-note = Nota sen título
attachment-preview-placeholder = Non hai anexos para mostrar na vista previa
attachment-rename-from-parent =
    .tooltiptext = Renomear arquivo como o elemento superior
account-log-in = Iniciar sesión
account-not-logged-in-text = Inicie sesión na súa conta de Zotero para sincroniza-los seus datos.
account-error-login-session-expired = A súa sesión venceu. Inténteo de novo.
toggle-preview =
    .label =
        { $type ->
            [open] Agochar
            [collapsed] Mostrar
           *[unknown] Alternar
        } vista previa do anexo
annotation-image-not-available = [Imaxe non dispoñíbel]
quicksearch-mode =
    .aria-label = Modo de busca rápida
quicksearch-input =
    .aria-label = Busca rápida
    .placeholder = { $placeholder }
    .aria-description = { $placeholder }
advanced-search = Busca avanzada
menuitem-advanced-search =
    .label = { advanced-search }
quicksearch-advanced-search-button =
    .tooltiptext = { advanced-search }
    .aria-label = { advanced-search }
advanced-search-close =
    .tooltiptext = Pechar busca avanzada
advanced-search-expand =
    .tooltiptext = Expandir busca avanzada
advanced-search-collapse =
    .tooltiptext = Colapsar busca avanzada
item-pane-header-view-as =
    .label = Ver como
item-pane-header-none =
    .label = Ningún
item-pane-header-title =
    .label = Título
item-pane-header-titleCreatorYear =
    .label = Título, creador, ano
item-pane-header-bibEntry =
    .label = Entrada de bibliografía
item-pane-header-more-options =
    .label = Máis opcións
item-pane-message-items-selected =
    { $count ->
        [0] No items selected
        [one] { $count } item selected
       *[other] { $count } items selected
    }
item-pane-message-collections-selected =
    { $count ->
        [one] { $count } colección seleccionada
       *[other] { $count } coleccións seleccionadas
    }
item-pane-message-searches-selected =
    { $count ->
        [one] { $count } busca seleccionada
       *[other] { $count } buscas seleccionadas
    }
item-pane-message-objects-selected =
    { $count ->
        [one] { $count } obxecto seleccionado
       *[other] { $count } obxectos seleccionados
    }
item-pane-message-unselected =
    { $count ->
        [0] Non hai elementos nesta vista
        [one] { $count } elemento nesta vista
       *[other] { $count } elementos nesta vista
    }
item-pane-message-objects-unselected =
    { $count ->
        [0] Non hai obxectos nesta vista
        [one] { $count } obxecto nesta vista
       *[other] { $count } obxectos nesta vista
    }
item-pane-duplicates-merge-items =
    .label =
        { $count ->
            [one] Combinar { $count } elemento
           *[other] Combinar { $count } elementos
        }
locate-library-lookup-no-resolver = You must choose a resolver from the { $pane } pane of the { -app-name } settings.
architecture-win32-warning-message = Cambie a { -app-name } 64-bits para un mellor rendemento. Non afectará aos seus datos.
architecture-warning-action = Descargar { -app-name } 64-bit
architecture-x64-on-arm64-message = { -app-name } is running in emulated mode. A native version of { -app-name } will run more efficiently.
architecture-x64-on-arm64-action = Baixe { -app-name } para ARM64
first-run-guidance-authorMenu = { -app-name } lets you specify editors and translators too. You can turn an author into an editor or translator by selecting from this menu.
first-run-guidance-readAloud = { -app-name } pode lerlle os seus documentos con voces que semellan naturais.
advanced-search-remove-btn =
    .tooltiptext = Eliminar condición
advanced-search-add-btn =
    .tooltiptext = Engadir condición
advanced-search-group-btn =
    .tooltiptext = Engadir grupo de condicións
advanced-search-remove-group-btn =
    .tooltiptext = Eliminar grupo
advanced-search-ungroup-btn =
    .tooltiptext = Desagrupar condicións
advanced-search-result-level-menu =
    .aria-label = Tipo de resultado
advanced-search-result-level-prefix-root =
    .value = Procurar
advanced-search-join-prefix-root =
    .value = concordando
advanced-search-result-level-any =
    .label = calquera elementos
advanced-search-result-level-item =
    .label = elementos principais
advanced-search-result-level-attachment =
    .label = anexos
advanced-search-result-level-note =
    .label = notas
advanced-search-result-level-annotation =
    .label = apuntamentos
advanced-search-binding-menu =
    .aria-label = Concordar co mesmo elemento
advanced-search-binding-separate =
    .label = por separado
advanced-search-binding-same-attachment =
    .label = no mesmo anexo
advanced-search-binding-same-note =
    .label = na mesma nota
advanced-search-binding-same-annotation =
    .label = na mesma anotación
advanced-search-of-the-following =
    .value = das seguintes
advanced-search-binding-hint-attachment =
    .value = Estas condicións poden coincidir con varios anexos.
advanced-search-binding-hint-note =
    .value = Estas condicións poden coincidir con varias notas.
advanced-search-binding-hint-annotation =
    .value = Estas condicións poden coincidir con varias anotacións.
advanced-search-level-warning-mixed = Todas estas condicións non poden coincidir co mesmo elemento, de maneira que esta busca nunca retornará resultados. Intente concordando “{ $matchAny }” das mesmas, ou estableza o tipo de resultado como “{ $topLevelItems }”.
advanced-search-level-warning-unreachable = Esta busca ten unha condición non aplicábel ao tipo de resultado escollido. Estableza o tipo de resultado a “{ $topLevelItems }”. ou elimine a condición incompatíbel.
advanced-search-group-warning-unreachable =
    A condition here cannot be in the same { $entity ->
        [attachment] attachment
        [note] note
       *[annotation] annotation
    }. Match these separately or remove the incompatible condition.
advanced-search-group-warning-mixed = Todas estas condicións non poden coincidir co mesmo elemento, de maneira que este grupo nunca concordará. Intente concordando “{ $matchAny }” das mesmas, ou estableza o tipo de resultado como “{ $topLevelItems }”.
advanced-search-bind-same-attachment =
    .label = Concordar o mesmo anexo
advanced-search-bind-same-note =
    .label = Concordar a mesma nota
advanced-search-bind-same-annotation =
    .label = Concordar a mesma anotación
advanced-search-conditions-menu =
    .aria-label = Buscar condición
    .label = { $label }
advanced-search-operators-menu =
    .aria-label = Operador
    .label = { $label }
advanced-search-condition-input =
    .aria-label = Valor
    .label = { $label }
search-operator-isEmpty = está baleira
search-operator-isNotEmpty = non está baleira
search-conditions-tooltip-fields = Campos:
search-conditions-collection = Colección:
search-conditions-savedSearch = Busca gardada
search-conditions-itemTypeID = Tipo de elemento
search-query-keyword-creator = por
search-query-keyword-publication = en, publicación, revista
search-query-keyword-item-type = tipo
search-query-keyword-language = lingua
search-query-keyword-abstract = sinopse
search-query-keyword-fulltext = texto completo, texto
search-query-keyword-date = ano
search-query-keyword-date-before = antes de
search-query-keyword-date-after = despois de, dende
search-query-keyword-date-added = engadido
search-query-keyword-date-modified = modificado
search-query-keyword-no-annotations = ningunha anotación
search-query-keyword-has-annotations = ten anotacións
search-query-keyword-no-notes = ningunha nota
search-query-keyword-has-notes = ten notas
search-query-keyword-no-tags = ningunha etiqueta
search-query-keyword-has-tags = ten etiquetas
search-query-keyword-no-attachments = ningún anexo
search-query-keyword-has-attachments = ten anexos
search-query-keyword-and = e
search-query-keyword-or = ou
search-query-keyword-no = non
search-query-keyword-has = ten
search-query-keyword-days = día, días
search-query-keyword-weeks = semana, semanas
search-query-keyword-months = mes, meses
search-query-keyword-years = ano, anos
search-query-keyword-range = entre 2020 e 2025, dende 2020 a 2025, de 2020 a 2025
search-query-keyword-range-excluded = non entre 2020 e 2025
search-conditions-tag = Etiqueta
search-conditions-numTags = # de etiquetas
search-conditions-numNotes = # de notas
search-conditions-numAttachments = # de anexos
search-conditions-numAnnotations = # de anotacións
search-conditions-note = Nota
search-conditions-childNote = Nota filla
search-conditions-creator = Creador
search-conditions-thesisType = Tipo de tese
search-conditions-reportType = Tipo de informe
search-conditions-videoRecordingFormat = Formato de gravación de vídeo
search-conditions-audioFileType = Tipo de ficheiro de son
search-conditions-audioRecordingFormat = Formato de gravación de son
search-conditions-letterType = Tipo de carta
search-conditions-interviewMedium = Medio da entrevista
search-conditions-manuscriptType = Tipo de manuscrito
search-conditions-presentationType = Tipo de presentación
search-conditions-mapType = Tipo de mapa
search-conditions-artworkMedium = Medio de ilustracións
search-conditions-dateModified = Data na que se modificou
search-conditions-fulltextContent = Contido do anexo
search-conditions-programmingLanguage = Linguaxe de programación
search-conditions-fileTypeID = Tipo de ficheiro anexo
search-conditions-attachmentStorageType = Tipo de almacenamento do anexo
search-conditions-lastRead = Última lectura do anexo
search-conditions-annotationText = Texto da nota
search-conditions-annotationComment = Comentario da nota
search-conditions-annotationType = Tipo da anotación
search-conditions-annotationColor = Cor da anotación
search-conditions-annotationAuthor = Autor da anotación
search-conditions-anyField = Calquera campo
search-conditions-titleCreatorYear = Título, creador, ano
search-conditions-submenu-attachment = Anexo
search-conditions-submenu-annotation = Anotación
search-conditions-short-fulltextContent = Contido
search-conditions-short-fileTypeID = Tipo de ficheiro
search-conditions-short-attachmentStorageType = Tipo de almacenamento
search-conditions-short-lastRead = Lido por última vez
search-conditions-short-annotationText = Texto
search-conditions-short-annotationComment = Comentario
search-conditions-short-annotationType = Tipo
search-conditions-short-annotationColor = Cor
search-conditions-short-annotationAuthor = Autor
find-pdf-files-added =
    { $count ->
        [one] { $count } ficheiro engadido
       *[other] { $count } ficheiros engadidos
    }
select-items-window =
    .title = Seleccionar elementos
select-items-dialog =
    .buttonlabelaccept = Seleccionar
select-items-convertToStandalone =
    .label = Mudar a aillado
select-items-convertToStandaloneAttachment =
    .label =
        { $count ->
            [one] Mudar a anexo aillado
           *[other] Mudar a anexos aillados
        }
select-items-convertToStandaloneNote =
    .label =
        { $count ->
            [one] Mudar a nota aillada
           *[other] Mudar a notas ailladas
        }
file-type-webpage = Páxina web
file-type-image = Imaxe
file-type-pdf = PDF
file-type-audio = Son
file-type-video = Vídeo
file-type-presentation = Presentación
file-type-document = Documento
file-type-ebook = Libro electrónico
attachment-storage-type-storedFile = Arquivo almacenado
attachment-storage-type-linkedFile = Arquivo ligado
attachment-storage-type-webLink = Ligazón web
attachment-open-from-link-title = Abrir arquivo
attachment-open-from-link-confirm = “{ $filename }” abrirase noutra aplicación. Abra só arquivos de persoas de confianza.
attachment-open-from-link-button = Abrir
attachment-open-executable = “{ $filename }” non pode ser aberto por { -app-name }  porque é unha aplicación ou secuencia de comandos.
post-upgrade-message = A aplicación actualizouse á <span data-l10n-name="post-upgrade-appver">{ -app-name } { $version }</span>! Saiba máis acerca das<a data-l10n-name="new-features-link">novidades</a>.
post-upgrade-remind-me-later =
    .label = { general-remind-me-later }
post-upgrade-done =
    .label = { general-done }
text-action-paste-and-search =
    .label = Pegar e buscar
mac-word-plugin-install-message = Zotero necesita acceder aos datos de Microsoft Word para instala-lo complemento de Microsoft Word.
mac-word-plugin-install-folder-message = { -app-name } necesita acceder á carpeta de inicio de Microsoft Word para instala-lo complemento de Microsoft Word.
mac-word-plugin-install-action-button =
    .label = Instalar o complemento de Microsoft Word.
mac-word-plugin-install-remind-later-button =
    .label = { general-remind-me-later }
mac-word-plugin-install-dont-ask-again-button =
    .label = { general-dont-ask-again }
mac-word-plugin-install-folder-dialog-title = Instala-lo complemento na carpeta de inicio de Microsoft Word
mac-word-plugin-install-folder-dialog-button = Instalar
mac-word-plugin-install-wrong-folder-selected = A carpeta suxerida debe ser seleccionada. Inténteo de novo sen escoller unha carpeta diferente.
mac-word-plugin-install-folder-missing =
    { $source ->
        [settings] Word hasn’t finished setting up its startup folder. Open Word once, and then try again.
       *[other] Word hasn’t finished setting up its startup folder. Open Word once, and then install the Word plugin from the Cite pane of the { -app-name } settings.
    }
integration-upgrade-template-title = Actualización do complemento dispoñíbel
integration-upgrade-template-faster = Unha actualización do complemento de { -app-name }  para Microsoft Word fai moito máis rápida a actualización de citas, especialmente en documentos grandes. Precisará reiniciar Microsoft Word despois da actualización.
integration-upgrade-template-outdated = O complemento de { -app-name } para  { $client }  está desactualizado.
integration-upgrade-template-update-button = Actualizar complemento
file-renaming-banner-message = Agora { -app-name } mantén os nomes dos arquivos anexos sincronizados automáticamente segundo os cambios dos elementos principais.
file-renaming-banner-documentation-link = { general-learn-more }
file-renaming-banner-settings-link = { general-settings }
storage-quota-banner-personal-message = O almacenamento de  { -app-name } está cheo, de modo que algúns arquivos non serán cargados.
storage-quota-banner-group-message =
    { $count ->
        [one] Files can’t be uploaded to the group “{ $group }” because the owner’s { -app-name } Storage is full.
       *[other]
            { $ownerCount ->
                [one] Files can’t be uploaded to { $count } groups because the owner’s { -app-name } Storage is full.
               *[other] Files can’t be uploaded to { $count } groups because the owners’ { -app-name } Storage is full.
            }
    }
storage-quota-banner-manage-storage = Xestionar almacenamento
connector-version-warning = O Conector de  { -app-name } debe ser actualizado para funcionar con esta versión de { -app-name }.
userjs-pref-warning = Algunhas preferencias de { -app-name } foron invalidadas empregando un método non soportado. { -app-name } as revertirá e se reiniciará.
migrate-extra-fields-progress-headline = Actualizando elementos...
migrate-extra-fields-progress-message = Migrando os novos campos dende o campo Extra
fulltext-indexing-progress-title = Indexación
fulltext-indexing-progress-message = A busca de resultados en texto completo pode estar incompleta até que a indexación finalice.
long-tag-fixer-window-title =
    .title = Dividir etiquetas
long-tag-fixer-button-dont-split =
    .label = Non dividir
menu-normalize-attachment-titles =
    .label = Normalizar os títulos dos anexos...
normalize-attachment-titles-title = Normalizar os títulos dos anexos
normalize-attachment-titles-text =
    { -app-name } renomea arquivos no disco automáticamente empregando os metadatos dos elementos superiores, pero utiliza títulos independentes, máis simples, tales como "Full Text PDF", "Preprint PDF", ou "PDF" para os anexos principais para manter a lista de elementos máis limpa e evitar información duplicada.
    
    En versións previas de { -app-name }, así como mediante o emprego de certos complementos, os títulos dos anexos podían ser modificados de maneira innecesaria para facelos coincidir cos nomes dos arquivos.
    
    Querría actualiza-los anexosseleccionados para empregar títulos máis simples? Só se modificarían os anexos principais con títulos coincidentes cos nomes dos arquivos.
banner-close-button =
    .aria-label = Descartar notificación
plugins-blocked-plugin =
    .message = O complemento foi desabilitado por { -app-name }.
plugins-blocked-plugin-reason =
    .message = This plugin has been disabled by { -app-name }: { $reason }
data-dir-unsupported-storage = Isto pode ocorrer se o directorio de datos de { -app-name } está nunha carpeta de almacenamento na nube (OneDrive, Dropbox, etc.) ou nunha rede compartida.
data-dir-not-writable = { -app-name } non pode escribir en { $path }.
data-dir-use-default-location = Pode lograr corrixir isto empregando a localización predeterminada na súa carpeta de usuario. Se os datos de { -app-name } están na localización actual, móvaos á localización aconsellada antes de escoller “{ $button }”.
data-dir-check-parent-write-access = Asegúrese que ten permiso de escritura en { $path } e que o software de seguridade non está impedindo que { -app-name } escriba no disco.
data-dir-in-installation-dir-selected = O directorio de datos non pode estar na carpeta de instalación de { -app-name }.
data-dir-in-installation-dir-existing = O seu directorio de datos de { -app-name } está dentro da carpeta de instalación de { -app-name }, donde se pode perder cando { -app-name } se actualice ou desinstale.
startup-error-incomplete-update = Unha actualización de { -app-name } non foi completada. Descargue e reinstale{ -app-name } de { $domain }.
login-manager-reset = { -app-name } foi incapaz de ler a súa información de inicio de sesión gardada, así que foi restituída. Inicie sesión de novo no panel { preferences-pane-account } das preferencias de { -app-name }.
login-manager-open-profile-directory = Abrir o directorio do perfil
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
os-keystore-save-unencrypted = { -app-name } pode gardar as súas credenciais non cifradas. Quenquera con acceso á súa carpeta de perfil de { -app-name } podería lelas.
os-keystore-save-unencrypted-button = Gardar de calquera maneira
os-keystore-migrate-failed =
    { PLATFORM() ->
        [macos] { -app-name } couldn’t access the { -os-name } Keychain to encrypt your stored credentials. Your credentials remain stored unencrypted on disk. Make sure your Keychain is accessible and restart { -app-name }.
        [windows] { -app-name } couldn’t encrypt your stored credentials. Your credentials remain stored unencrypted on disk. Restart { -app-name } and try again.
       *[other] { -app-name } couldn’t access your { -os-name } keyring to encrypt your stored credentials. Your credentials remain stored unencrypted on disk. Make sure a keyring service such as GNOME Keyring or KWallet is installed and running, and restart { -app-name }.
    }
search-button =
    .label = Buscar
save-search-new-button =
    .label = Gardar busca...
save-search-edit-button =
    .label = Gardar
save-search-name-title = Gardar a busca
save-search-name-message = Introducir un nome para a busca gardada:
saved-search-close-confirmation-title = Editar busca gardada
saved-search-close-confirmation-body = Quere garda-los cambios feitos nesta busca gardada?
item-pane-batch-editing-prompt =
    .aria-label = Batch editing
item-pane-batch-editing-enable =
    .label = Editar varios elementos...
item-pane-batch-editing-multiple-values-placeholder = Múltiple
item-pane-batch-editing-clear-values = Limpar tódolos valores
item-pane-batch-editing-header =
    { $count ->
        [one] Editar { $count } elemento
       *[other] Editar { $count } elementos
    }
item-pane-batch-editing-done =
    .label = { general-done }
undo-action-edit-metadata =
    { $count ->
        [one] Editar metadatos
       *[other] Editar metadatos de { $count } elementos
    }
undo-action-edit-field =
    { $count ->
        [one] Edición de “{ $field }”
       *[other] Edición de “{ $field }” para { $count } elementos
    }
undo-action-normalize-attachment-titles = Normalizar título do anexo
undo-action-trash =
    { $count ->
        [one] Trash Item
       *[other] Trash { $count } Items
    }
undo-action-restore-items =
    { $count ->
        [one] Restaurar elemento
       *[other] Restaurar { $count } elementos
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
        [one] Restaurar colección
       *[other] Restaurar { $count } coleccións
    }
undo-action-restore-objects =
    { $count ->
        [one] Restaurar obxecto
       *[other] Restaurar { $count } obxectos
    }
undo-action-add-to-collection =
    { $count ->
        [one] Engadir á colección
       *[other] Engadir { $count } elementos á colección
    }
undo-action-remove-from-collection =
    { $count ->
        [one] Eliminar da colección
       *[other] Eliminar { $count } elementos da colección
    }
undo-action-move-to-collection =
    { $count ->
        [one] Mover á colección
       *[other] Mover { $count } elementos á colección
    }
undo-action-rename-collection = Renomear colección
undo-action-move-collection = Mover colección
undo-action-add-tag =
    { $count ->
        [one] Engadir etiqueta
       *[other] Engadir etiqueta a { $count } elementos
    }
undo-action-change-tag = Cambiar etiqueta
undo-action-split-tag = Partir etiqueta
undo-action-remove-tag =
    { $count ->
        [one] Eliminar etiqueta
       *[other] Eliminar etiqueta de { $count } elementos
    }
undo-action-remove-tags-from-item =
    { $count ->
        [one] Eliminar etiqueta
       *[other] Eliminar { $count } etiquetas
    }
undo-action-remove-all-tags = Eliminar tódalas etiquetas
undo-action-edit-note = Editar a nota
undo-action-add-creator = Engadir creador/a
undo-action-remove-creator = Eliminar creador/a
undo-action-edit-creator = Editar creador/a
undo-action-reorder-creator = Reordenar creadores/as
undo-action-change-type = Cambiar o tipo de elemento
undo-action-change-parent-item =
    { $count ->
        [one] Cambiar-lo elemento superior
       *[other] Cambia-lo elemento superior de { $count } elementos
    }
undo-action-convert-to-standalone =
    { $count ->
        [one] Mudar a aillado
       *[other] Mudar { $count } elementos a aillados
    }
undo-action-add-related = Engadir relacionado(s)
undo-action-remove-related = Eliminar relacionado(s)
undo-action-relate-items = Relacionar elementos
undo-action-unrelate-items = Desconectar elementos
undo-action-merge-items =
    { $count ->
        [one] Fusionar elemento
       *[other] Fusionar { $count } elementos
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
        [one] Fusionar { $count } anotación.
       *[other] Fusionar { $count } anotacións
    }
menu-edit-undo-action = Desfacer { $action }
menu-edit-redo-action = Refacer { $action }
local-api-authorize-title = Autorización da API local
local-api-authorize-text = “{ $appName }”, unha aplicaci|on en execución no seu ordenador, quere modificar a súa biblioteca de { -app-name }.
