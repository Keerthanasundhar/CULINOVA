"use client"
import { Card, CardContent } from "@/components/ui/card"

interface Category {
  name: string
  image: string
  query: string
}

const categories: Category[] = [
  { name: "Breakfast", image: "/breakfast-pancakes.png", query: "breakfast" },
  { name: "Lunch", image: "/lunch-sandwich.png", query: "lunch" },
  { name: "Dinner", image: "/delicious-pasta-dinner.png", query: "dinner" },
  { name: "Desserts", image: "/dessert-cake.png", query: "dessert" },
  { name: "Vegetarian", image: "/colorful-vegetarian-salad.png", query: "vegetarian" },
  { name: "Quick & Easy", image: "/quick-easy-meal.png", query: "quick" },
  { name: "Healthy", image: "/healthy-bowl.png", query: "healthy" },
  { name: "Comfort Food", image: "/comfort-food.png", query: "comfort" },
]

interface RecipeCategoriesProps {
  onCategorySelect: (query: string) => void
}

export function RecipeCategories({ onCategorySelect }: RecipeCategoriesProps) {
  return (
    <div className="py-8">
      <h2 className="text-2xl font-serif font-semibold mb-6">Browse by Category</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        {categories.map((category) => (
          <Card
            key={category.name}
            className="overflow-hidden cursor-pointer hover:shadow-lg transition-shadow group"
            onClick={() => onCategorySelect(category.query)}
          >
            <div className="aspect-square overflow-hidden">
              <img
                src={category.image || "/placeholder.svg"}
                alt={category.name}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
              />
            </div>
            <CardContent className="p-3">
              <h3 className="font-medium text-sm text-center">{category.name}</h3>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}
