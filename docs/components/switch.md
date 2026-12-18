---
title: Switch
description: Turns one setting on or off, at once, without a save button.
---

<script setup>
import SwitchSettings from "./demos/SwitchSettings.vue";
import SwitchStates from "./demos/SwitchStates.vue";
</script>

<Demo>
  <SwitchSettings />
</Demo>

A small track with a knob: blue when on, grey when off. Flipping it changes the setting right away.

**When to use**

- A setting that takes effect at once: nightly backups on, alerts off.
- Not in a form that is sent with a button: there, a [Checkbox](./checkbox.html).

<div class="tips">

::: tip Do
- A label that names the setting, not the action: «Nightly backups».
- A grey line under the label when the setting needs explaining.
:::

::: danger Don't
- «On» / «Off» as the label: the switch already shows it.
- A switch that waits for a «Save» button.
:::

</div>

## States

<Demo>
  <SwitchStates />
</Demo>

Off, on and disabled. A disabled switch greys out with its label.

::: details For developers

```ts
import { Switch } from "@memento/ui/switch";
```

| Prop | Type | What it does |
| --- | --- | --- |
| `v-model` | `boolean` | On or off. |
| `default-value` | `boolean` | Where it starts when not bound. |
| `disabled` | `boolean` | Greyed, cannot be flipped. |
| `invalid` | `boolean` | Sets `aria-invalid` on the input, which draws the red edge. |
| `id` | `string` | On the native input, so `<Label for>` names and flips it. |
| `name` · `value` · `required` | | For a form: submits `value` (default `on`) when on. |
| `class` | | Merged last, on the track. |

| Slot | What it holds |
| --- | --- |
| `thumb` | The knob's content (`{ modelValue }`). |

Emits `update:modelValue`. OpenVue's ToggleSwitch, unstyled: a native checkbox with `role="switch"`
laid over the track, so the keyboard and forms work as for any checkbox. Other attributes go on that
input. A `Label` after it greys out with it (`peer-data-[disabled]`).

<<< ./demos/SwitchSettings.vue

<<< ./demos/SwitchStates.vue

:::
