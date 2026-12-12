<script setup lang="ts">
import { ImageIcon } from "lucide-vue-next";
import { onBeforeUnmount, ref } from "vue";

import { FileUpload } from "@memento/ui/file-upload";
import { Label } from "@memento/ui/label";

const logo = ref<string>();
const uploading = ref(false);
const error = ref<string>();

// The kit hands over the file; the app sends it. Here a pause stands in for the upload.
async function upload ([file]: File[]) {
    error.value = undefined;
    uploading.value = true;
    await new Promise(resolve => setTimeout(resolve, 1200));
    if (logo.value) URL.revokeObjectURL(logo.value);
    logo.value = URL.createObjectURL(file!);
    uploading.value = false;
}

function refuse () {
    error.value = "Choose a PNG, JPG or SVG of 1 MB or less.";
}

onBeforeUnmount(() => logo.value && URL.revokeObjectURL(logo.value));
</script>

<template>
  <div class="flex flex-col gap-2">
    <Label for="logo-upload">Company logo</Label>
    <div class="flex items-center gap-3">
      <img
        v-if="logo"
        alt="Fjord Logistikk AS's logo"
        class="size-14 rounded-lg border border-border object-contain"
        :src="logo"
      >
      <div
        v-else
        class="grid size-14 place-items-center rounded-lg border border-dashed border-input text-muted-foreground"
      >
        <ImageIcon
          aria-hidden="true"
          class="size-5"
        />
      </div>
      <FileUpload
        id="logo-upload"
        accept="image/png,image/jpeg,image/svg+xml"
        :error="error"
        label="Upload a logo"
        :loading="uploading"
        :max-file-size="1_000_000"
        @reject="refuse"
        @select="upload"
      />
    </div>
  </div>
</template>
