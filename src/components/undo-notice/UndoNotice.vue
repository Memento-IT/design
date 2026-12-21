<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Undo2 } from "lucide-vue-next";
import { computed, nextTick, onBeforeUnmount, ref, useTemplateRef, watch } from "vue";
import { Button } from "../button";
import { NOTIFY_UNDO_DURATION } from "../sonner/notify";
import { useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";

/*
 * «Done. Undo» in place of «Are you sure?», in the page, where the action happened: above the list
 * a row just left, on a screen the reader keeps watching (Playout's live screens). The caller acts
 * at once, opens this, and puts things back on `undo`. For an action whose result is not in sight,
 * `notify.success(…, { undo })` is the same offer as a toast.
 *
 * - Its time shows as a bar along its bottom edge, which empties over `timeout`; the bar and the
 *   clock stop while the pointer is over it or the focus is in it, so a keyboard reader who reached
 *   Undo is never timed out of it, and go on with the time that was left.
 * - A polite live region that stays in the page (only its content comes and goes), so the message
 *   is read without moving the focus. `live: false` when the app says it itself.
 * - A new message while open is a new offer: the full time again.
 * - `focus()` puts the focus on Undo, for a caller whose button left with the action.
 */

const props = withDefaults(defineProps<{
    /** What was done: «Ticket #4821 archived». */
    message: string
    /** The button's word; by default the app's locale (`memento.undo`), else "Undo". */
    undoLabel?: string
    /** A second button that closes the offer («Keep it»); none without a word. */
    dismissLabel?: string
    /** ms before the offer lapses; 0 keeps it until answered. */
    timeout?: number
    /** Be a polite live region. Off when the app announces the message itself. */
    live?: boolean
    class?: HTMLAttributes["class"]
}>(), { timeout: NOTIFY_UNDO_DURATION, live: true });

const open = defineModel<boolean>("open", { default: false });

const emit = defineEmits<{
    /** Undo was pressed: put things back. */
    undo: []
    /** The second button was pressed. */
    dismiss: []
    /** The time ran out unanswered. */
    expire: []
}>();

const undoText = useLocaleWord(() => props.undoLabel, "memento.undo", "Undo");
const panel = useTemplateRef<HTMLElement>("panel");
const undoButton = useTemplateRef<{ $el?: HTMLElement }>("undoButton");

const hovered = ref(false);
const focused = ref(false);
const held = computed(() => hovered.value || focused.value);
/** Bumped for each new offer: the bar starts again. */
const round = ref(0);

let timer: ReturnType<typeof setTimeout> | undefined;
let remaining = 0;
let startedAt = 0;

function stop () {
    clearTimeout(timer);
    timer = undefined;
}
function run () {
    stop();
    if (!open.value || held.value || props.timeout <= 0) return;
    startedAt = Date.now();
    timer = setTimeout(() => close("expire"), remaining);
}
function hold () {
    if (timer === undefined) return;
    stop();
    remaining = Math.max(0, remaining - (Date.now() - startedAt));
}
function close (why: "undo" | "dismiss" | "expire") {
    stop();
    open.value = false;
    if (why === "undo") emit("undo");
    else if (why === "dismiss") emit("dismiss");
    else emit("expire");
}

watch(held, isHeld => (isHeld ? hold() : run()));
watch([open, () => props.message, () => props.timeout], ([isOpen]) => {
    stop();
    if (!isOpen) {
        hovered.value = false;
        focused.value = false;
        return;
    }
    remaining = props.timeout;
    round.value++;
    run();
}, { immediate: true });
onBeforeUnmount(stop);

function onFocusOut (event: FocusEvent) {
    // From one of its buttons to the other is not leaving it.
    if (panel.value?.contains(event.relatedTarget as Node | null)) return;
    focused.value = false;
}

/** Puts the focus on Undo. */
async function focus () {
    await nextTick();
    undoButton.value?.$el?.focus();
}

defineExpose({ focus });
</script>

<template>
  <div
    :aria-atomic="live ? 'true' : undefined"
    :aria-live="live ? 'polite' : undefined"
    :class="props.class"
    data-slot="undo-notice-region"
    :role="live ? 'status' : undefined"
  >
    <div
      v-if="open"
      ref="panel"
      class="relative flex flex-wrap items-center justify-between gap-x-3 gap-y-2 overflow-hidden rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground shadow-xs"
      :data-held="held ? '' : undefined"
      data-slot="undo-notice"
      @focusin="focused = true"
      @focusout="onFocusOut"
      @pointerenter="hovered = true"
      @pointerleave="hovered = false"
    >
      <p
        class="m-0 min-w-0 flex-[1_1_12rem]"
        data-slot="undo-notice-message"
      >
        {{ message }}
      </p>
      <div class="flex flex-wrap items-center gap-2">
        <Button
          ref="undoButton"
          data-slot="undo-notice-undo"
          size="sm"
          variant="outline"
          @click="close('undo')"
        >
          <Undo2 aria-hidden="true" />
          {{ undoText }}
        </Button>
        <Button
          v-if="dismissLabel"
          data-slot="undo-notice-dismiss"
          size="sm"
          variant="ghost"
          @click="close('dismiss')"
        >
          {{ dismissLabel }}
        </Button>
      </div>
      <!-- The time left. It moves under reduced motion too: it is the time, not decoration. -->
      <span
        v-if="timeout > 0"
        :key="round"
        aria-hidden="true"
        class="pointer-events-none absolute inset-x-0 bottom-0 h-0.75 origin-left animate-countdown bg-muted-foreground"
        data-keep-motion
        data-slot="undo-notice-countdown"
        :style="{ animationDuration: `${timeout}ms`, animationPlayState: held ? 'paused' : 'running' }"
      />
    </div>
  </div>
</template>
