import React from 'react';
import { Handle, Position } from 'reactflow';
import { EXTRA_OPTIONS } from './AddMetadataModal';

const STATUS_CONFIG = {
  error:   { color: '#e67e7e', label: 'Error' },
  note:    { color: '#7eb9e6', label: 'Note' },
  warning: { color: '#e6be7e', label: 'Warning' },
};

const CustomNode = ({ data, selected }) => {
  const isDataset = data.type === 'Dataset';

  const nodeClasses = [
    'table-node',
    isDataset ? 'dataset' : 'job',
    selected ? 'selected' : '',
    data.isSearchMatch ? 'highlighted' : '',
  ].filter(Boolean).join(' ');

  const tableMetadata = data.tableMetadata || {};
  const statusKey = tableMetadata.status || 'note';
  const statusConfig = STATUS_CONFIG[statusKey] || STATUS_CONFIG.note;

  const extraFields = data.extraFields || [];

  const getExtraValue = (key) => {
    switch (key) {
      case 'dataQuality':  return tableMetadata.dataQuality;
      case 'lastUpdated':  return tableMetadata.lastUpdated;
      case 'description':  return data.description;
      case 'lastRunTime':
        return data.lastRunTime
          ? new Date(data.lastRunTime).toLocaleString()
          : null;
      default: return null;
    }
  };

  const hasMoreToAdd = EXTRA_OPTIONS.some((opt) => !extraFields.includes(opt.key));

  const handleAddClick = (e) => {
    e.stopPropagation();
    if (data.onOpenAddMetadata) data.onOpenAddMetadata(data.id);
  };

  return (
    <div className={nodeClasses}>
      <Handle type="target" position={Position.Top} id="top"
        style={{ opacity: 0, pointerEvents: 'none', width: 1, height: 1 }} />
      <Handle type="source" position={Position.Bottom} id="bottom"
        style={{ opacity: 0, pointerEvents: 'none', width: 1, height: 1 }} />

      {/* Header */}
      <div className={`table-header ${isDataset ? 'header-dataset' : 'header-job'}`}>
        <div className="table-status">
          <span className="table-icon">📋</span>
          <span className="table-name">{data.label}</span>
        </div>
        <div className="table-meta">
          <span className="table-type">{data.type}</span>
        </div>
      </div>

      {/* Status bar */}
      <div className="status-bar" style={{ backgroundColor: statusConfig.color }}>
        {statusConfig.label}
      </div>

      {/* Metadata rows */}
      <div className="meta-rows">
        <div className="meta-row">
          <span className="meta-label">Library name</span>
          <span className="meta-value">{tableMetadata.libraryName || '—'}</span>
        </div>
        <div className="meta-row">
          <span className="meta-label">Macro name</span>
          <span className="meta-value">{tableMetadata.macroName || '—'}</span>
        </div>
        <div className="meta-row">
          <span className="meta-label">Rows</span>
          <span className="meta-value">{tableMetadata.observations || '—'}</span>
        </div>
        <div className="meta-row">
          <span className="meta-label">Columns</span>
          <span className="meta-value">{tableMetadata.totalFields || '—'}</span>
        </div>
        <div className="meta-row">
          <span className="meta-label">Line Number</span>
          <span className="meta-value">{tableMetadata.lineNumber || '—'}</span>
        </div>
        <div className="meta-row">
          <span className="meta-label">Status</span>
          <span className="meta-value" style={{ color: statusConfig.color, fontWeight: 600 }}>
            {statusConfig.label}
          </span>
        </div>

        {extraFields.map((key) => {
          const opt = EXTRA_OPTIONS.find((o) => o.key === key);
          const val = getExtraValue(key);
          if (!opt || !val) return null;
          return (
            <div key={key} className="meta-row extra-row">
              <span className="meta-label">{opt.label}</span>
              <span className="meta-value">{val}</span>
            </div>
          );
        })}
      </div>

      {hasMoreToAdd && (
        <button className="add-metadata-btn" onClick={handleAddClick}>
          + Add More Metadata
        </button>
      )}
    </div>
  );
};

export default CustomNode;
