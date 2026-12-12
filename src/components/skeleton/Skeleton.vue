<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import OvSkeleton from "openvue/skeleton";
import { cn } from "../../lib/utils";

interface SkeletonProps {
    class?: HTMLAttributes["class"]
}

const props = defineProps<SkeletonProps>();

// OpenVue's Skeleton, unstyled. It sizes itself inline (100% × 1rem) and sets `position: relative`
// even unstyled; nulling both leaves the size and place to the classes, as before. It adds
// `aria-hidden="true"`: a placeholder has nothing to read out.
</script>

<template>
  <OvSkeleton
    data-slot="skeleton"
    :height="null as unknown as undefined"
    :pt="{ root: { class: cn('animate-pulse rounded-md bg-foreground/8', props.class), style: { position: '' } } }"
    unstyled
    :width="null as unknown as undefined"
  />
</template>
