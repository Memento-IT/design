<script setup lang="ts">
import logo from "@memento/ui/logo/mementoit-mark-white-on-blue.svg";
import { ListRow } from "@memento/ui/list-row";
</script>

<template>
  <div class="rows">
    <ListRow
      as="a"
      href="#ticket-4021"
      :hue="200"
      meta="Fjord Logistikk AS · Ingrid Berg"
      monogram="FL"
      status="waiting"
      time="09:12"
      title="New laptop for the warehouse office"
    />
    <ListRow
      as="a"
      href="#ticket-4019"
      :hue="40"
      meta="Bergen Bygg AS · srv-bygg-02"
      monogram="BB"
      status="running"
      time="08:47"
      title="Restore last night's backup"
    />
    <ListRow
      as="a"
      href="#ticket-4017"
      :hue="200"
      meta="Fjord Logistikk AS · Microsoft 365"
      monogram="FL"
      status="failed"
      time="Yesterday"
      title="Licence renewal was refused"
    />
    <ListRow
      as="a"
      href="#ticket-4012"
      :hue="320"
      meta="Nordlys Regnskap AS · Printer"
      monogram="NR"
      status="done"
      time="Mon"
      title="Printer on the second floor"
    />
    <ListRow
      as="a"
      href="#ticket-4010"
      :hue="256"
      meta="Memento IT · mementoit.no"
      monogram="MI"
      :monogram-src="logo"
      status="done"
      time="Fri"
      title="Renew the website's certificate"
    />
  </div>
</template>
