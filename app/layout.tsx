import type React from "react"
import type { Metadata } from "next"
import { Playfair_Display, Source_Sans_3 } from "next/font/google"
import "./globals.css"
import { UserProvider } from "@/contexts/user-context"
import { AuthProvider } from "@/contexts/auth-context"
import { Navigation } from "@/components/navigation"
import { ToastProvider } from "@/components/toast-provider"
import { ErrorBoundary } from "@/components/error-boundary"
import { Chatbot } from "@/components/chatbot"

const playfair = Playfair_Display({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-playfair",
})

const sourceSans = Source_Sans_3({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-source-sans",
})

export const metadata: Metadata = {
  title: "Culinova - Smart Recipe Recommendations",
  description: "Discover personalized recipes with intelligent recommendations tailored to your taste",
  generator: "v0.app",
  keywords: "recipes, cooking, food, AI recommendations, meal planning, ingredients",
  authors: [{ name: "Culinova Team" }],
  openGraph: {
    title: "Culinova - Smart Recipe Recommendations",
    description: "Discover personalized recipes with intelligent recommendations tailored to your taste",
    type: "website",
    locale: "en_US",
  },
  twitter: {
    card: "summary_large_image",
    title: "Culinova - Smart Recipe Recommendations",
    description: "Discover personalized recipes with intelligent recommendations tailored to your taste",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${sourceSans.variable}`}>
      <body className="font-sans antialiased">
        <ErrorBoundary>
          <ToastProvider>
            <AuthProvider>
              <UserProvider>
                <Navigation />
                <main className="min-h-screen">{children}</main>
                <Chatbot isFloating={true} />
              </UserProvider>
            </AuthProvider>
          </ToastProvider>
        </ErrorBoundary>
      </body>
    </html>
  )
}
