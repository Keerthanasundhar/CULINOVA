"use client"

import type React from "react"

import { createContext, useContext, useState, useEffect } from "react"
import type { Recipe } from "@/lib/spoonacular"

interface UserPreferences {
  dietaryRestrictions: string[]
  favoritesCuisines: string[]
  cookingSkillLevel: "beginner" | "intermediate" | "advanced"
  maxCookingTime: number
  servingSize: number
}

interface UserContextType {
  favorites: Recipe[]
  preferences: UserPreferences
  shoppingList: ShoppingListItem[]
  addToFavorites: (recipe: Recipe) => void
  removeFromFavorites: (recipeId: number) => void
  isFavorite: (recipeId: number) => boolean
  updatePreferences: (preferences: Partial<UserPreferences>) => void
  addToShoppingList: (items: ShoppingListItem[]) => void
  removeFromShoppingList: (itemId: string) => void
  clearShoppingList: () => void
  toggleShoppingListItem: (itemId: string) => void
}

interface ShoppingListItem {
  id: string
  name: string
  amount: number
  unit: string
  recipeId: number
  recipeTitle: string
  completed: boolean
}

const UserContext = createContext<UserContextType | undefined>(undefined)

const defaultPreferences: UserPreferences = {
  dietaryRestrictions: [],
  favoritesCuisines: [],
  cookingSkillLevel: "beginner",
  maxCookingTime: 60,
  servingSize: 4,
}

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [favorites, setFavorites] = useState<Recipe[]>([])
  const [preferences, setPreferences] = useState<UserPreferences>(defaultPreferences)
  const [shoppingList, setShoppingList] = useState<ShoppingListItem[]>([])

  // Load data from localStorage on mount
  useEffect(() => {
    const savedFavorites = localStorage.getItem("culinova-favorites")
    const savedPreferences = localStorage.getItem("culinova-preferences")
    const savedShoppingList = localStorage.getItem("culinova-shopping-list")

    if (savedFavorites) {
      try {
        setFavorites(JSON.parse(savedFavorites))
      } catch (error) {
        console.error("Error loading favorites:", error)
      }
    }

    if (savedPreferences) {
      try {
        setPreferences(JSON.parse(savedPreferences))
      } catch (error) {
        console.error("Error loading preferences:", error)
      }
    }

    if (savedShoppingList) {
      try {
        setShoppingList(JSON.parse(savedShoppingList))
      } catch (error) {
        console.error("Error loading shopping list:", error)
      }
    }
  }, [])

  // Save favorites to localStorage
  useEffect(() => {
    localStorage.setItem("culinova-favorites", JSON.stringify(favorites))
  }, [favorites])

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem("culinova-preferences", JSON.stringify(preferences))
  }, [preferences])

  // Save shopping list to localStorage
  useEffect(() => {
    localStorage.setItem("culinova-shopping-list", JSON.stringify(shoppingList))
  }, [shoppingList])

  const addToFavorites = (recipe: Recipe) => {
    setFavorites((prev) => {
      if (prev.some((fav) => fav.id === recipe.id)) {
        return prev
      }
      return [...prev, recipe]
    })
  }

  const removeFromFavorites = (recipeId: number) => {
    setFavorites((prev) => prev.filter((recipe) => recipe.id !== recipeId))
  }

  const isFavorite = (recipeId: number) => {
    return favorites.some((recipe) => recipe.id === recipeId)
  }

  const updatePreferences = (newPreferences: Partial<UserPreferences>) => {
    setPreferences((prev) => ({ ...prev, ...newPreferences }))
  }

  const addToShoppingList = (items: ShoppingListItem[]) => {
    setShoppingList((prev) => {
      const existingIds = new Set(prev.map((item) => item.id))
      const newItems = items.filter((item) => !existingIds.has(item.id))
      return [...prev, ...newItems]
    })
  }

  const removeFromShoppingList = (itemId: string) => {
    setShoppingList((prev) => prev.filter((item) => item.id !== itemId))
  }

  const clearShoppingList = () => {
    setShoppingList([])
  }

  const toggleShoppingListItem = (itemId: string) => {
    setShoppingList((prev) => prev.map((item) => (item.id === itemId ? { ...item, completed: !item.completed } : item)))
  }

  return (
    <UserContext.Provider
      value={{
        favorites,
        preferences,
        shoppingList,
        addToFavorites,
        removeFromFavorites,
        isFavorite,
        updatePreferences,
        addToShoppingList,
        removeFromShoppingList,
        clearShoppingList,
        toggleShoppingListItem,
      }}
    >
      {children}
    </UserContext.Provider>
  )
}

export function useUser() {
  const context = useContext(UserContext)
  if (context === undefined) {
    throw new Error("useUser must be used within a UserProvider")
  }
  return context
}
