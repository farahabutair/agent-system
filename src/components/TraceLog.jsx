import React, { useRef, useEffect } from 'react';

const roleColors = {
  system: 'var(--muted)',
  planner: '#7c3aed',
  executor: '#0369a1',
  reviewer: '#166534',
  error: '#991b1b',
};

const roleLabel = {
  system: 'System',
  planner: 'Planner',
  executor: 'Executor',
  reviewer: 'Reviewer',
  error: 'Error',
};

export default function TraceLog({ trace }) {
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [trace]);

  if (!trace.length) return null;

  return (
    <div className="card">
      <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--muted)', textTransform: 'uppercase', marginBottom: 14 }}>
        Execution Trace
      </div>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, maxHeight: 300, overflowY: 'auto' }}>
        {trace.map((entry, i) => (
          <div key={i} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
            <span style={{
              fontSize: 11,
              fontWeight: 600,
              color: roleColors[entry.role] || 'var(--muted)',
              minWidth: 60,
              paddingTop: 1,
              textTransform: 'uppercase',
              letterSpacing: '0.04em',
            }}>
              {roleLabel[entry.role] || entry.role}
            </span>
            <span style={{ fontSize: 13, color: 'var(--charcoal-82)', lineHeight: 1.5, flex: 1 }}>
              {entry.message}
            </span>
            <span style={{ fontSize: 11, color: 'var(--muted)', whiteSpace: 'nowrap', paddingTop: 1 }}>
              {new Date(entry.timestamp).toLocaleTimeString()}
            </span>
          </div>
        ))}
        <div ref={bottomRef} />
      </div>
    </div>
  );
}