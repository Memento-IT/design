<script setup lang="ts">
import { Github, Menu } from "lucide-vue-next";
import { computed, onMounted, ref, watch } from "vue";
import { useData, useRoute, withBase } from "vitepress";

import { Breadcrumb } from "@memento/ui/breadcrumb";
import { Sheet, SheetContent, SheetDescription, SheetTitle } from "@memento/ui/sheet";
import { Toaster } from "@memento/ui/sonner";
import { ThemeToggle } from "@memento/ui/theme-toggle";
import { TooltipProvider } from "@memento/ui/tooltip";

import pkg from "../../../package.json";
import { sectionOf } from "./nav";
import SiteNav from "./SiteNav.vue";
import SiteSearch from "./SiteSearch.vue";

/**
 * The console's frame: the menu on the frame's colour, the page an inset panel with a top bar, its
 * title the only large heading and one lead line under it (the kit's page header convention).
 */
const { frontmatter, page } = useData();
const route = useRoute();
const menuOpen = ref(false);

/** VitePress's path for the page, as the menu writes it (a folder's index included). */
const path = computed(() => (route.path.endsWith("/") ? `${route.path}index.html` : route.path));
const title = computed(() => (page.value.isNotFound ? "Not here" : (frontmatter.value["title"] as string | undefined) ?? page.value.title));
const crumbs = computed(() => {
    const section = sectionOf(path.value);
    return section ? [{ label: section.label, class: "max-md:hidden" }, { label: title.value, class: "min-w-0" }] : [{ label: title.value }];
});
watch(path, () => (menuOpen.value = false));

// VitePress's copy buttons belong to its default theme: the site wires its own.
onMounted(() => {
    document.addEventListener("click", event => {
        const button = (event.target as HTMLElement).closest("button.copy");
        const code = button?.parentElement?.querySelector("pre code");
        if (!button || !code) return;
        void navigator.clipboard.writeText(code.textContent ?? "").then(() => {
            button.classList.add("copied");
            setTimeout(() => button.classList.remove("copied"), 1500);
        });
    });
});
</script>

<template>
  <TooltipProvider>
    <a
      class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-(--z-toast) focus:rounded-md focus:bg-background focus:px-3 focus:py-2 focus:shadow"
      href="#main"
    >Skip to content</a>
    <div class="flex min-h-dvh w-full max-w-full overflow-x-clip bg-sidebar">
      <aside
        aria-label="Sidebar"
        class="sticky top-0 hidden h-dvh w-60 shrink-0 bg-sidebar text-sidebar-foreground md:block"
      >
        <SiteNav :path="path" />
      </aside>
      <Sheet v-model:open="menuOpen">
        <SheetContent
          class="w-72 gap-0 bg-sidebar p-0 pt-safe pb-safe pl-safe text-sidebar-foreground"
          side="left"
        >
          <SheetTitle class="sr-only">
            Menu
          </SheetTitle>
          <SheetDescription class="sr-only">
            The site's pages
          </SheetDescription>
          <SiteNav
            :path="path"
            @navigate="menuOpen = false"
          />
        </SheetContent>
      </Sheet>

      <div class="flex min-w-0 flex-1 flex-col bg-background md:my-2 md:mr-2 md:min-h-[calc(100dvh-1rem)] md:rounded-xl md:border md:border-border">
        <header class="sticky top-0 z-(--z-bar) flex h-[calc(3rem+env(safe-area-inset-top))] shrink-0 items-center gap-2 bg-background pt-safe pr-2 pl-2 md:rounded-t-xl md:px-4">
          <button
            aria-label="Open the menu"
            class="inline-flex size-11 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring md:hidden"
            type="button"
            @click="menuOpen = true"
          >
            <Menu
              aria-hidden="true"
              class="size-5"
            />
          </button>
          <Breadcrumb
            class="min-w-0 flex-1"
            :items="crumbs"
            list-class="flex-nowrap"
            separator-class="max-md:hidden"
          />
          <SiteSearch />
          <ClientOnly>
            <ThemeToggle class="max-md:hidden" />
          </ClientOnly>
          <a
            aria-label="Memento-IT/design on GitHub"
            class="inline-flex size-8 items-center justify-center rounded-md text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-md:size-11"
            href="https://github.com/Memento-IT/design"
            rel="noopener"
            target="_blank"
          >
            <Github
              aria-hidden="true"
              class="size-4"
            />
          </a>
        </header>

        <main
          id="main"
          class="min-w-0 flex-1 px-4 pt-6 pb-16 outline-none lg:px-10"
          tabindex="-1"
        >
          <div class="mx-auto max-w-5xl">
            <header class="mb-8">
              <h1 class="m-0 text-xl">
                {{ title }}
              </h1>
              <p
                v-if="frontmatter.description && !page.isNotFound"
                class="mt-1 mb-0 max-w-2xl text-muted-foreground"
              >
                {{ frontmatter.description }}
              </p>
            </header>
            <article
              v-if="!page.isNotFound"
              class="doc"
            >
              <Content />
            </article>
            <article
              v-else
              class="doc"
            >
              <p>There is no page at this address. <a :href="withBase('/index.html')">Back to the start</a>.</p>
            </article>
          </div>
        </main>
        <footer class="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-border px-4 py-4 text-xs text-muted-foreground lg:px-10">
          <span class="font-mono tabular-nums">@memento/ui {{ pkg.version }}</span>
          <ClientOnly>
            <ThemeToggle class="md:hidden" />
          </ClientOnly>
        </footer>
      </div>
    </div>
    <ClientOnly>
      <Toaster />
    </ClientOnly>
  </TooltipProvider>
</template>
