import React from 'react';
import ReactMarkdown from 'react-markdown';
import { CheckCircle, Circle, Loader } from 'lucide-react';

const toolColors = {
  reason: '#7c3aed',
  search: '#0369a1',
  summarize: '#0f766e',
  analyze: '#b45309',
  write: '#1d4ed8',
  review: '#166534',
};

export default function PlanView({ plan, currentStepIndex, outputs, status }) {
  if (!plan.length) return null;

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 16 }}>
        Execution Plan
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>
        {plan.map((step, i) => {
          const isDone = i < currentStepIndex || (status === 'done' || status === 'reviewing');
          const isActive = i === currentStepIndex && status === 'executing';
          const hasOutput = outputs[i];

          return (
            <div key={step.id} style={{ display: 'flex', gap: 14 }}>
              {/* Timeline */}
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', width: 24, flexShrink: 0 }}>
                <div style={{ color: isDone ? '#166534' : isActive ? '#b45309' : 'var(--muted)', marginTop: 2 }}>
                  {isDone
                    ? <CheckCircle size={16} />
                    : isActive
                    ? <Loader size={16} style={{ animation: 'spin 1s linear infinite' }} />
                    : <Circle size={16} />}
                </div>
                {i < plan.length - 1 && (
                  <div style={{ width: 1, flex: 1, background: 'var(--border-passive)', margin: '4px 0', minHeight: 24 }} />
                )}
              </div>

              {/* Content */}
              <div style={{ flex: 1, paddingBottom: 20 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                  <span style={{ fontSize: 14, fontWeight: 500, color: 'var(--charcoal)' }}>{step.title}</span>
                  <span style={{
                    fontSize: 11, padding: '1px 8px', borderRadius: 'var(--radius-pill)',
                    background: toolColors[step.tool] + '18',
                    color: toolColors[step.tool],
                    border: `1px solid ${toolColors[step.tool]}30`,
                    fontWeight: 500,
                  }}>
                    {step.tool}
                  </span>
                </div>
                <p style={{ fontSize: 13, color: 'var(--muted)', marginBottom: hasOutput ? 8 : 0 }}>
                  {step.description}
                </p>
                {hasOutput && (
                  <div style={{
                    background: 'var(--charcoal-3)',
                    border: '1px solid var(--border-passive)',
                    borderRadius: 8,
                    padding: '12px 16px',
                    maxHeight: 320,
                    overflowY: 'auto',
                  }}>
                    <div className="md-output">
                      <ReactMarkdown>{outputs[i]}</ReactMarkdown>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }

        .md-output { font-size: 13px; color: var(--charcoal-82); line-height: 1.65; }
        .md-output p { margin: 0 0 8px 0; }
        .md-output p:last-child { margin-bottom: 0; }
        .md-output h1, .md-output h2, .md-output h3, .md-output h4 {
          font-size: 13px; font-weight: 600; color: var(--charcoal);
          margin: 12px 0 4px 0;
        }
        .md-output h1:first-child, .md-output h2:first-child,
        .md-output h3:first-child, .md-output h4:first-child { margin-top: 0; }
        .md-output ul, .md-output ol {
          margin: 4px 0 8px 0; padding-left: 18px;
        }
        .md-output li { margin-bottom: 3px; }
        .md-output strong { font-weight: 600; color: var(--charcoal); }
        .md-output em { font-style: italic; }
        .md-output hr {
          border: none; border-top: 1px solid var(--border-passive);
          margin: 10px 0;
        }
        .md-output code {
          background: var(--charcoal-4); border-radius: 4px;
          padding: 1px 5px; font-size: 12px; font-family: monospace;
        }
        .md-output table {
          width: 100%; border-collapse: collapse; font-size: 12px; margin: 8px 0;
        }
        .md-output th {
          background: var(--charcoal-4); font-weight: 600;
          padding: 6px 10px; text-align: left;
          border: 1px solid var(--border-passive);
        }
        .md-output td {
          padding: 5px 10px; border: 1px solid var(--border-passive);
          vertical-align: top;
        }
        .md-output tr:nth-child(even) td { background: var(--charcoal-3); }
      `}</style>
    </div>
  );
}