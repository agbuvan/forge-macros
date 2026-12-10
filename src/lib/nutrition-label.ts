import type { Macros } from "./types";
import { round } from "./format";

/** Structured facts extracted from a nutrition label (values are per serving). */
export interface LabelFacts {
  name: string;
  brand?: string;
  servingLabel: string;
  servingGrams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  barcode?: string;
  confidence: "high" | "medium" | "low";
  source: "vision" | "ocr";
  rawText?: string;
}

export interface LabelScanResult {
  facts: LabelFacts | null;
  error?: string;
  rawText?: string;
}

const NUMBER = String.raw`(\d+(?:\.\d+)?)`;

function cleanOcrText(text: string): string {
  let next = text
    .replace(/\u00a0/g, " ")
    .replace(/[|]/g, "I")
    .replace(/\r/g, "\n");

  // Common OCR miss: unit "g" read as trailing "9" (Protein 59, (2289)).
  next = next.replace(
    /\b(total\s+fat|fat|total\s+carbohydrates?|carbohydrates?|carbs?|protein|dietary\s+fiber|fiber|sugars?|sodium)\b([^0-9\n]{0,12})(\d+(?:\.\d+)?)9\b/gi,
    "$1$2$3g",
  );
  next = next.replace(/\((\d+(?:\.\d+)?)9\)/g, "($1g)");
  next = next.replace(
    /(serving\s*size[:\s][^\n]*?)(\d+(?:\.\d+)?)9\b/gi,
    "$1$2g",
  );

  return next
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

function parseNumber(raw: string | undefined): number | null {
  if (!raw) return null;
  const n = Number(raw.replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function matchFirst(text: string, patterns: RegExp[]): RegExpMatchArray | null {
  for (const pattern of patterns) {
    const match = text.match(pattern);
    if (match) return match;
  }
  return null;
}

function extractServingGrams(text: string): { grams: number; label: string } {
  const withParens = matchFirst(text, [
    /serving\s*size[:\s]+([^\n]+?)\((\d+(?:\.\d+)?)\s*(?:g|gr|grams?)\)/i,
    /serving\s*size[:\s]+.*?(\d+(?:\.\d+)?)\s*(?:g|gr|grams?)/i,
    /portion\s*(?:size)?[:\s]+.*?(\d+(?:\.\d+)?)\s*(?:g|gr|grams?)/i,
  ]);

  if (withParens) {
    const grams =
      parseNumber(withParens[2] ?? withParens[1]) ??
      parseNumber(withParens[1]) ??
      100;
    const labelSource = (withParens[0] ?? "")
      .replace(/serving\s*size[:\s]*/i, "")
      .replace(/portion\s*(?:size)?[:\s]*/i, "")
      .trim();
    return {
      grams: Math.max(1, Math.min(5000, grams)),
      label: labelSource || `${grams}g`,
    };
  }

  const ml = matchFirst(text, [
    /serving\s*size[:\s]+([^\n]+?)\((\d+(?:\.\d+)?)\s*m[lL]\)/i,
    /serving\s*size[:\s]+.*?(\d+(?:\.\d+)?)\s*m[lL]/i,
  ]);
  if (ml) {
    const milliliters = parseNumber(ml[2] ?? ml[1]) ?? 100;
    return {
      grams: Math.max(1, Math.min(5000, milliliters)),
      label: (ml[0] ?? `${milliliters}ml`)
        .replace(/serving\s*size[:\s]*/i, "")
        .trim() || `${milliliters}ml`,
    };
  }

  return { grams: 100, label: "100g" };
}

function extractMacro(
  text: string,
  patterns: RegExp[],
): number | null {
  const match = matchFirst(text, patterns);
  if (!match) return null;
  return parseNumber(match[1]);
}

function extractName(text: string): string {
  const nutrientLine =
    /\b(total\s+fat|fat|cholesterol|sodium|total\s+carbohydrates?|carbohydrates?|carbs?|dietary\s+fiber|fiber|sugars?|protein|vitamin|calcium|iron|potassium|added\s+sugars?)\b/i;
  const lines = text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
  for (const line of lines.slice(0, 8)) {
    if (/nutrition\s*facts/i.test(line)) continue;
    if (/serving/i.test(line)) continue;
    if (/calories/i.test(line)) continue;
    if (/amount\s*per/i.test(line)) continue;
    if (/daily\s*value/i.test(line)) continue;
    if (/%/.test(line)) continue;
    if (nutrientLine.test(line)) continue;
    if (/^[\d\s./%-]+$/.test(line)) continue;
    if (line.length < 3 || line.length > 80) continue;
    return line;
  }
  return "Scanned food";
}

function extractBrand(text: string): string | undefined {
  const match = text.match(/\bbrand[:\s]+([A-Za-z0-9][\w &'.,-]{1,60})/i);
  if (!match?.[1]) return undefined;
  return match[1].trim();
}

function extractBarcode(text: string): string | undefined {
  const match = text.match(/\b(\d{8,14})\b/);
  return match?.[1];
}

function confidenceFor(facts: {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingGrams: number;
  hasLabelHeader: boolean;
}): LabelFacts["confidence"] {
  const macrosPresent =
    [facts.calories, facts.protein, facts.carbs, facts.fat].filter(
      (n) => n > 0,
    ).length;
  if (facts.hasLabelHeader && macrosPresent >= 3 && facts.servingGrams !== 100) {
    return "high";
  }
  if (macrosPresent >= 3) return "medium";
  return "low";
}

/**
 * Parse OCR / plain text from a nutrition facts panel into structured fields.
 * Values are returned per serving (not per 100g).
 */
export function parseNutritionLabelText(
  rawText: string,
  options?: { source?: LabelFacts["source"]; defaultName?: string },
): LabelScanResult {
  const text = cleanOcrText(rawText);
  if (!text) {
    return { facts: null, error: "No text found on the label.", rawText: text };
  }

  const hasLabelHeader = /nutrition\s*facts/i.test(text);
  const serving = extractServingGrams(text);

  const calories =
    extractMacro(text, [
      new RegExp(String.raw`calories[^0-9]{0,12}${NUMBER}`, "i"),
      new RegExp(String.raw`energy[^0-9]{0,12}${NUMBER}\s*kcal`, "i"),
      new RegExp(String.raw`${NUMBER}\s*kcal`, "i"),
    ]) ?? 0;

  const fat =
    extractMacro(text, [
      new RegExp(String.raw`total\s*fat[^0-9]{0,12}${NUMBER}\s*g`, "i"),
      new RegExp(String.raw`\bfat[^0-9]{0,8}${NUMBER}\s*g`, "i"),
    ]) ?? 0;

  const carbs =
    extractMacro(text, [
      new RegExp(
        String.raw`total\s*carbohydrate[s]?[^0-9]{0,12}${NUMBER}\s*g`,
        "i",
      ),
      new RegExp(String.raw`carbohydrate[s]?[^0-9]{0,12}${NUMBER}\s*g`, "i"),
      new RegExp(String.raw`\bcarbs?[^0-9]{0,8}${NUMBER}\s*g`, "i"),
    ]) ?? 0;

  const protein =
    extractMacro(text, [
      new RegExp(String.raw`protein[^0-9]{0,12}${NUMBER}\s*g`, "i"),
    ]) ?? 0;

  if (calories <= 0 && protein <= 0 && carbs <= 0 && fat <= 0) {
    return {
      facts: null,
      error:
        "Couldn’t read calories or macros. Try a clearer photo of the Nutrition Facts panel.",
      rawText: text,
    };
  }

  const facts: LabelFacts = {
    name: options?.defaultName?.trim() || extractName(text),
    brand: extractBrand(text),
    servingLabel: serving.label.slice(0, 80),
    servingGrams: serving.grams,
    calories: round(calories),
    protein: round(protein, 1),
    carbs: round(carbs, 1),
    fat: round(fat, 1),
    barcode: extractBarcode(text),
    confidence: confidenceFor({
      calories,
      protein,
      carbs,
      fat,
      servingGrams: serving.grams,
      hasLabelHeader,
    }),
    source: options?.source ?? "ocr",
    rawText: text,
  };

  return { facts, rawText: text };
}

/** Convert per-serving macros into the app’s per-100g storage format. */
export function per100gFromServingMacros(
  servingMacros: Macros,
  servingGrams: number,
): Macros {
  const grams = Math.max(1, servingGrams);
  const factor = 100 / grams;
  return {
    // Keep one calorie decimal so a full serving round-trips without ±1 kcal drift.
    calories: round(servingMacros.calories * factor, 1),
    protein: round(servingMacros.protein * factor, 1),
    carbs: round(servingMacros.carbs * factor, 1),
    fat: round(servingMacros.fat * factor, 1),
  };
}

export function labelFactsToCustomFoodInput(facts: LabelFacts) {
  return {
    name: facts.name.trim() || "Scanned food",
    brand: facts.brand?.trim() || undefined,
    servingLabel: facts.servingLabel.trim() || `${facts.servingGrams}g`,
    servingGrams: Math.max(1, Math.min(5000, facts.servingGrams || 100)),
    per100g: per100gFromServingMacros(
      {
        calories: facts.calories,
        protein: facts.protein,
        carbs: facts.carbs,
        fat: facts.fat,
      },
      facts.servingGrams || 100,
    ),
    barcode: facts.barcode,
  };
}
