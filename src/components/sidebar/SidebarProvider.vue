<script setup lang="ts">
// The app's frame: the sidebar on the frame's colour and the page an inset panel beside it
// (`SidebarInset`), as theme.css's header describes. It holds whether the phone's menu is open
// (`v-model:open`, or its own), and closes it when the page changes (a vue-router route, when the
// app has a router) or when the window grows past `md`, where the sidebar is a column again.
import type { HTMLAttributes } from "vue";
import { useMediaQuery } from "@vueuse/core";
import { computed, getCurrentInstance, watch } from "vue";
import { cn } from "../../lib/utils";
import { provideSidebar } from "./context";

const props = withDefaults(defineProps<{
    /** The phone's menu is open. */
    open?: boolean
    class?: HTMLAttributes["class"]
}>(), { open: undefined, class: undefined });
const emit = defineEmits<{ "update:open": [open: boolean] }>();

const desktop = useMediaQuery("(min-width: 768px)");
const isMobile = computed(() => !desktop.value);
const ctx = provideSidebar(props, open => emit("update:open", open), isMobile);

watch(desktop, wide => wide && ctx.open.value && ctx.setOpen(false));

// vue-router is optional: read through the app's `$router` when there is one, never imported.
const router = getCurrentInstance()?.appContext.config.globalProperties["$router"] as { currentRoute?: { value: { path: string } } } | undefined;
if (router?.currentRoute) {
    watch(() => router.currentRoute!.value.path, () => ctx.open.value && ctx.setOpen(false));
}
</script>

<template>
  <div
    :class="cn('flex min-h-dvh w-full max-w-full overflow-x-clip bg-sidebar', props.class)"
    data-slot="sidebar-provider"
  >
    <slot
      :open="ctx.open.value"
      :set-open="ctx.setOpen"
    />
  </div>
</template>
