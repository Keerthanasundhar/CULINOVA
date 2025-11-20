"use client"

import type React from "react"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { VoiceInput } from "./voice-input"
import { cohereAPI, type CohereMessage } from "@/lib/cohere"
import { MessageCircle, Send, Bot, User, X, Minimize2, Maximize2, Volume2, VolumeX } from "lucide-react"
import { cn } from "@/lib/utils"

interface ChatbotProps {
  className?: string
  isFloating?: boolean
}

export function Chatbot({ className, isFloating = false }: ChatbotProps) {
  const [messages, setMessages] = useState<CohereMessage[]>([
    {
      role: "assistant",
      content:
        "Hi! I'm your Culinova Chef Assistant. I can help you with recipe recommendations, cooking tips, ingredient substitutions, and more. What would you like to cook today?",
    },
  ])
  const [inputMessage, setInputMessage] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(!isFloating)
  const [isMinimized, setIsMinimized] = useState(false)
  const [speakingIndex, setSpeakingIndex] = useState<number | null>(null)
  const [speechSynthesis, setSpeechSynthesis] = useState<SpeechSynthesis | null>(null)

  const scrollAreaRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (typeof window !== "undefined" && "speechSynthesis" in window) {
      setSpeechSynthesis(window.speechSynthesis)
    }
  }, [])

  useEffect(() => {
    // Auto-scroll to bottom when new messages are added
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]")
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight
      }
    }
  }, [messages])

  const speakText = (text: string, messageIndex: number) => {
    if (!speechSynthesis) return

    // Stop any current speech
    speechSynthesis.cancel()

    if (speakingIndex === messageIndex) {
      // If already speaking this message, stop it
      setSpeakingIndex(null)
      return
    }

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.rate = 0.9
    utterance.pitch = 1
    utterance.volume = 0.8

    utterance.onstart = () => {
      setSpeakingIndex(messageIndex)
    }

    utterance.onend = () => {
      setSpeakingIndex(null)
    }

    utterance.onerror = () => {
      setSpeakingIndex(null)
    }

    speechSynthesis.speak(utterance)
  }

  const handleSendMessage = async (message: string) => {
    if (!message.trim() || isLoading) return

    const userMessage: CohereMessage = { role: "user", content: message.trim() }
    setMessages((prev) => [...prev, userMessage])
    setInputMessage("")
    setIsLoading(true)

    try {
      const response = await cohereAPI.generateText(
        message.trim(),
        messages,
        `You are Culinova Chef Assistant, a helpful AI cooking companion for the Culinova recipe app. You help users with:

- Recipe recommendations based on ingredients, dietary restrictions, or cuisine preferences
- Cooking tips and techniques
- Ingredient substitutions
- Meal planning suggestions
- Nutritional information
- Kitchen equipment advice

Always be friendly, knowledgeable, and concise. Focus on practical cooking advice and recipe suggestions. Keep responses under 150 words when possible.`,
      )

      const assistantMessage: CohereMessage = { role: "assistant", content: response }
      setMessages((prev) => [...prev, assistantMessage])
    } catch (error) {
      console.error("Error sending message:", error)
      const friendly =
        "I'm having trouble reaching the assistant right now. Please check your internet connection or try again in a moment."
      const errorMessage: CohereMessage = { role: "assistant", content: friendly }
      setMessages((prev) => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleVoiceTranscript = (transcript: string) => {
    setInputMessage(transcript)
    // Auto-send voice messages
    setTimeout(() => {
      handleSendMessage(transcript)
    }, 500)
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage(inputMessage)
    }
  }

  if (isFloating && !isOpen) {
    return (
      <Button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 h-14 w-14 rounded-full shadow-lg z-50"
        size="lg"
      >
        <MessageCircle className="w-6 h-6" />
      </Button>
    )
  }

  return (
    <Card
      className={cn(
        "flex flex-col",
        isFloating && "fixed bottom-6 right-6 w-[420px] h-[600px] shadow-xl z-50",
        isMinimized && "h-16",
        className,
      )}
    >
      <CardHeader className="pb-3 flex-shrink-0 border-b">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Bot className="w-5 h-5 text-primary" />
            Culinova Chef Assistant
          </CardTitle>
          {isFloating && (
            <div className="flex items-center gap-1">
              <Button variant="ghost" size="sm" onClick={() => setIsMinimized(!isMinimized)} className="h-8 w-8 p-0">
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setIsOpen(false)} className="h-8 w-8 p-0">
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>

      {!isMinimized && (
        <>
          <CardContent className="flex-1 flex flex-col min-h-0 p-0 overflow-hidden">
            <ScrollArea ref={scrollAreaRef} className="flex-1 h-full">
              <div className="space-y-4 p-4">
                {messages.map((message, index) => (
                  <div
                    key={index}
                    className={cn("flex gap-3 items-start", message.role === "user" ? "justify-end" : "justify-start")}
                  >
                    {message.role === "assistant" && (
                      <Avatar className="w-8 h-8 flex-shrink-0 mt-1">
                        <AvatarFallback className="bg-primary text-primary-foreground">
                          <Bot className="w-4 h-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}

                    <div className="flex flex-col gap-2 max-w-[280px]">
                      <div
                        className={cn(
                          "rounded-lg px-4 py-3 text-sm leading-relaxed break-words",
                          message.role === "user"
                            ? "bg-primary text-primary-foreground ml-auto"
                            : "bg-muted text-muted-foreground",
                        )}
                      >
                        <p className="whitespace-pre-wrap break-words overflow-wrap-anywhere">{message.content}</p>
                      </div>

                      {message.role === "assistant" && (
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => speakText(message.content, index)}
                          className={cn(
                            "self-start h-8 px-2 text-xs",
                            speakingIndex === index && "bg-primary/10 text-primary",
                          )}
                        >
                          {speakingIndex === index ? (
                            <>
                              <VolumeX className="w-3 h-3 mr-1" />
                              Stop
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3 mr-1" />
                              Speak
                            </>
                          )}
                        </Button>
                      )}
                    </div>

                    {message.role === "user" && (
                      <Avatar className="w-8 h-8 flex-shrink-0 mt-1">
                        <AvatarFallback className="bg-secondary">
                          <User className="w-4 h-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))}

                {isLoading && (
                  <div className="flex gap-3 justify-start items-start">
                    <Avatar className="w-8 h-8 flex-shrink-0 mt-1">
                      <AvatarFallback className="bg-primary text-primary-foreground">
                        <Bot className="w-4 h-4" />
                      </AvatarFallback>
                    </Avatar>
                    <div className="bg-muted rounded-lg px-4 py-3 text-sm">
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-current rounded-full animate-bounce" />
                        <div
                          className="w-2 h-2 bg-current rounded-full animate-bounce"
                          style={{ animationDelay: "0.1s" }}
                        />
                        <div
                          className="w-2 h-2 bg-current rounded-full animate-bounce"
                          style={{ animationDelay: "0.2s" }}
                        />
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </ScrollArea>
          </CardContent>

          <div className="p-4 border-t bg-background/50 backdrop-blur-sm flex-shrink-0">
            <div className="flex items-end gap-2">
              <div className="flex-1 relative">
                <Input
                  ref={inputRef}
                  value={inputMessage}
                  onChange={(e) => setInputMessage(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Ask me about recipes, cooking tips, or ingredients..."
                  disabled={isLoading}
                  className="pr-20 min-h-[44px] resize-none"
                />
                <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1">
                  <VoiceInput onTranscript={handleVoiceTranscript} className="flex-shrink-0" />
                  <Button
                    onClick={() => handleSendMessage(inputMessage)}
                    disabled={!inputMessage.trim() || isLoading}
                    size="sm"
                    className="flex-shrink-0 h-8 w-8 p-0"
                  >
                    <Send className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </Card>
  )
}
