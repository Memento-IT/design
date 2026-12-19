<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed } from "vue";
import { ChevronLeft, ChevronRight, Ellipsis } from "lucide-vue-next";
import { Button } from "../button";
import { fillWord, useLocaleWord } from "../../lib/locale";
import { cn } from "../../lib/utils";
import { paginationItems } from "./range";

/**
 * The pages of a long list, under it: previous, the pages (the first, the last, the current with
 * `siblings` on each side, a gap for the rest) and next. `v-model:page` is 1-based; `total` is the
 * number of items and `pageSize` how many a page holds, so the list and the pages agree. `showRange`
 * adds «21–40 of 214» before them. On a phone only previous, «Page 3 of 11» and next show. One per
 * list, right under it; the app hides it (`v-if`) when the list fits on one page.
 *
 * Built on the kit's Button, not OpenVue's Paginator: its row of pages is a fixed count with no
 * gaps, and its report is a template string, where this shows the first and the last page always.
 * Previous and next stay focusable at the ends (`aria-disabled`), so the focus is not thrown to the
 * page when the last press reaches the end. Words from the app's locale: `memento.pagination`,
 * OpenVue's `aria.previousPageLabel`, `aria.nextPageLabel` and `aria.pageLabel` («Page {page}»),
 * `memento.pageRange` («{0}–{1} of {2}») and `memento.pageOf` («Page {0} of {1}»).
 */
const props = withDefaults(defineProps<{
    page?: number
    total: number
    pageSize?: number
    siblings?: number
    size?: "sm" | "default"
    showRange?: boolean
    label?: string
    previousLabel?: string
    nextLabel?: string
    class?: HTMLAttributes["class"]
}>(), {
    page: 1,
    pageSize: 20,
    siblings: 1,
    size: "default",
});
const emit = defineEmits<{ "update:page": [page: number] }>();

const name = useLocaleWord(() => props.label, "memento.pagination", "Pagination");
const previousWord = useLocaleWord(() => props.previousLabel, "aria.previousPageLabel", "Previous page");
const nextWord = useLocaleWord(() => props.nextLabel, "aria.nextPageLabel", "Next page");
const pageWord = useLocaleWord(() => undefined, "aria.pageLabel", "Page {page}");
const rangeWord = useLocaleWord(() => undefined, "memento.pageRange", "{0}–{1} of {2}");
const pageOfWord = useLocaleWord(() => undefined, "memento.pageOf", "Page {0} of {1}");

const count = computed(() => Math.max(1, Math.ceil(Math.max(0, props.total) / Math.max(1, props.pageSize))));
const current = computed(() => Math.min(Math.max(1, Math.floor(props.page)), count.value));
const items = computed(() => paginationItems(current.value, count.value, props.siblings));
const atStart = computed(() => current.value <= 1);
const atEnd = computed(() => current.value >= count.value);
const range = computed(() => {
    const total = Math.max(0, props.total);
    const first = total === 0 ? 0 : (current.value - 1) * props.pageSize + 1;
    const last = Math.min(current.value * props.pageSize, total);
    return fillWord(rangeWord.value, first, last, total);
});
const pageName = (page: number) => pageWord.value.replace("{page}", String(page));

function go (page: number) {
    const next = Math.min(Math.max(1, page), count.value);
    if (next !== current.value) emit("update:page", next);
}

const sm = computed(() => props.size === "sm");
// Disabled at an end, but still focusable: no hover, no press, the faded look.
const END = "aria-disabled:cursor-default aria-disabled:opacity-50 aria-disabled:hover:bg-transparent aria-disabled:active:scale-100";
</script>

<template>
  <nav
    :aria-label="name"
    :class="cn('flex items-center justify-between gap-x-4 gap-y-2', sm ? 'text-xs' : 'text-sm', props.class)"
    :data-size="size"
    data-slot="pagination"
  >
    <p
      v-if="showRange"
      class="m-0 text-muted-foreground tabular-nums max-sm:hidden"
      data-slot="pagination-range"
    >
      {{ range }}
    </p>
    <ul class="m-0 flex list-none items-center gap-1 p-0 max-sm:w-full max-sm:justify-between sm:ml-auto">
      <li>
        <Button
          :aria-disabled="atStart || undefined"
          :aria-label="previousWord"
          :class="END"
          data-slot="pagination-previous"
          :size="sm ? 'icon-sm' : 'icon'"
          variant="ghost"
          @click="atStart || go(current - 1)"
        >
          <ChevronLeft aria-hidden="true" />
        </Button>
      </li>
      <li
        v-for="item in items"
        :key="item.type === 'page' ? item.page : item.key"
        class="max-sm:hidden"
      >
        <span
          v-if="item.type === 'gap'"
          aria-hidden="true"
          :class="cn('flex items-center justify-center text-muted-foreground', sm ? 'size-8' : 'size-9')"
          data-slot="pagination-gap"
        ><Ellipsis class="size-4" /></span>
        <Button
          v-else
          :aria-current="item.page === current ? 'page' : undefined"
          :aria-label="pageName(item.page)"
          :class="cn('tabular-nums', sm ? 'min-w-7 px-1.5' : 'min-w-8 px-2')"
          data-slot="pagination-page"
          :size="sm ? 'sm' : 'default'"
          :variant="item.page === current ? 'outline' : 'ghost'"
          @click="go(item.page)"
        >
          {{ item.page }}
        </Button>
      </li>
      <li
        class="text-muted-foreground tabular-nums sm:hidden"
        data-slot="pagination-page-of"
      >
        {{ fillWord(pageOfWord, current, count) }}
      </li>
      <li>
        <Button
          :aria-disabled="atEnd || undefined"
          :aria-label="nextWord"
          :class="END"
          data-slot="pagination-next"
          :size="sm ? 'icon-sm' : 'icon'"
          variant="ghost"
          @click="atEnd || go(current + 1)"
        >
          <ChevronRight aria-hidden="true" />
        </Button>
      </li>
    </ul>
  </nav>
</template>
