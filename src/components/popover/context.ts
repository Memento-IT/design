import { computed, inject, provide, ref, shallowRef, useId, type ComputedRef, type InjectionKey, type ShallowRef } from "vue";

/** What a `Popover` root shares with its trigger and content. */
export interface PopoverContext {
    open: ComputedRef<boolean>
    setOpen: (open: boolean) => void
    /** The trigger's element: the panel is placed against it and the focus goes back to it. */
    trigger: ShallowRef<HTMLElement | null>
    contentId: string
}

const KEY: InjectionKey<PopoverContext> = Symbol("popover");

export interface PopoverRootProps {
    open?: boolean
    defaultOpen?: boolean
}

/** The root's state: controlled through `v-model:open`, or its own from `default-open`. */
export function providePopover (props: PopoverRootProps, emit: (e: "update:open", open: boolean) => void): PopoverContext {
    const local = ref(props.defaultOpen ?? false);
    const ctx: PopoverContext = {
        open: computed(() => props.open ?? local.value),
        setOpen (open) {
            if (open === (props.open ?? local.value)) return;
            local.value = open;
            emit("update:open", open);
        },
        trigger: shallowRef(null),
        contentId: `${useId()}-popover`,
    };
    provide(KEY, ctx);
    return ctx;
}

export function usePopover (part: string): PopoverContext {
    const ctx = inject(KEY, null);
    if (!ctx) throw new Error(`<${part}> must be used within <Popover>`);
    return ctx;
}
