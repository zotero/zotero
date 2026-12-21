reader-annotations = Adnotări
reader-show-annotations = Afișează adnotări
reader-search-annotations = Caută adnotări
reader-search-outline = Search Outline
reader-no-annotations = Creează o adnotare pentru a o afișa în bara laterală
reader-no-extracted-text = Nu există text extras
reader-add-comment = Adaugă comentariu
reader-annotation-comment = Annotation comment
reader-annotation-text = Annotation text
reader-manage-tags = Manage tags for this annotation
reader-open-menu = Open annotation menu
reader-thumbnails = Thumbnails
reader-tag-selector-message = Filter annotations by this tag
reader-add-tags = Adaugă etichete…
reader-highlight-text = Evidențiază text
reader-underline-text = Underline Text
reader-add-note = Adaugă notă
reader-add-text = Add Text
reader-select-area = Selectare zonă
reader-highlight-annotation = Highlight annotation
reader-highlight-annotation-short = Highlight
reader-underline-annotation = Underline annotation
reader-underline-annotation-short = Subliniat
reader-note-annotation = Note Annotation
reader-note-annotation-short = Notă
reader-text-annotation = Text Annotation
reader-text-annotation-short = Text
reader-image-annotation = Image Annotation
reader-image-annotation-short = Imagine
reader-ink-annotation = Ink Annotation
reader-ink-annotation-short = Ink
reader-search-result-index = Search result
reader-search-result-total = Total search results
reader-draw = Draw
reader-eraser = Eraser
reader-pick-color = Alegeți o culoare
reader-add-to-note = Adaugă în notă
reader-zoom-in = Zoom In
reader-zoom-out = Zoom Out
reader-zoom-reset = Reset Zoom
reader-zoom-auto = Redimensionare automată
reader-zoom-page-width = Zoom to Page Width
reader-zoom-page-height = Zoom to Page Height
reader-split-vertically = Împarte pe verticală
reader-split-horizontally = Împarte pe orizontală
reader-next-page = Pagina următoare
reader-previous-page = Pagina anterioară
reader-page = Pagină
reader-location = Location
reader-read-only = Doar pentru citire
reader-prompt-transfer-from-pdf-title = Importă adnotări
reader-prompt-transfer-from-pdf-text = Annotations stored in the PDF file will be moved to { $target }.
reader-prompt-password-protected = The operation is not supported for password-protected PDF files.
reader-prompt-delete-pages-title = Șterge pagini
reader-prompt-delete-pages-text =
    { $count ->
        [one] Are you sure you want to delete { $count } page from the PDF file?
       *[other] Are you sure you want to delete { $count } pages from the PDF file?
    }
reader-prompt-delete-annotations-title = Delete Annotations
reader-prompt-delete-annotations-text =
    { $count ->
        [one] Are you sure you want to delete the selected annotation?
       *[other] Are you sure you want to delete the selected annotations?
    }
reader-rotate-left = Rotește la stânga
reader-rotate-right = Rotește la dreapta
reader-edit-page-number = Editează numărul paginii…
reader-edit-annotation-text = Edit Annotation Text
reader-copy-image = Copiază imagine
reader-save-image-as = Salvează imaginea ca…
reader-page-number-popup-header = Schimbă numărul paginii pentru:
reader-this-annotation = Această adnotare
reader-selected-annotations = Adnotări selectate
reader-this-page = Această pagină
reader-this-page-and-later-pages = Această pagină și ultimele pagini
reader-all-pages = Toate paginile
reader-auto-detect = Detectare automată
reader-enter-password = Enter the password to open this PDF file
reader-include-annotations = Include annotations
reader-preparing-document-for-printing = Preparing document for printing…
reader-phrase-not-found = Phrase not found
reader-find = Găsește
reader-close = Închide
reader-show-thumbnails = Show Thumbnails
reader-show-outline = Show Outline
reader-find-previous = Find the previous occurrence of the phrase
reader-find-next = Find the next occurrence of the phrase
reader-toggle-sidebar = Toggle Sidebar
reader-find-in-document = Find in Document
reader-toggle-context-pane = Toggle Context Pane
reader-highlight-all = Highlight all
reader-match-case = Match case
reader-whole-words = Whole words
reader-appearance = Appearance
reader-epub-appearance-line-height = Line height
reader-epub-appearance-word-spacing = Word spacing
reader-epub-appearance-letter-spacing = Letter spacing
reader-epub-appearance-page-width = Page width
reader-epub-appearance-use-original-font = Use original font
reader-epub-appearance-line-height-revert = Use default line height
reader-epub-appearance-word-spacing-revert = Use default word spacing
reader-epub-appearance-letter-spacing-revert = Use default letter spacing
reader-epub-appearance-page-width-revert = Use default page width
reader-convert-to-highlight = Convert to Highlight
reader-convert-to-underline = Convert to Underline
reader-size = Mărime
reader-merge = Merge
reader-copy-link = Copy Link
reader-theme-original = Original
reader-theme-snow = Snow
reader-theme-sepia = Sepia
reader-theme-dark = Dark
reader-theme-black = Black
reader-add-theme = Add Theme
reader-theme-invert-images = Invert Images
reader-scroll-mode = Scrolling
reader-spread-mode = Spreads
reader-flow-mode = Page Layout
reader-columns = Columns
reader-split-view = Split View
reader-themes = Themes
reader-vertical = Vertical
reader-horizontal = Horizontal
reader-wrapped = Wrapped
reader-none = Niciuna
reader-odd = Odd
reader-even = Even
reader-paginated = Paginated
reader-scrolled = Scrolled
reader-single = Single
reader-double = Double
reader-theme-name = Theme Name:
reader-background = Background:
reader-foreground = Foreground:
reader-reading-mode = Reading Mode
reader-reading-mode-not-supported = Reading Mode is not supported in this document.
reader-clear-selection = Șterge selecția
reader-epub-encrypted = This ebook is encrypted and cannot be opened.
reader-move-annotation-start-key =
    { PLATFORM() ->
        [macos] { general-key-command }
       *[other] { general-key-alt }
    }
