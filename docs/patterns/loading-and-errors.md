---
title: Loading and errors
description: What a list shows while it loads, when it failed to load and when it is empty, and when a toast says it instead.
---

<script setup>
import PatternListStates from "./demos/PatternListStates.vue";
import PatternRefreshToast from "./demos/PatternRefreshToast.vue";
</script>

A list that fetches its content is, at any moment, in one of three states before it shows its
rows. Each has its own picture, in the place the rows will take. Pick a state above the list.

<Demo>
  <PatternListStates />
</Demo>

**Loading.** Grey shapes of the rows to come ([Skeleton](../components/skeleton.html)), so the page
does not jump when they arrive.

**Failed.** What did not load, why, and a button to try again
([Error state](../components/error-state.html)). The mark is red; the tile and the page stay
neutral.

**Empty.** What is missing and how to add the first one ([Empty](../components/empty.html)).
Never an error state for an empty list, and never an empty state for an error.

One section of a page that failed while the rest loaded takes the row form of the error state, in
that section only.

## When a toast says it instead

<Demo>
  <PatternRefreshToast />
</Demo>

When the rows are already on screen and only a refresh failed, keep the rows and say it in a
[toast](../components/sonner.html), with «Try again» in it. The reader still has the list to work
with.

<div class="tips">

::: tip Do
- The error state in place of the rows when there are no rows to show.
- A toast when a refresh or a save fails and the page still shows something useful.
:::

::: danger Don't
- A toast as the only sign that a list did not load: once it is closed, nothing says so.
- Throw away rows already on screen because a refresh failed.
:::

</div>

::: details For developers

The three states, in the order a list checks them:

```vue
<div v-if="loading" role="status" aria-busy="true" aria-label="Loading the servers">
  <!-- Skeleton rows in the shape of the real ones -->
</div>
<ErrorState
  v-else-if="error && !rows.length"
  title="The servers did not load"
  :description="error.message"
  :retrying="refetching"
  @retry="refetch"
/>
<Empty v-else-if="!rows.length">…</Empty>
<ul v-else class="rows">…</ul>
```

A failed refetch with rows on screen: `notify.error(…, { action: { label: "Try again", onClick: refetch } })`
and keep the rows. `ErrorState`'s `variant="inline"` is for one section of a page.

<<< ./demos/PatternListStates.vue

<<< ./demos/PatternRefreshToast.vue

:::
