<script setup lang="ts">
/**
 * The site's search: VitePress's local index (built from every page at build time), searched with
 * MiniSearch as VitePress's own box does, and shown in the kit's Command inside a Dialog: the ⌘K
 * palette an app builds from the same parts. «/» or ⌘K opens it.
 */
import localSearchIndex from "@localSearchIndex";
import { FileText, Hash, Search } from "lucide-vue-next";
import MiniSearch from "minisearch";
import { computed, markRaw, onMounted, onUnmounted, ref, shallowRef, watch } from "vue";
import { useRouter, withBase } from "vitepress";

import { Command, type CommandGroup, type CommandOption } from "@memento/ui/command";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@memento/ui/dialog";
import { Kbd, KbdGroup } from "@memento/ui/kbd";

interface Hit { id: string; title: string; titles: string[] }

const router = useRouter();
const open = ref(false);
const query = ref("");
const index = shallowRef<MiniSearch<Hit> | null>(null);

async function load () {
    if (index.value) return;
    const data = await localSearchIndex["root"]?.();
    if (!data) return;
    index.value = markRaw(MiniSearch.loadJSON<Hit>(data.default, {
        fields: ["title", "titles", "text"],
        storeFields: ["title", "titles"],
        searchOptions: { fuzzy: 0.2, prefix: true, boost: { title: 4, text: 2, titles: 1 } }
    }));
}
watch(open, value => {
    if (value) void load();
    else query.value = "";
});

function go (id: string) {
    open.value = false;
    void router.go(withBase(id));
}

/** The hits, grouped by page (a page's own hit and its sections'), best page first. */
const groups = computed<CommandGroup[]>(() => {
    const text = query.value.trim();
    if (!index.value || !text) return [];
    const pages = new Map<string, CommandOption[]>();
    for (const hit of index.value.search(text).slice(0, 20) as unknown as Hit[]) {
        const page = hit.titles[0] ?? hit.title;
        const section = hit.titles.length > 0;
        const label = section ? [...hit.titles.slice(1), hit.title].join(" › ") : hit.title;
        const options = pages.get(page) ?? [];
        // The page itself first, then its sections in the order of their score.
        options[section ? "push" : "unshift"]({
            value: hit.id,
            label,
            icon: section ? Hash : FileText,
            select: () => go(hit.id)
        });
        pages.set(page, options);
    }
    return [...pages].map(([heading, options]) => ({ heading, options }));
});

const mac = ref(false);
function onKey (event: KeyboardEvent) {
    const target = event.target as HTMLElement;
    const typing = /input|textarea|select/i.test(target.tagName) || target.isContentEditable;
    if ((event.key === "k" && (event.metaKey || event.ctrlKey)) || (event.key === "/" && !typing)) {
        event.preventDefault();
        open.value = true;
    }
}
onMounted(() => {
    mac.value = /Mac|iPhone|iPad/.test(navigator.platform);
    document.addEventListener("keydown", onKey);
});
onUnmounted(() => document.removeEventListener("keydown", onKey));
</script>

<template>
  <button
    class="flex h-8 min-w-0 items-center gap-2 rounded-lg border border-input bg-card px-2.5 text-sm text-muted-foreground shadow-xs outline-none transition-colors hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring max-md:size-11 max-md:justify-center max-md:border-0 max-md:bg-transparent max-md:shadow-none md:w-64"
    type="button"
    @click="open = true"
  >
    <Search
      aria-hidden="true"
      class="size-4 shrink-0 max-md:size-5"
    />
    <span class="flex-1 text-left max-md:sr-only">Search</span>
    <KbdGroup
      aria-hidden="true"
      class="max-md:hidden"
    >
      <Kbd>{{ mac ? "⌘" : "Ctrl" }}</Kbd><Kbd>K</Kbd>
    </KbdGroup>
  </button>
  <Dialog v-model:open="open">
    <DialogContent
      class="top-[15%] translate-y-0 gap-0 overflow-hidden p-0 sm:max-w-xl"
      :show-close-button="false"
    >
      <DialogTitle class="sr-only">
        Search the site
      </DialogTitle>
      <DialogDescription class="sr-only">
        Type to find a page or a section. Arrow keys move, Enter opens.
      </DialogDescription>
      <Command
        v-model:query="query"
        :groups="groups"
        input-label="Search the site"
        list-label="Results"
        placeholder="Search colours, components, tokens…"
      >
        <template #empty>
          {{ query.trim() ? "Nothing matches." : "Type to search the site." }}
        </template>
      </Command>
    </DialogContent>
  </Dialog>
</template>
