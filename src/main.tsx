import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';

// Suppress benign WebSocket errors in the logs
if (typeof window !== 'undefined') {
  const isWebSocketError = (args: any[]) => {
    const msg = args.join(' ');
    return msg.includes('WebSocket') && (
      msg.includes('failed to connect') || 
      msg.includes('closed without opened') || 
      msg.includes('connection failed')
    );
  };

  const originalError = console.error;
  console.error = (...args) => {
    if (isWebSocketError(args)) return;
    originalError.apply(console, args);
  };

  const originalWarn = console.warn;
  console.warn = (...args) => {
    if (isWebSocketError(args)) return;
    originalWarn.apply(console, args);
  };

  window.addEventListener('unhandledrejection', (event) => {
    const message = event.reason?.message || (typeof event.reason === 'string' ? event.reason : '');
    if (message.includes('WebSocket') || event.reason?.name === 'WebSocketError') {
      event.preventDefault();
      event.stopPropagation();
    }
  }, true);
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
