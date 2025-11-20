"use client"

import { useState, useRef, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Mic, MicOff, Volume2, VolumeX } from "lucide-react"
import { cn } from "@/lib/utils"

interface VoiceInputProps {
  onTranscript: (transcript: string) => void
  isListening?: boolean
  className?: string
  compact?: boolean
}

export function VoiceInput({
  onTranscript,
  isListening = false,
  className,
  compact = false,
}: VoiceInputProps) {
  const [isRecording, setIsRecording] = useState(false)
  const [isSpeaking, setIsSpeaking] = useState(false)
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<any>(null)
  const synthRef = useRef<SpeechSynthesis | null>(null)

  useEffect(() => {
    // Check for speech recognition support
    if (typeof window !== "undefined") {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
      const speechSynthesis = window.speechSynthesis

      if (SpeechRecognition && speechSynthesis) {
        setIsSupported(true)
        recognitionRef.current = new SpeechRecognition()
        synthRef.current = speechSynthesis

        // Configure speech recognition
        recognitionRef.current.continuous = false
        recognitionRef.current.interimResults = false
        recognitionRef.current.lang = "en-US"

        recognitionRef.current.onresult = (event: any) => {
          const transcript = event.results[0][0].transcript
          onTranscript(transcript)
          setIsRecording(false)
        }

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error:", event.error)
          setIsRecording(false)
        }

        recognitionRef.current.onend = () => {
          setIsRecording(false)
        }
      }
    }
  }, [onTranscript])

  const startRecording = () => {
    if (recognitionRef.current && !isRecording) {
      try {
        recognitionRef.current.start()
        setIsRecording(true)
      } catch (error) {
        console.error("Error starting speech recognition:", error)
      }
    }
  }

  const stopRecording = () => {
    if (recognitionRef.current && isRecording) {
      recognitionRef.current.stop()
      setIsRecording(false)
    }
  }

  const speakText = (text: string) => {
    if (synthRef.current && text) {
      // Cancel any ongoing speech
      synthRef.current.cancel()

      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 0.8

      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      utterance.onerror = () => setIsSpeaking(false)

      synthRef.current.speak(utterance)
    }
  }

  const stopSpeaking = () => {
    if (synthRef.current) {
      synthRef.current.cancel()
      setIsSpeaking(false)
    }
  }

  // No parent speak hook; component manages speech locally

  if (!isSupported) {
    return null
  }

  if (compact) {
    return (
      <Button
        type="button"
        variant={isRecording ? "default" : "ghost"}
        size="sm"
        onClick={isRecording ? stopRecording : startRecording}
        className={cn(
          "h-8 w-8 p-0 hover:bg-muted",
          isRecording && "bg-red-500 hover:bg-red-600 text-white animate-pulse",
          className,
        )}
        title={isRecording ? "Stop recording" : "Start voice search"}
      >
        {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
      </Button>
    )
  }

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Button
        type="button"
        variant={isRecording ? "default" : "outline"}
        size="sm"
        onClick={isRecording ? stopRecording : startRecording}
        className={cn("flex items-center gap-2", isRecording && "bg-red-500 hover:bg-red-600 text-white animate-pulse")}
      >
        {isRecording ? (
          <>
            <MicOff className="w-4 h-4" />
            Stop
          </>
        ) : (
          <>
            <Mic className="w-4 h-4" />
            Voice
          </>
        )}
      </Button>

      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={isSpeaking ? stopSpeaking : undefined}
        disabled={!isSpeaking}
        className={cn("flex items-center gap-2", isSpeaking && "bg-blue-500 hover:bg-blue-600 text-white")}
      >
        {isSpeaking ? (
          <>
            <VolumeX className="w-4 h-4" />
            Stop
          </>
        ) : (
          <>
            <Volume2 className="w-4 h-4" />
            Speak
          </>
        )}
      </Button>
    </div>
  )
}
