<script setup lang="ts">
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@memento/ui/collapsible";
</script>

<template>
  <div class="flex flex-col gap-4">
    <p class="m-0 text-sm">
      Backup runner <span class="font-mono">bk-oslo-02</span> took the nightly copy of Fjord Logistikk AS's file share at 02:14.
    </p>
    <Collapsible>
      <CollapsibleTrigger>Show the runner's config</CollapsibleTrigger>
      <CollapsibleContent class="pt-2">
        <pre class="m-0 overflow-x-auto rounded-md border border-border bg-muted/40 p-3 font-mono text-xs">[runner]
name = "bk-oslo-02"
schedule = "02:00"
keep_days = 30
target = "s3://backups/fjord-logistikk"</pre>
      </CollapsibleContent>
    </Collapsible>
  </div>
</template>
