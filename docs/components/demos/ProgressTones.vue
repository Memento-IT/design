<script setup lang="ts">
import { Progress } from "@memento/ui/progress";
</script>

<template>
  <div class="flex max-w-sm flex-col gap-4 text-sm">
    <div>
      <p class="m-0 mb-1">
        Fjord Logistikk AS · 62 % of the hours budget
      </p>
      <Progress
        label="Fjord Logistikk AS, hours budget"
        show-value
        :value="62"
      />
    </div>
    <div>
      <p class="m-0 mb-1">
        Bergen Bygg · 91 %, nearly spent
      </p>
      <Progress
        label="Bergen Bygg, hours budget"
        show-value
        tone="warning"
        :value="91"
      />
    </div>
    <div>
      <p class="m-0 mb-1">
        Nordlys Energi · 118 %, over budget
      </p>
      <Progress
        label="Nordlys Energi, hours budget"
        show-value
        tone="destructive"
        :value="100"
        value-text="118 %"
      />
    </div>
  </div>
</template>
