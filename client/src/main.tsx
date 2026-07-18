import * as React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Set Turkish locale for proper date/number formatting
document.documentElement.lang = 'tr-TR';
document.documentElement.setAttribute('xml:lang', 'tr-TR');

// Service Worker registration
if ('serviceWorker' in navigator) {
  if (import.meta.env.DEV) {
    // Dev: unregister any existing service workers to prevent reload loops
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => {
        registration.unregister();
      });
    });

    // Also clear all caches
    if ('caches' in window) {
      caches.keys().then((cacheNames) => {
        cacheNames.forEach((cacheName) => {
          caches.delete(cacheName);
        });
      });
    }
  } else {
    // Production: register service worker for offline support & push notifications
    navigator.serviceWorker.register('/sw.js');
  }
}

createRoot(document.getElementById('root')!).render(<App />);
