<script setup lang="ts">
import { ChevronRight } from "lucide-vue-next";
import { markRaw } from "vue";

import { Input } from "@memento/ui/input";
import { Label } from "@memento/ui/label";
import { useResponsiveDialog } from "@memento/ui/responsive-dialog";

import CompanyPicker from "./ResponsiveDialogCompanyPicker.vue";

const COMPANIES = ["Fjord Logistikk AS", "Bergen Bygg AS", "Nordlys Regnskap AS", "Memento IT"];

const name = defineModel<string>("name", { required: true });
const company = defineModel<string>("company", { required: true });

// The dialog around: the company is picked on a panel pushed over this form, not in a second dialog.
const dialog = useResponsiveDialog()!;

function pickCompany () {
    dialog.push({
        title: "Company",
        component: markRaw(CompanyPicker),
        props: {
            companies: COMPANIES,
            picked: company.value,
            onPick: (picked: string) => {
                company.value = picked;
                dialog.pop();
            },
        },
    });
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-col gap-2">
      <Label for="rd-laptop-name">Name</Label>
      <Input
        id="rd-laptop-name"
        v-model="name"
      />
    </div>
    <div class="flex flex-col gap-2">
      <span
        aria-hidden="true"
        class="text-sm font-medium"
      >Company</span>
      <button
        class="flex h-8 items-center justify-between gap-2 rounded-lg border border-input bg-card px-3 text-left text-sm outline-none focus-visible:ring-3 focus-visible:ring-ring/50 pointer-coarse:min-h-11"
        type="button"
        @click="pickCompany"
      >
        <span><span class="sr-only">Company: </span>{{ company }}</span>
        <ChevronRight
          aria-hidden="true"
          class="size-4 text-muted-foreground"
        />
      </button>
    </div>
  </div>
</template>
