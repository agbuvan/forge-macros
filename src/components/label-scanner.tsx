"use client";

import { Camera, ImagePlus, Loader2, RotateCcw, ScanLine } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { LabelFacts } from "@/lib/nutrition-label";
import { scanNutritionLabel } from "@/lib/scan-label-client";

interface LabelScannerProps {
  onExtracted: (facts: LabelFacts) => void;
}

export function LabelScanner({ onExtracted }: LabelScannerProps) {
  const fileInputId = useId();
  const cameraInputId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);

  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [draft, setDraft] = useState<LabelFacts | null>(null);

  useEffect(() => {
    return () => {
      if (previewUrl?.startsWith("blob:")) URL.revokeObjectURL(previewUrl);
    };
  }, [previewUrl]);

  async function handleFile(file: File | undefined) {
    if (!file || busy) return;
    if (!file.type.startsWith("image/")) {
      setError("Please choose a photo of the nutrition label.");
      return;
    }

    setBusy(true);
    setError(null);
    setDraft(null);
    setStatus("Preparing photo…");

    try {
      const result = await scanNutritionLabel(file, setStatus);
      setPreviewUrl(result.previewUrl);
      if (!result.facts) {
        setError(
          result.error ||
            "Couldn’t read that label. Try a sharper, well-lit photo of the Nutrition Facts panel.",
        );
        return;
      }
      setDraft(result.facts);
      setStatus(
        result.facts.source === "vision"
          ? "Extracted with vision — review before saving."
          : "Extracted with OCR — review before saving.",
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Scan failed. Try another photo.",
      );
    } finally {
      setBusy(false);
    }
  }

  function resetScan() {
    setPreviewUrl(null);
    setDraft(null);
    setError(null);
    setStatus(null);
    if (fileRef.current) fileRef.current.value = "";
    if (cameraRef.current) cameraRef.current.value = "";
  }

  function applyDraft() {
    if (!draft) return;
    onExtracted({
      ...draft,
      name: draft.name.trim() || "Scanned food",
      brand: draft.brand?.trim() || undefined,
      servingLabel: draft.servingLabel.trim() || `${draft.servingGrams}g`,
      servingGrams: Math.max(1, Number(draft.servingGrams) || 100),
      calories: Math.max(0, Number(draft.calories) || 0),
      protein: Math.max(0, Number(draft.protein) || 0),
      carbs: Math.max(0, Number(draft.carbs) || 0),
      fat: Math.max(0, Number(draft.fat) || 0),
    });
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-muted-foreground">
        Photograph the Nutrition Facts panel. Forge extracts serving size and
        macros, then lets you review before saving the food.
      </p>

      <div className="grid grid-cols-2 gap-2">
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={busy}
          onClick={() => cameraRef.current?.click()}
        >
          <Camera className="size-4" />
          Camera
        </Button>
        <Button
          type="button"
          variant="secondary"
          className="w-full"
          disabled={busy}
          onClick={() => fileRef.current?.click()}
        >
          <ImagePlus className="size-4" />
          Upload
        </Button>
      </div>

      <input
        id={cameraInputId}
        ref={cameraRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="sr-only"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      <input
        id={fileInputId}
        ref={fileRef}
        type="file"
        accept="image/*"
        className="sr-only"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {previewUrl && (
        <div className="overflow-hidden rounded-2xl border border-border bg-black/5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={previewUrl}
            alt="Nutrition label preview"
            className="max-h-52 w-full object-contain"
          />
        </div>
      )}

      {busy && (
        <div className="flex items-center gap-2 rounded-xl bg-secondary/70 px-3 py-2 text-sm text-secondary-foreground">
          <Loader2 className="size-4 animate-spin" />
          {status || "Scanning…"}
        </div>
      )}

      {!busy && status && !error && (
        <p className="text-sm text-primary">{status}</p>
      )}

      {error && (
        <p className="rounded-xl bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {draft && !busy && (
        <div className="space-y-3 rounded-2xl border border-border bg-white/70 p-3">
          <div className="flex items-center gap-2 text-sm font-medium">
            <ScanLine className="size-4 text-primary" />
            Review extracted facts
            <span className="ml-auto text-xs font-normal text-muted-foreground">
              {draft.confidence} confidence · {draft.source}
            </span>
          </div>

          <div className="grid gap-2">
            <Label>Name</Label>
            <Input
              value={draft.name}
              onChange={(e) =>
                setDraft((prev) =>
                  prev ? { ...prev, name: e.target.value } : prev,
                )
              }
            />
          </div>
          <div className="grid gap-2">
            <Label>Brand (optional)</Label>
            <Input
              value={draft.brand ?? ""}
              onChange={(e) =>
                setDraft((prev) =>
                  prev ? { ...prev, brand: e.target.value } : prev,
                )
              }
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Serving grams</Label>
              <Input
                type="number"
                inputMode="decimal"
                value={draft.servingGrams}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev
                      ? { ...prev, servingGrams: Number(e.target.value) || 0 }
                      : prev,
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Serving label</Label>
              <Input
                value={draft.servingLabel}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev ? { ...prev, servingLabel: e.target.value } : prev,
                  )
                }
              />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="grid gap-2">
              <Label>Calories</Label>
              <Input
                type="number"
                inputMode="decimal"
                value={draft.calories}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev
                      ? { ...prev, calories: Number(e.target.value) || 0 }
                      : prev,
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Protein (g)</Label>
              <Input
                type="number"
                inputMode="decimal"
                value={draft.protein}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev
                      ? { ...prev, protein: Number(e.target.value) || 0 }
                      : prev,
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Carbs (g)</Label>
              <Input
                type="number"
                inputMode="decimal"
                value={draft.carbs}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev
                      ? { ...prev, carbs: Number(e.target.value) || 0 }
                      : prev,
                  )
                }
              />
            </div>
            <div className="grid gap-2">
              <Label>Fat (g)</Label>
              <Input
                type="number"
                inputMode="decimal"
                value={draft.fat}
                onChange={(e) =>
                  setDraft((prev) =>
                    prev
                      ? { ...prev, fat: Number(e.target.value) || 0 }
                      : prev,
                  )
                }
              />
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="secondary"
              className="flex-1"
              onClick={resetScan}
            >
              <RotateCcw className="size-4" />
              Rescan
            </Button>
            <Button type="button" className="flex-1" onClick={applyDraft}>
              Use these facts
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
