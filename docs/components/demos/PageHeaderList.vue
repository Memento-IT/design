<script setup lang="ts">
import { Plus } from "lucide-vue-next";

import { Button } from "@memento/ui/button";
import { PageHeader } from "@memento/ui/page-header";
</script>

<template>
  <PageHeader
    class="mb-0"
    title="Licences"
  >
    <template #lead>
      <p class="m-0 mt-0.5 text-sm text-muted-foreground">
        Microsoft 365 seats across every company. <a
          class="text-link underline underline-offset-4"
          href="#renewals"
        >See the renewals</a>
      </p>
    </template>
    <Button>
      <Plus aria-hidden="true" /> Add a licence
    </Button>
  </PageHeader>
</template>
