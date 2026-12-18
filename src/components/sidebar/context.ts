import { computed, inject, provide, ref, type ComputedRef, type InjectionKey, type Ref } from "vue";

/**
 * What a `SidebarProvider` shares with the sidebar's parts and with the app (`useSidebar()`): whether
 * the phone's menu (the sidebar in a sheet) is open, and whether the window is a phone's.
 */
export interface SidebarContext {
    /** The phone's menu is open. */
    open: ComputedRef<boolean>
    setOpen: (open: boolean) => void
    /** Below `md` (768 px): the sidebar is a sheet, opened by `SidebarTrigger`. */
    isMobile: Readonly<Ref<boolean>>
}

const KEY: InjectionKey<SidebarContext> = Symbol("sidebar");

export function provideSidebar (props: { open?: boolean }, emit: (open: boolean) => void, isMobile: Readonly<Ref<boolean>>): SidebarContext {
    const local = ref(false);
    const ctx: SidebarContext = {
        open: computed(() => props.open ?? local.value),
        setOpen (open) {
            local.value = open;
            emit(open);
        },
        isMobile,
    };
    provide(KEY, ctx);
    return ctx;
}

/** The `SidebarProvider` around: open or close the phone's menu, know whether it is a phone. */
export function useSidebar (): SidebarContext {
    const ctx = inject(KEY, null);
    if (!ctx) throw new Error("useSidebar() and the sidebar's parts must be used within <SidebarProvider>");
    return ctx;
}

/** A `SidebarGroup`'s label id, which the group points at once a label is there. */
export interface SidebarGroupContext {
    labelId: string
    labelled: Ref<boolean>
}
export const GROUP_KEY: InjectionKey<SidebarGroupContext> = Symbol("sidebar-group");
