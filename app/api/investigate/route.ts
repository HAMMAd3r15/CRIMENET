import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { systemPrompt } from '@/lib/prompts';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

const rateLimitMap = new Map<string, { count: number; resetTime: number }>()

function rateLimit(ip: string): boolean {
  const now = Date.now()
  const windowMs = 60 * 1000 // 1 minute
  const maxRequests = 20

  const record = rateLimitMap.get(ip)

  if (!record || now > record.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs })
    return true
  }

  if (record.count >= maxRequests) {
    return false
  }

  record.count++
  return true
}

// Clean up old entries every 5 minutes to prevent memory leak
if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    rateLimitMap.forEach((value, key) => {
      if (now > value.resetTime) rateLimitMap.delete(key)
    })
  }, 5 * 60 * 1000)
}

const MAX_NAME_LENGTH = 100
const ALLOWED_PATTERN = /^[a-zA-Z0-9\s\-'.]+$/

function validateInput(name: string): { valid: boolean; error?: string } {
  if (!name || typeof name !== 'string') {
    return { valid: false, error: 'Name is required' }
  }

  const trimmed = name.trim()

  if (trimmed.length === 0) {
    return { valid: false, error: 'Name cannot be empty' }
  }

  if (trimmed.length > MAX_NAME_LENGTH) {
    return { valid: false, error: 'Name too long' }
  }

  if (!ALLOWED_PATTERN.test(trimmed)) {
    return { valid: false, error: 'Invalid characters in name' }
  }

  // Block obvious prompt injection attempts
  const BLOCKED_PATTERNS = [
    /ignore\s+(all\s+)?previous/i,
    /system\s*prompt/i,
    /you\s+are\s+now/i,
    /forget\s+your/i,
    /new\s+instructions/i,
    /jailbreak/i,
    /<script/i,
    /javascript:/i,
    /data:/i,
    /\{\{.*\}\}/,
    /\$\{.*\}/,
  ]

  for (const pattern of BLOCKED_PATTERNS) {
    if (pattern.test(trimmed)) {
      return { valid: false, error: 'Invalid input' }
    }
  }

  return { valid: true }
}

const apiHeaders = {
  'Content-Type': 'application/json',
  'X-Content-Type-Options': 'nosniff',
  'Cache-Control': 'no-store, no-cache, must-revalidate',
}

export async function GET() {
  return new Response('Method not allowed', { status: 405 })
}

export async function POST(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim()
    || req.headers.get('x-real-ip')
    || 'unknown'

  if (!rateLimit(ip)) {
    return new Response(
      JSON.stringify({ error: 'Too many requests. Try again later.' }),
      { status: 429, headers: apiHeaders }
    )
  }

  try {
    const apiKey = process.env.GROQ_API_KEY
    if (!apiKey) {
      console.error('GROQ_API_KEY is not configured')
      return new Response(
        JSON.stringify({ error: 'Service unavailable' }),
        { status: 503, headers: apiHeaders }
      )
    }

    const body = await req.json();
    const { name, wikiText } = body;

    const validation = validateInput(name)
    if (!validation.valid) {
      return new Response(
        JSON.stringify({ error: validation.error }),
        { status: 400, headers: apiHeaders }
      )
    }

    // Also cap wikiText length
    const safeWikiText = typeof wikiText === 'string'
      ? wikiText.slice(0, 5000)
      : ''

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: `Investigate this subject: ${name}\n\nHere is some background information from public records to cross-reference:\n${safeWikiText || 'No public records found.'}` 
        }
      ],
      model: 'llama-3.3-70b-versatile',
      temperature: 0.7,
      max_tokens: 3000,
      response_format: { type: 'json_object' }
    });

    const output = completion.choices[0]?.message?.content;
    if (!output) {
      throw new Error("No response from AI model");
    }

    const json = JSON.parse(output);
    return new Response(JSON.stringify(json), { headers: apiHeaders });
  } catch (error: unknown) {
    console.error("Investigation failed:", error);
    return new Response(
      JSON.stringify({ error: 'Investigation failed. Try again.' }),
      { status: 500, headers: apiHeaders }
    )
  }
}
