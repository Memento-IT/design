<script setup lang="ts">
import { Property, PropertyList } from "@memento/ui/property-list";
import { StatusDot } from "@memento/ui/status-dot";
</script>

<template>
  <PropertyList class="max-w-md">
    <Property label="Last backup">
      <StatusDot
        decorative
        status="failed"
      /> Failed at 02:14
    </Property>
    <Property
      label="Why"
      wrap
    >
      The NAS ran out of space before the copy finished. Free 120 GB or extend the volume.
    </Property>
  </PropertyList>
</template>
