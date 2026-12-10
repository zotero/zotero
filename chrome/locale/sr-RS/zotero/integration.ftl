integration-docPrefs-window =
    .title = { -app-name } - Подешавања документа
integration-addEditCitation-window =
    .title = { -app-name } - Додај/Уреди цитат
integration-editBibliography-window =
    .title = { -app-name } - Уреди библиографију
integration-editBibliography-add-button =
    .aria-label = { general-add }
integration-editBibliography-remove-button =
    .aria-label = { general-remove }
integration-editBibliography-editor =
    .aria-label = Уреди референцу
-integration-editBibliography-include-uncited = Да бисте укључили нецитирану ставку у своју библиографију, изаберите је са листе ставки и притисните { general-add }.
-integration-editBibliography-exclude-cited = Такође можете искључити цитирану ставку тако што ћете је изабрати са листе референци и притиснути { general-remove }.
-integration-editBibliography-edit-reference = Да бисте променили форматирање референце, користите уређивач текста.
integration-editBibliography-wrapper =
    .aria-label = Дијалог за уређивање библиографије
    .aria-description =
        { -integration-editBibliography-include-uncited }
        { -integration-editBibliography-exclude-cited }
        { -integration-editBibliography-edit-reference }
integration-citationDialog = Дијалог за цитирање
integration-citationDialog-section-open = Отворени документи ({ $count })
integration-citationDialog-section-selected = Изабране ставке ({ $count }/{ $total })
integration-citationDialog-section-selectedAnnotations = Изабране напомене
integration-citationDialog-section-selectedItems = Изабране ставке
integration-citationDialog-section-cited =
    { $count ->
        [0] Цитиране ставке
       *[other] Цитиране ставке ({ $count })
    }
integration-citationDialog-details-suffix = Суфикс
integration-citationDialog-details-prefix = Префикс
integration-citationDialog-details-suppressAuthor = Изостави аутора
integration-citationDialog-details-locator-info = Савет: Можете и директно унети бројеве страница и друге локаторе у главно поље. <a data-l10n-name="docs-link">Сазнајте више</a>
integration-citationDialog-details-includeComments = Укључи коментаре
integration-citationDialog-details-remove = { general-remove }
integration-citationDialog-details-done =
    .label = { general-done }
integration-citationDialog-details-showInLibrary = { general-show-in-library }
integration-citationDialog-settings-title = Подешавања цитирања
integration-citationDialog-lib-message-citation =
    { $search ->
        [true] Ниједна изабрана, отворена или цитирана ставка се не поклапа са тренутном претрагом
       *[other] Нема изабраних или отворених ставки
    }
integration-citationDialog-lib-message-add-note =
    { $search ->
        [true] Ниједна изабрана или отворена белешка се не поклапа са тренутном претрагом
       *[other] Нема изабраних или отворених белешки
    }
integration-citationDialog-lib-message-annotations =
    { $search ->
        [true] Ниједна ставка са напоменама не одговара тренутној претрази
       *[other] Нема изабраних или отворених ставки са напоменама
    }
integration-citationDialog-settings-keepSorted = Одржавај изворе сортираним
integration-citationDialog-preview-error = Преглед није доступан
integration-citationDialog-preview-loading = Loading preview…
integration-citationDialog-btn-displayPreview =
    .title = Прикажи преглед цитата
integration-citationDialog-btn-settings =
    .title = { general-open-settings }
integration-citationDialog-mode-library = Библиотека
integration-citationDialog-mode-list = Листа
integration-citationDialog-btn-type-citation =
    .title = Додај/Уреди цитат
integration-citationDialog-btn-type-add-note =
    .title = Додај белешку
integration-citationDialog-btn-type-annotations =
    .title = Додај напомене
integration-citationDialog-btn-accept =
    .title = { general-accept }
integration-citationDialog-btn-cancel =
    .title = { general-cancel }
integration-citationDialog-general-instructions = Користите стрелице лево/десно за навигацију кроз ставке овог цитата. Притисните Таб да изаберете ставке за додавање у овај цитат.
integration-citationDialog-enter-to-add-item = Притисните { return-or-enter } да додате ову ставку у цитат.
integration-citationDialog-search-for-items = Претражите ставке за додавање у цитат
integration-citationDialog-aria-bubble =
    .aria-description = Ова ставка је укључена у цитат. Притисните размакницу да прилагодите ставку. { integration-citationDialog-general-instructions }
integration-citationDialog-single-input-citation =
    .placeholder = { integration-citationDialog-search-for-items }
    .aria-description = Притисните Таб да изаберете ставке за додавање у овај цитат. Притисните Ескејп да одбаците измене и затворите дијалог.
