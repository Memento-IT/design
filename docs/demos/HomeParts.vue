<script setup lang="ts">
import { BookOpen, Boxes, Palette } from "lucide-vue-next";
import { withBase } from "vitepress";

const PARTS = [
    {
        icon: Palette,
        title: "The profile",
        text: "The logo, the colours and the type, with their codes and files to download. For anything branded: slides, documents, posts, signs.",
        links: [["Logo", "/profile/logo.html"], ["Colours", "/profile/colours.html"], ["Typography", "/profile/typography.html"]]
    },
    {
        icon: Boxes,
        title: "The kit",
        text: "@memento/ui: thirty Vue components and the tokens they are drawn with, the same ones Atlas' console runs on. For developers.",
        links: [["Install", "/foundations/install.html"], ["Components", "/components/index.html"], ["Tokens", "/foundations/tokens.html"]]
    },
    {
        icon: BookOpen,
        title: "The rules",
        text: "How a page is laid out and what colour means, so every app reads alike, whoever built it.",
        links: [["Page layout", "/patterns/layout.html"], ["What colour means", "/profile/colours.html#what-colour-means-in-the-apps"], ["Light and dark", "/foundations/light-and-dark.html"]]
    }
];
</script>

<template>
  <div class="grid gap-4 md:grid-cols-3">
    <section
      v-for="part in PARTS"
      :key="part.title"
      class="flex flex-col gap-2 rounded-xl border border-border bg-card p-4"
    >
      <h3 class="m-0 flex items-center gap-2 text-sm">
        <component
          :is="part.icon"
          aria-hidden="true"
          class="size-4 text-muted-foreground"
        />
        {{ part.title }}
      </h3>
      <p class="m-0 flex-1 text-sm text-muted-foreground">
        {{ part.text }}
      </p>
      <ul class="m-0 flex list-none flex-wrap gap-x-3 gap-y-1 p-0 text-sm">
        <li
          v-for="[label, link] in part.links"
          :key="link"
        >
          <a
            class="text-link underline-offset-4 hover:underline"
            :href="withBase(link!)"
          >{{ label }}</a>
        </li>
      </ul>
    </section>
  </div>
</template>
