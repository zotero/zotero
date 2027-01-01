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

general-print = Print
general-remove = Remove
general-add = Add
general-remind-me-later = Remind Me Later
general-dont-ask-again = Don’t Ask Again
general-choose-file = Choose File…
general-open-settings = Open Settings
general-settings = Settings…
general-help = Help
general-tag = Tag
general-got-it = Got It
general-done = Done
general-view-troubleshooting-instructions = View Troubleshooting Instructions
general-go-back = Go Back
general-accept = Accept
general-cancel = Cancel
cancel-button =
    .label = { general-cancel }
general-show-in-library = Show in Library
general-open-in-new-tab = Open in New Tab
general-open-in-new-window = Open in New Window
general-restartApp = Restart { -app-name }
general-restartInTroubleshootingMode = Restart in Troubleshooting Mode
general-save = Save
general-clear = Clear
clear-button =
    .label = { general-clear }
general-update = Update
general-reset-to-default = Reset to Default
general-back = Back
general-edit = Edit
general-cut = Cut
general-copy = Copy
general-paste = Paste
general-find = Find
general-delete = Delete
general-hide = Hide
general-insert = Insert
general-and = and
general-et-al = et al.
general-previous = Previous
general-next = Next
general-learn-more = Learn More
general-more-information = More Information
general-warning = Warning
general-type-to-continue = Type “{ $text }” to continue.
general-continue = Continue
general-allow = Allow
general-always-allow = Always Allow
general-deny = Deny

general-red = Red
general-orange = Orange
general-yellow = Yellow
general-green = Green
general-teal = Teal
general-blue = Blue
general-purple = Purple
general-magenta = Magenta
general-violet = Violet
general-maroon = Maroon
general-gray = Gray
general-black = Black

general-loading = Loading…

db-checking-integrity = Checking database integrity…
db-repairing = Repairing database…

citation-style-label = Citation Style:
language-label = Language:

menu-custom-group-submenu =
    .label = More Options…

menu-file-show-in-finder =
    .label = Show in Finder
menu-file-show-file =
    .label = Show File
menu-file-show-files =
    .label = Show Files
menu-print =
    .label = { general-print }

menu-density =
    .label = Density

add-attachment = Add Attachment
new-note = New Note

menu-add-by-identifier =
    .label = Add by Identifier…

menu-add-attachment =
    .label = { add-attachment }
menu-add-standalone-file-attachment =
    .label = Add File…
menu-add-standalone-linked-file-attachment =
    .label = Add Link to File…
menu-add-child-file-attachment =
    .label = Attach File…
menu-add-child-linked-file-attachment =
    .label = Attach Link to File…
menu-add-child-linked-url-attachment =
    .label = Attach Web Link…

menu-new-note =
    .label = { new-note }
menu-new-standalone-note =
    .label = New Standalone Note
menu-new-item-note =
    .label = New Item Note

menu-restoreToLibrary =
    .label = Restore to Library
menu-deletePermanently =
    .label = Delete Permanently…

menu-tools-plugins =
    .label = Plugins

menu-view-columns-move-left =
    .label = Move Column Left
menu-view-columns-move-right =
    .label = Move Column Right
menu-view-hide-context-annotation-rows =
    .label = Hide Non-Matching Annotations


menu-view-note-font-size =
    .label = Note Font Size

menu-view-note-tab-font-size =
    .label = Note Tab Font Size

menu-show-tabs-menu =
    .label = Show Tabs Menu

menu-new-library-tab =
    .label = New Library Tab

menu-new-window =
    .label = New Window

menu-edit-copy-annotation =
    .label = { $count ->
        [one] Copy Annotation
        *[other] Copy { $count } Annotations 
    }

main-window-command =
    .label = Library
main-window-key =
    .key = L

zotero-toolbar-tabs-menu =
    .tooltiptext = List all tabs
filter-collections = Filter Collections
zotero-collections-search =
    .placeholder = { filter-collections }
zotero-collections-search-btn =
    .tooltiptext = { filter-collections }
zotero-tabs-menu-filter =
    .placeholder = Search Tabs
zotero-tabs-menu-close-button =
    .title = Close Tab
zotero-toolbar-tabs-scroll-forwards =
    .title = Scroll forwards
zotero-toolbar-tabs-scroll-backwards =
    .title = Scroll backwards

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

# Item list section headers for a multiple-row collection-tree selection within one library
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
# Item list section headers for a selection spanning multiple libraries, one per library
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
    .label = { $count ->
        [one] Open in New Tab
       *[other] Open in New Tabs
    }
collections-menu-open-in-new-window =
    .label = Open in New Window
collections-menu-rename =
    .label = Rename
