import React, { useState, useCallback } from 'react';
import './styles/global.css';
import './styles/components.css';
import { createInitialState, addTrace } from './utils/agentState';
import { runPlanner } from './agents/planner';
import { runExecutor } from './agents/executor';
import { runReviewer } from './agents/reviewer';
import TaskInput from './components/TaskInput';
import PlanView from './components/PlanView';
import ReviewPanel from './components/ReviewPanel';
import TraceLog from './components/TraceLog';
import { Brain, Cpu, ClipboardCheck, RotateCcw } from 'lucide-react';

const MAX_REPLANS = 2;

const statusLabel = {
  idle: { label: 'Idle', cls: 'idle' },
  planning: { label: 'Planning', cls: 'running' },
  executing: { label: 'Executing', cls: 'running' },
  reviewing: { label: 'Reviewing', cls: 'reviewing' },
  done: { label: 'Done', cls: 'done' },
  error: { label: 'Error', cls: 'error' },
};

export default function App() {
  const [state, setState] = useState(createInitialState());

  const log = useCallback((role, message) => {
    setState(prev => addTrace(prev, role, message));
  }, []);

  const run = useCallback(async (task) => {
    let s = { ...createInitialState(), task, status: 'planning', trace: [] };
    setState(s);

    const attempt = async (iteration) => {
      // Planning
      log('system', `Iteration ${iteration + 1}: starting planning phase`);
      setState(prev => ({ ...prev, status: 'planning', iteration }));

      let plan;
      try {
        log('planner', 'Breaking task into steps...');
        plan = await runPlanner(task);
        log('planner', `Plan created: ${plan.length} steps — ${plan.map(p => p.title).join(', ')}`);
        setState(prev => ({ ...prev, plan, outputs: [], currentStepIndex: 0 }));
      } catch (e) {
        setState(prev => ({ ...prev, status: 'error', error: e.message }));
        log('error', 'Planning failed: ' + e.message);
        return;
      }

      // Execution
      setState(prev => ({ ...prev, status: 'executing' }));
      const outputs = [];

      for (let i = 0; i < plan.length; i++) {
        const step = plan[i];
        log('executor', `Executing step ${step.id}: ${step.title}`);
        setState(prev => ({ ...prev, currentStepIndex: i }));

        try {
          const output = await runExecutor({ task, step, previousOutputs: outputs });
          outputs.push(output);
          log('executor', `Step ${step.id} complete`);
          setState(prev => ({ ...prev, outputs: [...outputs], currentStepIndex: i + 1 }));
        } catch (e) {
          log('error', `Step ${step.id} failed: ${e.message}`);
          setState(prev => ({ ...prev, status: 'error', error: e.message }));
          return;
        }
      }

      // Review
      setState(prev => ({ ...prev, status: 'reviewing' }));
      log('reviewer', 'Inspecting all outputs...');

      let review;
      try {
        review = await runReviewer({ task, plan, outputs });
        log('reviewer', `Review complete. Score: ${review.score}/100. ${review.passed ? 'Passed.' : 'Failed.'}`);
        setState(prev => ({ ...prev, review }));
      } catch (e) {
        log('error', 'Review failed: ' + e.message);
        setState(prev => ({ ...prev, status: 'error', error: e.message }));
        return;
      }

      if (!review.passed && review.replan_needed && iteration < MAX_REPLANS) {
        log('system', `Replanning (attempt ${iteration + 2})...`);
        await attempt(iteration + 1);
      } else {
        setState(prev => ({ ...prev, status: 'done' }));
        log('system', review.passed ? 'Task completed successfully.' : 'Task completed with issues noted in review.');
      }
    };

    await attempt(0);
  }, [log]);

  const reset = () => setState(createInitialState());
  const isRunning = ['planning', 'executing', 'reviewing'].includes(state.status);
  const sl = statusLabel[state.status];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', padding: '40px 24px' }}>
      <div style={{ maxWidth: 760, margin: '0 auto' }}>

        {/* Header */}
        <div style={{ marginBottom: 40 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
            <h1 style={{ fontSize: 32, fontWeight: 600, letterSpacing: '-0.8px', lineHeight: 1.1 }}>
              Agent System
            </h1>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <span className={`badge ${sl.cls}`}>{sl.label}</span>
              {state.status !== 'idle' && (
                <button className="btn-ghost" onClick={reset} style={{ fontSize: 13, padding: '6px 12px' }}>
                  <RotateCcw size={13} />
                  Reset
                </button>
              )}
            </div>
          </div>
          <p style={{ fontSize: 15, color: 'var(--muted)', lineHeight: 1.6 }}>
            A planner-executor-reviewer pipeline. The planner breaks your task into steps, the executor carries each one out, and the reviewer inspects the results.
          </p>

          {/* Role indicators */}
          <div style={{ display: 'flex', gap: 10, marginTop: 16, flexWrap: 'wrap' }}>
            {[
              { icon: Brain, label: 'Planner', model: 'gemini-2.5-flash', active: state.status === 'planning' },
{ icon: Cpu, label: 'Executor', model: 'gemini-2.5-flash', active: state.status === 'executing' },
{ icon: ClipboardCheck, label: 'Reviewer', model: 'gemini-2.5-flash', active: state.status === 'reviewing' },
            ].map(({ icon: Icon, label, model, active }) => (
              <div key={label} style={{
                display: 'flex', alignItems: 'center', gap: 8, padding: '6px 12px',
                border: `1px solid ${active ? 'var(--border-interactive)' : 'var(--border-passive)'}`,
                borderRadius: 8, background: active ? 'var(--charcoal-4)' : 'transparent',
                transition: 'all 0.2s ease',
              }}>
                <Icon size={14} color={active ? 'var(--charcoal)' : 'var(--muted)'} />
                <span style={{ fontSize: 13, fontWeight: 500, color: active ? 'var(--charcoal)' : 'var(--muted)' }}>{label}</span>
                <span style={{ fontSize: 11, color: 'var(--muted)' }}>{model}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Error */}
        {state.error && (
          <div style={{
            padding: '12px 16px', borderRadius: 8,
            background: '#fef2f2', border: '1px solid #fecaca',
            color: '#991b1b', fontSize: 13, marginBottom: 24,
          }}>
            {state.error}
          </div>
        )}

        <TaskInput onRun={run} disabled={isRunning} />
        <PlanView
          plan={state.plan}
          currentStepIndex={state.currentStepIndex}
          outputs={state.outputs}
          status={state.status}
        />
        <ReviewPanel review={state.review} />
        <TraceLog trace={state.trace} />
      </div>
    </div>
  );
}