<script setup lang="ts">
import { computed, ref } from "vue";

import { Checkbox } from "@memento/ui/checkbox";
import { Label } from "@memento/ui/label";

const laptops = ref([
    { id: "lt-1", name: "LT-0412 · Ingrid Berg", picked: true },
    { id: "lt-2", name: "LT-0415 · Ola Nordmann", picked: false },
    { id: "lt-3", name: "LT-0419 · Kari Hansen", picked: true }
]);
const all = computed(() => {
    const picked = laptops.value.filter(l => l.picked).length;
    return picked === 0 ? false : picked === laptops.value.length ? true : "indeterminate";
});
function pickAll (on: boolean) {
    for (const l of laptops.value) l.picked = on;
}
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="flex items-center gap-2">
      <Checkbox
        id="cb-all"
        :model-value="all"
        @update:model-value="pickAll"
      />
      <Label for="cb-all">All laptops due for replacement</Label>
    </div>
    <div
      v-for="l in laptops"
      :key="l.id"
      class="flex items-center gap-2 pl-6"
    >
      <Checkbox
        :id="l.id"
        v-model="l.picked"
      />
      <Label
        class="font-normal"
        :for="l.id"
      >
        {{ l.name }}
      </Label>
    </div>
  </div>
</template>
