---
title: Install
description: How an app takes the kit, its styles and its behaviour, in four steps.
---

The kit ships as source: the app compiles it with its own Vue, Tailwind and TypeScript. It is a
git dependency pinned to a release tag.

## 1. Add the packages

```sh
pnpm add github:Memento-IT/design#v0.3.2
pnpm add openvue tailwindcss tw-animate-css vue
```

`vue-router` is optional: only the parts that take a route (`Breadcrumb`, `DropdownMenu` items
with `to`) need it.

## 2. The stylesheet

```css
/* the app's stylesheet */
@import 'tailwindcss';
@import 'tw-animate-css';
@import '@memento/ui/theme.css';
@source '../node_modules/@memento/ui/src';
```

`theme.css` brings the tokens, Inter, the base styles and the `dark` variant; `@source` lets
Tailwind find the classes the kit's components use. The app's Vite config needs
`@tailwindcss/vite`.

## 3. OpenVue

```ts
// main.ts: OpenVue gives the behaviour, unstyled; overlays stack on the kit's scale.
import OpenVue from 'openvue/config';
app.use(OpenVue, { unstyled: true, ripple: false, zIndex: { modal: 50, overlay: 60, menu: 60, tooltip: 70 } });
```

The `zIndex` numbers are the kit's [stacking scale](./stacking.html).

## 4. Import what you use

```vue
<script setup lang="ts">
import { Button } from '@memento/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@memento/ui/dialog';
</script>
```

One subpath per component folder (`@memento/ui/button`, `@memento/ui/dropdown-menu`, …), so an
app loads only what it uses. `@memento/ui` itself has the helpers: `cn`, `useTheme`,
`configureTheme`, `themeScript`, `useFloating`, `Slot`, `useLocaleWord`, `installKeyboardInset`.

## 5. On a phone: the keyboard

```ts
// main.ts: the on-screen keyboard's height as --kb, so sheets and composers stay above it.
import { installKeyboardInset } from '@memento/ui';
installKeyboardInset();
```

## 6. The kit's words

The few words the kit shows by itself (a ✕'s name, «Try again», a status's name) come from the
app's OpenVue locale, so they are in the app's language: [Words](./words.html).

Then set the theme up: [Light and dark](./light-and-dark.html). To use the kit under another
company's colours: [Theme](./theme.html).

## Updating

A release is a tag (`v0.2.0`) and a line in `CHANGELOG.md`. An app moves its pin:

```sh
pnpm add github:Memento-IT/design#v0.2.0
```
