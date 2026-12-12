<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { ConfirmHost, useConfirm } from "@memento/ui/confirm";

const confirm = useConfirm();
const sent = ref(0);

async function send () {
    if (await confirm({
        title: "Send the December report?",
        description: "Fjord Logistikk AS's three contacts get it by email now.",
        confirmLabel: "Send the report",
    })) sent.value++;
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button
      variant="outline"
      @click="send"
    >
      Send the report
    </Button>
    <span
      class="text-sm text-muted-foreground"
      role="status"
    >{{ sent ? `Sent ${sent}×.` : "" }}</span>
    <ConfirmHost cancel-label="Cancel" />
  </div>
</template>
