"use client"

import { useState } from "react"
import { ShoppingCart, Check, X, Trash2, ChefHat, Plus, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Checkbox } from "@/components/ui/checkbox"
import { Badge } from "@/components/ui/badge"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog"
import { CateringOrderForm } from "@/components/catering-order-form"
import { useUser } from "@/contexts/user-context"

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

export default function ShoppingListPage() {
  const { shoppingList, removeFromShoppingList, clearShoppingList, toggleShoppingListItem } = useUser()
  const [showCompleted, setShowCompleted] = useState(true)
  const [cateringOrders, setCateringOrders] = useState<CateringOrder[]>([])
  const [showCateringForm, setShowCateringForm] = useState(false)

  useState(() => {
    const savedOrders = localStorage.getItem("catering-orders")
    if (savedOrders) {
      setCateringOrders(JSON.parse(savedOrders))
    }
  })

  const completedItems = shoppingList.filter((item) => item.completed)
  const pendingItems = shoppingList.filter((item) => !item.completed)

  const handleClearCompleted = () => {
    if (confirm("Remove all completed items from your shopping list?")) {
      completedItems.forEach((item) => removeFromShoppingList(item.id))
    }
  }

  const handleClearAll = () => {
    if (confirm("Are you sure you want to clear your entire shopping list?")) {
      clearShoppingList()
    }
  }

  const handleCateringOrder = (order: CateringOrder) => {
    const updatedOrders = [...cateringOrders, order]
    setCateringOrders(updatedOrders)
    localStorage.setItem("catering-orders", JSON.stringify(updatedOrders))
    setShowCateringForm(false)

    // Show success message
    alert(`Catering request submitted successfully! We'll contact you at ${order.contactEmail} within 24 hours.`)
  }

  const updateOrderStatus = (orderId: string, status: CateringOrder["status"]) => {
    const updatedOrders = cateringOrders.map((order) => (order.id === orderId ? { ...order, status } : order))
    setCateringOrders(updatedOrders)
    localStorage.setItem("catering-orders", JSON.stringify(updatedOrders))
  }

  const groupedItems = shoppingList.reduce(
    (acc, item) => {
      if (!acc[item.recipeTitle]) {
        acc[item.recipeTitle] = []
      }
      acc[item.recipeTitle].push(item)
      return acc
    },
    {} as Record<string, typeof shoppingList>,
  )

  const getStatusColor = (status: CateringOrder["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
      case "confirmed":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
      case "completed":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200"
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-serif font-bold mb-2 flex items-center gap-2">
              <ShoppingCart className="w-8 h-8 text-primary" />
              Shopping & Catering
            </h1>
            <p className="text-muted-foreground">Manage your shopping list and catering orders</p>
          </div>

          <div className="flex items-center gap-2">
            <Dialog open={showCateringForm} onOpenChange={setShowCateringForm}>
              <DialogTrigger asChild>
                <Button className="flex items-center gap-2">
                  <ChefHat className="w-4 h-4" />
                  Order Catering
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
                <CateringOrderForm
                  onOrderSubmit={handleCateringOrder}
                  onClose={() => setShowCateringForm(false)}
                  selectedRecipes={Object.keys(groupedItems)}
                />
              </DialogContent>
            </Dialog>
          </div>
        </div>

        <Tabs defaultValue="shopping" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="shopping" className="flex items-center gap-2">
              <ShoppingCart className="w-4 h-4" />
              Shopping List
              {shoppingList.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {pendingItems.length}
                </Badge>
              )}
            </TabsTrigger>
            <TabsTrigger value="catering" className="flex items-center gap-2">
              <ChefHat className="w-4 h-4" />
              Catering Orders
              {cateringOrders.length > 0 && (
                <Badge variant="secondary" className="ml-1">
                  {cateringOrders.length}
                </Badge>
              )}
            </TabsTrigger>
          </TabsList>

          <TabsContent value="shopping" className="mt-6">
            {/* Shopping List Controls */}
            {shoppingList.length > 0 && (
              <div className="flex items-center gap-2 mb-6">
                <Button variant="outline" onClick={() => setShowCompleted(!showCompleted)} size="sm">
                  {showCompleted ? "Hide" : "Show"} Completed
                </Button>
                {completedItems.length > 0 && (
                  <Button variant="outline" onClick={handleClearCompleted} size="sm">
                    <Check className="w-4 h-4 mr-1" />
                    Clear Completed
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={handleClearAll}
                  size="sm"
                  className="text-destructive bg-transparent"
                >
                  <Trash2 className="w-4 h-4 mr-1" />
                  Clear All
                </Button>
              </div>
            )}

            {/* Shopping List Content */}
            {shoppingList.length === 0 ? (
              <div className="text-center py-16">
                <ShoppingCart className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-xl font-serif font-semibold mb-2">Your shopping list is empty</h2>
                <p className="text-muted-foreground mb-6">Add ingredients from recipes to build your shopping list!</p>
                <Button onClick={() => (window.location.href = "/")}>Browse Recipes</Button>
              </div>
            ) : (
              <div className="space-y-6">
                {Object.entries(groupedItems).map(([recipeTitle, items]) => (
                  <Card key={recipeTitle}>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-lg flex items-center justify-between">
                        <span>{recipeTitle}</span>
                        <Badge variant="secondary">{items.length} items</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        {items
                          .filter((item) => showCompleted || !item.completed)
                          .map((item) => (
                            <div
                              key={item.id}
                              className={`flex items-center gap-3 p-3 rounded-lg border ${item.completed ? "bg-muted/50 opacity-60" : "bg-background"}`}
                            >
                              <Checkbox
                                checked={item.completed}
                                onCheckedChange={() => toggleShoppingListItem(item.id)}
                                className="flex-shrink-0"
                              />
                              <div className="flex-1">
                                <p
                                  className={`font-medium ${item.completed ? "line-through text-muted-foreground" : ""}`}
                                >
                                  {item.amount} {item.unit} {item.name}
                                </p>
                              </div>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => removeFromShoppingList(item.id)}
                                className="text-destructive hover:text-destructive flex-shrink-0"
                              >
                                <X className="w-4 h-4" />
                              </Button>
                            </div>
                          ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="catering" className="mt-6">
            {cateringOrders.length === 0 ? (
              <div className="text-center py-16">
                <ChefHat className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                <h2 className="text-xl font-serif font-semibold mb-2">No catering orders yet</h2>
                <p className="text-muted-foreground mb-6">
                  Let us cater your next event with delicious recipes from Culinova!
                </p>
                <Button onClick={() => setShowCateringForm(true)} className="flex items-center gap-2">
                  <Plus className="w-4 h-4" />
                  Create Catering Order
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {cateringOrders.map((order) => (
                  <Card key={order.id}>
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <CardTitle className="flex items-center gap-2">
                          <Calendar className="w-5 h-5" />
                          {order.eventName}
                        </CardTitle>
                        <Badge className={getStatusColor(order.status)}>
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div>
                          <p className="text-sm text-muted-foreground">Event Date</p>
                          <p className="font-medium">
                            {new Date(order.eventDate).toLocaleDateString()}
                            {order.eventTime && ` at ${order.eventTime}`}
                          </p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Guests</p>
                          <p className="font-medium">{order.guestCount} people</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Event Type</p>
                          <p className="font-medium">{order.eventType || "Not specified"}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground">Budget</p>
                          <p className="font-medium">{order.budget || "Not specified"}</p>
                        </div>
                      </div>

                      {order.dietaryRestrictions.length > 0 && (
                        <div className="mb-4">
                          <p className="text-sm text-muted-foreground mb-2">Dietary Requirements</p>
                          <div className="flex flex-wrap gap-2">
                            {order.dietaryRestrictions.map((dietary) => (
                              <Badge key={dietary} variant="outline">
                                {dietary}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}

                      {order.specialRequests && (
                        <div className="mb-4">
                          <p className="text-sm text-muted-foreground">Special Requests</p>
                          <p className="text-sm">{order.specialRequests}</p>
                        </div>
                      )}

                      <div className="flex items-center gap-2">
                        <p className="text-sm text-muted-foreground">Contact:</p>
                        <p className="text-sm">
                          {order.contactName} - {order.contactEmail}
                        </p>
                      </div>

                      {order.status === "pending" && (
                        <div className="flex gap-2 mt-4">
                          <Button size="sm" onClick={() => updateOrderStatus(order.id, "confirmed")}>
                            Mark as Confirmed
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => updateOrderStatus(order.id, "completed")}>
                            Mark as Completed
                          </Button>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
