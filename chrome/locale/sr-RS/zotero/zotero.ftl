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
general-print = Штампај
general-remove = Уклони
general-add = Додај
general-remind-me-later = Подсети ме касније
general-dont-ask-again = Не питај поново
general-choose-file = Изабери датотеку…
general-open-settings = Отвори подешавања
general-settings = Подешавања…
general-help = Помоћ
general-tag = Ознака
general-got-it = Разумем
general-done = Готово
general-view-troubleshooting-instructions = Прикажи упутства за решавање проблема
general-go-back = Иди назад
general-accept = Прихвати
general-cancel = Откажи
cancel-button =
    .label = { general-cancel }
general-show-in-library = Прикажи у библиотеци
general-open-in-new-tab = Open in New Tab
general-open-in-new-window = Open in New Window
general-restartApp = Поново покрени { -app-name }
general-restartInTroubleshootingMode = Поново покрени у режиму за решавање проблема
general-save = Сачувај
general-clear = Очисти
clear-button =
    .label = { general-clear }
general-update = Ажурирај
general-reset-to-default = Врати на подразумевано
general-back = Назад
general-edit = Уреди
general-cut = Исеци
general-copy = Копирај
general-paste = Налепи
general-find = Пронађи
general-delete = Обриши
general-hide = Сакриј
general-insert = Уметни
general-and = и
general-et-al = и др.
general-previous = Претходно
general-next = Следеће
general-learn-more = Сазнајте више
general-more-information = Више информација
general-warning = Упозорење
general-type-to-continue = Укуцајте „{ $text }” да бисте наставили.
general-continue = Настави
general-allow = Дозволи
general-always-allow = Увек дозволи
general-deny = Одбиј
general-red = Црвена
general-orange = Наранџаста
general-yellow = Жута
general-green = Зелена
general-teal = Тиркизна
general-blue = Плава
general-purple = Пурпурна
general-magenta = Магента
general-violet = Љубичаста
general-maroon = Кестењаста
general-gray = Сива
general-black = Црна
general-loading = Учитавање…
db-checking-integrity = Провера интегритета базе података…
db-repairing = Поправка базе података…
citation-style-label = Стил цитирања:
language-label = Језик:
menu-custom-group-submenu =
    .label = Више опција…
menu-file-show-in-finder =
    .label = Прикажи у програму Фајндер
menu-file-show-file =
    .label = Прикажи датотеку
menu-file-show-files =
    .label = Прикажи датотеке
menu-print =
    .label = { general-print }
menu-density =
    .label = Густина
add-attachment = Додај прилог
new-note = Нова белешка
menu-add-by-identifier =
    .label = Додај по идентификатору…
menu-add-attachment =
    .label = { add-attachment }
menu-add-standalone-file-attachment =
    .label = Додај датотеку…
menu-add-standalone-linked-file-attachment =
    .label = Додај везу до датотеке…
menu-add-child-file-attachment =
    .label = Приложи датотеку…
menu-add-child-linked-file-attachment =
    .label = Приложи везу до датотеке…
menu-add-child-linked-url-attachment =
    .label = Приложи веб-везу…
menu-new-note =
    .label = { new-note }
menu-new-standalone-note =
    .label = Нова самостална белешка
menu-new-item-note =
    .label = Нова белешка уз ставку
menu-restoreToLibrary =
    .label = Врати у библиотеку
menu-deletePermanently =
    .label = Обриши трајно…
menu-tools-plugins =
    .label = Додаци
menu-view-columns-move-left =
    .label = Помери колону лево
menu-view-columns-move-right =
    .label = Помери колону десно
menu-view-hide-context-annotation-rows =
    .label = Сакриј напомене које не одговарају филтеру
menu-view-note-font-size =
    .label = Величина фонта белешке
menu-view-note-tab-font-size =
    .label = Величина фонта белешке у картици
menu-show-tabs-menu =
    .label = Прикажи мени картица
menu-new-library-tab =
    .label = New Library Tab
menu-new-window =
    .label = New Window
menu-edit-copy-annotation =
    .label =
        { $count ->
            [one] Копирај напомену
            [few] Копирај { $count } напомене
           *[other] Копирај { $count } напомена
        }
main-window-command =
    .label = Библиотека
main-window-key =
    .key = L
zotero-toolbar-tabs-menu =
    .tooltiptext = Прикажи све картице
filter-collections = Филтрирај збирке
zotero-collections-search =
    .placeholder = { filter-collections }
zotero-collections-search-btn =
    .tooltiptext = { filter-collections }
zotero-tabs-menu-filter =
    .placeholder = Претражи картице
zotero-tabs-menu-close-button =
    .title = Затвори картицу
zotero-toolbar-tabs-scroll-forwards =
    .title = Помери унапред
zotero-toolbar-tabs-scroll-backwards =
    .title = Помери уназад
toolbar-add-attachment =
    .tooltiptext = { add-attachment }
recently-read = Недавно читано
collections-menu-show-recently-read =
    .label = Прикажи { recently-read }
item-menu-remove-from-recently-read =
    .label = Уклони из { recently-read }…
collections-menu-clear-all-last-read =
    .label = Обриши све датуме последњег читања…
recently-read-clear-all-confirm = Сви датуми последњег читања у овој библиотеци биће обрисани.
items-list-load-error-plugin = Грешка при учитавању листе ставки. Искључивање додатка „{ $plugin }” и поновно покретање програма { -app-name } могу решити овај проблем.
items-section-collections-selected =
    { $count ->
        [one] Изабрана је { $count } збирка
        [few] Изабране су { $count } збирке
       *[other] Изабрано је { $count } збирки
    }
items-section-searches-selected =
    { $count ->
        [one] Изабрана је { $count } сачувана претрага
        [few] Изабране су { $count } сачуване претраге
       *[other] Изабрано је { $count } сачуваних претрага
    }
items-section-sources-selected =
    { $count ->
        [one] Изабран је { $count } извор
        [few] Изабрана су { $count } извора
       *[other] Изабрано је { $count } извора
    }
items-section-library-collections =
    { $count ->
        [one] { $library } (изабрана { $count } збирка)
        [few] { $library } (изабране { $count } збирке)
       *[other] { $library } (изабрано { $count } збирки)
    }
items-section-library-searches =
    { $count ->
        [one] { $library } (изабрана { $count } сачувана претрага)
        [few] { $library } (изабране { $count } сачуване претраге)
       *[other] { $library } (изабрано { $count } сачуваних претрага)
    }
