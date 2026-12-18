export { default as Table } from "./Table.vue";
export { default as TableBody } from "./TableBody.vue";
export { default as TableCaption } from "./TableCaption.vue";
export { default as TableCell } from "./TableCell.vue";
export { default as TableEmpty } from "./TableEmpty.vue";
export { default as TableFooter } from "./TableFooter.vue";
export { default as TableHead } from "./TableHead.vue";
export { default as TableHeader } from "./TableHeader.vue";
export { default as TableRow } from "./TableRow.vue";

/** A sortable column's order: `null` while another column (or none) is the sorted one. */
export type TableSort = "asc" | "desc" | null;
/** A column's alignment: `right` for numbers. */
export type TableAlign = "left" | "right";
