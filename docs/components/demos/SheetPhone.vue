<script setup lang="ts">
import { Check, UserPlus } from "lucide-vue-next";
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { ListRow } from "@memento/ui/list-row";
import { Sheet, SheetBody, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from "@memento/ui/sheet";

const PEOPLE = [
    ["Ingrid Berg", "Fjord Logistikk AS"],
    ["Ola Nordmann", "Fjord Logistikk AS"],
    ["Kari Hansen", "Bergen Bygg AS"],
    ["Lars Johansen", "Bergen Bygg AS"],
    ["Silje Larsen", "Nordlys Regnskap AS"],
    ["Henrik Olsen", "Nordlys Regnskap AS"],
    ["Marit Solberg", "Memento IT"],
    ["Jonas Bakken", "Memento IT"],
    ["Nora Haugen", "Memento IT"],
    ["Emil Strand", "Memento IT"],
] as const;

const picked = ref<string>("Jonas Bakken");
const initials = (name: string) => name.split(" ").map(part => part[0]).join("");
</script>

<template>
  <Sheet>
    <SheetTrigger as-child>
      <Button variant="outline">
        <UserPlus aria-hidden="true" /> Assign the ticket
      </Button>
    </SheetTrigger>
    <SheetContent side="bottom">
      <SheetHeader>
        <SheetTitle>Assign ticket #4021</SheetTitle>
        <SheetDescription>New laptop for the warehouse office.</SheetDescription>
      </SheetHeader>
      <SheetBody>
        <ul
          aria-label="People"
          class="m-0 flex list-none flex-col p-0"
        >
          <li
            v-for="[name, company] in PEOPLE"
            :key="name"
          >
            <ListRow
              :aria-pressed="picked === name"
              as="button"
              :meta="company"
              :monogram="initials(name)"
              :title="name"
              type="button"
              @click="picked = name"
            >
              <template #trailing>
                <Check
                  v-if="picked === name"
                  aria-hidden="true"
                  class="size-4 text-link"
                />
              </template>
            </ListRow>
          </li>
        </ul>
      </SheetBody>
      <SheetFooter class="border-t">
        <SheetClose as-child>
          <Button>Assign to {{ picked }}</Button>
        </SheetClose>
      </SheetFooter>
    </SheetContent>
  </Sheet>
</template>
