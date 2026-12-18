<script setup lang="ts">
// The phone's way to the menu: an icon button for the top bar, hidden from `md` up, where the
// sidebar is always there.
import type { HTMLAttributes } from "vue";
import { Menu } from "lucide-vue-next";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { buttonVariants } from "../button";
import { useSidebar } from "./context";

const props = withDefaults(defineProps<{
    /** Its name; by default `memento.openMenu`, else "Open menu". */
    label?: string
    class?: HTMLAttributes["class"]
}>(), { label: undefined, class: undefined });

const ctx = useSidebar();
const name = useLocaleWord(() => props.label, "memento.openMenu", "Open menu");
</script>

<template>
  <button
    :aria-expanded="ctx.open.value"
    aria-haspopup="dialog"
    :class="cn(buttonVariants({ variant: 'ghost', size: 'icon' }), 'md:hidden', props.class)"
    data-slot="sidebar-trigger"
    type="button"
    @click="ctx.setOpen(true)"
  >
    <slot><Menu aria-hidden="true" /></slot>
    <span class="sr-only">{{ name }}</span>
  </button>
</template>
