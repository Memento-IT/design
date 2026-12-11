<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { ConfirmHost, useConfirm } from "@memento/ui/confirm";

const confirm = useConfirm();
const answer = ref<string>();

async function remove () {
    const yes = await confirm({
        title: "Delete Ingrid Berg?",
        description: "Her account, mailbox and OneDrive are removed from Fjord Logistikk AS. This cannot be undone.",
        confirmLabel: "Delete the user",
        cancelLabel: "Keep the user",
        destructive: true,
    });
    answer.value = yes ? "Deleted (not really: this is an example)." : "Kept.";
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button
      variant="destructive-outline"
      @click="remove"
    >
      Delete the user
    </Button>
    <span
      class="text-sm text-muted-foreground"
      role="status"
    >{{ answer }}</span>
    <!-- In an app: once, in App.vue, in the app's language. -->
    <ConfirmHost cancel-label="Cancel" />
  </div>
</template>
