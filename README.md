# @memento/ui

Memento IT's design system:

- **The profile**: `profil/tokens.json` (colours, font, the brand's hue), `profil/tokens.css`
  generated from it, the logos in `logo/`, Inter in `fonts/` (OFL).
- **The kit**: Vue 3 components whose behaviour is OpenVue's (unstyled, MIT) and whose look is
  Tailwind 4 on the tokens in `src/styles/theme.css`. Extracted from Atlas' console, which uses it.
- **The design site**: `docs/`, at https://design.mementoit.no behind Entra.

## Installing it in an app

A git dependency pinned to a tag; the package ships source, the app compiles it.

```sh
pnpm add github:Memento-IT/design#v0.2.1
pnpm add openvue tailwindcss tw-animate-css vue
```

```css
/* the app's stylesheet */
@import 'tailwindcss';
@import 'tw-animate-css';
@import '@memento/ui/theme.css';
@source '../node_modules/@memento/ui/src';
```

```ts
// main.ts: OpenVue gives the behaviour, unstyled; overlays stack on the kit's scale.
import OpenVue from 'openvue/config';
app.use(OpenVue, { unstyled: true, ripple: false, zIndex: { modal: 50, overlay: 60, menu: 60, tooltip: 70 } });
```

```vue
<script setup lang="ts">
import { Button } from '@memento/ui/button';
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from '@memento/ui/dialog';
</script>
```

One subpath per component folder in `src/components/`; `@memento/ui` itself has the helpers
(`cn`, `useTheme`, `configureTheme`, `themeScript`, `useFloating`, `Slot`).

## Another company's theme

The kit's look is three variables: `--brand-hue`, `--brand-chroma`, `--brand-primary` (see
`src/styles/theme.css`). A company's design repo sets its own after `theme.css`; Memento IT's are
the defaults.

## Commands

```sh
pnpm install
pnpm check        # lint + typecheck + tests
pnpm docs:dev     # the site on http://localhost:5393
pnpm tokens       # after editing profil/tokens.json
```

A release is a tag (`v0.2.0`) and a line in `CHANGELOG.md`; apps move their pin.
