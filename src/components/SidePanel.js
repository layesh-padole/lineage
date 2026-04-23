import React, { useState, useRef, useEffect } from 'react';

const STATUS_CONFIG = {
  error:   { color: '#e67e7e', label: 'Error' },
  note:    { color: '#7eb9e6', label: 'Note' },
  warning: { color: '#e6be7e', label: 'Warning' },
};

const SidePanel = ({ node, onClose, isOpen }) => {
  const [width, setWidth] = useState(400);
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
      const newWidth = Math.min(Math.max(startWidth.current + dx, 320), 800);
      setWidth(newWidth);
    };
    const handleMouseUp = () => { isResizing.current = false; };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const panelClasses = `side-panel ${isOpen ? 'open' : ''}`;
  const meta = node?.tableMetadata || {};
  const fields = meta.fields || [];
  const statusKey = meta.status || 'note';
  const statusConfig = STATUS_CONFIG[statusKey] || STATUS_CONFIG.note;

  const formatDate = (str) => {
    try { return new Date(str).toLocaleString(); } catch { return str; }
  };

  return (
    <div className={panelClasses} style={{ width: `${width}px` }}>
      <div className="resize-handle" onMouseDown={handleResizeMouseDown} />

      {isOpen && node && (
        <>
          <div className="panel-content">

            {/* ── Identity ── */}
            <div className="panel-section">
              <div className="panel-node-header">
                <span className="panel-node-name">{node.label}</span>
                <span className={`type-badge ${node.type.toLowerCase()}`}>{node.type}</span>
              </div>
              <div
                className="panel-status-bar"
                style={{ backgroundColor: statusConfig.color }}
              >
                {statusConfig.label}
              </div>
              {node.description && (
                <p className="panel-description">{node.description}</p>
              )}
            </div>

            {/* ── Parameters ── */}
            <div className="panel-section">
              <div className="panel-section-title">Parameters</div>
              <div className="panel-meta-grid">
                {meta.libraryName && (
                  <div className="panel-meta-row">
                    <span className="panel-meta-label">Library Name</span>
                    <span className="panel-meta-value">{meta.libraryName}</span>
                  </div>
                )}
                {meta.macroName && (
                  <div className="panel-meta-row">
                    <span className="panel-meta-label">Macro Name</span>
                    <span className="panel-meta-value">{meta.macroName}</span>
                  </div>
                )}
                {meta.observations && (
                  <div className="panel-meta-row">
                    <span className="panel-meta-label">Rows</span>
                    <span className="panel-meta-value">{meta.observations}</span>
                  </div>
                )}
                {meta.totalFields !== undefined && (
                  <div className="panel-meta-row">
                    <span className="panel-meta-label">Total Columns</span>
                    <span className="panel-meta-value">{meta.totalFields}</span>
                  </div>
                )}
                {meta.lineNumber && (
                  <div className="panel-meta-row">
                    <span className="panel-meta-label">Line Numbers</span>
                    <span className="panel-meta-value">{meta.lineNumber}</span>
                  </div>
                )}
                {meta.dataQuality && (
                  <div className="panel-meta-row">
                    <span className="panel-meta-label">Data Quality</span>
                    <span className="panel-meta-value">{meta.dataQuality}</span>
                  </div>
                )}
                {meta.lastUpdated && (
                  <div className="panel-meta-row">
                    <span className="panel-meta-label">Last Updated</span>
                    <span className="panel-meta-value">{meta.lastUpdated}</span>
                  </div>
                )}
                {node.lastRunTime && (
                  <div className="panel-meta-row">
                    <span className="panel-meta-label">Last Run Time</span>
                    <span className="panel-meta-value">{formatDate(node.lastRunTime)}</span>
                  </div>
                )}
                <div className="panel-meta-row">
                  <span className="panel-meta-label">ID</span>
                  <span className="panel-meta-value panel-meta-mono">{node.id}</span>
                </div>
              </div>
            </div>

            {/* ── Schema ── */}
            {fields.length > 0 && (
              <div className="panel-section">
                <div className="panel-section-title">Schema — {fields.length} columns</div>
                <div className="columns-table-wrapper">
                  <table className="columns-table">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Column</th>
                        <th>Type</th>
                        <th>Key</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((field, index) => (
                        <tr key={index} className={field.isPrimary ? 'primary-row' : ''}>
                          <td className="col-index">{index + 1}</td>
                          <td className="col-name">{field.name}</td>
                          <td className="col-type">{field.type}</td>
                          <td className="col-key">{field.isPrimary ? '🔑' : ''}</td>
                        </tr>
                      ))}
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
