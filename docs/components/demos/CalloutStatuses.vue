<script setup lang="ts">
import { Callout } from "@memento/ui/callout";
</script>

<template>
  <div class="flex flex-col gap-3">
    <Callout>The laptops are replaced every four years.</Callout>
    <Callout status="running">
      Syncing 214 users from Entra. This takes a minute.
    </Callout>
    <Callout status="waiting">
      Ingrid Berg's access request waits for your approval.
    </Callout>
    <Callout
      role="alert"
      status="failed"
    >
      The certificate for vpn.fjordlogistikk.no expired yesterday.
    </Callout>
  </div>
</template>
