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
general-print = Распечатать
general-remove = Удалить
general-add = Добавить
general-remind-me-later = Напомнить позже
general-dont-ask-again = Не спрашивать больше
general-choose-file = Выберите файл…
general-open-settings = Открыть настройки
general-settings = Настройки…
general-help = Справка
general-tag = Тег
general-got-it = Получено
general-done = Завершено
general-view-troubleshooting-instructions = Показать инструкции по отладке
general-go-back = Вернуться
general-accept = Принять
general-cancel = Отменить
cancel-button =
    .label = { general-cancel }
general-show-in-library = Показать в библиотеке
general-open-in-new-tab = Open in New Tab
general-open-in-new-window = Open in New Window
general-restartApp = Перезапустить { -app-name }
general-restartInTroubleshootingMode = Перезапустить в режиме отладки
general-save = Сохранить:
general-clear = Очистить
clear-button =
    .label = { general-clear }
general-update = Обновить
general-reset-to-default = Сбросить настройки к умолчаниям
general-back = Назад
general-edit = Редактировать
general-cut = Вырезать
general-copy = Копировать
general-paste = Вставить
general-find = Найти
general-delete = Удалить
general-hide = Скрыть
general-insert = Вставить
general-and = и
general-et-al = и др.
general-previous = Предыдущий
general-next = Следующий
general-learn-more = Узнать больше
general-more-information = Дополнительные сведения
general-warning = Внимание
general-type-to-continue = Введите “{ $text }”, чтобы продолжить.
general-continue = Продолжить
general-allow = Разрешить
general-always-allow = Всегда разрешать
general-deny = Запретить
general-red = Красный
general-orange = Оранжевый
general-yellow = Жёлтый
general-green = Зелёный
general-teal = Бирюзовый
general-blue = Синий
general-purple = Пурпурный
general-magenta = Фуксин
general-violet = Фиолетовый
general-maroon = Тёмно-бордовый
general-gray = Серый
general-black = Чёрный
general-loading = Загрузка...
db-checking-integrity = Проверка целостности базы данных…
db-repairing = Восстановление базы данных…
citation-style-label = Стиль цитирования:
language-label = Язык:
menu-custom-group-submenu =
    .label = Дополнительные параметры…
menu-file-show-in-finder =
    .label = Показать в файловом менеджере
menu-file-show-file =
    .label = Показать файл
menu-file-show-files =
    .label = Показать файлы
menu-print =
    .label = { general-print }
menu-density =
    .label = Плотность интерфейса
add-attachment = Добавить вложение
new-note = Новая заметка
menu-add-by-identifier =
    .label = Добавить по идентификатору…
menu-add-attachment =
    .label = { add-attachment }
menu-add-standalone-file-attachment =
    .label = Добавить файл…
menu-add-standalone-linked-file-attachment =
    .label = Добавить ссылку на файл…
menu-add-child-file-attachment =
    .label = Присоединить файл…
menu-add-child-linked-file-attachment =
    .label = Добавить ссылку на файл…
menu-add-child-linked-url-attachment =
    .label = Добавить web-ссылку…
menu-new-note =
    .label = { new-note }
menu-new-standalone-note =
    .label = Новая отдельная заметка
menu-new-item-note =
    .label = Новая заметка к записи
menu-restoreToLibrary =
    .label = Восстановить в библиотеке
menu-deletePermanently =
    .label = Удалить навсегда…
menu-tools-plugins =
    .label = Плагины
menu-view-columns-move-left =
    .label = Переместить колонку влево
menu-view-columns-move-right =
    .label = Переместить колонку вправо
menu-view-hide-context-annotation-rows =
    .label = Скрыть неподходящие аннотации
menu-view-note-font-size =
    .label = Размер шрифта заметок
menu-view-note-tab-font-size =
    .label = Размер шрифта вкладки Заметка
menu-show-tabs-menu =
    .label = Показать меню вкладок
menu-new-library-tab =
    .label = New Library Tab
menu-new-window =
    .label = New Window
menu-edit-copy-annotation =
    .label =
        { $count ->
            [one] Скопировать аннотацию
            [few] Скопировать { $count } аннотации
            [many] Скопировать { $count } аннотаций
           *[other] Скопировать { $count } аннотации
        }
main-window-command =
    .label = Библиотека
main-window-key =
    .key = L
zotero-toolbar-tabs-menu =
    .tooltiptext = Список всех вкладок
filter-collections = Фильтровать коллекции
zotero-collections-search =
    .placeholder = { filter-collections }
zotero-collections-search-btn =
    .tooltiptext = { filter-collections }
zotero-tabs-menu-filter =
    .placeholder = Найти вкладки
zotero-tabs-menu-close-button =
    .title = Закрыть вкладку
zotero-toolbar-tabs-scroll-forwards =
    .title = Прокрутить вперёд
zotero-toolbar-tabs-scroll-backwards =
    .title = Прокрутить назад
toolbar-add-attachment =
    .tooltiptext = { add-attachment }
recently-read = Недавно прочитано
collections-menu-show-recently-read =
    .label = Показать { recently-read }
item-menu-remove-from-recently-read =
    .label = Удалить из { recently-read }…
collections-menu-clear-all-last-read =
    .label = Очистить все даты последнего чтения…
recently-read-clear-all-confirm = Все даты последнего чтения в этой библиотеке будут удалены.
items-list-load-error-plugin = Error loading items list. Disabling the “{ $plugin }” plugin and restarting { -app-name } may fix this.
items-section-collections-selected =
    { $count ->
        [one] { $count } коллекция выбрана
        [few] { $count } коллекции выбрано
        [many] { $count } коллекций выбрано
       *[other] { $count } коллекций выбрано
    }
items-section-searches-selected =
    { $count ->
        [one] { $count } сохранённый поисковый запрос выбран
        [few] { $count } сохранённых поисковых запроса выбраны
        [many] { $count } сохранённых поисковых запросов выбраны
       *[other] { $count } сохранённых поисковых запросов выбраны
    }
items-section-sources-selected =
    { $count ->
        [one] { $count } выбранный источник
        [few] { $count } выбранных источника
        [many] { $count } выбранных источников
       *[other] { $count } выбранных источников
    }
items-section-library-collections =
    { $count ->
        [one] { $library } ({ $count } коллекция выбрана)
        [few] { $library } ({ $count } коллекции выбраны)
        [many] { $library } ({ $count } коллекций выбраны)
       *[other] { $library } ({ $count } коллекций выбраны)
    }
