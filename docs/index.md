---
title: Memento IT design
description: The brand profile and the @memento/ui kit in one place, each part shown working.
---

<script setup>
import HomeHero from "./demos/HomeHero.vue";
import HomeParts from "./demos/HomeParts.vue";
</script>

<Demo>
  <HomeHero />
</Demo>

This is how Memento IT looks, on paper and on screen: the logo, the colours and the type, and the
components its apps are built from.

## Who it is for

- **Anyone making something branded**: a presentation, a proposal, a post. Start with the
  [profile](./profile/logo.html): the files and codes are ready to copy, and each page says the
  few rules that keep them right.
- **Developers building a Memento IT app**: start with [Install](./foundations/install.html), then
  the [components](./components/index.html). Each one is shown working, with when to use it; the
  code is in a fold at the end of its page.

## The three parts

<HomeParts class="not-doc" />

::: details For developers

The site is VitePress, in `docs/` of [Memento-IT/design](https://github.com/Memento-IT/design),
built with the kit itself: its pages run in a theme made of the kit's parts, and every example is
a Vue file that imports `@memento/ui` as an app does. `pnpm docs:dev` serves it on port 5393. A
change to a component updates its page in the same pull request.

:::
