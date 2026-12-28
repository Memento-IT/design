# Changelog

## 0.4.4 (unreleased)

**Changed**

- `Field`: the hint is under the control, before the error, no longer between the label and the
  control. In a row of two fields, one with a hint pushed its control below its neighbour's; the
  labels now share a line and so do the controls. The `meta` slot moves with the hint. A settings
  row (`horizontal`) keeps both with the label, on the left.

## 0.4.3 (2026-12-25)

**Changed**

- `TabBar` is white: the card's colour at 90 % (`bg-card/90`, its hairline `border-border`), no
  longer the desktop sidebar's grey. Every phone app on the kit had a light grey bar between a
  grey page and the white chrome around it (the status bar, the browser's bars, Android's
  navigation), a third shade that matched neither, and it ran into the home indicator's zone. The
  dark theme keeps the sidebar's near black (`dark:bg-sidebar/95`), darker than the page like the
  system bars there; the card's dark grey would have been lighter than the page.

## 0.4.2 (2026-12-22)

**Fixed**

- `FloatingAction` folds and opens smoothly. Its width switched to `w-14` at once (a width cannot
  ease from `auto`) while its word eased a `max-width` toward 16rem, a ceiling it never reached, so
  the word spent half the time standing still and then jumped. The padding is now constant and the
  word sits in a grid column that eases between `0fr` and `1fr`: the button follows the word's
  own width. And it folds after a run of 24 px one way (`FOLD_TRAVEL`), not after any 4 px event:
  the small last steps of a momentum scroll, and iOS's rubber band at the end of a list, flipped it
  back and forth. `foldOnScroll(top, start, folded)` now takes where the run started, which the new
  `scrollRun(run, top, max)` follows for one scrolling box.

## 0.4.1 (2026-12-22)

**Fixed**

- `SegmentedControl`, inline (not `fluid`): every option is as wide as its word again. 0.4.0 let
  a word truncate, for a fluid band, which made an option's smallest width its padding: the
  options' equal share of a band as wide as they are then cut every word longer than the average
  («Month» and «Week» beside «Year», «CSV» beside «PDF», a status with its count). An inline option
  no longer flexes (`flex-none`); a fluid band still shares its width, each word truncating in its
  share. The site's gates check that no inline option's word is cut.

## 0.4.0 (2026-12-22)

The shared pieces of the forms-and-feedback standard, from what worked best in Playout and Atlas,
so every app has one of each.

**New parts**