reader-a11y-move-annotation = Use the arrow keys to move the annotation.
reader-a11y-edit-text-annotation = To move the end of the text annotation, hold { general-key-shift } and use the left/right arrow keys. To move the start of the annotation, hold { general-key-shift }-{ reader-move-annotation-start-key } and use the arrow keys.
reader-a11y-resize-annotation = To resize the annotation, hold { general-key-shift } and use the arrow keys.
reader-a11y-annotation-popup-appeared = Use Tab to navigate the annotation popup.
reader-a11y-annotation-created = { $type } created.
reader-a11y-annotation-selected = { $type } selected.
-reader-a11y-textual-annotation-instruction = To annotate text via the keyboard, first use “{ reader-find-in-document }” to locate the phrase, and then press { general-key-control }-{ option-or-alt }-{ $number } to turn the search result into an annotation.
-reader-a11y-annotation-instruction = To add this annotation into the document, focus the document and press { general-key-control }-{ option-or-alt }-{ $number }.
reader-toolbar-highlight =
    .aria-description = { -reader-a11y-textual-annotation-instruction(number: "1") }
    .title = { reader-highlight-text }
reader-toolbar-underline =
    .aria-description = { -reader-a11y-textual-annotation-instruction(number: "2") }
    .title = { reader-underline-text }
reader-toolbar-note =
    .aria-description = { -reader-a11y-annotation-instruction(number: "3") }
    .title = { reader-note-annotation }
reader-toolbar-text =
    .aria-description = { -reader-a11y-annotation-instruction(number: "4") }
    .title = { reader-add-text }
reader-toolbar-area =
    .aria-description = { -reader-a11y-annotation-instruction(number: "5") }
    .title = { reader-select-area }
reader-toolbar-draw =
    .aria-description = This annotation type cannot be created via the keyboard.
    .title = { reader-draw }
reader-find-in-document-input =
    .title = Găsește
    .placeholder = { reader-find-in-document }
    .aria-description = To turn a search result into a highlight annotation, press { general-key-control }-{ option-or-alt }-1. To turn a search result into an underline annotation, press { general-key-control }-{ option-or-alt }-2.
reader-import-from-epub =
    .label = Import Ebook Annotations…
reader-import-from-epub-prompt-title = Import Ebook Annotations
reader-import-from-epub-prompt-text =
    { -app-name } found { $count ->
        [one] { $count } { $tool } annotation
       *[other] { $count } { $tool } annotations
    }, last edited { $lastModifiedRelative }.
    
    Any { -app-name } annotations that were previously imported from this ebook will be updated.
reader-import-from-epub-no-annotations-current-file =
    This ebook does not appear to contain any importable annotations.
    
    { -app-name } can import ebook annotations created in Calibre and KOReader.
reader-import-from-epub-no-annotations-other-file =
    “{ $filename }” does not appear to contain any Calibre or KOReader annotations.
    
    If this ebook has been annotated with KOReader, try selecting a “metadata.epub.lua” file directly.
reader-import-from-epub-select-other = Select Other File…
reader-selected-pages =
    { $count ->
        [one] 1 page selected
       *[other] { $count } pages selected
    }
