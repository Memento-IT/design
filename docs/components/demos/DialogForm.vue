<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger
} from "@memento/ui/dialog";
import { Input } from "@memento/ui/input";
import { Label } from "@memento/ui/label";

const open = ref(false);
const name = ref("srv-file-02");
</script>

<template>
  <Dialog v-model:open="open">
    <DialogTrigger as-child>
      <Button variant="outline">
        Rename the server
      </Button>
    </DialogTrigger>
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Rename the server</DialogTitle>
        <DialogDescription>The new name shows in every list and report.</DialogDescription>
      </DialogHeader>
      <div class="flex flex-col gap-2">
        <Label for="dialog-server-name">Name</Label>
        <Input
          id="dialog-server-name"
          v-model="name"
        />
      </div>
      <DialogFooter>
        <DialogClose as-child>
          <Button variant="outline">
            Cancel
          </Button>
        </DialogClose>
        <Button @click="open = false">
          Save the name
        </Button>
      </DialogFooter>
    </DialogContent>
  </Dialog>
</template>
