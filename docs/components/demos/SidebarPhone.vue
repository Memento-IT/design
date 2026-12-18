<script setup lang="ts">
import { ref } from "vue";

import { SidebarInset, SidebarProvider, SidebarTrigger } from "@memento/ui/sidebar";

import SidebarShellMenu from "./SidebarShellMenu.vue";

const current = ref("servers");
</script>

<template>
  <!-- A phone's screen, at any window size: the column stays hidden and the trigger shows. In an
       app both follow the window (`md`), with no classes to add. -->
  <div class="mx-auto h-[28rem] w-[390px] max-w-full overflow-hidden rounded-3xl border border-border">
    <SidebarProvider class="h-full min-h-0">
      <SidebarShellMenu
        v-model="current"
        class="md:hidden"
      />
      <SidebarInset class="md:m-0 md:min-h-0 md:rounded-none md:border-0">
        <header class="flex h-12 shrink-0 items-center gap-2 px-2">
          <SidebarTrigger class="md:inline-flex" />
          <span class="text-sm font-medium">Servers</span>
        </header>
        <p class="m-0 px-4 text-sm text-muted-foreground">
          The menu button opens the sidebar from the left, over the page.
        </p>
      </SidebarInset>
    </SidebarProvider>
  </div>
</template>
