<script setup lang="ts">
import { FloatingAction } from "@memento/ui/floating-action";
import { TabBar, TabBarItem } from "@memento/ui/tab-bar";
import { House, LifeBuoy, Menu, Server } from "lucide-vue-next";
import { ref } from "vue";

/**
 * In a phone-sized frame that places what is fixed (its transform makes it the fixed parts' box):
 * scroll the list to see the action fold to its icon, and back up to open it.
 */
const added = ref(0);
const tickets = Array.from({ length: 14 }, (_, i) => ({
    id: 4210 + i,
    title: ["Printer offline", "VPN drops at night", "New laptop for Ola", "Mailbox full", "Teams camera"][i % 5]!,
    customer: ["Fjord Logistikk AS", "Nordlys Bygg", "Havbris Regnskap"][i % 3]!,
}));
</script>

<template>
  <div class="relative mx-auto h-96 w-full max-w-[390px] overflow-hidden rounded-xl border border-border bg-background [transform:translateZ(0)]">
    <div class="h-full overflow-y-auto pb-tabbar md:pb-14">
      <p class="px-4 pt-4 pb-2 text-sm text-muted-foreground">
        {{ tickets.length + added }} tickets
      </p>
      <ul class="divide-y divide-border">
        <li
          v-for="t in tickets"
          :key="t.id"
          class="px-4 py-3"
        >
          <p class="text-sm font-medium text-foreground">
            {{ t.title }}
          </p>
          <p class="text-xs text-muted-foreground">
            #{{ t.id }} · {{ t.customer }}
          </p>
        </li>
      </ul>
      <FloatingAction
        :breakpoint="false"
        label="New ticket"
        :teleport="false"
        @click="added++"
      />
    </div>
    <TabBar
      class="absolute md:flex"
      label="Demo tabs"
    >
      <TabBarItem href="#home">
        <template #icon>
          <House />
        </template>
        Home
      </TabBarItem>
      <TabBarItem
        active
        href="#tickets"
      >
        <template #icon>
          <LifeBuoy />
        </template>
        Tickets
      </TabBarItem>
      <TabBarItem href="#servers">
        <template #icon>
          <Server />
        </template>
        Servers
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
