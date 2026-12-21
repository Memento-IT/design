<script setup lang="ts">
import { computed, reactive, ref, watch } from "vue";

import { Button } from "@memento/ui/button";
import { Checkbox } from "@memento/ui/checkbox";
import { ErrorSummary, type ErrorSummaryItem } from "@memento/ui/error-summary";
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
// The summary's list: a new one for each refused save, which is what makes it take the focus.
const summary = ref<ErrorSummaryItem[]>([]);
const count = computed(() => summary.value.length);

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
    summary.value = (Object.entries(errors.value) as [Checked, string][]).map(([key, message]) => ({ id: `settings-${key}`, label: LABELS[key], message }));
    saved.value = !count.value;
}
</script>

<template>
  <form
    class="flex max-w-2xl flex-col gap-4"
    novalidate
    @submit.prevent="save"
  >
    <ErrorSummary
      :errors="summary"
      :heading-level="3"
      :title="count === 1 ? '1 setting was not saved' : `${count} settings were not saved`"
    />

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
