<script setup lang="ts">
import type { Component, HTMLAttributes } from "vue";
import { cn } from "../../lib/utils";
import { useDialog } from "../dialog/context";

const props = withDefaults(defineProps<{ as?: string | Component; class?: HTMLAttributes["class"] }>(), { as: "h2" });

const ctx = useDialog("SheetTitle");
</script>

<template>
  <component
    :is="as"
    :id="ctx.titleId"
    :class="cn('text-foreground text-lg leading-tight font-semibold', props.class)"
    data-slot="sheet-title"
  >
    <slot />
  </component>
</template>
