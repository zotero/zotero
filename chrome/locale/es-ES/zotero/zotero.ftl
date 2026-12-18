general-sentence-separator = { " " }
general-key-control = Control
general-key-shift = Mayús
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
        [macos] Suprimir
       *[other] Retroceso
    }
-os-name =
    { PLATFORM() ->
        [macos] macOS
        [windows] Windows
       *[other] Linux
    }
general-print = Imprimir
general-remove = Eliminar
general-add = Añadir
general-remind-me-later = Recuérdamelo más tarde
general-dont-ask-again = No volver a preguntar
general-choose-file = Elegir archivo...
general-open-settings = Abrir ajustes
general-settings = Ajustes...
general-help = Ayuda
general-tag = Etiqueta
general-got-it = Entendido
general-done = Hecho
general-view-troubleshooting-instructions = Ver las instrucciones de solución de problemas
general-go-back = Volver atrás
general-accept = Aceptar
general-cancel = Cancelar
cancel-button =
    .label = { general-cancel }
general-show-in-library = Mostrar en la biblioteca
general-open-in-new-tab = Abrir en una pestaña nueva
general-open-in-new-window = Abrir en una ventana nueva
general-restartApp = Reiniciar { -app-name }
general-restartInTroubleshootingMode = Reiniciar en modo de solución de problemas
general-save = Guardar
general-clear = Limpiar
clear-button =
    .label = { general-clear }
general-update = Actualizar
general-reset-to-default = Restablecer valores predeterminados
general-back = Atrás
general-edit = Editar
general-cut = Cortar
general-copy = Copiar
general-paste = Pegar
general-find = Buscar
general-delete = Borrar
general-hide = Ocultar
general-insert = Insertar
general-and = y
general-et-al = et al.
general-previous = Anterior
general-next = Siguiente
general-learn-more = Más información
general-more-information = Más información
general-warning = Advertencia
general-type-to-continue = Introduzca “{ $text }” para continuar.
general-continue = Continuar
general-allow = Permitir
general-always-allow = Permitir siempre
general-deny = Negar
general-red = Rojo
general-orange = Naranja
general-yellow = Amarillo
general-green = Verde
general-teal = Verde azulado
general-blue = Azul
general-purple = Púrpura
general-magenta = Magenta
general-violet = Violeta
general-maroon = Granate
general-gray = Gris
general-black = Negro
general-loading = Cargando...
db-checking-integrity = Comprobando la integridad de la base de datos…
db-repairing = Reparando la base de datos…
citation-style-label = Estilo de cita:
language-label = Idioma:
menu-custom-group-submenu =
    .label = Más opciones...
menu-file-show-in-finder =
    .label = Mostrar en el buscador
menu-file-show-file =
    .label = Mostrar archivo
menu-file-show-files =
    .label = Mostrar archivos
menu-print =
    .label = { general-print }
menu-density =
    .label = Densidad
add-attachment = Añadir adjunto
new-note = Nueva nota
menu-add-by-identifier =
    .label = Añadir por identificador
menu-add-attachment =
    .label = { add-attachment }
menu-add-standalone-file-attachment =
    .label = Añadir archivo...
menu-add-standalone-linked-file-attachment =
    .label = Añadir enlace a archivo...
menu-add-child-file-attachment =
    .label = Adjuntar archivo...
menu-add-child-linked-file-attachment =
    .label = Adjuntar enlace a archivo...
menu-add-child-linked-url-attachment =
    .label = Adjuntar enlace web...
menu-new-note =
    .label = { new-note }
menu-new-standalone-note =
    .label = Nueva nota independiente
menu-new-item-note =
    .label = Nueva nota de elemento
menu-restoreToLibrary =
    .label = Restaurar a la biblioteca
menu-deletePermanently =
    .label = Eliminar permanentemente...
menu-tools-plugins =
    .label = Extensiones
menu-view-columns-move-left =
    .label = Mover columna a la izquierda
menu-view-columns-move-right =
    .label = Mover columna a la derecha
menu-view-hide-context-annotation-rows =
    .label = Ocultar anotaciones que no coinciden
menu-view-note-font-size =
    .label = Tamaño de fuente de notas
menu-view-note-tab-font-size =
    .label = Tamaño de fuente de la pestaña Notas
menu-show-tabs-menu =
    .label = Mostrar menú de pestañas
menu-new-library-tab =
    .label = Nueva pestaña Biblioteca
menu-new-window =
    .label = Nueva ventana
menu-edit-copy-annotation =
    .label =
        { $count ->
            [one] Copiar anotación
            [many] Copiar { $count } anotaciones
           *[other] Copiar { $count } anotaciones
        }
main-window-command =
    .label = Biblioteca
main-window-key =
    .key = L
zotero-toolbar-tabs-menu =
    .tooltiptext = Listar todas las pestañas
filter-collections = Filtrar colecciones
zotero-collections-search =
    .placeholder = { filter-collections }
zotero-collections-search-btn =
    .tooltiptext = { filter-collections }
zotero-tabs-menu-filter =
    .placeholder = Buscar pestañas
zotero-tabs-menu-close-button =
    .title = Cerrar pestaña
zotero-toolbar-tabs-scroll-forwards =
    .title = Desplazarse hacia adelante
zotero-toolbar-tabs-scroll-backwards =
    .title = Desplazarse hacia atrás
toolbar-add-attachment =
    .tooltiptext = { add-attachment }
recently-read = Leído recientemente
collections-menu-show-recently-read =
    .label = Mostrar { recently-read }
item-menu-remove-from-recently-read =
    .label = Eliminar de { recently-read }…
collections-menu-clear-all-last-read =
    .label = Borrar todas las fechas de última lectura…
recently-read-clear-all-confirm = Se borrarán todas las fechas de «Última lectura» de esta biblioteca.
items-list-load-error-plugin = Error al cargar la lista de elementos. Desactivar el complemento «{ $plugin }» y reiniciar { -app-name } podría solucionar este problema.
items-section-collections-selected =
    { $count ->
        [one] { $count } colección seleccionada
        [many] { $count } colecciones seleccionadas
       *[other] { $count } colecciones seleccionadas
    }
items-section-searches-selected =
    { $count ->
        [one] Se han seleccionado { $count } búsqueda guardada
        [many] Se han seleccionado { $count } búsquedas guardadas
       *[other] Se han seleccionado { $count } búsquedas guardadas
    }
items-section-sources-selected =
    { $count ->
        [one] { $count } fuente seleccionada
        [many] { $count } fuentes seleccionadas
       *[other] { $count } fuentes seleccionadas
    }
items-section-library-collections =
    { $count ->
        [one] { $library } ({ $count } colección seleccionada)
        [many] { $library } ({ $count } colecciones seleccionadas)
       *[other] { $library } ({ $count } colecciones seleccionadas)
    }
items-section-library-searches =
    { $count ->
        [one] { $library } (se ha seleccionado { $count } búsqueda guardada)
        [many] { $library } (se han seleccionado { $count } búsquedas guardadas)
       *[other] { $library } (se han seleccionado { $count } búsquedas guardadas)
    }
items-section-library-sources =
    { $count ->
        [one] { $library } ({ $count } fuente seleccionada)
        [many] { $library } ({ $count } fuentes seleccionadas)
       *[other] { $library } ({ $count } fuentes seleccionadas)
    }
