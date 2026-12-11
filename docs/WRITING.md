# Writing the design site

The site has two readers:

- **Marketing people** making something branded: a presentation, a post, a document, a sign. They
  need the logo, the colours and the type, ready to copy, and the few rules that keep them right.
  They do not know what a component, a prop or a token is, and should never need to.
- **Developers** building a Memento IT app. They need to see each part working, know when to use it,
  and then get the code.

Write so that both can use a page without reading all of it.

## The picture first

Every page and every section starts with the live example (`<Demo>`) or the image, right under
the heading, with at most one or two sentences before it. A reader sees what a thing is before
reading about it.

## Then the rules, short, in plain words

- **«When to use»**: one to three bullets, each a situation the reader recognises.
- **Do / Don't**: `::: tip Do` and `::: danger Don't`, side by side in a `<div class="tips">`, one
  or two bullets each. The rule that matters most, not every rule.
- No reasons longer than a clause.

Above the developers' fold: no prop names, class names, CSS variables, file paths or code words in
running text. Say "the blue button", "the grey caption", not `variant="default"` or
`--muted-foreground`. Component names (Callout, Select) are fine as headings: developers search
for them.

Short sentences. No history ("since 0.2.0", "Atlas used to"): that belongs in the code comments
and the changelog.

## Developers get a fold

Everything technical goes in one fold at the end of the page (or of a section):

```md
::: details For developers

The import, the props (a table: prop, type, what it does), the slots, the events, the gotchas,
and the demos' source:

<<< ./demos/ButtonVariants.vue

:::
```

## The colour rule

Every page keeps it, in words and in its examples: blue is the product at work and what you can
act with, orange waits on you, red is broken or urgent. Done and fine are grey, not green.

## Words

- English, plain, British spelling (colour, centre).
- Example data is Memento IT's world: an IT department for several companies. Servers, laptops,
  licences, tickets, backups, users («Ingrid Berg»), companies («Fjord Logistikk AS»).
- Never invent a rule. A rule comes from the profile (`profil/tokens.json`), the README, CLAUDE.md,
  the header of `src/styles/theme.css` or a component's own comment.

## A component change

A component change updates its page in the same pull request: its demo, its rules and its API.
