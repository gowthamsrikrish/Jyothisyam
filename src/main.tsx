import React from 'react';
import ReactDOM from 'react-dom/client';
import { Capacitor } from '@capacitor/core';
import App from './App';
import './index.css';

// Native Capacitor apps already bundle all assets offline inside the APK.
// A Service Worker inside WebView caches stale index.html across APK updates, causing a blank white screen!
if ('serviceWorker' in navigator) {
  if (Capacitor.isNativePlatform()) {
    // Actively purge any Service Worker & CacheStorage left behind by v1.0
    navigator.serviceWorker.getRegistrations().then((regs) => {
      regs.forEach((r) => r.unregister().catch(() => {}));
    }).catch(() => {});
    if ('caches' in window) {
      caches.keys().then((keys) => {
        keys.forEach((k) => caches.delete(k).catch(() => {}));
      }).catch(() => {});
    }
  } else if (import.meta.env.PROD) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  }
}

class AppErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; message: string }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, message: error?.message || 'Unexpected rendering error' };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: 24, fontFamily: 'system-ui, sans-serif', maxWidth: 420, margin: '48px auto', textAlign: 'center' }}>
          <h2 style={{ color: '#7C2D12', marginBottom: 8 }}>JyotishSutra Recovery</h2>
          <p style={{ fontSize: 13, color: '#6b5344', marginBottom: 16 }}>
            Something went wrong while loading the screen:
          </p>
          <pre style={{ fontSize: 11, background: '#f2e8d5', padding: 10, borderRadius: 8, overflowX: 'auto', marginBottom: 16 }}>
            {this.state.message}
          </pre>
          <button
            type="button"
            onClick={() => {
              if ('caches' in window) {
                caches.keys().then((ks) => ks.forEach((k) => caches.delete(k)));
              }
              window.location.reload();
            }}
            style={{ background: '#7C2D12', color: '#fff', border: 'none', padding: '10px 20px', borderRadius: 10, fontWeight: 700, marginRight: 8 }}
          >
            Reload App
          </button>
          <button
            type="button"
            onClick={() => {
              localStorage.removeItem('jyotishsutra_prefs_v1');
              window.location.reload();
            }}
            style={{ background: '#fff', color: '#7C2D12', border: '1px solid #7C2D12', padding: '10px 16px', borderRadius: 10, fontWeight: 700 }}
          >
            Reset Settings
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AppErrorBoundary>
      <App />
    </AppErrorBoundary>
  </React.StrictMode>,
);
