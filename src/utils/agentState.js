export function createInitialState() {
  return {
    status: 'idle',        // idle | planning | executing | reviewing | done | error
    task: '',
    plan: [],              // [{id, title, description, tool}]
    currentStepIndex: 0,
    outputs: [],           // string[] — one per step
    review: null,          // reviewer result object
    trace: [],             // [{role, message, timestamp}]
    error: null,
    iteration: 0,
  };
}

export function addTrace(state, role, message) {
  return {
    ...state,
    trace: [
      ...state.trace,
      { role, message, timestamp: new Date().toISOString() },
    ],
  };
}