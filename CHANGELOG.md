# Changelog

## Unreleased

- The design site: a page per component with live demos, the profile (logo, colours, type), the
  foundations and the layout conventions, search, light and dark; `pnpm test:gates` runs axe on it.
- `--destructive` is darker (0.58 in both themes): white on the destructive button was under AA.
- `Command`: a row's accessible name has its label and shortcut as the row shows them (WCAG 2.5.3).

## 0.1.0 (2026-12-11)

- The kit extracted from Atlas' console (`Memento-IT/atlas#522`): every component on OpenVue
  unstyled, Memento IT's brand as the default theme (`--brand-hue: 256`).
