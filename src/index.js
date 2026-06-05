import React from 'react';
import ReactDOM from 'react-dom/client';
import { ReactFlowProvider } from 'reactflow';
import './index.css';
import App from './App';
import reportWebVitals from './reportWebVitals';

const roots = new Map();

function mount(container) {
  const el = typeof container === 'string' ? document.getElementById(container) : container;
  if (!el) {
    console.error('[LineageWidget] Container not found:', container);
    return;
  }
  el.style.overflow = 'hidden';
  const root = ReactDOM.createRoot(el);
  root.render(
    <React.StrictMode>
      <ReactFlowProvider>
        <App />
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

// Auto-mount when used as a standalone app
const rootEl = document.getElementById('root');
if (rootEl) {
  mount(rootEl);
  reportWebVitals();
}
