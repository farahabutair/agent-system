import { callGroq, REVIEWER_MODEL } from '../utils/groq';

const SYSTEM = `You are a strict quality reviewer. You inspect the outputs of a multi-step task execution.
Check for: errors, weak reasoning, missing coverage, contradictions, and incomplete steps.
Respond ONLY with a JSON object:
{
  "passed": boolean,
  "score": number (0–100),
  "issues": ["list of specific problems found, or empty array if none"],
  "summary": "1–2 sentence overall assessment",
  "replan_needed": boolean
}
No preamble. No markdown fences. Just the JSON object.`;

export async function runReviewer({ task, plan, outputs }) {
  const executionLog = plan.map((step, i) =>
    `Step ${step.id} — ${step.title}:\nInstruction: ${step.description}\nOutput: ${outputs[i] || '(no output)'}`
  ).join('\n\n---\n\n');

  const userMsg = `
Task: ${task}

Execution log:
${executionLog}

Review this execution for quality, completeness, and correctness.`.trim();

  const content = await callGroq({
    model: REVIEWER_MODEL,
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: userMsg },
    ],
    temperature: 0.2,
  });

  try {
    const cleaned = content.replace(/```json|```/g, '').trim();
    return JSON.parse(cleaned);
  } catch {
    return {
      passed: false,
      score: 0,
      issues: ['Reviewer returned unparseable response.'],
      summary: content.slice(0, 300),
      replan_needed: false,
    };
  }
}