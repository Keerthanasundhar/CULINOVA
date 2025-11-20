"use client"
import { useState } from "react"
import { ChevronDown, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Label } from "@/components/ui/label"
import { Slider } from "@/components/ui/slider"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export interface FilterState {
  cuisine: string
  diet: string
  intolerances: string[]
  type: string
  maxReadyTime: number
  minCalories: number
  maxCalories: number
  sort: string
}

interface RecipeFiltersProps {
  filters: FilterState
  onFiltersChange: (filters: FilterState) => void
  onApplyFilters: () => void
  onClearFilters: () => void
}

const cuisines = [
  "African",
  "Asian",
  "American",
  "British",
  "Cajun",
  "Caribbean",
  "Chinese",
  "Eastern European",
  "European",
  "French",
  "German",
  "Greek",
  "Indian",
  "Irish",
  "Italian",
  "Japanese",
  "Jewish",
  "Korean",
  "Latin American",
  "Mediterranean",
  "Mexican",
  "Middle Eastern",
  "Nordic",
  "Southern",
  "Spanish",
  "Thai",
  "Vietnamese",
]

const diets = [
  "Gluten Free",
  "Ketogenic",
  "Vegetarian",
  "Lacto-Vegetarian",
  "Ovo-Vegetarian",
  "Vegan",
  "Pescetarian",
  "Paleo",
  "Primal",
  "Low FODMAP",
  "Whole30",
]

const intolerances = [
  "Dairy",
  "Egg",
  "Gluten",
  "Grain",
  "Peanut",
  "Seafood",
  "Sesame",
  "Shellfish",
  "Soy",
  "Sulfite",
  "Tree Nut",
  "Wheat",
]

const mealTypes = [
  "main course",
  "side dish",
  "dessert",
  "appetizer",
  "salad",
  "bread",
  "breakfast",
  "soup",
  "beverage",
  "sauce",
  "marinade",
  "fingerfood",
  "snack",
  "drink",
]

const sortOptions = [
  { value: "popularity", label: "Popularity" },
  { value: "healthiness", label: "Healthiness" },
  { value: "price", label: "Price" },
  { value: "time", label: "Cooking Time" },
  { value: "random", label: "Random" },
]

export function RecipeFilters({ filters, onFiltersChange, onApplyFilters, onClearFilters }: RecipeFiltersProps) {
  const [isOpen, setIsOpen] = useState(false)

  const updateFilter = (key: keyof FilterState, value: any) => {
    onFiltersChange({ ...filters, [key]: value })
  }

  const toggleIntolerance = (intolerance: string) => {
    const current = filters.intolerances || []
    const updated = current.includes(intolerance) ? current.filter((i) => i !== intolerance) : [...current, intolerance]
    updateFilter("intolerances", updated)
  }

  const hasActiveFilters = Object.entries(filters).some(([key, value]) => {
    if (key === "maxReadyTime") return value < 120
    if (key === "minCalories") return value > 0
    if (key === "maxCalories") return value < 2000
    if (key === "intolerances") return Array.isArray(value) && value.length > 0
    return value && value !== ""
  })

  return (
    <Collapsible open={isOpen} onOpenChange={setIsOpen}>
      <div className="flex items-center justify-between">
        <CollapsibleTrigger asChild>
          <Button variant="outline" className="flex items-center gap-2 bg-transparent">
            Filters
            {hasActiveFilters && (
              <Badge variant="secondary" className="ml-1 px-1.5 py-0.5 text-xs">
                {Object.values(filters).filter((v) => v && (Array.isArray(v) ? v.length > 0 : true)).length}
              </Badge>
            )}
            <ChevronDown className={`w-4 h-4 transition-transform ${isOpen ? "rotate-180" : ""}`} />
          </Button>
        </CollapsibleTrigger>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={onClearFilters}>
            <X className="w-4 h-4 mr-1" />
            Clear All
          </Button>
        )}
      </div>

      <CollapsibleContent className="mt-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 p-4 border rounded-lg bg-card">
          {/* Cuisine */}
          <div className="space-y-2">
            <Label>Cuisine</Label>
            <Select value={filters.cuisine} onValueChange={(value) => updateFilter("cuisine", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Any cuisine" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any cuisine</SelectItem>
                {cuisines.map((cuisine) => (
                  <SelectItem key={cuisine} value={cuisine.toLowerCase()}>
                    {cuisine}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Diet */}
          <div className="space-y-2">
            <Label>Diet</Label>
            <Select value={filters.diet} onValueChange={(value) => updateFilter("diet", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Any diet" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any diet</SelectItem>
                {diets.map((diet) => (
                  <SelectItem key={diet} value={diet.toLowerCase().replace(/\s+/g, "")}>
                    {diet}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Meal Type */}
          <div className="space-y-2">
            <Label>Meal Type</Label>
            <Select value={filters.type} onValueChange={(value) => updateFilter("type", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Any type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="any">Any type</SelectItem>
                {mealTypes.map((type) => (
                  <SelectItem key={type} value={type}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Cooking Time */}
          <div className="space-y-2">
            <Label>Max Cooking Time: {filters.maxReadyTime} minutes</Label>
            <Slider
              value={[filters.maxReadyTime]}
              onValueChange={([value]) => updateFilter("maxReadyTime", value)}
              max={120}
              min={5}
              step={5}
              className="w-full"
            />
          </div>

          {/* Calories Range */}
          <div className="space-y-2">
            <Label>
              Calories: {filters.minCalories} - {filters.maxCalories}
            </Label>
            <div className="space-y-2">
              <Slider
                value={[filters.minCalories, filters.maxCalories]}
                onValueChange={([min, max]) => {
                  updateFilter("minCalories", min)
                  updateFilter("maxCalories", max)
                }}
                max={2000}
                min={0}
                step={50}
                className="w-full"
              />
            </div>
          </div>

          {/* Sort */}
          <div className="space-y-2">
            <Label>Sort By</Label>
            <Select value={filters.sort} onValueChange={(value) => updateFilter("sort", value)}>
              <SelectTrigger>
                <SelectValue placeholder="Popularity" />
              </SelectTrigger>
              <SelectContent>
                {sortOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Intolerances */}
          <div className="space-y-2 md:col-span-2 lg:col-span-3">
            <Label>Food Intolerances</Label>
            <div className="flex flex-wrap gap-2">
              {intolerances.map((intolerance) => (
                <Badge
                  key={intolerance}
                  variant={filters.intolerances?.includes(intolerance.toLowerCase()) ? "default" : "outline"}
                  className="cursor-pointer hover:bg-primary/80"
                  onClick={() => toggleIntolerance(intolerance.toLowerCase())}
                >
                  {intolerance}
                </Badge>
              ))}
            </div>
          </div>

          {/* Apply Filters Button */}
          <div className="md:col-span-2 lg:col-span-3">
            <Button onClick={onApplyFilters} className="w-full">
              Apply Filters
            </Button>
          </div>
        </div>
      </CollapsibleContent>
    </Collapsible>
  )
}
