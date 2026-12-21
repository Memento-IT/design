---
title: Error summary
description: What a refused form shows at its top, each error a link to the field to put right.
---

<script setup>
import ErrorSummaryForm from "./demos/ErrorSummaryForm.vue";
</script>

<Demo>
  <ErrorSummaryForm />
</Demo>

Press **Create user**: the form is refused, and a box at its top lists what to put right. Each
name is a link: it puts the cursor in its field, and opens the fold the field sits in. The box
takes the focus when it appears, so a screen reader reads it once.

**When to use**

- A form whose save or send was refused, with one error or several.
- With the reason under each field as well ([Field](./field.html)): the summary leads to them.

<div class="tips">

::: tip Do
- Say in the heading what did not happen: «The user was not created».
- Use the field's own label for each link, so the reader finds it on the page.
:::

::: danger Don't
- A toast as well: the summary is the one announcement of the refusal.
- Show the summary before the reader has tried to save.
:::

</div>

How a whole settings page refuses a save: [A settings form](../patterns/settings-form.html).

::: details For developers

```ts
import { ErrorSummary, focusField, type ErrorSummaryItem } from "@memento/ui/error-summary";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `errors` | `ErrorSummaryItem[]` | `{ id, label, message, key? }` per error. `id` is the field's (the `Field`'s `id`, which its control takes), or a section heading's for an error that belongs to no field. Empty: nothing is drawn. |
| `title` | `string` | The heading, in the app's words. By default the app's locale (`memento.errorSummary`), else «There is a problem». |
| `description` | `string` | A line under the heading. |
| `headingLevel` | `2` · `3` · `4` | The heading's level, to fit the page's outline. Default `2`; in a dialog, `3`. |
| `autofocus` | `boolean` | Takes the focus when a new, non-empty list arrives. Default `true`. Off, the app announces the refusal itself. |
| `class` | | Merged last. |

| Slot | What it holds |
| --- | --- |
| `title` | The heading's content instead of `title`. |

`focus()` is exposed, for a refusal the app shows again without a new list.

It is a `role="group"` box named by its heading, with `tabindex="-1"`. Pass a new array for each
refusal: a new array is what takes the focus, after the summary is drawn (`nextTick`). It knows no
form library: map the library's errors to `{ id, label, message }`, with the ids the `Field`s have.

A link (`href="#<id>"`) calls `focusField(id)`, which an app can call itself: it opens every closed
`<details>` around the element, focuses the element when it can take the focus, else the first
control inside it (the picked radio of a group first), else the element itself made focusable,
then scrolls it to the middle of the window. A field inside the kit's `Collapsible` or a
`ListSection` is not opened by it: keep a field that can be refused out of those, or open the fold
before the summary shows.

<<< ./demos/ErrorSummaryForm.vue

:::
