<script setup lang="ts">
import { nextTick, ref, useTemplateRef } from "vue";

import { Button } from "@memento/ui/button";
import { UndoNotice } from "@memento/ui/undo-notice";

interface Ticket { id: number; title: string; company: string }

const tickets = ref<Ticket[]>([
    { id: 4821, title: "Printer on 2nd floor offline", company: "Fjord Logistikk AS" },
    { id: 4822, title: "New laptop for Ingrid Berg", company: "Fjord Logistikk AS" },
    { id: 4823, title: "VPN drops every hour", company: "Nordlys Regnskap AS" },
    { id: 4824, title: "Shared mailbox for invoices", company: "Nordlys Regnskap AS" }
]);
const open = ref(false);
const message = ref("");
/** The last archived ticket and where it stood, to put it back. */
let last: { ticket: Ticket; index: number } | null = null;

const list = useTemplateRef<HTMLElement>("list");

async function archive (ticket: Ticket) {
    const index = tickets.value.indexOf(ticket);
    tickets.value.splice(index, 1);
    last = { ticket, index };
    message.value = `Ticket #${ticket.id} archived`;
    open.value = true;
    // The pressed button left with its row: the focus goes to the row that took its place.
    await nextTick();
    const buttons = list.value?.querySelectorAll<HTMLElement>("[data-archive]") ?? [];
    (buttons[Math.min(index, buttons.length - 1)] ?? list.value)?.focus();
}
function undo () {
    if (!last) return;
    tickets.value.splice(last.index, 0, last.ticket);
    last = null;
}
</script>

<template>
  <div class="flex max-w-xl flex-col gap-3">
    <UndoNotice
      v-model:open="open"
      :message="message"
      @undo="undo"
    />
    <ul
      ref="list"
      aria-label="Open tickets"
      class="rows m-0 list-none p-0"
      tabindex="-1"
    >
      <li
        v-for="ticket in tickets"
        :key="ticket.id"
        class="flex min-h-11 items-center gap-3 px-2 py-1.5"
      >
        <span class="min-w-0 flex-1">
          <span class="block truncate text-sm font-medium">#{{ ticket.id }} {{ ticket.title }}</span>
          <span class="block truncate text-xs text-muted-foreground">{{ ticket.company }}</span>
        </span>
        <Button
          :aria-label="`Archive ticket #${ticket.id}`"
          data-archive
          size="sm"
          variant="outline"
          @click="archive(ticket)"
        >
          Archive
        </Button>
      </li>
      <li
        v-if="!tickets.length"
        class="px-2 py-3 text-sm text-muted-foreground"
      >
        No open tickets.
      </li>
    </ul>
  </div>
</template>
