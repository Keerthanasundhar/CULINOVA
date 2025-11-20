"use client"

import { useState, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import { ArrowLeft, Heart, Share2, Clock, Users, Star, ChefHat, Utensils, ShoppingCart } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { spoonacularAPI, type Recipe } from "@/lib/spoonacular"
import { RecipeCard } from "@/components/recipe-card"
import { ReviewSystem } from "@/components/review-system"
import { RatingStars } from "@/components/rating-stars"
import { useUser } from "@/contexts/user-context"

export default function RecipeDetailPage() {
  const params = useParams()
  const router = useRouter()
  const { addToFavorites, removeFromFavorites, isFavorite, addToShoppingList } = useUser()
  const [recipe, setRecipe] = useState<Recipe | null>(null)
  const [similarRecipes, setSimilarRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [localRating, setLocalRating] = useState(0)

  const recipeId = Number.parseInt(params.id as string)

  useEffect(() => {
    if (recipeId) {
      loadRecipeDetails()
      loadLocalRating()
    }
  }, [recipeId])

  const loadLocalRating = () => {
    const savedReviews = localStorage.getItem(`reviews-${recipeId}`)
    if (savedReviews) {
      const reviews = JSON.parse(savedReviews)
      if (reviews.length > 0) {
        const avgRating = reviews.reduce((sum: number, review: any) => sum + review.rating, 0) / reviews.length
        setLocalRating(avgRating)
      }
    }
  }

  const loadRecipeDetails = async () => {
    try {
      setLoading(true)
      const [recipeData, similarData] = await Promise.all([
        spoonacularAPI.getRecipeInformation(recipeId),
        spoonacularAPI.getSimilarRecipes(recipeId, 4),
      ])
      setRecipe(recipeData)
      setSimilarRecipes(similarData)
    } catch (error) {
      console.error("Error loading recipe details:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleShare = async () => {
    if (navigator.share && recipe) {
      try {
        await navigator.share({
          title: recipe.title,
          text: `Check out this recipe: ${recipe.title}`,
          url: window.location.href,
        })
      } catch (error) {
        console.log("Error sharing:", error)
      }
    } else {
      navigator.clipboard.writeText(window.location.href)
    }
  }

  const handleFavoriteToggle = () => {
    if (!recipe) return
    if (isFavorite(recipe.id)) {
      removeFromFavorites(recipe.id)
    } else {
      addToFavorites(recipe)
    }
  }

  const handleAddToShoppingList = () => {
    if (!recipe || !recipe.extendedIngredients) return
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
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-8 bg-muted rounded w-32 mb-6" />
            <div className="aspect-video bg-muted rounded-lg mb-6" />
            <div className="h-8 bg-muted rounded w-3/4 mb-4" />
            <div className="h-4 bg-muted rounded w-1/2 mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="md:col-span-2 space-y-4">
                <div className="h-6 bg-muted rounded w-1/3" />
                <div className="space-y-2">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <div key={i} className="h-4 bg-muted rounded" />
                  ))}
                </div>
              </div>
              <div className="space-y-4">
                <div className="h-6 bg-muted rounded w-1/2" />
                <div className="space-y-2">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-4 bg-muted rounded" />
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (!recipe) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-serif font-semibold mb-2">Recipe Not Found</h1>
          <p className="text-muted-foreground mb-4">The recipe you're looking for doesn't exist.</p>
          <Button onClick={() => router.push("/")} variant="outline">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Home
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <Button variant="ghost" onClick={() => router.back()} className="mb-6">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        <div className="relative aspect-video rounded-lg overflow-hidden mb-6">
          <img
            src={recipe.image || `/placeholder.svg?height=400&width=800&query=delicious ${recipe.title}`}
            alt={recipe.title}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
          <div className="absolute bottom-4 left-4 right-4 text-white">
            <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">{recipe.title}</h1>
            <div className="flex items-center gap-4 text-sm">
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                {recipe.readyInMinutes} minutes
              </div>
              <div className="flex items-center gap-1">
                <Users className="w-4 h-4" />
                {recipe.servings} servings
              </div>
              {localRating > 0 ? (
                <div className="flex items-center gap-1">
                  <RatingStars rating={localRating} readonly size="sm" />
                  <span>({localRating.toFixed(1)})</span>
                </div>
              ) : (
                recipe.spoonacularScore && (
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4" />
                    {Math.round(recipe.spoonacularScore)}/100
                  </div>
                )
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3 mb-6">
          <Button
            variant={isFavorite(recipe.id) ? "default" : "outline"}
            onClick={handleFavoriteToggle}
            className="flex items-center gap-2"
          >
            <Heart className={`w-4 h-4 ${isFavorite(recipe.id) ? "fill-current" : ""}`} />
            {isFavorite(recipe.id) ? "Favorited" : "Add to Favorites"}
          </Button>
          <Button variant="outline" onClick={handleShare} className="flex items-center gap-2 bg-transparent">
            <Share2 className="w-4 h-4" />
            Share
          </Button>
          {recipe.extendedIngredients && (
            <Button
              variant="outline"
              onClick={handleAddToShoppingList}
              className="flex items-center gap-2 bg-transparent"
            >
              <ShoppingCart className="w-4 h-4" />
              Add to Shopping List
            </Button>
          )}
        </div>

        <div className="flex flex-wrap gap-2 mb-6">
          {recipe.cuisines?.map((cuisine) => (
            <Badge key={cuisine} variant="secondary">
              {cuisine}
            </Badge>
          ))}
          {recipe.diets?.map((diet) => (
            <Badge key={diet} variant="outline">
              {diet}
            </Badge>
          ))}
          {recipe.dishTypes?.map((type) => (
            <Badge key={type} variant="outline">
              {type}
            </Badge>
          ))}
        </div>

        {recipe.summary && (
          <div className="mb-8">
            <p className="text-muted-foreground leading-relaxed" dangerouslySetInnerHTML={{ __html: recipe.summary }} />
          </div>
        )}

        <Tabs defaultValue="ingredients" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="ingredients">Ingredients</TabsTrigger>
            <TabsTrigger value="instructions">Instructions</TabsTrigger>
            <TabsTrigger value="nutrition">Nutrition</TabsTrigger>
            <TabsTrigger value="reviews">Reviews</TabsTrigger>
          </TabsList>

          <TabsContent value="ingredients" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ChefHat className="w-5 h-5" />
                  Ingredients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recipe.extendedIngredients?.map((ingredient, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
                      <img
                        src={`https://spoonacular.com/cdn/ingredients_100x100/${ingredient.image}`}
                        alt={ingredient.name}
                        className="w-12 h-12 rounded-full object-cover"
                        onError={(e) => {
                          e.currentTarget.src = "/single-ingredient.png"
                        }}
                      />
                      <div className="flex-1">
                        <p className="font-medium">{ingredient.original}</p>
                        <p className="text-sm text-muted-foreground">{ingredient.name}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="instructions" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Utensils className="w-5 h-5" />
                  Instructions
                </CardTitle>
              </CardHeader>
              <CardContent>
                {recipe.analyzedInstructions && recipe.analyzedInstructions.length > 0 ? (
                  <div className="space-y-4">
                    {recipe.analyzedInstructions[0].steps.map((step, index) => (
                      <div key={index} className="flex gap-4">
                        <div className="flex-shrink-0 w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-semibold text-sm">
                          {step.number}
                        </div>
                        <div className="flex-1">
                          <p className="leading-relaxed">{step.step}</p>
                          {step.length && (
                            <p className="text-sm text-muted-foreground mt-1">
                              Time: {step.length.number} {step.length.unit}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div
                    className="prose prose-sm max-w-none"
                    dangerouslySetInnerHTML={{ __html: recipe.instructions || "No instructions available." }}
                  />
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="nutrition" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Nutrition Information</CardTitle>
              </CardHeader>
              <CardContent>
                {recipe.nutrition ? (
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {recipe.nutrition.nutrients?.slice(0, 8).map((nutrient, index) => (
                      <div key={index} className="text-center p-3 rounded-lg bg-muted/50">
                        <p className="font-semibold text-lg">{Math.round(nutrient.amount)}</p>
                        <p className="text-sm text-muted-foreground">{nutrient.unit}</p>
                        <p className="text-sm font-medium">{nutrient.name}</p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground">Nutrition information not available.</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reviews" className="mt-6">
            <ReviewSystem recipeId={recipe.id} recipeTitle={recipe.title} />
          </TabsContent>
        </Tabs>

        {similarRecipes.length > 0 && (
          <div className="mt-12">
            <h2 className="text-2xl font-serif font-semibold mb-6">Similar Recipes</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {similarRecipes.map((similarRecipe) => (
                <RecipeCard key={similarRecipe.id} recipe={similarRecipe} />
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
