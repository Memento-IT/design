<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { Input } from "@memento/ui/input";
import { Label } from "@memento/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@memento/ui/popover";

const open = ref(false);
const seats = ref<string | number>(25);
const saved = ref<string | number>(25);

function save () {
    saved.value = seats.value;
    open.value = false;
}
</script>

<template>
  <div class="flex items-center gap-3">
    <span class="text-sm">Microsoft 365: <span class="font-mono tabular-nums">{{ saved }}</span> licences</span>
    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <Button
          size="sm"
          variant="outline"
        >
          Change
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        class="w-64"
        side="bottom"
      >
        <form
          class="flex flex-col gap-3"
          @submit.prevent="save"
        >
          <div class="flex flex-col gap-2">
            <Label for="popover-seats">Licences</Label>
            <Input
              id="popover-seats"
              v-model="seats"
              min="1"
              type="number"
            />
          </div>
          <Button
            class="self-end"
            size="sm"
            type="submit"
          >
            Save
          </Button>
        </form>
      </PopoverContent>
    </Popover>
  </div>
</template>
