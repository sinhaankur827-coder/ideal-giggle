import type { CompiledDependencyTree, ProductRow } from "./engine";

export interface DiffReport {
  added: ProductRow[];
  removed: ProductRow[];
  modified: Array<{
    partNumber: string;
    changes: Array<{
      field: string;
      oldValue: string;
      newValue: string;
    }>;
  }>;
  totalBefore: number;
  totalAfter: number;
  summary: string;
}

export function generateDiffReport(
  oldTree: CompiledDependencyTree | null,
  newTree: CompiledDependencyTree
): DiffReport {
  const oldMatrix = oldTree?.matrix || [];
  const newMatrix = newTree.matrix;

  const oldByPart = new Map<string, ProductRow>();
  for (const row of oldMatrix) {
    oldByPart.set(row.part_number, row);
  }

  const newByPart = new Map<string, ProductRow>();
  for (const row of newMatrix) {
    newByPart.set(row.part_number, row);
  }

  // Find added products
  const added: ProductRow[] = [];
  for (const [pn, row] of newByPart) {
    if (!oldByPart.has(pn)) {
      added.push(row);
    }
  }

  // Find removed products
  const removed: ProductRow[] = [];
  for (const [pn, row] of oldByPart) {
    if (!newByPart.has(pn)) {
      removed.push(row);
    }
  }

  // Find modified products
  const modified: DiffReport["modified"] = [];
  const comparableFields: (keyof ProductRow)[] = [
    "category",
    "material",
    "size",
    "connection",
    "pressure_rating",
    "description",
    "base_price",
  ];

  for (const [pn, newRow] of newByPart) {
    const oldRow = oldByPart.get(pn);
    if (!oldRow) continue;

    const changes: Array<{ field: string; oldValue: string; newValue: string }> = [];
    for (const field of comparableFields) {
      if (oldRow[field] !== newRow[field]) {
        changes.push({
          field,
          oldValue: oldRow[field],
          newValue: newRow[field],
        });
      }
    }

    if (changes.length > 0) {
      modified.push({ partNumber: pn, changes });
    }
  }

  const parts: string[] = [];
  if (added.length > 0) parts.push(`${added.length} added`);
  if (removed.length > 0) parts.push(`${removed.length} removed`);
  if (modified.length > 0) parts.push(`${modified.length} modified`);
  const summary =
    parts.length > 0
      ? `Changes: ${parts.join(", ")}`
      : "No changes detected";

  return {
    added,
    removed,
    modified,
    totalBefore: oldMatrix.length,
    totalAfter: newMatrix.length,
    summary,
  };
}
