<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import OvTabList from "openvue/tablist";
import { useAttrs } from "vue";
import { cn } from "../../lib/utils";

defineOptions({ inheritAttrs: false });

const props = defineProps<{ class?: HTMLAttributes["class"] }>();
const attrs = useAttrs();
// OpenVue wraps the tablist in two boxes (for its scroll buttons, which Tabs turns off) and adds an
// ink bar; the boxes take no layout, the bar is hidden (the active tab's own fill marks it), and the
// classes and attributes (`aria-label`) go on the `role="tablist"` element, as on reka's.
</script>

<template>
  <OvTabList
    :pt="{
      root: { class: 'contents' },
      content: { class: 'contents' },
      tabList: {
        ...attrs,
        'data-slot': 'tabs-list',
        class: cn(
          'bg-muted text-muted-foreground inline-flex h-9 w-fit items-center justify-center rounded-lg p-0.75',
          props.class,
        ),
      },
      activeBar: { class: 'hidden' },
    }"
    unstyled
  >
    <slot />
  </OvTabList>
</template>
