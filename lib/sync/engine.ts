import { parse } from "csv-parse/sync";
import * as fs from "fs";
import * as path from "path";

// ── Types ──────────────────────────────────────────────────────────────────

export interface ProductRow {
  category: string;
  material: string;
  size: string;
  connection: string;
  pressure_rating: string;
  part_number: string;
  description: string;
  base_price: string;
}

export interface HierarchyRow {
  attribute: string;
  display_name: string;
  step_order: string;
  group: string;
}

export interface AttributeStep {
  attribute: string;
  displayName: string;
  stepOrder: number;
  group: string;
}

export interface OptionEntry {
  value: string;
  label: string;
}

export interface DependencyNode {
  attribute: string;
  displayName: string;
  stepOrder: number;
  group: string;
  options: OptionEntry[];
  renderAs: "tiles" | "dropdown";
}

export interface CatalogCategory {
  name: string;
  materials: string[];
  sizeRange: { min: string; max: string };
  connections: string[];
  pressureRatings: string[];
  productCount: number;
  priceRange: { min: number; max: number };
}

export interface CompiledCatalog {
  categories: CatalogCategory[];
  totalProducts: number;
  attributes: AttributeStep[];
  lastSynced: string;
}

export interface CompiledDependencyTree {
  attributes: AttributeStep[];
  matrix: ProductRow[];
  lastSynced: string;
}

// ── CSV Parsing ────────────────────────────────────────────────────────────

export function parseProductMatrix(csvContent: string): ProductRow[] {
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as ProductRow[];
  return records;
}

export function parseSelectionHierarchy(csvContent: string): HierarchyRow[] {
  const records = parse(csvContent, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  }) as HierarchyRow[];
  return records;
}

// ── Size Formatting ────────────────────────────────────────────────────────

const SIZE_LABELS: Record<string, string> = {
  "0.5": '1/2"',
  "0.75": '3/4"',
  "1": '1"',
  "1.5": '1-1/2"',
  "2": '2"',
  "3": '3"',
  "4": '4"',
};

export function formatSizeLabel(size: string): string {
  return SIZE_LABELS[size] || `${size}"`;
}

function formatOptionLabel(attribute: string, value: string): string {
  if (attribute === "size") return formatSizeLabel(value);
  if (attribute === "pressure_rating") return `Class ${value}`;
  return value;
}

// ── Catalog Builder ────────────────────────────────────────────────────────

export function buildCatalog(
  rows: ProductRow[],
  hierarchy: HierarchyRow[]
): CompiledCatalog {
  const attributes: AttributeStep[] = hierarchy.map((h) => ({
    attribute: h.attribute,
    displayName: h.display_name,
    stepOrder: parseInt(h.step_order, 10),
    group: h.group,
  }));

  const categoryMap = new Map<string, ProductRow[]>();
  for (const row of rows) {
    const existing = categoryMap.get(row.category) || [];
    existing.push(row);
    categoryMap.set(row.category, existing);
  }

  const categories: CatalogCategory[] = [];
  for (const [name, catRows] of categoryMap) {
    const materials = [...new Set(catRows.map((r) => r.material))];
    const sizes = catRows.map((r) => parseFloat(r.size)).sort((a, b) => a - b);
    const connections = [...new Set(catRows.map((r) => r.connection))];
    const pressureRatings = [
      ...new Set(catRows.map((r) => r.pressure_rating)),
    ].sort((a, b) => parseInt(a) - parseInt(b));
    const prices = catRows.map((r) => parseFloat(r.base_price));

    categories.push({
      name,
      materials,
      sizeRange: {
        min: formatSizeLabel(String(sizes[0])),
        max: formatSizeLabel(String(sizes[sizes.length - 1])),
      },
      connections,
      pressureRatings,
      productCount: catRows.length,
      priceRange: {
        min: Math.min(...prices),
        max: Math.max(...prices),
      },
    });
  }

  return {
    categories,
    totalProducts: rows.length,
    attributes,
    lastSynced: new Date().toISOString(),
  };
}

