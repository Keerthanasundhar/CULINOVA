"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Search, Grid, List, TrendingUp, Clock, Users, Mic } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { LoadingSpinner } from "@/components/loading-spinner"
import { VoiceInput } from "@/components/voice-input"
import { spoonacularAPI, type Recipe, type SearchParams } from "@/lib/spoonacular"
import { RecipeFilters, type FilterState } from "@/components/recipe-filters"
import { RecipeCategories } from "@/components/recipe-categories"
import { RecipeCard } from "@/components/recipe-card"

export default function HomePage() {
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [totalResults, setTotalResults] = useState(0)
  const [currentPage, setCurrentPage] = useState(0)
  const [error, setError] = useState<string | null>(null)
  const [isVoiceSearching, setIsVoiceSearching] = useState(false)
  const [filters, setFilters] = useState<FilterState>({
    cuisine: "",
    diet: "",
    intolerances: [],
    type: "",
    maxReadyTime: 120,
    minCalories: 0,
    maxCalories: 2000,
    sort: "popularity",
  })

  useEffect(() => {
    loadRandomRecipes()
  }, [])

  const loadRandomRecipes = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await spoonacularAPI.getRandomRecipes(12)
      setRecipes(data.recipes)
      setTotalResults(data.recipes.length)
    } catch (error: any) {
      console.error("Error loading recipes:", error)
      if (
        typeof error.message === "string" &&
        error.message.includes("Spoonacular API error: 402 Payment Required")
      ) {
        setError(
          "Recipe service is temporarily unavailable due to API quota limits. Please try again later or contact the site administrator."
        )
      } else {
        setError("Failed to load recipes. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  const performSearch = async (query: string = searchQuery, page = 0) => {
    try {
      setLoading(true)
      setError(null)
      const searchParams: SearchParams = {
        query: query || undefined,
        cuisine: filters.cuisine || undefined,
        diet: filters.diet || undefined,
        intolerances: filters.intolerances.length > 0 ? filters.intolerances.join(",") : undefined,
        type: filters.type || undefined,
        maxReadyTime: filters.maxReadyTime < 120 ? filters.maxReadyTime : undefined,
        minCalories: filters.minCalories > 0 ? filters.minCalories : undefined,
        maxCalories: filters.maxCalories < 2000 ? filters.maxCalories : undefined,
        sort: filters.sort,
        number: 12,
        offset: page * 12,
      }

      const data = await spoonacularAPI.searchRecipes(searchParams)
      setRecipes(data.results)
      setTotalResults(data.totalResults)
      setCurrentPage(page)
    } catch (error: any) {
      console.error("Error searching recipes:", error)
      if (
        typeof error.message === "string" &&
        error.message.includes("Spoonacular API error: 402 Payment Required")
      ) {
        setError(
          "Recipe service is temporarily unavailable due to API quota limits. Please try again later or contact the site administrator."
        )
      } else {
        setError("Failed to search recipes. Please try again.")
      }
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()
    await performSearch(searchQuery, 0)
  }

  const handleVoiceTranscript = (transcript: string) => {
    setSearchQuery(transcript)
    setIsVoiceSearching(false)
    // Auto-search after voice input
    setTimeout(() => {
      performSearch(transcript, 0)
    }, 500)
  }

  const handleCategorySelect = (categoryQuery: string) => {
    setSearchQuery(categoryQuery)
    performSearch(categoryQuery, 0)
  }

  const handleApplyFilters = () => {
    performSearch(searchQuery, 0)
  }

  const handleClearFilters = () => {
    setFilters({
      cuisine: "",
      diet: "",
      intolerances: [],
      type: "",
      maxReadyTime: 120,
      minCalories: 0,
      maxCalories: 2000,
      sort: "popularity",
    })
  }

  const handleLoadMore = () => {
    performSearch(searchQuery, currentPage + 1)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="relative bg-gradient-to-br from-primary/10 via-background to-accent/10 py-12 md:py-20 px-4">
        <div className="max-w-6xl mx-auto text-center">
          <div className="mb-6">
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-bold text-foreground mb-4 animate-in fade-in slide-in-from-bottom-4 duration-1000">
              Culinova
            </h1>
            <p className="text-base md:text-lg lg:text-xl text-muted-foreground mb-8 max-w-2xl mx-auto leading-relaxed animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-200">
              Discover personalized recipes with intelligent recommendations tailored to your taste
            </p>
          </div>

          {/* Search Bar */}
          <form
            onSubmit={handleSearch}
            className="max-w-2xl mx-auto flex flex-col sm:flex-row gap-3 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-400"
          >
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
              <Input
                type="text"
                placeholder={isVoiceSearching ? "Listening..." : "Search for recipes, ingredients, or cuisines..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-16 h-12 text-base bg-background/80 backdrop-blur-sm border-border/50"
                disabled={isVoiceSearching}
              />
              <div className="absolute right-2 top-1/2 transform -translate-y-1/2">
                <VoiceInput onTranscript={handleVoiceTranscript} className="flex items-center" />
              </div>
            </div>
            <Button type="submit" size="lg" className="h-12 px-8 font-medium" disabled={isVoiceSearching}>
              {isVoiceSearching ? "Listening..." : "Search"}
            </Button>
          </form>

          {isVoiceSearching && (
            <div className="mt-4 flex items-center justify-center gap-2 text-primary animate-pulse">
              <Mic className="w-4 h-4" />
              <span className="text-sm font-medium">Listening for your voice...</span>
            </div>
          )}

          {/* Quick Stats */}
          <div className="grid grid-cols-3 gap-4 max-w-md mx-auto mt-8 animate-in fade-in slide-in-from-bottom-4 duration-1000 delay-600">
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <TrendingUp className="w-4 h-4 text-primary mr-1" />
                <span className="font-semibold text-lg">1M+</span>
              </div>
              <p className="text-xs text-muted-foreground">Recipes</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Clock className="w-4 h-4 text-primary mr-1" />
                <span className="font-semibold text-lg">15min</span>
              </div>
              <p className="text-xs text-muted-foreground">Avg Time</p>
            </div>
            <div className="text-center">
              <div className="flex items-center justify-center mb-1">
                <Users className="w-4 h-4 text-primary mr-1" />
                <span className="font-semibold text-lg">4</span>
              </div>
              <p className="text-xs text-muted-foreground">Servings</p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Categories Section - Show only when no search query */}
        {!searchQuery && <RecipeCategories onCategorySelect={handleCategorySelect} />}

        {/* Filters and View Controls */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div className="flex-1">
            <h2 className="text-2xl md:text-3xl font-serif font-semibold mb-2">
              {searchQuery ? `Results for "${searchQuery}"` : "Featured Recipes"}
            </h2>
            {totalResults > 0 && (
              <p className="text-muted-foreground">
                {totalResults.toLocaleString()} recipe{totalResults !== 1 ? "s" : ""} found
              </p>
            )}
          </div>

          <div className="flex items-center gap-4">
            {/* View Mode Toggle */}
            <div className="flex border rounded-lg p-1 bg-muted/50">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="px-3"
              >
                <Grid className="w-4 h-4" />
                <span className="sr-only">Grid view</span>
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="px-3"
              >
                <List className="w-4 h-4" />
                <span className="sr-only">List view</span>
              </Button>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-8">
          <RecipeFilters
            filters={filters}
            onFiltersChange={setFilters}
            onApplyFilters={handleApplyFilters}
            onClearFilters={handleClearFilters}
          />
        </div>

        {/* Error State */}
        {error && (
          <div className="text-center py-12">
            <Card className="max-w-md mx-auto">
              <CardContent className="p-6">
                <p className="text-destructive mb-4">{error}</p>
                <Button onClick={() => window.location.reload()} variant="outline">
                  Try Again
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-12">
            <LoadingSpinner size="lg" />
            <p className="text-muted-foreground mt-4">Loading delicious recipes...</p>
          </div>
        )}

        {/* Recipe Grid/List */}
        {!loading && !error && (
          <>
            <div
              className={`grid gap-6 ${viewMode === "grid" ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" : "grid-cols-1"}`}
            >
              {recipes.map((recipe, index) => (
                <div
                  key={recipe.id}
                  className="animate-in fade-in slide-in-from-bottom-4"
                  style={{ animationDelay: `${index * 100}ms` }}
                >
                  <RecipeCard recipe={recipe} viewMode={viewMode} />
                </div>
              ))}
            </div>

            {/* Load More Button */}
            {recipes.length > 0 && totalResults > recipes.length && (
              <div className="text-center mt-12">
                <Button onClick={handleLoadMore} variant="outline" size="lg" className="px-8 bg-transparent">
                  Load More Recipes
                </Button>
              </div>
            )}
          </>
        )}

        {/* Empty State */}
        {!loading && !error && recipes.length === 0 && (
          <div className="text-center py-16">
            <div className="max-w-md mx-auto">
              <Search className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-xl font-serif font-semibold mb-2">No recipes found</h3>
              <p className="text-muted-foreground mb-6">
                Try adjusting your search terms or filters to find more recipes.
              </p>
              <Button onClick={() => window.location.reload()} variant="outline">
                Reset Search
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
