import { callGroq, EXECUTOR_MODEL } from '../utils/groq';

const SYSTEM = `You are a focused executor agent. You carry out one step of a larger plan.
You receive the overall task, the current step, and previous step outputs.
Execute the step thoroughly. Respond with just the output of this step — no preamble, no sign-off.`;

export async function runExecutor({ task, step, previousOutputs }) {
  const history = previousOutputs.map((o, i) =>
    `Step ${i + 1} output:\n${o}`
  ).join('\n\n');

  const userMsg = `
Overall task: ${task}

Current step (${step.id}/${step.title}): ${step.description}

${history ? `Previous steps completed:\n${history}` : 'This is the first step.'}

Execute this step now.`.trim();

  return await callGroq({
    model: EXECUTOR_MODEL,
    messages: [
      { role: 'system', content: SYSTEM },
      { role: 'user', content: userMsg },
    ],
    temperature: 0.3,
  });
}