items-section-library-recently-read = { $library } ({ recently-read })
items-section-library = { $library }
collections-menu-open-in-new-tab =
    .label =
        { $count ->
            [one] Abrir en nueva pestaña
            [many] Abrir en nuevas pestañas
           *[other] Abrir en nuevas pestañas
        }
collections-menu-open-in-new-window =
    .label = Abrir en una ventana nueva
collections-menu-rename =
    .label = Renombrar
edit-saved-search = Editar búsqueda guardada
collections-menu-edit-search =
    .label = Editar búsqueda
collections-menu-duplicate-search =
    .label = Búsqueda de duplicados
collections-menu-move-collection =
    .label = Mover a
collections-menu-copy-collection =
    .label = Copiar a
collections-menu-export =
    .label = Exportar...
collections-menu-generate-report =
    .label = Generar informe...
collections-menu-create-bibliography =
    .label = Crear bibliografía
collections-menu-unsubscribe =
    .label = Darse de baja…
collections-menu-delete =
    .label =
        { $count ->
            [one] Eliminar colección...
            [many] Eliminar colecciones…
           *[other] Eliminar colecciones…
        }
collections-menu-delete-with-items =
    .label =
        { $count ->
            [one] Eliminar colección y elementos…
            [many] Eliminar colecciones y elementos…
           *[other] Eliminar colecciones y elementos…
        }
collections-menu-delete-search =
    .label =
        { $count ->
            [one] Eliminar búsqueda…
            [many] Eliminar búsquedas…
           *[other] Eliminar búsquedas…
        }
collections-menu-hide =
    .label = { general-hide }
collections-delete-title =
    { $count ->
        [one] Eliminar colección
        [many] Eliminar colecciones
       *[other] Eliminar colecciones
    }
collections-delete-message =
    { $count ->
        [one] ¿Está seguro de que quiere eliminar esta colección?
        [many] ¿Está seguro de que quiere eliminar { $count } colecciones?
       *[other] ¿Está seguro de que quiere eliminar { $count } colecciones?
    }
collections-delete-keep-items =
    { $count ->
        [one] Los elementos de esta colección no se eliminarán.
        [many] Los elementos de estas colecciones no se eliminarán.
       *[other] Los elementos de estas colecciones no se eliminarán.
    }
collections-delete-with-items-title =
    { $count ->
        [one] Eliminar colección y elementos
        [many] Eliminar colecciones y elementos
       *[other] Eliminar colecciones y elementos
    }
collections-delete-with-items-message =
    { $count ->
        [one] ¿Está seguro de que quiere eliminar esta colección y mover todos los elementos que contienen a la papelera?
        [many] ¿Está seguro de que quiere eliminar { $count } colecciones y mover todos los elementos que contienen a la papelera?
       *[other] ¿Está seguro de que quiere eliminar { $count } colecciones y mover todos los elementos que contienen a la papelera?
    }
collections-delete-search-title =
    { $count ->
        [one] Eliminar búsqueda
        [many] Eliminar búsquedas
       *[other] Eliminar búsquedas
    }
collections-delete-search-message =
    { $count ->
        [one] ¿Está seguro de que quiere eliminar esta búsqueda?
        [many] ¿Está seguro de que quiere eliminar { $count } búsquedas?
       *[other] ¿Está seguro de que quiere eliminar { $count } búsquedas?
    }
item-creator-moveDown =
    .label = Bajar
item-creator-moveToTop =
    .label = Mover al principio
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
                   *[other] adjunto
                }
           *[other]
                { $attachmentType ->
                    [pdf] PDFs
                    [epub] EPUBs
                    [snapshot] capturas
                    [note] notas
                   *[other] adjuntos
                }
        } { $openIn ->
            [tab] en nueva pestaña
            [window] en nueva ventana
           *[other] { "" }
        }
item-menu-add-file =
    .label = Archivo
item-menu-add-linked-file =
    .label = Archivo enlazado
item-menu-add-url =
    .label = Enlace web
item-menu-change-parent-item =
    .label = Cambiar elemento principal...
item-menu-relate-items =
    .label = Relacionar elementos
item-menu-unrelate-items =
    .label = Elementos no relacionados
view-online = Ver en línea
item-menu-option-view-online =
    .label = { view-online }
item-button-view-online =
    .tooltiptext = { view-online }
locate-view-on-service =
    .label = Ver en { $service }
file-renaming-file-renamed-to = Archivo renombrado a { $filename }
file-access-error-fs-corrupted = { -os-name } ha indicado que el archivo o el disco están dañados. Realice una comprobación del disco en la unidad que contiene el archivo.
itembox-button-options =
    .tooltiptext = Abrir menú contextual
itembox-button-merge =
    .aria-label = Seleccione la versión del campo { $field }
create-parent-intro = Introduzca un DOI, ISBN, PMID, arXiv ID o ADS Bibcode para identificar este archivo:
reader-use-dark-mode-for-content =
    .label = Usar el modo oscuro para el contenido
update-updates-found-intro-minor = Hay disponible una actualización para { -app-name }:
update-updates-found-desc = Se recomienda aplicar esta actualización lo antes posible.
import-window =
    .title = Importar
import-where-from = ¿Desde dónde quiere importar?
import-online-intro-title = Introducción
import-source-file =
    .label = Un archivo (BibTex, RIS, Zotero RDF, etc.)
import-source-folder =
    .label = Una carpeta de PDF u otros archivos
import-source-online =
    .label = importación en línea de { $targetApp }
import-options = Opciones
import-importing = Importando...
import-create-collection =
    .label = Coloca colecciones y elementos importados en una nueva colección
import-recreate-structure =
    .label = Volver a crear la estructura de carpetas como colecciones
import-fileTypes-header = Tipos de archivos a importar:
import-fileTypes-pdf =
    .label = PDF
import-fileTypes-other =
    .placeholder = Otros archivos por patrón, separados por comas (por ejemplo, *.jpg,*.png)
import-file-handling = Manejo de archivos
import-file-handling-store =
    .label = Copiar archivos a la carpeta de almacenamiento de { -app-name }
import-file-handling-link =
    .label = Enlazar a archivos en ubicación original
import-fileHandling-description = Los archivos enlazados no pueden ser sincronizados por { -app-name }.
import-online-new =
    .label = Descargar solo los elementos nuevos; no actualizar los elementos previamente importados
import-mendeley-username = Nombre de usuario
import-mendeley-password = Contraseña
general-error = Error
file-interface-import-error = Ha ocurrido un error al intentar importar el archivo seleccionado. Asegúrese de que el archivo es válido e inténtelo de nuevo.
file-interface-import-complete = Importación completada
file-interface-items-were-imported =
    { $numItems ->
        [0] No se importó ningún elemento
        [one] Se importó un elemento
       *[other] { $numItems } elementos se importaron
    }
file-interface-items-were-relinked =
    { $numRelinked ->
        [0] No se ha vuelto a vincular ningún elemento
        [one] Se ha vuelto a vincular un elemento
       *[other] { $numRelinked } elementos se han vuelto a vincular
    }
