<script setup lang="ts">
import { Monitor, Moon, Sun } from "lucide-vue-next";
import OvToggleButton from "openvue/togglebutton";
import { computed, type HTMLAttributes } from "vue";
import { Tooltip, TooltipContent, TooltipTrigger } from "../tooltip";
import { useLocaleWord } from "../../lib/locale";
import { type ThemeMode, useTheme } from "../../lib/theme";
import { cn, touchTarget } from "../../lib/utils";

/**
 * Light / Dark / System as three icon buttons with tooltips; the choice is stored per browser.
 * Three OpenVue ToggleButtons (each needs its own label and tooltip, which SelectButton cannot give),
 * one of them pressed. One tab stop, on the pressed one; the arrow keys move between them, as reka's
 * toggle group did. Its words come from the props, else the app's locale (`memento.theme.label`,
 * `memento.theme.system`, `.light`, `.dark`), else English.
 */
const props = defineProps<{
    /** The group's name. */
    label?: string
    /** Each button's name and tooltip. */
    systemLabel?: string
    lightLabel?: string
    darkLabel?: string
    class?: HTMLAttributes["class"]
}>();
const { mode } = useTheme();
const groupName = useLocaleWord(() => props.label, "memento.theme.label", "Theme");
const words = {
    system: useLocaleWord(() => props.systemLabel, "memento.theme.system", "System theme"),
    light: useLocaleWord(() => props.lightLabel, "memento.theme.light", "Light theme"),
    dark: useLocaleWord(() => props.darkLabel, "memento.theme.dark", "Dark theme"),
};
const options = computed<{ value: ThemeMode; label: string; icon: typeof Sun }[]>(() => [
    { value: "system", label: words.system.value, icon: Monitor },
    { value: "light", label: words.light.value, icon: Sun },
    { value: "dark", label: words.dark.value, icon: Moon },
]);

// The pressed one is read-only: pressing it again keeps it on, as in a single-choice group.
function set (value: ThemeMode) {
    mode.value = value;
}

const KEYS: Record<string, 1 | -1 | "first" | "last"> = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1, Home: "first", End: "last" };
function move (event: KeyboardEvent) {
    const step = KEYS[event.key];
    const group = event.currentTarget as HTMLElement;
    const buttons = [...group.querySelectorAll<HTMLButtonElement>("button")];
    const at = buttons.indexOf(document.activeElement as HTMLButtonElement);
    if (step === undefined || at === -1) return;
    event.preventDefault();
    const next = step === "first" ? 0 : step === "last" ? buttons.length - 1 : (at + step + buttons.length) % buttons.length;
    buttons[next]?.focus();
}
</script>

<template>
  <div
    :aria-label="groupName"
    :class="cn('inline-flex items-center gap-0.5 rounded-lg border border-border p-0.5', props.class)"
    data-slot="theme-toggle"
    role="group"
    @keydown="move"
  >
    <Tooltip
      v-for="o in options"
      :key="o.value"
    >
      <TooltipTrigger as-child>
        <OvToggleButton
          :aria-label="o.label"
          :model-value="mode === o.value"
          :pt="{
            root: {
              'data-state': mode === o.value ? 'on' : 'off',
              tabindex: mode === o.value ? 0 : -1,
              class: cn(
                'inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring data-[state=on]:bg-accent data-[state=on]:text-foreground',
                touchTarget,
              ),
            },
            content: { class: 'contents' },
          }"
          :readonly="mode === o.value"
          unstyled
          @update:model-value="(on: boolean) => on && set(o.value)"
        >
          <component
            :is="o.icon"
            aria-hidden="true"
            class="size-3.5"
          />
        </OvToggleButton>
      </TooltipTrigger>
      <TooltipContent>{{ o.label }}</TooltipContent>
    </Tooltip>
  </div>
</template>
