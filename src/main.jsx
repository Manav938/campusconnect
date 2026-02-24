import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { ErrorBoundary } from './components/ErrorBoundary'
import './index.css'

// Lazy load App to catch Firebase init errors (which happen at import time)
async function init() {
  try {
    const { default: App } = await import('./App.jsx')
    createRoot(document.getElementById('root')).render(
      <StrictMode>
        <ErrorBoundary>
          <App />
        </ErrorBoundary>
      </StrictMode>
    )
  } catch (err) {
    document.getElementById('root').innerHTML = `
      <div style="min-height:100vh;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:24px;font-family:system-ui;background:#F9FAFB;">
        <h1 style="font-size:1.25rem;font-weight:bold;color:#111827;margin-bottom:8px;">Setup required</h1>
        <pre style="font-size:0.875rem;color:#EF4444;background:white;padding:16px;border-radius:8px;max-width:600px;overflow:auto;">${String(err?.message || err)}</pre>
        <p style="font-size:0.875rem;color:#6B7280;margin:16px 0;text-align:center;">Create <code style="background:#E5E7EB;padding:2px 6px;border-radius:4px;">.env.local</code> from <code style="background:#E5E7EB;padding:2px 6px;border-radius:4px;">.env.example</code> and add your Firebase config.</p>
        <button onclick="location.reload()" style="padding:8px 16px;background:#1A56DB;color:white;border:none;border-radius:8px;cursor:pointer;">Reload</button>
      </div>
    `
  }
}
init()
