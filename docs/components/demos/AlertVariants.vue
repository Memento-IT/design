<script setup lang="ts">
import { CircleAlert, Info, TriangleAlert } from "lucide-vue-next";

import { Alert, AlertDescription, AlertTitle } from "@memento/ui/alert";
</script>

<template>
  <div class="flex flex-col gap-3">
    <Alert role="status">
      <AlertTitle>Maintenance window on Sunday</AlertTitle>
      <AlertDescription>The mail servers restart between 02:00 and 03:00.</AlertDescription>
    </Alert>
    <Alert
      role="status"
      variant="info"
    >
      <Info aria-hidden="true" />
      <AlertTitle>Backups run every night</AlertTitle>
      <AlertDescription>The last one for Fjord Logistikk AS finished at 01:42.</AlertDescription>
    </Alert>
    <Alert
      role="status"
      variant="warning"
    >
      <TriangleAlert aria-hidden="true" />
      <AlertTitle>12 licences expire this month</AlertTitle>
      <AlertDescription>Renew them before 31 December, or the users lose access.</AlertDescription>
    </Alert>
    <Alert variant="destructive">
      <CircleAlert aria-hidden="true" />
      <AlertTitle>The backup of srv-file-02 failed</AlertTitle>
      <AlertDescription>The disk is full. Free space and run it again.</AlertDescription>
    </Alert>
  </div>
</template>
