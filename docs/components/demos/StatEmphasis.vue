<script setup lang="ts">
import { Card, CardContent } from "@memento/ui/card";
import { Stat } from "@memento/ui/stat";
</script>

<template>
  <Card class="max-w-xs">
    <CardContent>
      <Stat
        delta="+9 h"
        emphasis
        hint="Fjord Logistikk AS, November"
        label="Hours worked"
        trend="up"
      >
        <template #value>
          128 h <span class="text-base font-normal text-muted-foreground">of 160</span>
        </template>
      </Stat>
    </CardContent>
  </Card>
</template>
