"use client"

import { useState } from "react"
import { useRouter, usePathname } from "next/navigation"
import { Heart, ShoppingCart, User, Menu, X, Search } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { ThemeToggle } from "@/components/theme-toggle"
import { useUser } from "@/contexts/user-context"

export function Navigation() {
  const router = useRouter()
  const pathname = usePathname()
  const { favorites, shoppingList } = useUser()
  const [isOpen, setIsOpen] = useState(false)

  const navItems = [
    { href: "/", label: "Home", icon: Search },
    { href: "/favorites", label: "Favorites", icon: Heart, badge: favorites.length },
    { href: "/shopping-list", label: "Shopping List", icon: ShoppingCart, badge: shoppingList.length },
    { href: "/profile", label: "Profile", icon: User },
  ]

  const NavContent = () => (
    <div className="flex flex-col lg:flex-row items-start lg:items-center gap-2 lg:gap-4">
      {navItems.map((item) => {
        const Icon = item.icon
        const isActive = pathname === item.href
        return (
          <Button
            key={item.href}
            variant={isActive ? "default" : "ghost"}
            onClick={() => {
              router.push(item.href)
              setIsOpen(false)
            }}
            className="w-full lg:w-auto justify-start lg:justify-center relative text-sm"
            size="sm"
          >
            <Icon className="w-4 h-4 mr-2" />
            {item.label}
            {item.badge && item.badge > 0 && (
              <Badge variant="secondary" className="ml-2 px-1.5 py-0.5 text-xs">
                {item.badge}
              </Badge>
            )}
          </Button>
        )
      })}
    </div>
  )

  return (
    <nav className="sticky top-0 z-50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
      <div className="max-w-6xl mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          {/* Logo */}
          <Button
            variant="ghost"
            onClick={() => router.push("/")}
            className="font-serif text-xl font-bold p-0 hover:bg-transparent"
          >
            Culinova
          </Button>

          {/* Desktop Navigation */}
          <div className="hidden lg:flex items-center gap-4">
            <NavContent />
            <ThemeToggle />
          </div>

          {/* Mobile Navigation */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle />
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="w-5 h-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="font-serif text-lg font-semibold">Menu</h2>
                  <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)}>
                    <X className="w-4 h-4" />
                  </Button>
                </div>
                <NavContent />
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </nav>
  )
}
