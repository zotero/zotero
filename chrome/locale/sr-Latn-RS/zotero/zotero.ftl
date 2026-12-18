general-sentence-separator = { " " }
general-key-control = Control
general-key-shift = Shift
general-key-alt = Alt
general-key-option = Option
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
general-print = Štampaj
general-remove = Ukloni
general-add = Dodaj
general-remind-me-later = Podseti me kasnije
general-dont-ask-again = Ne pitaj ponovo
general-choose-file = Izaberi datoteku…
general-open-settings = Otvori podešavanja
general-settings = Podešavanja…
general-help = Pomoć
general-tag = Oznaka
general-got-it = Razumem
general-done = Gotovo
general-view-troubleshooting-instructions = Prikaži uputstva za rešavanje problema
general-go-back = Idi nazad
general-accept = Prihvati
general-cancel = Otkaži
cancel-button =
    .label = { general-cancel }
general-show-in-library = Prikaži u biblioteci
general-open-in-new-tab = Open in New Tab
general-open-in-new-window = Open in New Window
general-restartApp = Ponovo pokreni { -app-name }
general-restartInTroubleshootingMode = Ponovo pokreni u režimu za rešavanje problema
general-save = Sačuvaj
general-clear = Očisti
clear-button =
    .label = { general-clear }
general-update = Ažuriraj
general-reset-to-default = Vrati na podrazumevano
general-back = Nazad
general-edit = Uredi
general-cut = Iseci
general-copy = Kopiraj
general-paste = Nalepi
general-find = Pronađi
general-delete = Obriši
general-hide = Sakrij
general-insert = Umetni
general-and = i
general-et-al = i dr.
general-previous = Prethodno
general-next = Sledeće
general-learn-more = Saznajte više
general-more-information = Više informacija
general-warning = Upozorenje
general-type-to-continue = Ukucajte „{ $text }” da biste nastavili.
general-continue = Nastavi
general-allow = Dozvoli
general-always-allow = Uvek dozvoli
general-deny = Odbij
general-red = Crvena
general-orange = Narandžasta
general-yellow = Žuta
general-green = Zelena
general-teal = Tirkizna
general-blue = Plava
general-purple = Purpurna
general-magenta = Magenta
general-violet = Ljubičasta
general-maroon = Kestenjasta
general-gray = Siva
general-black = Crna
general-loading = Učitavanje…
db-checking-integrity = Provera integriteta baze podataka…
db-repairing = Popravka baze podataka…
citation-style-label = Stil citiranja:
language-label = Jezik:
menu-custom-group-submenu =
    .label = Više opcija…
menu-file-show-in-finder =
    .label = Prikaži u programu Fajnder
menu-file-show-file =
    .label = Prikaži datoteku
menu-file-show-files =
    .label = Prikaži datoteke
menu-print =
    .label = { general-print }
menu-density =
    .label = Gustina
add-attachment = Dodaj prilog
new-note = Nova beleška
menu-add-by-identifier =
    .label = Dodaj po identifikatoru…
menu-add-attachment =
    .label = { add-attachment }
menu-add-standalone-file-attachment =
    .label = Dodaj datoteku…
menu-add-standalone-linked-file-attachment =
    .label = Dodaj vezu do datoteke…
menu-add-child-file-attachment =
    .label = Priloži datoteku…
menu-add-child-linked-file-attachment =
    .label = Priloži vezu do datoteke…
menu-add-child-linked-url-attachment =
    .label = Priloži veb-vezu…
menu-new-note =
    .label = { new-note }
menu-new-standalone-note =
    .label = Nova samostalna beleška
menu-new-item-note =
    .label = Nova beleška uz stavku
menu-restoreToLibrary =
    .label = Vrati u biblioteku
menu-deletePermanently =
    .label = Obriši trajno…
menu-tools-plugins =
    .label = Dodaci
menu-view-columns-move-left =
    .label = Pomeri kolonu levo
menu-view-columns-move-right =
    .label = Pomeri kolonu desno
menu-view-hide-context-annotation-rows =
    .label = Sakrij napomene koje ne odgovaraju filteru
menu-view-note-font-size =
    .label = Veličina fonta beleške
menu-view-note-tab-font-size =
    .label = Veličina fonta beleške u kartici
menu-show-tabs-menu =
    .label = Prikaži meni kartica
menu-new-library-tab =
    .label = New Library Tab
menu-new-window =
    .label = New Window
menu-edit-copy-annotation =
    .label =
        { $count ->
            [one] Kopiraj napomenu
            [few] Kopiraj { $count } napomene
           *[other] Kopiraj { $count } napomena
        }
main-window-command =
    .label = Biblioteka
main-window-key =
    .key = L
zotero-toolbar-tabs-menu =
    .tooltiptext = Prikaži sve kartice
filter-collections = Filtriraj zbirke
zotero-collections-search =
    .placeholder = { filter-collections }
zotero-collections-search-btn =
    .tooltiptext = { filter-collections }
zotero-tabs-menu-filter =
    .placeholder = Pretraži kartice
zotero-tabs-menu-close-button =
    .title = Zatvori karticu
zotero-toolbar-tabs-scroll-forwards =
    .title = Pomeri unapred
zotero-toolbar-tabs-scroll-backwards =
    .title = Pomeri unazad
toolbar-add-attachment =
    .tooltiptext = { add-attachment }
recently-read = Nedavno čitano
collections-menu-show-recently-read =
    .label = Prikaži { recently-read }
item-menu-remove-from-recently-read =
    .label = Ukloni iz { recently-read }…
collections-menu-clear-all-last-read =
    .label = Obriši sve datume poslednjeg čitanja…
recently-read-clear-all-confirm = Svi datumi poslednjeg čitanja u ovoj biblioteci biće obrisani.
items-list-load-error-plugin = Greška pri učitavanju liste stavki. Isključivanje dodatka „{ $plugin }” i ponovno pokretanje programa { -app-name } mogu rešiti ovaj problem.
items-section-collections-selected =
    { $count ->
        [one] Izabrana je { $count } zbirka
        [few] Izabrane su { $count } zbirke
       *[other] Izabrano je { $count } zbirki
    }
items-section-searches-selected =
    { $count ->
        [one] Izabrana je { $count } sačuvana pretraga
        [few] Izabrane su { $count } sačuvane pretrage
       *[other] Izabrano je { $count } sačuvanih pretraga
    }
items-section-sources-selected =
    { $count ->
        [one] Izabran je { $count } izvor
        [few] Izabrana su { $count } izvora
       *[other] Izabrano je { $count } izvora
    }
items-section-library-collections =
    { $count ->
        [one] { $library } (izabrana { $count } zbirka)
        [few] { $library } (izabrane { $count } zbirke)
       *[other] { $library } (izabrano { $count } zbirki)
    }
items-section-library-searches =
    { $count ->
        [one] { $library } (izabrana { $count } sačuvana pretraga)
        [few] { $library } (izabrane { $count } sačuvane pretrage)
       *[other] { $library } (izabrano { $count } sačuvanih pretraga)
    }