// ── Dependency Tree Builder ────────────────────────────────────────────────

export function buildDependencyTree(
  rows: ProductRow[],
  hierarchy: HierarchyRow[]
): CompiledDependencyTree {
  const attributes: AttributeStep[] = hierarchy
    .map((h) => ({
      attribute: h.attribute,
      displayName: h.display_name,
      stepOrder: parseInt(h.step_order, 10),
      group: h.group,
    }))
    .sort((a, b) => a.stepOrder - b.stepOrder);

  return {
    attributes,
    matrix: rows,
    lastSynced: new Date().toISOString(),
  };
}

// ── Configuration Logic ────────────────────────────────────────────────────

export function computeValidOptions(
  matrix: ProductRow[],
  attributes: AttributeStep[],
  selections: Record<string, string>
): {
  nextSteps: DependencyNode[];
  partNumber: string | null;
  complete: boolean;
  matchedProduct: ProductRow | null;
} {
  // Filter matrix rows that match all current selections
  let filteredRows = [...matrix];
  for (const [attr, value] of Object.entries(selections)) {
    filteredRows = filteredRows.filter(
      (row) => row[attr as keyof ProductRow] === value
    );
  }

  // Build next steps for unselected attributes
  const nextSteps: DependencyNode[] = [];
  for (const attr of attributes) {
    if (selections[attr.attribute] !== undefined) continue;

    const validValues = [
      ...new Set(filteredRows.map((r) => r[attr.attribute as keyof ProductRow])),
    ];
    const options: OptionEntry[] = validValues.map((v) => ({
      value: v,
      label: formatOptionLabel(attr.attribute, v),
    }));

    if (options.length === 0) continue;

    nextSteps.push({
      attribute: attr.attribute,
      displayName: attr.displayName,
      stepOrder: attr.stepOrder,
      group: attr.group,
      options,
      renderAs: options.length > 4 ? "dropdown" : "tiles",
    });
  }

  // Check if configuration is complete
  const selectedAttributes = Object.keys(selections);
  const allAttributes = attributes.map((a) => a.attribute);
  const complete = allAttributes.every((a) => selectedAttributes.includes(a));

  let partNumber: string | null = null;
  let matchedProduct: ProductRow | null = null;
  if (complete && filteredRows.length === 1) {
    partNumber = filteredRows[0].part_number;
    matchedProduct = filteredRows[0];
  }

  return { nextSteps, partNumber, complete, matchedProduct };
}

// ── File System Helpers ────────────────────────────────────────────────────

export function atomicWriteJSON(filePath: string, data: unknown): void {
  const dir = path.dirname(filePath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }

  const tmpPath = filePath + ".tmp";
  const jsonStr = JSON.stringify(data, null, 2);

  // Validate JSON is parseable before writing
  JSON.parse(jsonStr);

  fs.writeFileSync(tmpPath, jsonStr, "utf-8");
  fs.renameSync(tmpPath, filePath);
}

// ── Full Sync ──────────────────────────────────────────────────────────────

export interface SyncResult {
  catalog: CompiledCatalog;
  dependencyTree: CompiledDependencyTree;
  productCount: number;
  categoryCount: number;
}

export function runSync(
  productMatrixCsv: string,
  selectionHierarchyCsv: string,
  outputDir: string
): SyncResult {
  const rows = parseProductMatrix(productMatrixCsv);
  const hierarchy = parseSelectionHierarchy(selectionHierarchyCsv);

  const catalog = buildCatalog(rows, hierarchy);
  const dependencyTree = buildDependencyTree(rows, hierarchy);

  const catalogPath = path.join(outputDir, "catalog.json");
  const treePath = path.join(outputDir, "dependency-tree.json");

  atomicWriteJSON(catalogPath, catalog);
  atomicWriteJSON(treePath, dependencyTree);

  return {
    catalog,
    dependencyTree,
    productCount: rows.length,
    categoryCount: catalog.categories.length,
  };
}
