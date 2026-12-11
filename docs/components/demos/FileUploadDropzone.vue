<script setup lang="ts">
import { FileText } from "lucide-vue-next";
import { ref } from "vue";

import { FileUpload, type FileUploadRejection } from "@memento/ui/file-upload";

const MB = 1_000_000;
const files = ref<File[]>([]);
const error = ref<string>();

function add (picked: File[]) {
    files.value = [...files.value, ...picked];
}

// The kit says which files it refused and why; the words are the app's.
function refuse (rejections: FileUploadRejection[]) {
    error.value = rejections
        .map(({ file, reason }) => (reason === "size" ? `${file.name} is over 5 MB.` : `${file.name} is not a PDF or an image.`))
        .join(" ");
}

const size = (bytes: number) => `${(bytes / MB).toFixed(1)} MB`;
</script>

<template>
  <div class="flex max-w-md flex-col gap-3">
    <FileUpload
      accept="application/pdf,image/png,image/jpeg"
      :error="error"
      hint="PDF, PNG or JPG, up to 5 MB each"
      :max-file-size="5 * MB"
      multiple
      title="Drop invoices here, or choose them"
      variant="dropzone"
      @click="error = undefined"
      @reject="refuse"
      @select="add"
    />
    <ul
      v-if="files.length"
      class="rows m-0 list-none p-0"
    >
      <li
        v-for="(file, i) in files"
        :key="i"
        class="flex items-center gap-2 py-2 text-sm"
      >
        <FileText
          aria-hidden="true"
          class="size-4 text-muted-foreground"
        />
        <span class="min-w-0 flex-1 truncate">{{ file.name }}</span>
        <span class="text-xs text-muted-foreground tabular-nums">{{ size(file.size) }}</span>
      </li>
    </ul>
  </div>
</template>
