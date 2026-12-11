---
title: Property list
description: "The state of one thing at a glance, under its title: small grey labels over quiet values."
---

<script setup>
import PropertyListServer from "./demos/PropertyListServer.vue";
import PropertyListWrap from "./demos/PropertyListWrap.vue";
</script>

<Demo>
  <PropertyListServer />
</Demo>

A detail page (one server, one ticket, one user) shows its state as a row of labelled values under
its title, not as a sentence of badges and links. Each value is a quiet pill: a mark or an icon and
a word.

**When to use**

- The few facts the reader checks first on a detail page: status, owner, company, size.
- A setting that belongs with them, as a plain control (a switch).

<div class="tips">

::: tip Do
- A status as its mark and its word, the colour by the rule: blue at work, orange waits on you,
  red broken, grey done.
- Short values: a name, a number, a reference.
:::

::: danger Don't
- A sentence of badges and links under the title.
- More than a handful of properties: the rest belongs in the page.
:::

</div>

## A longer value

<Demo>
  <PropertyListWrap />
</Demo>

A value that is a sentence wraps onto more lines instead of being cut.

::: details For developers

```ts
import { Property, PropertyList } from "@memento/ui/property-list";
```

| Part | Prop | Type | What it does |
| --- | --- | --- | --- |
| `PropertyList` | `class` | | A `<dl>` that wraps its properties in a row. |
| `Property` | `label` | `string` | The small grey label (`<dt>`). |
| | `plain` | `boolean` | No pill: for a control or a value that is not a state. |
| | `wrap` | `boolean` | Keeps the pill but lets a sentence wrap instead of truncating. |

The value is `Property`'s default slot, in the `<dd>`. A link in the pill keeps the text colour and
underlines on hover. Use `StatusDot decorative` beside a status's word, so the state is not read
twice.

<<< ./demos/PropertyListServer.vue

<<< ./demos/PropertyListWrap.vue

:::
