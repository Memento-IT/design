<script setup lang="ts">
import { Plus } from "lucide-vue-next";
import { computed, ref } from "vue";

import { Button } from "@memento/ui/button";
import { ListRow } from "@memento/ui/list-row";
import { SidebarInset, SidebarProvider, SidebarTrigger } from "@memento/ui/sidebar";

import SidebarShellMenu from "./SidebarShellMenu.vue";

const current = ref("tickets");
const TITLES: Record<string, string> = { inbox: "Inbox", tickets: "Tickets", servers: "Servers", laptops: "Laptops", licences: "Licences", settings: "Settings" };
const title = computed(() => TITLES[current.value] ?? "Company");

const TICKETS = [
    { title: "New laptop for the warehouse office", meta: "#4021 · Fjord Logistikk AS", time: "09:12", status: "waiting" },
    { title: "VPN drops every hour", meta: "#4019 · Bergen Bygg AS", time: "08:40", status: "running" },
    { title: "Printer on floor 2 is offline", meta: "#4012 · Nordlys Regnskap AS", time: "Mon", status: "failed" },
    { title: "Licence renewal for Adobe Acrobat", meta: "#4007 · Fjord Logistikk AS", time: "Fri", status: "done" },
] as const;
</script>

<template>
  <!-- In an app the provider fills the window; here it is held in the example's frame. -->
  <SidebarProvider class="h-[34rem] min-h-0">
    <SidebarShellMenu
      v-model="current"
      class="static h-full"
    />
    <SidebarInset class="min-h-0 overflow-y-auto md:min-h-0">
      <header class="flex h-12 shrink-0 items-center gap-2 px-2 md:px-4">
        <SidebarTrigger />
        <span class="text-sm text-muted-foreground">Service desk</span>
      </header>
      <main class="flex flex-col gap-6 px-4 pb-6 md:px-8">
        <!-- The page's header: the title, its lead, the page's one action. -->
        <div class="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h1 class="m-0 text-xl font-semibold">
              {{ title }}
            </h1>
            <p class="m-0 text-muted-foreground">
              What the companies have asked for, the newest first.
            </p>
          </div>
          <Button>
            <Plus aria-hidden="true" /> New ticket
          </Button>
        </div>
        <ul class="rows m-0 flex list-none flex-col p-0">
          <li
            v-for="ticket in TICKETS"
            :key="ticket.meta"
          >
            <ListRow
              :meta="ticket.meta"
              :status="ticket.status"
              :time="ticket.time"
              :title="ticket.title"
            />
          </li>
        </ul>
      </main>
    </SidebarInset>
  </SidebarProvider>
</template>