integration-citationDialog-just-added-input-placeholder = Укуцајте „10-15” да цитирате странице, или претражите ставке
integration-citationDialog-just-added-input-citation =
    .placeholder = { $placeholder }
    .title = { $title }
    .aria-description = { integration-citationDialog-general-instructions }
integration-citationDialog-input-citation =
    .placeholder = { integration-citationDialog-search-for-items }
    .aria-description = { integration-citationDialog-general-instructions }
integration-citationDialog-single-input-add-note =
    .placeholder = Пронађите белешку за уметање у документ
integration-citationDialog-single-input-annotations =
    .placeholder = Претражите напомене за уметање у документ
integration-citationDialog-aria-item-list =
    .aria-description = Користите стрелице горе/доле да промените избор ставке. { integration-citationDialog-enter-to-add-item }
integration-citationDialog-aria-item-library =
    .aria-description = Користите стрелице десно/лево да промените избор ставке. { integration-citationDialog-enter-to-add-item }
integration-citationDialog-collections-table =
    .aria-label = Збирке.
    .aria-description = Изаберите збирку и притисните Таб за навигацију кроз њене ставке.
integration-citationDialog-items-table =
    .title = { integration-citationDialog-add-to-citation-tooltip }
    .aria-label = { integration-citationDialog-enter-to-add-item }
integration-citationDialog-items-table-added =
    .title = { integration-citationDialog-add-to-citation-tooltip }
    .aria-label = Ова ставка је додата у цитат. Притисните { return-or-enter } да је поново додате или { delete-or-backspace } да је уклоните.
integration-citationDialog-add-to-citation-tooltip =
    { $count ->
        [one] Додај у цитат
        [few] Додај { $count } ставке у цитат
       *[other] Додај { $count } ставки у цитат
    }
integration-citationDialog-add-all = Додај све
integration-citationDialog-collapse-section =
    .title = Скупи одељак
integration-citationDialog-bubble-empty = (без наслова)
integration-citationDialog-add-to-citation = Додај у цитат
integration-citationDialog-annotations-filter =
    .placeholder = Филтрирај напомене
integration-citationDialog-annotations-empty = Изаберите ставку, прилог или напомену да бисте видели детаље напомене
integration-prefs-displayAs-label = Прикажи цитате као:
integration-prefs-footnotes =
    .label = Фусноте
integration-prefs-endnotes =
    .label = Ендноте
integration-prefs-bookmarks =
    .label = Сачувај цитате као обележиваче
integration-prefs-bookmarks-description = Обележивачи се могу делити између програма Ворд и Либреофис, али могу изазвати грешке ако се случајно измене и не могу се уметнути у фусноте.
integration-prefs-bookmarks-formatNotice =
    { $show ->
        [true] Документ мора бити сачуван као .doc или .docx.
       *[other] { "" }
    }
integration-prefs-automaticCitationUpdates =
    .label = Аутоматски ажурирај цитате
    .tooltip = Цитати са ажурирањима на чекању биће истакнути у документу
integration-prefs-automaticCitationUpdates-description = Онемогућавање ажурирања може убрзати уметање цитата у великим документима. Кликните на Освежи да бисте ручно ажурирали цитате.
integration-prefs-automaticJournalAbbeviations =
    .label = Користи скраћенице назива часописа из базе Медлајн
integration-prefs-automaticJournalAbbeviations-description = Поље „Скраћ. часописа” биће занемарено.
integration-prefs-exportDocument =
    .label = Пређи на други програм за обраду текста…
integration-error-unable-to-find-winword = { -app-name } није могао да пронађе покренути програм Ворд.
integration-warning-citation-changes-will-be-lost = Направили сте измене у цитату које ће бити изгубљене ако наставите.
integration-warning-bibliography-changes-will-be-lost = Направили сте измене у библиографији које ће бити изгубљене ако наставите.
integration-warning-documentPreferences-changes-will-be-lost = Направили сте измене у подешавањима документа које ће бити изгубљене ако наставите.
integration-warning-discard-changes = Одбаци измене
integration-warning-command-is-running = Команда за интеграцију са програмом за обраду текста већ је покренута.
first-run-guidance-citationDialog =
    Кликните на облачић или користите тастере ← и ↓ да бисте видели детаље цитата и прилагодили опције као што су број странице, префикс и суфикс.
    
    Такође можете додати број странице или други локатор тако што ћете га укључити у своје термине за претрагу (нпр. „историја { $locator }”) или тако што ћете га укуцати након облачића и притиснути { return-or-enter }.