items-section-library-sources =
    { $count ->
        [one] { $library } (izabran { $count } izvor)
        [few] { $library } (izabrana { $count } izvora)
       *[other] { $library } (izabrano { $count } izvora)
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
    .label = Preimenuj
edit-saved-search = Uredi sačuvanu pretragu
collections-menu-edit-search =
    .label = Uredi pretragu
collections-menu-duplicate-search =
    .label = Napravi duplikat pretrage
collections-menu-move-collection =
    .label = Premesti u
collections-menu-copy-collection =
    .label = Kopiraj u
collections-menu-export =
    .label = Izvezi…
collections-menu-generate-report =
    .label = Napravi izveštaj…
collections-menu-create-bibliography =
    .label = Napravi bibliografiju…
collections-menu-unsubscribe =
    .label = Otkaži pretplatu…
collections-menu-delete =
    .label =
        { $count ->
            [one] Obriši zbirku…
            [few] Obriši zbirke…
           *[other] Obriši zbirke…
        }
collections-menu-delete-with-items =
    .label =
        { $count ->
            [one] Obriši zbirku i stavke…
            [few] Obriši zbirke i stavke…
           *[other] Obriši zbirke i stavke…
        }
collections-menu-delete-search =
    .label =
        { $count ->
            [one] Obriši pretragu…
            [few] Obriši pretrage…
           *[other] Obriši pretrage…
        }
collections-menu-hide =
    .label = { general-hide }
collections-delete-title =
    { $count ->
        [one] Obriši zbirku
        [few] Obriši zbirke
       *[other] Obriši zbirke
    }
collections-delete-message =
    { $count ->
        [one] Da li ste sigurni da želite da obrišete ovu zbirku?
        [few] Da li ste sigurni da želite da obrišete { $count } zbirke?
       *[other] Da li ste sigurni da želite da obrišete { $count } zbirki?
    }
collections-delete-keep-items =
    { $count ->
        [one] Stavke unutar ove zbirke neće biti obrisane.
        [few] Stavke unutar ovih zbirki neće biti obrisane.
       *[other] Stavke unutar ovih zbirki neće biti obrisane.
    }
collections-delete-with-items-title =
    { $count ->
        [one] Obriši zbirku i stavke
        [few] Obriši zbirke i stavke
       *[other] Obriši zbirke i stavke
    }
collections-delete-with-items-message =
    { $count ->
        [one] Da li ste sigurni da želite da obrišete ovu zbirku i premestite sve stavke unutar nje u Smeće?
        [few] Da li ste sigurni da želite da obrišete { $count } zbirke i premestite sve stavke unutar njih u Smeće?
       *[other] Da li ste sigurni da želite da obrišete { $count } zbirki i premestite sve stavke unutar njih u Smeće?
    }
collections-delete-search-title =
    { $count ->
        [one] Obriši pretragu
        [few] Obriši pretrage
       *[other] Obriši pretrage
    }
collections-delete-search-message =
    { $count ->
        [one] Da li ste sigurni da želite da obrišete ovu pretragu?
        [few] Da li ste sigurni da želite da obrišete { $count } pretrage?
       *[other] Da li ste sigurni da želite da obrišete { $count } pretraga?
    }
item-creator-moveDown =
    .label = Pomeri nadole
item-creator-moveToTop =
    .label = Pomeri na vrh
item-creator-moveUp =
    .label = Pomeri nagore
item-menu-viewAttachment =
    .label =
        Otvori { $numAttachments ->
            [one]
                { $attachmentType ->
                    [pdf] PDF dokument
                    [epub] EPUB knjigu
                    [snapshot] snimak stranice
                    [note] belešku
                   *[other] prilog
                }
            [few]
                { $attachmentType ->
                    [pdf] PDF dokumente
                    [epub] EPUB knjige
                    [snapshot] snimke stranica
                    [note] beleške
                   *[other] priloge
                }
           *[other]
                { $attachmentType ->
                    [pdf] PDF dokumente
                    [epub] EPUB knjige
                    [snapshot] snimke stranica
                    [note] beleške
                   *[other] priloge
                }
        } { $openIn ->
            [tab] u novoj kartici
            [window] u novom prozoru
           *[other] { "" }
        }
item-menu-add-file =
    .label = Datoteka
item-menu-add-linked-file =
    .label = Povezana datoteka
item-menu-add-url =
    .label = Veb-veza
item-menu-change-parent-item =
    .label = Promeni nadređenu stavku…
item-menu-relate-items =
    .label = Poveži stavke
item-menu-unrelate-items =
    .label = Ukloni veze između stavki
view-online = Prikaži na mreži
item-menu-option-view-online =
    .label = { view-online }
item-button-view-online =
    .tooltiptext = { view-online }
locate-view-on-service =
    .label = View on { $service }
file-renaming-file-renamed-to = Datoteka preimenovana u { $filename }
file-access-error-fs-corrupted = { -os-name } je prijavio da su datoteka ili disk oštećeni. Pokrenite proveru diska na kojem se datoteka nalazi.
itembox-button-options =
    .tooltiptext = Otvori kontekstni meni
itembox-button-merge =
    .aria-label = Izaberi verziju polja { $field }
create-parent-intro = Unesite DOI, ISBN, PMID, arXiv ID ili ADS bibliografski kod da biste identifikovali ovu datoteku:
reader-use-dark-mode-for-content =
    .label = Koristi tamni režim za sadržaj
update-updates-found-intro-minor = Dostupno je ažuriranje za { -app-name }:
update-updates-found-desc = Preporučuje se da primenite ovo ažuriranje što je pre moguće.
import-window =
    .title = Uvoz
import-where-from = Odakle želite da uvezete?
import-online-intro-title = Uvod
import-source-file =
    .label = Datoteka (BibTeX, RIS, Zotero RDF itd.)
import-source-folder =
    .label = Fascikla sa PDF i drugim datotekama
import-source-online =
    .label = { $targetApp } onlajn uvoz
import-options = Opcije
import-importing = Uvoz…
import-create-collection =
    .label = Smesti uvezene zbirke i stavke u novu zbirku
import-recreate-structure =
    .label = Ponovo napravi strukturu fascikli kao zbirke
import-fileTypes-header = Vrste datoteka za uvoz:
import-fileTypes-pdf =
    .label = PDF-ovi
import-fileTypes-other =
    .placeholder = Ostale datoteke po obrascu, odvojene zarezima (npr. *.jpg,*.png)
import-file-handling = Rad sa datotekama
import-file-handling-store =
    .label = Kopiraj datoteke u fasciklu za skladištenje programa { -app-name }
import-file-handling-link =
    .label = Poveži sa datotekama na prvobitnoj lokaciji
import-fileHandling-description = { -app-name } ne može da sinhronizuje povezane datoteke.
import-online-new =
    .label = Preuzmi samo nove stavke; ne ažuriraj prethodno uvezene stavke
import-mendeley-username = Korisničko ime
import-mendeley-password = Lozinka
general-error = Greška
file-interface-import-error = Došlo je do greške pri uvozu izabrane datoteke. Proverite da li je datoteka ispravna i pokušajte ponovo.
file-interface-import-complete = Uvoz završen
file-interface-items-were-imported =
    { $numItems ->
        [0] Nijedna stavka nije uvezena
        [one] Jedna stavka je uvezena
        [few] { $numItems } stavke su uvezene
       *[other] { $numItems } stavki je uvezeno
    }
file-interface-items-were-relinked =
    { $numRelinked ->
        [0] Nijedna stavka nije ponovo povezana
        [one] Jedna stavka je ponovo povezana
        [few] { $numRelinked } stavke su ponovo povezane
       *[other] { $numRelinked } stavki je ponovo povezano
    }
import-mendeley-cannot-decrypt = Izabrana Mendeley baza podataka nije mogla da se dešifruje. To se može desiti ako je datoteka baze podataka preimenovana. Za više informacija pogledajte <a data-l10n-name="mendeley-import-kb">Kako da uvezem Mendeley biblioteku u Zotero?</a>
import-mendeley-unsupported = Izgleda da izabrana datoteka nije Mendeley baza podataka. Za više informacija pogledajte <a data-l10n-name="mendeley-import-kb">Kako da uvezem Mendeley biblioteku u Zotero?</a>
import-mendeley-db-in-use = Izabrana Mendeley baza podataka je u upotrebi. Zatvorite Mendeley Desktop i pokušajte ponovo.
file-interface-import-error-translator = Došlo je do greške prilikom uvoza izabrane datoteke pomoću „{ $translator }”. Molimo vas da proverite da li je datoteka ispravna i pokušajte ponovo.
import-online-intro = U sledećem koraku biće vam zatraženo da se prijavite na { $targetAppOnline } i odobrite { -app-name } pristup. Ovo je neophodno za uvoz vaše { $targetApp } biblioteke u { -app-name }.
import-online-intro2 = { -app-name } nikada neće videti niti sačuvati vašu { $targetApp } lozinku.
import-online-form-intro = Molimo vas da unesete svoje podatke za prijavu na { $targetAppOnline }. Ovo je neophodno za uvoz vaše { $targetApp } biblioteke u { -app-name }.
import-online-wrong-credentials = Prijavljivanje na { $targetApp } nije uspelo. Ponovo unesite podatke za prijavu i pokušajte ponovo.
import-online-blocked-by-plugin = Uvoz ne može da se nastavi dok je instaliran { $plugin }. Molimo vas da onemogućite ovaj dodatak i pokušate ponovo.
import-online-relink-only =
    .label = Ponovo poveži citate iz programa Mendeley Desktop
import-online-relink-kb = { general-more-information }
import-online-connection-error = { -app-name } ne može da se poveže sa { $targetApp }. Molimo vas da proverite internet vezu i pokušate ponovo.
tab-title-multiple-collections = Više zbirki
tabs-reopen-closed-window =
    .label = Reopen Closed Window
tabs-pin =
    .label = Pin Tab
tabs-unpin =
    .label = Unpin Tab
items-table-cell-notes =
    .aria-label =
        { $count ->
            [one] { $count } beleška
            [few] { $count } beleške
           *[other] { $count } beleški
        }
items-column-added-by = Dodao/la
items-column-modified-by = Izmenio/la
items-column-last-read = Poslednji put čitano
report-error =
    .label = Prijavi grešku…
rtfScan-wizard =
    .title = RTF skeniranje
rtfScan-introPage-description = { -app-name } može automatski da izdvoji i preoblikuje citate i ubaci bibliografiju u RTF datoteke. Trenutno podržava citate u varijacijama sledećih formata:
rtfScan-introPage-description2 = Za početak, izaberite ulaznu RTF datoteku i izlaznu datoteku ispod:
rtfScan-input-file = Ulazna datoteka:
rtfScan-output-file = Izlazna datoteka:
rtfScan-no-file-selected = Nijedna datoteka nije izabrana
rtfScan-choose-input-file =
    .label = { general-choose-file }
    .aria-label = Izaberi ulaznu datoteku
rtfScan-choose-output-file =
    .label = { general-choose-file }
    .aria-label = Izaberi izlaznu datoteku
rtfScan-intro-page = Uvod
rtfScan-scan-page = Skeniranje citata
rtfScan-scanPage-description = { -app-name } skenira vaš dokument u potrazi za citatima. Molimo vas za strpljenje.
rtfScan-citations-page = Proveri citirane stavke
rtfScan-citations-page-description = Pregledajte spisak prepoznatih citata ispod da biste proverili da li je { -app-name } ispravno izabrao odgovarajuće stavke. Svaki citat koji nije povezan sa stavkom ili može da se odnosi na više stavki morate razjasniti pre sledećeg koraka.
rtfScan-style-page = Formatiranje dokumenta
rtfScan-format-page = Formatiranje citata
rtfScan-format-page-description = { -app-name } obrađuje i formatira vašu RTF datoteku. Molimo vas za strpljenje.
rtfScan-complete-page = RTF skeniranje je završeno
rtfScan-complete-page-description = Vaš dokument je sada skeniran i obrađen. Molimo vas da proverite da li je ispravno formatiran.
rtfScan-action-find-match =
    .title = Izaberi odgovarajuću stavku
rtfScan-action-accept-match =
    .title = Prihvati ovo podudaranje
runJS-title = Pokreni JavaScript
runJS-editor-label = Kod:
runJS-run = Pokreni
runJS-help = { general-help }
runJS-completed = uspešno završeno
runJS-result =
    { $type ->
        [async] Povratna vrednost:
       *[other] Rezultat:
    }
runJS-run-async = Pokreni kao asinhronu funkciju
bibliography-window =
    .title = { -app-name } - Napravi citat/bibliografiju
bibliography-style-label = { citation-style-label }
bibliography-locale-label = { language-label }
bibliography-displayAs-label = Prikaži citate kao:
bibliography-advancedOptions-label = Napredne opcije
bibliography-outputMode-label = Režim izlaza:
bibliography-outputMode-citations =
    .label =
        { $type ->
            [citation] Citati
            [note] Beleške
           *[other] Citati
        }
bibliography-outputMode-bibliography =
    .label = Bibliografija
bibliography-outputMethod-label = Način izlaza:
bibliography-outputMethod-saveAsRTF =
    .label = Sačuvaj kao RTF
bibliography-outputMethod-saveAsHTML =
    .label = Sačuvaj kao HTML
bibliography-outputMethod-copyToClipboard =
    .label = Kopiraj u privremenu memoriju
bibliography-outputMethod-print =
    .label = Štampaj
bibliography-manageStyles-label = Upravljaj stilovima…
styleEditor-locatorType =
    .aria-label = Tip lokatora
styleEditor-locatorInput = Unos lokatora
styleEditor-citationStyle = { citation-style-label }
styleEditor-locale = { language-label }
styleEditor-editor =
    .aria-label = Uređivač stila
styleEditor-preview =
    .aria-label = Pregled
stylePreview-generating = Generisanje pregleda…
publications-intro-page = Moje publikacije
publications-intro = Stavke koje dodate u Moje publikacije biće prikazane na vašoj profilnoj stranici na zotero.org. Ako izaberete da uključite priložene datoteke, one će biti javno dostupne pod licencom koju navedete. Dodajte samo radove koje ste sami kreirali i uključite datoteke samo ako imate prava da ih distribuirate i želite to da uradite.
publications-include-checkbox-files =
    .label = Uključi datoteke
publications-include-checkbox-notes =
    .label = Uključi beleške
publications-include-adjust-at-any-time = U svakom trenutku možete podesiti šta će se prikazivati iz zbirke Moje publikacije.
publications-intro-authorship =
    .label = Ja sam kreirao ovaj rad.
publications-intro-authorship-files =
    .label = Ja sam kreirao ovaj rad i imam prava da distribuiram uključene datoteke.
publications-sharing-page = Izaberite kako se vaš rad može deliti
publications-sharing-keep-rights-field =
    .label = Zadrži postojeće polje Prava
publications-sharing-keep-rights-field-where-available =
    .label = Zadrži postojeće polje Prava gde je dostupno
publications-sharing-text = Možete zadržati sva prava na svoj rad, objaviti ga pod licencom Creative Commons ili ga ustupiti javnom domenu. U svakom slučaju, rad će biti javno dostupan preko zotero.org.
publications-sharing-prompt = Da li želite da dozvolite drugima da dele vaš rad?
publications-sharing-reserved =
    .label = Ne, samo objavi moj rad na zotero.org
publications-sharing-cc =
    .label = Da, pod licencom Creative Commons
publications-sharing-cc0 =
    .label = Da, i stavi moj rad u javni domen
publications-license-page = Izaberite licencu Creative Commons
publications-choose-license-text = Licenca Creative Commons dozvoljava drugima da kopiraju i dalje dele vaš rad pod uslovom da navedu autora, obezbede vezu do licence i naznače da li su unete izmene. Dodatne uslove možete odrediti u nastavku.
publications-choose-license-adaptations-prompt = Dozvoliti deljenje adaptacija vašeg rada?
publications-choose-license-yes =
    .label = Da
    .accesskey = D
publications-choose-license-no =
    .label = Ne
    .accesskey = N
publications-choose-license-sharealike =
    .label = Da, pod uslovom da drugi dele pod istim uslovima
    .accesskey = U
publications-choose-license-commercial-prompt = Dozvoliti komercijalnu upotrebu vašeg rada?
publications-buttons-add-to-my-publications =
    .label = Dodaj u Moje publikacije
publications-buttons-next-sharing =
    .label = Sledeće: Deljenje
publications-buttons-next-choose-license =
    .label = Izaberite licencu
licenses-cc-0 = Univerzalno ustupanje javnom domenu CC0 1.0
licenses-cc-by = Međunarodna licenca Creative Commons Autorstvo 4.0
licenses-cc-by-nd = Međunarodna licenca Creative Commons Autorstvo — Bez prerada 4.0
licenses-cc-by-sa = Međunarodna licenca Creative Commons Autorstvo — Deliti pod istim uslovima 4.0
licenses-cc-by-nc = Međunarodna licenca Creative Commons Autorstvo — Nekomercijalno 4.0
licenses-cc-by-nc-nd = Međunarodna licenca Creative Commons Autorstvo — Nekomercijalno — Bez prerada 4.0
licenses-cc-by-nc-sa = Međunarodna licenca Creative Commons Autorstvo — Nekomercijalno — Deliti pod istim uslovima 4.0
licenses-cc-more-info = Obavezno pročitajte <a data-l10n-name="license-considerations">napomene za davaoce licence</a> organizacije Creative Commons pre nego što svoje delo objavite pod licencom CC. Imajte na umu da dodeljenu licencu ne možete opozvati, čak i ako kasnije izaberete drugačije uslove ili prestanete da objavljujete delo.
licenses-cc0-more-info = Obavezno pročitajte <a data-l10n-name="license-considerations">česta pitanja o CC0</a> organizacije Creative Commons pre nego što primenite CC0 na svoje delo. Imajte na umu da je ustupanje dela javnom domenu neopozivo, čak i ako kasnije izaberete drugačije uslove ili prestanete da objavljujete delo.
debug-output-logging-restart-in-troubleshooting-mode-checkbox = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-menuitem =
    .label = Ponovo pokreni u režimu za rešavanje problema…
    .accesskey = R
restart-in-troubleshooting-mode-dialog-title = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-dialog-description = { -app-name } će se ponovo pokrenuti sa svim onemogućenim dodacima. Neke funkcije možda neće raditi ispravno dok je Režim za rešavanje problema omogućen.
menu-ui-density =
    .label = Gustina
menu-ui-density-comfortable =
    .label = Udobno
menu-ui-density-compact =
    .label = Kompaktno
pane-item-details = Detalji stavke
pane-info = Informacije
pane-abstract = Sažetak
pane-attachments = Prilozi
pane-notes = Beleške
pane-note-info = Informacije o belešci
pane-libraries-collections = Biblioteke i zbirke
pane-tags = Oznake
pane-related = Povezano
pane-attachment-info = Informacije o prilogu
pane-attachment-preview = Pregled
pane-attachment-annotations = Napomene
pane-header-attachment-associated =
    .label = Preimenuj povezanu datoteku
item-details-pane =
    .aria-label = { pane-item-details }
section-info =
    .label = { pane-info }
section-abstract =
    .label = { pane-abstract }
section-attachments =
    .label =
        { $count ->
            [one] { $count } prilog
            [few] { $count } priloga
           *[other] { $count } priloga
        }
section-attachment-preview =
    .label = { pane-attachment-preview }
section-attachments-annotations =
    .label =
        { $count ->
            [one] { $count } napomena
            [few] { $count } napomene
           *[other] { $count } napomena
        }
section-attachments-move-to-trash-message = Da li ste sigurni da želite da premestite „{ $title }” u smeće?
section-notes =
    .label =
        { $count ->
            [one] { $count } beleška
            [few] { $count } beleške
           *[other] { $count } beleški
        }
section-libraries-collections =
    .label = { pane-libraries-collections }
section-tags =
    .label =
        { $count ->
            [one] { $count } oznaka
            [few] { $count } oznake
           *[other] { $count } oznaka
        }
section-related =
    .label = { $count } povezano
section-attachment-info =
    .label = { pane-attachment-info }
section-button-remove =
    .tooltiptext = { general-remove }
section-button-add =
    .tooltiptext = { general-add }
section-button-expand =
    .dynamic-tooltiptext = Proširi odeljak
    .label = Proširi odeljak { $section }
section-button-collapse =
    .dynamic-tooltiptext = Skupi odeljak
    .label = Skupi odeljak { $section }
annotations-count =
    { $count ->
        [one] { $count } napomena
        [few] { $count } napomene
       *[other] { $count } napomena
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
    .label = Pomeri odeljak nagore
sidenav-reorder-down =
    .label = Pomeri odeljak nadole
sidenav-reorder-reset =
    .label = Resetuj redosled odeljaka
toggle-item-pane =
    .tooltiptext = Prikaži/sakrij okno stavke
toggle-context-pane =
    .tooltiptext = Prikaži/sakrij kontekstno okno
pin-section =
    .label = Zakači odeljak
unpin-section =
    .label = Otkači odeljak
collapse-other-sections =
    .label = Skupi ostale odeljke
expand-all-sections =
    .label = Proširi sve odeljke
abstract-field =
    .placeholder = Dodaj sažetak…
tag-field =
    .aria-label = { general-tag }
tagselector-search =
    .placeholder = Filtriraj oznake
context-notes-search =
    .placeholder = Pretraži beleške
context-notes-return-button =
    .aria-label = { general-go-back }
context-notes-open-in-new-tab =
    .label = { general-open-in-new-tab }
context-notes-open-in-new-window =
    .label = { general-open-in-new-window }
new-collection = Nova zbirka…
menu-new-collection =
    .label = { new-collection }
toolbar-new-collection =
    .tooltiptext = { new-collection }
new-collection-dialog =
    .title = Nova zbirka
    .buttonlabelaccept = Napravi zbirku
new-collection-name = Naziv:
new-collection-create-in = Napravi u:
show-publications-menuitem =
    .label = Prikaži Moje publikacije
attachment-info-title = Naslov
attachment-info-filename = Ime datoteke
attachment-info-accessed = Pristupljeno
attachment-info-page-count = Page Count
attachment-info-modified = Izmenjeno
attachment-info-index = Indeksirano
attachment-info-convert-note =
    .label =
        Prebaci u { $type ->
            [standalone] samostalnu belešku
            [child] belešku stavke
           *[unknown] novu belešku
        }
    .tooltiptext = Dodavanje beleški prilozima više nije podržano, ali možete urediti ovu belešku tako što ćete je prebaciti u zasebnu belešku.
section-note-info =
    .label = { pane-note-info }
note-info-title = Naslov
note-info-parent-item = Nadređena stavka
note-info-parent-item-button =
    { $hasParentItem ->
        [true] { $parentItemTitle }
       *[false] Nema
    }
    .title =
        { $hasParentItem ->
            [true] Prikaži nadređenu stavku u biblioteci
           *[false] Prikaži stavku beleške u biblioteci
        }
note-info-date-created = Napravljeno
note-info-date-modified = Izmenjeno
note-info-size = Veličina
note-info-word-count = Broj reči
note-info-character-count = Broj znakova
item-title-empty-note = Beleška bez naslova
attachment-preview-placeholder = Nema priloga za pregled
attachment-rename-from-parent =
    .tooltiptext = Preimenuj datoteku da se podudara sa nadređenom stavkom
account-log-in = Prijavi se
account-not-logged-in-text = Prijavite se na svoj nalog za Zotero da biste sinhronizovali podatke.
account-error-login-session-expired = Vaša sesija za prijavu je istekla. Pokušajte ponovo.
toggle-preview =
    .label =
        { $type ->
            [open] Sakrij
            [collapsed] Prikaži
           *[unknown] Uključi/isključi
        } pregled priloga
annotation-image-not-available = [Slika nije dostupna]
quicksearch-mode =
    .aria-label = Režim brze pretrage
quicksearch-input =
    .aria-label = Brza pretraga
    .placeholder = { $placeholder }
    .aria-description = { $placeholder }
advanced-search = Napredna pretraga
menuitem-advanced-search =
    .label = { advanced-search }
quicksearch-advanced-search-button =
    .tooltiptext = { advanced-search }
    .aria-label = { advanced-search }
advanced-search-close =
    .tooltiptext = Zatvori naprednu pretragu
advanced-search-expand =
    .tooltiptext = Proširi naprednu pretragu
advanced-search-collapse =
    .tooltiptext = Skupi naprednu pretragu
item-pane-header-view-as =
    .label = Prikaži kao
item-pane-header-none =
    .label = Ništa
item-pane-header-title =
    .label = Naslov
item-pane-header-titleCreatorYear =
    .label = Naslov, autor, godina
item-pane-header-bibEntry =
    .label = Bibliografski unos
item-pane-header-more-options =
    .label = Više opcija
item-pane-message-items-selected =
    { $count ->
        [0] Nijedna stavka nije izabrana
        [one] { $count } stavka izabrana
        [few] { $count } stavke izabrane
       *[other] { $count } stavki izabrano
    }
item-pane-message-collections-selected =
    { $count ->
        [one] { $count } zbirka izabrana
        [few] { $count } zbirke izabrane
       *[other] { $count } zbirki izabrano
    }
item-pane-message-searches-selected =
    { $count ->
        [one] { $count } sačuvana pretraga izabrana
        [few] { $count } sačuvane pretrage izabrane
       *[other] { $count } sačuvanih pretraga izabrano
    }
item-pane-message-objects-selected =
    { $count ->
        [one] { $count } objekat izabran
        [few] { $count } objekta izabrana
       *[other] { $count } objekata izabrano
    }
item-pane-message-unselected =
    { $count ->
        [0] Nema stavki u ovom prikazu
        [one] { $count } stavka u ovom prikazu
        [few] { $count } stavke u ovom prikazu
       *[other] { $count } stavki u ovom prikazu
    }
item-pane-message-objects-unselected =
    { $count ->
        [0] Nema objekata u ovom prikazu
        [one] { $count } objekat u ovom prikazu
        [few] { $count } objekta u ovom prikazu
       *[other] { $count } objekata u ovom prikazu
    }
item-pane-duplicates-merge-items =
    .label =
        { $count ->
            [one] Spoji { $count } stavku
            [few] Spoji { $count } stavke
           *[other] Spoji { $count } stavki
        }
locate-library-lookup-no-resolver = Morate izabrati razrešivač u oknu „{ $pane }“ u podešavanjima programa { -app-name }.
architecture-win32-warning-message = Pređite na 64-bitni { -app-name } za najbolje performanse. Ovo neće uticati na vaše podatke.
architecture-warning-action = Preuzmi 64-bitni { -app-name }
architecture-x64-on-arm64-message = { -app-name } radi u emuliranom režimu. Verzija programa { -app-name } prilagođena vašem procesoru radiće efikasnije.
architecture-x64-on-arm64-action = Preuzmi { -app-name } za ARM64
first-run-guidance-authorMenu = { -app-name } vam omogućava da navedete i urednike i prevodioce. Možete pretvoriti autora u urednika ili prevodioca izborom iz ovog menija.
first-run-guidance-readAloud = { -app-name } sada može da vam čita vaše dokumente koristeći glasove koji zvuče prirodno.
advanced-search-remove-btn =
    .tooltiptext = Ukloni uslov
advanced-search-add-btn =
    .tooltiptext = Dodaj uslov
advanced-search-group-btn =
    .tooltiptext = Dodaj grupu uslova
advanced-search-remove-group-btn =
    .tooltiptext = Ukloni grupu
advanced-search-ungroup-btn =
    .tooltiptext = Razgrupiši uslove
advanced-search-result-level-menu =
    .aria-label = Tip rezultata
advanced-search-result-level-prefix-root =
    .value = Pronađi
advanced-search-join-prefix-root =
    .value = koji se podudaraju
advanced-search-result-level-any =
    .label = bilo koje stavke
advanced-search-result-level-item =
    .label = stavke najvišeg nivoa
advanced-search-result-level-attachment =
    .label = priloge
advanced-search-result-level-note =
    .label = beleške
advanced-search-result-level-annotation =
    .label = napomene
advanced-search-binding-menu =
    .aria-label = Primeni uslove na istu stavku
advanced-search-binding-separate =
    .label = odvojeno
advanced-search-binding-same-attachment =
    .label = u istom prilogu
advanced-search-binding-same-note =
    .label = u istoj belešci
advanced-search-binding-same-annotation =
    .label = u istoj napomeni
advanced-search-of-the-following =
    .value = od sledećeg
advanced-search-binding-hint-attachment =
    .value = Ove uslove mogu ispunjavati različiti prilozi.
advanced-search-binding-hint-note =
    .value = Ove uslove mogu ispunjavati različite beleške.
advanced-search-binding-hint-annotation =
    .value = Ove uslove mogu ispunjavati različite napomene.
advanced-search-level-warning-mixed = Ista stavka ne može da ispuni sve ove uslove, pa ova pretraga neće dati rezultate. Pokušajte sa opcijom „{ $matchAny }“ ili postavite vrstu rezultata na „{ $topLevelItems }“.
advanced-search-level-warning-unreachable = Ova pretraga ima uslov koji se ne može primeniti na izabrani tip rezultata. Postavite tip rezultata na „{ $topLevelItems }” ili uklonite nekompatibilni uslov.
advanced-search-group-warning-unreachable =
    Ovaj uslov ne može da se primeni zajedno sa ostalim uslovima na { $entity ->
        [attachment] prilog
        [note] belešku
       *[annotation] napomenu
    }. Proverite ih odvojeno ili uklonite neodgovarajući uslov.
advanced-search-group-warning-mixed = Ista stavka ne može da ispuni sve ove uslove, pa ova grupa uslova neće dati rezultate. Pokušajte sa opcijom „{ $matchAny }“ ili postavite vrstu rezultata na „{ $topLevelItems }“.
advanced-search-bind-same-attachment =
    .label = Primeni uslove na isti prilog
advanced-search-bind-same-note =
    .label = Primeni uslove na istu belešku
advanced-search-bind-same-annotation =
    .label = Primeni uslove na istu napomenu
advanced-search-conditions-menu =
    .aria-label = Uslov pretrage
    .label = { $label }
advanced-search-operators-menu =
    .aria-label = Operator
    .label = { $label }
advanced-search-condition-input =
    .aria-label = Vrednost
    .label = { $label }
search-operator-isEmpty = je prazno
search-operator-isNotEmpty = nije prazno
search-conditions-tooltip-fields = Polja:
search-conditions-collection = Zbirka
search-conditions-savedSearch = Sačuvana pretraga
search-conditions-itemTypeID = Tip stavke
search-query-keyword-creator = autor, tvorac, od
search-query-keyword-publication = u, publikacija, časopis
search-query-keyword-item-type = tip, vrsta
search-query-keyword-language = jezik
search-query-keyword-abstract = sažetak, apstrakt
search-query-keyword-fulltext = pun tekst, puni tekst, tekst
search-query-keyword-date = godina
search-query-keyword-date-before = pre
search-query-keyword-date-after = posle, nakon, od
search-query-keyword-date-added = dodato, dodata, dodat
search-query-keyword-date-modified = izmenjeno, izmenjena, izmenjen
search-query-keyword-no-annotations = bez napomena, nema napomena, bez anotacija, nema anotacija
search-query-keyword-has-annotations = ima napomene, ima napomena, sa napomenama, ima anotacije, sa anotacijama
search-query-keyword-no-notes = bez beleški, nema beleški
search-query-keyword-has-notes = ima beleške, ima beleški, sa beleškama
search-query-keyword-no-tags = bez oznaka, nema oznaka
search-query-keyword-has-tags = ima oznake, ima oznaka, sa oznakama
search-query-keyword-no-attachments = bez priloga, nema priloga
search-query-keyword-has-attachments = ima priloge, ima priloga, sa prilozima
search-query-keyword-and = i
search-query-keyword-or = ili
search-query-keyword-no = bez, nema
search-query-keyword-has = ima, sa
search-query-keyword-days = dan, dana, dane
search-query-keyword-weeks = nedelja, nedelje, nedelju, nedeljama, sedmica, sedmice, sedmicu
search-query-keyword-months = mesec, meseca, meseci, mesece
search-query-keyword-years = godina, godine, godinu
search-query-keyword-range = između 2020 i 2025, od 2020 do 2025, 2020 do 2025
search-query-keyword-range-excluded = ne između 2020 i 2025
search-conditions-tag = Oznaka
search-conditions-numTags = Broj oznaka
search-conditions-numNotes = Broj beleški
search-conditions-numAttachments = Broj priloga
search-conditions-numAnnotations = Broj napomena
search-conditions-note = Beleška
search-conditions-childNote = Podređena beleška
search-conditions-creator = Autor
search-conditions-thesisType = Tip teze
search-conditions-reportType = Tip izveštaja
search-conditions-videoRecordingFormat = Format video-snimka
search-conditions-audioFileType = Tip audio datoteke
search-conditions-audioRecordingFormat = Format audio-snimka
search-conditions-letterType = Tip pisma
search-conditions-interviewMedium = Medijum intervjua
search-conditions-manuscriptType = Vrsta rukopisa
search-conditions-presentationType = Vrsta prezentacije
search-conditions-mapType = Vrsta mape
search-conditions-artworkMedium = Medijum umetničkog dela
search-conditions-dateModified = Datum izmene
search-conditions-fulltextContent = Sadržaj priloga
search-conditions-programmingLanguage = Programski jezik
search-conditions-fileTypeID = Vrsta datoteke priloga
search-conditions-attachmentStorageType = Vrsta skladištenja priloga
search-conditions-lastRead = Prilog poslednji put pročitan
search-conditions-annotationText = Tekst napomene
search-conditions-annotationComment = Komentar napomene
search-conditions-annotationType = Vrsta napomene
search-conditions-annotationColor = Boja napomene
search-conditions-annotationAuthor = Autor napomene
search-conditions-anyField = Bilo koje polje
search-conditions-titleCreatorYear = Naslov, autor, godina
search-conditions-submenu-attachment = Prilog
search-conditions-submenu-annotation = Napomena
search-conditions-short-fulltextContent = Sadržaj
search-conditions-short-fileTypeID = Tip datoteke
search-conditions-short-attachmentStorageType = Tip skladištenja
search-conditions-short-lastRead = Poslednje pročitano
search-conditions-short-annotationText = Tekst
search-conditions-short-annotationComment = Komentar
search-conditions-short-annotationType = Tip
search-conditions-short-annotationColor = Boja
search-conditions-short-annotationAuthor = Autor
find-pdf-files-added =
    { $count ->
        [one] Dodata je { $count } datoteka
        [few] Dodate su { $count } datoteke
       *[other] Dodato je { $count } datoteka
    }
select-items-window =
    .title = Izaberi stavke
select-items-dialog =
    .buttonlabelaccept = Izaberi
select-items-convertToStandalone =
    .label = Pretvori u samostalno
select-items-convertToStandaloneAttachment =
    .label =
        { $count ->
            [one] Pretvori u samostalni prilog
            [few] Pretvori u samostalne priloge
           *[other] Pretvori u samostalne priloge
        }
select-items-convertToStandaloneNote =
    .label =
        { $count ->
            [one] Pretvori u samostalnu belešku
            [few] Pretvori u samostalne beleške
           *[other] Pretvori u samostalne beleške
        }
file-type-webpage = Veb-stranica
file-type-image = Slika
file-type-pdf = PDF
file-type-audio = Audio
file-type-video = Video
file-type-presentation = Prezentacija
file-type-document = Dokument
file-type-ebook = E-knjiga
attachment-storage-type-storedFile = Sačuvana datoteka
attachment-storage-type-linkedFile = Povezana datoteka
attachment-storage-type-webLink = Veb-veza
attachment-open-from-link-title = Open File
attachment-open-from-link-confirm = “{ $filename }” will open in another application. Only open files from people you trust.
attachment-open-from-link-button = Open
attachment-open-executable = “{ $filename }” can’t be opened from { -app-name } because it’s an application or script.
post-upgrade-message = Nadograđeni ste na <span data-l10n-name="post-upgrade-appver">{ -app-name } { $version }</span>! Saznajte <a data-l10n-name="new-features-link">šta je novo</a>.
post-upgrade-remind-me-later =
    .label = { general-remind-me-later }
post-upgrade-done =
    .label = { general-done }
text-action-paste-and-search =
    .label = Nalepi i pretraži
mac-word-plugin-install-message = Zotero zahteva pristup podacima programa Word da bi instalirao dodatak za Word.
mac-word-plugin-install-folder-message = { -app-name } zahteva pristup Vordovoj fascikli za pokretanje kako bi instalirao Word dodatak.
mac-word-plugin-install-action-button =
    .label = Instaliraj dodatak za Word
mac-word-plugin-install-remind-later-button =
    .label = { general-remind-me-later }
mac-word-plugin-install-dont-ask-again-button =
    .label = { general-dont-ask-again }
mac-word-plugin-install-folder-dialog-title = Instaliraj dodatak u Wordovu fasciklu za pokretanje
mac-word-plugin-install-folder-dialog-button = Instaliraj
mac-word-plugin-install-wrong-folder-selected = Predložena fascikla mora biti izabrana. Pokušajte ponovo bez biranja druge fascikle.
mac-word-plugin-install-folder-missing =
    { $source ->
        [settings] Word hasn’t finished setting up its startup folder. Open Word once, and then try again.
       *[other] Word hasn’t finished setting up its startup folder. Open Word once, and then install the Word plugin from the Cite pane of the { -app-name } settings.
    }
integration-upgrade-template-title = Plugin Update Available
integration-upgrade-template-faster = An update to the { -app-name } plugin for Word makes updating citations much faster, especially in long documents. You’ll need to restart Word after updating.
integration-upgrade-template-outdated = The { -app-name } plugin for { $client } is outdated.
integration-upgrade-template-update-button = Update Plugin
file-renaming-banner-message = { -app-name } sada automatski održava imena datoteka priloga sinhronizovanim dok menjate stavke.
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
connector-version-warning = Povezivač programa { -app-name } mora biti ažuriran da bi radio sa ovom verzijom programa { -app-name }.
userjs-pref-warning = Neka podešavanja programa { -app-name } izmenjena su nepodržanim postupkom. { -app-name } će ih vratiti na prethodne vrednosti i ponovo se pokrenuti.
migrate-extra-fields-progress-headline = Ažuriranje stavki…
migrate-extra-fields-progress-message = Premeštanje novih polja iz polja „Dodatni podaci”
fulltext-indexing-progress-title = Indeksiranje
fulltext-indexing-progress-message = Rezultati pretrage celog teksta mogu biti nepotpuni dok se indeksiranje ne završi.
long-tag-fixer-window-title =
    .title = Podeli oznake
long-tag-fixer-button-dont-split =
    .label = Ne deli
menu-normalize-attachment-titles =
    .label = Normalizuj naslove priloga…
normalize-attachment-titles-title = Normalizuj naslove priloga
normalize-attachment-titles-text =
    { -app-name } automatski preimenuje datoteke na disku koristeći metapodatke nadređene stavke, ali koristi zasebne, jednostavnije naslove kao što su „PDF sa punim tekstom”, „PDF preprinta” ili „PDF” za primarne priloge kako bi lista stavki bila preglednija i kako bi se izbeglo dupliranje informacija.
    
    U starijim verzijama programa { -app-name }, kao i pri korišćenju određenih dodataka, naslovi priloga su mogli biti nepotrebno promenjeni da bi se podudarali sa imenima datoteka.
    
    Da li želite da ažurirate izabrane priloge da koriste jednostavnije naslove? Biće promenjeni samo primarni prilozi sa naslovima koji se podudaraju sa imenom datoteke.
banner-close-button =
    .aria-label = Odbaci obaveštenje
plugins-blocked-plugin =
    .message = { -app-name } je onemogućio ovaj dodatak.
plugins-blocked-plugin-reason =
    .message = This plugin has been disabled by { -app-name }: { $reason }
data-dir-unsupported-storage = Ovo se može desiti ako se direktorijum sa podacima programa { -app-name } nalazi u fascikli za skladištenje u oblaku (OneDrive, Dropbox, itd.) ili na mrežnom deljenom disku.
data-dir-not-writable = { -app-name } can’t write to { $path }.
data-dir-use-default-location = You may be able to fix this by using the default location in your home folder instead. If your { -app-name } data is in the current location, move it to the recommended location before selecting “{ $button }”.
data-dir-check-parent-write-access = Proverite da li imate pravo upisa u { $path } i da bezbednosni softver ne sprečava program { -app-name } da upisuje podatke na disk.
data-dir-in-installation-dir-selected = The data directory cannot be inside the { -app-name } installation folder.
data-dir-in-installation-dir-existing = Your { -app-name } data directory is inside the { -app-name } installation folder, where it could be lost when { -app-name } is updated or uninstalled.
startup-error-incomplete-update = A { -app-name } update wasn’t installed completely. Download and reinstall { -app-name } from { $domain }.
login-manager-reset = { -app-name } nije mogao da pročita vaše sačuvane podatke za prijavljivanje, pa su oni resetovani. Molimo vas da se ponovo prijavite u oknu { preferences-pane-account } u podešavanjima programa { -app-name }.
login-manager-open-profile-directory = Otvori direktorijum profila
os-keystore-save-failed =
    { PLATFORM() ->
        [macos] { -app-name } nije mogao da pristupi skladištu Keychain sistema { -os-name } da bezbedno sačuva vaše podatke za prijavljivanje. Proverite da li je Keychain dostupan i pokušajte ponovo.
        [windows] { -app-name } nije mogao da koristi upravljač akreditivima sistema { -os-name } da bezbedno sačuva vaše podatke za prijavljivanje. Pokušajte ponovo ili ponovo pokrenite { -app-name }.
       *[other] { -app-name } nije mogao da pristupi skladištu ključeva sistema { -os-name } da bezbedno sačuva vaše podatke za prijavljivanje. Proverite da li je servis za skladištenje ključeva, kao što je Gnomov svežanj ključeva ili K-novčanik, instaliran i pokrenut, pa pokušajte ponovo.
    }
os-keystore-read-failed =
    { PLATFORM() ->
        [macos] { -app-name } nije mogao da pristupi skladištu Keychain sistema { -os-name } da pročita vaše sačuvane podatke za prijavljivanje. Proverite da li je Keychain dostupan i pokušajte ponovo.
        [windows] { -app-name } nije mogao da koristi upravljač akreditivima sistema { -os-name } da pročita vaše sačuvane podatke za prijavljivanje. Pokušajte ponovo ili ponovo pokrenite { -app-name }.
       *[other] { -app-name } nije mogao da pristupi skladištu ključeva sistema { -os-name } da pročita vaše sačuvane podatke za prijavljivanje. Proverite da li je servis za skladištenje ključeva, kao što je Gnomov svežanj ključeva ili K-novčanik, instaliran i pokrenut, pa pokušajte ponovo.
    }
os-keystore-read-unrecoverable =
    { PLATFORM() ->
        [macos] { -app-name } nije mogao da pročita vaše sačuvane podatke za prijavljivanje iz skladišta Keychain sistema { -os-name }.
        [windows] { -app-name } nije mogao da pročita vaše sačuvane podatke za prijavljivanje iz upravljača akreditivima sistema { -os-name }.
       *[other] { -app-name } nije mogao da pročita vaše sačuvane podatke za prijavljivanje iz skladišta ključeva sistema { -os-name }.
    } Moraćete ponovo da podesite sinhronizaciju u podešavanjima programa { -app-name }.
os-keystore-save-unencrypted = { -app-name } može umesto toga da sačuva podatke za prijavu bez šifrovanja. Svako ko ima pristup fascikli profila programa { -app-name } tada bi mogao da ih pročita.
os-keystore-save-unencrypted-button = Ipak sačuvaj
os-keystore-migrate-failed =
    { PLATFORM() ->
        [macos] { -app-name } nije mogao da pristupi skladištu Keychain sistema { -os-name } da šifruje vaše sačuvane podatke za prijavljivanje. Podaci ostaju sačuvani na disku bez šifrovanja. Proverite da li je Keychain dostupan i ponovo pokrenite { -app-name }.
        [windows] { -app-name } nije mogao da šifruje vaše sačuvane podatke za prijavljivanje. Podaci ostaju sačuvani na disku bez šifrovanja. Ponovo pokrenite { -app-name } i pokušajte ponovo.
       *[other] { -app-name } nije mogao da pristupi skladištu ključeva sistema { -os-name } da šifruje vaše sačuvane podatke za prijavljivanje. Podaci ostaju sačuvani na disku bez šifrovanja. Proverite da li je servis za skladištenje ključeva, kao što je Gnomov svežanj ključeva ili K-novčanik, instaliran i pokrenut, pa ponovo pokrenite { -app-name }.
    }
search-button =
    .label = Pretraži
save-search-new-button =
    .label = Sačuvaj pretragu…
save-search-edit-button =
    .label = Sačuvaj
save-search-name-title = Sačuvaj pretragu
save-search-name-message = Unesite ime za sačuvanu pretragu:
saved-search-close-confirmation-title = Uređivanje sačuvane pretrage
saved-search-close-confirmation-body = Da li želite da sačuvate izmene koje ste napravili u ovoj sačuvanoj pretrazi?
item-pane-batch-editing-prompt =
    .aria-label = Grupno uređivanje
item-pane-batch-editing-enable =
    .label = Uredi više stavki…
item-pane-batch-editing-multiple-values-placeholder = Više
item-pane-batch-editing-clear-values = Obriši sve vrednosti
item-pane-batch-editing-header =
    { $count ->
        [one] Uređivanje { $count } stavke
        [few] Uređivanje { $count } stavke
       *[other] Uređivanje { $count } stavki
    }
item-pane-batch-editing-done =
    .label = { general-done }
undo-action-edit-metadata =
    { $count ->
        [one] Uredi metapodatke
        [few] Uredi metapodatke za { $count } stavke
       *[other] Uredi metapodatke za { $count } stavki
    }
undo-action-edit-field =
    { $count ->
        [one] Uređivanje polja „{ $field }”
        [few] Uređivanje polja „{ $field }” za { $count } stavke
       *[other] Uređivanje polja „{ $field }” za { $count } stavki
    }
undo-action-normalize-attachment-titles = Normalizuj naslov priloga
undo-action-trash =
    { $count ->
        [one] Premesti stavku u smeće
        [few] Premesti { $count } stavke u smeće
       *[other] Premesti { $count } stavki u smeće
    }
undo-action-restore-items =
    { $count ->
        [one] Vrati stavku
        [few] Vrati { $count } stavke
       *[other] Vrati { $count } stavki
    }
undo-action-trash-collection =
    { $count ->
        [one] Premesti zbirku u smeće
        [few] Premesti { $count } zbirke u smeće
       *[other] Premesti { $count } zbirki u smeće
    }
undo-action-trash-search =
    { $count ->
        [one] Premesti sačuvanu pretragu u smeće
        [few] Premesti { $count } sačuvane pretrage u smeće
       *[other] Premesti { $count } sačuvanih pretraga u smeće
    }
undo-action-restore-collection =
    { $count ->
        [one] Vrati zbirku
        [few] Vrati { $count } zbirke
       *[other] Vrati { $count } zbirki
    }
undo-action-restore-objects =
    { $count ->
        [one] Vrati objekat
        [few] Vrati { $count } objekta
       *[other] Vrati { $count } objekata
    }
undo-action-add-to-collection =
    { $count ->
        [one] Dodaj u zbirku
        [few] Dodaj { $count } stavke u zbirku
       *[other] Dodaj { $count } stavki u zbirku
    }
undo-action-remove-from-collection =
    { $count ->
        [one] Ukloni iz zbirke
        [few] Ukloni { $count } stavke iz zbirke
       *[other] Ukloni { $count } stavki iz zbirke
    }
undo-action-move-to-collection =
    { $count ->
        [one] Premesti u zbirku
        [few] Premesti { $count } stavke u zbirku
       *[other] Premesti { $count } stavki u zbirku
    }
undo-action-rename-collection = Preimenuj zbirku
undo-action-move-collection = Premesti zbirku
undo-action-add-tag =
    { $count ->
        [one] Dodaj oznaku
        [few] Dodaj oznaku na { $count } stavke
       *[other] Dodaj oznaku na { $count } stavki
    }
undo-action-change-tag = Promeni oznaku
undo-action-split-tag = Razdvoji oznaku
undo-action-remove-tag =
    { $count ->
        [one] Ukloni oznaku
        [few] Ukloni oznaku sa { $count } stavke
       *[other] Ukloni oznaku sa { $count } stavki
    }
undo-action-remove-tags-from-item =
    { $count ->
        [one] Ukloni oznaku
        [few] Ukloni { $count } oznake
       *[other] Ukloni { $count } oznaka
    }
undo-action-remove-all-tags = Ukloni sve oznake
undo-action-edit-note = Uredi belešku
undo-action-add-creator = Dodaj autora
undo-action-remove-creator = Ukloni autora
undo-action-edit-creator = Uredi autora
undo-action-reorder-creator = Promeni redosled autora
undo-action-change-type = Promeni tip stavke
undo-action-change-parent-item =
    { $count ->
        [one] Promeni nadređenu stavku
        [few] Promeni nadređenu stavku za { $count } stavke
       *[other] Promeni nadređenu stavku za { $count } stavki
    }
undo-action-convert-to-standalone =
    { $count ->
        [one] Pretvori u samostalnu stavku
        [few] Pretvori { $count } stavke u samostalne stavke
       *[other] Pretvori { $count } stavki u samostalne stavke
    }
undo-action-add-related = Dodaj povezanu stavku
undo-action-remove-related = Ukloni povezanu stavku
undo-action-relate-items = Poveži stavke
undo-action-unrelate-items = Ukloni veze između stavki
undo-action-merge-items =
    { $count ->
        [one] Spoji stavku
        [few] Spoji { $count } stavke
       *[other] Spoji { $count } stavki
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
menu-edit-undo-action = Opozovi { $action }
menu-edit-redo-action = Ponovi { $action }
local-api-authorize-title = Ovlašćenje za lokalni API
local-api-authorize-text = „{ $appName }”, aplikacija koja je pokrenuta na vašem računaru, želi da izmeni vašu { -app-name } biblioteku.
