<script setup lang="ts">
import { Laptop } from "lucide-vue-next";
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { ResponsiveDialog } from "@memento/ui/responsive-dialog";

import LaptopForm from "./ResponsiveDialogLaptopForm.vue";

const open = ref(false);
const name = ref("FJ-LT-0417");
const company = ref("Fjord Logistikk AS");
</script>

<template>
  <Button
    variant="outline"
    @click="open = true"
  >
    <Laptop aria-hidden="true" /> Register a laptop
  </Button>
  <ResponsiveDialog
    v-model:open="open"
    title="Register a laptop"
  >
    <LaptopForm
      v-model:company="company"
      v-model:name="name"
    />
    <template #footer="{ close }">
      <Button
        variant="outline"
        @click="close"
      >
        Cancel
      </Button>
      <Button @click="open = false">
        Register
      </Button>
    </template>
  </ResponsiveDialog>
</template>
