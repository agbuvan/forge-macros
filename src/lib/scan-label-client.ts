"use client";

import { createWorker } from "tesseract.js";
import {
  parseNutritionLabelText,
  type LabelScanResult,
} from "@/lib/nutrition-label";

const MAX_EDGE = 1600;
const JPEG_QUALITY = 0.82;

/** Downscale large phone photos so OCR / upload stays fast. */
export async function prepareLabelImage(file: Blob): Promise<{
  blob: Blob;
  dataUrl: string;
  width: number;
  height: number;
}> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
  const width = Math.max(1, Math.round(bitmap.width * scale));
  const height = Math.max(1, Math.round(bitmap.height * scale));

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Could not prepare image for scanning.");
  }
  ctx.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  // Mild contrast boost helps Tesseract separate "g" from "9" on labels.
  const image = ctx.getImageData(0, 0, width, height);
  const data = image.data;
  const contrast = 1.25;
  const intercept = 128 * (1 - contrast);
  for (let i = 0; i < data.length; i += 4) {
    const gray =
      0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    const boosted = Math.max(0, Math.min(255, gray * contrast + intercept));
    data[i] = boosted;
    data[i + 1] = boosted;
    data[i + 2] = boosted;
  }
  ctx.putImageData(image, 0, 0);

  const blob = await new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (next) => (next ? resolve(next) : reject(new Error("Image encode failed"))),
      "image/jpeg",
      JPEG_QUALITY,
    );
  });

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Could not read image"));
    reader.readAsDataURL(blob);
  });

  return { blob, dataUrl, width, height };
}

async function scanWithVision(blob: Blob): Promise<LabelScanResult | null> {
  const body = new FormData();
  body.append("image", blob, "label.jpg");

  const response = await fetch("/api/nutrition/scan", {
    method: "POST",
    body,
    credentials: "same-origin",
  });

  if (response.status === 503) {
    // Vision provider not configured — fall back to on-device OCR.
    return null;
  }

  const payload = (await response.json()) as LabelScanResult & {
    error?: string;
  };

  if (!response.ok) {
    return {
      facts: null,
      error: payload.error || "Label scan failed.",
      rawText: payload.rawText,
    };
  }

  return payload;
}

async function scanWithOcr(blob: Blob): Promise<LabelScanResult> {
  const worker = await createWorker("eng", 1, {
    workerPath: "https://cdn.jsdelivr.net/npm/tesseract.js@6/dist/worker.min.js",
    corePath:
      "https://cdn.jsdelivr.net/npm/tesseract.js-core@6/tesseract-core-simd-lstm.wasm.js",
    langPath: "https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0",
  });

  try {
    const {
      data: { text },
    } = await worker.recognize(blob);
    return parseNutritionLabelText(text, { source: "ocr" });
  } finally {
    await worker.terminate();
  }
}

/**
 * Prefer server vision when configured; otherwise OCR the label in-browser.
 */
export async function scanNutritionLabel(
  file: Blob,
  onStatus?: (message: string) => void,
): Promise<LabelScanResult & { previewUrl: string }> {
  onStatus?.("Preparing photo…");
  const prepared = await prepareLabelImage(file);

  onStatus?.("Reading nutrition facts…");
  try {
    const vision = await scanWithVision(prepared.blob);
    if (vision?.facts) {
      return { ...vision, previewUrl: prepared.dataUrl };
    }
    if (vision && vision.error && vision.facts === null && vision.rawText) {
      // Vision returned a soft failure with text — still try OCR.
    } else if (vision && vision.error && !vision.facts) {
      // Keep going to OCR unless it's clearly a hard auth/rate issue later.
    }
  } catch {
    // Network / API unavailable — OCR locally.
  }

  onStatus?.("Running on-device OCR…");
  const ocr = await scanWithOcr(prepared.blob);
  return { ...ocr, previewUrl: prepared.dataUrl };
}
