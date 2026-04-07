import { callGroq, PLANNER_MODEL } from '../utils/groq';

const SYSTEM = `You are a meticulous task planner. Given a user task, break it into 3–6 clear, atomic, executable steps.
Respond ONLY with a JSON array of steps. Each step has:
- id: number (1-based)
- title: short label (max 6 words)
- description: clear instruction for the executor (1–2 sentences)
- tool: one of ["reason", "search", "summarize", "analyze", "write", "review"]
No preamble. No markdown. Just the JSON array.`;

export async function runPlanner(task) {
  const content = await callGroq({
    model: PLANNER_MODEL,
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: `Task: ${task}` },
    ],
  });

  try {
    const cleaned = content.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    throw new Error('Planner returned invalid JSON. Raw: ' + content.slice(0, 200));
  }
}