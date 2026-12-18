<script setup lang="ts">
import { MessageSquarePlus } from "lucide-vue-next";
import { ref, watch } from "vue";

import { Button } from "@memento/ui/button";
import { ConfirmHost, useConfirm } from "@memento/ui/confirm";
import { Label } from "@memento/ui/label";
import { ResponsiveDialog } from "@memento/ui/responsive-dialog";
import { Textarea } from "@memento/ui/textarea";

const confirm = useConfirm();
const open = ref(false);
const note = ref("");
watch(open, value => value && (note.value = ""));

// Every way out asks first while the note holds words: the ✕, Escape, a press beside it, a drag down.
const beforeClose = () => !note.value.trim() || confirm({
    title: "Throw the note away?",
    description: "What you wrote on ticket #4021 is not saved.",
    confirmLabel: "Throw it away",
    cancelLabel: "Keep writing",
    destructive: true,
});
</script>

<template>
  <Button
    variant="outline"
    @click="open = true"
  >
    <MessageSquarePlus aria-hidden="true" /> Add a note
  </Button>
  <ResponsiveDialog
    v-model:open="open"
    :before-close="beforeClose"
    description="Ticket #4021 · New laptop for the warehouse office"
    title="Add a note"
  >
    <div class="flex flex-col gap-2">
      <Label for="rd-note">Note</Label>
      <Textarea
        id="rd-note"
        v-model="note"
        autofocus
        placeholder="Ingrid Berg picks it up on Monday."
        rows="4"
      />
    </div>
    <template #footer="{ close }">
      <Button
        variant="outline"
        @click="close"
      >
        Cancel
      </Button>
      <Button
        :disabled="!note.trim()"
        @click="open = false"
      >
        Add the note
      </Button>
    </template>
  </ResponsiveDialog>
  <!-- In an app: once, in App.vue, in the app's language. -->
  <ConfirmHost cancel-label="Cancel" />
</template>
