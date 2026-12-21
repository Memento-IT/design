---
title: Words
description: The few words the kit shows by itself, and how an app puts them in its own language.
---

A component's words come from the app: a button's label, a dialog's title, a list's empty message.
A few the kit shows by itself: the name of a ✕, «Try again», a status's name for a screen reader.
Those come from the app's language too.

**The rule**

- A word passed to the component wins.
- Otherwise the kit looks in the app's OpenVue locale, the one set up once in `main.ts`.
- Otherwise it says it in English.

::: details For developers

The app gives OpenVue its locale once. OpenVue's own keys (`aria.close`, `clear`,
`emptySearchMessage`, `aria.previousPageLabel` …) cover the words OpenVue also uses; the kit's
other words sit under `memento` in the same object:

```ts
// main.ts
app.use(OpenVue, {
    unstyled: true,
    locale: {
        ...calendarLocale('nb'),
        clear: 'Tøm',
        emptySearchMessage: 'Ingen treff',
        aria: { close: 'Lukk' },
        memento: {
            showAll: 'Vis alle',
            status: { running: 'Kjører', waiting: 'Venter', queued: 'I kø', done: 'Ferdig', failed: 'Feilet', blocked: 'Blokkert', idle: 'Inaktiv' },
            theme: { label: 'Tema', system: 'Systemets tema', light: 'Lyst tema', dark: 'Mørkt tema' },
            fileUpload: { choose: 'Velg en fil', drop: 'Slipp en fil her, eller velg en' },
            undo: 'Angre',
        },
    },
});
```

Replacing the locale later (`usePrimeVue().config.locale = …`, a change of language) changes the
words on screen. A component of the app's own reads a word the same way:

```ts
import { fillWord, useLocaleWord } from '@memento/ui';
const retry = useLocaleWord(() => props.retryLabel, 'memento.retry', 'Try again');
fillWord('{0} selected', 3); // "3 selected"
```

| Key | English | Where |
| --- | --- | --- |
| `aria.close` | Close | The ✕ of a dialog, a sheet and a toast |
| `aria.breadcrumb` | Breadcrumb | The breadcrumb's name |
| `clear` | Clear | The ✕ of a select, a multi-select, a combobox |
| `selectionMessage` | {0} selected | A multi-select's count |
| `emptySearchMessage` | No results | A combobox with nothing that matches |
| `memento.showAll` | Show all | A combobox's list button |
| `memento.status.<status>` | Running, Waiting, Queued, Done, Failed, Blocked, Idle | A status dot's name |
| `memento.theme.label` | Theme | The theme toggle's name |
| `memento.theme.system` · `.light` · `.dark` | System theme, Light theme, Dark theme | Its three buttons |
| `memento.fileUpload.choose` | Choose a file | The file upload's button |
| `memento.fileUpload.drop` | Drop a file here, or choose one | The drop zone's first line |
| `memento.required` | required | Beside a required field's label |
| `memento.loading` | Loading | A spinner's name |
| `memento.progress` | Progress | A progress bar's name, when it has no label |
| `memento.retry` | Try again | An error state's button |
| `memento.errorSummary` | There is a problem | An error summary's heading, when the app gives none |
| `memento.undo` | Undo | The Undo button of an undo notice and of a toast with an Undo |
| `memento.trend.up` · `.down` | Up, Down | A stat's change, for a screen reader |
| `memento.table` | Table | A table that scrolls sideways (its region's name) |
| `aria.previousPageLabel` · `aria.nextPageLabel` | Previous page, Next page | Pagination's buttons |
| `aria.pageLabel` | Page {page} | Pagination's page buttons |
| `memento.pagination` | Pagination | Pagination's name |
| `memento.pageRange` | {0}–{1} of {2} | Pagination's range |
| `memento.pageOf` | Page {0} of {1} | Pagination on a phone |
| `memento.avatarMore` | {0} more | An avatar group's «+N» |
| `memento.back` | Back | A responsive dialog's back button (a pushed panel) |
| `memento.menu` | Menu | The sidebar's name and its phone panel's title |
| `memento.openMenu` | Open menu | The sidebar's phone button |
| `memento.tabBar` | Tabs | The tab bar's name |

:::
