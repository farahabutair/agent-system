import React from 'react';
import { CheckCircle, XCircle, AlertTriangle } from 'lucide-react';

export default function ReviewPanel({ review }) {
  if (!review) return null;

  const { passed, score, issues, summary, replan_needed } = review;

  return (
    <div className="card" style={{ marginBottom: 24, borderColor: passed ? '#bbf7d0' : '#fecaca' }}>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 }}>
        <div style={{ fontSize: 11, fontWeight: 600, letterSpacing: '0.08em', color: 'var(--muted)', textTransform: 'uppercase' }}>
          Review Result
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          {passed
            ? <CheckCircle size={16} color="#166534" />
            : <XCircle size={16} color="#991b1b" />}
          <span style={{ fontSize: 13, fontWeight: 500, color: passed ? '#166534' : '#991b1b' }}>
            {passed ? 'Passed' : 'Failed'}
          </span>
          <span style={{ fontSize: 13, color: 'var(--muted)' }}>—</span>
          <span style={{ fontSize: 13, color: 'var(--charcoal)', fontWeight: 600 }}>{score}/100</span>
        </div>
      </div>

      <p style={{ fontSize: 14, color: 'var(--charcoal-82)', marginBottom: 14, lineHeight: 1.6 }}>
        {summary}
      </p>

      {issues.length > 0 && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {issues.map((issue, i) => (
            <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <AlertTriangle size={13} color="#b45309" style={{ marginTop: 2, flexShrink: 0 }} />
              <span style={{ fontSize: 13, color: 'var(--muted)' }}>{issue}</span>
            </div>
          ))}
        </div>
      )}

      {replan_needed && (
        <div style={{
          marginTop: 14,
          padding: '8px 12px',
          background: '#fef9ec',
          border: '1px solid #f3d89e',
          borderRadius: 8,
          fontSize: 13,
          color: '#92400e',
          display: 'flex',
          gap: 6,
          alignItems: 'center',
        }}>
          <AlertTriangle size={13} />
          Replanning recommended — retrying with revised plan.
        </div>
      )}
    </div>
  );
}