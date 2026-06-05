import React, { useState, useRef, useEffect } from 'react';

const STATUS_CONFIG = {
  error:   { color: '#e67e7e', label: 'Error' },
  note:    { color: '#7eb9e6', label: 'Note' },
  warning: { color: '#e6be7e', label: 'Warning' },
};

const DIAG_CONFIG = {
  error:   { color: '#fee2e2', textColor: '#991b1b', badge: 'ERROR' },
  warning: { color: '#fef9c3', textColor: '#854d0e', badge: 'WARN' },
  note:    { color: '#eff6ff', textColor: '#1e40af', badge: 'NOTE' },
};

function ArraySection({ label, items }) {
  if (!items || items.length === 0) return null;
  return (
    <div className="panel-array-block">
      <span className="panel-array-label">{label}</span>
      <ul className="panel-array-list">
        {items.map((item, i) => (
          <li key={i}>{typeof item === 'object' ? JSON.stringify(item) : String(item)}</li>
        ))}
      </ul>
    </div>
  );
}

const SidePanel = ({ node, onClose, isOpen }) => {
  const [width, setWidth] = useState(440);
  const isResizing = useRef(false);
  const startX = useRef(0);
  const startWidth = useRef(0);

  const handleResizeMouseDown = (e) => {
    isResizing.current = true;
    startX.current = e.clientX;
    startWidth.current = width;
    e.preventDefault();
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isResizing.current) return;
      const dx = startX.current - e.clientX;
      setWidth(Math.min(Math.max(startWidth.current + dx, 360), 860));
    };
    const handleMouseUp = () => { isResizing.current = false; };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const meta = node?.tableMetadata || {};
  const statusKey = meta.status || node?.status || 'note';
  const statusConfig = STATUS_CONFIG[statusKey] || STATUS_CONFIG.note;

  const inputTables = meta.inputTable
    ? meta.inputTable.split(',').map(s => s.trim()).filter(Boolean)
    : [];

  const metrics = meta.metrics ? Object.entries(meta.metrics) : [];

  const diagnostics = [
    ...(meta.errors   || []).map(m => ({ type: 'error',   message: m })),
    ...(meta.warnings || []).map(m => ({ type: 'warning', message: m })),
    ...(meta.notes    || []).map(m => ({ type: 'note',    message: m })),
  ];

  const hasArrays =
    (meta.column_transformations?.length > 0) ||
    (meta.filters?.length > 0) ||
    (meta.keep?.length > 0) ||
    (meta.by_vars?.length > 0);

  return (
    <div className={`side-panel ${isOpen ? 'open' : ''}`} style={{ width: `${width}px` }}>
      <div className="resize-handle" onMouseDown={handleResizeMouseDown} />

      {isOpen && node && (
        <>
          <div className="panel-content">

            {/* Identity */}
            <div className="panel-section">
              <div className="panel-node-header">
                <span className="panel-node-name">{node.label}</span>
                <span className={`type-badge ${node.type?.toLowerCase()}`}>{node.type}</span>
              </div>
              <div className="panel-status-bar" style={{ backgroundColor: statusConfig.color }}>
                {statusConfig.label}
              </div>
              {node.description && (
                <p className="panel-description">{node.description}</p>
              )}
            </div>

            {/* Parameters */}
            <div className="panel-section">
              <div className="panel-section-title">Parameters</div>
              <div className="panel-meta-grid">
                <div className="panel-meta-row">
                  <span className="panel-meta-label">Library Name</span>
                  <span className="panel-meta-value">{meta.libraryName || '—'}</span>
                </div>
                <div className="panel-meta-row">
                  <span className="panel-meta-label">Macro Name</span>
                  <span className="panel-meta-value">{meta.macroName || '—'}</span>
                </div>
                <div className="panel-meta-row">
                  <span className="panel-meta-label">Procedure Type</span>
                  <span className="panel-meta-value">{meta.procedure_type || node.procedure_type || '—'}</span>
                </div>
                <div className="panel-meta-row">
                  <span className="panel-meta-label">Status</span>
                  <span className="panel-meta-value" style={{ color: statusConfig.color, fontWeight: 700 }}>
                    {statusConfig.label}
                  </span>
                </div>
                <div className="panel-meta-row">
                  <span className="panel-meta-label">ID</span>
                  <span className="panel-meta-value panel-meta-mono">{node.id}</span>
                </div>
              </div>
            </div>

            {/* Input Tables */}
            {inputTables.length > 0 && (
              <div className="panel-section">
                <div className="panel-section-title">Input Tables</div>
                <ul className="panel-input-list">
                  {inputTables.map((t, i) => (
                    <li key={i}>{t}</li>
                  ))}
                </ul>
              </div>
            )}

            {/* Arrays */}
            {hasArrays && (
              <div className="panel-section">
                <div className="panel-section-title">Transformations &amp; Filters</div>
                <ArraySection label="Column Transformations" items={meta.column_transformations} />
                <ArraySection label="Filters" items={meta.filters} />
                <ArraySection label="Keep" items={meta.keep} />
                <ArraySection label="By Vars" items={meta.by_vars} />
              </div>
            )}

            {/* Metrics */}
            {metrics.length > 0 && (
              <div className="panel-section">
                <div className="panel-section-title">Metrics</div>
                <div className="panel-table-wrapper">
                  <table className="panel-kv-table">
                    <thead>
                      <tr>
                        <th>Metric</th>
                        <th>Value</th>
                      </tr>
                    </thead>
                    <tbody>
                      {metrics.map(([key, val], i) => (
                        <tr key={i}>
                          <td>{key}</td>
                          <td>{String(val)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Diagnostics */}
            {diagnostics.length > 0 && (
              <div className="panel-section">
                <div className="panel-section-title">
                  Diagnostics
                  <span className="diag-counts">
                    {meta.errors?.length > 0 && (
                      <span className="diag-count-badge error">{meta.errors.length} error{meta.errors.length !== 1 ? 's' : ''}</span>
                    )}
                    {meta.warnings?.length > 0 && (
                      <span className="diag-count-badge warning">{meta.warnings.length} warning{meta.warnings.length !== 1 ? 's' : ''}</span>
                    )}
                    {meta.notes?.length > 0 && (
                      <span className="diag-count-badge note">{meta.notes.length} note{meta.notes.length !== 1 ? 's' : ''}</span>
                    )}
                  </span>
                </div>
                <div className="panel-table-wrapper">
                  <table className="panel-diag-table">
                    <thead>
                      <tr>
                        <th style={{ width: 70 }}>Type</th>
                        <th>Message</th>
                      </tr>
                    </thead>
                    <tbody>
                      {diagnostics.map((d, i) => {
                        const cfg = DIAG_CONFIG[d.type];
                        return (
                          <tr key={i} style={{ backgroundColor: cfg.color }}>
                            <td>
                              <span className="diag-badge" style={{ color: cfg.textColor }}>
                                {cfg.badge}
                              </span>
                            </td>
                            <td className="diag-message" style={{ color: cfg.textColor }}>
                              {d.message}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>

          <div className="panel-footer">
            <button onClick={onClose} className="panel-close-btn">Close</button>
          </div>
        </>
      )}
    </div>
  );
};

export default SidePanel;
