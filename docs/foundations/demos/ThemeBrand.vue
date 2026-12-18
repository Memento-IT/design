<script setup lang="ts">
import { useMutationObserver } from "@vueuse/core";
import { computed, onMounted, ref } from "vue";

import { Badge } from "@memento/ui/badge";
import { Button } from "@memento/ui/button";
import { Callout } from "@memento/ui/callout";
import { Checkbox } from "@memento/ui/checkbox";
import { Label } from "@memento/ui/label";
import { StatusDot } from "@memento/ui/status-dot";
import { Switch } from "@memento/ui/switch";

/**
 * Another company's theme, live: the panel sets the three brand variables and takes the page's
 * theme class, so the tokens are worked out again inside it with the new hue and chroma.
 */
const hue = ref(256);
const chroma = ref(0.76);
const PRESETS = [
    { label: "Memento IT", hue: 256, chroma: 0.76 },
    { label: "Teal", hue: 190, chroma: 0.6 },
    { label: "Violet", hue: 295, chroma: 0.8 },
    { label: "Green", hue: 150, chroma: 0.55 }
];

const dark = ref(false);
const read = () => (dark.value = document.documentElement.classList.contains("dark"));
onMounted(read);
useMutationObserver(document.documentElement, read, { attributes: true, attributeFilter: ["class"] });

// The light primary at the kit's tuned lightness (0.485), its chroma scaled as the others are.
const vars = computed(() => ({
    "--brand-hue": String(hue.value),
    // Set here too: on :root it follows --brand-hue, but a subtree inherits the root's value.
    "--neutral-hue": String(hue.value),
    "--brand-chroma": String(chroma.value),
    "--brand-primary": `oklch(0.485 ${(0.164 * chroma.value / 0.76).toFixed(3)} ${hue.value})`
}));
const css = computed(() => `:root {\n  --brand-hue: ${hue.value};\n  --brand-chroma: ${chroma.value};\n  --brand-primary: ${vars.value["--brand-primary"]};\n}`);
</script>

<template>
  <div class="flex flex-col gap-4">
    <div class="flex flex-wrap items-end gap-x-6 gap-y-3">
      <label class="flex flex-col gap-1 text-xs text-muted-foreground">
        Hue {{ hue }}
        <input
          v-model.number="hue"
          class="w-48 accent-(--primary)"
          max="360"
          min="0"
          type="range"
        >
      </label>
      <label class="flex flex-col gap-1 text-xs text-muted-foreground">
        Chroma {{ chroma.toFixed(2) }}
        <input
          v-model.number="chroma"
          class="w-48 accent-(--primary)"
          max="1"
          min="0"
          step="0.01"
          type="range"
        >
      </label>
      <div class="flex flex-wrap gap-1.5">
        <Button
          v-for="p in PRESETS"
          :key="p.label"
          size="sm"
          variant="outline"
          @click="hue = p.hue; chroma = p.chroma"
        >
          {{ p.label }}
        </Button>
      </div>
    </div>

    <div
      class="flex flex-col gap-4 rounded-xl border border-border bg-background p-5 text-foreground"
      :class="dark ? 'dark' : 'light'"
      :style="vars"
    >
      <div class="flex flex-wrap items-center gap-3">
        <Button>Save changes</Button>
        <Button variant="outline">
          Export
        </Button>
        <Button variant="link">
          Show all
        </Button>
        <Badge>3 new</Badge>
      </div>
      <div class="flex flex-wrap items-center gap-5">
        <div class="flex items-center gap-2">
          <Checkbox
            id="theme-demo-check"
            :default-value="true"
          />
          <Label for="theme-demo-check">Notify me</Label>
        </div>
        <div class="flex items-center gap-2">
          <Switch
            id="theme-demo-switch"
            :default-value="true"
          />
          <Label for="theme-demo-switch">Nightly backup</Label>
        </div>
        <span class="flex items-center gap-2 text-sm"><StatusDot
          decorative
          status="running"
        />Syncing</span>
        <span class="flex items-center gap-2 text-sm"><StatusDot
          decorative
          status="waiting"
        />Needs approval</span>
      </div>
      <Callout status="running">
        The neutrals lean to the hue too: look at the page's grey.
      </Callout>
    </div>
    <pre class="m-0 overflow-x-auto rounded-lg bg-muted p-3 font-mono text-xs">{{ css }}</pre>
  </div>
</template>
