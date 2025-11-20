"use client"

import { useState } from "react"
import { User, Settings, Save } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Slider } from "@/components/ui/slider"
import { Badge } from "@/components/ui/badge"
import { useUser } from "@/contexts/user-context"

const cuisines = [
  "Italian",
  "Chinese",
  "Mexican",
  "Indian",
  "Japanese",
  "French",
  "Thai",
  "Mediterranean",
  "American",
  "Korean",
]

const dietaryRestrictions = [
  "Vegetarian",
  "Vegan",
  "Gluten Free",
  "Dairy Free",
  "Nut Free",
  "Keto",
  "Paleo",
  "Low Carb",
  "Low Fat",
  "Halal",
]

export default function ProfilePage() {
  const { preferences, updatePreferences, favorites, shoppingList } = useUser()
  const [tempPreferences, setTempPreferences] = useState(preferences)
  const [hasChanges, setHasChanges] = useState(false)

  const handlePreferenceChange = (key: keyof typeof preferences, value: any) => {
    setTempPreferences((prev) => ({ ...prev, [key]: value }))
    setHasChanges(true)
  }

  const toggleDietaryRestriction = (restriction: string) => {
    const current = tempPreferences.dietaryRestrictions
    const updated = current.includes(restriction) ? current.filter((r) => r !== restriction) : [...current, restriction]
    handlePreferenceChange("dietaryRestrictions", updated)
  }

  const toggleFavoriteCuisine = (cuisine: string) => {
    const current = tempPreferences.favoritesCuisines
    const updated = current.includes(cuisine) ? current.filter((c) => c !== cuisine) : [...current, cuisine]
    handlePreferenceChange("favoritesCuisines", updated)
  }

  const handleSave = () => {
    updatePreferences(tempPreferences)
    setHasChanges(false)
  }

  const handleReset = () => {
    setTempPreferences(preferences)
    setHasChanges(false)
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2 flex items-center gap-2">
              <User className="w-8 h-8 text-primary" />
              My Profile
            </h1>
            <p className="text-muted-foreground">Customize your recipe recommendations</p>
          </div>

          {hasChanges && (
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleReset}>
                Reset
              </Button>
              <Button onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Save Changes
              </Button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Stats */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5" />
                  Your Stats
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center p-4 rounded-lg bg-primary/10">
                  <p className="text-2xl font-bold text-primary">{favorites.length}</p>
                  <p className="text-sm text-muted-foreground">Favorite Recipes</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-accent/10">
                  <p className="text-2xl font-bold text-accent">{shoppingList.length}</p>
                  <p className="text-sm text-muted-foreground">Shopping List Items</p>
                </div>
                <div className="text-center p-4 rounded-lg bg-secondary/10">
                  <p className="text-2xl font-bold text-secondary">{tempPreferences.favoritesCuisines.length}</p>
                  <p className="text-sm text-muted-foreground">Favorite Cuisines</p>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Preferences */}
          <div className="lg:col-span-2 space-y-6">
            {/* Cooking Preferences */}
            <Card>
              <CardHeader>
                <CardTitle>Cooking Preferences</CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <Label>Cooking Skill Level</Label>
                  <Select
                    value={tempPreferences.cookingSkillLevel}
                    onValueChange={(value: any) => handlePreferenceChange("cookingSkillLevel", value)}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="beginner">Beginner</SelectItem>
                      <SelectItem value="intermediate">Intermediate</SelectItem>
                      <SelectItem value="advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Max Cooking Time: {tempPreferences.maxCookingTime} minutes</Label>
                  <Slider
                    value={[tempPreferences.maxCookingTime]}
                    onValueChange={([value]) => handlePreferenceChange("maxCookingTime", value)}
                    max={180}
                    min={15}
                    step={15}
                    className="w-full"
                  />
                </div>

                <div className="space-y-2">
                  <Label>Preferred Serving Size: {tempPreferences.servingSize} people</Label>
                  <Slider
                    value={[tempPreferences.servingSize]}
                    onValueChange={([value]) => handlePreferenceChange("servingSize", value)}
                    max={12}
                    min={1}
                    step={1}
                    className="w-full"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Dietary Restrictions */}
            <Card>
              <CardHeader>
                <CardTitle>Dietary Restrictions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {dietaryRestrictions.map((restriction) => (
                    <Badge
                      key={restriction}
                      variant={tempPreferences.dietaryRestrictions.includes(restriction) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/80"
                      onClick={() => toggleDietaryRestriction(restriction)}
                    >
                      {restriction}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Favorite Cuisines */}
            <Card>
              <CardHeader>
                <CardTitle>Favorite Cuisines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {cuisines.map((cuisine) => (
                    <Badge
                      key={cuisine}
                      variant={tempPreferences.favoritesCuisines.includes(cuisine) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/80"
                      onClick={() => toggleFavoriteCuisine(cuisine)}
                    >
                      {cuisine}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
