<script setup lang="ts">
import { ref } from "vue";

import { Button } from "@memento/ui/button";
import { ListRow } from "@memento/ui/list-row";
import { ListSection } from "@memento/ui/list-section";

const doneOpen = ref(false);
</script>

<template>
  <div class="flex flex-col gap-6">
    <ListSection
      :count="2"
      title="Waiting on you"
      why="Approve or answer to move them on"
    >
      <div class="rows">
        <ListRow
          meta="Fjord Logistikk AS"
          monogram="FL"
          status="waiting"
          time="09:12"
          title="Approve a new laptop"
        />
        <ListRow
          meta="Bergen Bygg AS"
          monogram="BB"
          status="waiting"
          time="08:30"
          title="Confirm the firewall change"
        />
      </div>
    </ListSection>
    <ListSection
      :count="1"
      title="In progress"
    >
      <template #actions>
        <Button
          size="sm"
          variant="outline"
        >
          Refresh
        </Button>
      </template>
      <div class="rows">
        <ListRow
          meta="Nordlys Regnskap AS"
          monogram="NR"
          status="running"
          time="08:47"
          title="Migrate mailboxes to Microsoft 365"
        />
      </div>
    </ListSection>
    <ListSection
      v-model:open="doneOpen"
      :count="14"
      title="Done this week"
    >
      <div class="rows">
        <ListRow
          meta="Fjord Logistikk AS"
          monogram="FL"
          status="done"
          time="Mon"
          title="Printer on the second floor"
        />
      </div>
    </ListSection>
  </div>
</template>
