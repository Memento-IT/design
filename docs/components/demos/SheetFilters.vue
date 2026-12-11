<script setup lang="ts">
import { SlidersHorizontal } from "lucide-vue-next";
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { Checkbox } from "@memento/ui/checkbox";
import { Label } from "@memento/ui/label";
import { NativeSelect } from "@memento/ui/native-select";
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@memento/ui/sheet";

const company = ref("");
const mine = ref(true);
</script>

<template>
  <Sheet>
    <SheetTrigger as-child>
      <Button variant="outline">
        <SlidersHorizontal aria-hidden="true" /> Filters
      </Button>
    </SheetTrigger>
    <SheetContent>
      <SheetHeader>
        <SheetTitle>Filter tickets</SheetTitle>
        <SheetDescription>Narrow the list. It updates as you change a filter.</SheetDescription>
      </SheetHeader>
      <div class="flex flex-col gap-5 px-4">
        <div class="flex flex-col gap-2">
          <Label for="sheet-company">Company</Label>
          <NativeSelect
            id="sheet-company"
            v-model="company"
            class="w-full"
          >
            <option value="">
              All companies
            </option>
            <option>Fjord Logistikk AS</option>
            <option>Bergen Bygg AS</option>
            <option>Nordlys Regnskap AS</option>
          </NativeSelect>
        </div>
        <div class="flex items-center gap-2">
          <Checkbox
            id="sheet-mine"
            v-model="mine"
          />
          <Label for="sheet-mine">Only tickets assigned to me</Label>
        </div>
      </div>
      <SheetFooter>
        <SheetClose as-child>
          <Button>Show tickets</Button>
        </SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>
