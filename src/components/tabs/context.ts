import type { InjectionKey } from "vue";

export type TabValue = string | number;

/**
 * What a `TabsTrigger` needs from its `Tabs`: picking a tab on press, before the click lands, and
 * which values have a `TabsContent` (registered while mounted). Tabs used as a filter have none, and
 * a tab may only point `aria-controls` at a panel that can exist.
 */
export const TABS: InjectionKey<{ select: (value: TabValue) => void; panels: Set<TabValue> }> = Symbol("tabs");