items-section-library-sources =
    { $count ->
        [one] { $library } (изабран { $count } извор)
        [few] { $library } (изабрана { $count } извора)
       *[other] { $library } (изабрано { $count } извора)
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
    .label = Преименуј
edit-saved-search = Уреди сачувану претрагу
collections-menu-edit-search =
    .label = Уреди претрагу
collections-menu-duplicate-search =
    .label = Направи дупликат претраге
collections-menu-move-collection =
    .label = Премести у
collections-menu-copy-collection =
    .label = Копирај у
collections-menu-export =
    .label = Извези…
collections-menu-generate-report =
    .label = Направи извештај…
collections-menu-create-bibliography =
    .label = Направи библиографију…
collections-menu-unsubscribe =
    .label = Откажи претплату…
collections-menu-delete =
    .label =
        { $count ->
            [one] Обриши збирку…
            [few] Обриши збирке…
           *[other] Обриши збирке…
        }
collections-menu-delete-with-items =
    .label =
        { $count ->
            [one] Обриши збирку и ставке…
            [few] Обриши збирке и ставке…
           *[other] Обриши збирке и ставке…
        }
collections-menu-delete-search =
    .label =
        { $count ->
            [one] Обриши претрагу…
            [few] Обриши претраге…
           *[other] Обриши претраге…
        }
collections-menu-hide =
    .label = { general-hide }
collections-delete-title =
    { $count ->
        [one] Обриши збирку
        [few] Обриши збирке
       *[other] Обриши збирке
    }
collections-delete-message =
    { $count ->
        [one] Да ли сте сигурни да желите да обришете ову збирку?
        [few] Да ли сте сигурни да желите да обришете { $count } збирке?
       *[other] Да ли сте сигурни да желите да обришете { $count } збирки?
    }
collections-delete-keep-items =
    { $count ->
        [one] Ставке унутар ове збирке неће бити обрисане.
        [few] Ставке унутар ових збирки неће бити обрисане.
       *[other] Ставке унутар ових збирки неће бити обрисане.
    }
collections-delete-with-items-title =
    { $count ->
        [one] Обриши збирку и ставке
        [few] Обриши збирке и ставке
       *[other] Обриши збирке и ставке
    }
collections-delete-with-items-message =
    { $count ->
        [one] Да ли сте сигурни да желите да обришете ову збирку и преместите све ставке унутар ње у Смеће?
        [few] Да ли сте сигурни да желите да обришете { $count } збирке и преместите све ставке унутар њих у Смеће?
       *[other] Да ли сте сигурни да желите да обришете { $count } збирки и преместите све ставке унутар њих у Смеће?
    }
collections-delete-search-title =
    { $count ->
        [one] Обриши претрагу
        [few] Обриши претраге
       *[other] Обриши претраге
    }
collections-delete-search-message =
    { $count ->
        [one] Да ли сте сигурни да желите да обришете ову претрагу?
        [few] Да ли сте сигурни да желите да обришете { $count } претраге?
       *[other] Да ли сте сигурни да желите да обришете { $count } претрага?
    }
item-creator-moveDown =
    .label = Помери надоле
item-creator-moveToTop =
    .label = Помери на врх
item-creator-moveUp =
    .label = Помери нагоре
item-menu-viewAttachment =
    .label =
        Отвори { $numAttachments ->
            [one]
                { $attachmentType ->
                    [pdf] ПДФ документ
                    [epub] ЕПУБ књигу
                    [snapshot] снимак странице
                    [note] белешку
                   *[other] прилог
                }
            [few]
                { $attachmentType ->
                    [pdf] ПДФ документе
                    [epub] ЕПУБ књиге
                    [snapshot] снимке страница
                    [note] белешке
                   *[other] прилоге
                }
           *[other]
                { $attachmentType ->
                    [pdf] ПДФ документе
                    [epub] ЕПУБ књиге
                    [snapshot] снимке страница
                    [note] белешке
                   *[other] прилоге
                }
        } { $openIn ->
            [tab] у новој картици
            [window] у новом прозору
           *[other] { "" }
        }
item-menu-add-file =
    .label = Датотека
item-menu-add-linked-file =
    .label = Повезана датотека
item-menu-add-url =
    .label = Веб-веза
item-menu-change-parent-item =
    .label = Промени надређену ставку…
item-menu-relate-items =
    .label = Повежи ставке
item-menu-unrelate-items =
    .label = Уклони везе између ставки
view-online = Прикажи на мрежи
item-menu-option-view-online =
    .label = { view-online }
item-button-view-online =
    .tooltiptext = { view-online }
locate-view-on-service =
    .label = View on { $service }
file-renaming-file-renamed-to = Датотека преименована у { $filename }
file-access-error-fs-corrupted = { -os-name } је пријавио да су датотека или диск оштећени. Покрените проверу диска на којем се датотека налази.
itembox-button-options =
    .tooltiptext = Отвори контекстни мени
itembox-button-merge =
    .aria-label = Изабери верзију поља { $field }
create-parent-intro = Унесите ДОИ, ИСБН, ПМИД, Архив ИД или АДС библиографски код да бисте идентификовали ову датотеку:
reader-use-dark-mode-for-content =
    .label = Користи тамни режим за садржај
update-updates-found-intro-minor = Доступно је ажурирање за { -app-name }:
update-updates-found-desc = Препоручује се да примените ово ажурирање што је пре могуће.
import-window =
    .title = Увоз
import-where-from = Одакле желите да увезете?
import-online-intro-title = Увод
import-source-file =
    .label = Датотека (БибТеХ, РИС, Зотеро РДФ итд.)
import-source-folder =
    .label = Фасцикла са ПДФ и другим датотекама
import-source-online =
    .label = { $targetApp } онлајн увоз
import-options = Опције
import-importing = Увоз…
import-create-collection =
    .label = Смести увезене збирке и ставке у нову збирку
import-recreate-structure =
    .label = Поново направи структуру фасцикли као збирке
import-fileTypes-header = Врсте датотека за увоз:
import-fileTypes-pdf =
    .label = ПДФ-ови
import-fileTypes-other =
    .placeholder = Остале датотеке по обрасцу, одвојене зарезима (нпр. *.jpg,*.png)
import-file-handling = Рад са датотекама
import-file-handling-store =
    .label = Копирај датотеке у фасциклу за складиштење програма { -app-name }
import-file-handling-link =
    .label = Повежи са датотекама на првобитној локацији
import-fileHandling-description = { -app-name } не може да синхронизује повезане датотеке.
import-online-new =
    .label = Преузми само нове ставке; не ажурирај претходно увезене ставке
import-mendeley-username = Корисничко име
import-mendeley-password = Лозинка
general-error = Грешка
file-interface-import-error = Дошло је до грешке при увозу изабране датотеке. Проверите да ли је датотека исправна и покушајте поново.
file-interface-import-complete = Увоз завршен
file-interface-items-were-imported =
    { $numItems ->
        [0] Ниједна ставка није увезена
        [one] Једна ставка је увезена
        [few] { $numItems } ставке су увезене
       *[other] { $numItems } ставки је увезено
    }
file-interface-items-were-relinked =
    { $numRelinked ->
        [0] Ниједна ставка није поново повезана
        [one] Једна ставка је поново повезана
        [few] { $numRelinked } ставке су поново повезане
       *[other] { $numRelinked } ставки је поново повезано
    }
import-mendeley-cannot-decrypt = Изабрана Мендели база података није могла да се дешифрује. То се може десити ако је датотека базе података преименована. За више информација погледајте <a data-l10n-name="mendeley-import-kb">Како да увезем Мендели библиотеку у Зотеро?</a>
import-mendeley-unsupported = Изгледа да изабрана датотека није Мендели база података. За више информација погледајте <a data-l10n-name="mendeley-import-kb">Како да увезем Мендели библиотеку у Зотеро?</a>
import-mendeley-db-in-use = Изабрана Мендели база података је у употреби. Затворите Мендели десктоп и покушајте поново.
file-interface-import-error-translator = Дошло је до грешке приликом увоза изабране датотеке помоћу „{ $translator }”. Молимо вас да проверите да ли је датотека исправна и покушајте поново.
import-online-intro = У следећем кораку биће вам затражено да се пријавите на { $targetAppOnline } и одобрите { -app-name } приступ. Ово је неопходно за увоз ваше { $targetApp } библиотеке у { -app-name }.
import-online-intro2 = { -app-name } никада неће видети нити сачувати вашу { $targetApp } лозинку.
import-online-form-intro = Молимо вас да унесете своје податке за пријаву на { $targetAppOnline }. Ово је неопходно за увоз ваше { $targetApp } библиотеке у { -app-name }.
import-online-wrong-credentials = Пријављивање на { $targetApp } није успело. Поново унесите податке за пријаву и покушајте поново.
import-online-blocked-by-plugin = Увоз не може да се настави док је инсталиран { $plugin }. Молимо вас да онемогућите овај додатак и покушате поново.
import-online-relink-only =
    .label = Поново повежи цитате из програма Мендели десктоп
import-online-relink-kb = { general-more-information }
import-online-connection-error = { -app-name } не може да се повеже са { $targetApp }. Молимо вас да проверите интернет везу и покушате поново.
tab-title-multiple-collections = Више збирки
tabs-reopen-closed-window =
    .label = Reopen Closed Window
tabs-pin =
    .label = Pin Tab
tabs-unpin =
    .label = Unpin Tab
items-table-cell-notes =
    .aria-label =
        { $count ->
            [one] { $count } белешка
            [few] { $count } белешке
           *[other] { $count } белешки
        }
items-column-added-by = Додао/ла
items-column-modified-by = Изменио/ла
items-column-last-read = Последњи пут читано
report-error =
    .label = Пријави грешку…
rtfScan-wizard =
    .title = РТФ скенирање
rtfScan-introPage-description = { -app-name } може аутоматски да издвоји и преобликује цитате и убаци библиографију у РТФ датотеке. Тренутно подржава цитате у варијацијама следећих формата:
rtfScan-introPage-description2 = За почетак, изаберите улазну РТФ датотеку и излазну датотеку испод:
rtfScan-input-file = Улазна датотека:
rtfScan-output-file = Излазна датотека:
rtfScan-no-file-selected = Ниједна датотека није изабрана
rtfScan-choose-input-file =
    .label = { general-choose-file }
    .aria-label = Изабери улазну датотеку
rtfScan-choose-output-file =
    .label = { general-choose-file }
    .aria-label = Изабери излазну датотеку
rtfScan-intro-page = Увод
rtfScan-scan-page = Скенирање цитата
rtfScan-scanPage-description = { -app-name } скенира ваш документ у потрази за цитатима. Молимо вас за стрпљење.
rtfScan-citations-page = Провери цитиране ставке
rtfScan-citations-page-description = Прегледајте списак препознатих цитата испод да бисте проверили да ли је { -app-name } исправно изабрао одговарајуће ставке. Сваки цитат који није повезан са ставком или може да се односи на више ставки морате разјаснити пре следећег корака.
rtfScan-style-page = Форматирање документа
rtfScan-format-page = Форматирање цитата
rtfScan-format-page-description = { -app-name } обрађује и форматира вашу РТФ датотеку. Молимо вас за стрпљење.
rtfScan-complete-page = РТФ скенирање је завршено
rtfScan-complete-page-description = Ваш документ је сада скениран и обрађен. Молимо вас да проверите да ли је исправно форматиран.
rtfScan-action-find-match =
    .title = Изабери одговарајућу ставку
rtfScan-action-accept-match =
    .title = Прихвати ово подударање
runJS-title = Покрени Јаваскрипт
runJS-editor-label = Код:
runJS-run = Покрени
runJS-help = { general-help }
runJS-completed = успешно завршено
runJS-result =
    { $type ->
        [async] Повратна вредност:
       *[other] Резултат:
    }
runJS-run-async = Покрени као асинхрону функцију
bibliography-window =
    .title = { -app-name } - Направи цитат/библиографију
bibliography-style-label = { citation-style-label }
bibliography-locale-label = { language-label }
bibliography-displayAs-label = Прикажи цитате као:
bibliography-advancedOptions-label = Напредне опције
bibliography-outputMode-label = Режим излаза:
bibliography-outputMode-citations =
    .label =
        { $type ->
            [citation] Цитати
            [note] Белешке
           *[other] Цитати
        }
bibliography-outputMode-bibliography =
    .label = Библиографија
bibliography-outputMethod-label = Начин излаза:
bibliography-outputMethod-saveAsRTF =
    .label = Сачувај као РТФ
bibliography-outputMethod-saveAsHTML =
    .label = Сачувај као ХТМЛ
bibliography-outputMethod-copyToClipboard =
    .label = Копирај у привремену меморију
bibliography-outputMethod-print =
    .label = Штампај
bibliography-manageStyles-label = Управљај стиловима…
styleEditor-locatorType =
    .aria-label = Тип локатора
styleEditor-locatorInput = Унос локатора
styleEditor-citationStyle = { citation-style-label }
styleEditor-locale = { language-label }
styleEditor-editor =
    .aria-label = Уређивач стила
styleEditor-preview =
    .aria-label = Преглед
stylePreview-generating = Генерисање прегледа…
publications-intro-page = Моје публикације
publications-intro = Ставке које додате у Моје публикације биће приказане на вашој профилној страници на zotero.org. Ако изаберете да укључите приложене датотеке, оне ће бити јавно доступне под лиценцом коју наведете. Додајте само радове које сте сами креирали и укључите датотеке само ако имате права да их дистрибуирате и желите то да урадите.
publications-include-checkbox-files =
    .label = Укључи датотеке
publications-include-checkbox-notes =
    .label = Укључи белешке
publications-include-adjust-at-any-time = У сваком тренутку можете подесити шта ће се приказивати из збирке Моје публикације.
publications-intro-authorship =
    .label = Ја сам креирао овај рад.
publications-intro-authorship-files =
    .label = Ја сам креирао овај рад и имам права да дистрибуирам укључене датотеке.
publications-sharing-page = Изаберите како се ваш рад може делити
publications-sharing-keep-rights-field =
    .label = Задржи постојеће поље Права
publications-sharing-keep-rights-field-where-available =
    .label = Задржи постојеће поље Права где је доступно
publications-sharing-text = Можете задржати сва права на свој рад, објавити га под лиценцом Кријејтив комонс или га уступити јавном домену. У сваком случају, рад ће бити јавно доступан преко zotero.org.
publications-sharing-prompt = Да ли желите да дозволите другима да деле ваш рад?
publications-sharing-reserved =
    .label = Не, само објави мој рад на zotero.org
publications-sharing-cc =
    .label = Да, под лиценцом Кријејтив комонс
publications-sharing-cc0 =
    .label = Да, и стави мој рад у јавни домен
publications-license-page = Изаберите лиценцу Кријејтив комонс
publications-choose-license-text = Лиценца Кријејтив комонс дозвољава другима да копирају и даље деле ваш рад под условом да наведу аутора, обезбеде везу до лиценце и назначе да ли су унете измене. Додатне услове можете одредити у наставку.
publications-choose-license-adaptations-prompt = Дозволити дељење адаптација вашег рада?
publications-choose-license-yes =
    .label = Да
    .accesskey = Д
publications-choose-license-no =
    .label = Не
    .accesskey = N
publications-choose-license-sharealike =
    .label = Да, под условом да други деле под истим условима
    .accesskey = У
publications-choose-license-commercial-prompt = Дозволити комерцијалну употребу вашег рада?
publications-buttons-add-to-my-publications =
    .label = Додај у Моје публикације
publications-buttons-next-sharing =
    .label = Следеће: Дељење
publications-buttons-next-choose-license =
    .label = Изаберите лиценцу
licenses-cc-0 = Универзално уступање јавном домену CC0 1.0
licenses-cc-by = Међународна лиценца Кријејтив комонс Ауторство 4.0
licenses-cc-by-nd = Међународна лиценца Кријејтив комонс Ауторство — Без прерада 4.0
licenses-cc-by-sa = Међународна лиценца Кријејтив комонс Ауторство — Делити под истим условима 4.0
licenses-cc-by-nc = Међународна лиценца Кријејтив комонс Ауторство — Некомерцијално 4.0
licenses-cc-by-nc-nd = Међународна лиценца Кријејтив комонс Ауторство — Некомерцијално — Без прерада 4.0
licenses-cc-by-nc-sa = Међународна лиценца Кријејтив комонс Ауторство — Некомерцијално — Делити под истим условима 4.0
licenses-cc-more-info = Обавезно прочитајте <a data-l10n-name="license-considerations">напомене за даваоце лиценце</a> организације Кријејтив комонс пре него што своје дело објавите под лиценцом CC. Имајте на уму да додељену лиценцу не можете опозвати, чак и ако касније изаберете другачије услове или престанете да објављујете дело.
licenses-cc0-more-info = Обавезно прочитајте <a data-l10n-name="license-considerations">честа питања о CC0</a> организације Кријејтив комонс пре него што примените CC0 на своје дело. Имајте на уму да је уступање дела јавном домену неопозиво, чак и ако касније изаберете другачије услове или престанете да објављујете дело.
debug-output-logging-restart-in-troubleshooting-mode-checkbox = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-menuitem =
    .label = Поново покрени у режиму за решавање проблема…
    .accesskey = Р
restart-in-troubleshooting-mode-dialog-title = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-dialog-description = { -app-name } ће се поново покренути са свим онемогућеним додацима. Неке функције можда неће радити исправно док је Режим за решавање проблема омогућен.
menu-ui-density =
    .label = Густина
menu-ui-density-comfortable =
    .label = Удобно
menu-ui-density-compact =
    .label = Компактно
pane-item-details = Детаљи ставке
pane-info = Информације
pane-abstract = Сажетак
pane-attachments = Прилози
pane-notes = Белешке
pane-note-info = Информације о белешци
pane-libraries-collections = Библиотеке и збирке
pane-tags = Ознаке
pane-related = Повезано
pane-attachment-info = Информације о прилогу
pane-attachment-preview = Преглед
pane-attachment-annotations = Напомене
pane-header-attachment-associated =
    .label = Преименуј повезану датотеку
item-details-pane =
    .aria-label = { pane-item-details }
section-info =
    .label = { pane-info }
section-abstract =
    .label = { pane-abstract }
section-attachments =
    .label =
        { $count ->
            [one] { $count } прилог
            [few] { $count } прилога
           *[other] { $count } прилога
        }
section-attachment-preview =
    .label = { pane-attachment-preview }
section-attachments-annotations =
    .label =
        { $count ->
            [one] { $count } напомена
            [few] { $count } напомене
           *[other] { $count } напомена
        }
section-attachments-move-to-trash-message = Да ли сте сигурни да желите да преместите „{ $title }” у смеће?
section-notes =
    .label =
        { $count ->
            [one] { $count } белешка
            [few] { $count } белешке
           *[other] { $count } белешки
        }
section-libraries-collections =
    .label = { pane-libraries-collections }
section-tags =
    .label =
        { $count ->
            [one] { $count } ознака
            [few] { $count } ознаке
           *[other] { $count } ознака
        }
section-related =
    .label = { $count } повезано
section-attachment-info =
    .label = { pane-attachment-info }
section-button-remove =
    .tooltiptext = { general-remove }
section-button-add =
    .tooltiptext = { general-add }
section-button-expand =
    .dynamic-tooltiptext = Прошири одељак
    .label = Прошири одељак { $section }
section-button-collapse =
    .dynamic-tooltiptext = Скупи одељак
    .label = Скупи одељак { $section }
annotations-count =
    { $count ->
        [one] { $count } напомена
        [few] { $count } напомене
       *[other] { $count } напомена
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
    .label = Помери одељак нагоре
sidenav-reorder-down =
    .label = Помери одељак надоле
sidenav-reorder-reset =
    .label = Ресетуј редослед одељака
toggle-item-pane =
    .tooltiptext = Прикажи/сакриј окно ставке
toggle-context-pane =
    .tooltiptext = Прикажи/сакриј контекстно окно
pin-section =
    .label = Закачи одељак
unpin-section =
    .label = Откачи одељак
collapse-other-sections =
    .label = Скупи остале одељке
expand-all-sections =
    .label = Прошири све одељке
abstract-field =
    .placeholder = Додај сажетак…
tag-field =
    .aria-label = { general-tag }
tagselector-search =
    .placeholder = Филтрирај ознаке
context-notes-search =
    .placeholder = Претражи белешке
context-notes-return-button =
    .aria-label = { general-go-back }
context-notes-open-in-new-tab =
    .label = { general-open-in-new-tab }
context-notes-open-in-new-window =
    .label = { general-open-in-new-window }
new-collection = Нова збирка…
menu-new-collection =
    .label = { new-collection }
toolbar-new-collection =
    .tooltiptext = { new-collection }
new-collection-dialog =
    .title = Нова збирка
    .buttonlabelaccept = Направи збирку
new-collection-name = Назив:
new-collection-create-in = Направи у:
show-publications-menuitem =
    .label = Прикажи Моје публикације
attachment-info-title = Наслов
attachment-info-filename = Име датотеке
attachment-info-accessed = Приступљено
attachment-info-page-count = Page Count
attachment-info-modified = Измењено
attachment-info-index = Индексирано
attachment-info-convert-note =
    .label =
        Пребаци у { $type ->
            [standalone] самосталну белешку
            [child] белешку ставке
           *[unknown] нову белешку
        }
    .tooltiptext = Додавање белешки прилозима више није подржано, али можете уредити ову белешку тако што ћете је пребацити у засебну белешку.
section-note-info =
    .label = { pane-note-info }
note-info-title = Наслов
note-info-parent-item = Надређена ставка
note-info-parent-item-button =
    { $hasParentItem ->
        [true] { $parentItemTitle }
       *[false] Нема
    }
    .title =
        { $hasParentItem ->
            [true] Прикажи надређену ставку у библиотеци
           *[false] Прикажи ставку белешке у библиотеци
        }
note-info-date-created = Направљено
note-info-date-modified = Измењено
note-info-size = Величина
note-info-word-count = Број речи
note-info-character-count = Број знакова
item-title-empty-note = Белешка без наслова
attachment-preview-placeholder = Нема прилога за преглед
attachment-rename-from-parent =
    .tooltiptext = Преименуј датотеку да се подудара са надређеном ставком
account-log-in = Пријави се
account-not-logged-in-text = Пријавите се на свој налог за Зотеро да бисте синхронизовали податке.
account-error-login-session-expired = Ваша сесија за пријаву је истекла. Покушајте поново.
toggle-preview =
    .label =
        { $type ->
            [open] Сакриј
            [collapsed] Прикажи
           *[unknown] Укључи/искључи
        } преглед прилога
annotation-image-not-available = [Слика није доступна]
quicksearch-mode =
    .aria-label = Режим брзе претраге
quicksearch-input =
    .aria-label = Брза претрага
    .placeholder = { $placeholder }
    .aria-description = { $placeholder }
advanced-search = Напредна претрага
menuitem-advanced-search =
    .label = { advanced-search }
quicksearch-advanced-search-button =
    .tooltiptext = { advanced-search }
    .aria-label = { advanced-search }
advanced-search-close =
    .tooltiptext = Затвори напредну претрагу
advanced-search-expand =
    .tooltiptext = Прошири напредну претрагу
advanced-search-collapse =
    .tooltiptext = Скупи напредну претрагу
item-pane-header-view-as =
    .label = Прикажи као
item-pane-header-none =
    .label = Ништа
item-pane-header-title =
    .label = Наслов
item-pane-header-titleCreatorYear =
    .label = Наслов, аутор, година
item-pane-header-bibEntry =
    .label = Библиографски унос
item-pane-header-more-options =
    .label = Више опција
item-pane-message-items-selected =
    { $count ->
        [0] Ниједна ставка није изабрана
        [one] { $count } ставка изабрана
        [few] { $count } ставке изабране
       *[other] { $count } ставки изабрано
    }
item-pane-message-collections-selected =
    { $count ->
        [one] { $count } збирка изабрана
        [few] { $count } збирке изабране
       *[other] { $count } збирки изабрано
    }
item-pane-message-searches-selected =
    { $count ->
        [one] { $count } сачувана претрага изабрана
        [few] { $count } сачуване претраге изабране
       *[other] { $count } сачуваних претрага изабрано
    }
item-pane-message-objects-selected =
    { $count ->
        [one] { $count } објекат изабран
        [few] { $count } објекта изабрана
       *[other] { $count } објеката изабрано
    }
item-pane-message-unselected =
    { $count ->
        [0] Нема ставки у овом приказу
        [one] { $count } ставка у овом приказу
        [few] { $count } ставке у овом приказу
       *[other] { $count } ставки у овом приказу
    }
item-pane-message-objects-unselected =
    { $count ->
        [0] Нема објеката у овом приказу
        [one] { $count } објекат у овом приказу
        [few] { $count } објекта у овом приказу
       *[other] { $count } објеката у овом приказу
    }
item-pane-duplicates-merge-items =
    .label =
        { $count ->
            [one] Споји { $count } ставку
            [few] Споји { $count } ставке
           *[other] Споји { $count } ставки
        }
locate-library-lookup-no-resolver = Морате изабрати разрешивач у окну „{ $pane }“ у подешавањима програма { -app-name }.
architecture-win32-warning-message = Пређите на 64-битни { -app-name } за најбоље перформансе. Ово неће утицати на ваше податке.
architecture-warning-action = Преузми 64-битни { -app-name }
architecture-x64-on-arm64-message = { -app-name } ради у емулираном режиму. Верзија програма { -app-name } прилагођена вашем процесору радиће ефикасније.
architecture-x64-on-arm64-action = Преузми { -app-name } за АРМ64
first-run-guidance-authorMenu = { -app-name } вам омогућава да наведете и уреднике и преводиоце. Можете претворити аутора у уредника или преводиоца избором из овог менија.
first-run-guidance-readAloud = { -app-name } сада може да вам чита ваше документе користећи гласове који звуче природно.
advanced-search-remove-btn =
    .tooltiptext = Уклони услов
advanced-search-add-btn =
    .tooltiptext = Додај услов
advanced-search-group-btn =
    .tooltiptext = Додај групу услова
advanced-search-remove-group-btn =
    .tooltiptext = Уклони групу
advanced-search-ungroup-btn =
    .tooltiptext = Разгрупиши услове
advanced-search-result-level-menu =
    .aria-label = Тип резултата
advanced-search-result-level-prefix-root =
    .value = Пронађи
advanced-search-join-prefix-root =
    .value = који се подударају
advanced-search-result-level-any =
    .label = било које ставке
advanced-search-result-level-item =
    .label = ставке највишег нивоа
advanced-search-result-level-attachment =
    .label = прилоге
advanced-search-result-level-note =
    .label = белешке
advanced-search-result-level-annotation =
    .label = напомене
advanced-search-binding-menu =
    .aria-label = Примени услове на исту ставку
advanced-search-binding-separate =
    .label = одвојено
advanced-search-binding-same-attachment =
    .label = у истом прилогу
advanced-search-binding-same-note =
    .label = у истој белешци
advanced-search-binding-same-annotation =
    .label = у истој напомени
advanced-search-of-the-following =
    .value = од следећег
advanced-search-binding-hint-attachment =
    .value = Ове услове могу испуњавати различити прилози.
advanced-search-binding-hint-note =
    .value = Ове услове могу испуњавати различите белешке.
advanced-search-binding-hint-annotation =
    .value = Ове услове могу испуњавати различите напомене.
advanced-search-level-warning-mixed = Иста ставка не може да испуни све ове услове, па ова претрага неће дати резултате. Покушајте са опцијом „{ $matchAny }“ или поставите врсту резултата на „{ $topLevelItems }“.
advanced-search-level-warning-unreachable = Ова претрага има услов који се не може применити на изабрани тип резултата. Поставите тип резултата на „{ $topLevelItems }” или уклоните некомпатибилни услов.
advanced-search-group-warning-unreachable =
    Овај услов не може да се примени заједно са осталим условима на { $entity ->
        [attachment] прилог
        [note] белешку
       *[annotation] напомену
    }. Проверите их одвојено или уклоните неодговарајући услов.
advanced-search-group-warning-mixed = Иста ставка не може да испуни све ове услове, па ова група услова неће дати резултате. Покушајте са опцијом „{ $matchAny }“ или поставите врсту резултата на „{ $topLevelItems }“.
advanced-search-bind-same-attachment =
    .label = Примени услове на исти прилог
advanced-search-bind-same-note =
    .label = Примени услове на исту белешку
advanced-search-bind-same-annotation =
    .label = Примени услове на исту напомену
advanced-search-conditions-menu =
    .aria-label = Услов претраге
    .label = { $label }
advanced-search-operators-menu =
    .aria-label = Оператор
    .label = { $label }
advanced-search-condition-input =
    .aria-label = Вредност
    .label = { $label }
search-operator-isEmpty = је празно
search-operator-isNotEmpty = није празно
search-conditions-tooltip-fields = Поља:
search-conditions-collection = Збирка
search-conditions-savedSearch = Сачувана претрага
search-conditions-itemTypeID = Тип ставке
search-query-keyword-creator = аутор, творац, од
search-query-keyword-publication = у, публикација, часопис
search-query-keyword-item-type = тип, врста
search-query-keyword-language = језик
search-query-keyword-abstract = сажетак, апстракт
search-query-keyword-fulltext = пун текст, пуни текст, текст
search-query-keyword-date = година
search-query-keyword-date-before = пре
search-query-keyword-date-after = после, након, од
search-query-keyword-date-added = додато, додата, додат
search-query-keyword-date-modified = измењено, измењена, измењен
search-query-keyword-no-annotations = без напомена, нема напомена, без анотација, нема анотација
search-query-keyword-has-annotations = има напомене, има напомена, са напоменама, има анотације, са анотацијама
search-query-keyword-no-notes = без белешки, нема белешки
search-query-keyword-has-notes = има белешке, има белешки, са белешкама
search-query-keyword-no-tags = без ознака, нема ознака
search-query-keyword-has-tags = има ознаке, има ознака, са ознакама
search-query-keyword-no-attachments = без прилога, нема прилога
search-query-keyword-has-attachments = има прилоге, има прилога, са прилозима
search-query-keyword-and = и
search-query-keyword-or = или
search-query-keyword-no = без, нема
search-query-keyword-has = има, са
search-query-keyword-days = дан, дана, дане
search-query-keyword-weeks = недеља, недеље, недељу, недељама, седмица, седмице, седмицу
search-query-keyword-months = месец, месеца, месеци, месеце
search-query-keyword-years = година, године, годину
search-query-keyword-range = између 2020 и 2025, од 2020 до 2025, 2020 до 2025
search-query-keyword-range-excluded = не између 2020 и 2025
search-conditions-tag = Ознака
search-conditions-numTags = Број ознака
search-conditions-numNotes = Број белешки
search-conditions-numAttachments = Број прилога
search-conditions-numAnnotations = Број напомена
search-conditions-note = Белешка
search-conditions-childNote = Подређена белешка
search-conditions-creator = Аутор
search-conditions-thesisType = Тип тезе
search-conditions-reportType = Тип извештаја
search-conditions-videoRecordingFormat = Формат видео-снимка
search-conditions-audioFileType = Тип аудио датотеке
search-conditions-audioRecordingFormat = Формат аудио-снимка
search-conditions-letterType = Тип писма
search-conditions-interviewMedium = Медијум интервјуа
search-conditions-manuscriptType = Врста рукописа
search-conditions-presentationType = Врста презентације
search-conditions-mapType = Врста мапе
search-conditions-artworkMedium = Медијум уметничког дела
search-conditions-dateModified = Датум измене
search-conditions-fulltextContent = Садржај прилога
search-conditions-programmingLanguage = Програмски језик
search-conditions-fileTypeID = Врста датотеке прилога
search-conditions-attachmentStorageType = Врста складиштења прилога
search-conditions-lastRead = Прилог последњи пут прочитан
search-conditions-annotationText = Текст напомене
search-conditions-annotationComment = Коментар напомене
search-conditions-annotationType = Врста напомене
search-conditions-annotationColor = Боја напомене
search-conditions-annotationAuthor = Аутор напомене
search-conditions-anyField = Било које поље
search-conditions-titleCreatorYear = Наслов, аутор, година
search-conditions-submenu-attachment = Прилог
search-conditions-submenu-annotation = Напомена
search-conditions-short-fulltextContent = Садржај
search-conditions-short-fileTypeID = Тип датотеке
search-conditions-short-attachmentStorageType = Тип складиштења
search-conditions-short-lastRead = Последње прочитано
search-conditions-short-annotationText = Текст
search-conditions-short-annotationComment = Коментар
search-conditions-short-annotationType = Тип
search-conditions-short-annotationColor = Боја
search-conditions-short-annotationAuthor = Аутор
find-pdf-files-added =
    { $count ->
        [one] Додата је { $count } датотека
        [few] Додате су { $count } датотеке
       *[other] Додато је { $count } датотека
    }
select-items-window =
    .title = Изабери ставке
select-items-dialog =
    .buttonlabelaccept = Изабери
select-items-convertToStandalone =
    .label = Претвори у самостално
select-items-convertToStandaloneAttachment =
    .label =
        { $count ->
            [one] Претвори у самостални прилог
            [few] Претвори у самосталне прилоге
           *[other] Претвори у самосталне прилоге
        }
select-items-convertToStandaloneNote =
    .label =
        { $count ->
            [one] Претвори у самосталну белешку
            [few] Претвори у самосталне белешке
           *[other] Претвори у самосталне белешке
        }
file-type-webpage = Веб-страница
file-type-image = Слика
file-type-pdf = ПДФ
file-type-audio = Аудио
file-type-video = Видео
file-type-presentation = Презентација
file-type-document = Документ
file-type-ebook = Е-књига
attachment-storage-type-storedFile = Сачувана датотека
attachment-storage-type-linkedFile = Повезана датотека
attachment-storage-type-webLink = Веб-веза
attachment-open-from-link-title = Open File
attachment-open-from-link-confirm = “{ $filename }” will open in another application. Only open files from people you trust.
attachment-open-from-link-button = Open
attachment-open-executable = “{ $filename }” can’t be opened from { -app-name } because it’s an application or script.
post-upgrade-message = Надограђени сте на <span data-l10n-name="post-upgrade-appver">{ -app-name } { $version }</span>! Сазнајте <a data-l10n-name="new-features-link">шта је ново</a>.
post-upgrade-remind-me-later =
    .label = { general-remind-me-later }
post-upgrade-done =
    .label = { general-done }
text-action-paste-and-search =
    .label = Налепи и претражи
mac-word-plugin-install-message = Зотеро захтева приступ подацима програма Ворд да би инсталирао додатак за Ворд.
mac-word-plugin-install-folder-message = { -app-name } захтева приступ Вордовој фасцикли за покретање како би инсталирао Ворд додатак.
mac-word-plugin-install-action-button =
    .label = Инсталирај додатак за Ворд
mac-word-plugin-install-remind-later-button =
    .label = { general-remind-me-later }
mac-word-plugin-install-dont-ask-again-button =
    .label = { general-dont-ask-again }
mac-word-plugin-install-folder-dialog-title = Инсталирај додатак у Вордову фасциклу за покретање
mac-word-plugin-install-folder-dialog-button = Инсталирај
mac-word-plugin-install-wrong-folder-selected = Предложена фасцикла мора бити изабрана. Покушајте поново без бирања друге фасцикле.
mac-word-plugin-install-folder-missing =
    { $source ->
        [settings] Word hasn’t finished setting up its startup folder. Open Word once, and then try again.
       *[other] Word hasn’t finished setting up its startup folder. Open Word once, and then install the Word plugin from the Cite pane of the { -app-name } settings.
    }
integration-upgrade-template-title = Plugin Update Available
integration-upgrade-template-faster = An update to the { -app-name } plugin for Word makes updating citations much faster, especially in long documents. You’ll need to restart Word after updating.
integration-upgrade-template-outdated = The { -app-name } plugin for { $client } is outdated.
integration-upgrade-template-update-button = Update Plugin
file-renaming-banner-message = { -app-name } сада аутоматски одржава имена датотека прилога синхронизованим док мењате ставке.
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
connector-version-warning = Повезивач програма { -app-name } мора бити ажуриран да би радио са овом верзијом програма { -app-name }.
userjs-pref-warning = Нека подешавања програма { -app-name } измењена су неподржаним поступком. { -app-name } ће их вратити на претходне вредности и поново се покренути.
migrate-extra-fields-progress-headline = Ажурирање ставки…
migrate-extra-fields-progress-message = Премештање нових поља из поља „Додатни подаци”
fulltext-indexing-progress-title = Индексирање
fulltext-indexing-progress-message = Резултати претраге целог текста могу бити непотпуни док се индексирање не заврши.
long-tag-fixer-window-title =
    .title = Подели ознаке
long-tag-fixer-button-dont-split =
    .label = Не дели
menu-normalize-attachment-titles =
    .label = Нормализуј наслове прилога…
normalize-attachment-titles-title = Нормализуј наслове прилога
normalize-attachment-titles-text =
    { -app-name } аутоматски преименује датотеке на диску користећи метаподатке надређене ставке, али користи засебне, једноставније наслове као што су „ПДФ са пуним текстом”, „ПДФ препринта” или „ПДФ” за примарне прилоге како би листа ставки била прегледнија и како би се избегло дуплирање информација.
    
    У старијим верзијама програма { -app-name }, као и при коришћењу одређених додатака, наслови прилога су могли бити непотребно промењени да би се подударали са именима датотека.
    
    Да ли желите да ажурирате изабране прилоге да користе једноставније наслове? Биће промењени само примарни прилози са насловима који се подударају са именом датотеке.
banner-close-button =
    .aria-label = Одбаци обавештење
plugins-blocked-plugin =
    .message = { -app-name } је онемогућио овај додатак.
plugins-blocked-plugin-reason =
    .message = This plugin has been disabled by { -app-name }: { $reason }
data-dir-unsupported-storage = Ово се може десити ако се директоријум са подацима програма { -app-name } налази у фасцикли за складиштење у облаку (Ван драјв, Дропбокс, итд.) или на мрежном дељеном диску.
data-dir-not-writable = { -app-name } can’t write to { $path }.
data-dir-use-default-location = You may be able to fix this by using the default location in your home folder instead. If your { -app-name } data is in the current location, move it to the recommended location before selecting “{ $button }”.
data-dir-check-parent-write-access = Проверите да ли имате право уписа у { $path } и да безбедносни софтвер не спречава програм { -app-name } да уписује податке на диск.
data-dir-in-installation-dir-selected = The data directory cannot be inside the { -app-name } installation folder.
data-dir-in-installation-dir-existing = Your { -app-name } data directory is inside the { -app-name } installation folder, where it could be lost when { -app-name } is updated or uninstalled.
startup-error-incomplete-update = A { -app-name } update wasn’t installed completely. Download and reinstall { -app-name } from { $domain }.
login-manager-reset = { -app-name } није могао да прочита ваше сачуване податке за пријављивање, па су они ресетовани. Молимо вас да се поново пријавите у окну { preferences-pane-account } у подешавањима програма { -app-name }.
login-manager-open-profile-directory = Отвори директоријум профила
os-keystore-save-failed =
    { PLATFORM() ->
        [macos] { -app-name } није могао да приступи складишту Кичејн система { -os-name } да безбедно сачува ваше податке за пријављивање. Проверите да ли је Кичејн доступан и покушајте поново.
        [windows] { -app-name } није могао да користи управљач акредитивима система { -os-name } да безбедно сачува ваше податке за пријављивање. Покушајте поново или поново покрените { -app-name }.
       *[other] { -app-name } није могао да приступи складишту кључева система { -os-name } да безбедно сачува ваше податке за пријављивање. Проверите да ли је сервис за складиштење кључева, као што је Гномов свежањ кључева или К-новчаник, инсталиран и покренут, па покушајте поново.
    }
os-keystore-read-failed =
    { PLATFORM() ->
        [macos] { -app-name } није могао да приступи складишту Кичејн система { -os-name } да прочита ваше сачуване податке за пријављивање. Проверите да ли је Кичејн доступан и покушајте поново.
        [windows] { -app-name } није могао да користи управљач акредитивима система { -os-name } да прочита ваше сачуване податке за пријављивање. Покушајте поново или поново покрените { -app-name }.
       *[other] { -app-name } није могао да приступи складишту кључева система { -os-name } да прочита ваше сачуване податке за пријављивање. Проверите да ли је сервис за складиштење кључева, као што је Гномов свежањ кључева или К-новчаник, инсталиран и покренут, па покушајте поново.
    }
os-keystore-read-unrecoverable =
    { PLATFORM() ->
        [macos] { -app-name } није могао да прочита ваше сачуване податке за пријављивање из складишта Кичејн система { -os-name }.
        [windows] { -app-name } није могао да прочита ваше сачуване податке за пријављивање из управљача акредитивима система { -os-name }.
       *[other] { -app-name } није могао да прочита ваше сачуване податке за пријављивање из складишта кључева система { -os-name }.
    } Мораћете поново да подесите синхронизацију у подешавањима програма { -app-name }.
os-keystore-save-unencrypted = { -app-name } може уместо тога да сачува податке за пријаву без шифровања. Свако ко има приступ фасцикли профила програма { -app-name } тада би могао да их прочита.
os-keystore-save-unencrypted-button = Ипак сачувај
os-keystore-migrate-failed =
    { PLATFORM() ->
        [macos] { -app-name } није могао да приступи складишту Кичејн система { -os-name } да шифрује ваше сачуване податке за пријављивање. Подаци остају сачувани на диску без шифровања. Проверите да ли је Кичејн доступан и поново покрените { -app-name }.
        [windows] { -app-name } није могао да шифрује ваше сачуване податке за пријављивање. Подаци остају сачувани на диску без шифровања. Поново покрените { -app-name } и покушајте поново.
       *[other] { -app-name } није могао да приступи складишту кључева система { -os-name } да шифрује ваше сачуване податке за пријављивање. Подаци остају сачувани на диску без шифровања. Проверите да ли је сервис за складиштење кључева, као што је Гномов свежањ кључева или К-новчаник, инсталиран и покренут, па поново покрените { -app-name }.
    }
search-button =
    .label = Претражи
save-search-new-button =
    .label = Сачувај претрагу…
save-search-edit-button =
    .label = Сачувај
save-search-name-title = Сачувај претрагу
save-search-name-message = Унесите име за сачувану претрагу:
saved-search-close-confirmation-title = Уређивање сачуване претраге
saved-search-close-confirmation-body = Да ли желите да сачувате измене које сте направили у овој сачуваној претрази?
item-pane-batch-editing-prompt =
    .aria-label = Групно уређивање
item-pane-batch-editing-enable =
    .label = Уреди више ставки…
item-pane-batch-editing-multiple-values-placeholder = Више
item-pane-batch-editing-clear-values = Обриши све вредности
item-pane-batch-editing-header =
    { $count ->
        [one] Уређивање { $count } ставке
        [few] Уређивање { $count } ставке
       *[other] Уређивање { $count } ставки
    }
item-pane-batch-editing-done =
    .label = { general-done }
undo-action-edit-metadata =
    { $count ->
        [one] Уреди метаподатке
        [few] Уреди метаподатке за { $count } ставке
       *[other] Уреди метаподатке за { $count } ставки
    }
undo-action-edit-field =
    { $count ->
        [one] Уређивање поља „{ $field }”
        [few] Уређивање поља „{ $field }” за { $count } ставке
       *[other] Уређивање поља „{ $field }” за { $count } ставки
    }
undo-action-normalize-attachment-titles = Нормализуј наслов прилога
undo-action-trash =
    { $count ->
        [one] Премести ставку у смеће
        [few] Премести { $count } ставке у смеће
       *[other] Премести { $count } ставки у смеће
    }
undo-action-restore-items =
    { $count ->
        [one] Врати ставку
        [few] Врати { $count } ставке
       *[other] Врати { $count } ставки
    }
undo-action-trash-collection =
    { $count ->
        [one] Премести збирку у смеће
        [few] Премести { $count } збирке у смеће
       *[other] Премести { $count } збирки у смеће
    }
undo-action-trash-search =
    { $count ->
        [one] Премести сачувану претрагу у смеће
        [few] Премести { $count } сачуване претраге у смеће
       *[other] Премести { $count } сачуваних претрага у смеће
    }
undo-action-restore-collection =
    { $count ->
        [one] Врати збирку
        [few] Врати { $count } збирке
       *[other] Врати { $count } збирки
    }
undo-action-restore-objects =
    { $count ->
        [one] Врати објекат
        [few] Врати { $count } објекта
       *[other] Врати { $count } објеката
    }
undo-action-add-to-collection =
    { $count ->
        [one] Додај у збирку
        [few] Додај { $count } ставке у збирку
       *[other] Додај { $count } ставки у збирку
    }
undo-action-remove-from-collection =
    { $count ->
        [one] Уклони из збирке
        [few] Уклони { $count } ставке из збирке
       *[other] Уклони { $count } ставки из збирке
    }
undo-action-move-to-collection =
    { $count ->
        [one] Премести у збирку
        [few] Премести { $count } ставке у збирку
       *[other] Премести { $count } ставки у збирку
    }
undo-action-rename-collection = Преименуј збирку
undo-action-move-collection = Премести збирку
undo-action-add-tag =
    { $count ->
        [one] Додај ознаку
        [few] Додај ознаку на { $count } ставке
       *[other] Додај ознаку на { $count } ставки
    }
undo-action-change-tag = Промени ознаку
undo-action-split-tag = Раздвоји ознаку
undo-action-remove-tag =
    { $count ->
        [one] Уклони ознаку
        [few] Уклони ознаку са { $count } ставке
       *[other] Уклони ознаку са { $count } ставки
    }
undo-action-remove-tags-from-item =
    { $count ->
        [one] Уклони ознаку
        [few] Уклони { $count } ознаке
       *[other] Уклони { $count } ознака
    }
undo-action-remove-all-tags = Уклони све ознаке
undo-action-edit-note = Уреди белешку
undo-action-add-creator = Додај аутора
undo-action-remove-creator = Уклони аутора
undo-action-edit-creator = Уреди аутора
undo-action-reorder-creator = Промени редослед аутора
undo-action-change-type = Промени тип ставке
undo-action-change-parent-item =
    { $count ->
        [one] Промени надређену ставку
        [few] Промени надређену ставку за { $count } ставке
       *[other] Промени надређену ставку за { $count } ставки
    }
undo-action-convert-to-standalone =
    { $count ->
        [one] Претвори у самосталну ставку
        [few] Претвори { $count } ставке у самосталне ставке
       *[other] Претвори { $count } ставки у самосталне ставке
    }
undo-action-add-related = Додај повезану ставку
undo-action-remove-related = Уклони повезану ставку
undo-action-relate-items = Повежи ставке
undo-action-unrelate-items = Уклони везе између ставки
undo-action-merge-items =
    { $count ->
        [one] Споји ставку
        [few] Споји { $count } ставке
       *[other] Споји { $count } ставки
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
menu-edit-undo-action = Опозови { $action }
menu-edit-redo-action = Понови { $action }
local-api-authorize-title = Овлашћење за локални АПИ
local-api-authorize-text = „{ $appName }”, апликација која је покренута на вашем рачунару, жели да измени вашу { -app-name } библиотеку.
