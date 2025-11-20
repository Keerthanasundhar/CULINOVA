"use client"

import { useState } from "react"
import { Heart, Grid, List, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { useUser } from "@/contexts/user-context"
import { RecipeCard } from "@/components/recipe-card"

export default function FavoritesPage() {
  const { favorites, removeFromFavorites } = useUser()
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

  const handleRemoveAll = () => {
    if (confirm("Are you sure you want to remove all favorites?")) {
      favorites.forEach((recipe) => removeFromFavorites(recipe.id))
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2 flex items-center gap-2">
              <Heart className="w-8 h-8 text-red-500" />
              My Favorites
            </h1>
            <p className="text-muted-foreground">
              {favorites.length === 0
                ? "No favorite recipes yet"
                : `${favorites.length} favorite ${favorites.length === 1 ? "recipe" : "recipes"}`}
            </p>
          </div>

          {favorites.length > 0 && (
            <div className="flex items-center gap-4">
              {/* View Mode Toggle */}
              <div className="flex border rounded-lg p-1">
                <Button
                  variant={viewMode === "grid" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("grid")}
                  className="px-3"
                >
                  <Grid className="w-4 h-4" />
                </Button>
                <Button
                  variant={viewMode === "list" ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setViewMode("list")}
                  className="px-3"
                >
                  <List className="w-4 h-4" />
                </Button>
              </div>

              <Button
                variant="outline"
                onClick={handleRemoveAll}
                className="text-destructive hover:text-destructive bg-transparent"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Clear All
              </Button>
            </div>
          )}
        </div>

        {/* Favorites Grid */}
        {favorites.length === 0 ? (
          <div className="text-center py-16">
            <Heart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-xl font-serif font-semibold mb-2">No favorites yet</h2>
            <p className="text-muted-foreground mb-6">Start exploring recipes and add them to your favorites!</p>
            <Button onClick={() => (window.location.href = "/")}>Discover Recipes</Button>
          </div>
        ) : (
          <div
            className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}
          >
            {favorites.map((recipe) => (
              <RecipeCard key={recipe.id} recipe={recipe} viewMode={viewMode} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
