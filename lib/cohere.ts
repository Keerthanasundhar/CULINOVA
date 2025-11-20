interface CohereMessage {
  role: "user" | "assistant"
  content: string
}

interface CohereResponse {
  text: string
  generation_id?: string
}

class CohereAPI {
  private baseUrl = "/api/cohere"

  async generateText(
    message: string,
    conversationHistory: CohereMessage[] = [],
    systemPrompt?: string,
  ): Promise<string> {
    try {
      const prompt = this.buildPrompt(message, conversationHistory, systemPrompt)

      const response = await fetch(`${this.baseUrl}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          systemPrompt,
        }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        const message = err?.error ? `Cohere proxy error: ${response.status} - ${err.error}` : `Cohere proxy error: ${response.status}`
        throw new Error(message)
      }

      const data = await response.json()
      return data.text?.trim() || "Sorry, I could not generate a response."
    } catch (error) {
      console.error("Error calling Cohere API:", error)
      return "Sorry, I encountered an error. Please try again."
    }
  }

  private buildPrompt(message: string, conversationHistory: CohereMessage[], systemPrompt?: string): string {
    const defaultSystemPrompt = `You are Culinova Chef Assistant, a helpful AI cooking companion for the Culinova recipe app. You help users with:

- Recipe recommendations based on ingredients, dietary restrictions, or cuisine preferences
- Cooking tips and techniques
- Ingredient substitutions
- Meal planning suggestions
- Nutritional information
- Kitchen equipment advice

Always be friendly, knowledgeable, and concise. Focus on practical cooking advice and recipe suggestions.`

    let prompt = systemPrompt || defaultSystemPrompt
    prompt += "\n\nConversation:\n"

    // Add conversation history
    conversationHistory.forEach((msg) => {
      if (msg.role === "user") {
        prompt += `Human: ${msg.content}\n`
      } else {
        prompt += `Assistant: ${msg.content}\n`
      }
    })

    // Add current message
    prompt += `Human: ${message}\nAssistant:`

    return prompt
  }

  async streamText(
    message: string,
    conversationHistory: CohereMessage[] = [],
    systemPrompt?: string,
    onChunk?: (chunk: string) => void,
  ): Promise<string> {
    try {
      const prompt = this.buildPrompt(message, conversationHistory, systemPrompt)

      const response = await fetch(`${this.baseUrl}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt,
          systemPrompt,
        }),
      })

      if (!response.ok) {
        const err = await response.json().catch(() => ({}))
        const message = err?.error ? `Cohere proxy error: ${response.status} - ${err.error}` : `Cohere proxy error: ${response.status}`
        throw new Error(message)
      }

      const data = await response.json()
      const fullText = data.text?.trim() || "Sorry, I could not generate a response."

      // Simulate streaming by chunking the response
      if (onChunk) {
        const words = fullText.split(" ")
        let currentText = ""

        for (let i = 0; i < words.length; i++) {
          currentText += (i > 0 ? " " : "") + words[i]
          onChunk(currentText)
          await new Promise((resolve) => setTimeout(resolve, 50)) // Small delay for streaming effect
        }
      }

      return fullText
    } catch (error) {
      console.error("Error calling Cohere API:", error)
      return "Sorry, I encountered an error. Please try again."
    }
  }
}

export const cohereAPI = new CohereAPI()
export type { CohereMessage }
