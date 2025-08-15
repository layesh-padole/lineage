import React from 'react';

const Controls = ({ onZoomIn, onZoomOut, onFitView, onReset }) => {
  return (
    <div className="controls">
      <button onClick={onZoomIn} className="control-button" title="Zoom In">
        🔍+
      </button>
      
      <button onClick={onZoomOut} className="control-button" title="Zoom Out">
        🔍-
      </button>
      
      <button onClick={onFitView} className="control-button" title="Fit View">
        💬
      </button>
      
      <button onClick={onReset} className="reset-button" title="Reset View">
        Reset
      </button>
    </div>
  );
};

export default Controls;