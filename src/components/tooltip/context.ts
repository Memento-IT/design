import { computed, inject, provide, ref, shallowRef, type ComputedRef, type InjectionKey, type Ref, type ShallowRef } from "vue";

/**
 * The tooltips of a `TooltipProvider` (the app's): how long the pointer rests before one opens, and
 * reka's skip-delay, so moving from one trigger to the next within `skipDelayDuration` of the last
 * closing opens the next at once. One tooltip is open at a time.
 */
export interface TooltipProviderContext {
    delayDuration: ComputedRef<number>
    disabled: ComputedRef<boolean>
    /** Whether the next tooltip waits for the delay (no tooltip closed just now). */
    isOpenDelayed: Ref<boolean>
    /** The open tooltip. */
    current: ShallowRef<symbol | null>
    onOpen: () => void
    onClose: () => void
}

export interface TooltipProviderProps {
    /** ms the pointer rests on a trigger before its tooltip opens. */
    delayDuration?: number
    /** ms after a tooltip closes during which the next opens without the delay. */
    skipDelayDuration?: number
    disabled?: boolean
}

const PROVIDER: InjectionKey<TooltipProviderContext> = Symbol("tooltip-provider");

export function createTooltipProvider (props: TooltipProviderProps): TooltipProviderContext {
    const isOpenDelayed = ref(true);
    let skip: ReturnType<typeof setTimeout> | undefined;
    return {
        delayDuration: computed(() => props.delayDuration ?? 700),
        disabled: computed(() => props.disabled ?? false),
        isOpenDelayed,
        current: shallowRef(null),
        onOpen () {
            clearTimeout(skip);
            isOpenDelayed.value = false;
        },
        onClose () {
            clearTimeout(skip);
            skip = setTimeout(() => (isOpenDelayed.value = true), props.skipDelayDuration ?? 300);
        },
    };
}

export function provideTooltipProvider (props: TooltipProviderProps): TooltipProviderContext {
    const ctx = createTooltipProvider(props);
    provide(PROVIDER, ctx);
    return ctx;
}

/** A tooltip outside any provider gets one of its own, with reka's defaults. */
export function useTooltipProvider (): TooltipProviderContext {
    return inject(PROVIDER, () => createTooltipProvider({}), true);
}

/** What a `Tooltip` shares with its trigger and content. */
export interface TooltipContext {
    open: ComputedRef<boolean>
    /** reka's `data-state`: opened after the delay, at once (skip-delay, focus), or closed. */
    state: ComputedRef<"delayed-open" | "instant-open" | "closed">
    disabled: ComputedRef<boolean>
    contentId: string
    trigger: ShallowRef<HTMLElement | null>
    /** The open panel (`TooltipContent`'s). */
    content: ShallowRef<HTMLElement | null>
    /** The pointer came onto the trigger: open after the delay (none within the skip-delay). */
    onTriggerEnter: () => void
    /** The pointer left the trigger: it may cross to the open tooltip (grace.ts), else it closes. */
    onTriggerLeave: (event: PointerEvent) => void
    /** The pointer left the tooltip: it may cross back to the trigger, else it closes. */
    onContentLeave: (event: PointerEvent) => void
    /** Open now (keyboard focus). */
    onOpen: () => void
    onClose: () => void
}

const KEY: InjectionKey<TooltipContext> = Symbol("tooltip");

export function provideTooltip (ctx: TooltipContext): void {
    provide(KEY, ctx);
}

export function useTooltip (part: string): TooltipContext {
    const ctx = inject(KEY, null);
    if (!ctx) throw new Error(`<${part}> must be used within <Tooltip>`);
    return ctx;
}
