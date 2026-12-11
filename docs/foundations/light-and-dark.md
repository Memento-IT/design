---
title: Light and dark
description: Every app has both themes. The reader picks light, dark or the system's, and the choice is kept per browser.
---

<script setup>
import LightDarkPinned from "./demos/LightDarkPinned.vue";
</script>

<Demo>
  <LightDarkPinned />
</Demo>

The three buttons are the [theme toggle](../components/theme-toggle.html): the system's theme,
light or dark. This site uses it too, so pressing one changes the whole site. A panel can be
pinned to light whatever the page's theme, for something that must look as it will be printed or
sent.

**Rules**

- Every screen works in both themes: check it in both.
- System is the default: a reader who never chose gets their device's theme.
- Never pick colours per theme in a page: the tokens already do.

::: details For developers

The theme is the `dark` class on `<html>`; the tokens read it, so the choice wins over
`prefers-color-scheme`. `light` on an element pins it and its children to the light theme, and
Tailwind's `dark:` variant does not apply inside it.

```ts
// main.ts, once, before anything calls useTheme()
import { configureTheme } from '@memento/ui';
configureTheme({ storageKey: 'atlas-theme', defaultMode: 'system' });
```

```ts
// anywhere
import { useTheme } from '@memento/ui';
const { mode } = useTheme(); // Ref<'system' | 'light' | 'dark'>; set it to change the theme
```

The stored choice must be applied before the first paint, or the page flashes the other theme.
`themeScript()` returns the inline script for `index.html`'s `<head>`, with the same key and
default (in Vite, through `transformIndexHtml`):

```ts
import { themeScript } from '@memento/ui';
const html = `<script>${themeScript({ storageKey: 'atlas-theme' })}</script>`;
```

| Export | What it does |
| --- | --- |
| `useTheme()` | `{ mode }`, shared by every caller. Setting it stores the choice and applies it; in `system` it follows the device as it changes. |
| `configureTheme({ storageKey, defaultMode })` | The app's localStorage key (default `theme`) and default mode (default `system`). Throws after the first `useTheme()`. |
| `themeScript(options?)` | The inline `<head>` script. |
| `THEME_MODES`, `parseMode`, `resolveTheme`, `storedMode`, `themeOptions` | The same rules, for code and tests that must agree with them. |

The toasts (`Toaster`) follow the `dark` class by themselves. This site calls
`configureTheme({ storageKey: 'memento-design-theme' })`.

<<< ./demos/LightDarkPinned.vue

:::
