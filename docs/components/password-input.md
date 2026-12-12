---
title: Password input
description: A field for a password or a secret, with a button to show what was typed and, for a new password, how strong it is.
---

<script setup>
import PasswordInputNew from "./demos/PasswordInputNew.vue";
import PasswordInputSignIn from "./demos/PasswordInputSignIn.vue";
import PasswordInputStates from "./demos/PasswordInputStates.vue";
</script>

<Demo>
  <PasswordInputSignIn />
</Demo>

A field that hides what is typed, with an eye at its end to show it. Showing the password helps on a
phone, where a typing mistake is easy and hard to see.

**When to use**

- Signing in, choosing a new password, or typing a secret: an API key, a mailbox password.
- Not for a code sent by text or email: that is an [Input](./input.html).

<div class="tips">

::: tip Do
- Keep the eye: the reader decides whether anyone can see the screen.
- Say the rules for a new password before the reader types, not only after a mistake.
:::

::: danger Don't
- The strength bar on a sign-in: it tells a stranger how good the password is.
- Block pasting: a password manager pastes.
:::

</div>

## Choosing a new password

<Demo>
  <PasswordInputNew />
</Demo>

For a new password, a bar under the field says how strong it is as the reader types: red when weak,
orange when it could be better, grey when strong. A second field to type it again turns red when the
two differ.

## States and sizes

<Demo>
  <PasswordInputStates />
</Demo>

A small size sits in a dense settings form; disabled, the field is greyed and cannot be changed.

::: details For developers

```ts
import { PasswordInput, passwordStrength, type PasswordStrength } from "@memento/ui/password-input";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `string` | The value, written on every key. |
| `default-value` | `string` | Where an unbound field starts. |
| `id` | `string` | On the `<input>`, so a `<Label for>` names it. |
| `size` | `sm` · `default` | 28 or 32 px tall (44 px on a coarse pointer). |
| `toggle-mask` | `boolean` | The show/hide button. On by default. |
| `show-label` | `string` | The button's name. It does not change; `aria-pressed` says whether the password shows. |
| `feedback` | `boolean` | The strength meter under the field. Off by default. |
| `prompt-label` / `weak-label` / `medium-label` / `strong-label` | `string` | The meter's caption: empty, then each level. |
| `medium-regex` / `strong-regex` | `string \| RegExp` | What a medium or a strong password matches. OpenVue's by default: 6 characters with two of lower case, upper case and a digit; 8 with all three. |
| `invalid` | `boolean` | Sets `aria-invalid`, which draws the error state. |
| `placeholder` / `disabled` / `required` | | As on a form control. |
| `class` | | On the whole (the field and its meter; `w-full` by default). |

| Slot | What it draws |
| --- | --- |
| `leading` | A mark at the field's start (a lock), decorative: the label names the field. |

Every other attribute (`autocomplete`, `name`, `minlength`, `aria-*`, `data-*`, listeners) goes to
the `<input>`. `autocomplete` is `new-password` with `feedback` and `current-password` without,
unless given. Emits `update:modelValue`.

- **The meter is inline**, not OpenVue's floating panel (which covers the next field on a phone):
  three segments and a caption, there as long as `feedback` is on. The caption is a polite live
  region tied to the field with `aria-describedby` (added to yours). Weak is red, medium orange,
  strong grey: strong is fine, and fine is grey in the kit, not green. `passwordStrength(value)`
  gives the same 0–3 level for your own checks.
- **The words** default to the app's OpenVue `locale` (`passwordPrompt`, `weak`, `medium`, `strong`,
  `aria.showPassword`), as OpenVue's own Password does; each prop overrides one.
- **The toggle** keeps the focus, and a phone's keyboard, in the field when pressed. It is in the
  tab order, after the field.
- From OpenVue's `Password`: `input-id` is `id`, `size="small"` is `size="sm"`, `toggle-mask` is on
  by default, `feedback` off by default, `fluid` is the default, and `show-password-label` /
  `hide-password-label` are one `show-label`.

Built on OpenVue's Password, unstyled; the toggle and the meter are the kit's.

<<< ./demos/PasswordInputSignIn.vue

<<< ./demos/PasswordInputNew.vue

<<< ./demos/PasswordInputStates.vue

:::
