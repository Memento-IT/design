# Changelog

## 0.2.0 (unreleased)

- `FileUpload` (`@memento/ui/file-upload`): a button or a drop zone that hands the app the picked
  or dropped files (`@select`); it checks `accept`, `max-file-size` and one file against several,
  and reports the refused ones with their reason (`@reject`). `loading` while the app sends.
- `ConfirmHost` and `useConfirm()` (`@memento/ui/confirm`): the alert dialog asked from code,
  `await confirm({ title, confirmLabel, destructive })` resolving `true` or `false`; questions
  queue, the focus goes back to what had it.
- `SheetContent side="bottom"` is a phone's sheet: rounded top, a grab handle, at most 92dvh, the
  safe-area inset, and drag to dismiss from the handle or the header. New `SheetBody` (the
  scrolling middle) and `dismissable` (`false`: only the app closes it).

## 0.1.3 (2026-12-11)

- `.monogram` is the kit's: `ListRow`'s `hue` works without app CSS (an app that defined it, such
  as Atlas' console, drops its copy).
- Toasts take the kit's font and the toast layer of the stacking scale, and colour their icons by
  the colour rule (error red, warning orange, info and loading blue, success grey).
- `DialogScrollContent`'s backdrop is the `scrim` token; every panel is on the stacking scale (no
  bare `z-50` left).
- The design site: a page per component with live demos, the profile (logo, colours, type), the
  foundations and the layout conventions, search, light and dark; `pnpm test:gates` runs axe on it.
- `--destructive` is darker (0.58 in both themes): white on the destructive button was under AA.
- `Command`: a row's accessible name has its label and shortcut as the row shows them (WCAG 2.5.3).

## 0.1.2 (2026-12-11)

- Fix: 0.1.0's lint auto-fix had moved some elements' text onto lines of its own, which Vue renders
  as spaces (a breadcrumb read "Settings / Repositories"). The templates are back to Atlas' and
  ESLint no longer reflows element content.

## 0.1.1 (2026-12-11)

- `@memento/ui/vite`: `mementoUiOptimizeDeps` for an app's `vite.config.ts` (its list is tested against the kit's imports).

## 0.1.0 (2026-12-11)

- The kit extracted from Atlas' console (`Memento-IT/atlas#522`): every component on OpenVue
  unstyled, Memento IT's brand as the default theme (`--brand-hue: 256`).

