import { computed, inject, provide, ref, useId, type ComputedRef, type InjectionKey } from "vue";

/** What a `Collapsible` root shares with its trigger and content. */
export interface CollapsibleContext {
    open: ComputedRef<boolean>
    disabled: ComputedRef<boolean>
    setOpen: (open: boolean) => void
    contentId: string
}

const KEY: InjectionKey<CollapsibleContext> = Symbol("collapsible");

export interface CollapsibleRootProps {
    open?: boolean
    defaultOpen?: boolean
    disabled?: boolean
}

/** The root's state: controlled through `v-model:open`, or its own from `default-open`. */
export function provideCollapsible (props: CollapsibleRootProps, emit: (e: "update:open", open: boolean) => void): CollapsibleContext {
    const local = ref(props.defaultOpen ?? false);
    const ctx: CollapsibleContext = {
        open: computed(() => props.open ?? local.value),
        disabled: computed(() => props.disabled ?? false),
        setOpen (open) {
            if (open === (props.open ?? local.value)) return;
            local.value = open;
            emit("update:open", open);
        },
        contentId: `${useId()}-collapsible`,
    };
    provide(KEY, ctx);
    return ctx;
}

export function useCollapsible (part: string): CollapsibleContext {
    const ctx = inject(KEY, null);
    if (!ctx) throw new Error(`<${part}> must be used within <Collapsible>`);
    return ctx;
}
