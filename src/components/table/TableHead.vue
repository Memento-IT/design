<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed } from "vue";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-vue-next";
import { cn } from "../../lib/utils";
import type { TableAlign, TableSort } from ".";

/**
 * A column's label (`<th scope="col">`; `scope` changes it, `row` for a row's own label).
 * `sortable` makes the label a button the size of the cell, with the sort's arrow beside it: a
 * faint up-and-down pair while the column is not the sorted one, up or down while it is (`sort`).
 * A press emits `sort` with the direction asked for (`asc` from unsorted, then `desc`, `asc` …);
 * the app sorts, on its side or the server's, and hands `sort` back. `aria-sort` says the state to
 * a screen reader, on sortable columns only. `align="right"` for a column of numbers: the label
 * lines up with them and the arrow moves to its left, so the label's end stays on the edge.
 */
const props = withDefaults(defineProps<{
    class?: HTMLAttributes["class"]
    scope?: "col" | "row" | "colgroup" | "rowgroup"
    sortable?: boolean
    sort?: TableSort
    align?: TableAlign
}>(), {
    scope: "col",
    sort: null,
});
const emit = defineEmits<{ sort: [direction: "asc" | "desc"] }>();

const ariaSort = computed(() => {
    if (!props.sortable) return undefined;
    return props.sort === "asc" ? "ascending" : props.sort === "desc" ? "descending" : "none";
});
function press () {
    emit("sort", props.sort === "asc" ? "desc" : "asc");
}
</script>

<template>
  <th
    :aria-sort="ariaSort"
    :class="cn(
      'text-foreground h-10 px-2 text-left align-middle font-medium whitespace-nowrap [&:has([role=checkbox])]:pr-0 *:[[role=checkbox]]:translate-y-0.5',
      align === 'right' && 'text-right',
      sortable && 'p-0',
      props.class,
    )"
    :data-align="align"
    data-slot="table-head"
    :data-sort="sortable ? (sort ?? 'none') : undefined"
    :scope="scope"
  >
    <button
      v-if="sortable"
      :class="cn(
        'flex h-10 w-full cursor-pointer items-center gap-1.5 rounded-md px-2 font-medium outline-none transition-colors duration-(--motion-fast) hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset pointer-coarse:min-h-11',
        align === 'right' && 'flex-row-reverse',
      )"
      data-slot="table-sort"
      type="button"
      @click="press"
    >
      <span class="truncate"><slot /></span>
      <ArrowUp
        v-if="sort === 'asc'"
        aria-hidden="true"
        class="size-3.5 shrink-0"
        data-icon="asc"
      />
      <ArrowDown
        v-else-if="sort === 'desc'"
        aria-hidden="true"
        class="size-3.5 shrink-0"
        data-icon="desc"
      />
      <ArrowUpDown
        v-else
        aria-hidden="true"
        class="size-3.5 shrink-0 text-muted-foreground opacity-60"
        data-icon="none"
      />
    </button>
    <slot v-else />
  </th>
</template>
