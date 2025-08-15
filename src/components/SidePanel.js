import React from 'react';

const SidePanel = ({ node, onClose, isOpen }) => {
  if (!isOpen || !node) return null;

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  const panelClasses = `side-panel ${isOpen ? 'open' : ''}`;
  const badgeClass = `type-badge ${node.type.toLowerCase()}`;

  return (
    <div className={panelClasses}>
      <div className="panel-header">
        <h2 className="panel-title">Node Details</h2>
        <button onClick={onClose} className="close-button">
          ×
        </button>
      </div>

      <div className="panel-content">
        <div className="field">
          <label className="field-label">Name</label>
          <p className="field-value">{node.label}</p>
        </div>

        <div className="field">
          <label className="field-label">Type</label>
          <span className={badgeClass}>{node.type}</span>
        </div>

        <div className="field">
          <label className="field-label">Description</label>
          <p className="field-value">
            {node.description || 'No description available'}
          </p>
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
      </div>
    </div>
  );
};

export default SidePanel;