import Groq from 'groq-sdk'
import { NextRequest } from 'next/server'

const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

function rateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000
  const maxRequests = 20
  const record = rateLimitMap.get(ip)
  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs })
    return true
  }
  if (record.count >= maxRequests) return false
  record.count++
  return true
}

const apiHeaders = {
  'Content-Type': 'application/json',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store',
}

export async function POST(req: NextRequest) {
  console.log('API: Received investigation request');
  try {
    // Rate limiting
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
      || 'unknown'

    if (!rateLimit(ip)) {
      return new Response(
        JSON.stringify({ error: 'Too many requests. Try again later.' }),
        { status: 429, headers: apiHeaders }
      )
    }

    // Parse body
    const body = await req.json()
    const { name, wikiText } = body

    // Validate
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Name is required' }),
        { status: 400, headers: apiHeaders }
      )
    }

    if (name.trim().length > 100) {
      return new Response(
        JSON.stringify({ error: 'Name too long' }),
        { status: 400, headers: apiHeaders }
      )
    }

    // Check API key exists
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      console.error('SERVER ERROR: GROQ_API_KEY is not set')
      return new Response(
        JSON.stringify({ error: 'Service unavailable: Missing API Key' }),
        { status: 503, headers: apiHeaders }
      )
    }

    // Initialize Groq INSIDE the handler (not at module level)
    const groq = new Groq({ apiKey })

    const safeWikiText = typeof wikiText === 'string'
      ? wikiText.slice(0, 4000)
      : ''

    const systemPrompt = `You are CrimeNet, a historical crime research AI.
Respond ONLY with valid JSON. No markdown, no backticks, no extra text.
Use this exact structure:
{
  "found": true,
  "name": "Full Name",
  "born": "Birth date or Unknown",
  "died": "Death date, N/A, or Alive",
  "nationality": "Country",
  "classification": "SERIAL KILLER or CARTEL BOSS or CULT LEADER or WAR CRIMINAL or MOB BOSS or MASS MURDERER",
  "victims": "Number or Unknown",
  "origin": "2-3 paragraph narrative about early life.",
  "firstCrime": "1-2 paragraph narrative about first crime.",
  "pattern": "2 paragraph narrative about criminal methods.",
  "investigation": "1-2 paragraph narrative about the investigation.",
  "capture": "1-2 paragraph narrative about capture or lack thereof.",
  "end": "1 paragraph about their ultimate fate.",
  "legacy": "1-2 paragraph narrative about cultural impact."
}
Write like a true crime author. Gripping, specific, factual.
Never glorify. If not a historical criminal, return: {"found": false}`

    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [
        { role: 'system', content: systemPrompt },
        {
          role: 'user',
          content: `Research subject: "${name.trim()}"\n\nWikipedia data:\n${safeWikiText || 'No data found.'}`
        }
      ],
      max_tokens: 1500,
      temperature: 0.7,
    })

    const raw = completion.choices[0]?.message?.content || ''
    const clean = raw.replace(/```json|```/g, '').trim()

    let profileData
    try {
      profileData = JSON.parse(clean)
    } catch {
      return new Response(
        JSON.stringify({ error: 'Failed to parse response' }),
        { status: 500, headers: apiHeaders }
      )
    }

    return new Response(
      JSON.stringify(profileData),
      { status: 200, headers: apiHeaders }
    )

  } catch (error: any) {
    console.error('SERVER ERROR: Investigation failed:', error)
    return new Response(
      JSON.stringify({ 
        error: 'Investigation failed', 
        details: error?.message || 'Unknown error'
      }),
      { status: 500, headers: apiHeaders }
    )
  }
}

export async function GET() {
  return new Response('Method not allowed', { status: 405 })
}
