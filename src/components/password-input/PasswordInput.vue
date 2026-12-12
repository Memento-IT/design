<script setup lang="ts">
import type { HTMLAttributes } from "vue";
import { Eye, EyeOff } from "lucide-vue-next";
import { usePrimeVue } from "openvue/config";
import OvPassword from "openvue/password";
import { computed, ref, useAttrs, useId, useSlots } from "vue";
import { cn, touchTarget } from "../../lib/utils";
import { MEDIUM_REGEX, STRONG_REGEX, passwordStrength } from "./strength";

/*
 * A password field on OpenVue's Password: the box looks like the kit's Input, with a show/hide
 * button at its end and, for a new password, a strength meter under it.
 *
 * Use: keep the toggle (the reader decides whether anyone can see the screen); `feedback` only for a
 * password being chosen, never on a sign-in, where it tells a stranger how good a password is.
 * Never block pasting: a password manager pastes.
 *
 * What the wrapper does in place of OpenVue:
 * - The show/hide button is ours, one button that stays in place (OpenVue swaps two, which drops
 *   the keyboard's focus), a toggle with a constant name and `aria-pressed`. A press keeps the
 *   focus, and the phone's keyboard, in the field. The field's type is set through `pt`.
 * - OpenVue only shows the meter in a floating panel, which on a phone covers the next field. The
 *   meter here is inline under the field, always there while `feedback` is on, its level from
 *   OpenVue's own two tests (`mediumRegex`, `strongRegex`, OpenVue's defaults) and its caption a
 *   polite live region tied to the field by `aria-describedby`.
 * - The words default to the app's OpenVue locale (`passwordPrompt`, `weak`, `medium`, `strong`,
 *   `aria.showPassword`), as OpenVue's own do; each is also a prop.
 */

defineOptions({ inheritAttrs: false });

const props = withDefaults(defineProps<{
    modelValue?: string
    defaultValue?: string
    /** On the `<input>`, so a `<Label for>` names it. */
    id?: string
    size?: "sm" | "default"
    disabled?: boolean
    required?: boolean
    invalid?: boolean
    placeholder?: string
    /** The show/hide button at the field's end. */
    toggleMask?: boolean
    /** The strength meter under the field, for a password being chosen. */
    feedback?: boolean
    /** The meter's caption while the field is empty. */
    promptLabel?: string
    weakLabel?: string
    mediumLabel?: string
    strongLabel?: string
    /** A password matching it is medium (OpenVue's default: 6 characters, two of lower, upper, digit). */
    mediumRegex?: string | RegExp
    /** A password matching it is strong (OpenVue's default: 8 characters, lower, upper and digit). */
    strongRegex?: string | RegExp
    /** The show/hide button's name; it does not change, `aria-pressed` says whether the password shows. */
    showLabel?: string
    class?: HTMLAttributes["class"]
}>(), {
    modelValue: undefined,
    defaultValue: undefined,
    size: "default",
    toggleMask: true,
    mediumRegex: MEDIUM_REGEX,
    strongRegex: STRONG_REGEX,
});

const emit = defineEmits<{ "update:modelValue": [value: string] }>();
const attrs = useAttrs();
const locale = usePrimeVue().config.locale;
defineSlots<{
    /** A mark at the field's start (a lock, a key), decorative: the label names the field. */
    leading?: () => unknown
}>();
const slots = useSlots();

// Unbound, it keeps the value itself (`default-value` is where it starts).
const local = ref(props.defaultValue ?? "");
const current = computed(() => (props.modelValue === undefined ? local.value : props.modelValue));

function update (value: string | null | undefined) {
    local.value = value ?? "";
    emit("update:modelValue", local.value);
}

const shown = ref(false);
// In OpenVue's locale (its typings miss the key).
const showPassword = (locale?.aria as Record<string, string> | undefined)?.showPassword;
// The toggle and the meter point at the field, so it has an id even when none is given.
const uid = useId();
const inputId = computed(() => props.id ?? `${uid}-password`);
const captionId = `${uid}-strength`;

