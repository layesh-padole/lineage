import React, { useState } from 'react';

export const EXTRA_OPTIONS = [
  { key: 'dataQuality', label: 'Data Quality' },
  { key: 'lastUpdated', label: 'Last Updated' },
  { key: 'description', label: 'Description' },
  { key: 'lastRunTime', label: 'Last Run Time' },
];

const AddMetadataModal = ({ nodeId, nodeName, currentFields, onConfirm, onClose }) => {
  const available = EXTRA_OPTIONS.filter((opt) => !currentFields.includes(opt.key));
  const [selected, setSelected] = useState([]);
  const [applyToAll, setApplyToAll] = useState(false);

  const toggle = (key) => {
    setSelected((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleConfirm = () => {
    if (selected.length > 0) onConfirm(nodeId, selected, applyToAll);
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div>
            <h3 className="modal-title">Add Metadata Fields</h3>
            <p className="modal-subtitle">{applyToAll ? 'Applying to all nodes' : `Node: ${nodeName}`}</p>
          </div>
          <button className="modal-close-btn" onClick={onClose}>×</button>
        </div>

        <div className="modal-body">
          {available.length === 0 ? (
            <p className="modal-empty">All available fields are already added to this node.</p>
          ) : (
            <div className="modal-options">
              {available.map((opt) => (
                <label key={opt.key} className="modal-option">
                  <input
                    type="checkbox"
                    checked={selected.includes(opt.key)}
                    onChange={() => toggle(opt.key)}
                  />
                  <span>{opt.label}</span>
                </label>
              ))}
            </div>
          )}
        </div>

        <div className="modal-footer">
          <label className="apply-all-label">
            <input
              type="checkbox"
              checked={applyToAll}
              onChange={(e) => setApplyToAll(e.target.checked)}
            />
            <span>Apply to all nodes</span>
          </label>
          <div className="modal-actions">
            <button className="modal-btn-cancel" onClick={onClose}>Cancel</button>
            <button
              className="modal-btn-add"
              onClick={handleConfirm}
              disabled={selected.length === 0}
            >
              Add
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AddMetadataModal;
