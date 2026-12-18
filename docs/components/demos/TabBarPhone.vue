<script setup lang="ts">
import { TabBar, TabBarItem } from "@memento/ui/tab-bar";
import { House, LifeBuoy, Menu, Server } from "lucide-vue-next";
import { ref } from "vue";

/** In a phone-sized frame: on the site the bar sits in the frame, not at the foot of the window. */
const tab = ref("tickets");
const tabs = [
    { id: "home", label: "Home", icon: House },
    { id: "tickets", label: "Tickets", icon: LifeBuoy, count: 4 },
    { id: "servers", label: "Servers", icon: Server },
];
</script>

<template>
  <div class="relative mx-auto h-72 w-full max-w-[390px] overflow-hidden rounded-xl border border-border bg-background">
    <div class="p-4 text-sm text-muted-foreground">
      Fjord Logistikk AS · 4 tickets wait for you.
    </div>
    <TabBar
      class="absolute md:flex"
      label="Demo tabs"
    >
      <TabBarItem
        v-for="t in tabs"
        :key="t.id"
        :active="tab === t.id"
        :count="t.count"
        count-tone="warning"
        :href="`#${t.id}`"
        @click.prevent="tab = t.id"
      >
        <template #icon>
          <component :is="t.icon" />
        </template>
        {{ t.label }}
      </TabBarItem>
      <TabBarItem
        aria-expanded="false"
        as="button"
      >
        <template #icon>
          <Menu />
        </template>
        More
      </TabBarItem>
    </TabBar>
  </div>
</template>
