---
title: Breadcrumb
description: The trail from the top of the app to the page you are on, in the top bar. The way back up.
---

<script setup>
import BreadcrumbTrail from "./demos/BreadcrumbTrail.vue";
import BreadcrumbPhone from "./demos/BreadcrumbPhone.vue";
</script>

<Demo>
  <BreadcrumbTrail />
</Demo>

Each step above the page is a link back to it; the last step is the page itself, in darker text,
and is not a link.

**When to use**

- In the top bar of a page that sits under others: a company, its servers, one server.
- As the way back on a desktop, instead of a back link.

<div class="tips">

::: tip Do
- Use the same names as the pages' titles.
- Keep the last step: it says where you are.
:::

::: danger Don't
- A trail on a page at the top level. It would have one step.
- A trail as the only way back on a phone: add a back link there.
:::

</div>

## On a phone

<Demo>
  <BreadcrumbPhone />
</Demo>

Below the tablet width only the last step stays, and it is cut short rather than wrapping. (Make
the window narrow to see it.)

::: details For developers

```ts
import { Breadcrumb, type BreadcrumbCrumb } from "@memento/ui/breadcrumb";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `items` | `BreadcrumbCrumb[]` | The trail, first step first. The last one is the current page. |
| `list-class` | | Classes for the `<ol>` (`flex-nowrap` to keep it on one line). |
| `separator-class` | | Classes for every separator (`max-md:hidden`). |
| `label` | `string` | The `<nav>`'s accessible name. By default the app's OpenVue locale (`aria.breadcrumb`), else «Breadcrumb». |
| `class` | | Classes for the `<nav>`. |

| `BreadcrumbCrumb` | What it does |
| --- | --- |
| `label` | The step's text. |
| `to` | A route back up: the step is a `RouterLink` (needs vue-router). |
| `href` | A plain link, when the step is not a route. |
| `class` | Classes for this step's `<li>` (hide it below a breakpoint, let it shrink with `min-w-0`). |

The `<nav>` is named in the app's language: set `aria.breadcrumb` once in the OpenVue locale
(`app.use(OpenVue, { locale: { aria: { breadcrumb: "Brødsmulesti" } } })`), or pass `label`. The
last step has `aria-current="page"`. A step before the
last with neither `to` nor `href` is plain text.

<<< ./demos/BreadcrumbTrail.vue

<<< ./demos/BreadcrumbPhone.vue

:::
