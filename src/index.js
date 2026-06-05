import React from 'react';
import ReactDOM from 'react-dom/client';
import { ReactFlowProvider } from 'reactflow';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

const roots = new Map();

function mount(container, graphData) {
  const el = typeof container === 'string' ? document.getElementById(container) : container;
  if (!el) {
    console.error('[LineageWidget] Container not found:', container);
    return;
  }
  el.style.overflow = 'hidden';

  const existing = roots.get(el);
  if (existing) {
    // Re-render with new data if already mounted
    existing.render(
      <React.StrictMode>
        <ReactFlowProvider>
          <App graphData={graphData} />
        </ReactFlowProvider>
      </React.StrictMode>
    );
    return;
  }

  const root = ReactDOM.createRoot(el);
  root.render(
    <React.StrictMode>
      <ReactFlowProvider>
        <App graphData={graphData} />
      </ReactFlowProvider>
    </React.StrictMode>
  );
  roots.set(el, root);
}

function unmount(container) {
  const el = typeof container === 'string' ? document.getElementById(container) : container;
  const root = roots.get(el);
  if (root) {
    root.unmount();
    roots.delete(el);
  }
}

window.LineageWidget = { mount, unmount };

// Standalone dev mode — falls back to local data.js
const rootEl = document.getElementById('root');
if (rootEl) {
  import('./data').then(({ sampleData }) => {
    mount(rootEl, sampleData);
    reportWebVitals();
  });
}
