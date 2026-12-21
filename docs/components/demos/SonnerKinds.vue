<script setup lang="ts">
import { notify } from "@memento/ui/sonner";

import { Button } from "@memento/ui/button";

function saved () {
    notify.success("Changes saved", { description: "The laptop policy for Fjord Logistikk AS is updated." });
}
function info () {
    notify.info("Backup started", { description: "srv-file-02 copies to the offsite store tonight." });
}
function warning () {
    notify.warning("Licence renews in 3 days", { description: "Microsoft 365 Business, 42 seats." });
}
function failed () {
    notify.error("Could not reach srv-mail-01", { description: "The server did not answer. Try again in a minute." });
}
</script>

<template>
  <div class="flex flex-wrap items-center gap-3">
    <Button
      variant="outline"
      @click="saved"
    >
      Saved
    </Button>
    <Button
      variant="outline"
      @click="info"
    >
      Information
    </Button>
    <Button
      variant="outline"
      @click="warning"
    >
      Needs you
    </Button>
    <Button
      variant="outline"
      @click="failed"
    >
      Failed
    </Button>
  </div>
</template>
