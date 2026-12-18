<script setup lang="ts">
import { ref } from "vue";

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@memento/ui/accordion";

const open = ref<string | number | (string | number)[] | null>(["vpn"]);
</script>

<template>
  <Accordion
    v-model="open"
    multiple
  >
    <AccordionItem value="vpn">
      <AccordionTrigger>How do I connect to the VPN from home?</AccordionTrigger>
      <AccordionContent>
        Open the VPN app, sign in with your work account and approve the prompt on your phone.
      </AccordionContent>
    </AccordionItem>
    <AccordionItem value="printer">
      <AccordionTrigger>The printer says it is offline</AccordionTrigger>
      <AccordionContent>
        Check that you are on the office network, not the guest one. If it still says offline,
        open a ticket and we will look at it today.
      </AccordionContent>
    </AccordionItem>
    <AccordionItem
      disabled
      value="mfa"
    >
      <AccordionTrigger>Resetting your second factor (coming soon)</AccordionTrigger>
      <AccordionContent>Not yet available.</AccordionContent>
    </AccordionItem>
  </Accordion>
</template>
