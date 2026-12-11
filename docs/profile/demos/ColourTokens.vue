<script setup lang="ts">
/**
 * The kit's colours by name, each drawn in the light theme and in the dark one side by side (the
 * `light` and `dark` classes pin a panel to a theme), with what it means.
 */
const GROUPS = [
    {
        label: "Surfaces",
        tokens: [
            ["sidebar", "The frame around the page: the menu's ground."],
            ["background", "The page, an inset panel in the frame."],
            ["card", "Cards, fields and the boxes of callouts: white in light, a step lighter in dark."],
            ["popover", "Menus, popovers and dialogs."],
            ["muted", "A quiet fill: a key, a skeleton, the tabs' track."],
            ["accent", "Hover and the selected row: a faint tint of the brand's blue."]
        ]
    },
    {
        label: "Text and lines",
        tokens: [
            ["foreground", "Text and headings."],
            ["muted-foreground", "Secondary text: captions, labels, done and idle."],
            ["link", "Links and blue text."],
            ["border", "Hairlines and the edges of cards."],
            ["input", "The edge of a field."],
            ["ring", "The focus ring."]
        ]
    },
    {
        label: "Meaning",
        tokens: [
            ["primary", "The one filled button of a page, a checked box, a switch that is on."],
            ["info", "The product at work: running, syncing, in progress."],
            ["warning", "Waits on you: an approval, a step only you can take."],
            ["destructive", "Broken or urgent, and actions that delete."],
            ["success", "Charts only, and the rare place a green tick is the content."]
        ]
    }
];
</script>

<template>
  <div class="flex flex-col gap-6">
    <section
      v-for="group in GROUPS"
      :key="group.label"
    >
      <h3 class="mb-2 text-xs font-medium text-muted-foreground">
        {{ group.label }}
      </h3>
      <div class="hidden grid-cols-[4rem_4rem_1fr] gap-3 pb-1 text-2xs text-muted-foreground sm:grid">
        <span>Light</span><span>Dark</span><span />
      </div>
      <ul class="rows m-0 list-none p-0">
        <li
          v-for="[name, meaning] in group.tokens"
          :key="name"
          class="grid grid-cols-[4rem_4rem_1fr] items-center gap-3 py-2"
        >
          <span class="light block rounded-md bg-background p-1 ring-1 ring-border">
            <span
              class="block h-7 rounded-sm ring-1 ring-border"
              :style="{ background: `var(--${name})` }"
            />
          </span>
          <span class="dark block rounded-md bg-background p-1 ring-1 ring-border">
            <span
              class="block h-7 rounded-sm ring-1 ring-border"
              :style="{ background: `var(--${name})` }"
            />
          </span>
          <span class="min-w-0">
            <code class="font-mono text-xs">{{ name }}</code>
            <span class="block text-xs text-muted-foreground">{{ meaning }}</span>
          </span>
        </li>
      </ul>
    </section>
  </div>
</template>
