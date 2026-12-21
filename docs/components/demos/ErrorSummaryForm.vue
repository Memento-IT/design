<script setup lang="ts">
import { reactive, ref, watch } from "vue";

import { Button } from "@memento/ui/button";
import { ErrorSummary, type ErrorSummaryItem } from "@memento/ui/error-summary";
import { Field } from "@memento/ui/field";
import { Input } from "@memento/ui/input";

const form = reactive({ name: "Ingrid Berg", email: "ingrid.berg@fjordlogistikk", group: "" });
const LABELS = { name: "Full name", email: "Work email", group: "Licence group" } as const;
type Key = keyof typeof LABELS;

const errors = ref<Partial<Record<Key, string>>>({});
const summary = ref<ErrorSummaryItem[]>([]);
const created = ref(false);

// A field the reader changes loses its error; the summary keeps its list until the next try.
for (const key of Object.keys(LABELS) as Key[]) {
    watch(() => form[key], () => {
        const { [key]: _gone, ...rest } = errors.value;
        errors.value = rest;
        created.value = false;
    });
}

function create () {
    const found: Partial<Record<Key, string>> = {};
    if (!form.name.trim()) found.name = "Enter the person's name.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) found.email = "Enter a whole address, such as ingrid.berg@fjordlogistikk.no.";
    if (!form.group.trim()) found.group = "Choose the group whose licences the user gets.";
    errors.value = found;
    // A new list each time: that is what takes the focus.
    summary.value = (Object.keys(found) as Key[]).map(key => ({ id: `new-user-${key}`, label: LABELS[key], message: found[key]! }));
    created.value = summary.value.length === 0;
}
</script>

<template>
  <form
    class="flex max-w-md flex-col gap-4"
    novalidate
    @submit.prevent="create"
  >
    <ErrorSummary
      :errors="summary"
      :heading-level="3"
      :title="summary.length === 1 ? 'The user was not created: 1 field to fix' : `The user was not created: ${summary.length} fields to fix`"
    />
    <Field
      id="new-user-name"
      v-slot="{ id, describedBy, invalid, required }"
      :error="errors.name"
      label="Full name"
      required
    >
      <Input
        :id="id"
        v-model="form.name"
        :aria-describedby="describedBy"
        :invalid="invalid"
        :required="required"
      />
    </Field>
    <Field
      id="new-user-email"
      v-slot="{ id, describedBy, invalid, required }"
      :error="errors.email"
      hint="The sign-in name in Microsoft 365."
      label="Work email"
      required
    >
      <Input
        :id="id"
        v-model="form.email"
        :aria-describedby="describedBy"
        :invalid="invalid"
        :required="required"
        type="email"
      />
    </Field>
    <details class="rounded-lg border border-border bg-card px-3 py-2">
      <summary class="cursor-pointer text-sm font-medium">
        Licences
      </summary>
      <Field
        id="new-user-group"
        v-slot="{ id, describedBy, invalid, required }"
        class="mt-3 mb-1"
        :error="errors.group"
        hint="Its members get Microsoft 365 Business Premium."
        label="Licence group"
        required
      >
        <Input
          :id="id"
          v-model="form.group"
          :aria-describedby="describedBy"
          :invalid="invalid"
          :required="required"
        />
      </Field>
    </details>
    <div class="flex items-center justify-end gap-3">
      <p
        class="m-0 text-sm text-muted-foreground"
        role="status"
      >
        {{ created ? "Ingrid Berg was created." : "" }}
      </p>
      <Button type="submit">
        Create user
      </Button>
    </div>
  </form>
</template>