edit-saved-search = Edit Saved Search
collections-menu-edit-search =
    .label = Edit Search
collections-menu-duplicate-search =
    .label = Duplicate Search
collections-menu-move-collection =
    .label = Move To
collections-menu-copy-collection =
    .label = Copy To
collections-menu-export =
    .label = Export…
collections-menu-generate-report =
    .label = Generate Report…
collections-menu-create-bibliography =
    .label = Create Bibliography…
collections-menu-unsubscribe =
    .label = Unsubscribe…
collections-menu-delete =
    .label = { $count ->
        [one] Delete Collection…
       *[other] Delete Collections…
    }
collections-menu-delete-with-items =
    .label = { $count ->
        [one] Delete Collection and Items…
       *[other] Delete Collections and Items…
    }
collections-menu-delete-search =
    .label = { $count ->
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
    .label = Move Down
item-creator-moveToTop =
    .label = Move to Top
item-creator-moveUp =
    .label = Move Up

item-menu-viewAttachment =
    .label = Open { $numAttachments ->
        [one] { $attachmentType ->
            [pdf] PDF
            [epub] EPUB
            [snapshot] Snapshot
            [note] Note
            *[other] Attachment
        }
        *[other] { $attachmentType ->
            [pdf] PDFs
            [epub] EPUBs
            [snapshot] Snapshots
            [note] Notes
            *[other] Attachments
        }
    } {
        $openIn ->
            [tab] in New Tab
            [window] in New Window
            *[other] { "" }
    }

item-menu-add-file =
     .label = File
item-menu-add-linked-file =
     .label = Linked File
item-menu-add-url =
     .label = Web Link
item-menu-change-parent-item =
     .label = Change Parent Item…
item-menu-relate-items =
    .label = Relate Items
item-menu-unrelate-items =
    .label = Unrelate Items

view-online = View Online
item-menu-option-view-online =
    .label = {view-online}
item-button-view-online =
    .tooltiptext = {view-online}
locate-view-on-service =
    .label = View on { $service }

file-renaming-file-renamed-to = File renamed to { $filename }

file-access-error-fs-corrupted = { -os-name } reported that the file or disk is corrupted. Run a disk check on the drive containing the file.

itembox-button-options =
    .tooltiptext = Open context menu
itembox-button-merge =
    .aria-label = Select version of { $field } field

create-parent-intro = Enter a DOI, ISBN, PMID, arXiv ID, or ADS Bibcode to identify this file:

reader-use-dark-mode-for-content =
    .label = Use Dark Mode for Content

update-updates-found-intro-minor = An update for { -app-name } is available:
update-updates-found-desc = It is recommended that you apply this update as soon as possible.

import-window =
    .title = Import

import-where-from = Where do you want to import from?
import-online-intro-title = Introduction

import-source-file =
    .label = A file (BibTeX, RIS, Zotero RDF, etc.)

import-source-folder =
    .label = A folder of PDFs or other files

import-source-online =
    .label = { $targetApp } online import

import-options = Options
import-importing = Importing…

import-create-collection =
    .label = Place imported collections and items into new collection

import-recreate-structure =
    .label = Recreate folder structure as collections

import-fileTypes-header = File Types to Import:

import-fileTypes-pdf = 
    .label = PDFs

import-fileTypes-other = 
    .placeholder = Other files by pattern, comma-separated (e.g., *.jpg,*.png)

import-file-handling = File Handling
import-file-handling-store = 
    .label = Copy files to the { -app-name } storage folder
import-file-handling-link = 
    .label = Link to files in original location
import-fileHandling-description = Linked files cannot be synced by { -app-name }.
import-online-new =
    .label = Download new items only; don’t update previously imported items
import-mendeley-username = Username
import-mendeley-password = Password

general-error = Error
file-interface-import-error = An error occurred while trying to import the selected file. Please ensure that the file is valid and try again.
file-interface-import-complete = Import Complete
file-interface-items-were-imported = { $numItems ->
    [0] No items were imported
    [one] One item was imported
    *[other] { $numItems } items were imported
    }
file-interface-items-were-relinked = { $numRelinked ->
    [0] No items were relinked
    [one] One item was relinked
    *[other] { $numRelinked } items were relinked
    }

import-mendeley-cannot-decrypt = The selected Mendeley database could not be decrypted. This can happen if the database file has been renamed. See <a data-l10n-name="mendeley-import-kb">How do I import a Mendeley library into Zotero?</a> for more information.
import-mendeley-unsupported = The selected file does not appear to be a Mendeley database. See <a data-l10n-name="mendeley-import-kb">How do I import a Mendeley library into Zotero?</a> for more information.
import-mendeley-db-in-use = The selected Mendeley database is in use. Please quit Mendeley Desktop and try again.
                            
file-interface-import-error-translator = An error occurred importing the selected file with “{ $translator }”. Please ensure that the file is valid and try again.

import-online-intro=In the next step you will be asked to log in to { $targetAppOnline } and grant { -app-name } access. This is necessary to import your { $targetApp } library into { -app-name }.
import-online-intro2={ -app-name } will never see or store your { $targetApp } password.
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
    .aria-label = { $count ->
        [one] { $count } Note
        *[other] { $count } Notes
    }

items-column-added-by = Added By
items-column-modified-by = Modified By
items-column-last-read = Last Read
items-column-relevance = Relevance
items-column-relevance-hybrid = Relevance: Words + Meaning
items-column-relevance-lexical = Relevance: Words
items-column-relevance-semantic = Relevance: Meaning
items-sort-relevance-hybrid = Words + Meaning
items-sort-relevance-lexical = Words
items-sort-relevance-semantic = Meaning
items-column-relevance-rank = Rank { $rank }
items-column-relevance-rank-engines = Rank { $rank } · Words { $words }% · Meaning { $meaning }%

items-best-match-indexing = Indexing in progress — { $indexed } of { $total } items indexed
items-best-match-paused = Indexing is paused — { $indexed } of { $total } items indexed
items-best-match-synced = Semantic data is downloaded when you sync — { $indexed } of { $total } items received
# $page (String) - a page label, e.g. "12" or "ix"
items-search-match-page = p. { $page }
# A row under an item's search results that shows more of them when clicked
# $count (Number) - how many more results the click shows
items-search-match-more =
    { $count ->
        [one] Display { $count } more result
       *[other] Display { $count } more results
    }

report-error =
    .label = Report Error…

rtfScan-wizard =
    .title = RTF Scan

rtfScan-introPage-description = { -app-name } can automatically extract and reformat citations and insert a bibliography into RTF files. It currently supports citations in variations of the following formats:
rtfScan-introPage-description2 = To get started, select an RTF input file and an output file below:

rtfScan-input-file = Input File:
rtfScan-output-file = Output File:

rtfScan-no-file-selected = No file selected
rtfScan-choose-input-file =
    .label = { general-choose-file }
    .aria-label = Choose Input File
rtfScan-choose-output-file =
    .label = { general-choose-file }
    .aria-label = Choose Output File

rtfScan-intro-page = Introduction

rtfScan-scan-page = Scanning for Citations

rtfScan-scanPage-description = { -app-name } is scanning your document for citations. Please be patient.

rtfScan-citations-page = Verify Cited Items

rtfScan-citations-page-description = Please review the list of recognized citations below to ensure that { -app-name } has selected the corresponding items correctly. Any unmapped or ambiguous citations must be resolved before proceeding to the next step.

rtfScan-style-page = Document Formatting

rtfScan-format-page = Formatting Citations

rtfScan-format-page-description = { -app-name } is processing and formatting your RTF file. Please be patient.

rtfScan-complete-page = RTF Scan Complete

rtfScan-complete-page-description = Your document has now been scanned and processed. Please ensure that it is formatted correctly.
rtfScan-action-find-match =
    .title = Select matching item

rtfScan-action-accept-match =
    .title = Accept this match

runJS-title = Run JavaScript
runJS-editor-label = Code:
runJS-run = Run
runJS-help = { general-help }
runJS-completed = completed successfully
runJS-result = {
    $type ->
        [async] Return value:
        *[other] Result:
}
runJS-run-async = Run as async function

bibliography-window =
    .title = { -app-name } - Create Citation/Bibliography
bibliography-style-label = { citation-style-label }
bibliography-locale-label = { language-label }
bibliography-displayAs-label = Display citations as:
bibliography-advancedOptions-label = Advanced Options
bibliography-outputMode-label = Output Mode:
bibliography-outputMode-citations =
    .label = {
        $type ->
            [citation] Citations
            [note] Notes
            *[other] Citations
    }
bibliography-outputMode-bibliography =
    .label = Bibliography
bibliography-outputMethod-label = Output Method:
bibliography-outputMethod-saveAsRTF =
    .label = Save as RTF
bibliography-outputMethod-saveAsHTML =
    .label = Save as HTML
bibliography-outputMethod-copyToClipboard =
    .label = Copy to Clipboard
bibliography-outputMethod-print =
    .label = Print
bibliography-manageStyles-label = Manage Styles…

styleEditor-locatorType =
    .aria-label = Locator type
styleEditor-locatorInput = Locator input
styleEditor-citationStyle = { citation-style-label }
styleEditor-locale = { language-label }
styleEditor-editor = 
    .aria-label = Style editor
styleEditor-preview = 
    .aria-label = Preview

stylePreview-generating = Generating previews…

publications-intro-page = My Publications

publications-intro = Items you add to My Publications will be shown on your profile page on zotero.org. If you choose to include attached files, they will be made publicly available under the license you specify. Only add work you yourself have created, and only include files if you have the rights to distribute them and wish to do so.
publications-include-checkbox-files =
    .label = Include files
publications-include-checkbox-notes =
    .label = Include notes

publications-include-adjust-at-any-time = You can adjust what to show at any time from the My Publications collection.
publications-intro-authorship =
    .label = I created this work.
publications-intro-authorship-files =
    .label = I created this work and have the rights to distribute included files.

publications-sharing-page = Choose how your work may be shared

publications-sharing-keep-rights-field = 
    .label = Keep the existing Rights field
publications-sharing-keep-rights-field-where-available = 
    .label = Keep the existing Rights field where available
publications-sharing-text = You can reserve all rights to your work, license it under a Creative Commons license, or dedicate it to the public domain. In all cases, the work will be made publicly available via zotero.org.
publications-sharing-prompt = Would you like to allow your work to be shared by others?
publications-sharing-reserved =
    .label = No, only publish my work on zotero.org
publications-sharing-cc =
    .label = Yes, under a Creative Commons license
publications-sharing-cc0 =
    .label = Yes, and place my work in the public domain

publications-license-page = Choose a Creative Commons license
publications-choose-license-text = A Creative Commons license allows others to copy and redistribute your work as long as they give appropriate credit, provide a link to the license, and indicate if changes were made. Additional conditions can be specified below.
publications-choose-license-adaptations-prompt = Allow adaptations of your work to be shared?

publications-choose-license-yes =
    .label = Yes
    .accesskey = Y
publications-choose-license-no =
    .label = No
    .accesskey = N
publications-choose-license-sharealike =
    .label = Yes, as long as others share alike
    .accesskey = S

publications-choose-license-commercial-prompt = Allow commercial uses of your work?
publications-buttons-add-to-my-publications =
    .label = Add to My Publications
publications-buttons-next-sharing =
    .label = Next: Sharing
publications-buttons-next-choose-license =
    .label = Choose a License

licenses-cc-0 = CC0 1.0 Universal Public Domain Dedication
licenses-cc-by = Creative Commons Attribution 4.0 International License
licenses-cc-by-nd = Creative Commons Attribution-NoDerivatives 4.0 International License
licenses-cc-by-sa = Creative Commons Attribution-ShareAlike 4.0 International License
licenses-cc-by-nc = Creative Commons Attribution-NonCommercial 4.0 International License
licenses-cc-by-nc-nd = Creative Commons Attribution-NonCommercial-NoDerivatives 4.0 International License
licenses-cc-by-nc-sa = Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International License
licenses-cc-more-info = Be sure you have read the Creative Commons <a data-l10n-name="license-considerations">Considerations for licensors</a> before placing your work under a CC license. Note that the license you apply cannot be revoked, even if you later choose different terms or cease publishing the work.
licenses-cc0-more-info = Be sure you have read the Creative Commons <a data-l10n-name="license-considerations">CC0 FAQ</a> before applying CC0 to your work. Please note that dedicating your work to the public domain is irreversible, even if you later choose different terms or cease publishing the work.

debug-output-logging-restart-in-troubleshooting-mode-checkbox = { general-restartInTroubleshootingMode }

restart-in-troubleshooting-mode-menuitem =
    .label = Restart in Troubleshooting Mode…
    .accesskey = T
restart-in-troubleshooting-mode-dialog-title = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-dialog-description = { -app-name } will restart with all plugins disabled. Some features may not function correctly while Troubleshooting Mode is enabled.

menu-ui-density =
    .label = Density
menu-ui-density-comfortable =
    .label = Comfortable
menu-ui-density-compact =
    .label = Compact

pane-item-details = Item Details
pane-info = Info
pane-abstract = Abstract
pane-attachments = Attachments
pane-notes = Notes
pane-note-info = Note Info
pane-libraries-collections = Libraries and Collections
pane-tags = Tags
pane-related = Related
pane-attachment-info = Attachment Info
pane-attachment-preview = Preview
pane-attachment-annotations = Annotations

pane-header-attachment-associated =
    .label = Rename associated file

item-details-pane =
    .aria-label = { pane-item-details }
section-info =
    .label = { pane-info }
section-abstract =
    .label = { pane-abstract }
section-attachments =
    .label = { $count ->
                 [one] { $count } Attachment
                 *[other] { $count } Attachments
             }
section-attachment-preview =
    .label = { pane-attachment-preview }
section-attachments-annotations =
    .label = { $count ->
                 [one] { $count } Annotation
                 *[other] { $count } Annotations
             }
section-attachments-move-to-trash-message = Are you sure you want to move “{ $title }” to the trash?
section-notes =
    .label = { $count ->
                 [one] { $count } Note
                 *[other] { $count } Notes
             }
section-libraries-collections =
    .label = { pane-libraries-collections }
section-tags =
    .label = { $count ->
                 [one] { $count } Tag
                 *[other] { $count } Tags
             }
section-related =
    .label = { $count } Related
section-attachment-info =
    .label = { pane-attachment-info }
section-search-results =
    .label = { $count ->
                 [one] { $count } Search Result
                *[other] { $count } Search Results
             }
search-result-row-fulltext = Full Text
search-result-row-show-more = Show More
search-result-row-show-less = Show Less

section-button-remove =
    .tooltiptext = { general-remove }
section-button-add =
    .tooltiptext = { general-add }
section-button-expand =
    .dynamic-tooltiptext = Expand section
    .label = Expand { $section } section
section-button-collapse =
    .dynamic-tooltiptext = Collapse section
    .label = Collapse { $section } section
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
    .tooltiptext = Toggle Context Pane

pin-section =
    .label = Pin Section
unpin-section =
    .label = Unpin Section

collapse-other-sections =
    .label = Collapse Other Sections
expand-all-sections =
    .label = Expand All Sections

abstract-field =
    .placeholder = Add abstract…

tag-field =
    .aria-label = { general-tag }

tagselector-search =
    .placeholder = Filter Tags

context-notes-search =
    .placeholder = Search Notes
context-notes-return-button =
    .aria-label = { general-go-back }
context-notes-open-in-new-tab =
    .label = { general-open-in-new-tab }
context-notes-open-in-new-window =
    .label = { general-open-in-new-window }

new-collection = New Collection…
menu-new-collection =
    .label = { new-collection }
toolbar-new-collection =
    .tooltiptext = { new-collection }

new-collection-dialog =
    .title = New Collection
    .buttonlabelaccept = Create Collection
new-collection-name = Name:
new-collection-create-in = Create in:

show-publications-menuitem =
    .label = Show My Publications

attachment-info-title = Title
attachment-info-filename = Filename
attachment-info-accessed = Accessed
attachment-info-page-count = Page Count
attachment-info-modified = Modified
attachment-info-index = Indexed
attachment-info-convert-note =
    .label = Migrate to {
        $type ->
            [standalone] Standalone
            [child] Item
            *[unknown] New
    } Note
    .tooltiptext = Adding notes to attachments is no longer supported, but you can edit this note by migrating it to a separate note.

section-note-info =
    .label = { pane-note-info }

note-info-title = Title
note-info-parent-item = Parent Item
note-info-parent-item-button = {
        $hasParentItem ->
            [true] { $parentItemTitle }
            *[false] None
    }
    .title = {
        $hasParentItem ->
            [true] View parent item in library
            *[false] View note item in library
    }
note-info-date-created = Created
note-info-date-modified = Modified
note-info-size = Size
note-info-word-count = Word Count
note-info-character-count = Character Count

item-title-empty-note = Untitled Note

attachment-preview-placeholder = No attachment to preview
attachment-rename-from-parent =
    .tooltiptext = Rename File to Match Parent Item

account-log-in = Log In
account-not-logged-in-text = Log in to your Zotero account to sync your data.
account-error-login-session-expired = Your login session has expired. Please try again.


toggle-preview =
    .label = {
        $type ->
            [open] Hide
            [collapsed] Show
            *[unknown] Toggle
    } Attachment Preview

annotation-image-not-available = [Image not available]

quicksearch-mode =
    .aria-label = Quick Search mode
quicksearch-input =
    .aria-label = Quick Search
    .placeholder = { $placeholder }
    .aria-description = { $placeholder }
quickSearch-mode-best-match = Best Match

advanced-search = Advanced Search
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
    .label = View As
item-pane-header-none =
    .label = None
item-pane-header-title =
    .label = Title
item-pane-header-titleCreatorYear =
    .label = Title, Creator, Year
item-pane-header-bibEntry =
    .label = Bibliography Entry
item-pane-header-more-options =
    .label = More Options

item-pane-message-items-selected = { $count ->
                                             [0] No items selected
                                             [one] { $count } item selected
                                            *[other] { $count } items selected
                                    }
item-pane-message-collections-selected = { $count ->
                                             [one] { $count } collection selected
                                            *[other] { $count } collections selected
                                         }
item-pane-message-searches-selected = { $count ->
                                          [one] { $count } search selected
                                         *[other] { $count } searches selected
                                      }
item-pane-message-objects-selected = { $count ->
                                          [one] { $count } object selected
                                         *[other] { $count } objects selected
                                     }

item-pane-message-unselected = { $count ->
    [0] No items in this view
    [one] { $count } item in this view
   *[other] { $count } items in this view
}

item-pane-message-objects-unselected = { $count ->
    [0] No objects in this view
    [one] { $count } object in this view
   *[other] { $count } objects in this view
}

item-pane-duplicates-merge-items =
    .label = { $count ->
         [one] Merge { $count } item
        *[other] Merge { $count } items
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
    .value = Find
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
    .label = annotations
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
# Shown before the binding menu so a bound group reads "Match all of the following in the same
# annotation" (the legacy "of the following:" -- with the colon -- is kept for a plain group)
advanced-search-of-the-following =
    .value = of the following
advanced-search-binding-hint-attachment =
    .value = These conditions can match separate attachments.
advanced-search-binding-hint-note =
    .value = These conditions can match separate notes.
advanced-search-binding-hint-annotation =
    .value = These conditions can match separate annotations.
advanced-search-best-match-prefix =
    .value = Sort results by best match for:
advanced-search-best-match-input =
    .aria-label = Sort results by best match for
    .placeholder = Enter a topic or phrase
advanced-search-best-match-engine =
    .aria-label = How to rank
advanced-search-best-match-engine-hybrid =
    .label = by words and meaning
advanced-search-best-match-engine-lexical =
    .label = by words
advanced-search-best-match-engine-semantic =
    .label = by meaning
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
    .aria-label = Search condition
    .label = { $label }
advanced-search-operators-menu =
    .aria-label = Operator
    .label = { $label }
advanced-search-condition-input =
    .aria-label = Value
    .label = { $label }

search-operator-isEmpty = is empty
search-operator-isNotEmpty = is not empty

search-conditions-tooltip-fields = Fields:
search-conditions-collection = Collection
search-conditions-savedSearch = Saved Search
search-conditions-itemTypeID = Item Type

# Words that can be typed before a colon in the search box to search a
# particular field, as in "by:smith" or "year:2020". Comma-separated; keep them
# short and lowercase, and don't reuse a word that means something else here.
search-query-keyword-creator = by
search-query-keyword-publication = in, publication, journal
search-query-keyword-item-type = type
search-query-keyword-language = lang
search-query-keyword-abstract = abstract
search-query-keyword-fulltext = fulltext, text
search-query-keyword-date = year
# Typed as "before:2020", meaning items dated before 2020
search-query-keyword-date-before = before
# Typed as "after:2020" or "since:2020", meaning items dated after 2020
search-query-keyword-date-after = after, since
# Typed as "added:", meaning when the item was saved to the library
search-query-keyword-date-added = added
search-query-keyword-date-modified = modified
# Whole phrases that can be typed to find items that have none or some of
# something. Each is a comma-separated list, and the phrases are matched
# exactly as written, so include every form someone would type.
search-query-keyword-no-annotations = no annotations
search-query-keyword-has-annotations = has annotations
search-query-keyword-no-notes = no notes
search-query-keyword-has-notes = has notes
search-query-keyword-no-tags = no tags
search-query-keyword-has-tags = has tags
search-query-keyword-no-attachments = no attachments
search-query-keyword-has-attachments = has attachments
# Words that join conditions typed in the search box, as in "tag:foo or
# tag:bar", and that go before a condition to find items with or without
# something, as in "no doi". Each is a comma-separated list of single words.
search-query-keyword-and = and
search-query-keyword-or = or
search-query-keyword-no = no
search-query-keyword-has = has
# Units of time that can be typed after a number, as in "added in the last 3
# days". Each is a comma-separated list; include every form someone would type.
search-query-keyword-days = day, days
search-query-keyword-weeks = week, weeks
search-query-keyword-months = month, months
search-query-keyword-years = year, years
# Ways to type a range of dates or numbers in the search box, given as examples
# with the two ends of the range filled in. Translate each example the way the
# range is said, leaving the numbers where they belong in that phrasing.
# Comma-separated, and each phrasing has to keep its own words: a range opened
# with one word can't be finished with another one's.
search-query-keyword-range = between 2020 and 2025, from 2020 to 2025, 2020 to 2025
search-query-keyword-range-excluded = not between 2020 and 2025
search-conditions-tag = Tag
search-conditions-numTags = # of Tags
search-conditions-numNotes = # of Notes
search-conditions-numAttachments = # of Attachments
search-conditions-numAnnotations = # of Annotations
search-conditions-note = Note
search-conditions-childNote = Child Note
search-conditions-creator = Creator
search-conditions-thesisType = Thesis Type
search-conditions-reportType = Report Type
search-conditions-videoRecordingFormat = Video Recording Format
search-conditions-audioFileType = Audio File Type
search-conditions-audioRecordingFormat = Audio Recording Format
search-conditions-letterType = Letter Type
search-conditions-interviewMedium = Interview Medium
search-conditions-manuscriptType = Manuscript Type
search-conditions-presentationType = Presentation Type
search-conditions-mapType = Map Type
search-conditions-artworkMedium = Artwork Medium
search-conditions-dateModified = Date Modified
search-conditions-fulltextContent = Attachment Content
search-conditions-programmingLanguage = Programming Language
search-conditions-fileTypeID = Attachment File Type
search-conditions-attachmentStorageType = Attachment Storage Type
search-conditions-lastRead = Attachment Last Read
search-conditions-annotationText = Annotation Text
search-conditions-annotationComment = Annotation Comment
search-conditions-annotationType = Annotation Type
search-conditions-annotationColor = Annotation Color
search-conditions-annotationAuthor = Annotation Author
search-conditions-anyField = Any Field
search-conditions-titleCreatorYear = Title, Creator, Year
search-conditions-bestMatch = Best Match

# Submenu headings grouping the attachment- and annotation-level conditions
search-conditions-submenu-attachment = Attachment
search-conditions-submenu-annotation = Annotation

# Labels for conditions shown within the Attachment and Annotation submenus,
# where the submenu heading already supplies the "Attachment"/"Annotation"
# context. The full names above are still shown once a condition is selected.
search-conditions-short-fulltextContent = Content
search-conditions-short-fileTypeID = File Type
search-conditions-short-attachmentStorageType = Storage Type
search-conditions-short-lastRead = Last Read
search-conditions-short-annotationText = Text
search-conditions-short-annotationComment = Comment
search-conditions-short-annotationType = Type
search-conditions-short-annotationColor = Color
search-conditions-short-annotationAuthor = Author

find-pdf-files-added = { $count ->
    [one] { $count } file added
    *[other] { $count } files added
}

select-items-window =
    .title = Select Items
select-items-dialog =
    .buttonlabelaccept = Select
select-items-convertToStandalone =
    .label = Convert to Standalone
select-items-convertToStandaloneAttachment =
    .label = { $count ->
        [one] Convert to Standalone Attachment
        *[other] Convert to Standalone Attachments
}
select-items-convertToStandaloneNote =
    .label = { $count ->
        [one] Convert to Standalone Note
        *[other] Convert to Standalone Notes
}

file-type-webpage = Webpage
file-type-image = Image
file-type-pdf = PDF
file-type-audio = Audio
file-type-video = Video
file-type-presentation = Presentation
file-type-document = Document
file-type-ebook = Ebook

attachment-storage-type-storedFile = Stored File
attachment-storage-type-linkedFile = Linked File
attachment-storage-type-webLink = Web Link

attachment-open-from-link-title = Open File
attachment-open-from-link-confirm = “{ $filename }” will open in another application. Only open files from people you trust.
attachment-open-from-link-button = Open
attachment-open-network-file-confirm = “{ $path }” is on another computer and will open in another application. Only open files from people you trust.
attachment-open-executable = “{ $filename }” can’t be opened from { -app-name } because it’s an application or script.

post-upgrade-message = You’ve been upgraded to <span data-l10n-name="post-upgrade-appver">{ -app-name } { $version }</span>! Learn about <a data-l10n-name="new-features-link">what’s new</a>.
post-upgrade-remind-me-later =
    .label = { general-remind-me-later }
post-upgrade-done =
    .label = { general-done }

text-action-paste-and-search =
    .label = Paste and Search
    
mac-word-plugin-install-message = Zotero needs access to Word data to install the Word plugin.
mac-word-plugin-install-folder-message = { -app-name } needs access to Word’s startup folder to install the Word plugin.
mac-word-plugin-install-action-button =
    .label = Install Word plugin
mac-word-plugin-install-remind-later-button =
    .label = { general-remind-me-later }
mac-word-plugin-install-dont-ask-again-button =
    .label = { general-dont-ask-again }
mac-word-plugin-install-folder-dialog-title = Install the plugin in the Word startup folder
mac-word-plugin-install-folder-dialog-button = Install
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
normalize-attachment-titles-text = { -app-name } automatically renames files on disk using parent item metadata, but it uses separate, simpler titles such as “Full Text PDF”, “Preprint PDF”, or “PDF” for primary attachments to keep the items list cleaner and avoid duplicating information.
    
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
    .label = Search
save-search-new-button =
    .label = Save Search…
save-search-edit-button =
    .label = Save

save-search-name-title = Save Search
save-search-name-message = Enter a name for the saved search:

saved-search-close-confirmation-title = Editing Saved Search
saved-search-close-confirmation-body = Do you want to save changes you made to this saved search?

item-pane-batch-editing-prompt =
    .aria-label = Batch editing

item-pane-batch-editing-enable =
    .label = Edit Multiple Items…

item-pane-batch-editing-multiple-values-placeholder = Multiple

item-pane-batch-editing-clear-values = Clear all values

item-pane-batch-editing-header = { $count ->
    [one] Editing { $count } item
   *[other] Editing { $count } items
}

item-pane-batch-editing-done =
    .label = { general-done }

undo-action-edit-metadata = { $count ->
    [one] Edit Metadata
   *[other] Edit Metadata for { $count } Items
}
undo-action-edit-field = { $count ->
    [one] Edit of “{ $field }”
   *[other] Edit of “{ $field }” for { $count } Items
}
undo-action-normalize-attachment-titles = Normalize Attachment Title
undo-action-trash = { $count ->
    [one] Trash Item
   *[other] Trash { $count } Items
}
undo-action-restore-items = { $count ->
    [one] Restore Item
   *[other] Restore { $count } Items
}
undo-action-trash-collection = { $count ->
    [one] Trash Collection
   *[other] Trash { $count } Collections
}
undo-action-trash-search = { $count ->
    [one] Trash Saved Search
   *[other] Trash { $count } Saved Searches
}
undo-action-restore-collection = { $count ->
    [one] Restore Collection
   *[other] Restore { $count } Collections
}
undo-action-restore-objects = { $count ->
    [one] Restore Object
   *[other] Restore { $count } Objects
}
undo-action-add-to-collection = { $count ->
    [one] Add to Collection
   *[other] Add { $count } Items to Collection
}
undo-action-remove-from-collection = { $count ->
    [one] Remove from Collection
   *[other] Remove { $count } Items from Collection
}
undo-action-move-to-collection = { $count ->
    [one] Move to Collection
   *[other] Move { $count } Items to Collection
}
undo-action-rename-collection = Rename Collection
undo-action-move-collection = Move Collection
undo-action-add-tag = { $count ->
    [one] Add Tag
   *[other] Add Tag to { $count } Items
}
undo-action-change-tag = Change Tag
undo-action-split-tag = Split Tag
undo-action-remove-tag = { $count ->
    [one] Remove Tag
   *[other] Remove Tag from { $count } Items
}
undo-action-remove-tags-from-item = { $count ->
    [one] Remove Tag
   *[other] Remove { $count } Tags
}
undo-action-remove-all-tags = Remove All Tags
undo-action-edit-note = Edit Note
undo-action-add-creator = Add Creator
undo-action-remove-creator = Remove Creator
undo-action-edit-creator = Edit Creator
undo-action-reorder-creator = Reorder Creator
undo-action-change-type = Change Item Type
undo-action-change-parent-item = { $count ->
    [one] Change Parent Item
   *[other] Change Parent for { $count } Items
}
undo-action-convert-to-standalone = { $count ->
    [one] Convert to Standalone
   *[other] Convert { $count } Items to Standalone
}
undo-action-add-related = Add Related
undo-action-remove-related = Remove Related
undo-action-relate-items = Relate Items
undo-action-unrelate-items = Unrelate Items
undo-action-merge-items = { $count ->
    [one] Merge Item
   *[other] Merge { $count } Items
}
undo-action-add-annotation = { $count ->
    [1] Add Annotation
    [one] Add { $count } Annotation
   *[other] Add { $count } Annotations
}
undo-action-edit-annotation = { $count ->
    [1] Edit Annotation
    [one] Edit { $count } Annotation
   *[other] Edit { $count } Annotations
}
undo-action-delete-annotation = { $count ->
    [1] Delete Annotation
    [one] Delete { $count } Annotation
   *[other] Delete { $count } Annotations
}
undo-action-convert-annotation = { $count ->
    [1] Convert Annotation
    [one] Convert { $count } Annotation
   *[other] Convert { $count } Annotations
}
undo-action-merge-annotations = { $count ->
    [one] Merge { $count } Annotation
   *[other] Merge { $count } Annotations
}
menu-edit-undo-action = Undo { $action }
menu-edit-redo-action = Redo { $action }

local-api-authorize-title = Local API Authorization
local-api-authorize-text = “{ $appName }”, an application running on your computer, wants to modify your { -app-name } library.
