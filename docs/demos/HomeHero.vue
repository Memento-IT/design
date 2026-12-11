<script setup lang="ts">
import { Button } from "@memento/ui/button";
import { Callout } from "@memento/ui/callout";
import { ListRow } from "@memento/ui/list-row";
import horizontalBlue from "@memento/ui/logo/mementoit-horizontal-blue.svg";
import horizontalWhite from "@memento/ui/logo/mementoit-horizontal-white.svg";
</script>

<template>
  <div class="grid items-center gap-8 md:grid-cols-[1fr_1.2fr]">
    <div class="flex flex-col gap-4">
      <img
        alt="Memento IT"
        class="h-10 w-auto self-start dark:hidden"
        :src="horizontalBlue"
      >
      <img
        alt="Memento IT"
        class="hidden h-10 w-auto self-start dark:block"
        :src="horizontalWhite"
      >
      <p class="m-0 max-w-sm text-sm text-muted-foreground">
        One blue, Inter, and a kit of calm, dense parts that every Memento IT app is built from.
      </p>
    </div>
    <div class="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
      <div class="flex items-center justify-between gap-3">
        <span class="text-base font-semibold">Backups</span>
        <Button size="sm">
          Run now
        </Button>
      </div>
      <div class="rows">
        <ListRow
          meta="Fjord Logistikk AS"
          monogram="FL"
          status="running"
          time="02:14"
          title="fs01 · file server"
        />
        <ListRow
          meta="Nordlys Regnskap AS"
          monogram="NR"
          status="waiting"
          time="01:30"
          title="erp-db · needs more space"
        />
        <ListRow
          meta="Bergvik Bygg AS"
          monogram="BB"
          status="done"
          time="00:42"
          title="crm · done"
        />
      </div>
      <Callout status="failed">
        mail01 failed last night. It will try again at 03:00.
      </Callout>
    </div>
  </div>
</template>
