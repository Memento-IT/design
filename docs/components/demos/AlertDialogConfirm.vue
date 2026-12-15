<script setup lang="ts">
import { ref } from "vue";

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger
} from "@memento/ui/alert-dialog";
import { Button } from "@memento/ui/button";

const deleted = ref(false);
/** The app's work, which the dialog waits for: here a pause, as a request to the server takes. */
const remove = () => new Promise<void>(resolve => setTimeout(() => {
    deleted.value = true;
    resolve();
}, 1200));
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <AlertDialog>
      <AlertDialogTrigger as-child>
        <Button variant="destructive-outline">
          Delete the user
        </Button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Ingrid Berg?</AlertDialogTitle>
          <AlertDialogDescription>
            Her account, mailbox and OneDrive are removed from Fjord Logistikk AS. This cannot be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep the user</AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            @click="remove"
          >
            Delete the user
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
    <span
      v-if="deleted"
      class="text-sm text-muted-foreground"
      role="status"
    >Deleted (not really: this is an example).</span>
  </div>
</template>
