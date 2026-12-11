<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";
import { useDialog } from "./context";

const props = withDefaults(defineProps<{ as?: string | Component; class?: HTMLAttributes["class"] }>(), { as: "p" });

const ctx = useDialog("DialogDescription");
</script>

<template>
  <component
    :is="as"
    :id="ctx.descriptionId"
    :class="cn('text-muted-foreground text-sm', props.class)"
    data-slot="dialog-description"
  >
    <slot />
  </component>
</template>
