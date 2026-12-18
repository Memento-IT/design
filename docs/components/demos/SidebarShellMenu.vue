<script setup lang="ts">
import { HardDrive, Inbox, KeyRound, Laptop, Settings, Ticket } from "lucide-vue-next";

import { Monogram } from "@memento/ui/monogram";
import {
    Sidebar, SidebarContent, SidebarFooter, SidebarGroup, SidebarGroupLabel,
    SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem, useSidebar,
} from "@memento/ui/sidebar";

import logo from "../../../logo/mementoit-mark-blue.svg";
import logoWhite from "../../../logo/mementoit-mark-white.svg";

defineProps<{ class?: string }>();
const current = defineModel<string>({ required: true });

const WORK = [
    { id: "inbox", label: "Inbox", icon: Inbox, waiting: 3 },
    { id: "tickets", label: "Tickets", icon: Ticket, count: 12 },
] as const;
const DEVICES = [
    { id: "servers", label: "Servers", icon: HardDrive, count: 8 },
    { id: "laptops", label: "Laptops", icon: Laptop, count: 64 },
    { id: "licences", label: "Licences", icon: KeyRound },
] as const;
const COMPANIES = [["fjord", "Fjord Logistikk AS", 212], ["bergen", "Bergen Bygg AS", 34], ["nordlys", "Nordlys Regnskap AS", 145]] as const;

// In an app the entries are `:as="RouterLink"`, and a route change closes the phone's menu.
const sidebar = useSidebar();
function go (id: string) {
    current.value = id;
    sidebar.setOpen(false);
}
</script>

<template>
  <Sidebar :class="$props.class">
    <SidebarHeader>
      <div class="flex min-h-9 items-center gap-2 px-1">
        <img
          alt=""
          class="h-7 w-auto dark:hidden"
          :src="logo"
        >
        <img
          alt=""
          class="hidden h-7 w-auto dark:block"
          :src="logoWhite"
        >
        <span class="leading-tight">
          <span class="block text-sm font-semibold">Memento IT</span>
          <span class="block text-xs text-muted-foreground">Service desk</span>
        </span>
      </div>
    </SidebarHeader>

    <SidebarContent aria-label="Service desk">
      <SidebarGroup>
        <SidebarMenu>
          <SidebarMenuItem
            v-for="item in WORK"
            :key="item.id"
          >
            <SidebarMenuButton
              :active="current === item.id"
              :count="'count' in item ? item.count : undefined"
              @click="go(item.id)"
            >
              <template #icon>
                <component :is="item.icon" />
              </template>
              {{ item.label }}
              <template
                v-if="'waiting' in item"
                #badge
              >
                <span class="font-mono text-xs text-warning-foreground tabular-nums">{{ item.waiting }}<span class="sr-only"> waiting on you</span></span>
              </template>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>

      <SidebarGroup>
        <SidebarGroupLabel>Devices</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem
            v-for="item in DEVICES"
            :key="item.id"
          >
            <SidebarMenuButton
              :active="current === item.id"
              :count="'count' in item ? item.count : undefined"
              @click="go(item.id)"
            >
              <template #icon>
                <component :is="item.icon" />
              </template>
              {{ item.label }}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>

      <SidebarGroup>
        <SidebarGroupLabel>Companies</SidebarGroupLabel>
        <SidebarMenu>
          <SidebarMenuItem
            v-for="[id, name, users] in COMPANIES"
            :key="id"
          >
            <SidebarMenuButton
              :active="current === id"
              :count="users"
              @click="go(id)"
            >
              {{ name }}
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarGroup>
    </SidebarContent>

    <SidebarFooter>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton
            :active="current === 'settings'"
            @click="go('settings')"
          >
            <template #icon>
              <Settings />
            </template>
            Settings
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
      <div class="flex items-center gap-2 px-1">
        <Monogram
          size="sm"
          text="IB"
        />
        <span class="min-w-0 flex-1 truncate text-sm">Ingrid Berg</span>
      </div>
    </SidebarFooter>
  </Sidebar>
</template>
