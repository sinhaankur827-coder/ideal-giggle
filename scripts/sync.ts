import * as fs from "fs";
import * as path from "path";
import { runSync } from "../lib/sync/engine";

const ROOT = path.resolve(process.cwd());
const CSV_DIR = path.join(ROOT, "data", "csv");
const OUTPUT_DIR = path.join(ROOT, "data", "compiled");

console.log("=== Unique Brand System - CSV Sync Engine ===");
console.log(`CSV directory:    ${CSV_DIR}`);
console.log(`Output directory: ${OUTPUT_DIR}`);
console.log("");

// Read CSV files
const productMatrixPath = path.join(CSV_DIR, "Product_Matrix.csv");
const hierarchyPath = path.join(CSV_DIR, "Selection_Hierarchy.csv");

if (!fs.existsSync(productMatrixPath)) {
  console.error(`ERROR: Product_Matrix.csv not found at ${productMatrixPath}`);
  process.exit(1);
}

if (!fs.existsSync(hierarchyPath)) {
  console.error(`ERROR: Selection_Hierarchy.csv not found at ${hierarchyPath}`);
  process.exit(1);
}

const productCsv = fs.readFileSync(productMatrixPath, "utf-8");
const hierarchyCsv = fs.readFileSync(hierarchyPath, "utf-8");

console.log("Parsing CSV files...");

try {
  const result = runSync(productCsv, hierarchyCsv, OUTPUT_DIR);

  console.log("");
  console.log("Sync complete!");
  console.log(`  Products:   ${result.productCount}`);
  console.log(`  Categories: ${result.categoryCount}`);
  console.log("");

  // Print category summary
  for (const cat of result.catalog.categories) {
    console.log(`  ${cat.name}:`);
    console.log(`    ${cat.productCount} products`);
    console.log(`    Materials: ${cat.materials.join(", ")}`);
    console.log(`    Sizes: ${cat.sizeRange.min} - ${cat.sizeRange.max}`);
    console.log(`    Connections: ${cat.connections.join(", ")}`);
    console.log(`    Pressure: ${cat.pressureRatings.join(", ")}`);
    console.log(`    Price: $${cat.priceRange.min} - $${cat.priceRange.max}`);
    console.log("");
  }

  console.log(`Output files:`);
  console.log(`  ${path.join(OUTPUT_DIR, "catalog.json")}`);
  console.log(`  ${path.join(OUTPUT_DIR, "dependency-tree.json")}`);
} catch (error) {
  console.error("Sync failed:", error);
  process.exit(1);
}
