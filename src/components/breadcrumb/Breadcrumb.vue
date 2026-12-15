<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { MenuItem } from "openvue/menuitem";
import type { BreadcrumbCrumb } from ".";
import { computed } from "vue";
import { RouterLink } from "vue-router";
import OvBreadcrumb from "openvue/breadcrumb";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";

const props = defineProps<{
    /** The trail, first step first; the last one is the current page. */
    items: BreadcrumbCrumb[]
    class?: HTMLAttributes["class"]
    /** Classes for the `<ol>`. */
    listClass?: HTMLAttributes["class"]
    /** Classes for every separator's `<li>`. */
    separatorClass?: HTMLAttributes["class"]
    /** The `<nav>`'s accessible name; by default the app's OpenVue locale (`aria.breadcrumb`), else "Breadcrumb". */
    label?: string
}>();

const name = useLocaleWord(() => props.label, "aria.breadcrumb", "Breadcrumb");

/**
 * OpenVue's model: the crumb rides along under its own key, so OpenVue does not put its `class` on
 * the `<li>` by itself (the `item` pass-through below does, merged with ours).
 */
const model = computed<MenuItem[]>(() =>
    props.items.map((crumb, i) => ({ label: crumb.label, crumb, link: i < props.items.length - 1 && Boolean(crumb.to || crumb.href) })),
);

const LINK = "truncate text-muted-foreground no-underline transition-colors hover:text-foreground";

// OpenVue's Breadcrumb, unstyled: `nav > ol > li…`, a separator `<li>` between steps, each step's
// content our `#item` slot (a RouterLink, an `<a>` or the current page).
</script>

<template>
  <OvBreadcrumb
    :model="model"
    :pt="{
      root: { 'aria-label': name, 'data-slot': 'breadcrumb', class: props.class },
      list: { 'data-slot': 'breadcrumb-list', class: cn('flex min-w-0 items-center gap-1.5 text-sm text-muted-foreground', listClass) },
      separator: { 'data-slot': 'breadcrumb-separator', role: 'presentation', 'aria-hidden': 'true', class: cn('text-muted-foreground/60', separatorClass) },
      item: ({ context }: { context: { item: MenuItem } }) => ({
        'data-slot': 'breadcrumb-item',
        class: cn('inline-flex min-w-0 items-center gap-1.5', (context.item['crumb'] as BreadcrumbCrumb).class),
      }),
    }"
    unstyled
  >
    <template #separator>/</template>
    <template #item="{ item }">
      <RouterLink
        v-if="item['link'] && item['crumb'].to"
        :class="LINK"
        data-slot="breadcrumb-link"
        :to="item['crumb'].to"
      >{{ item['crumb'].label }}</RouterLink>
      <a
        v-else-if="item['link']"
        :class="LINK"
        data-slot="breadcrumb-link"
        :href="item['crumb'].href"
      >{{ item['crumb'].label }}</a>
      <span
        v-else
        aria-current="page"
        class="truncate font-medium text-foreground"
        data-slot="breadcrumb-page"
      >{{ item['crumb'].label }}</span>
    </template>
  </OvBreadcrumb>
</template>