reader-page-options = Page Options
reader-read-aloud = Read Aloud
reader-read-aloud-from-here = Read Aloud from Here
reader-read-aloud-options = Opțiuni
reader-read-aloud-skip-back = Skip to Previous Paragraph
reader-read-aloud-skip-back-sentence = Skip to Previous Sentence
reader-read-aloud-skip-ahead = Skip to Next Paragraph
reader-read-aloud-skip-ahead-sentence = Skip to Next Sentence
reader-read-aloud-add-annotation = Annotate Sentence ({ $key1 }/{ $key2 })
reader-read-aloud-play = Play
reader-read-aloud-pause = Pause
reader-read-aloud-speed = Reading Speed
reader-read-aloud-voice = Voice
reader-read-aloud-voice-tier = Voice Mode
reader-read-aloud-voice-tier-local = Local
reader-read-aloud-voice-tier-standard = Standard
reader-read-aloud-voice-tier-premium = Premium
reader-read-aloud-more-voices = More Voices…
reader-read-aloud-language = Limbă
reader-read-aloud-remaining-time = Remaining reading time
reader-read-aloud-log-in-link = <log-in>Log in</log-in> to access { -app-name } Voices.
reader-read-aloud-log-in-button = Log In
reader-read-aloud-done-button = { general-done }
reader-read-aloud-add-more-time = Add more time
reader-read-aloud-quota-exceeded-message =
    <add-more-time>{ reader-read-aloud-add-more-time }</add-more-time> or continue reading with { $tier ->
        [standard] Standard voices
       *[local] local voices
    }.
reader-read-aloud-premium-available = Premium voice time is available again
reader-read-aloud-premium-resumed = Premium voice time is available again — you’ve been switched back automatically
reader-read-aloud-premium-switch-back = Switch Back
reader-read-aloud-premium-dismiss = Dismiss
reader-read-aloud-error = { general-error }
reader-read-aloud-error-unknown = A intervenit o eroare necunoscută.
reader-read-aloud-error-network = Unable to connect to the Read Aloud service. Please check your internet connection.
reader-read-aloud-error-daily-limit-exceeded = You’ve reached your daily limit for { -app-name } Voices. You can continue reading with local voices until the limit resets at { $time }.
reader-read-aloud-retry = Retry
reader-read-aloud-first-run-title = Choose your preferred Read Aloud voice:
reader-read-aloud-first-run-voice-tier-local-bullet-os-provided = Voices provided by your operating system
reader-read-aloud-first-run-voice-tier-local-bullet-offline = Available without an internet connection
reader-read-aloud-first-run-voice-tier-local-bullet-no-account = Available without a { -app-name } account
reader-read-aloud-first-run-voice-tier-local-bullet-free = Free to use
reader-read-aloud-first-run-voice-tier-standard-bullet-natural-sounding = Natural-sounding voices
reader-read-aloud-first-run-voice-tier-standard-bullet-online-only = Only available with an internet connection
reader-read-aloud-first-run-voice-tier-standard-bullet-account-required = Requires a { -app-name } account
reader-read-aloud-first-run-voice-tier-standard-bullet-limited-languages = Limited language selection
reader-read-aloud-first-run-voice-tier-standard-bullet-no-multilingual = No multilingual support
reader-read-aloud-first-run-voice-tier-standard-bullet-internal-processing = Source text doesn’t leave { -app-name } servers
reader-read-aloud-first-run-voice-tier-standard-bullet-unlimited-with-subscription = Unlimited use with a { -subscription-name } subscription
reader-read-aloud-first-run-voice-tier-premium-bullet-highest-quality = Highest-quality voices
reader-read-aloud-first-run-voice-tier-premium-bullet-online-only = Only available with an internet connection
reader-read-aloud-first-run-voice-tier-premium-bullet-account-required = Requires a { -app-name } account
reader-read-aloud-first-run-voice-tier-premium-bullet-broad-languages = Broad language selection
reader-read-aloud-first-run-voice-tier-premium-bullet-multilingual = Multilingual support
reader-read-aloud-first-run-voice-tier-premium-bullet-external-processing = Source text is processed by external text-to-speech providers
reader-read-aloud-first-run-voice-tier-premium-bullet-subscription-minutes = { -subscription-name } subscriptions include hours of Premium Voice listening each month
reader-read-aloud-sample-text = I am the local voice { $name }
reader-read-aloud-voices-none-available = No voices available
reader-read-aloud-first-run-no-voices-for-language = { $tier } voices do not support { $language }.
reader-read-aloud-region = Region
reader-read-aloud-region-auto = Automat
reader-read-aloud-annotation-popup-move = Move annotation by sentence
reader-read-aloud-annotation-popup-extend = Extend annotation by sentence
reader-read-aloud-annotation-popup-delete = Ștergere
reader-read-aloud-annotation-popup-done = Gata
reader-read-aloud-annotation-popup-change-color = Change color
reader-read-aloud-annotation-popup-highlight = Highlight
reader-read-aloud-annotation-popup-underline = Subliniat
reader-tab-audio-play =
    .title = { reader-read-aloud-play }
reader-tab-audio-pause =
    .title = { reader-read-aloud-pause }
