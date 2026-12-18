<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from "vue";

import { Button } from "@memento/ui/button";
import { Callout } from "@memento/ui/callout";
import { Checkbox } from "@memento/ui/checkbox";
import { Field } from "@memento/ui/field";
import { Input } from "@memento/ui/input";
import { Select, type SelectOption } from "@memento/ui/select";

const form = reactive({
    company: "Fjord Logistikk AS",
    email: "faktura@fjordlogistikk",
    keep: "30",
    backups: true
});
const KEEP: SelectOption[] = [
    { value: "7", label: "7 days" },
    { value: "30", label: "30 days" },
    { value: "90", label: "90 days" }
];
const LABELS = { company: "Company name", email: "Billing email" } as const;
type Checked = keyof typeof LABELS;

const errors = ref<Partial<Record<Checked, string>>>({});
const saving = ref(false);
const saved = ref(false);
const summary = ref<HTMLElement | null>(null);
const count = computed(() => Object.keys(errors.value).length);

// A field the reader changes loses its error; the others keep theirs until the next save.
for (const key of Object.keys(LABELS) as Checked[]) {
    watch(() => form[key], () => {
        const { [key]: _gone, ...rest } = errors.value;
        errors.value = rest;
        saved.value = false;
    });
}

/** Stands for the server: it refuses an empty name and an address without a domain. */
function refusals (): Partial<Record<Checked, string>> {
    const found: Partial<Record<Checked, string>> = {};
    if (!form.company.trim()) found.company = "Enter the company's name.";
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email)) found.email = "Enter a whole address, such as faktura@fjordlogistikk.no.";
    return found;
}

async function save () {
    saving.value = true;
    saved.value = false;
    await new Promise(resolve => setTimeout(resolve, 600));
    saving.value = false;
    errors.value = refusals();
    if (count.value) {
        // The summary takes the focus: its heading is read, once, and its links lead to each field.
        await nextTick();
        summary.value?.focus();
    } else {
        saved.value = true;
    }
}

function go (key: Checked) {
    document.getElementById(`settings-${key}`)?.focus();
}
</script>

<template>
  <form
    class="flex max-w-2xl flex-col gap-4"
    novalidate
    @submit.prevent="save"
  >
    <div
      v-if="count"
      ref="summary"
      aria-labelledby="settings-errors-title"
      class="rounded-lg outline-offset-2 focus:outline-2 focus:outline-destructive"
      role="group"
      tabindex="-1"
    >
      <Callout status="failed">
        <h3
          id="settings-errors-title"
          class="m-0 text-sm font-semibold"
        >
          {{ count === 1 ? "1 setting was not saved" : `${count} settings were not saved` }}
        </h3>
        <ul class="mt-1 mb-0 flex list-none flex-col gap-1 p-0">
          <li
            v-for="(message, key) in errors"
            :key="key"
          >
            <a
              class="font-medium text-foreground underline underline-offset-2"
              :href="`#settings-${key}`"
              @click.prevent="go(key)"
            >{{ LABELS[key] }}</a>: {{ message }}
          </li>
        </ul>
      </Callout>
    </div>

    <section aria-labelledby="settings-company-title">
      <h2
        id="settings-company-title"
        class="mt-0 mb-1.5 px-1 text-xs font-medium text-muted-foreground"
      >
        Company
      </h2>
      <div class="divide-y divide-border rounded-xl border border-border bg-card px-4">
        <Field
          id="settings-company"
          v-slot="{ id, describedBy, invalid, required }"
          class="py-3.5"
          :error="errors.company"
          hint="As on the invoices and the reports."
          label="Company name"
          orientation="horizontal"
          required
        >
          <Input
            :id="id"
            v-model="form.company"
            :aria-describedby="describedBy"
            :invalid="invalid"
            :required="required"
          />
        </Field>
        <Field
          id="settings-email"
          v-slot="{ id, describedBy, invalid, required }"
          class="py-3.5"
          :error="errors.email"
          hint="Where the licence invoices go."
          label="Billing email"
          orientation="horizontal"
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
        <Field
          id="settings-backups"
          v-slot="{ id, describedBy }"
          class="py-3.5"
          hint="Copy every server to the offsite store at 02:00."
          label="Nightly backups"
          orientation="horizontal"
        >
          <!-- On or off, saved with the form: a checkbox (a switch would act at once). -->
          <div class="flex @xl:h-8 @xl:items-center @xl:justify-end">
            <Checkbox
              :id="id"
              v-model="form.backups"
              :aria-describedby="describedBy"
            />
          </div>
        </Field>
        <Field
          id="settings-keep"
          v-slot="{ id, describedBy, invalid }"
          class="py-3.5"
          hint="Older copies are deleted after this."
          label="Keep backups for"
          orientation="horizontal"
        >
          <Select
            :id="id"
            v-model="form.keep"
            :aria-describedby="describedBy"
            class="w-full"
            :disabled="!form.backups"
            :invalid="invalid"
            :options="KEEP"
          />
        </Field>
      </div>
    </section>

    <div class="flex items-center justify-end gap-3">
      <p
        class="m-0 text-sm text-muted-foreground"
        role="status"
      >
        {{ saved ? "Saved." : "" }}
      </p>
      <Button
        :loading="saving"
        type="submit"
      >
        Save
      </Button>
    </div>
  </form>
</template>
