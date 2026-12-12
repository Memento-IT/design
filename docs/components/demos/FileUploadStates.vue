<script setup lang="ts">
import { FileUpload } from "@memento/ui/file-upload";
</script>

<template>
  <div class="grid w-full gap-5 sm:grid-cols-3">
    <FileUpload
      hint="While the last one is sent"
      loading
      title="Uploading…"
      variant="dropzone"
    />
    <FileUpload
      error="backup-2026-12.zip is not a PDF or an image."
      hint="PDF, PNG or JPG, up to 5 MB"
      title="Drop the invoice here"
      variant="dropzone"
    />
    <FileUpload
      disabled
      hint="Only an administrator can add one"
      title="Drop a contract here"
      variant="dropzone"
    />
  </div>
</template>
