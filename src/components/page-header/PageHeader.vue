<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import type { PageHeaderBack } from ".";
import { ArrowLeft } from "lucide-vue-next";
import { RouterLink } from "vue-router";
import { cn } from "../../lib/utils";

/**
 * Every page's header (theme.css's layout conventions): the title, the page's only `text-xl` and
 * its `h1`; a one-line `lead`; the page's actions in the default slot, on the right, wrapping under
 * the title when there is no room beside it. `back` is the way up for a detail page, on phones
 * only: there the top bar shows just the current crumb; on a desktop its breadcrumb is the way
 * back, so a link here would say it twice. The `lead` slot takes what a plain line cannot (a link
 * in it); `below` takes a detail page's state, a `PropertyList`, under the title. No outer
 * margin, as every kit part: the page's column spaces it (`gap-5` under the header).
 */
const props = defineProps<{
    title: string
    lead?: string
    back?: PageHeaderBack
    class?: HTMLAttributes["class"]
}>();

const BACK = "-ml-1 inline-flex min-h-11 items-center gap-1 rounded-md px-1 text-sm text-muted-foreground no-underline outline-none transition-colors duration-(--motion-fast) hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring";
</script>

<template>
  <header
    :class="cn('flex flex-col gap-4', props.class)"
    data-slot="page-header"
  >
    <div class="flex flex-wrap items-end justify-between gap-3">
      <div class="min-w-0">
        <p
          v-if="back"
          class="m-0 mb-1 md:hidden"
          data-slot="page-header-back"
        >
          <RouterLink
            v-if="back.to"
            :class="BACK"
            :to="back.to"
          >
            <ArrowLeft
              aria-hidden="true"
              class="size-4"
            />{{ back.label }}
          </RouterLink>
          <a
            v-else
            :class="BACK"
            :href="back.href"
          >
            <ArrowLeft
              aria-hidden="true"
              class="size-4"
            />{{ back.label }}
          </a>
        </p>
        <h1
          class="m-0 text-xl break-words"
          data-slot="page-header-title"
        >
          {{ title }}
        </h1>
        <p
          v-if="lead"
          class="m-0 mt-0.5 max-w-3xl text-sm text-muted-foreground"
          data-slot="page-header-lead"
        >
          {{ lead }}
        </p>
        <slot name="lead" />
      </div>
      <div
        v-if="$slots.default"
        class="flex max-w-full min-w-0 flex-wrap items-center gap-2"
        data-slot="page-header-actions"
      >
        <slot />
      </div>
    </div>
    <slot name="below" />
  </header>
</template>
