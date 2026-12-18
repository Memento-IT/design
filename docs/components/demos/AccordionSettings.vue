<script setup lang="ts">
import { ref } from "vue";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@memento/ui/accordion";

const open = ref<string | number | (string | number)[] | null>("backups");
</script>

<template>
  <Accordion v-model="open">
    <AccordionItem value="backups">
      <AccordionTrigger>
        Backups
        <span class="font-mono text-xs font-normal text-muted-foreground tabular-nums">3 runners</span>
      </AccordionTrigger>
      <AccordionContent>
        Every night at 02:00, kept for 30 days. The copies of Fjord Logistikk AS's file share go to
        the Oslo store, the others to Bergen.
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="licences">
      <AccordionTrigger>
        Licences
        <span class="font-mono text-xs font-normal text-muted-foreground tabular-nums">48 of 50</span>
      </AccordionTrigger>
      <AccordionContent>
        Microsoft 365 Business Premium, renewed each year in March. Two seats are free.
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="laptops">
      <AccordionTrigger>Laptops</AccordionTrigger>
      <AccordionContent>
        New laptops are set up with Intune before they are handed out. Ingrid Berg approves each
        order.
      </AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