import-mendeley-cannot-decrypt = No se ha podido descifrar la base de datos de Mendeley seleccionada. Esto puede ocurrir si se ha cambiado el nombre del archivo de la base de datos. Consulte <a data-l10n-name="mendeley-import-kb">¿Cómo importar una biblioteca de Mendely a Zotero? </a> para obtener más información
import-mendeley-unsupported = El archivo seleccionado no parece ser una base de datos de Mendeley. Consulte <a data-l10n-name="mendeley-import-kb">¿Cómo importar una biblioteca de Mendeley a Zotero?</a> para obtener más información.
import-mendeley-db-in-use = Se está utilizando la base de datos de Mendeley seleccionada. Cierre Mendeley Desktop e inténtelo de nuevo.
file-interface-import-error-translator = Se ha producido un error al importar el archivo seleccionado con "{ $translator }". Asegúrese de que el archivo es válido e inténtelo de nuevo.
import-online-intro = En el siguiente paso se le pedirá que inicie sesión en { $targetAppOnline } y conceda acceso a { -app-name }. Esto es necesario para importar su biblioteca { $targetApp } a { -app-name }.
import-online-intro2 = { -app-name } nunca verá ni almacenará su contraseña de { $targetApp }.
import-online-form-intro = Por favor, introduzca sus credenciales para iniciar sesión en { $targetAppOnline }. Esto es necesario para importar su biblioteca { $targetApp } a { -app-name }.
import-online-wrong-credentials = Error al iniciar sesión en { $targetApp }. Vuelva a introducir sus credenciales e inténtelo de nuevo.
import-online-blocked-by-plugin = La importación no puede continuar con { $plugin } instalado. Por favor, desactive esta extensión e inténtelo de nuevo.
import-online-relink-only =
    .label = Volver a vincular las citas de Mendeley Desktop
import-online-relink-kb = { general-more-information }
import-online-connection-error = { -app-name } no ha podido conectarse a { $targetApp }. Compruebe su conexión a Internet e inténtelo de nuevo.
tab-title-multiple-collections = Múltiple
tabs-reopen-closed-window =
    .label = Volver a abrir la ventana cerrada
tabs-pin =
    .label = Anclar pestaña
tabs-unpin =
    .label = Desanclar pestaña
items-table-cell-notes =
    .aria-label =
        { $count ->
            [one] { $count } Nota
            [many] { $count } Notas
           *[other] { $count } Notas
        }
items-column-added-by = Añadido por
items-column-modified-by = Modificado por
items-column-last-read = Última lectura
report-error =
    .label = Informar de errores...
rtfScan-wizard =
    .title = Escaneo RTF
rtfScan-introPage-description = { -app-name } puede extraer y reformatear automáticamente citas e insertar una bibliografía en archivos RTF. Actualmente admite citas en variaciones de los siguientes formatos:
rtfScan-introPage-description2 = Para comenzar, seleccione a continuación un archivo de entrada RTF y un archivo de salida:
rtfScan-input-file = Archivo de entrada:
rtfScan-output-file = Archivo de salida:
rtfScan-no-file-selected = Ningún archivo seleccionado
rtfScan-choose-input-file =
    .label = { general-choose-file }
    .aria-label = Elegir archivo de entrada
rtfScan-choose-output-file =
    .label = { general-choose-file }
    .aria-label = Elegir archivo de salida
rtfScan-intro-page = Introducción
rtfScan-scan-page = Escaneando por citas
rtfScan-scanPage-description = { -app-name } está escaneando su documento en busca de citas. Por favor, tenga paciencia.
rtfScan-citations-page = Verificar elementos citados
rtfScan-citations-page-description = Revise la lista de citas reconocidas que aparece a continuación para asegurarse de que { -app-name } ha seleccionado correctamente los elementos correspondientes. Cualquier cita no mapeada o ambigua debe resolverse antes de proceder al siguiente paso.
rtfScan-style-page = Formato de documento
rtfScan-format-page = Formato de citas
rtfScan-format-page-description = { -app-name } está procesando y formateando su archivo RTF. Tenga paciencia.
rtfScan-complete-page = Escaneado RTF completado
rtfScan-complete-page-description = Su documento ha sido escaneado y procesado. Por favor, asegúrese de que esté formateado correctamente.
rtfScan-action-find-match =
    .title = Seleccione el elemento correspondiente
rtfScan-action-accept-match =
    .title = Aceptar esta coincidencia
runJS-title = Ejecutar JavaScript
runJS-editor-label = Código:
runJS-run = Ejecutar
runJS-help = { general-help }
runJS-completed = completado con éxito
runJS-result =
    { $type ->
        [async] Valor de retorno:
       *[other] Resultado:
    }
runJS-run-async = Ejecutar como función asíncrona
bibliography-window =
    .title = { -app-name } - Crear cita/bibliografía
bibliography-style-label = { citation-style-label }
bibliography-locale-label = { language-label }
bibliography-displayAs-label = Mostrar citas como:
bibliography-advancedOptions-label = Opciones avanzadas
bibliography-outputMode-label = Modo de salida:
bibliography-outputMode-citations =
    .label =
        { $type ->
            [citation] Citaciones
            [note] Notas
           *[other] Citaciones
        }
bibliography-outputMode-bibliography =
    .label = Bibliografí­a
bibliography-outputMethod-label = Método de salida:
bibliography-outputMethod-saveAsRTF =
    .label = Guardar como RTF
bibliography-outputMethod-saveAsHTML =
    .label = Guardar como HTML
bibliography-outputMethod-copyToClipboard =
    .label = Copiar al portapapeles
bibliography-outputMethod-print =
    .label = Imprimir
bibliography-manageStyles-label = Gestionar estilos...
styleEditor-locatorType =
    .aria-label = Tipo de localizador
styleEditor-locatorInput = Entrada del localizador
styleEditor-citationStyle = { citation-style-label }
styleEditor-locale = { language-label }
styleEditor-editor =
    .aria-label = Editor de estilo
styleEditor-preview =
    .aria-label = Previsualizar
stylePreview-generating = Generando vistas previas…
publications-intro-page = Mis publicaciones
publications-intro = Los elementos que añada a Mis publicaciones se mostrarán en su página de perfil en zotero.org. Si elige incluir los archivos adjuntos, se pondrán a disposición del público bajo la licencia que especifique. Añada únicamente trabajos que usted mismo haya creado e incluya archivos solo si tiene los derechos para distribuirlos y desea hacerlo.
publications-include-checkbox-files =
    .label = Incluir archivos
publications-include-checkbox-notes =
    .label = Incluir notas
publications-include-adjust-at-any-time = Puedes ajustar lo que se mostrará en cualquier momento desde la colección Mis publicaciones.
publications-intro-authorship =
    .label = Yo creé este trabajo.
publications-intro-authorship-files =
    .label = Yo creé este trabajo y poseo los derechos para distribuirlo incluyendo sus archivos.
publications-sharing-page = Elija cómo se puede compartir su trabajo
publications-sharing-keep-rights-field =
    .label = Mantener el campo Derechos existente
publications-sharing-keep-rights-field-where-available =
    .label = Mantener el campo de Derechos existente donde esté disponible
