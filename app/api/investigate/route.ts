import { NextResponse } from 'next/server';
import Groq from 'groq-sdk';
import { systemPrompt } from '@/lib/prompts';

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { name, wikiText } = await req.json();

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }

    const completion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { 
          role: 'user', 
          content: `Investigate this subject: ${name}\n\nHere is some background information from public records to cross-reference:\n${wikiText || 'No public records found.'}` 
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
    return NextResponse.json(json);
  } catch (error: unknown) {
    console.error("CrimeNet AI logic failed:", error);
    return NextResponse.json({ error: (error as Error).message || 'Internal Server Error' }, { status: 500 });
  }
}
