---
title: Error state
description: What a list or a page shows when it failed to load, and the way to try again.
---

<script setup>
import ErrorStateBlock from "./demos/ErrorStateBlock.vue";
import ErrorStateInline from "./demos/ErrorStateInline.vue";
</script>

<Demo>
  <ErrorStateBlock />
</Demo>

A red mark on a grey tile, what did not load, why, and a button to try again. It stands where the
list would have been. Press «Try again»: the button spins while the page asks again.

**When to use**

- A list or a page whose content could not be fetched.
- One part of a page that failed while the rest loaded (the row form below).

<div class="tips">

::: tip Do
- Say what did not load, in the app's words: «The servers did not load».
- Give the reason when you have it, and a way to try again.
:::

::: danger Don't
- A red box, or a red tile behind the icon: the mark carries the colour.
- An error state for an empty list: say it is empty ([Empty](./empty.html)).
:::

</div>

## For one part of a page

<Demo>
  <ErrorStateInline />
</Demo>

A row like a [Callout](./callout.html), its red mark in front and the button on the right, for a
section that failed while the rest of the page is fine.

How a list moves between loading, failing and being empty: [Loading and errors](../patterns/loading-and-errors.html).

::: details For developers

```ts
import { ErrorState } from "@memento/ui/error-state";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `title` | `string` | What did not load, in the app's words. Required. |
| `description` | `string` | Why: often the error's message. |
| `retrying` | `boolean` | The retry button spins and ignores presses (the Button's `loading`). |
| `retryLabel` | `string` | The button's word; by default the app's locale (`memento.retry`), else «Try again». |
| `retryable` | `boolean` | Show the retry button or not. By default it shows when a `retry` listener is bound. |
| `variant` | `block` · `inline` | Centred where the list would be (default), or a row for one section. |
| `class` | | Merged last. |

| Event | When |
| --- | --- |
| `retry` | The retry button is pressed (not while `retrying`). |

| Slot | What it holds |
| --- | --- |
| `actions` | More buttons beside the retry button (a link to a status page). |
| `icon` | Another icon for the tile (`block` only); it keeps the red. |

It is `role="alert"`: it is read out when it appears. Render it in place of the list once the
load has failed, not before.

<<< ./demos/ErrorStateBlock.vue

<<< ./demos/ErrorStateInline.vue

:::
