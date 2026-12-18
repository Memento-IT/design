---
title: Page layout
description: The conventions every page follows, so all the apps read alike. Attention is earned; structure is felt rather than drawn.
---

<script setup>
import PatternDetailPage from "./demos/PatternDetailPage.vue";
import PatternListPage from "./demos/PatternListPage.vue";
</script>

The pages sit in a frame: the menu on the frame's colour, the page an inset panel beside it, as
on this site. Inside, two kinds of page cover almost everything: a page about one thing, and a
list of things.

## The frame

The menu is the [Sidebar](../components/sidebar.html): a column on the frame's colour on a
desktop, a panel from the left on a phone, behind a menu button in the page's top bar. The page
is set into the frame beside it, with a hairline and rounded corners; on a phone it fills the
screen. Every page starts with the header below, inside that panel.

A short task from a page (a note, a rename, a person to pick) opens in front of it, as a sheet
from the bottom on a phone and a dialog on a desktop: the
[Responsive dialog](../components/responsive-dialog.html).

## A page about one thing

<Demo>
  <PatternDetailPage />
</Demo>

**The header.** The title, a one-line lead under it, and the page's actions on the right
([Page header](../components/page-header.html)). On a desktop there is no back link: the top bar's
trail is the way back. A phone gets one.

**Its state, under the title.** A server, a ticket, a report: what state it is in is a row of
small grey labels over quiet values ([Property list](../components/property-list.html)), not a
sentence of badges and links.

**Callouts are neutral.** A warning, an error or a note is a plain box like the page; its mark
carries the colour ([Callout](../components/callout.html)). A tinted box only in a confirm step,
where the stakes are the point ([Alert dialog](../components/alert-dialog.html)).

## A list of things

<Demo>
  <PatternListPage />
</Demo>

**The same header.** Its title, its line and its main action, as on every page.

**Rows with a hairline between them.** No box around the list, and no tinted band behind a
group. A dense list without its rules loses its rows, so they are kept, softened. Columns the
reader compares keep their labels, still without a box ([Table](../components/table.html)). A
settings form's grouped [card](../components/card.html) is a form, not a list.

**A row's columns.** Values that repeat from row to row go in fixed-width columns on the right,
so they line up down the list. At most one visible action per row: a small outlined button, in
a column of its own that is always the last, so a button of varying width never shifts the
columns before it.

## Headings

- The page title is the only large heading.
- A section's heading is a step above the body, no more.
- A group's header in a list, and the labels in a side column, are smaller and grey: they label;
  the rows are what is read.

## Loading and failing

A list shows its shape while it loads, says what failed and offers to try again when it could not
load, and says it is empty when it is: [Loading and errors](./loading-and-errors.html).

## Status

- A status is a mark and a word: «Backing up», «Failed», never a colour alone.
- Blue is the product at work, orange waits on you, red is broken. Done and fine are grey.
- Where the word is beside the mark, the mark is decoration: a screen reader hears the word once.

<div class="tips">

::: tip Do
- One primary action per page, in the header.
- Line up what repeats: times, sizes and counts in their own columns.
:::

::: danger Don't
- A card around every list.
- Several buttons in a row, or a button that moves the columns.
:::

</div>

::: details For developers

These conventions are the header comment of `src/styles/theme.css`. The parts:

- The frame: `SidebarProvider`, `Sidebar` and its parts, `SidebarInset` around the top bar and
  the `main`; `SidebarTrigger` in the top bar for a phone.

- The header: `PageHeader` (`title`, `lead`, `back` for phones, the actions in its default
  slot, the state in its `below` slot).
- The state: `PropertyList` / `Property`.
- Callouts: `Callout` (`status`) or `Alert` (`variant`), both neutral.
- Lists: the `rows` utility on the list element (`ul.rows`, `div.rows`) draws the hairline
  between children; `ListSection` for a folding group with a count; `ListRow` for a standard row.
- Status: `StatusDot` with `decorative` when its word is beside it.

<<< ./demos/PatternDetailPage.vue

<<< ./demos/PatternListPage.vue

:::
