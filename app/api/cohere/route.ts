import { NextResponse } from "next/server"

export async function POST(request: Request) {
  try {
    const body = await request.json()
    const { prompt, systemPrompt } = body || {}

    if (!prompt || typeof prompt !== "string") {
      return NextResponse.json({ error: "Missing prompt" }, { status: 400 })
    }

    const apiKey = process.env.COHERE_API_KEY || process.env.NEXT_PUBLIC_COHERE_API_KEY || ""
    if (!apiKey) {
      return NextResponse.json({ error: "Cohere API key not configured" }, { status: 500 })
    }

    const model = process.env.COHERE_MODEL || "command"
    const domain = "https://api.cohere.com/v1"

    const resp = await fetch(`${domain}/generate`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        prompt: systemPrompt ? `${systemPrompt}\n\n${prompt}` : prompt,
        max_tokens: 500,
        temperature: 0.7,
        k: 0,
        stop_sequences: [],
        return_likelihoods: "NONE",
      }),
    })

    if (!resp.ok) {
      let details: any = null
      try {
        details = await resp.json()
      } catch {
        details = await resp.text()
      }
      const status = resp.status
      if (status === 401) {
        return NextResponse.json({ error: "Unauthorized: invalid Cohere API key", details }, { status: 401 })
      }
      if (status === 429) {
        return NextResponse.json({ error: "Rate limited by Cohere (429)", details }, { status: 429 })
      }
      if (status >= 400 && status < 500) {
        return NextResponse.json({ error: `Cohere client error: ${status}`, details }, { status })
      }
      return NextResponse.json({ error: `Cohere upstream error: ${status}`, details }, { status: 502 })
    }

    const data = await resp.json()
    const text = (data.text || data.generations?.[0]?.text || "").trim()

    return NextResponse.json({ text })
  } catch (error: any) {
    console.error("/api/cohere error:", error)
    return NextResponse.json({ error: "Server error processing request" }, { status: 500 })
  }
}


