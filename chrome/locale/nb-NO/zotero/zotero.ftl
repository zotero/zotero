general-sentence-separator = { " " }
general-key-control = Control
general-key-shift = Shift
general-key-alt = Alt
general-key-option = Valg
general-key-command = Command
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
general-print = Skriv ut
general-remove = Fjern
general-add = Legg til
general-remind-me-later = Minn meg på det senere
general-dont-ask-again = Ikke spør igjen
general-choose-file = Velg fil…
general-open-settings = Åpne innstillinger
general-settings = Innstillinger…
general-help = Hjelp
general-tag = Emneord
general-got-it = Forstått
general-done = Ferdig
general-view-troubleshooting-instructions = Se instruksjoner for feilsøking
general-go-back = Gå tilbake
general-accept = Aksepter
general-cancel = Avbryt
cancel-button =
    .label = { general-cancel }
general-show-in-library = Vis i bibliotek
general-open-in-new-tab = Åpne i ny fane
general-open-in-new-window = Åpne i nytt vindu
general-restartApp = Start { -app-name } på nytt
general-restartInTroubleshootingMode = Start på nytt i feilsøkingsmodus
general-save = Lagre
general-clear = Fjern
clear-button =
    .label = { general-clear }
general-update = Oppdater
general-reset-to-default = Gjenopprett til standardvalg
general-back = Tilbake
general-edit = Rediger
general-cut = Klipp
general-copy = Kopier
general-paste = Lim inn
general-find = Finn
general-delete = Slett
general-hide = Skjul
general-insert = Sett inn
general-and = og
general-et-al = et al.
general-previous = Forrige
general-next = Neste
general-learn-more = Lær mer
general-more-information = Mer informasjon
general-warning = Advarsel
general-type-to-continue = Skriv «{ $text }» for å fortsette.
general-continue = Fortsett
general-allow = Tillat
general-always-allow = Tillat alltid
general-deny = Forby
general-red = Rød
general-orange = Oransje
general-yellow = Gul
general-green = Grønn
general-teal = Turkis
general-blue = Blå
general-purple = Lilla
general-magenta = Magenta
general-violet = Fiolett
general-maroon = Rødbrun
general-gray = Grå
general-black = Svart
general-loading = Laster inn...
db-checking-integrity = Kontrollerer databasen…
db-repairing = Reparerer databasen…
citation-style-label = Henvisningsstil:
language-label = Språk:
menu-custom-group-submenu =
    .label = Flere valg…
menu-file-show-in-finder =
    .label = Vis i Finder
menu-file-show-file =
    .label = Vis fil
menu-file-show-files =
    .label = Vis filer
menu-print =
    .label = { general-print }
menu-density =
    .label = Tetthet
add-attachment = Legg til vedlegg
new-note = Nytt notat
menu-add-by-identifier =
    .label = Legg til ved hjelp av identifikator…
menu-add-attachment =
    .label = { add-attachment }
menu-add-standalone-file-attachment =
    .label = Legg til fil…
menu-add-standalone-linked-file-attachment =
    .label = Legg til lenke til fil…
menu-add-child-file-attachment =
    .label = Legg ved fil…
menu-add-child-linked-file-attachment =
    .label = Legg ved lenke til fil…
menu-add-child-linked-url-attachment =
    .label = Legg ved nettlenke…
menu-new-note =
    .label = { new-note }
menu-new-standalone-note =
    .label = Nytt enkeltstående notat
menu-new-item-note =
    .label = Legg til notat til element
menu-restoreToLibrary =
    .label = Gjenopprett til bibliotek
menu-deletePermanently =
    .label = Slett permanent…
menu-tools-plugins =
    .label = Tillegg
menu-view-columns-move-left =
    .label = Flytt kolonne til venstre
menu-view-columns-move-right =
    .label = Flytt kolonne til høyre
menu-view-hide-context-annotation-rows =
    .label = Skjul kommentarer som ikke matcher
menu-view-note-font-size =
    .label = Skriftstørrelse for notat
menu-view-note-tab-font-size =
    .label = Fontstørrelse for notatfane
menu-show-tabs-menu =
    .label = Vis meny for faner
menu-new-library-tab =
    .label = Ny biblioteksfane
menu-new-window =
    .label = Nytt vindu
menu-edit-copy-annotation =
    .label =
        { $count ->
            [one] Kopier kommentar
           *[other] Kopier { $count } kommentarer
        }
main-window-command =
    .label = Bibliotek
main-window-key =
    .key = L
zotero-toolbar-tabs-menu =
    .tooltiptext = Vis alle fanene
filter-collections = Filtrer samlinger
zotero-collections-search =
    .placeholder = { filter-collections }
zotero-collections-search-btn =
    .tooltiptext = { filter-collections }
zotero-tabs-menu-filter =
    .placeholder = Søk faner
zotero-tabs-menu-close-button =
    .title = Lukk fane
zotero-toolbar-tabs-scroll-forwards =
    .title = Rull framover
zotero-toolbar-tabs-scroll-backwards =
    .title = Rull bakover
toolbar-add-attachment =
    .tooltiptext = { add-attachment }
recently-read = Nettopp lest
collections-menu-show-recently-read =
    .label = Vis { recently-read }
item-menu-remove-from-recently-read =
    .label = Fjern fra { recently-read }…
collections-menu-clear-all-last-read =
    .label = Fjern alle sist lest datoer…
recently-read-clear-all-confirm = Alle sist lest datoer i dette biblioteket vil bli slettet.
items-list-load-error-plugin = Det oppstod en feil ved innlasting av elementlisten. Du kan kanskje løse dette ved å deaktivere "{ $plugin }"-tillegget og starte { -app-name } på nytt.
items-section-collections-selected =
    { $count ->
        [one] { $count } samling valgt
       *[other] { $count } samlinger valgt
    }
items-section-searches-selected =
    { $count ->
        [one] { $count } valgt lagret søk
       *[other] { $count } valgte lagrede søk
    }
items-section-sources-selected =
    { $count ->
        [one] { $count } kilde valgt
       *[other] { $count } kilder valgt
    }
items-section-library-collections =
    { $count ->
        [one] { $library } ({ $count } valgt samling)
       *[other] { $library } ({ $count } valgte samlinger)
    }
