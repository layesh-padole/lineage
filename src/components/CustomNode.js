import React, { useState } from 'react';
import { Handle, Position } from 'reactflow';

const CustomNode = ({ data, selected, className }) => {
  const [isExpanded, setIsExpanded] = useState(false);
  const isDataset = data.type === 'Dataset';
  const searchHighlighted = className && className.includes('ring');
  
  const nodeClasses = [
    'table-node',
    isDataset ? 'dataset' : 'job',
    selected ? 'selected' : '',
    searchHighlighted ? 'highlighted' : ''
  ].filter(Boolean).join(' ');

  const toggleExpansion = (e) => {
    e.stopPropagation();
    setIsExpanded(!isExpanded);
  };

  const handleColumnClick = (field, e) => {
    e.stopPropagation();
    // Trigger column highlighting for lineage tracing
    if (data.onColumnClick) {
      data.onColumnClick(field, data.id);
    }
  };

  const getFieldIcon = (field) => {
    return '📋';
  };

  const tableMetadata = data.tableMetadata || {};
  const fields = tableMetadata.fields || [];
  const displayFields = isExpanded ? fields : fields.slice(0, 5);
  const hasMoreFields = fields.length > 5;

  return (
    <div className={nodeClasses}>
      {/* Hidden handles for edge rendering only - not interactive */}
      <Handle 
        type="target" 
        position={Position.Top} 
        id="top"
        style={{ 
          opacity: 0,
          pointerEvents: 'none',
          width: 1,
          height: 1
        }} 
      />
      <Handle 
        type="source" 
        position={Position.Bottom} 
        id="bottom"
        style={{ 
          opacity: 0,
          pointerEvents: 'none',
          width: 1,
          height: 1
        }} 
      />
      
      {/* Header */}
      <div className="table-header">
        <div className="table-title-row">
          <div className="table-status">
            <span className="table-icon">📋</span>
            <span className="table-name">{data.label}</span>
          </div>
          <button className="expand-toggle" onClick={toggleExpansion}>
            {isExpanded ? '−' : '+'}
          </button>
        </div>
        
        <div className="table-meta">
          <span className="table-type">{data.type}</span>
        </div>
      </div>

      {/* Field Count */}
      <div className="field-count">
        {tableMetadata.totalFields || 0} columns{' '}
        <span className="field-count-icon">{isExpanded ? '▲' : '▼'}</span>
      </div>

      {/* Fields List */}
      {isExpanded && (
        <div className="fields-list">
          {fields.map((field, index) => (
            <div 
              key={index} 
              className={`field-item ${field.isPrimary ? 'primary-key' : ''} ${
                data.highlightedColumns?.includes(field.name) ? 'highlighted-column' : ''
              }`}
              onClick={(e) => handleColumnClick(field, e)}
            >
              <span className="field-icon">{getFieldIcon(field)}</span>
              <span className="field-name">{field.name}</span>
              <span className="field-type">{field.type}</span>
            </div>
          ))}
        </div>
      )}

      {!isExpanded && (
        <div className="collapsed-fields">
          {displayFields.slice(0, 3).map((field, index) => (
            <div 
              key={index} 
              className={`field-item-collapsed ${
                data.highlightedColumns?.includes(field.name) ? 'highlighted-column' : ''
              }`}
              onClick={(e) => handleColumnClick(field, e)}
            >
              <span className="field-icon">{getFieldIcon(field)}</span>
              <span className="field-name">{field.name}</span>
            </div>
          ))}
          {hasMoreFields && (
            <div className="more-fields-indicator">
              +{fields.length - 3} more columns
            </div>
          )}
        </div>
      )}

      {/* Additional Parameters */}
      {isExpanded && (
        <div className="additional-parameters">
          <div className="parameter-section-title">Parameters</div>
          {tableMetadata.lineNumber && (
            <div className="parameter-item">
              <span className="parameter-label">Line Numbers:</span>
              <span className="parameter-value">{tableMetadata.lineNumber}</span>
            </div>
          )}
          {tableMetadata.dataQuality && (
            <div className="parameter-item">
              <span className="parameter-label">Data Quality:</span>
              <span className="parameter-value">{tableMetadata.dataQuality}</span>
            </div>
          )}
          {tableMetadata.lastUpdated && (
            <div className="parameter-item">
              <span className="parameter-label">Last Updated:</span>
              <span className="parameter-value">{tableMetadata.lastUpdated}</span>
            </div>
          )}
        </div>
      )}

      {/* Observations */}
      {tableMetadata.observations && (
        <div className="observations">
          {tableMetadata.observations}
        </div>
      )}
    </div>
  );
};

export default CustomNode;