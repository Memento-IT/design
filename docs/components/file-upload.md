---
title: File upload
description: A button or a drop zone that takes a file from the reader's computer or phone, and checks its type and size before the app sends it.
---

<script setup>
import FileUploadButton from "./demos/FileUploadButton.vue";
import FileUploadDropzone from "./demos/FileUploadDropzone.vue";
import FileUploadStates from "./demos/FileUploadStates.vue";
</script>

<Demo>
  <FileUploadButton />
</Demo>

A button that opens the computer's or the phone's file picker. A file of the wrong kind or too
large is refused at once, with a line in red that says why. While the file is sent, the button
turns, and takes no second file.

**When to use**

- One file beside what it belongs to: a company's logo, a profile photo.
- Several files, or files the reader drags from the desktop: the drop zone below.

<div class="tips">

::: tip Do
- Say on the button what the file is: «Upload a logo», not «Browse».
- Say what it takes before the reader picks: the kinds and the largest size.
:::

::: danger Don't
- Send the file without showing it is being sent.
- Refuse a file without saying which one, and why.
:::

</div>

## Drop zone

<Demo>
  <FileUploadDropzone />
</Demo>

A dashed box that takes files dragged onto it, and opens the picker on a press like the button.
It lights up while a file is over it. On a phone it is a large target for the thumb.

## States

<Demo>
  <FileUploadStates />
</Demo>

Sending, refused and unavailable. The red line is for a refused file or a failed upload.

::: details For developers

```ts
import { FileUpload, type FileUploadRejection } from "@memento/ui/file-upload";
```

The kit picks and checks; it never uploads. `@select` hands over the files, the app sends them
and sets `loading` meanwhile. Full width as a drop zone; the button is inline.

| Prop | Type | What it does |
| --- | --- | --- |
| `variant` | `"button"` · `"dropzone"` | The outline button (default), or the dashed zone that also takes a drop. |
| `accept` | `string` | As `<input accept>`: MIME types, families (`image/*`), extensions (`.pdf`). Checked again on a drop, which the picker does not filter. |
| `multiple` | `boolean` | Several files at once. Without it, several dropped are all refused (`count`). |
| `max-file-size` | `number` | Bytes. A larger file is refused (`size`). |
| `loading` | `boolean` | The app is sending: a spinner, `aria-busy`, no second pick. |
| `disabled` | `boolean` | No pick. The zone keeps its focus (`aria-disabled`); the button is disabled. |
| `label` | `string` | The button's words; by default the locale's `memento.fileUpload.choose`, else «Choose a file». |
| `title` / `hint` | `string` | The zone's two lines (`title` by default the locale's `memento.fileUpload.drop`, else «Drop a file here, or choose one»), its accessible name (slots `#title`, `#hint`; `#icon` replaces the upload icon). |
| `error` | `string` | The red line under it (slot `#error`); it describes the control and marks it invalid. |
| `invalid` | `boolean` | `aria-invalid` without a line. |
| `size` | `"sm"` · `"default"` | The button's size. |
| `id` | `string` | On the button or the zone, for a `<Label for>`. |

| Event | Payload | When |
| --- | --- | --- |
| `select` | `File[]` | The files taken, never empty. |
| `reject` | `FileUploadRejection[]` | `{ file, reason }`, the reason `"type"`, `"size"` or `"count"`. Emitted before `select` when a pick has both. |

ARIA and `data-*` attributes go on the button or the zone, the rest on the root. Behind it is a
hidden native `<input type="file">`, cleared after each pick so the same file can be picked again.
`acceptsFile(file, accept)` is the check, exported for an app's own drop target.

From OpenVue's FileUpload (`mode="basic"`, `custom-upload`, `auto`): `choose-label` is `label`,
`@uploader` is `@select` (an array of files, not an event), `invalid-file-*-message` are the app's
own words in `@reject`.

<<< ./demos/FileUploadButton.vue

<<< ./demos/FileUploadDropzone.vue

<<< ./demos/FileUploadStates.vue

:::