items-section-library-searches =
    { $count ->
        [one] { $library } ({ $count } valgt lagret søk
       *[other] { $library } ({ $count } valgte lagrede søk)
    }
items-section-library-sources =
    { $count ->
        [one] { $library } ({ $count } kilde valgt)
       *[other] { $library } ({ $count } kilder valgt)
    }
items-section-library-recently-read = { $library } ({ recently-read })
items-section-library = { $library }
collections-menu-open-in-new-tab =
    .label =
        { $count ->
            [one] Åpne i ny fane
           *[other] Åpne i nye faner
        }
collections-menu-open-in-new-window =
    .label = Åpne i nytt vindu
collections-menu-rename =
    .label = Endre navn
edit-saved-search = Rediger lagret søk
collections-menu-edit-search =
    .label = Rediger søk
collections-menu-duplicate-search =
    .label = Dupliser søk
collections-menu-move-collection =
    .label = Flytt til
collections-menu-copy-collection =
    .label = Kopier til
collections-menu-export =
    .label = Eksporter...
collections-menu-generate-report =
    .label = Opprett rapport…
collections-menu-create-bibliography =
    .label = Opprett bibliografi…
collections-menu-unsubscribe =
    .label = Avslutt abonnement…
collections-menu-delete =
    .label =
        { $count ->
            [one] Slett samling…
           *[other] Slett samlinger…
        }
collections-menu-delete-with-items =
    .label =
        { $count ->
            [one] Slett samling og elementer…
           *[other] Slett samlinger og elementer…
        }
collections-menu-delete-search =
    .label =
        { $count ->
            [one] Slett søk…
           *[other] Slett søk…
        }
collections-menu-hide =
    .label = { general-hide }
collections-delete-title =
    { $count ->
        [one] Slett samling
       *[other] Slett samlinger
    }
collections-delete-message =
    { $count ->
        [one] Er du sikker på at du vil slette denne samlingen?
       *[other] Er du sikker på at du vil slette { $count } samlinger?
    }
collections-delete-keep-items =
    { $count ->
        [one] Elementer i denne samlingen vil ikke bli slettet.
       *[other] Elementer i disse samlingene vil ikke bli slettet.
    }
collections-delete-with-items-title =
    { $count ->
        [one] Slett samling og elementer
       *[other] Slett samlinger og elementer
    }
collections-delete-with-items-message =
    { $count ->
        [one] Er du sikker på at du vli slette denne samlingen og flytte alle elementene i den til søppelkorgen?
       *[other] Er du sikker på at du vil slette { $count } samlinger og flytte alle elementer i de til søppelkorgen?
    }
collections-delete-search-title =
    { $count ->
        [one] Slett søk
       *[other] Slett søk
    }
collections-delete-search-message =
    { $count ->
        [one] Er du sikker på at du vil slette dette søket?
       *[other] Er du sikker på at du vil slette { $count } søk?
    }
item-creator-moveDown =
    .label = Flytt ned
item-creator-moveToTop =
    .label = Flytt til toppen
item-creator-moveUp =
    .label = Flytt opp
item-menu-viewAttachment =
    .label =
        Åpne { $numAttachments ->
            [one]
                { $attachmentType ->
                    [pdf] PDF
                    [epub] EPUB
                    [snapshot] Øyeblikksbilde
                    [note] Notat
                   *[other] Vedlegg
                }
           *[other]
                { $attachmentType ->
                    [pdf] PDFs
                    [epub] EPUBs
                    [snapshot] Øyeblikksbilde
                    [note] Notater
                   *[other] Vedlegg
                }
        } { $openIn ->
            [tab] i ny fane
            [window] i nytt vindu
           *[other] { "" }
        }
item-menu-add-file =
    .label = Fil
item-menu-add-linked-file =
    .label = Lenket fil
item-menu-add-url =
    .label = Nettlenke
item-menu-change-parent-item =
    .label = Endre overordnet element…
item-menu-relate-items =
    .label = Relater elementer
item-menu-unrelate-items =
    .label = Gjør om relaterte elementer
view-online = Vis på nett
item-menu-option-view-online =
    .label = { view-online }
item-button-view-online =
    .tooltiptext = { view-online }
locate-view-on-service =
    .label = Vis på { $service }
file-renaming-file-renamed-to = Fil endret navn til { $filename }
file-access-error-fs-corrupted = { -os-name } meldte at filen eller disken er skadet. Kjør en diskkontroll på stasjonen der filen ligger.
itembox-button-options =
    .tooltiptext = Åpne kontekstmenyen
itembox-button-merge =
    .aria-label = Velg versjon av { $field } feltet
create-parent-intro = Skriv inn en DOI, ISBN, PMID, arXiv ID eller ADS Bibcode for å identifisere denne filen:
reader-use-dark-mode-for-content =
    .label = Bruk mørk modus for innhold
update-updates-found-intro-minor = En oppdatering for { -app-name } er tilgjengelig:
update-updates-found-desc = Det anbefales at du foretar denne oppdateringen så snart som mulig.
import-window =
    .title = Importer
import-where-from = Hvor ønsker du å importere fra?
import-online-intro-title = Introduksjon
import-source-file =
    .label = En fil (BibTeX, RIS, Zotero RDF, etc.)
import-source-folder =
    .label = En mappe med PDF-filer eller andre filer
import-source-online =
    .label = { $targetApp } online import
import-options = Valg
import-importing = Importerer…
import-create-collection =
    .label = Legg importerte samlinger og elementer i en ny samling
import-recreate-structure =
    .label = Gjenopprett mappestrukturen som samlinger
import-fileTypes-header = Filtyper som skal importeres:
import-fileTypes-pdf =
    .label = PDF-filer
import-fileTypes-other =
    .placeholder = Andre filer etter mønster, kommaseparert (f.eks. *.jpg,*.png)
import-file-handling = Filbehandling
import-file-handling-store =
    .label = Kopier filer til lagringsmappen { -app-name }.
import-file-handling-link =
    .label = Lenke til filer i opprinnelig plassering
import-fileHandling-description = Koblede filer kan ikke synkroniseres av { -app-name }.
import-online-new =
    .label = Last kun ned nye elementer, ikke oppdater allerede importerte elementer
import-mendeley-username = Brukernavn
import-mendeley-password = Passord
general-error = Feil
file-interface-import-error = En feil oppstod under importen av den valgte filen. Forsikre deg om at filen er gyldig og forsøk igjen.
file-interface-import-complete = Import ferdig
file-interface-items-were-imported =
    { $numItems ->
        [0] Ingen elementer ble importert
        [one] Ett element ble importert
       *[other] { $numItems } elementer ble importert
    }
file-interface-items-were-relinked =
    { $numRelinked ->
        [0] Ingen elementer ble koblet sammen
        [one] Ett elementer ble koblet sammen
       *[other] { $numRelinked } elementer ble koblet sammen
    }
import-mendeley-cannot-decrypt = Den valgte Mendeley-databasen kunne ikke dekrypteres. Dette kan skje hvis databasefilen har fått nytt navn. Se<a data-l10n-name="mendeley-import-kb">How do I import a Mendeley library into Zotero?</a> for mer informasjon.
import-mendeley-unsupported = Den valgte filen ser ikke ut til å være en Mendeley-database. Se <a data-l10n-name="mendeley-import-kb">How do I import a Mendeley library into Zotero?</a> for mer informasjon.
import-mendeley-db-in-use = Den valgte Mendeley-databasen er i bruk. Vennligst lukk Mendeley Desktop og prøv på nytt.
file-interface-import-error-translator = Det oppstod en feil ved import av den valgte filen med "{ $translator }". Kontroller at filen er gyldig, og prøv på nytt.
import-online-intro = I neste trinn blir du bedt om å logge inn på { $targetAppOnline } og gi { -app-name } tilgang. Dette er nødvendig for å importere { $targetApp }-biblioteket ditt til { -app-name }.
import-online-intro2 = { -app-name } vil aldri se eller lagre passordet ditt { $targetApp }.
import-online-form-intro = Vennligst skriv inn påloggingsinformasjonen din for å logge på { $targetAppOnline }. Dette er nødvendig for å importere { $targetApp }-biblioteket ditt til { -app-name }.
import-online-wrong-credentials = Innlogging til { $targetApp } mislyktes. Vennligst skriv inn påloggingsinformasjonen på nytt og prøv igjen.
import-online-blocked-by-plugin = Importen kan ikke fortsette med { $plugin } installert. Deaktiver dette programtillegget og prøv på nytt.
import-online-relink-only =
    .label = Koble sammen igjen Mendeley Desktop henvisninger
import-online-relink-kb = { general-more-information }
import-online-connection-error = { -app-name } kunne ikke koble til { $targetApp }. Kontroller Internett-tilkoblingen din og prøv igjen.
tab-title-multiple-collections = Flere
tabs-reopen-closed-window =
    .label = Åpne lukket vindu på nytt
tabs-pin =
    .label = Fest fane
tabs-unpin =
    .label = Fjern festing av fane
items-table-cell-notes =
    .aria-label =
        { $count ->
            [one] { $count } Notat
           *[other] { $count } Notater
        }
items-column-added-by = Lagt til av
items-column-modified-by = Endret av
items-column-last-read = Sist lest
report-error =
    .label = Rapporter feil…
rtfScan-wizard =
    .title = RTF skann
rtfScan-introPage-description = { -app-name } kan automatisk trekke ut og omformatere henvisninger og sette inn en bibliografi i RTF-filer. Programmet støtter for øyeblikket henvisninger i varianter av følgende formater:
rtfScan-introPage-description2 = For å komme i gang, velg en RTF inndatafil og en utdatafil nedenfor:
rtfScan-input-file = Inndatafil:
rtfScan-output-file = Utdatafil:
rtfScan-no-file-selected = Ingen fil valgt
rtfScan-choose-input-file =
    .label = { general-choose-file }
    .aria-label = Velg inndatafil
rtfScan-choose-output-file =
    .label = { general-choose-file }
    .aria-label = Velg utdatafil
rtfScan-intro-page = Introduksjon
rtfScan-scan-page = Skanner etter henvisninger
rtfScan-scanPage-description = { -app-name } skanner dokumentet ditt for henvisninger. Vennligst vær tålmodig.
rtfScan-citations-page = Bekreft elementer henvist til
rtfScan-citations-page-description = Gå gjennom listen over gjenkjente henvisninger nedenfor for å sikre at { -app-name } har valgt de tilsvarende elementene riktig. Eventuelle ikke-tilordnede eller tvetydige henvisninger må korrigeres før du går videre til neste trinn.
rtfScan-style-page = Dokument formatering
rtfScan-format-page = Formaterer henvisninger
rtfScan-format-page-description = { -app-name } behandler og formaterer RTF-filen din. Vennligst vær tålmodig.
rtfScan-complete-page = RTF skann komplett
rtfScan-complete-page-description = Zotero har nå gått gjennom dokumentet ditt. Sjekk at det er korrekt formatert.
rtfScan-action-find-match =
    .title = Velg matchende element
rtfScan-action-accept-match =
    .title = Godta denne matchen
runJS-title = Kjør JavaScript
runJS-editor-label = Kode:
runJS-run = Kjør
runJS-help = { general-help }
runJS-completed = fullført med et vellykket resultat
runJS-result =
    { $type ->
        [async] Returverdi:
       *[other] Resultat:
    }
runJS-run-async = Kjør som asynkron funksjon
bibliography-window =
    .title = { -app-name } - Opprett henvisning/bibliografi
bibliography-style-label = { citation-style-label }
bibliography-locale-label = { language-label }
bibliography-displayAs-label = Vis henvisninger som:
bibliography-advancedOptions-label = Avanserte valg
bibliography-outputMode-label = Utdata modus:
bibliography-outputMode-citations =
    .label =
        { $type ->
            [citation] Henvisninger
            [note] Notater
           *[other] Henvisninger
        }
bibliography-outputMode-bibliography =
    .label = Bibliografi
bibliography-outputMethod-label = Utdata metode:
bibliography-outputMethod-saveAsRTF =
    .label = Lagre som RTF
bibliography-outputMethod-saveAsHTML =
    .label = Lagre som HTML
bibliography-outputMethod-copyToClipboard =
    .label = Kopier til utklippstavle
bibliography-outputMethod-print =
    .label = Skriv ut
bibliography-manageStyles-label = Behandle stiler…
styleEditor-locatorType =
    .aria-label = Type oppslagsmotor
styleEditor-locatorInput = Inndata for stedsindikator
styleEditor-citationStyle = { citation-style-label }
styleEditor-locale = { language-label }
styleEditor-editor =
    .aria-label = Redigeringsprogram for stiler
styleEditor-preview =
    .aria-label = Forhåndsvisning
stylePreview-generating = Lager forhåndsvisninger…
publications-intro-page = Mine publikasjoner
publications-intro = Elementer du legger til Mine publikasjoner vil bli vist på din profilside på zotero.org. Hvis du velger å inkludere vedlegg vil de bli gjort offentlig tilgjengelig under lisensen du angir. Legg kun til arbeid du selv har opprettet og inkluder vedlegg kun dersom du har rettighetene til å distribuere de og ønsker å gjøre det.
publications-include-checkbox-files =
    .label = Inkluder filer
publications-include-checkbox-notes =
    .label = Inkluder notater
publications-include-adjust-at-any-time = Du kan tilpasse hva som skal vises fra Mine publikasjoner samlingen når som helst.
publications-intro-authorship =
    .label = Jeg opprettet dette arbeidet.
publications-intro-authorship-files =
    .label = Jeg opprettet dette arbeidet og har rettighetene til å distribuere inkluderte filer.
publications-sharing-page = Velg hvordan ditt arbeid kan bli delt
publications-sharing-keep-rights-field =
    .label = Behold det eksisterende rettighetsfeltet
publications-sharing-keep-rights-field-where-available =
    .label = Behold det eksisterende rettighetsfeltet der det er tilgjengelig
publications-sharing-text = Du kan forbeholde deg alle rettigheter til ditt arbeid, lisensere det under en Creative Commons lisens, eller gjøre det offentlig tilgjengelig. I alle tilfeller, arbeidet vil bli gjort tilgjengelig via zotero.org.
publications-sharing-prompt = Vil du tillate at arbeidet ditt blir delt med andre?
publications-sharing-reserved =
    .label = Nei, kun publiser mitt arbeid på zotero.org
publications-sharing-cc =
    .label = Ja, under en Creative Commons lisens
publications-sharing-cc0 =
    .label = Ja, og gjør arbeidet mitt offentlig tilgjengelig
publications-license-page = Velg en Creative Commons lisens
publications-choose-license-text = En Creative Commons lisens tillater andre å kopiere og videredistribuere arbeidet ditt så lenge de gir deg passende kreditt, angir en lenke til lisensen, og gjør oppmerksom på om det er gjort endringer. Tilleggsbetingelser kan bli angitt nedenfor.
publications-choose-license-adaptations-prompt = Tillat deling av bearbeidinger av ditt arbeid
publications-choose-license-yes =
    .label = Ja
    .accesskey = Y
publications-choose-license-no =
    .label = Nei
    .accesskey = N
publications-choose-license-sharealike =
    .label = Ja, så lenge andre deler på samme vis
    .accesskey = S
publications-choose-license-commercial-prompt = Tillat kommersiell bruk av ditt arbeid?
publications-buttons-add-to-my-publications =
    .label = Legg til i Mine publikasjoner
publications-buttons-next-sharing =
    .label = Neste: Deling
publications-buttons-next-choose-license =
    .label = Velg en lisens
licenses-cc-0 = CC0 1.0 Universal Public Domain Dedication
licenses-cc-by = Creative Commons Attribution 4.0 internasjonal lisens
licenses-cc-by-nd = Creative Commons Attribution-NoDerivatives 4.0 internasjonal lisens
licenses-cc-by-sa = Creative Commons Attribution-ShareAlike 4.0 internasjonal lisens
licenses-cc-by-nc = Creative Commons Attribution-NonCommercial 4.0 internasjonal lisens
licenses-cc-by-nc-nd = Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 internasjonal lisens
licenses-cc-by-nc-sa = Creative Commons Attribution-NonCommercial-ShareAlike 4.0 internasjonal lisens
licenses-cc-more-info = Sørg for at du har lest Creative Commons <a data-l10n-name="license-considerations">Betraktninger for lisensgivere</a> før du utgir verket ditt under en CC-lisens. Vær oppmerksom på at lisensen du bruker, ikke kan tilbakekalles, selv om du senere velger andre vilkår eller slutter å publisere verket.
licenses-cc0-more-info = Sørg for at du har lest Creative Commons  <a data-l10n-name="license-considerations">CC0 FAQ</a> før du dediserer verket ditt under CC0 vilkårene. Vær oppmerksom på at det er irreversibelt å dedisere verket ditt til det fri, selv om du senere velger andre vilkår eller slutter å publisere verket.
debug-output-logging-restart-in-troubleshooting-mode-checkbox = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-menuitem =
    .label = Start på nytt i feilsøkingsmodus…
    .accesskey = T
restart-in-troubleshooting-mode-dialog-title = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-dialog-description = { -app-name } vil starte på nytt med alle programtillegg deaktivert. Det kan hende at enkelte funksjoner ikke fungerer som de skal når feilsøkingsmodus er aktivert.
menu-ui-density =
    .label = Tetthet
menu-ui-density-comfortable =
    .label = Romslig
menu-ui-density-compact =
    .label = Kompakt
pane-item-details = DEtlajer for element
pane-info = Info
pane-abstract = Sammendrag
pane-attachments = Vedlegg
pane-notes = Notater
pane-note-info = Notat info
pane-libraries-collections = Biblioteker og samlinger
pane-tags = Emneord
pane-related = Relatert
pane-attachment-info = Vedleggsinformasjon
pane-attachment-preview = Forhåndsvisning
pane-attachment-annotations = Kommentarer
pane-header-attachment-associated =
    .label = Endre navn på tilknyttet fil
item-details-pane =
    .aria-label = { pane-item-details }
section-info =
    .label = { pane-info }
section-abstract =
    .label = { pane-abstract }
section-attachments =
    .label =
        { $count ->
            [one] { $count } vedlegg
           *[other] { $count } vedlegg
        }
section-attachment-preview =
    .label = { pane-attachment-preview }
section-attachments-annotations =
    .label =
        { $count ->
            [one] { $count } kommentar
           *[other] { $count } kommentarer
        }
section-attachments-move-to-trash-message = Er du sikker på at du vil flytte «{ $title }» til søppelkorgen?
section-notes =
    .label =
        { $count ->
            [one] { $count } notat
           *[other] { $count } notater
        }
section-libraries-collections =
    .label = { pane-libraries-collections }
section-tags =
    .label =
        { $count ->
            [one] { $count } emneord
           *[other] { $count } emneord
        }
section-related =
    .label = { $count } relatert
section-attachment-info =
    .label = { pane-attachment-info }
section-button-remove =
    .tooltiptext = { general-remove }
section-button-add =
    .tooltiptext = { general-add }
section-button-expand =
    .dynamic-tooltiptext = Utvid seksjon
    .label = Utvid { $section } seksjon
section-button-collapse =
    .dynamic-tooltiptext = Skjul seksjon
    .label = Skjul { $section } seksjon
annotations-count =
    { $count ->
        [one] { $count } kommentar
       *[other] { $count } kommentarer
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
    .label = Flytt seksjon opp
sidenav-reorder-down =
    .label = Flytt seksjon ned
sidenav-reorder-reset =
    .label = Tilbakestill rekkefølge for skejsoner
toggle-item-pane =
    .tooltiptext = Slå av/på rute for element
toggle-context-pane =
    .tooltiptext = Slå av/på kontekstruten
pin-section =
    .label = Fest seksjon
unpin-section =
    .label = Løsne seksjon
collapse-other-sections =
    .label = Skjul andre seksjoner
expand-all-sections =
    .label = Utvid alle seksjoner
abstract-field =
    .placeholder = Legg til abstrakt…
tag-field =
    .aria-label = { general-tag }
tagselector-search =
    .placeholder = Filtrer emneord
context-notes-search =
    .placeholder = Søk i notater
context-notes-return-button =
    .aria-label = { general-go-back }
context-notes-open-in-new-tab =
    .label = { general-open-in-new-tab }
context-notes-open-in-new-window =
    .label = { general-open-in-new-window }
new-collection = Ny samling...
menu-new-collection =
    .label = { new-collection }
toolbar-new-collection =
    .tooltiptext = { new-collection }
new-collection-dialog =
    .title = Ny samling
    .buttonlabelaccept = Opprett samling
new-collection-name = Navn:
new-collection-create-in = Opprett i:
show-publications-menuitem =
    .label = Vis mine publikasjoner
attachment-info-title = Tittel
attachment-info-filename = Filnavn
attachment-info-accessed = Lest
attachment-info-page-count = Antall sider
attachment-info-modified = Endret
attachment-info-index = Indeksert
attachment-info-convert-note =
    .label =
        Migrer til { $type ->
            [standalone] Standalone
            [child] Item
           *[unknown] New
        } notat
    .tooltiptext = Det er ikke lenger støtte for å legge til notater i vedlegg, men du kan redigere dette notatet ved å migrere det til et eget notat.
section-note-info =
    .label = { pane-note-info }
note-info-title = Tittel
note-info-parent-item = Overordnet element
note-info-parent-item-button =
    { $hasParentItem ->
        [true] { $parentItemTitle }
       *[false] Ingen
    }
    .title =
        { $hasParentItem ->
            [true] Vis overordnet element i biblioteket
           *[false] Vis notat i biblioteket
        }
note-info-date-created = Opprettet
note-info-date-modified = Endret
note-info-size = Størrelse
note-info-word-count = Ordtelling
note-info-character-count = Tegntelling
item-title-empty-note = Notat uten tittel
attachment-preview-placeholder = Intet vedlegg å forhåndsvise
attachment-rename-from-parent =
    .tooltiptext = Endre navn på fil for å matche overordnet element
account-log-in = Logg inn
account-not-logged-in-text = Logg inn på Zotero-kontoen din for å synkronisere dataene dine.
account-error-login-session-expired = Påloggingsøkten din har utløpt. Prøv på nytt.
toggle-preview =
    .label =
        { $type ->
            [open] Hide
            [collapsed] Show
           *[unknown] Toggle
        } Forhåndsvisning av vedlegg
annotation-image-not-available = [Bilde ikke tilgjengelig]
quicksearch-mode =
    .aria-label = Hurtigsøk-modus
quicksearch-input =
    .aria-label = Hurtigsøk
    .placeholder = { $placeholder }
    .aria-description = { $placeholder }
advanced-search = Avansert søk
menuitem-advanced-search =
    .label = { advanced-search }
quicksearch-advanced-search-button =
    .tooltiptext = { advanced-search }
    .aria-label = { advanced-search }
advanced-search-close =
    .tooltiptext = Lukk avansert søk
advanced-search-expand =
    .tooltiptext = Utvid avansert søk
advanced-search-collapse =
    .tooltiptext = Skjul avansert søk
item-pane-header-view-as =
    .label = Vis som
item-pane-header-none =
    .label = Ingen
item-pane-header-title =
    .label = Tittel
item-pane-header-titleCreatorYear =
    .label = Tittel, opphaver, år
item-pane-header-bibEntry =
    .label = Bibliografi oppføring
item-pane-header-more-options =
    .label = Flere valg
item-pane-message-items-selected =
    { $count ->
        [0] Ingen elementer valgt
        [one] { $count } element valgt
       *[other] { $count } elementer valgt
    }
item-pane-message-collections-selected =
    { $count ->
        [one] { $count } samling valgt
       *[other] { $count } samlinger valgt
    }
item-pane-message-searches-selected =
    { $count ->
        [one] { $count } søk valgt
       *[other] { $count } søk valgt
    }
item-pane-message-objects-selected =
    { $count ->
        [one] { $count } valgt objekt
       *[other] { $count } valgte objekter
    }
item-pane-message-unselected =
    { $count ->
        [0] Ingen elementer i denne visningen
        [one] { $count } element i denne visningen
       *[other] { $count } elementer i denne visningen
    }
item-pane-message-objects-unselected =
    { $count ->
        [0] Ingen elementer i denne visningen
        [one] { $count } element i denne visningen
       *[other] { $count } elementer i denne visningen
    }
item-pane-duplicates-merge-items =
    .label =
        { $count ->
            [one] Slå sammen { $count } element
           *[other] Slå sammen { $count } elementer
        }
locate-library-lookup-no-resolver = Du må velge en lenketjener fra { $pane }-ruten i { -app-name }-innstillingene.
architecture-win32-warning-message = Bytt til 64-bit { -app-name } for å få best mulig ytelse. Dataene dine vil ikke bli påvirket.
architecture-warning-action = Last ned 64-bit { -app-name }
architecture-x64-on-arm64-message = { -app-name } kjører i emulert modus. En plattformavhengig versjon av { -app-name } vil kjøre mer effektivt.
architecture-x64-on-arm64-action = Last ned { -app-name } for ARM64
first-run-guidance-authorMenu = { -app-name } kan du også angi redaktører og oversettere. Du kan gjøre en forfatter om til en redaktør eller oversetter ved å velge fra denne menyen.
first-run-guidance-readAloud = { -app-name } kan nå lese dokumentene dine for deg ved hjelp av naturlige stemmer.
advanced-search-remove-btn =
    .tooltiptext = Fjern betingelse
advanced-search-add-btn =
    .tooltiptext = Legg til betingelse
advanced-search-group-btn =
    .tooltiptext = Legg til gruppebetingelse
advanced-search-remove-group-btn =
    .tooltiptext = Fjern gruppe
advanced-search-ungroup-btn =
    .tooltiptext = Opphev gruppering av betingelser
advanced-search-result-level-menu =
    .aria-label = Resultattype
advanced-search-result-level-prefix-root =
    .value = Finn
advanced-search-join-prefix-root =
    .value = som matcher
advanced-search-result-level-any =
    .label = et hvilket som helst element
advanced-search-result-level-item =
    .label = Overordnede elementer
advanced-search-result-level-attachment =
    .label = vedlegg
advanced-search-result-level-note =
    .label = notater
advanced-search-result-level-annotation =
    .label = kommentarer
advanced-search-binding-menu =
    .aria-label = Match mot samme element
advanced-search-binding-separate =
    .label = separat
advanced-search-binding-same-attachment =
    .label = i samme vedlegg
advanced-search-binding-same-note =
    .label = i samme notat
advanced-search-binding-same-annotation =
    .label = i samme kommentar
advanced-search-of-the-following =
    .value = av det følgende
advanced-search-binding-hint-attachment =
    .value = Disse betingelsene kan matche separate vedlegg.
advanced-search-binding-hint-note =
    .value = Disse betingelsene kan matche separate notater.
advanced-search-binding-hint-annotation =
    .value = Disse betingelsene kan matche separate kommentarer.
advanced-search-level-warning-mixed = Disse betingelsene kan ikke alle matche samme element, så dette søket vil aldri gi noen resultater. Prøv å søke på «{ $matchAny }» blant dem, eller sett resultattypen til «{ $topLevelItems }».
advanced-search-level-warning-unreachable = Dette søket inneholder et søkevilkår som ikke kan brukes på den valgte resultattypen. Angi resultattypen til «{ $topLevelItems }», eller fjern det uforenlige søkevilkåret.
advanced-search-group-warning-unreachable =
    En betingelse her kan ikke forekomme i samme { $entity ->
        [attachment] vedlegg
        [note] notat
       *[annotation] kommentar
    }. Match disse separat, eller fjern den uforenlige betingelsen.
advanced-search-group-warning-mixed = Disse betingelsene kan ikke alle matche samme element, så denne gruppen vil aldri gi treff. Prøv å matche «{ $matchAny }» blant dem, eller sett resultattypen til «{ $topLevelItems }».
advanced-search-bind-same-attachment =
    .label = Match det samme vedlegget
advanced-search-bind-same-note =
    .label = Match det samme notatet
advanced-search-bind-same-annotation =
    .label = Match den samme kommentaren
advanced-search-conditions-menu =
    .aria-label = Søketilstand
    .label = { $label }
advanced-search-operators-menu =
    .aria-label = Operatør
    .label = { $label }
advanced-search-condition-input =
    .aria-label = Verdi
    .label = { $label }
search-operator-isEmpty = er tom
search-operator-isNotEmpty = er ikke tom
search-conditions-tooltip-fields = Felter:
search-conditions-collection = Samling
search-conditions-savedSearch = Lagret søk
search-conditions-itemTypeID = Elementtype
search-query-keyword-creator = av
search-query-keyword-publication = i, publikasjon, tidsskrift
search-query-keyword-item-type = type
search-query-keyword-language = språk
search-query-keyword-abstract = sammendrag
search-query-keyword-fulltext = fulltekst, tekst
search-query-keyword-date = år
search-query-keyword-date-before = før
search-query-keyword-date-after = etter, siden
search-query-keyword-date-added = lagt til
search-query-keyword-date-modified = endret
search-query-keyword-no-annotations = ingen kommentarer
search-query-keyword-has-annotations = har kommentarer
search-query-keyword-no-notes = ingen notater
search-query-keyword-has-notes = har notater
search-query-keyword-no-tags = ingen emneord
search-query-keyword-has-tags = har emneord
search-query-keyword-no-attachments = ingen vedlegg
search-query-keyword-has-attachments = har vedlegg
search-query-keyword-and = og
search-query-keyword-or = eller
search-query-keyword-no = ingen
search-query-keyword-has = har
search-query-keyword-days = dag, dager
search-query-keyword-weeks = uke, uker
search-query-keyword-months = måned, måneder
search-query-keyword-years = år, år
search-query-keyword-range = mellom 2020 og 2025, fra 2020 til 2025, 2020 til 2025
search-query-keyword-range-excluded = ikke mellom 2020 og 2025
search-conditions-tag = Emneord
search-conditions-numTags = # av emneord
search-conditions-numNotes = # av notater
search-conditions-numAttachments = # av vedlegg
search-conditions-numAnnotations = # av kommentarer
search-conditions-note = Notat
search-conditions-childNote = Underordnet notat
search-conditions-creator = Opphaver
search-conditions-thesisType = Avhandlingstype
search-conditions-reportType = Rapporttype
search-conditions-videoRecordingFormat = Video-opptak format
search-conditions-audioFileType = Lydfil-type
search-conditions-audioRecordingFormat = Lyd-opptak format
search-conditions-letterType = Brevtype
search-conditions-interviewMedium = Intervjumedium
search-conditions-manuscriptType = Manuskripttype
search-conditions-presentationType = Presentasjonstype
search-conditions-mapType = Karttype
search-conditions-artworkMedium = Kunstmedium
search-conditions-dateModified = Dato endret
search-conditions-fulltextContent = Vedleggsinnhold
search-conditions-programmingLanguage = Programmeringsspråk
search-conditions-fileTypeID = Vedleggets filtype
search-conditions-attachmentStorageType = Type lagret vedlegg
search-conditions-lastRead = Vedlegg sist lest
search-conditions-annotationText = Kommentartekst
search-conditions-annotationComment = Merknad til kommentar
search-conditions-annotationType = Type kommentar
search-conditions-annotationColor = Farge kommentar
search-conditions-annotationAuthor = Forfatter kommentar
search-conditions-anyField = Hvilket som helst felt
search-conditions-titleCreatorYear = Tittel, opphaver, år
search-conditions-submenu-attachment = Vedlegg
search-conditions-submenu-annotation = Kommentar
search-conditions-short-fulltextContent = Innhold
search-conditions-short-fileTypeID = Filtype
search-conditions-short-attachmentStorageType = Type lagret
search-conditions-short-lastRead = Sist lest
search-conditions-short-annotationText = Tekst
search-conditions-short-annotationComment = Merknad
search-conditions-short-annotationType = Type
search-conditions-short-annotationColor = Farge
search-conditions-short-annotationAuthor = Forfatter
find-pdf-files-added =
    { $count ->
        [one] { $count } fil lagt til
       *[other] { $count } filer lagt til
    }
select-items-window =
    .title = Velg elementer
select-items-dialog =
    .buttonlabelaccept = Velg
select-items-convertToStandalone =
    .label = Konverter til enkeltstående
select-items-convertToStandaloneAttachment =
    .label =
        { $count ->
            [one] Konverter til enkeltstående kommentar
           *[other] Konverter til enkeltstående kommentarer
        }
select-items-convertToStandaloneNote =
    .label =
        { $count ->
            [one] Konverter til enkeltstående notat
           *[other] Konverter til enkeltstående notater
        }
file-type-webpage = Nettside
file-type-image = Bilde
file-type-pdf = PDF
file-type-audio = Lyd
file-type-video = Video
file-type-presentation = Presentasjon
file-type-document = Dokument
file-type-ebook = E-bok
attachment-storage-type-storedFile = Lagret fil
attachment-storage-type-linkedFile = Lenket fil
attachment-storage-type-webLink = Nettlenke
attachment-open-from-link-title = Åpne fil
attachment-open-from-link-confirm = «{ $filename }» åpnes i et annet program. Åpne kun filer fra personer du stoler på.
attachment-open-from-link-button = Åpne
attachment-open-executable = «{ $filename }» kan ikke åpnes fra { -app-name }, fordi det er et program eller et skript.
post-upgrade-message = Du har blitt oppgradert til <span data-l10n-name="post-upgrade-appver">{ -app-name } { $version }</span>! Lær om <a data-l10n-name="new-features-link">hva som er nytt </a>
post-upgrade-remind-me-later =
    .label = { general-remind-me-later }
post-upgrade-done =
    .label = { general-done }
text-action-paste-and-search =
    .label = Lim inn og søk
mac-word-plugin-install-message = Zotero trenger tilgang til Word-data for å installere Word-programtillegget.
mac-word-plugin-install-folder-message = { -app-name }  trenger tilgang til oppstartmappen til Word for å installere Word-programtillegget.
mac-word-plugin-install-action-button =
    .label = Installer Word-programtillegget
mac-word-plugin-install-remind-later-button =
    .label = { general-remind-me-later }
mac-word-plugin-install-dont-ask-again-button =
    .label = { general-dont-ask-again }
mac-word-plugin-install-folder-dialog-title = Installer programtillegget i oppstartmappen til Word
mac-word-plugin-install-folder-dialog-button = Installer
mac-word-plugin-install-wrong-folder-selected = Den foreslåtte mappen må velges. Prøv på nytt uten å velge en annen mappe.
mac-word-plugin-install-folder-missing =
    { $source ->
        [settings] Word har ikke fullført konfigurasjonen av oppstartsmappen. Åpne Word én gang, og prøv deretter på nytt.
       *[annet] Word har ikke fullført konfigurasjonen av oppstartsmappen. Åpne Word én gang, og installer deretter Word-tillegget fra-panelet i innstillingene for { -app-name }.
    }
integration-upgrade-template-title = Oppdatering for tillegg er tilgjengelig
integration-upgrade-template-faster = En oppdatering av { -app-name }-tillegget for Word gjør det mye raskere å oppdatere referanser, spesielt i lange dokumenter. Du må starte Word på nytt etter oppdateringen.
integration-upgrade-template-outdated = { -app-name } tillegget for { $client } er utdatert.
integration-upgrade-template-update-button = Oppdater tillegg
file-renaming-banner-message = { -app-name } synkroniserer nå automatisk filnavnene på vedlegg når du gjør endringer i elementene.
file-renaming-banner-documentation-link = { general-learn-more }
file-renaming-banner-settings-link = { general-settings }
storage-quota-banner-personal-message = Din { -app-name } lagringsplass er full, derfor vil noen filer ikke bli lastet opp.
storage-quota-banner-group-message =
    { $count ->
        [one] Filer kan ikke lastes opp til gruppen «{ $group }», fordi eierens { -app-name }-lagringsplass er full.
       *[other]
            { $ownerCount ->
                [one] Filer kan ikke lastes opp til { $count } grupper fordi eierens { -app-name }-lagringsplass er full.
               *[other] Filer kan ikke lastes opp til { $count } grupper fordi eiernes { -app-name }-lagringsplass er full.
            }
    }
storage-quota-banner-manage-storage = Behandle lagring
connector-version-warning = { -app-name } Tilknytter må oppdateres for å fungere med denne versjonen av { -app-name }.
userjs-pref-warning = Noen { -app-name }-innstillinger er blitt overskrevet ved hjelp av en metode som ikke støttes. { -app-name } vil tilbakestille dem og starte på nytt.
migrate-extra-fields-progress-headline = Oppdaterer element…
migrate-extra-fields-progress-message = Migrerer nye felt fra Ekstra-feltet
fulltext-indexing-progress-title = Indekserer
fulltext-indexing-progress-message = Fulltekst søkeresultat kan være ufullstendig før indekseringen er ferdig.
long-tag-fixer-window-title =
    .title = Del opp emneord
long-tag-fixer-button-dont-split =
    .label = Ikke del opp
menu-normalize-attachment-titles =
    .label = Normaliser vedleggstitler…
normalize-attachment-titles-title = Normaliser vedleggstitler
normalize-attachment-titles-text =
    { -app-name } endrer automatisk navn på filer på disken ved hjelp av metadata fra overordnet element, men bruker separate, enklere titler som «Fulltekst-PDF», «Preprint-PDF» eller «PDF» for primære vedlegg for å holde elementlisten ryddigere og unngå duplisering av informasjon.
    
    I eldre versjoner av { -app-name }, samt ved bruk av visse programtillegg, kunne vedleggstitler endres unødvendig for å matche filnavnene.
    
    Ønsker du å oppdatere de valgte vedleggene for å bruke enklere titler? Bare primære vedlegg med titler som matcher filnavnet vil bli endret.
banner-close-button =
    .aria-label = Avvis varsel
plugins-blocked-plugin =
    .message = Dette programtillegget har blitt deaktivert av { -app-name }.
plugins-blocked-plugin-reason =
    .message = Dette tillegget har blit deaktiver av { -app-name }: { $reason }
data-dir-unsupported-storage = Dette kan skje hvis datamappen til { -app-name } ligger i en mappe i skylagring (OneDrive, Dropbox osv.) eller på en nettverksressurs.
data-dir-not-writable = { -app-name } kan ikke skrive til { $path }.
data-dir-use-default-location = Du kan kanskje løse dette ved å bruke standardplasseringen i hjemmemappen din i stedet. Hvis dataene for { -app-name } ligger på den nåværende plasseringen, må du flytte dem til den anbefalte plasseringen før du velger «{ $button }».
data-dir-check-parent-write-access = Sørg for at du har skrivetilgang til { $path } og at sikkerhetsprogramvaren ikke hindrer { -app-name } i å skrive til disken.
data-dir-in-installation-dir-selected = Datamappen kan ikke ligge inne i installasjonsmappen { -app-name }.
data-dir-in-installation-dir-existing = Datakatalogen til { -app-name } ligger i installasjonsmappen til { -app-name }, hvor den kan gå tapt når { -app-name } oppdateres eller avinstalleres.
startup-error-incomplete-update = En oppdatering av { -app-name } ble ikke installert fullstendig. Last ned og installer { -app-name } på nytt fra { $domain }.
login-manager-reset = { -app-name } klarte ikke å lese de lagrede påloggingsopplysningene dine, så de er blitt tilbakestilt. Vennligst logg inn på nytt i { preferences-pane-account }-panelet i innstillingene for { -app-name }.
login-manager-open-profile-directory = Åpne proflimappe
os-keystore-save-failed =
    { PLATFORM() ->
        [macos] { -app-name } fikk ikke tilgang til { -os-name }-nøkkelringen for å lagre påloggingsopplysningene dine på en sikker måte. Sørg for at nøkkelringen er tilgjengelig, og prøv på nytt.
        [windows] { -app-name } kunne ikke bruke { -os-name }-påloggingsbehandleren til å lagre påloggingsopplysningene dine på en sikker måte. Prøv på nytt eller start { -app-name } på nytt.
       *[other] { -app-name } fikk ikke tilgang til { -os-name }-nøkkelringen din for å lagre påloggingsopplysningene dine på en sikker måte. Sørg for at en nøkkelringstjeneste som GNOME Keyring eller KWallet er installert og kjører, og prøv på nytt.
    }
os-keystore-read-failed =
    { PLATFORM() ->
        [macos] { -app-name } fikk ikke tilgang til { -os-name }-nøkkelringen for å lese dine lagrede påloggingsopplysninger. Sørg for at nøkkelringen er tilgjengelig, og prøv på nytt.
        [windows] { -app-name } kunne ikke bruke { -os-name }-påloggingsbehandleren til å lese dine lagrede påloggingsopplysninger. Prøv på nytt eller start { -app-name } på nytt.
       *[other] { -app-name } fikk ikke tilgang til { -os-name }-nøkkelringen din for å lese de lagrede påloggingsopplysningene dine. Sørg for at en nøkkelringstjeneste som GNOME Keyring eller KWallet er installert og kjører, og prøv på nytt.
    }
os-keystore-read-unrecoverable =
    { PLATFORM() ->
        [macOS] { -app-name } klarte ikke å lese de lagrede påloggingsopplysningene dine fra { -os-name }-nøkkelringen.
        [Windows] { -app-name } klarte ikke å lese de lagrede påloggingsopplysningene dine fra { -os-name }-påloggingsbehandleren.
       *[other] { -app-name } klarte ikke å lese de lagrede påloggingsopplysningene dine fra { -os-name }-nøkkelringen.
    } Du må konfigurere synkroniseringen på nytt i innstillingene for { -app-name }.
os-keystore-save-unencrypted = { -app-name } kan i stedet lagre påloggingsopplysningene dine ukryptert. Alle som har tilgang til { -app-name }-profilmappen din, vil da kunne lese dem.
os-keystore-save-unencrypted-button = Lagre likevel
os-keystore-migrate-failed =
    { PLATFORM() ->
        [macos] { -app-name } fikk ikke tilgang til { -os-name }-nøkkelringen for å kryptere de lagrede påloggingsopplysningene dine. Påloggingsopplysningene dine forblir lagret ukryptert på disken. Sørg for at nøkkelringen din er tilgjengelig, og start { -app-name } på nytt.
        [windows] { -app-name } klarte ikke å kryptere de lagrede påloggingsopplysningene dine. Påloggingsopplysningene dine forblir lagret ukryptert på disken. Start { -app-name } på nytt og prøv igjen.
       *[other] { -app-name } fikk ikke tilgang til { -os-name }-nøkkelringen din for å kryptere de lagrede påloggingsopplysningene dine. Påloggingsopplysningene dine forblir lagret ukryptert på disken. Sørg for at en nøkkelringstjeneste som GNOME Keyring eller KWallet er installert og kjører, og start { -app-name } på nytt.
    }
search-button =
    .label = Søk
save-search-new-button =
    .label = Lagre søk…
save-search-edit-button =
    .label = Lagre
save-search-name-title = Lagre søk
save-search-name-message = Angi et navn for lagret søk:
saved-search-close-confirmation-title = Rediger lagret søk
saved-search-close-confirmation-body = Ønsker du å lagre endringer gjort for dette lagrede søket?
item-pane-batch-editing-prompt =
    .aria-label = Gruppevis redigering
item-pane-batch-editing-enable =
    .label = Rediger flere elementer…
item-pane-batch-editing-multiple-values-placeholder = Flere
item-pane-batch-editing-clear-values = Fjern alle verdier
item-pane-batch-editing-header =
    { $count ->
        [one] Redigerer { $count } element
       *[other] Redigerer { $count } elementer
    }
item-pane-batch-editing-done =
    .label = { general-done }
undo-action-edit-metadata =
    { $count ->
        [one] Rediger metadata
       *[other] Rediger metadata for { $count } elementer
    }
undo-action-edit-field =
    { $count ->
        [one] Redigering av «{ $field }»
       *[other] Redigering av «{ $field }» for { $count } elementer
    }
undo-action-normalize-attachment-titles = Normaliser vedleggstittel
undo-action-trash =
    { $count ->
        [one] Legg element i søppelkorg
       *[other] Legg { $count } elementer i søppelkorg
    }
undo-action-restore-items =
    { $count ->
        [one] Gjenopprett element
       *[other] Gjenopprett { $count } elementer
    }
undo-action-trash-collection =
    { $count ->
        [one] Legg samling i søppelkorgen
       *[other] Legg{ $count } samlinger i søppelkorgen
    }
undo-action-trash-search =
    { $count ->
        [one] Legg lagret søk i søppelkorgen
       *[other] Legg { $count } lagrede søk i søppelkorgen
    }
undo-action-restore-collection =
    { $count ->
        [one] Gjenopprett samling
       *[other] Gjenopprett { $count } samlinger
    }
undo-action-restore-objects =
    { $count ->
        [one] Gjenopprett objekt
       *[other] Gjenopprett { $count } objekter
    }
undo-action-add-to-collection =
    { $count ->
        [one] Legg til samling
       *[other] Legg til { $count } elementer til samling
    }
undo-action-remove-from-collection =
    { $count ->
        [one] Fjern fra samling
       *[other] Fjern { $count } elementer fra samling
    }
undo-action-move-to-collection =
    { $count ->
        [one] Flytt til samling
       *[other] Flytt { $count } elementer til samling
    }
undo-action-rename-collection = Endre navn på samlingen
undo-action-move-collection = Flytt samling
undo-action-add-tag =
    { $count ->
        [one] Legg til emneord
       *[other] Legg til emneord til { $count } elementer
    }
undo-action-change-tag = Endre emneord
undo-action-split-tag = Del opp emneord
undo-action-remove-tag =
    { $count ->
        [one] Fjern emneord
       *[other] Fjern emneord fra { $count } elementer
    }
undo-action-remove-tags-from-item =
    { $count ->
        [one] Fjern emneord
       *[other] Fjern { $count } emneord
    }
undo-action-remove-all-tags = Fjern alle emneord
undo-action-edit-note = Rediger notat
undo-action-add-creator = Legg til opphaver
undo-action-remove-creator = Fjern opphaver
undo-action-edit-creator = Rediger opphaver
undo-action-reorder-creator = Bytt rekkefølge på opphaver
undo-action-change-type = Endre elementtype
undo-action-change-parent-item =
    { $count ->
        [one] Endre overordnet element
       *[other] Endre overordnet element for { $count } elementer
    }
undo-action-convert-to-standalone =
    { $count ->
        [one] Konverter til enkeltstående element
       *[other] Konverter { $count } elementer til enkeltstående elementer
    }
undo-action-add-related = Legg til relatert
undo-action-remove-related = Fjern relatert
undo-action-relate-items = Relater elementer
undo-action-unrelate-items = Gjør om relaterte elementer
undo-action-merge-items =
    { $count ->
        [one] Slå sammen element
       *[other] Slå sammen { $count } elementer
    }
undo-action-add-annotation =
    { $count ->
        [1] Legg til kommentar
        [one] Legg til { $count } kommentar
       *[other] Legg til { $count } kommentarer
    }
undo-action-edit-annotation =
    { $count ->
        [1] Rediger kommentar
        [one] Rediger { $count } kommentar
       *[other] Rediger { $count } kommentarer
    }
undo-action-delete-annotation =
    { $count ->
        [1] Slett kommentar
        [one] Slett { $count } kommentar
       *[other] Slett { $count } kommentarer
    }
undo-action-convert-annotation =
    { $count ->
        [1] Konverter kommentar
        [one] Konverter { $count } kommentar
       *[other] Konverter { $count } kommentarer
    }
undo-action-merge-annotations =
    { $count ->
        [one] Flett  { $count } kommentar
       *[other] Flett  { $count } kommentarer
    }
menu-edit-undo-action = Angre { $action }
menu-edit-redo-action = Gjør om { $action }
local-api-authorize-title = Lokal API-autorisasjon
local-api-authorize-text = “{ $appName }”, et program som kjører på datamaskinen din, ønsker å endre { -app-name }-biblioteket ditt.