- `ErrorSummary` (`@memento/ui/error-summary`): a refused form's errors at its top, each a link
  that puts the focus in its field, opening a closed `<details>` around it first. It takes
  `{ id, label, message }` per error (the `Field`'s id) and knows no form library. A new list takes
  the focus, which is the refusal's one announcement (a group named by its heading). `title`
  (locale `memento.errorSummary`), `description`, `headingLevel`, `autofocus`, `focus()`.
  `focusField(id)` is exported. It replaces Playout's `VErrorSummary` and Atlas' settings
  `ErrorSummary`; the settings-form pattern uses it.
- `notify` (`@memento/ui/sonner`): one toast behaviour on vue-sonner. `notify.success`, `.info`,
  `.warning`, `.error` (`description`, `id`, `action`, `undo`, `undoLabel`, `testId`) and
  `notify.dismiss(id?)`. An error or a warning stays until closed; a success or an info leaves
  after 5 s, 10 s with an `undo`; the same message refreshes the toast on screen (read again, its
  time restarted) instead of stacking; at most 4, the oldest that leaves by itself going first.
  `undo` gives an Undo button and a bar counting its time down. `NOTIFY_LIMIT`,
  `NOTIFY_DURATION`, `NOTIFY_UNDO_DURATION`, and `announce(text, politeness)`.
  Atlas' `showNotice` maps onto it with `id: "notice"`.
- `UndoNotice` (`@memento/ui/undo-notice`): «Done. Undo» in the page, above the list a row left,
  with a bar that counts down its 10 s and stops while the pointer or the focus is on it. A polite
  live region that stays in the page. Playout's `VUndoNotice`, without `floating` (that is
  `notify`'s Undo toast).

**Changed parts**

- `Toaster`: 4 toasts visible and 5 s by default, as `notify`; `undoLabel` and `closeLabel`
  (locale `memento.undo`, `aria.close`). Every toast is read from two live regions it keeps in the
  page, errors assertively, and vue-sonner's own region is turned off: an app that announced its
  toasts from its own regions drops that, or they are read twice. The clock stops while the focus
  is in the stack, not only under the pointer (vue-sonner does not). The action button is 24 px
  tall at least (it was 23), 44 px to a finger.
- **The focus ring** is a 2 px outline in `--ring`, 2 px off the control's edge (`focus-ring`, or
  `focus-ring-inset` inside it), on every action control: it was a box-shadow on the edge, barely
  visible on a solid primary button (violet on violet under Playout's theme). `--ring` is 3:1 on
  every surface in both themes (tested), for WCAG 2.2's focus appearance. Text fields keep their
  ring. An app's own control can take the class.
- The ✕ that empties a `Select` or a `MultiSelect`, and a small `DatePicker`'s calendar button,
  are 24 px (they were 20 px with a mouse: WCAG 2.5.8).
- `SegmentedControl` draws its options regular and the picked one medium: five medium words in a
  toolbar outweighed the page's title, and only the raised option marked the pick. Each word holds
  its picked width, so moving the pick no longer pushes the other options along an inline band.
  `SegmentedLabel` (exported) is that word; a custom `#option` slot wraps its word in one.

**Fixed**

- A busy `Button` (`loading`) keeps its label as its accessible name. Since 0.2.4 the label was
  hidden with `visibility: hidden`, which left the button nameless while busy (axe's
  `button-name`); Atlas and TIM can drop any `aria-label` added for it.

**Site**

- Pages for Error summary and Undo notice; the toast page states the rules (a success only when
  the page does not show the result) and the Button page the focus ring. The UI gates run axe on
  WCAG 2.2 AA (target size included), open a busy button, toasts, a refused form and an undo
  notice, and check the focus ring on every button variant in light and dark, under Memento IT's
  colours and Playout's.

## 0.3.3 (2026-12-19)

- `FloatingAction` (`@memento/ui/floating-action`): a list page's «add» on a phone, floating
  above the `TabBar` with its word, folding to its icon while the page scrolls down (the window or
  a box of its own) and hiding while a text field has the focus. Not drawn from its `breakpoint`
  up (768 px by default), where the page header holds the action; it keeps its height at the end
  of the content so the last row scrolls clear.
- `Button` is drawn 44 px tall on a coarse pointer, at every size but `xs` (a 44 px square for the
  icon sizes), as the fields already were: a search beside its «Filtres» button, a period field
  beside its actions, are one height on a phone. It was drawn at 28 or 32 px with only an
  invisible 44 px hit area. `sm` takes 14 px text there. The `ResponsiveDialog` and `Dialog` ✕ grow
  with it (ghost, so only its pressed state shows the room).
- `Button variant="link"` is as tall as its text at every size: the size's height and padding
  (`h-8 px-3` by default) won over the variant's `h-auto px-0`.
- `ResponsiveDialog`'s and `SheetBody`'s scrolling body has 4 px of room at its top (`pt-1`,
  taken off the `ResponsiveDialog` header's bottom padding, so the spacing holds): a scroll box
  clips at its edge, and a field first in the body (a picker's search) lost the top of its border
  and of its focus ring.

## 0.3.2 (2026-12-18)

What moving TIM's sign-in fields, budget bars and dialogs onto the kit asked of it:

- `Input` `#leading`: a decorative mark at the field's start; the input sits in a box and keeps
  its attributes and `class`.
- `@memento/ui/sonner` re-exports vue-sonner's `toast` (and `ExternalToast`): an app raises a
  toast without depending on vue-sonner.
- `ResponsiveDialog` `size` (`sm` · `md` · `lg` · `xl`, 26/32/42/56rem up to the window): the
  desktop dialog's and side sheet's width (the side sheet's default is now 32rem); the phone's
  sheet stays full width; `data-size` on the panel. `dismissable: false`: no ✕ and no grab handle,
  Escape, the backdrop and a drag do nothing, `handleBackButton()` takes the press without
  closing; only the footer's `close` or `v-model:open` end it. `returnFocus`: where the focus goes
  on close instead of the opener (one deleted from the panel), only when it would be lost.
- `TabBarItem` `countLabel`: what the count is, read in place of the bare number.
- `Progress` `tone="success"` (green), for an app that tints its statuses (a budget within bounds).

## 0.3.1 (2026-12-18)

What TIM's move onto the kit asked of it next:

- `Badge` `soft`: a tinted pill with a dot in the variant's colour, for an app that tints its
  statuses (TIM); `success` is green there. `badgeSoftVariants` is exported. New tokens
  `--success-soft`, `--warning-soft`, `--info-soft`, `--destructive-soft` (14% on the card, the
  word AA on it in both themes).
- `Progress` `tone`: `warning` (orange) or `destructive` (red) for a bar that asks something of
  the reader or has gone past its end (a budget).
- `identityColor(name)` (`@memento/ui/avatar`): a thing's identity as a solid colour for a mark
  with no text (a dot, a bar), its `hueOf` hue at the theme's `--identity-l` / `--identity-c`, 3:1
  on the card at every hue in both themes.
- `EmptyTitle` takes a compact `Empty`'s size from the Empty itself, merged with its own classes:
  a caller's size now wins (the old selector outranked it).

## 0.3.0 (2026-12-18)

What a full design audit found missing, and what TIM's move onto the kit needs.

**Breaking**

- `ListSection` and the new `PageHeader` set no outer margin: the page's column spaces them
  (`flex flex-col gap-5`). `ListSection` had `mb-6`.
- `TableRow` tints on hover only when `interactive` (or `data-state="selected"`): plain rows stay
  still. Rows that open something add `interactive`.
- The Atlas mark's `--logo-from`, `--logo-to`, `--logo-mark` leave `theme.css`: the app defines them.
- Inter leads `--font-sans`, so Apple devices show the brand's face too (it was the system's).

**New parts**

- `Field`: a label, a hint and an error tied to one control by id; the slot hands `{ id, labelId,
  describedBy, invalid, required }`. `orientation="horizontal"` is a settings row (a container
  query stacks it when narrow). `required` shows a quiet «required».
- `SearchInput`: a magnifier, a named ✕ that empties the field and returns the focus, Escape
  empties a field with text and passes through on an empty one; `size`, `loading`, `invalid`.
- `RadioGroup`: one choice out of a few, on OpenVue's RadioButtonGroup; native radios over drawn
  circles (3:1 edge), `:options` with descriptions, `orientation`, `invalid`, `required`.
- `Collapsible` (`Collapsible`, `CollapsibleTrigger`, `CollapsibleContent`) and `Accordion`
  (`Accordion`, `AccordionItem`, `AccordionTrigger`, `AccordionContent`, on OpenVue's Accordion):
  folds that move over `--motion-base`, `inert` while closed. `ListSection` folds the same way.
- `Spinner` (`role="status"`, `size`, `tone`, `decorative`; keeps turning, slower, under reduced
  motion) and `Progress` (`value` or indeterminate, `max`, `show-value`, `size`).
- `PageHeader`: the page's `h1`, a one-line `lead`, its actions on the right, `back` for phones,
  `below` for a `PropertyList`. The Page layout pattern uses it.
- `ErrorState`: what a list or a page shows when it failed to load, `block` or `inline`, with a
  retry button (`retrying`) when a `retry` listener is bound.
- `Card` (`CardHeader`, `CardTitle`, `CardDescription`, `CardAction`, `CardContent`,
  `CardFooter`) and `Stat` (a figure with its label, `delta` and `trend` read in words, grey by
  default, `tone` for a change that is a problem, `emphasis`).
- `ResponsiveDialog`: a bottom sheet on a phone, a dialog (or a side sheet) from `breakpoint` up,
  one API. `before-close` is asked by every way out; `useResponsiveDialog()` pushes panels with a
  back button; `handleBackButton()` for Android's back.
- `Sidebar`: `SidebarProvider`, `Sidebar` (a column from `md` up, the kit's sheet below),
  `SidebarHeader`, `SidebarContent`, `SidebarGroup`, `SidebarGroupLabel`, `SidebarMenu`,
  `SidebarMenuItem`, `SidebarMenuButton` (`active`, `count`), `SidebarFooter`, `SidebarTrigger`,
  `SidebarInset`, `useSidebar()`.
- `TabBar` and `TabBarItem`: a phone's tab bar (fixed, `--z-tabbar`, the safe area, hidden from
  `md` up), a count in orange for what waits on the reader; `pb-tabbar` keeps a page clear of it.
- `Pagination`: `v-model:page`, `total`, `page-size`, first and last always, gaps, `show-range`;
  previous, «Page 3 of 11» and next on a phone. `paginationItems()` is exported.
- `Avatar` and `AvatarGroup`: a person's round picture or initials on the `.monogram` tint (AA at
  every hue); `hueOf(text)` gives a name its stable hue, for avatars and monograms alike.

**Changed parts**

- `TableHead`: `scope="col"`, `sortable` and `sort` (a button the size of the cell, `aria-sort`,
  emits `sort`), `align`; `TableCell` `align`. A `Table` that scrolls sideways is a named,
  focusable region (`label`).
- `ListRow`: a focus ring, not only the hover tint.
- `Checkbox`: a dash on a filled box when indeterminate; `--control-edge`; `invalid`.
- `Switch`: `--control-edge` when off; `invalid`. `NativeSelect`: `invalid`, `size`.
  `Input`: `size`. `Button`: `lg` and `icon-lg`.
- `Empty`: `size="sm"`, the compact form. `EmptyTitle` is a heading (`as`, default `h2`).
- `Alert`: the control radius, as `Callout`.
- `Command`: a shortcut's keys read apart («G S»), in the row and its name.
- The toast's ✕ has a 44px touch area.

**Tokens and helpers**

- `--control-edge`: the 3:1 edge of a checkbox, a radio, a switch that is off (WCAG 1.4.11);
  `--input` stays the calm edge of a text field.
- `--neutral-hue`: the hue the greys lean to, the brand's by default; a warm brand may set it apart.
- `--motion-fast` (150ms), `--motion-base` (200ms), `--motion-drawer-in` / `-out` (400 / 300ms).
- The kit's own words come from the app's OpenVue locale: OpenVue's keys where it has the word,
  `memento.*` for the rest (StatusDot, ThemeToggle, Combobox, FileUpload and every new part), else
  English. `useLocaleWord` takes a dotted path of any depth and follows a replaced locale;
  `fillWord` fills `{0}`. Foundations → Words lists every key.
- `installKeyboardInset()` (`@memento/ui`) keeps `--kb`, the on-screen keyboard's height.
- Tests for the 16 parts that had none.

**Site**

- Patterns: A settings form, Loading and errors. Foundations: Words. Components: a Page structure
  section.

## 0.2.5 (2026-12-18)

What telling Atlas's repos apart at a glance asked of the kit:

- `.monogram`'s tint is a clear, soft colour of each hue (Linear's project colours), no longer a
  grey that barely leans to it: chroma 0.032 / 0.07 (tile / letters) in light, 0.045 / 0.085 in
  dark, at the same lightnesses. Under half the status colours' chroma, so no tile reads as a
  status; the letters stay AA on their tile at every hue, inside sRGB (`test/theme.spec.ts`).
- `Monogram` (`@memento/ui/monogram`): the square at the start of a row, on its own. `text` (the
  initials, or a name to take its first two letters from), `hue`, `src` (the thing's logo,
  `object-contain` on a neutral grey; the tinted initials if it fails to load), `size` (`default`
  28 px, `sm` 20 px), `label` (otherwise `aria-hidden`), `class`; the default slot replaces the
  initials.
- `ListRow` draws its monogram with `Monogram` and takes `monogramSrc`, an image in the square
  instead of the initials. Without it a row renders as before.
- `Button` swallows a press while `loading` through a native listener on its root, not a Vue
  `@click.capture`: Vue skipped the app's own `@click` behind it when the clock does not move
  between mount and press (a test's frozen `Date`), so every press did nothing there.


## 0.2.4 (2026-12-18)

What TIM's drawers found:

- The backdrop sets the page back instead of putting it out: `--scrim` is 40% black (was 80%), and
  behind a sheet from the side `--scrim-beside`, 20% (`bg-scrim-beside`): that sheet is read against
  the page beside it.
- A sheet slides 400 ms in and 300 ms out (was 300 / 200): `ease-drawer` does most of its travel
  in its first fifth, so it landed in four frames and crept, and left too fast to be seen leaving.
  Its backdrop fades on the same curve and times, where a 150 ms `ease` had it dark before the panel
  arrived and gone before it left; a dialog's backdrop fades over the dialog's 200 ms.
- Under reduced motion a dialog, a sheet and their backdrops fade in place over 200 ms
  (`data-reduced-motion="fade"`), instead of appearing and vanishing in one frame.
- The ✕ of `DialogContent`, `DialogScrollContent` and `SheetContent` is the ghost icon button
  (32 px, was a bare 16 px glyph) with a 44 px hit area under a mouse too.
- `SheetTitle` is `text-lg`, the dialog title's size (it was the body's).
- `--muted` is deeper (9%, was 4%; 8% in dark, was 5%): the segmented control's and the tabs'
  track, whose white pill is the only sign of the option picked, stood 1.07:1 off a white card.

What porting Playout onto the kit found missing:

- `MultiSelect` (`@memento/ui/multi-select`), on OpenVue's MultiSelect: `Select`'s box and list
  with a box to tick on each row; `v-model` an array, the picks shown as chips (`max-chips`, then
  «+N») or a count (`display="count"`, `selected-label`), `filter`, `clearable`, `invalid`, a field's
  height and 16 px text on a touch screen.
- An Escape that closes a `DialogContent`, `DialogScrollContent`, `SheetContent` or
  `AlertDialogContent` is marked handled (`preventDefault`), so an app's own Escape on the window
  can stand back (`defaultPrevented`). The popover, menu, tooltip, date picker and combobox already
  did.
- `Select` (and `MultiSelect`) leave Escape alone while closed: it reaches the dialog around (which
  closes) or the app, instead of being swallowed. Open, it closes the list only, marked handled.
- `Select`'s open list no longer has `aria-hidden` stops in the Tab order (axe's serious
  aria-hidden-focus); the site's gates check it open. Its ✕ sits by the chevron in a box wider than
  its text (`w-full`).
- Reduced motion leaves `data-keep-motion` and everything inside it alone: where the motion is the
  content (a broadcast's graphics), an app can keep it.
- `DatePicker` keeps a typed text that is not a date it can take (31/02/2027) when the field is
  left, marks it `aria-invalid` and emits `update:invalid` (`v-model:invalid`), instead of putting
  the last date back without a word. `calendarLocale(tag)` and `useCalendarLocale(tag)` give
  OpenVue's calendar its month and day names, first day of the week and date format in a language,
  from `Intl` (`nb`: «desember», Monday first, `dd.mm.yy`).
- `AlertDialogAction` waits for a `@click` that returns a promise: the button is busy, Escape and
  the cancel do nothing, it closes once the promise resolves and stays open if it rejects. It takes
  `variant`. `useConfirm()` takes an `action` that the dialog waits for the same way.
- `Button`'s `loading` is `aria-disabled` and `aria-busy`, not native `disabled`: the focus stays on
  the button, a press is swallowed (no `@click`, link or submit), and the spinner sits over the
  hidden label, so the size holds.

## 0.2.3 (2026-12-15)

What moving FilmStudio onto the kit asked of it:

- `Breadcrumb` is named in the app's language: `label`, else the app's OpenVue locale
  (`aria.breadcrumb`), else «Breadcrumb» as before.
- `Tabs` takes `lazy` (default `true`, as before); `:lazy="false"` keeps every panel mounted and
  hides the closed ones, so a panel holding a draft keeps it while another tab is open.

## 0.2.2 (2026-12-12)

- The 2026 logo pack: new drawings under the same file names (the white is the head alone, without
  its disc; the marks are taller than wide), the pack's framed versions (`*-on-white`, `*-on-blue`)
  and its favicons on the site.
- Clear space is 0.45 of the logo's height (half the mark's width), as the pack's framed files
  have it, not a quarter.

## 0.2.1 (2026-12-12)

What moving TIM onto 0.2 asked of the kit:

- `Input` and `Textarea` take `null` (a nullable field from an API) and show it empty, never as the
  text "null"; both take `invalid`.
- `Select`: `invalid` (on the combobox), `clearable` (a ✕ while something is picked, and Delete or
  Backspace on the closed box, emptying it to `null`) with `clear-label`; on a touch screen the box
  is a field's height (44 px) and 16 px text on a phone, at either size.
- `DialogContent` takes `dismissable` (`false`: no Escape, no press outside, no ✕, as `SheetContent`)
  and emits `closeAutoFocus`, as `DialogScrollContent` now does too.
- The ✕ of `DialogContent`, `DialogScrollContent` and `SheetContent` is named by `close-label`, by
  default the app's OpenVue locale (`aria.close`) instead of English "Close"; `Select`'s ✕ reads its
  `clear`. `useLocaleWord` (`src/lib/locale.ts`) is the one place that lookup lives.
- `PasswordInput` has a `#leading` slot: a mark at the field's start (a lock).

## 0.2.0 (2026-12-12)

- Every wrapper asks OpenVue for its unstyled mode itself, so the kit works in an app that still
  runs OpenVue styled (a preset) while it moves over; `src/styled-host.test.ts` fails on any
  OpenVue class. `Button` no longer renders a second OpenVue Button inside itself (`as="button"`
  resolved to the component).
- `DatePicker` (`@memento/ui/date-picker`), on OpenVue's DatePicker: a date field drawn as `Input`
  with a calendar button, and its calendar under it (`useFloating`); a day, a month (`view="month"`),
  a year, a period (`selection-mode="range"`), a time (`time-only`) or the calendar alone (`inline`).
  Escape closes it and nothing else; it opens on a press, not on focus.
- `NumberInput` (`@memento/ui/number-input`), on OpenVue's InputNumber: a number field drawn like
  `Input`, tabular figures, `align`, a currency or a suffix, optional minus/plus buttons (greyed at
  `min`/`max`, a finger's press does not open the keyboard). `v-model` is a `number` or `null`; the
  phone's pad is `decimal` unless `max-fraction-digits` is 0.
- `PasswordInput` (`@memento/ui/password-input`), on OpenVue's Password: a show/hide toggle that
  keeps the focus in the field, and with `feedback` an inline strength meter (weak red, medium
  orange, strong grey) instead of OpenVue's floating panel. Words from the app's OpenVue locale or
  props.
- `SegmentedControl` (`@memento/ui/segmented-control`): two to five options side by side, one
  picked, on OpenVue's SelectButton with the tabs' look. A radio group (one Tab stop, arrows move
  and pick); `options`, `v-model`, `default-value`, `allow-empty` (off), `fluid`, `size`,
  `disabled`, `#option`.
- `Combobox` (`@memento/ui/combobox`): a field to type into to find one item in a long list, on
  OpenVue's AutoComplete with `Select`'s list. `v-model` is the value (typed text is a search); it
  filters `options` (or groups) itself, ignoring case and accents, or leaves it to `@search`;
  leaving the field puts back the picked item over a text that names nothing; Escape leaves a
  surrounding sheet open; `dropdown`, `clearable`, `empty-message`, `#leading` (a mark in the list
  and the field), `#option`. The site's gates check it open.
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

