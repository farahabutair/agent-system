import React, { useState } from 'react';
import { Play } from 'lucide-react';

export default function TaskInput({ onRun, disabled }) {
  const [task, setTask] = useState('');

  const examples = [
    'Analyze the pros and cons of remote work for tech companies',
    'Write a research summary on the history of the internet',
    'Compare three popular programming languages for beginners',
  ];

  return (
    <div className="card" style={{ marginBottom: 24 }}>
      <div style={{ marginBottom: 12 }}>
        <label style={{ fontSize: 13, color: 'var(--muted)', display: 'block', marginBottom: 6 }}>
          Task
        </label>
        <textarea
          className="input-field"
          rows={3}
          placeholder="Describe the task you want the agent system to handle..."
          value={task}
          onChange={e => setTask(e.target.value)}
          disabled={disabled}
        />
      </div>

      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 16 }}>
        {examples.map((ex, i) => (
          <button key={i} className="btn-pill" onClick={() => setTask(ex)} disabled={disabled}>
            {ex.length > 42 ? ex.slice(0, 42) + '...' : ex}
          </button>
        ))}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
        <button
          className="btn-dark"
          onClick={() => task.trim() && onRun(task.trim())}
          disabled={disabled || !task.trim()}
        >
          <Play size={14} />
          Run Agent System
        </button>
      </div>
    </div>
  );
}