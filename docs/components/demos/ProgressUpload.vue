<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { Progress } from "@memento/ui/progress";

const copied = ref(3);
const total = 12;
</script>

<template>
  <div class="flex max-w-md flex-col gap-3">
    <div
      id="copy-title"
      class="flex justify-between text-sm"
    >
      <span>Copying the file share to the new server</span>
      <span class="font-mono text-muted-foreground tabular-nums">{{ copied }} of {{ total }}</span>
    </div>
    <Progress
      aria-labelledby="copy-title"
      :max="total"
      show-value
      :value="copied"
      :value-text="`${copied} of ${total} folders`"
    />
    <div class="flex gap-2">
      <Button
        :disabled="copied >= total"
        size="sm"
        variant="outline"
        @click="copied = Math.min(total, copied + 3)"
      >
        Copy 3 more
      </Button>
      <Button
        size="sm"
        variant="ghost"
        @click="copied = 0"
      >
        Start again
      </Button>
    </div>
  </div>
</template>
