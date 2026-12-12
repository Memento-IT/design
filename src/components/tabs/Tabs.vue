<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { TabValue } from "./context";
import OvTabs from "openvue/tabs";
import { computed, provide, reactive, ref } from "vue";
import { cn } from "../../lib/utils";
import { TABS } from "./context";

/*
 * OpenVue's Tabs: `TabsList` > `TabsTrigger`s, and a `TabsContent` per value, as reka's were. As reka
 * did, a tab is picked on press and as the arrow keys move focus to it (`select-on-focus`), and only
 * the open tab's content is mounted (`lazy`).
 */

const props = withDefaults(defineProps<{
    modelValue?: TabValue
    defaultValue?: TabValue
    class?: HTMLAttributes["class"]
}>(), { modelValue: undefined });

const emit = defineEmits<{ "update:modelValue": [value: TabValue] }>();

// Unbound, it keeps the value itself (`default-value` is where it starts).
const local = ref(props.defaultValue);
const current = computed(() => props.modelValue ?? local.value);

function select (value: TabValue) {
    if (value === current.value) return;
    local.value = value;
    emit("update:modelValue", value);
}
provide(TABS, { select, panels: reactive(new Set<TabValue>()) });
</script>

<template>
  <OvTabs
    lazy
    :pt="{ root: { 'data-slot': 'tabs', class: cn('flex flex-col gap-2', props.class) } }"
    select-on-focus
    :show-navigators="false"
    unstyled
    :value="(current as TabValue)"
    @update:value="select"
  >
    <slot />
  </OvTabs>
</template>