items-section-library-searches =
    { $count ->
        [one] { $library } ({ $count } сохранённый поисковый запрос выбран)
        [few] { $library } ({ $count } сохранённых поисковых запроса выбраны)
        [many] { $library } ({ $count } сохранённых поисковых запросов выбраны)
       *[other] { $library } ({ $count } сохранённых поисковых запросов выбраны)
    }
items-section-library-sources =
    { $count ->
        [one] { $library } ({ $count } источник выбран)
        [few] { $library } ({ $count } источника выбраны)
        [many] { $library } ({ $count } источников выбраны)
       *[other] { $library } ({ $count } источников выбраны)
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
    .label = Переименовать
edit-saved-search = Редактировать сохранённый поисковый запрос
collections-menu-edit-search =
    .label = Редактировать поисковый запрос
collections-menu-duplicate-search =
    .label = Дублировать поисковый запрос
collections-menu-move-collection =
    .label = Переместить в
collections-menu-copy-collection =
    .label = Копировать в
collections-menu-export =
    .label = Экспорт…
collections-menu-generate-report =
    .label = Создать отчёт…
collections-menu-create-bibliography =
    .label = Создать библиографию…
collections-menu-unsubscribe =
    .label = Отписаться…
collections-menu-delete =
    .label =
        { $count ->
            [one] Удалить коллекцию…
            [few] Удалить коллекции…
            [many] Удалить коллекции…
           *[other] Удалить коллекции…
        }
collections-menu-delete-with-items =
    .label =
        { $count ->
            [one] Удалить коллекцию и элементы…
            [few] Удалить коллекции и элементы…
            [many] Удалить коллекции и элементы…
           *[other] Удалить коллекции и элементы…
        }
collections-menu-delete-search =
    .label =
        { $count ->
            [one] Удалить поисковый запрос…
            [few] Удалить поисковые запросы…
            [many] Удалить поисковые запросы…
           *[other] Удалить поисковые запросы…
        }
collections-menu-hide =
    .label = { general-hide }
collections-delete-title =
    { $count ->
        [one] Удалить коллекцию
        [few] Удалить коллекции
        [many] Удалить коллекции
       *[other] Удалить коллекции
    }
collections-delete-message =
    { $count ->
        [one] Вы уверены, что хотите удалить эту коллекцию?
        [few] Вы уверены, что хотите удалить { $count } коллекции?
        [many] Вы уверены, что хотите удалить { $count } коллекций?
       *[other] Вы уверены, что хотите удалить { $count } коллекций?
    }
collections-delete-keep-items =
    { $count ->
        [one] Элементы в этой коллекции не будут удалены.
        [few] Элементы в этих коллекциях не будут удалены.
        [many] Элементы в этих коллекциях не будут удалены.
       *[other] Элементы в этих коллекциях не будут удалены.
    }
collections-delete-with-items-title =
    { $count ->
        [one] Удалить коллекцию и элементы
        [few] Удалить коллекции и элементы
        [many] Удалить коллекции и элементы
       *[other] Удалить коллекции и элементы
    }
collections-delete-with-items-message =
    { $count ->
        [one] Вы уверены, что хотите удалить эту коллекцию и переместить все элементы из неё в корзину?
        [few] Вы уверены, что хотите удалить коллекции { $count } и переместить все элементы из них в корзину?
        [many] Вы уверены, что хотите удалить коллекции { $count } и переместить все элементы из них в корзину?
       *[other] Вы уверены, что хотите удалить коллекции { $count } и переместить все элементы из них в корзину?
    }
collections-delete-search-title =
    { $count ->
        [one] Удалить поисковый запрос
        [few] Удалить поисковые запросы
        [many] Удалить поисковые запросы
       *[other] Удалить поисковые запросы
    }
collections-delete-search-message =
    { $count ->
        [one] Вы уверены, что хотите удалить этот поисковый запрос?
        [few] Вы уверены, что хотите удалить { $count } поисковых запросов?
        [many] Вы уверены, что хотите удалить { $count } поисковых запросов?
       *[other] Вы уверены, что хотите удалить { $count } поисковых запросов?
    }
item-creator-moveDown =
    .label = Переместить вниз
item-creator-moveToTop =
    .label = Переместить в начало
item-creator-moveUp =
    .label = Переместить вверх
item-menu-viewAttachment =
    .label =
        Открыть { $numAttachments ->
            [one]
                { $attachmentType ->
                    [pdf] PDF
                    [epub] EPUB
                    [snapshot] Снапшот
                    [note] Заметка
                   *[other] Вложение
                }
           *[other]
                { $attachmentType ->
                    [pdf] PDF
                    [epub] EPUB
                    [snapshot] Снапшот
                    [note] Заметка
                   *[other] Вложения
                }
        } { $openIn ->
            [tab] в новой вкладке
            [window] в новом окне
           *[other] { "" }
        }
item-menu-add-file =
    .label = Файл
item-menu-add-linked-file =
    .label = Связанные файлы
item-menu-add-url =
    .label = Web-ссылка
item-menu-change-parent-item =
    .label = Изменить родительскую запись…
item-menu-relate-items =
    .label = Связать элементы
item-menu-unrelate-items =
    .label = Unrelate Items
view-online = Просмотреть онлайн
item-menu-option-view-online =
    .label = { view-online }
item-button-view-online =
    .tooltiptext = { view-online }
locate-view-on-service =
    .label = View on { $service }
file-renaming-file-renamed-to = Файл переименован в { $filename }
file-access-error-fs-corrupted = { -os-name } reported that the file or disk is corrupted. Run a disk check on the drive containing the file.
itembox-button-options =
    .tooltiptext = Открыть контекстное меню
itembox-button-merge =
    .aria-label = Выберите версию поля { $field }
create-parent-intro = Введите DOI, ISBN, PMID, arXiv ID, или ADS Bibcode для идентификации этого файла:
reader-use-dark-mode-for-content =
    .label = Использовать Тёмную тему для содержимого
update-updates-found-intro-minor = Обновление для { -app-name } доступно:
update-updates-found-desc = Рекомендуется применить обновление как можно скорее.
import-window =
    .title = Импорт
import-where-from = Откуда вы хотите импортировать?
import-online-intro-title = Введение
import-source-file =
    .label = Файл (BibTeX, RIS, Zotero RDF, etc.)
import-source-folder =
    .label = Каталог файлов PDF и прочих
import-source-online =
    .label = { $targetApp } онлайн импорт
import-options = Настройки
import-importing = Идёт импортирование…
import-create-collection =
    .label = Поместить импортированные коллекции и записи в новую коллекцию
import-recreate-structure =
    .label = Воссоздать структуру папок коллекциями
import-fileTypes-header = Типы файлов для импорта:
import-fileTypes-pdf =
    .label = PDF-файлы
import-fileTypes-other =
    .placeholder = Остальные файлы по шаблону, через запятую (напр. *.jpg,*.png)
import-file-handling = Обработка файлов
import-file-handling-store =
    .label = Скопировать файлы в папку { -app-name }
import-file-handling-link =
    .label = Ссылка на файлы в исходном расположении
import-fileHandling-description = Связанные файлы не могут быть синхронизированы с помощью { -app-name }.
import-online-new =
    .label = Загрузить только новые записи; не обновлять ранее импортированные записи
import-mendeley-username = Имя пользователя
import-mendeley-password = Пароль
general-error = Ошибка
file-interface-import-error = Произошла ошибка при импорте выбранного файла. Убедитесь что файл валиден и попробуйте ещё раз.
file-interface-import-complete = Импорт завершён
file-interface-items-were-imported =
    { $numItems ->
        [0] Файлы не были импортированы
        [one] Импортирован один файл
       *[other] { $numItems } файлов было импортировано
    }
file-interface-items-were-relinked =
    { $numRelinked ->
        [0] Ни один элемент не был повторно связан
        [one] Один элемент был повторно связан
       *[other] { $numRelinked } элементов были повторно связаны
    }
import-mendeley-cannot-decrypt = The selected Mendeley database could not be decrypted. This can happen if the database file has been renamed. See <a data-l10n-name="mendeley-import-kb">How do I import a Mendeley library into Zotero?</a> for more information.
import-mendeley-unsupported = The selected file does not appear to be a Mendeley database. See <a data-l10n-name="mendeley-import-kb">How do I import a Mendeley library into Zotero?</a> for more information.
import-mendeley-db-in-use = The selected Mendeley database is in use. Please quit Mendeley Desktop and try again.
file-interface-import-error-translator = Произошла ошибка при импорте выбранного файла с помощью “{ $translator }”. Убедитесь, что файл валиден, и повторите попытку.
import-online-intro = На следующем шаге вам будет предложено войти в { $targetAppOnline } и предоставить доступ { -app-name }. Это необходимо для импорта вашей библиотеки { $targetApp } в { -app-name }.
import-online-intro2 = { -app-name } никогда не увидит и не сохранит ваш { $targetApp } пароль.
import-online-form-intro = Пожалуйста, введите свои учётные данные для входа в { $targetAppOnline }. Это необходимо для импорта вашей библиотеки { $targetApp } в { -app-name }.
import-online-wrong-credentials = Не удалось войти в { $targetApp }. Пожалуйста, введите учётные данные ещё раз и повторите попытку.
import-online-blocked-by-plugin = Импорт не может быть продолжен, если установлен { $plugin }. Пожалуйста, отключите этот плагин и повторите попытку.
import-online-relink-only =
    .label = Заменить ссылки на цитирования из Mendeley Desktop
import-online-relink-kb = { general-more-information }
import-online-connection-error = { -app-name } не смог подсоединиться к { $targetApp }. Пожалуйста, проверьте своё подключение к интернету и попробуйте снова.
tab-title-multiple-collections = Множественный
tabs-reopen-closed-window =
    .label = Reopen Closed Window
tabs-pin =
    .label = Pin Tab
tabs-unpin =
    .label = Unpin Tab
items-table-cell-notes =
    .aria-label =
        { $count ->
            [one] { $count } заметка
            [few] { $count } заметки
            [many] { $count } заметок
           *[other] { $count } заметок
        }
items-column-added-by = Добавлено
items-column-modified-by = Изменено
items-column-last-read = Последнее прочитанное
report-error =
    .label = Сообщить об ошибке…
rtfScan-wizard =
    .title = Поиск ссылок в RTF-документе
rtfScan-introPage-description = { -app-name } может автоизвлекать и переформатировать цитаты, а также вставлять библиографию в файлы RTF. Сейчас поддерживаются цитаты в следующих форматах:
rtfScan-introPage-description2 = Чтобы начать, выберите ниже входной файл RTF и выходной файл:
rtfScan-input-file = Входной файл:
rtfScan-output-file = Выходной файл:
rtfScan-no-file-selected = Файл не выбран
rtfScan-choose-input-file =
    .label = { general-choose-file }
    .aria-label = Выберите входной файл
rtfScan-choose-output-file =
    .label = { general-choose-file }
    .aria-label = Выберите выходной файл
rtfScan-intro-page = Введение
rtfScan-scan-page = Сканирование на наличие цитат
rtfScan-scanPage-description = { -app-name } сканирует цитирования в документе. Пожалуйста подождите.
rtfScan-citations-page = Проверить цитированные записи
rtfScan-citations-page-description = Просмотрите список распознанных цитат ниже, чтобы убедиться, что { -app-name } правильно выбрал соответствующие элементы. Любые несопоставленные или двусмысленные цитаты должны быть устранены до перехода к следующему шагу.
rtfScan-style-page = Форматирование документа
rtfScan-format-page = Форматирование цитат
rtfScan-format-page-description = { -app-name } обрабатывает и форматирует ваш RTF-файл. Пожалуйста, будьте терпеливы.
rtfScan-complete-page = Сканирование RTF завершено
rtfScan-complete-page-description = Ваш документ был сканирован и обработан. Пожалуйста, проверьте корректность форматирования.
rtfScan-action-find-match =
    .title = Выберите подходящий элемент
rtfScan-action-accept-match =
    .title = Принять это совпадение
runJS-title = Запустить JavaScript
runJS-editor-label = Code:
runJS-run = Запустить
runJS-help = { general-help }
runJS-completed = завершено успешно
runJS-result =
    { $type ->
        [async] Return value:
       *[other] Result:
    }
runJS-run-async = Запустить как async функцию
bibliography-window =
    .title = { -app-name } - Создать Цитату/Библиографию
bibliography-style-label = { citation-style-label }
bibliography-locale-label = { language-label }
bibliography-displayAs-label = Отображать цитаты как:
bibliography-advancedOptions-label = Расширенные настройки
bibliography-outputMode-label = Режим вывода:
bibliography-outputMode-citations =
    .label =
        { $type ->
            [citation] Цитирования
            [note] Заметки
           *[other] Цитирования
        }
bibliography-outputMode-bibliography =
    .label = Библиография
bibliography-outputMethod-label = Метод вывода:
bibliography-outputMethod-saveAsRTF =
    .label = Сохранить как RTF
bibliography-outputMethod-saveAsHTML =
    .label = Сохранить как HTML
bibliography-outputMethod-copyToClipboard =
    .label = Скопировать в буфер обмена
bibliography-outputMethod-print =
    .label = Распечатать
bibliography-manageStyles-label = Управление стилями…
styleEditor-locatorType =
    .aria-label = Тип локатора
styleEditor-locatorInput = Вход локатора
styleEditor-citationStyle = { citation-style-label }
styleEditor-locale = { language-label }
styleEditor-editor =
    .aria-label = Редактор стилей
styleEditor-preview =
    .aria-label = Предпросмотр
stylePreview-generating = Generating previews…
publications-intro-page = Мои публикации
publications-intro = Записи, добавленные в раздел Мои публикации, будут показаны на странице вашего профиля в zotero.org. Если вы присоединили файлы, они будут доступны публично под указанной вами лицензией. Добавляйте только ваши собственные работы и размещайте только те файлы, для которых у вас есть разрешение на распространение.
publications-include-checkbox-files =
    .label = Включая файлы
publications-include-checkbox-notes =
    .label = Включая заметки
publications-include-adjust-at-any-time = Вы можете настроить отображение в любой момент из коллекции Мои публикации.
publications-intro-authorship =
    .label = Я автор этой работы.
publications-intro-authorship-files =
    .label = Я автор этой работы и владею правами на распространение вложений.
publications-sharing-page = Выберите, как ваша работа будет распространяться
publications-sharing-keep-rights-field =
    .label = Сохранить существующее поле «Права»
publications-sharing-keep-rights-field-where-available =
    .label = Сохранить существующее поле «Права», если оно доступно.
publications-sharing-text = Вы можете защитить все права на свою работу, лицензировав её по лицензии «Creative Commons» или передать её в общественное достояние. В любом случае, работа будет опубликована на сайте zotero.org.
publications-sharing-prompt = Вы хотите разрешить распространение работы третьими лицами?
publications-sharing-reserved =
    .label = Нет, опубликовать только на zotero.org
publications-sharing-cc =
    .label = Да, под лицензией «Creative Commons»
publications-sharing-cc0 =
    .label = Да, и разрешить свободное обращение
publications-license-page = Выбрать лицензию «Creative Commons»
publications-choose-license-text = Лицензия «Creative Commons» разрешает третьей стороне копирование и распространение производных работ при указании ссылки на первоисточник, ссылки на лицензию и внесённых изменений. Дополнительные условия могут быть указаны ниже.
publications-choose-license-adaptations-prompt = Разрешить распространение производных работ?
publications-choose-license-yes =
    .label = Да
    .accesskey = Y
publications-choose-license-no =
    .label = Нет
    .accesskey = N
publications-choose-license-sharealike =
    .label = Да, если третья сторона не ограничивает распространение
    .accesskey = S
publications-choose-license-commercial-prompt = Разрешить коммерческое использование вашей работы?
publications-buttons-add-to-my-publications =
    .label = Добавить в Мои публикации
publications-buttons-next-sharing =
    .label = Далее: Распространение
publications-buttons-next-choose-license =
    .label = Выбрать лицензию
licenses-cc-0 = CC0 1.0 Universal Public Domain Dedication
licenses-cc-by = международная лицензия Creative Commons Attribution 4.0
licenses-cc-by-nd = международная лицензия Creative Commons Attribution-NoDerivatives 4.0
licenses-cc-by-sa = международная лицензия Creative Commons Attribution-ShareAlike 4.0
licenses-cc-by-nc = международная лицензия Creative Commons Attribution-NonCommercial 4.0
licenses-cc-by-nc-nd = международная лицензия Creative Commons Attribution-NonCommercial-NoDerivatives 4.0
licenses-cc-by-nc-sa = международная лицензия Creative Commons Attribution-NonCommercial-ShareAlike 4.0
licenses-cc-more-info = До размещения своей работы под лицензией Creative Commons, обязательно ознакомьтесь с рекомендациями <a data-l10n-name="license-considerations">Creative Commons для лицензиаров</a>. Применяемую вами лицензию нельзя будет отозвать, даже если вы позже выберете другие условия или прекратите публикацию произведения.
licenses-cc0-more-info = Прежде чем применять Creative Commons в своей работе, обязательно прочтите <a data-l10n-name="license-considerations">FAQ по Creative Commons</a> CC0. Обратите внимание, что передача вашей работы в общественное достояние является необратимой, даже если позже вы выберете другие условия или прекратите публикацию работы.
debug-output-logging-restart-in-troubleshooting-mode-checkbox = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-menuitem =
    .label = Перезапустить в режиме отладки…
    .accesskey = T
restart-in-troubleshooting-mode-dialog-title = { general-restartInTroubleshootingMode }
restart-in-troubleshooting-mode-dialog-description = { -app-name } перезагрузится со всеми отключенными плагинами. Некоторые функции могут работать некорректно, если включен Режим устранения неполадок.
menu-ui-density =
    .label = Плотность интерфейса
menu-ui-density-comfortable =
    .label = Комфортная
menu-ui-density-compact =
    .label = Компактная
pane-item-details = Детали элемента
pane-info = Информация
pane-abstract = Аннотация
pane-attachments = Вложения
pane-notes = Заметки
pane-note-info = Информация Заметки
pane-libraries-collections = Библиотеки и коллекции
pane-tags = Теги
pane-related = Связанные
pane-attachment-info = Информация Вложения
pane-attachment-preview = Предпросмотр
pane-attachment-annotations = Аннотации
pane-header-attachment-associated =
    .label = Переименовать связанный файл
item-details-pane =
    .aria-label = { pane-item-details }
section-info =
    .label = { pane-info }
section-abstract =
    .label = { pane-abstract }
section-attachments =
    .label =
        { $count ->
            [one] { $count } Вложение
            [few] { $count } Вложения
            [many] { $count } Вложений
           *[other] { $count } Вложений
        }
section-attachment-preview =
    .label = { pane-attachment-preview }
section-attachments-annotations =
    .label =
        { $count ->
            [one] { $count } Аннотация
            [few] { $count } Аннотации
            [many] { $count } Аннотаций
           *[other] { $count } Аннотаций
        }
section-attachments-move-to-trash-message = Вы уверены, что хотите переместить “{ $title }” в корзину?
section-notes =
    .label =
        { $count ->
            [one] { $count } Заметка
            [few] { $count } Заметки
            [many] { $count } Заметок
           *[other] { $count } Заметок
        }
section-libraries-collections =
    .label = { pane-libraries-collections }
section-tags =
    .label =
        { $count ->
            [one] { $count } Тег
            [few] { $count } Тега
            [many] { $count } Тегов
           *[other] { $count } Тегов
        }
section-related =
    .label = { $count } Относящихся
section-attachment-info =
    .label = { pane-attachment-info }
section-button-remove =
    .tooltiptext = { general-remove }
section-button-add =
    .tooltiptext = { general-add }
section-button-expand =
    .dynamic-tooltiptext = Развернуть секцию
    .label = Развернуть { $section } секцию
section-button-collapse =
    .dynamic-tooltiptext = Свернуть секцию
    .label = Свернуть { $section } секцию
annotations-count =
    { $count ->
        [one] { $count } Аннотация
        [few] { $count } Аннотации
        [many] { $count } Аннотаций
       *[other] { $count } Аннотаций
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
    .label = Переместить секцию вверх
sidenav-reorder-down =
    .label = Переместить секцию вниз
sidenav-reorder-reset =
    .label = Сбросить порядок секций
toggle-item-pane =
    .tooltiptext = Переключить панель элемента
toggle-context-pane =
    .tooltiptext = Переключить контекстную панель
pin-section =
    .label = Закрепить секцию
unpin-section =
    .label = Открепить секцию
collapse-other-sections =
    .label = Свернуть другие секции
expand-all-sections =
    .label = Развернуть все секции
abstract-field =
    .placeholder = Добавить Абстракт…
tag-field =
    .aria-label = { general-tag }
tagselector-search =
    .placeholder = Фильтровать Теги
context-notes-search =
    .placeholder = Искать Заметки
context-notes-return-button =
    .aria-label = { general-go-back }
context-notes-open-in-new-tab =
    .label = { general-open-in-new-tab }
context-notes-open-in-new-window =
    .label = { general-open-in-new-window }
new-collection = Новая Коллекция…
menu-new-collection =
    .label = { new-collection }
toolbar-new-collection =
    .tooltiptext = { new-collection }
new-collection-dialog =
    .title = Новая Коллекция
    .buttonlabelaccept = Создать Коллекцию
new-collection-name = Название:
new-collection-create-in = Создать в:
show-publications-menuitem =
    .label = Показать Мои Публикации
attachment-info-title = Название
attachment-info-filename = Имя файла
attachment-info-accessed = Дата доступа
attachment-info-page-count = Page Count
attachment-info-modified = Изменено
attachment-info-index = Проиндексировано
attachment-info-convert-note =
    .label =
        Мигрировать в { $type ->
           *[standalone] Отдельный
        } Заметка
    .tooltiptext = Добавление примечаний к вложениям больше не поддерживается, но вы можете редактировать эту заметку, перенеся её в отдельную заметку.
section-note-info =
    .label = { pane-note-info }
note-info-title = Название
note-info-parent-item = Родительский Элемент
note-info-parent-item-button =
    { $hasParentItem ->
        [true] { $parentItemTitle }
       *[false] None
    }
    .title =
        { $hasParentItem ->
            [true] Показать родительский элемент в библиотеке
           *[false] Показать заметку в библиотеке
        }
note-info-date-created = Создано
note-info-date-modified = Изменено
note-info-size = Размер
note-info-word-count = Количество слов
note-info-character-count = Количество символов
item-title-empty-note = Заметка без названия
attachment-preview-placeholder = Нет вложений для предпросмотра
attachment-rename-from-parent =
    .tooltiptext = Переименовать файл в соответствии с родительским элементом
account-log-in = Войти
account-not-logged-in-text = Войдите в свой аккаунт Zotero для синхронизации данных.
account-error-login-session-expired = Время вашей сессии входа закончилось. Пожалуйста, попробуйте ещё раз.
toggle-preview =
    .label =
        { $type ->
            [open] Hide
            [collapsed] Show
           *[unknown] Toggle
        } Предпросмотр Вложения
annotation-image-not-available = [Image not available]
quicksearch-mode =
    .aria-label = Режим быстрого поиска
quicksearch-input =
    .aria-label = Быстрый поиск
    .placeholder = { $placeholder }
    .aria-description = { $placeholder }
advanced-search = Расширенный поиск
menuitem-advanced-search =
    .label = { advanced-search }
quicksearch-advanced-search-button =
    .tooltiptext = { advanced-search }
    .aria-label = { advanced-search }
advanced-search-close =
    .tooltiptext = Закрыть расширенный поиск
advanced-search-expand =
    .tooltiptext = Развернуть расширенный поиск
advanced-search-collapse =
    .tooltiptext = Свернуть расширенный поиск
item-pane-header-view-as =
    .label = Показать как
item-pane-header-none =
    .label = Нет
item-pane-header-title =
    .label = Название
item-pane-header-titleCreatorYear =
    .label = Название, Автор, Год
item-pane-header-bibEntry =
    .label = Библиографическая запись
item-pane-header-more-options =
    .label = Больше опций
item-pane-message-items-selected =
    { $count ->
        [0] Не выбран ни один элементов
        [one] { $count } элемент выбран
       *[other] { $count } элементов выбрано
    }
item-pane-message-collections-selected =
    { $count ->
        [one] { $count } коллекция выбрана
        [few] { $count } коллекции выбрано
        [many] { $count } коллекций выбрано
       *[other] { $count } коллекций выбрано
    }
item-pane-message-searches-selected =
    { $count ->
        [one] { $count } поисковый запрос выбран
        [few] { $count } поисковых запроса выбрано
        [many] { $count } поисковых запросов выбрано
       *[other] { $count } поисковых запросов выбрано
    }
item-pane-message-objects-selected =
    { $count ->
        [one] { $count } объект выбран
        [few] { $count } объекта выбрано
        [many] { $count } объектов выбрано
       *[other] { $count } объектов выбрано
    }
item-pane-message-unselected =
    { $count ->
        [0] Нет элементов в этом представлении
        [one] { $count } элемент в этом представлении
       *[other] { $count } элементов в этом представлении
    }
item-pane-message-objects-unselected =
    { $count ->
        [0] Нет объектов в этом представлении
        [one] { $count } объект в этом представлении
       *[other] { $count } объектов в этом представлении
    }
item-pane-duplicates-merge-items =
    .label =
        { $count ->
            [one] Объединить { $count } элемент
            [few] Объединить { $count } элемента
            [many] Объединить { $count } элементов
           *[other] Объединить { $count } элементов
        }
locate-library-lookup-no-resolver = Вы должны выбрать резолвер из { $pane } панели { -app-name } настроек.
architecture-win32-warning-message = Переключитесь на 64-bit { -app-name } для лучшей производительности. Данные не будут затронуты.
architecture-warning-action = Скачать 64-bit { -app-name }
architecture-x64-on-arm64-message = { -app-name } работает в режиме эмуляции. Нативная версия { -app-name } будет работать эффективнее.
architecture-x64-on-arm64-action = Скачать { -app-name } для ARM64
first-run-guidance-authorMenu = { -app-name } позволяет также указать редакторов и переводчиков. Вы можете превратить автора в редактора или переводчика, выбрав это меню.
first-run-guidance-readAloud = { -app-name } теперь может читать ваши документы с естественным звучанием голоса.
advanced-search-remove-btn =
    .tooltiptext = Удалить условие
advanced-search-add-btn =
    .tooltiptext = Добавить условие
advanced-search-group-btn =
    .tooltiptext = Добавить группу условий
advanced-search-remove-group-btn =
    .tooltiptext = Удалить группу
advanced-search-ungroup-btn =
    .tooltiptext = Разгруппировать условия
advanced-search-result-level-menu =
    .aria-label = Тип результата
advanced-search-result-level-prefix-root =
    .value = Найти
advanced-search-join-prefix-root =
    .value = сопоставление
advanced-search-result-level-any =
    .label = любые элементы
advanced-search-result-level-item =
    .label = элементы верхнего уровня
advanced-search-result-level-attachment =
    .label = вложения
advanced-search-result-level-note =
    .label = заметки
advanced-search-result-level-annotation =
    .label = аннотации
advanced-search-binding-menu =
    .aria-label = Сопоставить с тем же элементом
advanced-search-binding-separate =
    .label = отдельно
advanced-search-binding-same-attachment =
    .label = в том же вложении
advanced-search-binding-same-note =
    .label = в той же заметке
advanced-search-binding-same-annotation =
    .label = в той же аннотации
advanced-search-of-the-following =
    .value = из следующих
advanced-search-binding-hint-attachment =
    .value = Этим условиям могут соответствовать отдельные вложения.
advanced-search-binding-hint-note =
    .value = Этим условиям могут соответствовать отдельные заметки.
advanced-search-binding-hint-annotation =
    .value = Этим условиям могут соответствовать отдельные аннотации.
advanced-search-level-warning-mixed = Эти условия не могут соответствовать одному и тому же элементу, поэтому этот поиск никогда не даст результатов. Попробуйте сопоставить “{ $matchAny }”  из них или установите тип результата “{ $topLevelItems }”.
advanced-search-level-warning-unreachable = У этого поиска есть условие, которое не может применяться к выбранному типу результатов. Установите тип результата “{ $topLevelItems }” или удалите несовместимое условие.
advanced-search-group-warning-unreachable =
    Условие здесь не может находиться в одной и той же { $entity ->
        [attachment] attachment
        [note] note
       *[annotation] annotation
    }. Сопоставьте их отдельно или удалите несовместимое условие.
advanced-search-group-warning-mixed = Эти условия не могут соответствовать одному и тому же элементу, поэтому эта группа никогда не будет совпадать. Попробуйте сопоставить “{ $matchAny }” из них или установите тип результата “{ $topLevelItems }”.
advanced-search-bind-same-attachment =
    .label = Соответствует тому же вложению
advanced-search-bind-same-note =
    .label = Соответствует той же заметке
advanced-search-bind-same-annotation =
    .label = Соответствует той же аннотации
advanced-search-conditions-menu =
    .aria-label = Условия поиска
    .label = { $label }
advanced-search-operators-menu =
    .aria-label = Оператор
    .label = { $label }
advanced-search-condition-input =
    .aria-label = Значение
    .label = { $label }
search-operator-isEmpty = пусто
search-operator-isNotEmpty = не пусто
search-conditions-tooltip-fields = Поля:
search-conditions-collection = Коллекция
search-conditions-savedSearch = Сохранённый поиск
search-conditions-itemTypeID = Тип записи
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
search-query-keyword-and = и
search-query-keyword-or = or
search-query-keyword-no = no
search-query-keyword-has = has
search-query-keyword-days = day, days
search-query-keyword-weeks = week, weeks
search-query-keyword-months = month, months
search-query-keyword-years = year, years
search-query-keyword-range = between 2020 and 2025, from 2020 to 2025, 2020 to 2025
search-query-keyword-range-excluded = not between 2020 and 2025
search-conditions-tag = Тег
search-conditions-numTags = # Тегов
search-conditions-numNotes = # Заметок
search-conditions-numAttachments = # Вложений
search-conditions-numAnnotations = # Аннотаций
search-conditions-note = Заметка
search-conditions-childNote = Дочерняя заметка
search-conditions-creator = Автор
search-conditions-thesisType = Тип диссертации
search-conditions-reportType = Тип отчёта
search-conditions-videoRecordingFormat = Формат видеозаписи
search-conditions-audioFileType = Тип аудио файла
search-conditions-audioRecordingFormat = Формат аудиозаписи
search-conditions-letterType = Тип письма
search-conditions-interviewMedium = Носитель интервью
search-conditions-manuscriptType = Тип рукописи
search-conditions-presentationType = Тип презентации
search-conditions-mapType = Тип карты
search-conditions-artworkMedium = Художественный носитель
search-conditions-dateModified = Дата изменения
search-conditions-fulltextContent = Содержание Вложения
search-conditions-programmingLanguage = Язык программирования
search-conditions-fileTypeID = Тип Вложения
search-conditions-attachmentStorageType = Тип хранилища вложений
search-conditions-lastRead = Вложение Последнее прочитанное
search-conditions-annotationText = Текст аннотации
search-conditions-annotationComment = Комментарий к аннотации
search-conditions-annotationType = Тип аннотации
search-conditions-annotationColor = Цвет аннотации
search-conditions-annotationAuthor = Автор аннотации
search-conditions-anyField = Любое поле
search-conditions-titleCreatorYear = Название, Автор, Год
search-conditions-submenu-attachment = Вложение
search-conditions-submenu-annotation = Аннотация
search-conditions-short-fulltextContent = Содержимое
search-conditions-short-fileTypeID = Тип файла
search-conditions-short-attachmentStorageType = Тип хранилища
search-conditions-short-lastRead = Последнее прочитанное
search-conditions-short-annotationText = Текст
search-conditions-short-annotationComment = Комментарий
search-conditions-short-annotationType = Тип
search-conditions-short-annotationColor = Цвет
search-conditions-short-annotationAuthor = Автор
find-pdf-files-added =
    { $count ->
        [one] Добавлен { $count } файл
        [few] Добавлено { $count } файла
        [many] Добавлено { $count } файлов
       *[other] Добавлено { $count } файла
    }
select-items-window =
    .title = Выбрать записи
select-items-dialog =
    .buttonlabelaccept = Выбрать
select-items-convertToStandalone =
    .label = Конвертировать в Отдельное
select-items-convertToStandaloneAttachment =
    .label =
        { $count ->
            [one] Преобразовать в Отдельное Вложение
            [few] Преобразовать в отдельные вложения
            [many] Преобразовать в Отдельные Вложения
           *[other] Преобразовать в Отдельные Вложения
        }
select-items-convertToStandaloneNote =
    .label =
        { $count ->
            [one] Преобразовать в Отдельную Заметку
            [few] Преобразовать в Отдельные Заметки
            [many] Преобразовать в Отдельные Заметки
           *[other] Преобразовать в Отдельные Заметки
        }
file-type-webpage = Веб-страница
file-type-image = Изображение
file-type-pdf = PDF
file-type-audio = Аудио
file-type-video = Видео
file-type-presentation = Презентация
file-type-document = Документ
file-type-ebook = Электронная книга
attachment-storage-type-storedFile = Сохранённый файл
attachment-storage-type-linkedFile = Связанные файлы
attachment-storage-type-webLink = Web-ссылка
attachment-open-from-link-title = Open File
attachment-open-from-link-confirm = “{ $filename }” will open in another application. Only open files from people you trust.
attachment-open-from-link-button = Open
attachment-open-executable = “{ $filename }” can’t be opened from { -app-name } because it’s an application or script.
post-upgrade-message = Вы проапгрейдились до <span data-l10n-name="post-upgrade-appver">{ -app-name } { $version }</span>! Узнайте <a data-l10n-name="new-features-link">что нового</a>.
post-upgrade-remind-me-later =
    .label = { general-remind-me-later }
post-upgrade-done =
    .label = { general-done }
text-action-paste-and-search =
    .label = Вставить и Искать
mac-word-plugin-install-message = Zotero необходим доступ к данным Word для установки плагина для Word.
mac-word-plugin-install-folder-message = { -app-name } необходим доступ к папке автозагрузки Word для установки плагина Word.
mac-word-plugin-install-action-button =
    .label = Установить плагин для Word
mac-word-plugin-install-remind-later-button =
    .label = { general-remind-me-later }
mac-word-plugin-install-dont-ask-again-button =
    .label = { general-dont-ask-again }
mac-word-plugin-install-folder-dialog-title = Установите плагин в папку автозагрузки Word
mac-word-plugin-install-folder-dialog-button = Установить
mac-word-plugin-install-wrong-folder-selected = Предложенная папка должна быть выбрана. Пожалуйста, повторите попытку, не выбирая другую папку.
mac-word-plugin-install-folder-missing =
    { $source ->
        [settings] Word hasn’t finished setting up its startup folder. Open Word once, and then try again.
       *[other] Word hasn’t finished setting up its startup folder. Open Word once, and then install the Word plugin from the Cite pane of the { -app-name } settings.
    }
integration-upgrade-template-title = Plugin Update Available
integration-upgrade-template-faster = An update to the { -app-name } plugin for Word makes updating citations much faster, especially in long documents. You’ll need to restart Word after updating.
integration-upgrade-template-outdated = The { -app-name } plugin for { $client } is outdated.
integration-upgrade-template-update-button = Update Plugin
file-renaming-banner-message = { -app-name } теперь автосинхронизирует имена файлов вложений при внесении изменений в элементы.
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
connector-version-warning = { -app-name } коннектор должен быть обновлён для работы с этой версией { -app-name }.
userjs-pref-warning = Некоторые настройки { -app-name } были переопределены с помощью неподдерживаемого метода. { -app-name } отменяет их и перезапускает.
migrate-extra-fields-progress-headline = Обновление элементов…
migrate-extra-fields-progress-message = Перенос новых полей из Extra field
fulltext-indexing-progress-title = Индексирование
fulltext-indexing-progress-message = Результаты полнотекстового поиска могут быть неполными до завершения индексирования.
long-tag-fixer-window-title =
    .title = Разделить теги
long-tag-fixer-button-dont-split =
    .label = Не разделять
menu-normalize-attachment-titles =
    .label = Нормализовать названия вложений…
normalize-attachment-titles-title = Нормализовать названия вложений
normalize-attachment-titles-text =
    { -app-name } автоматически переименовывает файлы на диске, используя метаданные родительской записи, но использует отдельные, более простые названия, такие как “Полный текст PDF”, “Препринт PDF”, или “PDF” для первичных вложений, для поддержания визуальной чистоты списка записей и избежания повторения информации.
    
    В более старых версиях { -app-name }, а также при использовании определённых плагинов, названия вложений могут быть изменены без необходимости в соответствии с именами файлов.
    
    Хотите сделать названия выбранных вложений более простыми? Только первичные вложения с названиями, которые совпадают с именами файлов, будут изменены.
banner-close-button =
    .aria-label = Скрыть уведомление
plugins-blocked-plugin =
    .message = Этот плагин был отключён { -app-name }.
plugins-blocked-plugin-reason =
    .message = This plugin has been disabled by { -app-name }: { $reason }
data-dir-unsupported-storage = Это может произойти, если каталог данных { -app-name } находится в папке облачного хранилища (OneDrive, Dropbox и т. д.) или в общей сетевой папке.
data-dir-not-writable = { -app-name } can’t write to { $path }.
data-dir-use-default-location = You may be able to fix this by using the default location in your home folder instead. If your { -app-name } data is in the current location, move it to the recommended location before selecting “{ $button }”.
data-dir-check-parent-write-access = Make sure you have write access to { $path } and that security software isn’t preventing { -app-name } from writing to the disk.
data-dir-in-installation-dir-selected = The data directory cannot be inside the { -app-name } installation folder.
data-dir-in-installation-dir-existing = Your { -app-name } data directory is inside the { -app-name } installation folder, where it could be lost when { -app-name } is updated or uninstalled.
startup-error-incomplete-update = A { -app-name } update wasn’t installed completely. Download and reinstall { -app-name } from { $domain }.
login-manager-reset = { -app-name } не смог прочитать сохраненную информацию для входа в систему, поэтому она была сброшена. Пожалуйста, войдите снова в { preferences-pane-account } панель настроек { -app-name }.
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
    .label = Поиск
save-search-new-button =
    .label = Сохранить поисковый запрос…
save-search-edit-button =
    .label = Сохранить:
save-search-name-title = Сохранить поиск
save-search-name-message = Введите имя для сохранённого поискового запроса:
saved-search-close-confirmation-title = Редактировать сохранённый поисковый запрос
saved-search-close-confirmation-body = Хотите сохранить изменения, внесённые в этот сохранённый поисковый запрос?
item-pane-batch-editing-prompt =
    .aria-label = Пакетное редактирование
item-pane-batch-editing-enable =
    .label = Редактировать несколько элементов…
item-pane-batch-editing-multiple-values-placeholder = Множественный
item-pane-batch-editing-clear-values = Очистить все значения
item-pane-batch-editing-header =
    { $count ->
        [one] Редактирование { $count } элемент
        [few] Редактирование { $count } элемента
        [many] Редактирование { $count } элементов
       *[other] Редактирование { $count } элементов
    }
item-pane-batch-editing-done =
    .label = { general-done }
undo-action-edit-metadata =
    { $count ->
        [one] Редактировать метаданные
        [few] Редактировать метаданные для { $count } элементов
        [many] Редактировать метаданные для { $count } элементов
       *[other] Редактировать метаданные для { $count } элементов
    }
undo-action-edit-field =
    { $count ->
        [one] Изменение “{ $field }”
        [few] Изменение “{ $field }” для { $count } элементов
        [many] Изменение “{ $field }” для { $count } элементов
       *[other] Изменение “{ $field }” для { $count } элементов
    }
undo-action-normalize-attachment-titles = Нормализовать заголовок вложения
undo-action-trash =
    { $count ->
        [one] Корзина элемент
        [few] Корзина { $count } элементов
        [many] Корзина { $count } элементов
       *[other] Корзина { $count } элементов
    }
undo-action-restore-items =
    { $count ->
        [one] Восстановить элемент
        [few] Восстановить { $count } элементов
        [many] Восстановить { $count } элементов
       *[other] Восстановить { $count } элементов
    }
undo-action-trash-collection =
    { $count ->
        [one] Корзина Коллекция
        [few] Корзина { $count } Коллекций
        [many] Корзина { $count } Коллекций
       *[other] Корзина { $count } Коллекций
    }
undo-action-trash-search =
    { $count ->
        [one] Корзина Сохранённый поисковый запрос
        [few] Корзина { $count } Сохранённых поисковых запросов
        [many] Корзина { $count } Сохранённых поисковых запросов
       *[other] Корзина { $count } Сохранённых поисковых запросов
    }
undo-action-restore-collection =
    { $count ->
        [one] Восстановить Коллекцию
        [few] Восстановить { $count } Коллекций
        [many] Восстановить { $count } Коллекций
       *[other] Восстановить { $count } Коллекций
    }
undo-action-restore-objects =
    { $count ->
        [one] Восстановить Объект
        [few] Восстановить { $count } Объектов
        [many] Восстановить { $count } Объектов
       *[other] Восстановить { $count } Объектов
    }
undo-action-add-to-collection =
    { $count ->
        [one] Добавить в Коллекцию
        [few] Добавить { $count } элементов в Коллекцию
        [many] Добавить { $count } элементов в Коллекцию
       *[other] Добавить { $count } элементов в Коллекцию
    }
undo-action-remove-from-collection =
    { $count ->
        [one] Удалить из Коллекции
        [few] Удалить { $count } элементов из Коллекции
        [many] Удалить { $count } элементов из Коллекции
       *[other] Удалить { $count } элементов из Коллекции
    }
undo-action-move-to-collection =
    { $count ->
        [one] Переместить в Коллекцию
        [few] Переместить { $count } элементов в Коллекцию
        [many] Переместить { $count } элементов в Коллекцию
       *[other] Переместить { $count } элементов в Коллекцию
    }
undo-action-rename-collection = Переименовать коллекцию
undo-action-move-collection = Переместить Коллекцию
undo-action-add-tag =
    { $count ->
        [one] Добавить Тег
        [few] Добавить Тег к { $count } Элементам
        [many] Добавить Тег к { $count } Элементам
       *[other] Добавить Тег к { $count } Элементам
    }
undo-action-change-tag = Изменить Тег
undo-action-split-tag = Разделить Тег
undo-action-remove-tag =
    { $count ->
        [one] Удалить Тег
        [few] Удалить Тег из { $count } Элементов
        [many] Удалить Тег из { $count } Элементов
       *[other] Удалить Тег из { $count } Элементов
    }
undo-action-remove-tags-from-item =
    { $count ->
        [one] Удалить Тег
        [few] Удалить { $count } Тегов
        [many] Удалить { $count } Тегов
       *[other] Удалить { $count } Тегов
    }
undo-action-remove-all-tags = Удалить все Теги
undo-action-edit-note = Редактировать заметку
undo-action-add-creator = Добавить Создателя
undo-action-remove-creator = Удалить Создателя
undo-action-edit-creator = Редактировать Создателя
undo-action-reorder-creator = Переупорядочить Создателя
undo-action-change-type = Изменить тип записи
undo-action-change-parent-item =
    { $count ->
        [one] Изменить Родительский элемент
        [few] Изменить Родительский элемент для { $count } Элементов
        [many] Изменить Родительский элемент для { $count } Элементов
       *[other] Изменить Родительский элемент для { $count } Элементов
    }
undo-action-convert-to-standalone =
    { $count ->
        [one] Преобразовать в Автономный
        [few] Преобразовать { $count } Элементов в Автономные
        [many] Преобразовать { $count } Элементов в Автономные
       *[other] Преобразовать { $count } Элементов в Автономные
    }
undo-action-add-related = Добавить Относящееся
undo-action-remove-related = Удалить Относящееся
undo-action-relate-items = Связать элементы
undo-action-unrelate-items = Unrelate Items
undo-action-merge-items =
    { $count ->
        [one] Объединить Элемент
        [few] Объединить { $count } Элементов
        [many] Объединить { $count } Элементов
       *[other] Объединить { $count } Элементов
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
menu-edit-undo-action = Отменить { $action }
menu-edit-redo-action = Повторить { $action }
local-api-authorize-title = Локальная API авторизация
local-api-authorize-text = “{ $appName }”, приложение, работающее на вашем компьютере, хочет изменить вашу библиотеку { -app-name }.
