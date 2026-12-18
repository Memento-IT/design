<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { computed, inject, ref, watch } from "vue";
import { cn } from "../../lib/utils";
import { AVATAR_GROUP_SIZE, AVATAR_SIZES, type AvatarSize } from "./context";
import { hueOf, initialsOf } from "./hue";

/**
 * A person: their picture in a circle (`src`), else their initials (the first letter of the first
 * and the last word of `name`) on a tint of their own. The tint is the monogram's (`.monogram` in
 * theme.css, `--mono-h`), so a person and a thing share the soft identity colours, AA at every hue;
 * its hue is `hue`, else `hueOf(name)`, so a person keeps one colour on every page. An empty name
 * is a grey `?`. A picture that fails to load falls back to the initials, and a new `src` gets its
 * own try. Decorative (`aria-hidden`), since the person's name is beside it; `label` names it
 * instead (`role="img"`), for an avatar that stands alone. Round for people; a thing (a company,
 * a project) takes the square Monogram.
 */
const props = defineProps<{
    name: string
    src?: string
    hue?: number
    size?: AvatarSize
    label?: string
    class?: HTMLAttributes["class"]
}>();

const groupSize = inject(AVATAR_GROUP_SIZE, undefined);
const size = computed<AvatarSize>(() => props.size ?? groupSize?.() ?? "default");

const failed = ref(false);
watch(() => props.src, () => {
    failed.value = false;
});
const image = computed(() => Boolean(props.src) && !failed.value);
const initials = computed(() => initialsOf(props.name));
const named = computed(() => props.name.trim() !== "");
const hue = computed(() => props.hue ?? hueOf(props.name.trim()));
const tinted = computed(() => !image.value && named.value);
</script>

<template>
  <span
    :aria-hidden="label ? undefined : 'true'"
    :aria-label="label"
    :class="cn(
      'inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-full font-semibold leading-none',
      AVATAR_SIZES[size],
      tinted ? 'monogram' : 'bg-secondary text-muted-foreground',
      props.class,
    )"
    :data-size="size"
    data-slot="avatar"
    :role="label ? 'img' : undefined"
    :style="tinted ? { '--mono-h': hue } : undefined"
  >
    <img
      v-if="image"
      alt=""
      class="size-full rounded-[inherit] object-cover"
      :src="src"
      @error="failed = true"
    >
    <template v-else>{{ initials }}</template>
  </span>
</template>
