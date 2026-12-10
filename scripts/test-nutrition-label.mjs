import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const result = spawnSync(
  "npx",
  [
    "--yes",
    "tsx",
    "--eval",
    `
import assert from "node:assert/strict";
import {
  parseNutritionLabelText,
  per100gFromServingMacros,
  labelFactsToCustomFoodInput,
} from "./src/lib/nutrition-label.ts";

const sample = \`Nutrition Facts
Serving Size 1 cup (228g)
Servings Per Container about 2
Calories 250
Total Fat 12g
Sodium 430mg
Total Carbohydrate 31g
Dietary Fiber 0g
Sugars 5g
Protein 5g\`;

const { facts, error } = parseNutritionLabelText(sample);
assert.equal(error, undefined);
assert.ok(facts);
assert.equal(facts.servingGrams, 228);
assert.equal(facts.calories, 250);
assert.equal(facts.protein, 5);
assert.equal(facts.carbs, 31);
assert.equal(facts.fat, 12);
assert.equal(facts.confidence, "high");

const per100g = per100gFromServingMacros(
  {
    calories: facts.calories,
    protein: facts.protein,
    carbs: facts.carbs,
    fat: facts.fat,
  },
  facts.servingGrams,
);
assert.equal(per100g.calories, Math.round((250 * 100) / 228 * 10) / 10);

const input = labelFactsToCustomFoodInput(facts);
assert.equal(input.servingGrams, 228);
assert.equal(input.per100g.protein, Math.round(((5 * 100) / 228) * 10) / 10);
const back = Math.round(input.per100g.calories * (228 / 100));
assert.equal(back, 250);

const empty = parseNutritionLabelText("hello world");
assert.equal(empty.facts, null);
assert.match(empty.error ?? "", /Couldn’t read|Couldn\\'t read|macros/i);

const ocrGarbled = \`Nutrition Facts
Serving Size 1 cup (2289)
Servings Per Container 2
Calories 250
Total Fat 12g 15%
Total Carbohydrate 31g 11%
Protein 59\`;
const fixed = parseNutritionLabelText(ocrGarbled);
assert.ok(fixed.facts);
assert.equal(fixed.facts.servingGrams, 228);
assert.equal(fixed.facts.protein, 5);
assert.equal(fixed.facts.name, "Scanned food");

console.log("nutrition-label parser ok");
`,
  ],
  { cwd: root, encoding: "utf8" },
);

if (result.status !== 0) {
  console.error(result.stdout);
  console.error(result.stderr);
  process.exit(result.status ?? 1);
}

process.stdout.write(result.stdout);