const strength = computed(() => passwordStrength(current.value, props.mediumRegex, props.strongRegex));
const caption = computed(() => [
    props.promptLabel ?? locale?.passwordPrompt,
    props.weakLabel ?? locale?.weak,
    props.mediumLabel ?? locale?.medium,
    props.strongLabel ?? locale?.strong,
][strength.value]);
// The colour rule: weak is broken (red), medium waits on the reader (orange), strong is fine (grey).
const tone = computed(() => ["", "bg-destructive", "bg-warning", "bg-muted-foreground"][strength.value]);

const BOX = cn(
    "border-input dark:bg-input/30 flex h-8 pointer-coarse:min-h-11 w-full min-w-0 items-center rounded-lg border bg-card shadow-xs transition-[color,box-shadow]",
    "has-[input:focus-visible]:border-ring has-[input:focus-visible]:ring-ring/50 has-[input:focus-visible]:ring-3",
    "has-[[aria-invalid=true]]:border-destructive has-[[aria-invalid=true]]:ring-destructive/20 dark:has-[[aria-invalid=true]]:ring-destructive/40",
    "has-[input:disabled]:cursor-not-allowed has-[input:disabled]:opacity-50",
    "data-[size=sm]:h-7",
);
const INPUT = "h-full min-w-0 flex-1 self-stretch bg-transparent px-3 text-base outline-none placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground disabled:cursor-not-allowed md:text-sm";
const TOGGLE = `${touchTarget} mr-1 inline-flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-md text-muted-foreground outline-none transition-colors hover:bg-accent hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:size-4`;

const pt = computed(() => ({
    root: { class: "contents" },
    pcInputText: {
        root: {
            ...Object.fromEntries(Object.entries(attrs).filter(([key]) => key !== "class" && key !== "style")),
            "type": shown.value ? "text" : "password",
            "autocomplete": (attrs.autocomplete as string | undefined) ?? (props.feedback ? "new-password" : "current-password"),
            "aria-describedby": [attrs["aria-describedby"], props.feedback ? captionId : undefined].filter(Boolean).join(" ") || undefined,
            "data-slot": "password-input-input",
            "class": cn(INPUT, slots.leading && "pl-2"),
        },
    },
    // OpenVue's own live region repeats its prompt; the meter below has ours.
    hiddenAccesible: { class: "hidden" },
}));
</script>

<template>
  <div
    :class="cn('w-full', props.class)"
    data-slot="password-input"
    :style="attrs.style as HTMLAttributes['style']"
  >
    <div
      :class="BOX"
      :data-size="size"
    >
      <span
        v-if="$slots.leading"
        aria-hidden="true"
        class="pointer-events-none ml-3 flex shrink-0 items-center text-muted-foreground [&_svg]:size-4"
        data-slot="password-input-leading"
      ><slot name="leading" /></span>
      <OvPassword
        :disabled="disabled"
        :feedback="false"
        :input-id="inputId"
        :invalid="invalid"
        :model-value="current"
        :placeholder="placeholder"
        :pt="pt"
        :required="required"
        :toggle-mask="false"
        unstyled
        @update:model-value="update"
      />
      <button
        v-if="toggleMask"
        :aria-controls="inputId"
        :aria-label="showLabel ?? showPassword"
        :aria-pressed="shown"
        :class="TOGGLE"
        data-slot="password-input-toggle"
        :disabled="disabled"
        type="button"
        @click="shown = !shown"
        @mousedown.prevent
      >
        <EyeOff v-if="shown" />
        <Eye v-else />
      </button>
    </div>
    <div
      v-if="feedback"
      class="mt-1.5 flex flex-col gap-1"
      data-slot="password-input-strength"
      :data-strength="strength"
    >
      <div
        aria-hidden="true"
        class="flex gap-1"
      >
        <span
          v-for="step in 3"
          :key="step"
          :class="cn('h-1 flex-1 rounded-full bg-input transition-colors', step <= strength && tone)"
        />
      </div>
      <p
        :id="captionId"
        aria-live="polite"
        class="m-0 text-xs text-muted-foreground"
      >
        {{ caption }}
      </p>
    </div>
  </div>
</template>
