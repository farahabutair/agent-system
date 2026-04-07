const GEMINI_API_URL = 'https://generativelanguage.googleapis.com/v1beta/models';
const API_KEY = process.env.REACT_APP_GEMINI_API_KEY;

export async function callGroq({ model = 'gemini-2.5-flash', messages, temperature = 0.4 }) {
  // Convert OpenAI-style messages to Gemini format
  const systemMsg = messages.find(m => m.role === 'system');
  const userMessages = messages.filter(m => m.role !== 'system');

  const contents = userMessages.map(m => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  const body = {
    contents,
    generationConfig: { temperature },
  };

  if (systemMsg) {
    body.systemInstruction = { parts: [{ text: systemMsg.content }] };
  }

  const res = await fetch(
    `${GEMINI_API_URL}/${model}:generateContent?key=${API_KEY}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    }
  );

  if (!res.ok) {
    const err = await res.json();
    throw new Error(err.error?.message || 'Gemini API error');
  }

  const data = await res.json();
  return data.candidates[0].content.parts[0].text;
}

// All three agents use the same model — Gemini 2.5 Flash has plenty of free quota
export const PLANNER_MODEL  = 'gemini-2.5-flash';
export const EXECUTOR_MODEL = 'gemini-2.5-flash';
export const REVIEWER_MODEL = 'gemini-2.5-flash';