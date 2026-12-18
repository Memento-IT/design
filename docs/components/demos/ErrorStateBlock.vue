<script setup lang="ts">
import { ref } from "vue";

import { ErrorState } from "@memento/ui/error-state";

/** Try again: the button spins for the new attempt, which fails again here. */
const retrying = ref(false);
function retry () {
    retrying.value = true;
    setTimeout(() => (retrying.value = false), 1500);
}
</script>

<template>
  <ErrorState
    description="The server did not answer in time (504)."
    :retrying="retrying"
    title="The servers did not load"
    @retry="retry"
  />
</template>