publications-sharing-text = Puede reservarse todos los derechos de su trabajo, licenciarlo bajo una licencia Creative Commons o publicarlo en dominio público. En todos los casos, el trabajo se pondrá a disposición del público a través de zotero.org.
publications-sharing-prompt = ¿Le gustaría permitir que otros compartan su trabajo?
publications-sharing-reserved =
    .label = No, publicar mi trabajo únicamente en zotero.org.
publications-sharing-cc =
    .label = Sí, bajo una licencia Creative Commons
publications-sharing-cc0 =
    .label = Sí, y colocar mi trabajo en el dominio público
publications-license-page = Elija una licencia Creative Commons
publications-choose-license-text = Una licencia Creative Commons permite que otros copien y redistribuyan su trabajo siempre que proporcionen el crédito apropiado, proporcionen un enlace a la licencia e indiquen si se realizaron cambios. Las condiciones adicionales se pueden especificar a continuación.
publications-choose-license-adaptations-prompt = ¿Permitir compartir adaptaciones de su trabajo?
publications-choose-license-yes =
    .label = Sí
    .accesskey = Y
publications-choose-license-no =
    .label = No
    .accesskey = N
publications-choose-license-sharealike =
    .label = Sí, siempre que se comparta bajo la misma licencia
    .accesskey = S
publications-choose-license-commercial-prompt = ¿Permitir el uso comercial de su trabajo?
publications-buttons-add-to-my-publications =
    .label = Añadir a Mis publicaciones
publications-buttons-next-sharing =
    .label = Siguiente: Compartir
publications-buttons-next-choose-license =
    .label = Escoge una licencia
licenses-cc-0 = CC0 1.0 Dedicación Universal al Dominio Público
licenses-cc-by = Licencia Creative Commons Atribución 4.0 Internacional
licenses-cc-by-nd = Licencia Creative Commons Atribución-NoDerivadas 4.0 Internacional
licenses-cc-by-sa = Licencia Creative Commons Atribución-CompartirIgual 4.0 Internacional
licenses-cc-by-nc = Licencia Creative Commons Atribución-NoComercial 4.0 Internacional
licenses-cc-by-nc-nd = Licencia Creative Commons Atribución-NoComercial-NoDerivadas 4.0 Internacional
licenses-cc-by-nc-sa = Licencia Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional
licenses-cc-more-info = Asegúrese de haber leído las condiciones de uso de Creative Commons <a data-l10n-name="license-considerations">Consideraciones para los licenciantes</a> antes de poner su obra bajo una licencia CC. Tenga en cuenta que la licencia que aplique no puede revocarse, aunque más adelante elija condiciones diferentes o deje de publicar la obra.
licenses-cc0-more-info = Asegúrese de haber leído las condiciones de uso de Creative Commons <a data-l10n-name="license-considerations">CC0 FAQ</a> antes de poner su obra bajo licencia CC0. Tenga en cuenta que dedicar su obra al dominio público es irreversible, aunque más adelante elija condiciones diferentes o deje de publicar la obra.
debug-output-logging-restart-in-troubleshooting-mode-checkbox = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-menuitem =
    .label = Reiniciar en modo de solución de problemas...
    .accesskey = T
restart-in-troubleshooting-mode-dialog-title = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-dialog-description = { -app-name } se reiniciará con todas las extensiones desactivadas. Es posible que algunas funciones no funcionen correctamente mientras esté activado el modo de solución de problemas.
menu-ui-density =
    .label = Densidad
menu-ui-density-comfortable =
    .label = Confortable
menu-ui-density-compact =
    .label = Compacto
pane-item-details = Detalles del elemento
pane-info = Información
pane-abstract = Resumen
pane-attachments = Adjuntos
pane-notes = Notas
pane-note-info = Información de la nota
pane-libraries-collections = Bibliotecas y colecciones
pane-tags = Etiquetas
pane-related = Relacionado
pane-attachment-info = Adjuntar información
pane-attachment-preview = Previsualizar
pane-attachment-annotations = Anotaciones
pane-header-attachment-associated =
    .label = Renombrar el archivo asociado
item-details-pane =
    .aria-label = { pane-item-details }
section-info =
    .label = { pane-info }
section-abstract =
    .label = { pane-abstract }
section-attachments =
    .label =
        { $count ->
            [one] { $count } Adjunto
            [many] { $count } Adjuntos
           *[other] { $count } Adjuntos
        }
section-attachment-preview =
    .label = { pane-attachment-preview }
section-attachments-annotations =
    .label =
        { $count ->
            [one] { $count } Anotación
            [many] { $count } Anotaciones
           *[other] { $count } Anotaciones
        }
section-attachments-move-to-trash-message = ¿Está seguro de que desea mover «{ $title }» a la papelera?
section-notes =
    .label =
        { $count ->
            [one] { $count } Nota
            [many] { $count } Notas
           *[other] { $count } Notas
        }
section-libraries-collections =
    .label = { pane-libraries-collections }
section-tags =
    .label =
        { $count ->
            [one] { $count } Etiqueta
            [many] { $count } Etiquetas
           *[other] { $count } Etiquetas
        }
section-related =
    .label = { $count } Relacionado
section-attachment-info =
    .label = { pane-attachment-info }
section-button-remove =
    .tooltiptext = { general-remove }
section-button-add =
    .tooltiptext = { general-add }
section-button-expand =
    .dynamic-tooltiptext = Ampliar sección
    .label = Expandir { $section }  sección
section-button-collapse =
    .dynamic-tooltiptext = Contraer sección
    .label = Contraer { $section } sección
