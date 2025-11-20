"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { Heart, Clock, Users, Star, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { RatingStars } from "@/components/rating-stars"
import { useUser } from "@/contexts/user-context"
import { useToast } from "@/components/toast-provider"
import type { Recipe } from "@/lib/spoonacular"

interface RecipeCardProps {
  recipe: Recipe
  viewMode?: "grid" | "list"
}

export function RecipeCard({ recipe, viewMode = "grid" }: RecipeCardProps) {
  const router = useRouter()
  const { addToFavorites, removeFromFavorites, isFavorite, addToShoppingList } = useUser()
  const { showToast } = useToast()
  const [localRating, setLocalRating] = useState(0)

  useEffect(() => {
    const savedReviews = localStorage.getItem(`reviews-${recipe.id}`)
    if (savedReviews) {
      const reviews = JSON.parse(savedReviews)
      if (reviews.length > 0) {
        const avgRating = reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / reviews.length
        setLocalRating(avgRating)
      }
    }
  }, [recipe.id])

  const handleCardClick = () => {
    router.push(`/recipe/${recipe.id}`)
  }

  const handleFavoriteClick = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (isFavorite(recipe.id)) {
      removeFromFavorites(recipe.id)
      showToast({
        type: "info",
        title: "Removed from favorites",
        description: `${recipe.title} has been removed from your favorites.`,
      })
    } else {
      addToFavorites(recipe)
      showToast({
        type: "success",
        title: "Added to favorites",
        description: `${recipe.title} has been added to your favorites.`,
      })
    }
  }

  const handleAddToShoppingList = (e: React.MouseEvent) => {
    e.stopPropagation()
    if (recipe.extendedIngredients) {
      const shoppingItems = recipe.extendedIngredients.map((ingredient) => ({
        id: `${recipe.id}-${ingredient.id}`,
        name: ingredient.name,
        amount: ingredient.amount,
        unit: ingredient.unit,
        recipeId: recipe.id,
        recipeTitle: recipe.title,
        completed: false,
      }))
      addToShoppingList(shoppingItems)
      showToast({
        type: "success",
        title: "Added to shopping list",
        description: `${recipe.extendedIngredients.length} ingredients added to your shopping list.`,
      })
    }
  }

  return (
    <Card
      className={`overflow-hidden hover:shadow-lg transition-all duration-300 group cursor-pointer hover:scale-[1.02] border-border/50 hover:border-primary/20 ${viewMode === "list" ? "flex" : ""}`}
      onClick={handleCardClick}
    >
      <div className={`relative overflow-hidden ${viewMode === "grid" ? "aspect-square" : "w-48 h-48 flex-shrink-0"}`}>
        <img
          src={recipe.image || `/recipe-placeholder.png`}
          alt={recipe.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = `/placeholder.svg?height=300&width=300&query=delicious ${recipe.title}`
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-x-2 group-hover:translate-x-0">
          <Button
            variant="ghost"
            size="sm"
            className="bg-white/95 hover:bg-white backdrop-blur-sm shadow-sm h-8 w-8 p-0 rounded-full"
            onClick={handleFavoriteClick}
          >
            <Heart
              className={`w-4 h-4 transition-colors ${isFavorite(recipe.id) ? "fill-red-500 text-red-500" : "text-gray-600 hover:text-red-500"}`}
            />
          </Button>
          {recipe.extendedIngredients && (
            <Button
              variant="ghost"
              size="sm"
              className="bg-white/95 hover:bg-white backdrop-blur-sm shadow-sm h-8 w-8 p-0 rounded-full"
              onClick={handleAddToShoppingList}
            >
              <ShoppingCart className="w-4 h-4 text-gray-600 hover:text-primary" />
            </Button>
          )}
        </div>

        {recipe.readyInMinutes && (
          <div className="absolute bottom-3 left-3">
            <Badge variant="secondary" className="bg-white/95 text-gray-800 backdrop-blur-sm shadow-sm">
              {recipe.readyInMinutes <= 15 ? "Quick" : recipe.readyInMinutes <= 30 ? "Easy" : "Medium"}
            </Badge>
          </div>
        )}
      </div>

      <CardContent className={`p-4 ${viewMode === "list" ? "flex-1" : ""}`}>
        <h3 className="font-serif font-semibold text-lg mb-2 line-clamp-2 group-hover:text-primary transition-colors leading-tight">
          {recipe.title}
        </h3>

        {viewMode === "list" && recipe.summary && (
          <p
            className="text-sm text-muted-foreground mb-3 line-clamp-2 leading-relaxed"
            dangerouslySetInnerHTML={{ __html: recipe.summary }}
          />
        )}

        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
          <div className="flex items-center gap-1">
            <Clock className="w-4 h-4" />
            <span>{recipe.readyInMinutes}m</span>
          </div>
          <div className="flex items-center gap-1">
            <Users className="w-4 h-4" />
            <span>{recipe.servings}</span>
          </div>
          {localRating > 0 ? (
            <div className="flex items-center gap-1">
              <RatingStars rating={localRating} readonly size="sm" />
              <span className="text-xs">({localRating.toFixed(1)})</span>
            </div>
          ) : (
            recipe.spoonacularScore && (
              <div className="flex items-center gap-1">
                <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                <span>{Math.round(recipe.spoonacularScore)}</span>
              </div>
            )
          )}
        </div>

        <div className="flex flex-wrap gap-1.5">
          {recipe.cuisines?.slice(0, 2).map((cuisine) => (
            <Badge key={cuisine} variant="secondary" className="text-xs px-2 py-0.5">
              {cuisine}
            </Badge>
          ))}
          {recipe.diets?.slice(0, 1).map((diet) => (
            <Badge key={diet} variant="outline" className="text-xs px-2 py-0.5 border-primary/30 text-primary">
              {diet}
            </Badge>
          ))}
          {recipe.dishTypes?.slice(0, 1).map((type) => (
            <Badge key={type} variant="outline" className="text-xs px-2 py-0.5">
              {type}
            </Badge>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
