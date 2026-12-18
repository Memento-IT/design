---
title: A settings form
description: A card of settings rows with one Save, and how a refused save shows what to put right.
---

<script setup>
import PatternSettingsForm from "./demos/PatternSettingsForm.vue";
</script>

<Demo>
  <PatternSettingsForm />
</Demo>

Press **Save**: the billing address has no domain, so the save is refused.

**A card of rows.** A settings page groups its settings in cards, each under a small grey heading.
In a card, one row per setting: the label and its hint on the left, the control on the right, all
controls at one width, a hairline between rows ([Field](../components/field.html)). Where the card
is narrow, each row stacks. A card of settings is a form, not a list: it keeps its box.

**One Save, at the end.** The changes wait for it. A setting that is on or off is a
[Checkbox](../components/checkbox.html) here, not a [Switch](../components/switch.html): a switch
acts at once. While the save is on its way, the button shows it is busy. A saved
form says so beside the button, quietly.

## When a save is refused

- **A summary at the top**, in a neutral box with a red mark ([Callout](../components/callout.html)):
  how many settings were not saved, and a link to each, which puts the cursor in its field. It
  takes the focus when it appears, so a screen reader reads it once.
- **The reason under each field**, in red words, with the field's edge red: what is wrong and what
  to type instead.
- **Nothing else.** No toast, and the reader's other changes are kept. A field the reader changes
  loses its error; the summary goes when the next save passes.

<div class="tips">

::: tip Do
- Say what to type, not only what is wrong: «Enter a whole address, such as …».
- Keep what the reader typed, even when it was refused.
:::

::: danger Don't
- Grey out Save until the form is right: the reader cannot tell why it does nothing.
- Show an error before the reader has finished typing.
:::

</div>

::: details For developers

Each row is a `Field` with `orientation="horizontal"` (`class="py-3.5"`), in a card
(`divide-y divide-border rounded-xl border border-border bg-card px-4`). The server's refusals come
back per field and go to each `Field`'s `error`; the summary is the app's own, a `Callout` with
`status="failed"` in a `role="group"` box with `tabindex="-1"` that takes the focus after the
refusal is drawn (`nextTick`). Its links point at each control's id and focus it (`#<id>`, with
`preventDefault`). The Save button is `type="submit"` with `loading` while the request is on its way.

<<< ./demos/PatternSettingsForm.vue

:::
