"use server";

export interface FoodResult {
  name: string;
  calories: number;
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  serving_size_g: number;
  serving_unit: string;
}

export async function searchFoods(query: string): Promise<FoodResult[]> {
  try {
    if (!query || query.trim().length < 2) return [];

    // Use the v2 Search API which is more reliable than the CGI endpoint
    const url = `https://world.openfoodfacts.net/api/v2/search?categories_tags_en=${encodeURIComponent(query.trim())}&fields=product_name,nutriments,serving_quantity,serving_quantity_unit&page_size=20&sort_by=unique_scans_n`;

    const response = await fetch(url, {
      headers: {
        "User-Agent": "StreakTracker/1.0 (https://github.com/streak-tracker)",
      },
    });

    if (!response.ok) {
      // Fallback: try the text search endpoint
      return await searchFoodsFallback(query);
    }

    const data = await response.json();
    return parseProducts(data.products);
  } catch (error) {
    console.error("Open Food Facts search failed:", error);
    // Try fallback on any error
    try {
      return await searchFoodsFallback(query);
    } catch {
      return [];
    }
  }
}

async function searchFoodsFallback(query: string): Promise<FoodResult[]> {
  // Use the /search endpoint with JSON format — more stable than cgi/search.pl
  const url = `https://world.openfoodfacts.net/api/v2/search?search_terms=${encodeURIComponent(query.trim())}&fields=product_name,nutriments,serving_quantity,serving_quantity_unit&page_size=20`;

  const response = await fetch(url, {
    headers: {
      "User-Agent": "StreakTracker/1.0 (https://github.com/streak-tracker)",
    },
  });

  if (!response.ok) {
    console.error("Open Food Facts fallback also failed:", response.status);
    return [];
  }

  const data = await response.json();
  return parseProducts(data.products);
}

function parseProducts(products: unknown): FoodResult[] {
  if (!Array.isArray(products)) return [];

  return products
    .filter(
      (p: { product_name?: string; nutriments?: Record<string, unknown> }) =>
        p.product_name &&
        p.nutriments &&
        (typeof p.nutriments["energy-kcal_100g"] === "number" ||
          typeof p.nutriments["energy-kcal"] === "number")
    )
    .slice(0, 20)
    .map(
      (product: {
        product_name: string;
        nutriments: {
          "energy-kcal_100g"?: number;
          "energy-kcal"?: number;
          proteins_100g?: number;
          carbohydrates_100g?: number;
          fat_100g?: number;
        };
        serving_quantity?: number;
        serving_quantity_unit?: string;
      }) => ({
        name: product.product_name,
        calories: Math.round(
          product.nutriments["energy-kcal_100g"] ??
            product.nutriments["energy-kcal"] ??
            0
        ),
        protein_g:
          Math.round((product.nutriments.proteins_100g ?? 0) * 10) / 10,
        carbs_g:
          Math.round((product.nutriments.carbohydrates_100g ?? 0) * 10) / 10,
        fat_g: Math.round((product.nutriments.fat_100g ?? 0) * 10) / 10,
        serving_size_g: product.serving_quantity ?? 100,
        serving_unit: product.serving_quantity_unit || "g",
      })
    );
}
