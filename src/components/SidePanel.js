import React, { useState, useRef, useEffect } from 'react';

const SidePanel = ({ node, onClose, isOpen }) => {
  const [width, setWidth] = useState(380);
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
      const newWidth = Math.min(Math.max(startWidth.current + dx, 280), 800);
      setWidth(newWidth);
    };

    const handleMouseUp = () => {
      isResizing.current = false;
    };

    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', handleMouseUp);
    };
  }, []);

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const panelClasses = `side-panel ${isOpen ? 'open' : ''}`;
  const fields = node?.tableMetadata?.fields || [];

  return (
    <div className={panelClasses} style={{ width: `${width}px` }}>
      <div className="resize-handle" onMouseDown={handleResizeMouseDown} />

      {isOpen && node && (
        <>
          <div className="panel-header">
            <h2 className="panel-title">Node Details</h2>
            <button onClick={onClose} className="close-button">×</button>
          </div>

          <div className="panel-content">
            <div className="field">
              <label className="field-label">Name</label>
              <p className="field-value">{node.label}</p>
            </div>

            <div className="field">
              <label className="field-label">Type</label>
              <span className={`type-badge ${node.type.toLowerCase()}`}>{node.type}</span>
            </div>

            <div className="field">
              <label className="field-label">Description</label>
              <p className="field-value">{node.description || 'No description available'}</p>
            </div>

            <div className="field">
              <label className="field-label">Last Run Time</label>
              <p className="field-value">
                {node.lastRunTime ? formatDate(node.lastRunTime) : 'Never'}
              </p>
            </div>

            <div className="field">
              <label className="field-label">ID</label>
              <p className="field-value field-id">{node.id}</p>
            </div>

            {fields.length > 0 && (
              <div className="field">
                <label className="field-label">Columns ({fields.length})</label>
                <div className="columns-table-wrapper">
                  <table className="columns-table">
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Type</th>
                        <th>Key</th>
                      </tr>
                    </thead>
                    <tbody>
                      {fields.map((field, index) => (
                        <tr key={index} className={field.isPrimary ? 'primary-row' : ''}>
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
        </>
      )}
    </div>
  );
};

export default SidePanel;
