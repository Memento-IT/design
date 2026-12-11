<script setup lang="ts">
// Renderless, as reka's root was: the open state of one tooltip, opened by its trigger's hover (after
// the provider's delay) or keyboard focus, closed by leaving, blurring, pressing it or Escape. It is
// hoverable, as reka's (WCAG 2.2 SC 1.4.13): the pointer may go from the trigger onto the tooltip and
// back across the gap between them (grace.ts); leaving both anywhere else closes it.
import { computed, onBeforeUnmount, ref, shallowRef, useId, watch } from "vue";
import { provideTooltip, useTooltipProvider } from "./context";
import { graceArea, inPolygon } from "./grace";

const props = withDefaults(defineProps<{
    open?: boolean
    defaultOpen?: boolean
    /** Overrides the provider's. */
    delayDuration?: number
    /** Never opens (the trigger stays as it is). */
    disabled?: boolean
}>(), { open: undefined, defaultOpen: false, delayDuration: undefined, disabled: false });
const emit = defineEmits<{ "update:open": [open: boolean] }>();

const provider = useTooltipProvider();
const me = Symbol("tooltip");
const local = ref(props.defaultOpen);
const open = computed(() => props.open ?? local.value);
const delayed = ref(false);
const disabled = computed(() => props.disabled || provider.disabled.value);
let timer: ReturnType<typeof setTimeout> | undefined;
const trigger = shallowRef<HTMLElement | null>(null);
const content = shallowRef<HTMLElement | null>(null);

// While the pointer crosses between trigger and tooltip: closed once it moves out of the way there
// without reaching either.
let stopGrace: (() => void) | undefined;
function endGrace () {
    stopGrace?.();
    stopGrace = undefined;
}
function startGrace (event: PointerEvent, from: HTMLElement | null, to: HTMLElement | null) {
    endGrace();
    if (!open.value || !from || !to || event.pointerType === "touch") {
        setOpen(false);
        return;
    }
    const area = graceArea({ x: event.clientX, y: event.clientY }, from.getBoundingClientRect(), to.getBoundingClientRect());
    const onMove = (move: PointerEvent) => {
        const target = move.target instanceof Node ? move.target : null;
        if (target && (trigger.value?.contains(target) || content.value?.contains(target))) endGrace();
        else if (!inPolygon({ x: move.clientX, y: move.clientY }, area)) setOpen(false);
    };
    document.addEventListener("pointermove", onMove);
    stopGrace = () => document.removeEventListener("pointermove", onMove);
}

function setOpen (value: boolean) {
    clearTimeout(timer);
    endGrace();
    if (value === open.value) return;
    local.value = value;
    emit("update:open", value);
    if (value) {
        provider.current.value = me;
        provider.onOpen();
    } else {
        if (provider.current.value === me) provider.current.value = null;
        provider.onClose();
    }
}

// One at a time: another opening closes this one.
watch(provider.current, current => {
    if (current !== me && open.value) setOpen(false);
});
watch(disabled, off => {
    if (off) setOpen(false);
});
onBeforeUnmount(() => {
    clearTimeout(timer);
    endGrace();
    if (provider.current.value === me) provider.current.value = null;
});

provideTooltip({
    open,
    state: computed(() => (open.value ? (delayed.value ? "delayed-open" : "instant-open") : "closed")),
    disabled,
    contentId: `${useId()}-tooltip`,
    trigger,
    content,
    onTriggerEnter () {
        if (disabled.value) return;
        clearTimeout(timer);
        endGrace();
        if (!provider.isOpenDelayed.value) {
            delayed.value = false;
            setOpen(true);
            return;
        }
        timer = setTimeout(() => {
            delayed.value = true;
            setOpen(true);
        }, props.delayDuration ?? provider.delayDuration.value);
    },
    onTriggerLeave (event) {
        clearTimeout(timer);
        startGrace(event, trigger.value, content.value);
    },
    onContentLeave: event => startGrace(event, content.value, trigger.value),
    onOpen () {
        if (disabled.value) return;
        delayed.value = false;
        setOpen(true);
    },
    onClose: () => setOpen(false),
});
</script>

<template>
  <slot :open="open" />
</template>