annotations-count =
    { $count ->
        [one] { $count } Anotación
        [many] { $count } Anotaciones
       *[other] { $count } Anotaciones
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
    .label = Mover sección hacia arriba
sidenav-reorder-down =
    .label = Mover sección hacia abajo
sidenav-reorder-reset =
    .label = Restablecer orden de secciones
toggle-item-pane =
    .tooltiptext = Alternar panel de elementos
toggle-context-pane =
    .tooltiptext = Alternar panel contextual
pin-section =
    .label = Anclar sección
unpin-section =
    .label = Desanclar sección
collapse-other-sections =
    .label = Contraer otras secciones
expand-all-sections =
    .label = Ampliar todas las secciones
abstract-field =
    .placeholder = Añadir resumen...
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
new-collection = Nueva colección...
menu-new-collection =
    .label = { new-collection }
toolbar-new-collection =
    .tooltiptext = { new-collection }
new-collection-dialog =
    .title = Nueva colección
    .buttonlabelaccept = Crear collección
new-collection-name = Nombre:
new-collection-create-in = Crear en:
show-publications-menuitem =
    .label = Mostrar mis publicaciones
attachment-info-title = Título
attachment-info-filename = Nombre de archivo
attachment-info-accessed = Accedido
attachment-info-page-count = Número de páginas
attachment-info-modified = Modificado
attachment-info-index = Indexado
attachment-info-convert-note =
    .label =
        Migrar a nota { $type ->
            [standalone] independiente
            [child] elemento
           *[unknown] nuevo
        }
    .tooltiptext = Ya no es posible añadir notas a los archivos adjuntos, pero puedes editar esta nota migrándola a una nota independiente.
section-note-info =
    .label = { pane-note-info }
note-info-title = Título
note-info-parent-item = Elemento principal
note-info-parent-item-button =
    { $hasParentItem ->
        [true] { $parentItemTitle }
       *[false] Ninguno
    }
    .title =
        { $hasParentItem ->
            [true] Ver elemento principal en la biblioteca
           *[false] Ver elemento de nota en la biblioteca
        }
note-info-date-created = Creado
note-info-date-modified = Modificado
note-info-size = Tamaño
note-info-word-count = Recuento de palabras
note-info-character-count = Recuento de caracteres
item-title-empty-note = Nota sin título
attachment-preview-placeholder = No hay archivos adjuntos para la vista previa
attachment-rename-from-parent =
    .tooltiptext = Renombrar el archivo para que coincida con el elemento principal
account-log-in = Iniciar sesión
account-not-logged-in-text = Inicie sesión en su cuenta de Zotero para sincronizar sus datos.
account-error-login-session-expired = Su sesión ha caducado. Inténtelo de nuevo.
toggle-preview =
    .label =
        { $type ->
            [open] Ocultar
            [collapsed] Mostrar
           *[unknown] Alternar
        } vista previa del archivo adjunto
annotation-image-not-available = [Imagen no disponible]
quicksearch-mode =
    .aria-label = Modo de búsqueda rápida
quicksearch-input =
    .aria-label = Búsqueda rápida
    .placeholder = { $placeholder }
    .aria-description = { $placeholder }
advanced-search = Búsqueda avanzada
menuitem-advanced-search =
    .label = { advanced-search }
quicksearch-advanced-search-button =
    .tooltiptext = { advanced-search }
    .aria-label = { advanced-search }
advanced-search-close =
    .tooltiptext = Cerrar búsqueda avanzada
advanced-search-expand =
    .tooltiptext = Ampliar la búsqueda avanzada
advanced-search-collapse =
    .tooltiptext = Ocultar la búsqueda avanzada
item-pane-header-view-as =
    .label = Ver como
item-pane-header-none =
    .label = Ninguno
item-pane-header-title =
    .label = Título
item-pane-header-titleCreatorYear =
    .label = Título, Creador, Año
item-pane-header-bibEntry =
    .label = Entrada bibliográfica
item-pane-header-more-options =
    .label = Más opciones
item-pane-message-items-selected =
    { $count ->
        [0] Sin elementos seleccionados
        [one] { $count } elemento seleccionado
       *[other] { $count } elementos seleccionados
    }
item-pane-message-collections-selected =
    { $count ->
        [one] { $count } colección seleccionada
        [many] { $count } colecciones seleccionadas
       *[other] { $count } colecciones seleccionadas
    }
item-pane-message-searches-selected =
    { $count ->
        [one] { $count } búsqueda seleccionada
        [many] { $count } búsquedas seleccionadas
       *[other] { $count } búsquedas seleccionadas
    }
item-pane-message-objects-selected =
    { $count ->
        [one] { $count } objeto seleccionado
        [many] { $count } objetos seleccionados
       *[other] { $count } objetos seleccionados
    }
item-pane-message-unselected =
    { $count ->
        [0] No hay elementos en esta vista
        [one] { $count } elemento en esta vista
       *[other] { $count } elementos en esta vista
    }
item-pane-message-objects-unselected =
    { $count ->
        [0] No hay objetos en esta vista
        [one] { $count } objeto en esta vista
       *[other] { $count } objetos en esta vista
    }
item-pane-duplicates-merge-items =
    .label =
        { $count ->
            [one] Fusionar { $count } elemento
            [many] Fusionar { $count } elementos
           *[other] Fusionar { $count } elementos
        }
locate-library-lookup-no-resolver = Debe elegir un sistema de resolución en el panel { $pane } de los ajustes de { -app-name }.
architecture-win32-warning-message = Cambie a { -app-name } de 64 bits para obtener el mejor rendimiento. Sus datos no se verán afectados.
architecture-warning-action = Descargar { -app-name } de 64-bit
architecture-x64-on-arm64-message = { -app-name } se está ejecutando en modo emulado. Una versión nativa de { -app-name } se ejecutará de forma más eficiente.
architecture-x64-on-arm64-action = Descargar { -app-name } para ARM64
first-run-guidance-authorMenu = { -app-name } le permite especificar también editores y traductores. Puede convertir un autor en editor o traductor seleccionándolo en este menú.
first-run-guidance-readAloud = Ahora { -app-name } puede leerle sus documentos con voces que suenan muy naturales.
advanced-search-remove-btn =
    .tooltiptext = Eliminar condición
advanced-search-add-btn =
    .tooltiptext = Añadir condición
advanced-search-group-btn =
    .tooltiptext = Añadir grupo de condiciones
advanced-search-remove-group-btn =
    .tooltiptext = Eliminar grupo
advanced-search-ungroup-btn =
    .tooltiptext = Desagrupar condiciones
advanced-search-result-level-menu =
    .aria-label = Tipo de resultado
advanced-search-result-level-prefix-root =
    .value = Buscar
advanced-search-join-prefix-root =
    .value = coincidente
advanced-search-result-level-any =
    .label = cualquier artículo
advanced-search-result-level-item =
    .label = elementos de primer nivel
advanced-search-result-level-attachment =
    .label = adjuntos
advanced-search-result-level-note =
    .label = notas
advanced-search-result-level-annotation =
    .label = anotaciones
advanced-search-binding-menu =
    .aria-label = Coincidir con el mismo artículo
advanced-search-binding-separate =
    .label = por separado
advanced-search-binding-same-attachment =
    .label = en el mismo archivo adjunto
advanced-search-binding-same-note =
    .label = en la misma nota
advanced-search-binding-same-annotation =
    .label = en la misma anotación
advanced-search-of-the-following =
    .value = de lo siguiente
advanced-search-binding-hint-attachment =
    .value = Estas condiciones pueden coincidir con archivos adjuntos independientes.
advanced-search-binding-hint-note =
    .value = Estas condiciones pueden corresponder a notas distintas.
advanced-search-binding-hint-annotation =
    .value = Estas condiciones pueden coincidir con anotaciones independientes.
advanced-search-level-warning-mixed = No es posible que todas estas condiciones coincidan con el mismo elemento, por lo que esta búsqueda nunca arrojará resultados. Intente hacer coincidir «{ $matchAny }» de ellas o configure el tipo de resultado como «{ $topLevelItems }».
advanced-search-level-warning-unreachable = Esta búsqueda tiene una condición que no se puede aplicar al tipo de resultado seleccionado. Establezca el tipo de resultado en «{ $topLevelItems }» o elimine la condición incompatible.
advanced-search-group-warning-unreachable =
    Una condición no puede aparecer aquí en el mismo { $entity ->
        [adjunto] attachment
        [nota] note
       *[n] annotation
    }. Combínelas por separado o elimine la condición incompatible.
advanced-search-group-warning-mixed = No es posible que todas estas condiciones coincidan con el mismo elemento, por lo que este grupo nunca coincidirá. Intente buscar coincidencias con «{ $matchAny }» de ellas, o configure el tipo de resultado como «{ $topLevelItems }».
advanced-search-bind-same-attachment =
    .label = Empareja el mismo archivo adjunto
advanced-search-bind-same-note =
    .label = Empareja las notas iguales
advanced-search-bind-same-annotation =
    .label = Busca la misma anotación
advanced-search-conditions-menu =
    .aria-label = Buscar condición
    .label = { $label }
advanced-search-operators-menu =
    .aria-label = Operador
    .label = { $label }
advanced-search-condition-input =
    .aria-label = Valor
    .label = { $label }
search-operator-isEmpty = está vacío
search-operator-isNotEmpty = No está vacío
search-conditions-tooltip-fields = Campos:
search-conditions-collection = Colección
search-conditions-savedSearch = Búsqueda guardada
search-conditions-itemTypeID = Tipo de elemento
search-query-keyword-creator = por
search-query-keyword-publication = en, publicación, revista
search-query-keyword-item-type = tipo
search-query-keyword-language = idioma
search-query-keyword-abstract = resumen
search-query-keyword-fulltext = texto completo, texto
search-query-keyword-date = año
search-query-keyword-date-before = antes
search-query-keyword-date-after = después, desde
search-query-keyword-date-added = añadido
search-query-keyword-date-modified = modificado
search-query-keyword-no-annotations = sin anotaciones
search-query-keyword-has-annotations = tiene anotaciones
search-query-keyword-no-notes = sin notas
search-query-keyword-has-notes = tiene notas
search-query-keyword-no-tags = sin etiquetas
search-query-keyword-has-tags = tiene etiquetas
search-query-keyword-no-attachments = sin adjuntos
search-query-keyword-has-attachments = tiene adjuntos
search-query-keyword-and = y
search-query-keyword-or = o
search-query-keyword-no = no
search-query-keyword-has = tiene
search-query-keyword-days = día, días
search-query-keyword-weeks = semana, semanas
search-query-keyword-months = mes, meses
search-query-keyword-years = año, años
search-query-keyword-range = entre 2020 y 2025, de 2020 a 2025, de 2020 a 2025
search-query-keyword-range-excluded = no entre 2020 y 2025
search-conditions-tag = Etiqueta
search-conditions-numTags = N.º de etiquetas
search-conditions-numNotes = N.º de notas
search-conditions-numAttachments = N.º de archivos adjuntos
search-conditions-numAnnotations = N.º de anotaciones
search-conditions-note = Nota
search-conditions-childNote = Nota subordinada
search-conditions-creator = Creador
search-conditions-thesisType = Tipo de tesis
search-conditions-reportType = Tipo de informe
search-conditions-videoRecordingFormat = Formato de grabación de vídeo
search-conditions-audioFileType = Tipo de archivo de sonido
search-conditions-audioRecordingFormat = Formato de grabación de sonido
search-conditions-letterType = Tipo de carta
search-conditions-interviewMedium = Medio de la entrevista
search-conditions-manuscriptType = Tipo de manuscrito
search-conditions-presentationType = Tipo de presentación
search-conditions-mapType = Tipo de mapa
search-conditions-artworkMedium = Medio artístico
search-conditions-dateModified = Fecha de modificación
search-conditions-fulltextContent = Contenido del adjunto
search-conditions-programmingLanguage = Lenguage de programación
search-conditions-fileTypeID = Tipo de fichero adjunto
search-conditions-attachmentStorageType = Tipo de almacenamiento de archivos adjuntos
search-conditions-lastRead = Última lectura del archivo adjunto
search-conditions-annotationText = Texto de la anotación
search-conditions-annotationComment = Comentario de la anotación
search-conditions-annotationType = Tipo de anotación
search-conditions-annotationColor = Color de anotación
search-conditions-annotationAuthor = Autor de anotación
search-conditions-anyField = Cualquier campo
search-conditions-titleCreatorYear = Título, Creador, Año
search-conditions-submenu-attachment = Adjunto
search-conditions-submenu-annotation = Anotación
search-conditions-short-fulltextContent = Contenido
search-conditions-short-fileTypeID = Tipo de archivo
search-conditions-short-attachmentStorageType = Tipo de almacenamiento
search-conditions-short-lastRead = Última lectura
search-conditions-short-annotationText = Texto
search-conditions-short-annotationComment = Comentario
search-conditions-short-annotationType = Tipo
search-conditions-short-annotationColor = Color
search-conditions-short-annotationAuthor = Autor
find-pdf-files-added =
    { $count ->
        [one] { $count } archivo añadido
        [many] { $count } archivos añadidos
       *[other] { $count } archivos añadidos
    }
select-items-window =
    .title = Seleccionar elementos
select-items-dialog =
    .buttonlabelaccept = Seleccionar
select-items-convertToStandalone =
    .label = Convertir a independiente
select-items-convertToStandaloneAttachment =
    .label =
        { $count ->
            [one] Convertir a archivo adjunto independiente
            [many] Convertir a archivos adjuntos independientes
           *[other] Convertir a archivos adjuntos independientes
        }
select-items-convertToStandaloneNote =
    .label =
        { $count ->
            [one] Convertir a nota independiente
            [many] Convertir a notas independientes
           *[other] Convertir a notas independientes
        }
file-type-webpage = Página web
file-type-image = Imagen
file-type-pdf = PDF
file-type-audio = Sonido
file-type-video = Vídeo
file-type-presentation = Presentación
file-type-document = Documento
file-type-ebook = Libro electrónico
attachment-storage-type-storedFile = Archivo guardado
attachment-storage-type-linkedFile = Archivo enlazado
attachment-storage-type-webLink = Enlace web
attachment-open-from-link-title = Abrir archivo
attachment-open-from-link-confirm = «{ $filename }» se abrirá en otra aplicación. Abra únicamente archivos de personas en las que confíe.
attachment-open-from-link-button = Abrir
attachment-open-executable = No se puede abrir «{ $filename }» desde { -app-name } porque se trata de una aplicación o un script.
post-upgrade-message = ¡Se le ha actualizado a <span data-l10n-name="post-upgrade-appver">{ -app-name } { $version }</span>! Descubra <a data-l10n-name="new-features-link">las novedades</a>.
post-upgrade-remind-me-later =
    .label = { general-remind-me-later }
post-upgrade-done =
    .label = { general-done }
text-action-paste-and-search =
    .label = Pegar y buscar
mac-word-plugin-install-message = Zotero necesita acceder a los datos de Word para instalar la extensión de Word
mac-word-plugin-install-folder-message = { -app-name } necesita acceder a la carpeta de inicio de Word para instalar el complemento de Word.
mac-word-plugin-install-action-button =
    .label = Instalar extensión de Word
mac-word-plugin-install-remind-later-button =
    .label = { general-remind-me-later }
mac-word-plugin-install-dont-ask-again-button =
    .label = { general-dont-ask-again }
mac-word-plugin-install-folder-dialog-title = Instala el complemento en la carpeta de inicio de Word
mac-word-plugin-install-folder-dialog-button = Instalar
mac-word-plugin-install-wrong-folder-selected = Debe seleccionarse la carpeta sugerida. Inténtelo de nuevo sin elegir otra carpeta.
mac-word-plugin-install-folder-missing =
    { $source ->
        [settings] Word no ha terminado de configurar su carpeta de inicio. Abra Word una vez y vuelva a intentarlo.
       *[other] Word no ha terminado de configurar su carpeta de inicio. Abra Word una vez y, a continuación, instale el complemento de Word desde el panel «Citar» de la configuración de { -app-name }.
    }
integration-upgrade-template-title = Hay una actualización disponible para el complemento
integration-upgrade-template-faster = Una actualización del complemento { -app-name } para Word agiliza considerablemente la actualización de las citas bibliográficas, sobre todo en documentos largos. Tendrá que reiniciar Word tras la actualización.
integration-upgrade-template-outdated = El complemento { -app-name } para { $client } está desactualizado.
integration-upgrade-template-update-button = Actualizar el complemento
file-renaming-banner-message = { -app-name } ahora sincroniza automáticamente los nombres de los archivos adjuntos a medida que realizas cambios en los elementos.
file-renaming-banner-documentation-link = { general-learn-more }
file-renaming-banner-settings-link = { general-settings }
storage-quota-banner-personal-message = El almacenamiento de su { -app-name } está lleno, por lo que algunos archivos no se están subiendo.
storage-quota-banner-group-message =
    { $count ->
        [one] No se pueden subir archivos al grupo «{ $group }» porque el almacenamiento de { -app-name } del propietario está lleno.
        [many]
            { $ownerCount ->
                [one] No se pueden subir archivos a { $count } grupos porque el almacenamiento de { -app-name } del propietario está lleno.
               *[other] No se pueden subir archivos a { $count } grupos porque el almacenamiento de { -app-name } de los propietarios está lleno.
            }
       *[other]
            { $ownerCount ->
                [one] No se pueden subir archivos a { $count } grupos porque el almacenamiento de { -app-name } del propietario está lleno.
               *[other] No se pueden subir archivos a { $count } grupos porque el almacenamiento de { -app-name } de los propietarios está lleno.
            }
    }
storage-quota-banner-manage-storage = Gestionar el almacenamiento
connector-version-warning = El conector { -app-name } debe actualizarse para funcionar con esta versión de { -app-name }.
userjs-pref-warning = Algunos ajustes de { -app-name } se han sobrescrito usando un método no compatible. { -app-name } lo revertirá y se reiniciará.
migrate-extra-fields-progress-headline = Actualizando elementos…
migrate-extra-fields-progress-message = Migración de nuevos campos desde el campo adicional
fulltext-indexing-progress-title = Indexación
fulltext-indexing-progress-message = Los resultados de la búsqueda de texto completo pueden estar incompletos hasta que finalice la indexación.
long-tag-fixer-window-title =
    .title = Dividir etiquetas
long-tag-fixer-button-dont-split =
    .label = No dividir
menu-normalize-attachment-titles =
    .label = Normalizar los títulos de los archivos adjuntos...
normalize-attachment-titles-title = Normalizar los títulos de los archivos adjuntos
normalize-attachment-titles-text = { -app-name } renombra automáticamente los archivos en el disco utilizando los metadatos del elemento principal, pero utiliza títulos separados y más sencillos, como «PDF con texto completo», «PDF preimpreso» o «PDF» para los archivos adjuntos principales, con el fin de mantener la lista de elementos más limpia y evitar la duplicación de información.En versiones anteriores de { -app-name }, así como al utilizar determinados complementos, los títulos de los archivos adjuntos podían cambiarse innecesariamente para que coincidieran con los nombres de los archivos.¿Desea actualizar los archivos adjuntos seleccionados para utilizar títulos más sencillos? Solo se cambiarán los archivos adjuntos principales cuyos títulos coincidan con el nombre del archivo.
banner-close-button =
    .aria-label = Descartar notificación
plugins-blocked-plugin =
    .message = Este complemento ha sido desactivado por { -app-name }.
plugins-blocked-plugin-reason =
    .message = Este complemento ha sido desactivado por { -app-name }: { $reason }
data-dir-unsupported-storage = Esto puede ocurrir si el directorio de datos de { -app-name } se encuentra en una carpeta de almacenamiento en la nube (OneDrive, Dropbox, etc.) o en un recurso compartido de red.
data-dir-not-writable = { -app-name } no puede escribir en { $path }.
data-dir-use-default-location = Es posible que pueda solucionar esto utilizando, en su lugar, la ubicación predeterminada de tu carpeta de inicio. Si los datos de { -app-name } se encuentran en la ubicación actual, muévalos a la ubicación recomendada antes de seleccionar «{ $button }».
data-dir-check-parent-write-access = Asegúrese de que tiene permiso de escritura en { $path } y de que ningún programa de seguridad impida que { -app-name } escriba en el disco.
data-dir-in-installation-dir-selected = El directorio de datos no puede estar dentro de la carpeta de instalación de { -app-name }.
data-dir-in-installation-dir-existing = El directorio de datos de { -app-name } se encuentra dentro de la carpeta de instalación de { -app-name }, donde podría perderse al actualizar o desinstalar { -app-name }.
startup-error-incomplete-update = La actualización de { -app-name } no se ha instalado correctamente. Descargue y vuelva a instalar { -app-name } desde { $domain }.
login-manager-reset = { -app-name } no ha podido leer sus datos de inicio de sesión guardados, por lo que se han restablecido. Inicie sesión de nuevo en el panel { preferences-pane-account } de los ajustes de { -app-name }.
login-manager-open-profile-directory = Abrir el directorio de perfiles
os-keystore-save-failed =
    { PLATFORM() ->
        [macos] { -app-name } no ha podido acceder al llavero de { -os-name } para guardar sus credenciales de forma segura. Asegúrese de que el llavero esté accesible e inténtelo de nuevo.
        [windows] { -app-name } no ha podido utilizar el gestor de credenciales de { -os-name } para guardar sus credenciales de forma segura. Inténtelo de nuevo o reinicie { -app-name }.
       *[other] { -app-name } no ha podido acceder a su llavero de { -os-name } para guardar de forma segura sus credenciales. Asegúrese de que un servicio de llavero, como GNOME Keyring o KWallet, esté instalado y en ejecución, y vuelva a intentarlo.
    }
os-keystore-read-failed =
    { PLATFORM() ->
        [macos] { -app-name } no ha podido acceder al llavero de { -os-name } para leer sus credenciales guardadas. Asegúrese de que el llavero esté accesible e inténtelo de nuevo.
        [windows] { -app-name } no ha podido utilizar el gestor de credenciales de { -os-name } para leer sus credenciales guardadas. Inténtelo de nuevo o reinicie { -app-name }.
       *[other] { -app-name } no ha podido acceder a su llavero de { -os-name } para leer sus credenciales guardadas. Asegúrese de que tiene instalado y en ejecución un servicio de llavero, como GNOME Keyring o KWallet, e inténtelo de nuevo.
    }
os-keystore-read-unrecoverable =
    { PLATFORM() ->
        [macOS] { -app-name } no ha podido leer sus credenciales guardadas en el llavero de { -os-name }.
        [windows] { -app-name } no ha podido leer tus credenciales guardadas en el gestor de credenciales de { -os-name }.
       *[other] { -app-name } no ha podido leer sus credenciales guardadas en su llavero de { -os-name }.
    } Tendrá que volver a configurar la sincronización en los ajustes de { -app-name }.
os-keystore-save-unencrypted = { -app-name } puede guardar sus credenciales sin cifrar. Cualquier persona que tenga acceso a la carpeta de su perfil de { -app-name } podría leerlas.
os-keystore-save-unencrypted-button = Guardar de todos modos
os-keystore-migrate-failed =
    { PLATFORM() ->
        [macOS] { -app-name } no ha podido acceder al llavero de { -os-name } para cifrar sus credenciales guardadas. Sus credenciales permanecen guardadas sin cifrar en el disco. Asegúrese de que se pueda acceder al llavero y reinicie { -app-name }.
        [windows] { -app-name } no ha podido cifrar sus credenciales guardadas. Sus credenciales permanecen guardadas sin cifrar en el disco. Reinicie { -app-name } e inténtelo de nuevo.
       *[other] { -app-name } no ha podido acceder a su llavero de { -os-name } para cifrar tus credenciales guardadas. Sus credenciales permanecen guardadas sin cifrar en el disco. Asegúrese de que un servicio de llavero, como GNOME Keyring o KWallet, esté instalado y en ejecución, y reinicie { -app-name }.
    }
search-button =
    .label = Buscar
save-search-new-button =
    .label = Guardar búsqueda…
save-search-edit-button =
    .label = Guardar
save-search-name-title = Guardar búsqueda
save-search-name-message = Introduce un nombre para la búsqueda guardada:
saved-search-close-confirmation-title = Editar una búsqueda guardada
saved-search-close-confirmation-body = ¿Quieres guardar los cambios que has realizado en esta búsqueda guardada?
item-pane-batch-editing-prompt =
    .aria-label = Edición por lotes
item-pane-batch-editing-enable =
    .label = Editar varios elementos…
item-pane-batch-editing-multiple-values-placeholder = Múltiple
item-pane-batch-editing-clear-values = Borrar todos los valores
item-pane-batch-editing-header =
    { $count ->
        [one] Editando { $count } elemento
        [many] Editando { $count } elementos
       *[other] Editando { $count } elementos
    }
item-pane-batch-editing-done =
    .label = { general-done }
undo-action-edit-metadata =
    { $count ->
        [one] Editar metadatos
        [many] Editar metadatos de { $count } elementos
       *[other] Editar metadatos de { $count } elementos
    }
undo-action-edit-field =
    { $count ->
        [one] Edición de «{ $field }»
        [many] Edición de «{ $field }» para { $count } elementos
       *[other] Edición de «{ $field }» para { $count } elementos
    }
undo-action-normalize-attachment-titles = Normalizar el título del archivo adjunto
undo-action-trash =
    { $count ->
        [one] Elemento de la papelera
        [many] { $count } elementos de la papelera
       *[other] { $count } elementos de la papelera
    }
undo-action-restore-items =
    { $count ->
        [one] Restaurar elemento
        [many] Restaurar { $count } elementos
       *[other] Restaurar { $count } elementos
    }
undo-action-trash-collection =
    { $count ->
        [one] Colección de la papelera
        [many] { $count } colecciones de la papelera
       *[other] { $count } colecciones de la papelera
    }
undo-action-trash-search =
    { $count ->
        [one] Búsqueda guardada de la papelera
        [many] { $count } búsquedas guardadas de la papelera
       *[other] { $count } búsquedas guardadas de la papelera
    }
undo-action-restore-collection =
    { $count ->
        [one] Restaurar colección
        [many] Restaurar { $count } colecciones
       *[other] Restaurar { $count } colecciones
    }
undo-action-restore-objects =
    { $count ->
        [one] Restaurar objeto
        [many] Restaurar { $count } objetos
       *[other] Restaurar { $count } objetos
    }
undo-action-add-to-collection =
    { $count ->
        [one] Añadir a la colección
        [many] Añadir { $count } elementos a la colección
       *[other] Añadir { $count } elementos a la colección
    }
undo-action-remove-from-collection =
    { $count ->
        [one] Eliminar de la colección
        [many] Eliminar { $count } elementos de la colección
       *[other] Eliminar { $count } elementos de la colección
    }
undo-action-move-to-collection =
    { $count ->
        [one] Mover a la colección
        [many] Mover { $count } elementos a la colección
       *[other] Mover { $count } elementos a la colección
    }
undo-action-rename-collection = Renombrar colección
undo-action-move-collection = Mover colección
undo-action-add-tag =
    { $count ->
        [one] Añadir etiqueta
        [many] Añadir etiqueta a { $count } elementos
       *[other] Añadir etiqueta a { $count } elementos
    }
undo-action-change-tag = Cambiar etiqueta
undo-action-split-tag = Dividir etiqueta
undo-action-remove-tag =
    { $count ->
        [one] Eliminar etiqueta
        [many] Eliminar la etiqueta de { $count } elementos
       *[other] Eliminar la etiqueta de { $count } elementos
    }
undo-action-remove-tags-from-item =
    { $count ->
        [one] Eliminar etiqueta
        [many] Eliminar { $count } etiquetas
       *[other] Eliminar { $count } etiquetas
    }
undo-action-remove-all-tags = Eliminar todas las etiquetas
undo-action-edit-note = Editar nota
undo-action-add-creator = Añadir creador
undo-action-remove-creator = Eliminar creador
undo-action-edit-creator = Editar creador
undo-action-reorder-creator = Reordenar creador
undo-action-change-type = Cambiar el tipo de elemento
undo-action-change-parent-item =
    { $count ->
        [one] Cambiar elemento principal
        [many] Cambiar el elemento principal de { $count } elementos
       *[other] Cambiar el elemento principal de { $count } elementos
    }
undo-action-convert-to-standalone =
    { $count ->
        [one] Convertir en independientes
        [many] Convertir { $count } elementos en independientes
       *[other] Convertir { $count } elementos en independientes
    }
undo-action-add-related = Añadir elemento relacionado
undo-action-remove-related = Eliminar elemento relacionado
undo-action-relate-items = Relacionar elementos
undo-action-unrelate-items = Elementos no relacionados
undo-action-merge-items =
    { $count ->
        [one] Combinar elemento
        [many] Combinar { $count } elementos
       *[other] Combinar { $count } elementos
    }
undo-action-add-annotation =
    { $count ->
        [1] Añadir anotación
        [one] Añadir { $count } anotación
       *[other] Añadir { $count } anotaciones
    }
undo-action-edit-annotation =
    { $count ->
        [1] Editar anotación
        [one] Editar { $count } anotación
       *[other] Editar { $count } anotaciones
    }
undo-action-delete-annotation =
    { $count ->
        [1] Borrar anotación
        [one] Borrar { $count } anotación
       *[other] Borrar { $count } anotaciones
    }
undo-action-convert-annotation =
    { $count ->
        [1] Convertir anotación
        [one] Convertir { $count } anotación
       *[other] Convertir { $count } anotaciones
    }
undo-action-merge-annotations =
    { $count ->
        [one] Combinar { $count } anotación
        [many] Combinar { $count } anotaciones
       *[other] Combinar { $count } anotaciones
    }
menu-edit-undo-action = Deshacer { $action }
menu-edit-redo-action = Rehacer { $action }
local-api-authorize-title = Autorización de la API local
local-api-authorize-text = «{ $appName }», una aplicación que se está ejecutando en tu equipo, quiere modificar tu biblioteca { -app-name }.
