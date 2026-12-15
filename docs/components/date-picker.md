---
title: Date picker
description: A date field that opens a calendar, for a day, a month, a year, a period or a time.
---

<script setup>
import DatePickerField from "./demos/DatePickerField.vue";
import DatePickerRange from "./demos/DatePickerRange.vue";
import DatePickerMonth from "./demos/DatePickerMonth.vue";
import DatePickerTime from "./demos/DatePickerTime.vue";
import DatePickerInline from "./demos/DatePickerInline.vue";
import DatePickerStates from "./demos/DatePickerStates.vue";
import DatePickerTyped from "./demos/DatePickerTyped.vue";
</script>

<Demo>
  <DatePickerField />
</Demo>

A field for a date. A press on it, or on the calendar at its end, opens a calendar under it (above
it when there is no room). Today has a dot under its number; the picked day is filled blue. The
reader can also type the date.

**When to use**

- A date the reader picks or types: a renewal, a deadline, a day to look back to.
- A period, a month, a year or a time of day: the same field, below.
- A date most readers type from memory, such as a birth date: an [Input](./input.html).

<div class="tips">

::: tip Do
- A [Label](./label.html) above it, and the format in the placeholder when the reader may type.
- Grey out the days that cannot be picked, so the reader sees the limit.
:::

::: danger Don't
- A calendar for a date years away: typing it is quicker.
- Two fields for a period: one field picks both ends.
:::

</div>

## A period

<Demo>
  <DatePickerRange />
</Demo>

The first press picks the start, the second the end; the days between are tinted. Here the dates are
only picked, never typed, and Today and Clear sit under the calendar.

## A month or a year

<Demo>
  <DatePickerMonth />
</Demo>

The calendar opens on the months of the year, or on ten years. The month and the year at the top
of any calendar switch to these views too.

## A time

<Demo>
  <DatePickerTime />
</Demo>

A clock at the field's end opens an hour and a minute, each with an arrow up and an arrow down.
Minutes can move by a quarter of an hour.

## The calendar alone

<Demo>
  <DatePickerInline />
</Demo>

The calendar can sit in the page, without a field, when picking the day is the whole task. It is as
wide as its days, not as the page.

## States

<Demo>
  <DatePickerStates />
</Demo>

A date that cannot be used draws the field's edge in red, with the reason under it. A disabled field
is greyed and does not open. A small field sits in toolbars and filters.

## A date typed wrong

<Demo>
  <DatePickerTyped />
</Demo>

A typed date that does not exist, or that the field does not take, stays in the field when the
reader leaves it, with a red edge and a word under it, until it is put right. A form can hold back its send until then.

::: details For developers

```ts
import { DatePicker, type DatePickerValue } from "@memento/ui/date-picker";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `Date \| Date[] \| null` | The date; `[start, end]` for a period (`end` is `null` until it is picked). |
| `default-value` | same | Where an unbound picker starts. |
| `id` | `string` | On the input, so a `<Label for>` names it. |
| `size` | `sm` · `default` | 28 or 32 px tall (44 px on a coarse pointer). |
| `invalid` | `boolean` | Sets `aria-invalid` on the input: the red edge. With `v-model:invalid`, the field also sets it itself (below). |
| `disabled` / `required` / `name` / `placeholder` | | As on a form control. |
| `date-format` | `string` | OpenVue's format: `dd/mm/yy`, `mm/yy`, `MM yy`, `yy`. The locale's by default. |
| `view` | `date` · `month` · `year` | What one pick is. |
| `selection-mode` | `single` · `range` · `multiple` | `range`: a period. |
| `min-date` / `max-date` | `Date` | The days outside are greyed and cannot be picked. |
| `show-button-bar` | `boolean` | Today and Clear under the calendar. |
| `manual-input` | `boolean` | `false`: picked only, never typed (default `true`). |
| `inline` | `boolean` | The calendar alone, in the page. |
| `time-only` / `hour-format` / `step-minute` | | A time field; `hour-format` `24` (default) or `12`. |
| `class` | | On the field's box (its width: full by default). |

Emits `update:modelValue`, and `update:invalid`: `true` when the field is left holding a text it
cannot take (31/02/2027, a day outside `min-date`/`max-date`, half a date), `false` once it holds a
date again or nothing. The text stays in the field, marked `aria-invalid`, so the reader can put it
right; the model keeps the last date it took. Bind `v-model:invalid` to stop the form's submit and
show the reason (`aria-describedby`).

`aria-*` and `data-*` attributes go on the input (`aria-label` when
there is no visible label), the rest on the box. Built on OpenVue's DatePicker, unstyled: its
keyboard (arrows between days, Page Up and Down between months, Enter to pick), and the month and
day names, Today, Clear and the buttons' ARIA labels from the app's OpenVue `locale`. The panel is
placed by `useFloating` and stacks on the overlay layer.

**The app's language.** OpenVue's locale is the app's, one language at a time. `useCalendarLocale`
fills its calendar part (month and day names, the first day of the week, the default date format)
from the browser's `Intl` for a BCP-47 tag, and follows a ref or getter as the language changes;
`nb` gives «desember», the week from Monday and `dd.mm.yy`. Call it once, in the root component.
Today, Clear and the ARIA words stay the app's to give in its OpenVue `locale`.

```ts
import { calendarLocale, useCalendarLocale } from "@memento/ui/date-picker";

useCalendarLocale(() => i18n.locale.value);                       // App.vue's setup
app.use(OpenVue, { locale: { ...calendarLocale("nb"), today: "I dag", clear: "Tøm" } }); // or once, at install
```

Two changes from OpenVue's: the panel opens on a press or ArrowDown, not when the field takes the
focus, so a dialog that focuses its first field does not open the calendar over it; and Escape
closes the panel back to the field and is seen by nothing else, so the sheet or dialog around it
stays open.

<<< ./demos/DatePickerField.vue

<<< ./demos/DatePickerRange.vue

<<< ./demos/DatePickerMonth.vue

<<< ./demos/DatePickerTime.vue

<<< ./demos/DatePickerTyped.vue

<<< ./demos/DatePickerInline.vue

<<< ./demos/DatePickerStates.vue

:::
