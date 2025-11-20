const API_KEY = process.env.NEXT_PUBLIC_SPOONACULAR_API_KEY || ""
const BASE_URL = "https://api.spoonacular.com/recipes"

export interface Recipe {
  id: number
  title: string
  image: string
  imageType: string
  readyInMinutes: number
  servings: number
  sourceUrl: string
  summary: string
  cuisines: string[]
  dishTypes: string[]
  diets: string[]
  occasions: string[]
  instructions: string
  extendedIngredients: Ingredient[]
  analyzedInstructions: AnalyzedInstruction[]
  nutrition: Nutrition
  spoonacularScore: number
  healthScore: number
  pricePerServing: number
  cheap: boolean
  creditsText: string
  license: string
  sourceName: string
  aggregateLikes: number
  spoonacularSourceUrl: string
}

export interface Ingredient {
  id: number
  aisle: string
  image: string
  consistency: string
  name: string
  nameClean: string
  original: string
  originalString: string
  originalName: string
  amount: number
  unit: string
  meta: string[]
  metaInformation: string[]
  measures: {
    us: Measure
    metric: Measure
  }
}

export interface Measure {
  amount: number
  unitShort: string
  unitLong: string
}

export interface AnalyzedInstruction {
  name: string
  steps: Step[]
}

export interface Step {
  number: number
  step: string
  ingredients: {
    id: number
    name: string
    localizedName: string
    image: string
  }[]
  equipment: {
    id: number
    name: string
    localizedName: string
    image: string
  }[]
  length?: {
    number: number
    unit: string
  }
}

export interface Nutrition {
  nutrients: Nutrient[]
  properties: Property[]
  flavonoids: Flavonoid[]
  ingredients: NutritionIngredient[]
  caloricBreakdown: CaloricBreakdown
  weightPerServing: WeightPerServing
}

export interface Nutrient {
  name: string
  amount: number
  unit: string
  percentOfDailyNeeds: number
}

export interface Property {
  name: string
  amount: number
  unit: string
}

export interface Flavonoid {
  name: string
  amount: number
  unit: string
}

export interface NutritionIngredient {
  id: number
  name: string
  amount: number
  unit: string
  nutrients: Nutrient[]
}

export interface CaloricBreakdown {
  percentProtein: number
  percentFat: number
  percentCarbs: number
}

export interface WeightPerServing {
  amount: number
  unit: string
}

export interface SearchParams {
  query?: string
  cuisine?: string
  diet?: string
  intolerances?: string
  type?: string
  minReadyTime?: number
  maxReadyTime?: number
  minServings?: number
  maxServings?: number
  minCalories?: number
  maxCalories?: number
  sort?: string
  sortDirection?: "asc" | "desc"
  offset?: number
  number?: number
}

export interface SearchResult {
  results: Recipe[]
  offset: number
  number: number
  totalResults: number
}

class SpoonacularAPI {
  private async fetchAPI(endpoint: string, params: Record<string, any> = {}) {
    const url = new URL(`${BASE_URL}${endpoint}`)
    url.searchParams.append("apiKey", API_KEY)

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.append(key, value.toString())
      }
    })

    const response = await fetch(url.toString())

    if (!response.ok) {
      if (response.status === 402) {
        // 402: Payment Required (quota exceeded or invalid API key)
        // Hide technical error from user, show generic friendly message
        throw new Error("Recipe service is temporarily unavailable. Please try again later.")
      }
      throw new Error("Recipe service is temporarily unavailable. Please try again later.")
    }

    return response.json()
  }

  async searchRecipes(params: SearchParams): Promise<SearchResult> {
    return this.fetchAPI("/complexSearch", {
      ...params,
      addRecipeInformation: true,
      fillIngredients: true,
      addRecipeNutrition: true,
    })
  }

  async getRecipeInformation(id: number): Promise<Recipe> {
    return this.fetchAPI(`/${id}/information`, {
      includeNutrition: true,
    })
  }

  async getRandomRecipes(number = 12, tags?: string): Promise<{ recipes: Recipe[] }> {
    return this.fetchAPI("/random", {
      number,
      tags,
    })
  }

  async getSimilarRecipes(id: number, number = 6): Promise<Recipe[]> {
    return this.fetchAPI(`/${id}/similar`, { number })
  }

  async autocompleteRecipeSearch(query: string, number = 10) {
    return this.fetchAPI("/autocomplete", { query, number })
  }

  async searchRecipesByIngredients(ingredients: string[], number = 12) {
    return this.fetchAPI("/findByIngredients", {
      ingredients: ingredients.join(","),
      number,
      ranking: 1,
      ignorePantry: true,
    })
  }
}

export const spoonacularAPI = new SpoonacularAPI()
