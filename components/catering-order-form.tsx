"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Calendar, ChefHat, Phone } from "lucide-react"

interface CateringOrder {
  id: string
  eventName: string
  eventDate: string
  eventTime: string
  guestCount: number
  eventType: string
  dietaryRestrictions: string[]
  specialRequests: string
  contactName: string
  contactPhone: string
  contactEmail: string
  venue: string
  budget: string
  selectedRecipes: string[]
  status: "pending" | "confirmed" | "completed"
  createdAt: string
}

interface CateringOrderFormProps {
  onOrderSubmit: (order: CateringOrder) => void
  onClose: () => void
  selectedRecipes?: string[]
}

export function CateringOrderForm({ onOrderSubmit, onClose, selectedRecipes = [] }: CateringOrderFormProps) {
  const [formData, setFormData] = useState({
    eventName: "",
    eventDate: "",
    eventTime: "",
    guestCount: 10,
    eventType: "",
    dietaryRestrictions: [] as string[],
    specialRequests: "",
    contactName: "",
    contactPhone: "",
    contactEmail: "",
    venue: "",
    budget: "",
  })

  const eventTypes = [
    "Wedding",
    "Corporate Event",
    "Birthday Party",
    "Anniversary",
    "Baby Shower",
    "Graduation",
    "Holiday Party",
    "Business Meeting",
    "Other",
  ]

  const dietaryOptions = [
    "Vegetarian",
    "Vegan",
    "Gluten-Free",
    "Dairy-Free",
    "Nut-Free",
    "Keto",
    "Paleo",
    "Halal",
    "Kosher",
  ]

  const budgetRanges = [
    "Under $500",
    "$500 - $1,000",
    "$1,000 - $2,500",
    "$2,500 - $5,000",
    "$5,000 - $10,000",
    "Over $10,000",
  ]

  const handleDietaryChange = (dietary: string, checked: boolean) => {
    setFormData((prev) => ({
      ...prev,
      dietaryRestrictions: checked
        ? [...prev.dietaryRestrictions, dietary]
        : prev.dietaryRestrictions.filter((d) => d !== dietary),
    }))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const order: CateringOrder = {
      id: Date.now().toString(),
      ...formData,
      selectedRecipes,
      status: "pending",
      createdAt: new Date().toISOString(),
    }

    onOrderSubmit(order)
  }

  const isFormValid = formData.eventName && formData.eventDate && formData.contactName && formData.contactEmail

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ChefHat className="w-5 h-5" />
          Catering Service Order
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Let us cater your special event with delicious recipes from Culinova
        </p>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Event Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Calendar className="w-4 h-4" />
              Event Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="eventName">Event Name *</Label>
                <Input
                  id="eventName"
                  value={formData.eventName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, eventName: e.target.value }))}
                  placeholder="Sarah's Wedding Reception"
                  required
                />
              </div>

              <div>
                <Label htmlFor="eventType">Event Type</Label>
                <Select
                  value={formData.eventType}
                  onValueChange={(value) => setFormData((prev) => ({ ...prev, eventType: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select event type" />
                  </SelectTrigger>
                  <SelectContent>
                    {eventTypes.map((type) => (
                      <SelectItem key={type} value={type}>
                        {type}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="eventDate">Event Date *</Label>
                <Input
                  id="eventDate"
                  type="date"
                  value={formData.eventDate}
                  onChange={(e) => setFormData((prev) => ({ ...prev, eventDate: e.target.value }))}
                  required
                />
              </div>

              <div>
                <Label htmlFor="eventTime">Event Time</Label>
                <Input
                  id="eventTime"
                  type="time"
                  value={formData.eventTime}
                  onChange={(e) => setFormData((prev) => ({ ...prev, eventTime: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="guestCount">Number of Guests</Label>
                <Input
                  id="guestCount"
                  type="number"
                  min="1"
                  value={formData.guestCount}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, guestCount: Number.parseInt(e.target.value) || 10 }))
                  }
                />
              </div>
            </div>

            <div>
              <Label htmlFor="venue">Venue/Location</Label>
              <Input
                id="venue"
                value={formData.venue}
                onChange={(e) => setFormData((prev) => ({ ...prev, venue: e.target.value }))}
                placeholder="123 Main St, City, State"
              />
            </div>
          </div>

          {/* Dietary Requirements */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Dietary Requirements</h3>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {dietaryOptions.map((dietary) => (
                <div key={dietary} className="flex items-center space-x-2">
                  <Checkbox
                    id={dietary}
                    checked={formData.dietaryRestrictions.includes(dietary)}
                    onCheckedChange={(checked) => handleDietaryChange(dietary, checked as boolean)}
                  />
                  <Label htmlFor={dietary} className="text-sm">
                    {dietary}
                  </Label>
                </div>
              ))}
            </div>
            {formData.dietaryRestrictions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {formData.dietaryRestrictions.map((dietary) => (
                  <Badge key={dietary} variant="secondary">
                    {dietary}
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Budget */}
          <div>
            <Label htmlFor="budget">Budget Range</Label>
            <Select
              value={formData.budget}
              onValueChange={(value) => setFormData((prev) => ({ ...prev, budget: value }))}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select budget range" />
              </SelectTrigger>
              <SelectContent>
                {budgetRanges.map((range) => (
                  <SelectItem key={range} value={range}>
                    {range}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Contact Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <Phone className="w-4 h-4" />
              Contact Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="contactName">Full Name *</Label>
                <Input
                  id="contactName"
                  value={formData.contactName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, contactName: e.target.value }))}
                  placeholder="John Doe"
                  required
                />
              </div>

              <div>
                <Label htmlFor="contactPhone">Phone Number</Label>
                <Input
                  id="contactPhone"
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData((prev) => ({ ...prev, contactPhone: e.target.value }))}
                  placeholder="(555) 123-4567"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="contactEmail">Email Address *</Label>
              <Input
                id="contactEmail"
                type="email"
                value={formData.contactEmail}
                onChange={(e) => setFormData((prev) => ({ ...prev, contactEmail: e.target.value }))}
                placeholder="john@example.com"
                required
              />
            </div>
          </div>

          {/* Special Requests */}
          <div>
            <Label htmlFor="specialRequests">Special Requests or Notes</Label>
            <Textarea
              id="specialRequests"
              value={formData.specialRequests}
              onChange={(e) => setFormData((prev) => ({ ...prev, specialRequests: e.target.value }))}
              placeholder="Any special dietary needs, presentation requests, or other details..."
              rows={3}
            />
          </div>

          {/* Selected Recipes */}
          {selectedRecipes.length > 0 && (
            <div>
              <Label>Selected Recipes for Catering</Label>
              <div className="flex flex-wrap gap-2 mt-2">
                {selectedRecipes.map((recipe) => (
                  <Badge key={recipe} variant="outline">
                    {recipe}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Form Actions */}
          <div className="flex items-center gap-3 pt-4">
            <Button type="submit" disabled={!isFormValid} className="flex-1">
              Submit Catering Request
            </Button>
            <Button type="button" variant="outline" onClick={onClose}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  )
}
