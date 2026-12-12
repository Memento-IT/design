/** Why a picked or dropped file was refused. */
export type FileUploadRejectReason = "type" | "size" | "count";

export interface FileUploadRejection {
    file: File
    reason: FileUploadRejectReason
}

/**
 * Whether `file` matches an `accept` list as the browser's picker reads it: a MIME type
 * (`application/pdf`), a family (`image/*`) or an extension (`.pdf`), comma-separated. The picker
 * only filters what it offers; a drop is not filtered at all, so the kit checks again.
 */
export function acceptsFile (file: File, accept: string | undefined): boolean {
    const kinds = (accept ?? "").split(",").map(kind => kind.trim().toLowerCase()).filter(Boolean);
    if (kinds.length === 0) return true;
    const type = file.type.toLowerCase();
    const name = file.name.toLowerCase();
    return kinds.some(kind => {
        if (kind.startsWith(".")) return name.endsWith(kind);
        if (kind.endsWith("/*")) return type.startsWith(kind.slice(0, -1));
        return type === kind;
    });
}

/** Sorts `files` into the ones to hand over and the ones refused, with the reason. */
export function sortFiles (
    files: File[],
    options: { accept?: string; maxFileSize?: number; multiple?: boolean },
): { accepted: File[]; rejected: FileUploadRejection[] } {
    // One file asked for and several dropped: none is picked over the others.
    if (!options.multiple && files.length > 1) return { accepted: [], rejected: files.map(file => ({ file, reason: "count" })) };
    const accepted: File[] = [];
    const rejected: FileUploadRejection[] = [];
    for (const file of files) {
        if (!acceptsFile(file, options.accept)) rejected.push({ file, reason: "type" });
        else if (options.maxFileSize !== undefined && file.size > options.maxFileSize) rejected.push({ file, reason: "size" });
        else accepted.push(file);
    }
    return { accepted, rejected };
}
