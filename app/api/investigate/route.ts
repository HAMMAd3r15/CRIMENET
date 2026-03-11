import Groq from 'groq-sdk'
import { NextRequest } from 'next/server'
import { fetchWikipedia } from '@/lib/wikipedia'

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
    const { name } = body

    // Validate
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      return new Response(
        JSON.stringify({ error: 'Name is required' }),
        { status: 400, headers: apiHeaders }
      )
    }

    // Server-side Wikipedia fetch
    const wikiData = await fetchWikipedia(name).catch(err => {
      console.error('API ERROR: Wikipedia fetch failed:', err)
      return null
    })

    const safeWikiText = wikiData?.extract || ''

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

    const systemPrompt = `You are CrimeNet, a historical crime research AI.
Respond ONLY with strictly valid JSON. 
DO NOT include any markdown formatting, backticks, or conversational preamble/postamble.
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

    // Retry logic for Groq
    let completion
    let attempts = 0
    const maxAttempts = 3
    while (attempts < maxAttempts) {
      try {
        completion = await groq.chat.completions.create({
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
        break // Success!
      } catch (err: any) {
        attempts++
        console.warn(`API WARN: Groq connection attempt ${attempts} failed:`, err.message)
        if (attempts >= maxAttempts) {
          throw new Error('Groq connection failed after multiple attempts.')
        }
        // Wait 1s before retry
        await new Promise(resolve => setTimeout(resolve, 1000))
      }
    }

    const raw = completion?.choices[0]?.message?.content || ''
    
    // Robust extraction: find the first { and last }
    let clean = raw.trim()
    const firstBrace = clean.indexOf('{')
    const lastBrace = clean.lastIndexOf('}')
    
    if (firstBrace !== -1 && lastBrace !== -1) {
      clean = clean.slice(firstBrace, lastBrace + 1)
    }

    let profileData
    try {
      profileData = JSON.parse(clean)
    } catch (parseError) {
      console.error('API ERROR: Failed to parse AI response.')
      console.error('RAW RESPONSE:', raw)
      
      return new Response(
        JSON.stringify({ 
          error: 'Failed to parse response',
          details: 'The AI provided an invalid data format.'
        }),
        { status: 500, headers: apiHeaders }
      )
    }

    // Attach wiki photo if found
    if (profileData.found && wikiData?.photoUrl) {
      profileData.photoUrl = wikiData.photoUrl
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
