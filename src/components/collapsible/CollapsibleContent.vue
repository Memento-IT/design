<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed } from "vue";
import { cn } from "../../lib/utils";
import { useCollapsible } from "./context";
import { foldBox, foldInner, foldTransition } from "./fold";

/**
 * What the trigger folds: it grows to its height as it opens and shrinks back as it closes
 * (`--motion-base`; instant under reduced motion). Folded, it is not rendered; `force-mount` keeps
 * it in the page, hidden, so a draft typed in it is kept. While it closes it is `inert`, so the
 * focus cannot land in what is leaving. `class` is on the box inside the fold (its padding folds
 * with it).
 */
defineOptions({ inheritAttrs: false });
const props = defineProps<{ forceMount?: boolean; class?: HTMLAttributes["class"] }>();

const ctx = useCollapsible("CollapsibleContent");
const open = computed(() => ctx.open.value);
</script>

<template>
  <Transition v-bind="foldTransition">
    <div
      v-if="forceMount || open"
      v-show="open"
      :id="ctx.contentId"
      :class="foldBox"
      data-slot="collapsible-content"
      :data-state="open ? 'open' : 'closed'"
      :inert="!open"
    >
      <div :class="foldInner">
        <div
          v-bind="$attrs"
          :class="cn(props.class)"
        >
          <slot />
        </div>
      </div>
    </div>
  </Transition>
</template>
