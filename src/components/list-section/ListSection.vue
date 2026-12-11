<script setup lang="ts">
import { ChevronRight } from "lucide-vue-next";
import type { HTMLAttributes } from "vue";
import { ref, useId, watch } from "vue";
import { cn } from "../../lib/utils";

/**
 * A titled group of rows, folded or open, the way T3 Code sections its thread list: no card, a
 * quiet header with the title and a mono count, the rows under it. The heading wraps its toggle
 * button (the accordion pattern), so screen readers can jump between groups; `why` sits outside
 * the button. The `lead` slot puts a control before the title (a "select all" box) and the
 * `actions` slot one at the end of the header, both outside the button. `v-model:open` keeps the
 * state with the caller (Work remembers it per device); without it the section keeps its own.
 * The title is muted, not white: it labels the rows, the rows are what is read.
 */
const props = withDefaults(
    defineProps<{ title: string; count?: number; why?: string; open?: boolean; id?: string; class?: HTMLAttributes["class"] }>(),
    { open: true },
);
const emit = defineEmits<{ "update:open": [open: boolean] }>();
const isOpen = ref(props.open);
watch(
    () => props.open,
    o => (isOpen.value = o),
);
function toggle () {
    isOpen.value = !isOpen.value;
    emit("update:open", isOpen.value);
}
const panel = useId();
</script>

<template>
  <section
    :class="cn('mb-6', props.class)"
    :data-group="id ?? title"
    data-slot="list-section"
  >
    <div class="flex min-h-9 flex-wrap items-center gap-x-2 border-b border-border pb-1">
      <div
        v-if="$slots.lead"
        class="flex items-center pl-2"
      >
        <slot name="lead" />
      </div>
      <h2 class="m-0 min-w-0 text-sm">
        <button
          :aria-controls="panel"
          :aria-expanded="isOpen"
          class="flex items-center gap-1.5 rounded-md px-1 py-1 text-left font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground max-md:min-h-11"
          type="button"
          @click="toggle"
        >
          <ChevronRight
            aria-hidden="true"
            class="size-3.5 text-muted-foreground transition-transform duration-150"
            :class="isOpen && 'rotate-90'"
          />
          <span>{{ title }}</span>
          <span
            v-if="count !== undefined"
            class="font-mono text-xs font-normal text-muted-foreground tabular-nums"
            data-testid="group-count"
          >{{ count }}</span>
        </button>
      </h2>
      <p
        v-if="why"
        class="m-0 basis-full px-1 text-xs text-muted-foreground md:basis-auto md:truncate"
      >
        {{ why }}
      </p>
      <div
        v-if="$slots.actions"
        class="ml-auto flex items-center gap-2"
      >
        <slot name="actions" />
      </div>
    </div>
    <div
      v-if="isOpen"
      :id="panel"
      class="pt-1"
    >
      <slot />
    </div>
  </section>
</template>
