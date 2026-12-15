<script setup lang="ts">
/*
 * Where `useConfirm()`'s questions are drawn: mount it once, near the app's root. Each question is
 * an AlertDialog (its parts, so it looks and behaves as one: modal, Escape and the cancel answer
 * «no», the cancel has the focus, the focus goes back to what had it). One at a time: a question
 * asked while one is open waits, and opens once the first has closed and handed the focus back, so
 * the second also returns it there. OpenVue's ConfirmationService is not used: its options are
 * callbacks and styled-mode classes (`acceptClass`), and its ConfirmDialog is a second dialog
 * surface beside the kit's.
 */
import type { HTMLAttributes } from "vue";
import type { ConfirmOptions, ConfirmRequest } from "./state";
import { computed, markRaw, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle
} from "../alert-dialog";
import { hosts, pending } from "./state";

const props = defineProps<{
    /** The safe answer's words for every question that does not name its own: the app's language, once. */
    cancelLabel: string
    /** The panel's class, for every question. */
    class?: HTMLAttributes["class"]
}>();

defineSlots<{
    /** Between the text and the buttons: what the app draws from a question's `data`. */
    details?: (scope: { options: ConfirmOptions }) => unknown
}>();

interface Shown {
    request: ConfirmRequest
    open: boolean
}

const me = Symbol("confirm-host");
const active = computed(() => hosts[0] === me);
const shown = ref<Shown[]>([]);
const asking = computed(() => shown.value.some(item => item.open));
let advancing = false;

function answer (item: Shown, yes: boolean) {
    if (!item.open) return;
    item.open = false;
    item.request.resolve(yes);
}

/** Confirmed: the answer is `true` at once, or once the question's `action` has done its work. */
function confirmed (item: Shown): unknown {
    const work = item.request.options.action?.();
    if (work && typeof (work as PromiseLike<unknown>).then === "function") {
        return Promise.resolve(work).then(() => answer(item, true));
    }
    answer(item, true);
    return undefined;
}

// The next question opens after this render's focus return (a post-flush watcher of the closing
// dialog), so it notes the page's element as the one to go back to, not the closing button.
watch([active, asking, () => pending.length], () => {
    if (!active.value || asking.value || pending.length === 0 || advancing) return;
    advancing = true;
    void nextTick(() => {
        advancing = false;
        const request = active.value && !asking.value ? pending.shift() : undefined;
        if (!request) return;
        // The one that just closed stays while it animates out; older ones are gone. The request is
        // raw: its `data` may hold components, which must not turn reactive.
        shown.value = [...shown.value.slice(-1), { request: markRaw(request), open: true }];
    });
}, { immediate: true });

onMounted(() => hosts.push(me));
onBeforeUnmount(() => {
    hosts.splice(hosts.indexOf(me), 1);
    for (const item of shown.value) answer(item, false);
    // The last host gone: nothing will ever draw what waits.
    if (hosts.length === 0) for (const request of pending.splice(0)) request.resolve(false);
});
</script>

<template>
  <template v-if="active">
    <AlertDialog
      v-for="item in shown"
      :key="item.request.id"
      :open="item.open"
      @update:open="open => open || answer(item, false)"
    >
      <AlertDialogContent :class="props.class">
        <AlertDialogHeader>
          <AlertDialogTitle>{{ item.request.options.title }}</AlertDialogTitle>
          <AlertDialogDescription v-if="item.request.options.description">
            {{ item.request.options.description }}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <slot
          name="details"
          :options="item.request.options"
        />
        <AlertDialogFooter>
          <AlertDialogCancel>{{ item.request.options.cancelLabel ?? cancelLabel }}</AlertDialogCancel>
          <AlertDialogAction
            data-slot="confirm-action"
            :variant="item.request.options.destructive ? 'destructive' : 'default'"
            @click="() => confirmed(item)"
          >
            {{ item.request.options.confirmLabel }}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  </template>
</template>
