---
title: Theme toggle
description: Lets the reader pick light, dark, or whatever their device uses.
---

<script setup>
import ThemeToggleDemo from "./demos/ThemeToggleDemo.vue";
import ThemeToggleSetting from "./demos/ThemeToggleSetting.vue";
</script>

<Demo center>
  <ThemeToggleDemo />
</Demo>

Three small buttons: the device's setting, light, dark. The pressed one is the choice, and the
browser remembers it. This one is live: it changes this site's own theme, as the one in the top bar
does.

**When to use**

- Once per app, in the top bar or in the reader's settings.

<div class="tips">

::: tip Do
- Start on the device's setting, so most readers never need it.
:::

::: danger Don't
- More than one in view, or a second, home-made switch for the same choice.
:::

</div>

## In a settings page

<Demo>
  <ThemeToggleSetting />
</Demo>

Beside a label and a line that says what the choice does.

::: details For developers

```ts
import { ThemeToggle } from "@memento/ui/theme-toggle";
import { useTheme } from "@memento/ui";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `label` | `string` | The group's name; by default the locale's `memento.theme.label`, else «Theme». |
| `system-label` · `light-label` · `dark-label` | `string` | Each button's name and tooltip; by default `memento.theme.system` / `.light` / `.dark`, else «System theme», «Light theme», «Dark theme». |
| `class` | | Merged last, on the group. |

It reads and sets `useTheme().mode` (`system` · `light` · `dark`), which stores the choice and puts
`.dark` on `<html>`; see [Light and dark](../foundations/light-and-dark.html) for the storage key
(`configureTheme`) and the script that applies it before the first paint (`themeScript`). Three
OpenVue ToggleButtons in a `role="group"` named «Theme», each with an `aria-label` and a tooltip.
One tab stop, on the pressed button; the arrow keys, Home and End move between them. It renders
`Tooltip`s, so it runs in the browser only (not during a server render).

<<< ./demos/ThemeToggleDemo.vue

<<< ./demos/ThemeToggleSetting.vue

:::
