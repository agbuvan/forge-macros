import { assertSameOriginMutation } from "@/lib/csrf";
import {
  parseNutritionLabelText,
  type LabelFacts,
  type LabelScanResult,
} from "@/lib/nutrition-label";
import { clientIp, rateLimit } from "@/lib/rate-limit";

const MAX_BYTES = 4_500_000;

type VisionJson = {
  name?: string;
  brand?: string;
  servingLabel?: string;
  servingGrams?: number;
  calories?: number;
  protein?: number;
  carbs?: number;
  fat?: number;
  barcode?: string;
};

function clip(value: unknown, max: number): string {
  return String(value ?? "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, max);
}

function num(value: unknown, fallback = 0): number {
  const n = typeof value === "number" ? value : Number(value);
  return Number.isFinite(n) ? n : fallback;
}

function factsFromVision(data: VisionJson): LabelFacts | null {
  const calories = Math.max(0, Math.min(5000, num(data.calories)));
  const protein = Math.max(0, Math.min(500, num(data.protein)));
  const carbs = Math.max(0, Math.min(500, num(data.carbs)));
  const fat = Math.max(0, Math.min(500, num(data.fat)));
  if (calories <= 0 && protein <= 0 && carbs <= 0 && fat <= 0) return null;

  const servingGrams = Math.max(
    1,
    Math.min(5000, num(data.servingGrams, 100) || 100),
  );

  return {
    name: clip(data.name, 120) || "Scanned food",
    brand: clip(data.brand, 80) || undefined,
    servingLabel: clip(data.servingLabel, 80) || `${servingGrams}g`,
    servingGrams,
    calories: Math.round(calories),
    protein: Math.round(protein * 10) / 10,
    carbs: Math.round(carbs * 10) / 10,
    fat: Math.round(fat * 10) / 10,
    barcode: clip(data.barcode, 32) || undefined,
    confidence: "high",
    source: "vision",
  };
}

async function readImagePayload(request: Request): Promise<{
  mime: string;
  base64: string;
} | null> {
  const contentType = request.headers.get("content-type") || "";

  if (contentType.includes("multipart/form-data")) {
    const form = await request.formData();
    const image = form.get("image");
    if (!(image instanceof File)) return null;
    if (image.size <= 0 || image.size > MAX_BYTES) return null;
    const buffer = Buffer.from(await image.arrayBuffer());
    const mime = image.type || "image/jpeg";
    if (!mime.startsWith("image/")) return null;
    return { mime, base64: buffer.toString("base64") };
  }

  let body: { imageBase64?: string; mimeType?: string };
  try {
    body = (await request.json()) as {
      imageBase64?: string;
      mimeType?: string;
    };
  } catch {
    return null;
  }

  const raw = body.imageBase64?.replace(/^data:image\/\w+;base64,/, "");
  if (!raw || raw.length > MAX_BYTES * 1.4) return null;
  const mime = body.mimeType || "image/jpeg";
  if (!mime.startsWith("image/")) return null;
  return { mime, base64: raw };
}

async function scanWithOpenAI(
  mime: string,
  base64: string,
  apiKey: string,
): Promise<LabelScanResult> {
  const prompt = `Extract nutrition facts from this packaged-food label image.
Return ONLY compact JSON with keys:
name, brand, servingLabel, servingGrams, calories, protein, carbs, fat, barcode.
Use numbers for calories/protein/carbs/fat/servingGrams (grams of protein/carbs/fat).
Values must be for ONE serving as printed on the label.
If a field is unknown, use null. Prefer the product name on the package when visible.`;

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.OPENAI_VISION_MODEL || "gpt-4o-mini",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "user",
          content: [
            { type: "text", text: prompt },
            {
              type: "image_url",
              image_url: {
                url: `data:${mime};base64,${base64}`,
              },
            },
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    return {
      facts: null,
      error: `Vision provider error (${response.status}). ${detail.slice(0, 160)}`,
    };
  }

  const payload = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  const content = payload.choices?.[0]?.message?.content ?? "";
  let parsed: VisionJson;
  try {
    parsed = JSON.parse(content) as VisionJson;
  } catch {
    return parseNutritionLabelText(content, { source: "vision" });
  }

  const facts = factsFromVision(parsed);
  if (!facts) {
    return {
      facts: null,
      error: "Vision could not find nutrition macros on this label.",
      rawText: content,
    };
  }
  return { facts, rawText: content };
}

export async function POST(request: Request) {
  const blocked = assertSameOriginMutation(request);
  if (blocked) return blocked;

  const limited = rateLimit(`label-scan:${clientIp(request)}`, 20, 60_000);
  if (limited) return limited;

  const apiKey = process.env.OPENAI_API_KEY?.trim();
  if (!apiKey) {
    return Response.json(
      {
        facts: null,
        error: "vision_unavailable",
        message: "No vision API key configured; client should use OCR.",
      },
      { status: 503, headers: { "cache-control": "no-store" } },
    );
  }

  const contentLength = Number(request.headers.get("content-length") ?? "0");
  if (contentLength > MAX_BYTES + 100_000) {
    return Response.json({ error: "payload_too_large" }, { status: 413 });
  }

  let image: { mime: string; base64: string } | null;
  try {
    image = await readImagePayload(request);
  } catch {
    return Response.json({ error: "invalid_image" }, { status: 400 });
  }

  if (!image) {
    return Response.json({ error: "invalid_image" }, { status: 400 });
  }

  try {
    const result = await scanWithOpenAI(image.mime, image.base64, apiKey);
    return Response.json(result, {
      status: result.facts ? 200 : 422,
      headers: { "cache-control": "no-store" },
    });
  } catch (error) {
    return Response.json(
      {
        facts: null,
        error:
          error instanceof Error ? error.message : "Label scan failed unexpectedly.",
      },
      { status: 500, headers: { "cache-control": "no-store" } },
    );
  }
}
