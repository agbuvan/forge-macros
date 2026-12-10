"use client";

import { Star, Plus } from "lucide-react";
import { useMemo, useState } from "react";
import { LabelScanner } from "@/components/label-scanner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { macrosForGrams } from "@/lib/format";
import { searchFoods } from "@/lib/foods";
import {
  labelFactsToCustomFoodInput,
  per100gFromServingMacros,
  type LabelFacts,
} from "@/lib/nutrition-label";
import { useForge } from "@/lib/store";
import type { FoodItem, MealType } from "@/lib/types";

const MEALS: { id: MealType; label: string }[] = [
  { id: "breakfast", label: "Breakfast" },
  { id: "lunch", label: "Lunch" },
  { id: "dinner", label: "Dinner" },
  { id: "snacks", label: "Snacks" },
];

interface FoodLoggerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultMeal?: MealType;
}

export function FoodLogger({
  open,
  onOpenChange,
  defaultMeal = "lunch",
}: FoodLoggerProps) {
  const {
    state,
    logFood,
    toggleFavorite,
    addCustomFood,
    selectedDate,
  } = useForge();
  const [query, setQuery] = useState("");
  const [meal, setMeal] = useState<MealType>(defaultMeal);
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [servings, setServings] = useState("1");
  const [customName, setCustomName] = useState("");
  const [customBrand, setCustomBrand] = useState("");
  const [customServing, setCustomServing] = useState("100");
  const [customLabel, setCustomLabel] = useState("100g");
  const [customCals, setCustomCals] = useState("");
  const [customProtein, setCustomProtein] = useState("");
  const [customCarbs, setCustomCarbs] = useState("");
  const [customFat, setCustomFat] = useState("");
  const [tab, setTab] = useState("search");

  const results = useMemo(
    () => searchFoods(query, state.customFoods, state.favorites),
    [query, state.customFoods, state.favorites],
  );

  function reset() {
    setQuery("");
    setSelected(null);
    setServings("1");
    setTab("search");
  }

  function handleOpenChange(next: boolean) {
    if (!next) reset();
    else setMeal(defaultMeal);
    onOpenChange(next);
  }

  function confirmLog() {
    if (!selected) return;
    const s = Number(servings) || 1;
    logFood({ food: selected, meal, servings: s, date: selectedDate });
    handleOpenChange(false);
  }

  function createCustom() {
    const grams = Number(customServing) || 100;
    const calories = Number(customCals) || 0;
    const protein = Number(customProtein) || 0;
    const carbs = Number(customCarbs) || 0;
    const fat = Number(customFat) || 0;
    const food = addCustomFood({
      name: customName.trim() || "Custom food",
      brand: customBrand.trim() || undefined,
      servingLabel: customLabel.trim() || `${grams}g`,
      servingGrams: grams,
      per100g: per100gFromServingMacros(
        { calories, protein, carbs, fat },
        grams,
      ),
    });
    setSelected(food);
    setCustomName("");
    setCustomBrand("");
    setCustomCals("");
    setCustomProtein("");
    setCustomCarbs("");
    setCustomFat("");
  }

  function applyScannedFacts(facts: LabelFacts) {
    const input = labelFactsToCustomFoodInput(facts);
    const food = addCustomFood(input);
    setSelected(food);
    setServings("1");
  }

  const preview =
    selected &&
    macrosForGrams(
      selected.per100g,
      selected.servingGrams * (Number(servings) || 0),
    );

  return (
    <Sheet open={open} onOpenChange={handleOpenChange}>
      <SheetContent
        side="bottom"
        className="mx-auto max-h-[92dvh] w-full max-w-lg overflow-y-auto rounded-t-3xl"
      >
        <SheetHeader>
          <SheetTitle className="font-[family-name:var(--font-display)] text-xl">
            Log food
          </SheetTitle>
        </SheetHeader>

        <div className="mt-2 flex flex-wrap gap-2 px-1">
          {MEALS.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => setMeal(m.id)}
              className={`rounded-full px-3 py-1.5 text-xs font-medium transition ${
                meal === m.id
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {selected ? (
          <div className="mt-4 space-y-4 px-1 pb-6">
            <button
              type="button"
              className="text-sm text-primary"
              onClick={() => setSelected(null)}
            >
              ← Back to search
            </button>
            <div>
              <p className="text-lg font-semibold">{selected.name}</p>
              {selected.brand && (
                <p className="text-sm text-muted-foreground">{selected.brand}</p>
              )}
              <p className="mt-1 text-sm text-muted-foreground">
                Serving: {selected.servingLabel}
              </p>
            </div>
            <div className="grid gap-2">
              <Label>Servings</Label>
              <Input
                type="number"
                inputMode="decimal"
                step="0.25"
                min="0.25"
                value={servings}
                onChange={(e) => setServings(e.target.value)}
              />
            </div>
            {preview && (
              <div className="grid grid-cols-4 gap-2 rounded-2xl bg-secondary/70 p-3 text-center text-sm">
                <Stat label="kcal" value={Math.round(preview.calories)} />
                <Stat label="P" value={Math.round(preview.protein)} />
                <Stat label="C" value={Math.round(preview.carbs)} />
                <Stat label="F" value={Math.round(preview.fat)} />
              </div>
            )}
            <Button className="w-full" size="lg" onClick={confirmLog}>
              Add to {MEALS.find((m) => m.id === meal)?.label}
            </Button>
          </div>
        ) : (
          <Tabs
            value={tab}
            onValueChange={(value) => setTab(String(value))}
            className="mt-3 px-1 pb-6"
          >
            <TabsList className="w-full">
              <TabsTrigger value="search" className="flex-1">
                Search
              </TabsTrigger>
              <TabsTrigger value="scan" className="flex-1">
                Scan
              </TabsTrigger>
              <TabsTrigger value="custom" className="flex-1">
                Custom
              </TabsTrigger>
            </TabsList>
            <TabsContent value="search" className="mt-3 space-y-3">
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search chicken, oats, yogurt…"
                autoFocus
              />
              <div className="max-h-[50dvh] space-y-1 overflow-y-auto">
                {results.slice(0, 40).map((food) => (
                  <div
                    key={food.id}
                    className="flex items-center gap-2 rounded-xl border border-transparent px-2 py-2 hover:border-border hover:bg-white/70"
                  >
                    <button
                      type="button"
                      className="min-w-0 flex-1 text-left"
                      onClick={() => setSelected(food)}
                    >
                      <p className="truncate text-sm font-medium">{food.name}</p>
                      <p className="truncate text-xs text-muted-foreground">
                        {food.brand ? `${food.brand} · ` : ""}
                        {food.servingLabel} · {food.per100g.calories} kcal/100g
                      </p>
                    </button>
                    <button
                      type="button"
                      aria-label="Favorite"
                      className="rounded-lg p-2 text-muted-foreground hover:bg-muted"
                      onClick={() => toggleFavorite(food.id)}
                    >
                      <Star
                        className={`size-4 ${
                          state.favorites.includes(food.id)
                            ? "fill-amber-400 text-amber-500"
                            : ""
                        }`}
                      />
                    </button>
                    <Button
                      size="icon-sm"
                      variant="secondary"
                      onClick={() => setSelected(food)}
                    >
                      <Plus />
                    </Button>
                  </div>
                ))}
                {results.length === 0 && (
                  <p className="py-8 text-center text-sm text-muted-foreground">
                    No foods found. Create a custom food instead.
                  </p>
                )}
              </div>
            </TabsContent>
            <TabsContent value="scan" className="mt-3 space-y-3">
              <LabelScanner onExtracted={applyScannedFacts} />
            </TabsContent>
            <TabsContent value="custom" className="mt-3 space-y-3">
              <p className="text-sm text-muted-foreground">
                Enter macros for one serving. Forge stores them per 100g for
                flexible logging later.
              </p>
              <div className="grid gap-2">
                <Label>Name</Label>
                <Input
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Homemade chili"
                />
              </div>
              <div className="grid gap-2">
                <Label>Brand (optional)</Label>
                <Input
                  value={customBrand}
                  onChange={(e) => setCustomBrand(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Serving grams</Label>
                  <Input
                    type="number"
                    value={customServing}
                    onChange={(e) => setCustomServing(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Serving label</Label>
                  <Input
                    value={customLabel}
                    onChange={(e) => setCustomLabel(e.target.value)}
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="grid gap-2">
                  <Label>Calories</Label>
                  <Input
                    type="number"
                    value={customCals}
                    onChange={(e) => setCustomCals(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Protein (g)</Label>
                  <Input
                    type="number"
                    value={customProtein}
                    onChange={(e) => setCustomProtein(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Carbs (g)</Label>
                  <Input
                    type="number"
                    value={customCarbs}
                    onChange={(e) => setCustomCarbs(e.target.value)}
                  />
                </div>
                <div className="grid gap-2">
                  <Label>Fat (g)</Label>
                  <Input
                    type="number"
                    value={customFat}
                    onChange={(e) => setCustomFat(e.target.value)}
                  />
                </div>
              </div>
              <Button className="w-full" onClick={createCustom}>
                Save & continue
              </Button>
            </TabsContent>
          </Tabs>
        )}
      </SheetContent>
    </Sheet>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div>
      <p className="font-semibold">{value}</p>
      <p className="text-[11px] text-muted-foreground">{label}</p>
    </div>
  );
}
