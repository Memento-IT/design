# design (@memento/ui) — agent notes

Memento IT's brand profile (`profil/`, `logo/`, `fonts/`), the Vue component kit (`src/`) and the
design site (`docs/`). The README says what each part is and how an app installs it.

It started from `Dr-Wade/starter` and kept the tooling (Node and pnpm versions, the lint config,
the PR check, `atlas.json`), but it is a single source package with a static site: no API,
database or worker, as `aadalen-design` (Ådalen's, the first of these repos). Stack and CI
conventions are otherwise the handbook's (`~/repos/handbook`).

One thing deploys: **the design site**, at `design.mementoit.no` behind Entra (Memento IT's
tenant). Dokploy (tombre, project *MementoIT*, app «Design») builds the `Dockerfile` from `main` on
every push: **a push to `main` publishes the site**. Apps take the kit by tag, so it reaches no app.

## Who uses it

| Consumer | Takes | Since |
| --- | --- | --- |
| Atlas (`Memento-IT/atlas`, `apps/console`) | the kit, `theme.css`, `useTheme` | 0.1.0 |
| TIM (`Dr-Wade/tt-time-tracker`, `services/client`) | the kit and `theme.css` under its own tokens (its brand per organisation), inside an app that ran OpenVue styled while it moved | 0.2.0 |

## Rules

- **The kit came from Atlas' console** and is now its source: a change to a component is made
  here, released by tag, and Atlas moves its pin. Atlas keeps no copy.
- **OpenVue gives the behaviour, unstyled; the classes give the look.** Every wrapper passes its
  classes through `pt`. Data controls take OpenVue's style of API (`DropdownMenu :items`,
  `Select :options`, `Command :groups`, `Breadcrumb :items`); layout parts are compositional
  (`Dialog`/`DialogContent`/…). `Slot` (`src/lib/slot.ts`) gives `as-child`.
- **Placement and stacking have one place each**: `useFloating` (`src/lib/floating.ts`, on
  @floating-ui/dom) for anything that floats, the `--z-*` scale in `theme.css` (and the app's
  OpenVue `zIndex`) for stacking. Never a bare `z-50` on an overlay.
- **Colours are tokens**, never typed in place (ESLint's `ui` block fails on a raw colour). A
  company's brand is `--brand-hue`, `--brand-chroma`, `--brand-primary`; every lightness in
  `theme.css` is tuned for WCAG AA, so a theme changes hue and chroma, never lightness.
- **`profil/tokens.json` is the source** of the brand; `profil/tokens.css` is generated
  (`pnpm tokens`) and `test/tokens.spec.ts` fails when it, or `theme.css`'s defaults, drift.
- **Nothing app-specific**: no app's routes, stores, API or words. A component's words come in as
  props or slots.
- **A component change updates its page on the site** in the same PR (`docs/`). How the pages
  are written (the picture first, plain rules, code in a «For developers» fold): `docs/WRITING.md`.

## Commands

```sh
pnpm check        # lint + typecheck + tests, before every commit
pnpm docs:dev     # the site, http://localhost:5393
pnpm docs:build   # what the deploy runs
pnpm test:gates   # after docs:build: axe on every page, light and dark, desktop and 390 px
pnpm tokens       # regenerate profil/tokens.css
```
