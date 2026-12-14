import {createRoot} from 'react-dom/client';
import '@fontsource/bricolage-grotesque/latin-500.css';
import '@fontsource/bricolage-grotesque/latin-600.css';
import '@fontsource/bricolage-grotesque/latin-700.css';
import '@fontsource/dm-sans/latin-400.css';
import '@fontsource/dm-sans/latin-500.css';
import '@fontsource/dm-sans/latin-600.css';
import '@fontsource/jetbrains-mono/latin-400.css';
import '@fontsource/jetbrains-mono/latin-500.css';
import App from './App.tsx';
import { ErrorBoundary } from './components/ErrorBoundary';
import { isTauri } from './utils/platform';
import './index.css';

async function registerServiceWorkerSafely(): Promise<void> {
  if (!import.meta.env.PROD || isTauri() || typeof window === 'undefined') {
    return;
  }
  if (!('serviceWorker' in navigator)) {
    return;
  }

  const baseUrl = import.meta.env.BASE_URL || '/';
  const swUrl = `${baseUrl.endsWith('/') ? baseUrl : `${baseUrl}/`}sw.js`;

  try {
    const response = await fetch(swUrl, {
      method: 'HEAD',
      redirect: 'manual',
      credentials: 'same-origin',
    });

    if (!response.ok || response.redirected || response.type === 'opaqueredirect') {
      return;
    }

    await navigator.serviceWorker.register(swUrl, { scope: baseUrl });
  } catch {
    // Abaikan kegagalan registrasi Service Worker di lingkungan proxy/sandbox
  }
}

if (typeof window !== 'undefined' && import.meta.env.PROD) {
  window.addEventListener('load', () => {
    void registerServiceWorkerSafely();
  });
}

createRoot(document.getElementById('root')!).render(
  <ErrorBoundary>
    <App />
  </ErrorBoundary>
);
