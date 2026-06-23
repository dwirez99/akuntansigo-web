import { serve } from "https://deno.land/std@0.168.0/http/server.ts"

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { userMessage, categories, apiKey, provider = 'gemini', model } = await req.json()

    if (!userMessage) {
      throw new Error('userMessage is required')
    }

    const providerNames: Record<string, string> = {
      gemini: 'Gemini',
      groq: 'Groq',
      grok: 'Grok (xAI)',
    }

    if (!apiKey) {
      throw new Error(`Please provide your ${providerNames[provider] || provider} API Key in the settings first.`)
    }

    const today = new Date().toISOString().split('T')[0]
    const categoryList = (categories || []).map((c: any) => c.name).join(', ') || 'none'

    const SYSTEM_PROMPT = `You are a financial transaction parser for an Indonesian accounting app called AkuntansiGo.
Extract transaction data from the user's natural language input (Indonesian or English).
Always respond with ONLY valid JSON — no markdown, no code fences, no extra text. Do NOT wrap your response in <think> tags or any reasoning.
Today's date is ${today}.
Available categories: ${categoryList}

JSON schema (ALL fields required):
{
  "type": "income" | "expense",
  "amount": number (IDR, no decimals, no dots/commas),
  "category_name": string (match closest from list, or null if none fits),
  "date": "YYYY-MM-DD" (use today if not specified),
  "description": string (clean and concise, in the same language as input),
  "confidence": number between 0 and 1,
  "notes": string (any ambiguity or assumption you made, empty string if none)
}`

    let text = ''

    if (provider === 'groq') {
      // ─── Groq (api.groq.com) ───────────────────────────────────────────
      const selectedModel = model || 'llama-3.3-70b-versatile'
      const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions'

      const body = {
        model: selectedModel,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.1,
        max_completion_tokens: 512,
        stream: false,
      }

      const res = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const raw = await res.text()
        let errMessage = `Groq API error ${res.status}: ${raw}`
        try {
          const errObj = JSON.parse(raw)
          errMessage = errObj?.error?.message || errObj?.message || errMessage
        } catch {}
        throw new Error(errMessage)
      }

      const json = await res.json()
      text = json?.choices?.[0]?.message?.content ?? ''

    } else if (provider === 'grok') {
      // ─── xAI Grok (api.x.ai) ──────────────────────────────────────────
      const selectedModel = model || 'grok-4.3'
      const GROK_URL = 'https://api.x.ai/v1/chat/completions'

      const body = {
        model: selectedModel,
        messages: [
          { role: 'system', content: SYSTEM_PROMPT },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.1
      }

      const res = await fetch(GROK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${apiKey}`
        },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const raw = await res.text()
        let errMessage = `Grok API error ${res.status}: ${raw}`
        try {
          const errObj = JSON.parse(raw)
          errMessage = errObj?.error?.message || errObj?.error || errMessage
          if (typeof errMessage !== 'string') errMessage = JSON.stringify(errMessage)
        } catch {}
        throw new Error(errMessage)
      }

      const json = await res.json()
      text = json?.choices?.[0]?.message?.content ?? ''

    } else {
      // ─── Gemini (default) ──────────────────────────────────────────────
      const selectedModel = model || 'gemini-2.0-flash'
      const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/${selectedModel}:generateContent?key=${apiKey}`

      const body = {
        contents: [
          {
            role: 'user',
            parts: [
              { text: SYSTEM_PROMPT + '\n\nUser input: ' + userMessage },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.1,
          topP: 0.8,
          maxOutputTokens: 512,
        },
      }

      const res = await fetch(GEMINI_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })

      if (!res.ok) {
        const err = await res.json().catch(() => ({}))
        throw new Error(err?.error?.message || `Gemini API error ${res.status}`)
      }

      const json = await res.json()
      text = json?.candidates?.[0]?.content?.parts?.[0]?.text ?? ''
    }

    // Strip <think>...</think> reasoning tags (e.g. from Qwen models on Groq)
    text = text.replace(/<think>[\s\S]*?<\/think>/gi, '').trim()

    // Strip markdown code fences
    const cleaned = text.replace(/```json?\n?/gi, '').replace(/```/g, '').trim()

    let parsedResult;
    try {
      parsedResult = JSON.parse(cleaned)
    } catch {
      throw new Error('AI returned invalid JSON: ' + cleaned.slice(0, 200))
    }

    return new Response(
      JSON.stringify(parsedResult),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 200 }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' }, status: 400 }
    )
  }
})
