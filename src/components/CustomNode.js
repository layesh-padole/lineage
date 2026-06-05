import React from 'react';
import { Handle, Position } from 'reactflow';

const STATUS_CONFIG = {
  error:   { color: '#e67e7e', label: 'Error' },
  note:    { color: '#7eb9e6', label: 'Note' },
  warning: { color: '#e6be7e', label: 'Warning' },
};

const CustomNode = ({ data, selected }) => {
  const nodeClasses = [
    'table-node',
    selected ? 'selected' : '',
    data.isSearchMatch ? 'highlighted' : '',
  ].filter(Boolean).join(' ');

  const meta = data.tableMetadata || {};
  const statusKey = meta.status || data.status || 'note';
  const statusConfig = STATUS_CONFIG[statusKey] || STATUS_CONFIG.note;

  const inputTables = meta.inputTable
    ? meta.inputTable.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  return (
    <div className={nodeClasses}>
      <Handle type="target" position={Position.Top} id="top"
        style={{ opacity: 0, pointerEvents: 'none', width: 1, height: 1 }} />
      <Handle type="source" position={Position.Bottom} id="bottom"
        style={{ opacity: 0, pointerEvents: 'none', width: 1, height: 1 }} />

      <div className="table-header">
        <div className="table-status">
          <span className="table-icon">📋</span>
          <span className="table-name">{data.label}</span>
        </div>
        <div className="table-meta">
          <span className="table-type">{data.type}</span>
        </div>
      </div>

      <div className="status-bar" style={{ backgroundColor: statusConfig.color }}>
        {statusConfig.label}
      </div>

      <div className="meta-rows">
        <div className="meta-row">
          <span className="meta-label">Library</span>
          <span className="meta-value">{meta.libraryName || '—'}</span>
        </div>
        <div className="meta-row">
          <span className="meta-label">Macro</span>
          <span className="meta-value">{meta.macroName || '—'}</span>
        </div>
        <div className="meta-row">
          <span className="meta-label">Procedure</span>
          <span className="meta-value">{meta.procedure_type || data.procedure_type || '—'}</span>
        </div>
        <div className="meta-row">
          <span className="meta-label">Status</span>
          <span className="meta-value" style={{ color: statusConfig.color, fontWeight: 600 }}>
            {statusConfig.label}
          </span>
        </div>
        {inputTables.length > 0 && (
          <div className="meta-row meta-row-stack">
            <span className="meta-label">Input(s)</span>
            <ul className="node-input-list">
              {inputTables.map((t, i) => (
                <li key={i}>{t}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomNode;
