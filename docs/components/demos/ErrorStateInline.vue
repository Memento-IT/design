<script setup lang="ts">
import { ref } from "vue";

import { ErrorState } from "@memento/ui/error-state";

const retrying = ref(false);
function retry () {
    retrying.value = true;
    setTimeout(() => (retrying.value = false), 1500);
}
</script>

<template>
  <div class="flex max-w-xl flex-col gap-3">
    <h2 class="m-0 text-base">
      Recent backups
    </h2>
    <ErrorState
      description="Veeam did not answer. The backups themselves still run."
      :retrying="retrying"
      title="The backup history did not load"
      variant="inline"
      @retry="retry"
    />
  </div>
</template>
