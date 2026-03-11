require('dotenv').config({ path: '.env.local' });
const Groq = require('groq-sdk');

async function test() {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    console.error('GROQ_API_KEY not found in .env.local');
    return;
  }

  const groq = new Groq({ apiKey });
  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.3-70b-versatile',
      messages: [{ role: 'user', content: 'test' }],
    });
    console.log('SUCCESS:', completion.choices[0].message.content);
  } catch (err) {
    console.error('FAILURE:', err.message);
  }
}

test();
