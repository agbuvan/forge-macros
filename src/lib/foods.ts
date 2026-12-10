import type { FoodItem } from "./types";

/** Built-in USDA-style common foods with macros per 100g */
export const BUILTIN_FOODS: FoodItem[] = [
  { id: "egg-whole", name: "Egg, whole", servingLabel: "1 large (50g)", servingGrams: 50, per100g: { calories: 143, protein: 12.6, carbs: 0.7, fat: 9.5 } },
  { id: "egg-white", name: "Egg white", servingLabel: "1 large (33g)", servingGrams: 33, per100g: { calories: 52, protein: 10.9, carbs: 0.7, fat: 0.2 } },
  { id: "chicken-breast", name: "Chicken breast, cooked", servingLabel: "100g", servingGrams: 100, per100g: { calories: 165, protein: 31, carbs: 0, fat: 3.6 } },
  { id: "chicken-thigh", name: "Chicken thigh, cooked", servingLabel: "100g", servingGrams: 100, per100g: { calories: 209, protein: 26, carbs: 0, fat: 10.9 } },
  { id: "turkey-breast", name: "Turkey breast, cooked", servingLabel: "100g", servingGrams: 100, per100g: { calories: 135, protein: 30, carbs: 0, fat: 0.7 } },
  { id: "ground-beef-90", name: "Ground beef 90% lean, cooked", servingLabel: "100g", servingGrams: 100, per100g: { calories: 217, protein: 26.1, carbs: 0, fat: 11.7 } },
  { id: "salmon", name: "Salmon, Atlantic, cooked", servingLabel: "100g", servingGrams: 100, per100g: { calories: 206, protein: 22.1, carbs: 0, fat: 12.4 } },
  { id: "tuna-canned", name: "Tuna, canned in water", servingLabel: "1 can drained (140g)", servingGrams: 140, per100g: { calories: 86, protein: 19, carbs: 0, fat: 1 } },
  { id: "shrimp", name: "Shrimp, cooked", servingLabel: "100g", servingGrams: 100, per100g: { calories: 99, protein: 24, carbs: 0.2, fat: 0.3 } },
  { id: "cod", name: "Cod, cooked", servingLabel: "100g", servingGrams: 100, per100g: { calories: 105, protein: 23, carbs: 0, fat: 0.9 } },
  { id: "tofu-firm", name: "Tofu, firm", servingLabel: "100g", servingGrams: 100, per100g: { calories: 144, protein: 17.3, carbs: 2.8, fat: 8.7 } },
  { id: "tempeh", name: "Tempeh", servingLabel: "100g", servingGrams: 100, per100g: { calories: 192, protein: 20.3, carbs: 7.6, fat: 10.8 } },
  { id: "greek-yogurt-nonfat", name: "Greek yogurt, nonfat", brand: "Plain", servingLabel: "170g cup", servingGrams: 170, per100g: { calories: 59, protein: 10.2, carbs: 3.6, fat: 0.4 } },
  { id: "greek-yogurt-2", name: "Greek yogurt, 2%", brand: "Plain", servingLabel: "170g cup", servingGrams: 170, per100g: { calories: 73, protein: 9.9, carbs: 3.9, fat: 1.9 } },
  { id: "cottage-cheese-lowfat", name: "Cottage cheese, low-fat", servingLabel: "110g half-cup", servingGrams: 110, per100g: { calories: 72, protein: 12.4, carbs: 2.7, fat: 1 } },
  { id: "milk-2", name: "Milk, 2%", servingLabel: "240ml cup", servingGrams: 244, per100g: { calories: 50, protein: 3.3, carbs: 4.8, fat: 2 } },
  { id: "milk-skim", name: "Milk, skim", servingLabel: "240ml cup", servingGrams: 245, per100g: { calories: 34, protein: 3.4, carbs: 5, fat: 0.1 } },
  { id: "whey-isolate", name: "Whey protein isolate", servingLabel: "1 scoop (30g)", servingGrams: 30, per100g: { calories: 370, protein: 85, carbs: 5, fat: 1.5 } },
  { id: "casein", name: "Casein protein", servingLabel: "1 scoop (30g)", servingGrams: 30, per100g: { calories: 360, protein: 80, carbs: 6, fat: 1.5 } },
  { id: "cheddar", name: "Cheddar cheese", servingLabel: "28g slice", servingGrams: 28, per100g: { calories: 403, protein: 24.9, carbs: 1.3, fat: 33.1 } },
  { id: "mozzarella", name: "Mozzarella, part-skim", servingLabel: "28g", servingGrams: 28, per100g: { calories: 280, protein: 27.5, carbs: 3.1, fat: 17.1 } },
  { id: "rice-white", name: "White rice, cooked", servingLabel: "158g cup", servingGrams: 158, per100g: { calories: 130, protein: 2.7, carbs: 28.2, fat: 0.3 } },
  { id: "rice-brown", name: "Brown rice, cooked", servingLabel: "195g cup", servingGrams: 195, per100g: { calories: 112, protein: 2.3, carbs: 23.5, fat: 0.8 } },
  { id: "oats", name: "Oats, dry", servingLabel: "40g", servingGrams: 40, per100g: { calories: 389, protein: 16.9, carbs: 66.3, fat: 6.9 } },
  { id: "oatmeal-cooked", name: "Oatmeal, cooked", servingLabel: "234g cup", servingGrams: 234, per100g: { calories: 71, protein: 2.5, carbs: 12, fat: 1.5 } },
  { id: "quinoa", name: "Quinoa, cooked", servingLabel: "185g cup", servingGrams: 185, per100g: { calories: 120, protein: 4.4, carbs: 21.3, fat: 1.9 } },
  { id: "pasta", name: "Pasta, cooked", servingLabel: "140g cup", servingGrams: 140, per100g: { calories: 131, protein: 5, carbs: 25, fat: 1.1 } },
  { id: "potato", name: "Potato, baked", servingLabel: "173g medium", servingGrams: 173, per100g: { calories: 93, protein: 2.5, carbs: 21.1, fat: 0.1 } },
  { id: "sweet-potato", name: "Sweet potato, baked", servingLabel: "114g medium", servingGrams: 114, per100g: { calories: 90, protein: 2, carbs: 20.7, fat: 0.2 } },
  { id: "bread-wheat", name: "Whole wheat bread", servingLabel: "1 slice (28g)", servingGrams: 28, per100g: { calories: 247, protein: 13, carbs: 41, fat: 3.4 } },
  { id: "bagel", name: "Bagel, plain", servingLabel: "1 medium (95g)", servingGrams: 95, per100g: { calories: 257, protein: 10, carbs: 50, fat: 1.5 } },
  { id: "tortilla", name: "Flour tortilla", servingLabel: "1 medium (45g)", servingGrams: 45, per100g: { calories: 304, protein: 8.2, carbs: 49.5, fat: 7.7 } },
  { id: "banana", name: "Banana", servingLabel: "1 medium (118g)", servingGrams: 118, per100g: { calories: 89, protein: 1.1, carbs: 22.8, fat: 0.3 } },
  { id: "apple", name: "Apple", servingLabel: "1 medium (182g)", servingGrams: 182, per100g: { calories: 52, protein: 0.3, carbs: 13.8, fat: 0.2 } },
  { id: "blueberries", name: "Blueberries", servingLabel: "148g cup", servingGrams: 148, per100g: { calories: 57, protein: 0.7, carbs: 14.5, fat: 0.3 } },
  { id: "strawberries", name: "Strawberries", servingLabel: "152g cup", servingGrams: 152, per100g: { calories: 32, protein: 0.7, carbs: 7.7, fat: 0.3 } },
  { id: "orange", name: "Orange", servingLabel: "1 medium (131g)", servingGrams: 131, per100g: { calories: 47, protein: 0.9, carbs: 11.8, fat: 0.1 } },
  { id: "avocado", name: "Avocado", servingLabel: "1/2 fruit (68g)", servingGrams: 68, per100g: { calories: 160, protein: 2, carbs: 8.5, fat: 14.7 } },
  { id: "broccoli", name: "Broccoli, cooked", servingLabel: "156g cup", servingGrams: 156, per100g: { calories: 35, protein: 2.4, carbs: 7.2, fat: 0.4 } },
  { id: "spinach", name: "Spinach, raw", servingLabel: "30g cup", servingGrams: 30, per100g: { calories: 23, protein: 2.9, carbs: 3.6, fat: 0.4 } },
  { id: "mixed-greens", name: "Mixed salad greens", servingLabel: "85g", servingGrams: 85, per100g: { calories: 17, protein: 1.5, carbs: 3.2, fat: 0.2 } },
  { id: "carrots", name: "Carrots, raw", servingLabel: "61g medium", servingGrams: 61, per100g: { calories: 41, protein: 0.9, carbs: 9.6, fat: 0.2 } },
  { id: "bell-pepper", name: "Bell pepper", servingLabel: "119g medium", servingGrams: 119, per100g: { calories: 26, protein: 1, carbs: 6, fat: 0.3 } },
  { id: "cucumber", name: "Cucumber", servingLabel: "100g", servingGrams: 100, per100g: { calories: 15, protein: 0.7, carbs: 3.6, fat: 0.1 } },
  { id: "tomato", name: "Tomato", servingLabel: "123g medium", servingGrams: 123, per100g: { calories: 18, protein: 0.9, carbs: 3.9, fat: 0.2 } },
  { id: "black-beans", name: "Black beans, cooked", servingLabel: "172g cup", servingGrams: 172, per100g: { calories: 132, protein: 8.9, carbs: 23.7, fat: 0.5 } },
  { id: "chickpeas", name: "Chickpeas, cooked", servingLabel: "164g cup", servingGrams: 164, per100g: { calories: 164, protein: 8.9, carbs: 27.4, fat: 2.6 } },
  { id: "lentils", name: "Lentils, cooked", servingLabel: "198g cup", servingGrams: 198, per100g: { calories: 116, protein: 9, carbs: 20.1, fat: 0.4 } },
  { id: "almonds", name: "Almonds", servingLabel: "1 oz (28g)", servingGrams: 28, per100g: { calories: 579, protein: 21.2, carbs: 21.6, fat: 49.9 } },
  { id: "peanut-butter", name: "Peanut butter", servingLabel: "32g (2 tbsp)", servingGrams: 32, per100g: { calories: 588, protein: 25, carbs: 20, fat: 50 } },
  { id: "walnuts", name: "Walnuts", servingLabel: "1 oz (28g)", servingGrams: 28, per100g: { calories: 654, protein: 15.2, carbs: 13.7, fat: 65.2 } },
  { id: "olive-oil", name: "Olive oil", servingLabel: "14g tbsp", servingGrams: 14, per100g: { calories: 884, protein: 0, carbs: 0, fat: 100 } },
  { id: "butter", name: "Butter", servingLabel: "14g tbsp", servingGrams: 14, per100g: { calories: 717, protein: 0.9, carbs: 0.1, fat: 81.1 } },
  { id: "coconut-oil", name: "Coconut oil", servingLabel: "14g tbsp", servingGrams: 14, per100g: { calories: 862, protein: 0, carbs: 0, fat: 100 } },
  { id: "honey", name: "Honey", servingLabel: "21g tbsp", servingGrams: 21, per100g: { calories: 304, protein: 0.3, carbs: 82.4, fat: 0 } },
  { id: "maple-syrup", name: "Maple syrup", servingLabel: "20g tbsp", servingGrams: 20, per100g: { calories: 260, protein: 0, carbs: 67, fat: 0.1 } },
  { id: "dark-chocolate", name: "Dark chocolate 70%", servingLabel: "30g", servingGrams: 30, per100g: { calories: 598, protein: 7.8, carbs: 45.9, fat: 42.6 } },
  { id: "protein-bar", name: "Protein bar", brand: "Generic", servingLabel: "1 bar (60g)", servingGrams: 60, per100g: { calories: 350, protein: 33, carbs: 35, fat: 10 } },
  { id: "rice-cakes", name: "Rice cakes, plain", servingLabel: "1 cake (9g)", servingGrams: 9, per100g: { calories: 387, protein: 8.2, carbs: 81.5, fat: 2.8 } },
  { id: "granola", name: "Granola", servingLabel: "55g half-cup", servingGrams: 55, per100g: { calories: 471, protein: 10, carbs: 64, fat: 20 } },
  { id: "coffee-black", name: "Coffee, black", servingLabel: "240ml cup", servingGrams: 240, per100g: { calories: 1, protein: 0.1, carbs: 0, fat: 0 } },
  { id: "green-tea", name: "Green tea", servingLabel: "240ml cup", servingGrams: 240, per100g: { calories: 1, protein: 0, carbs: 0, fat: 0 } },
  { id: "orange-juice", name: "Orange juice", servingLabel: "248ml cup", servingGrams: 248, per100g: { calories: 45, protein: 0.7, carbs: 10.4, fat: 0.2 } },
  { id: "soda", name: "Cola soda", servingLabel: "355ml can", servingGrams: 355, per100g: { calories: 42, protein: 0, carbs: 10.6, fat: 0 } },
  { id: "beer", name: "Beer, regular", servingLabel: "355ml bottle", servingGrams: 355, per100g: { calories: 43, protein: 0.5, carbs: 3.6, fat: 0 } },
  { id: "wine-red", name: "Red wine", servingLabel: "147ml glass", servingGrams: 147, per100g: { calories: 85, protein: 0.1, carbs: 2.6, fat: 0 } },
  { id: "pizza-cheese", name: "Cheese pizza", servingLabel: "1 slice (107g)", servingGrams: 107, per100g: { calories: 266, protein: 11.4, carbs: 33.3, fat: 9.8 } },
  { id: "burger", name: "Hamburger, plain", servingLabel: "1 sandwich (110g)", servingGrams: 110, per100g: { calories: 254, protein: 15, carbs: 24, fat: 11 } },
  { id: "fries", name: "French fries", servingLabel: "117g medium", servingGrams: 117, per100g: { calories: 312, protein: 3.4, carbs: 41.4, fat: 14.7 } },
  { id: "ice-cream", name: "Vanilla ice cream", servingLabel: "66g half-cup", servingGrams: 66, per100g: { calories: 207, protein: 3.5, carbs: 23.6, fat: 11 } },
];

export function searchFoods(
  query: string,
  extras: FoodItem[] = [],
  favorites: string[] = [],
): FoodItem[] {
  const all = [...extras, ...BUILTIN_FOODS];
  const q = query.trim().toLowerCase();
  const favSet = new Set(favorites);

  let results = all;
  if (q) {
    results = all.filter((f) => {
      const hay = `${f.name} ${f.brand ?? ""} ${f.barcode ?? ""}`.toLowerCase();
      return hay.includes(q);
    });
  }

  return results
    .map((f) => ({ ...f, favorite: favSet.has(f.id) }))
    .sort((a, b) => {
      if (a.favorite !== b.favorite) return a.favorite ? -1 : 1;
      if (!q) return a.name.localeCompare(b.name);
      const aStarts = a.name.toLowerCase().startsWith(q) ? 0 : 1;
      const bStarts = b.name.toLowerCase().startsWith(q) ? 0 : 1;
      if (aStarts !== bStarts) return aStarts - bStarts;
      return a.name.localeCompare(b.name);
    });
}

export function getFoodById(
  id: string,
  extras: FoodItem[] = [],
): FoodItem | undefined {
  return extras.find((f) => f.id === id) ?? BUILTIN_FOODS.find((f) => f.id === id);
}
