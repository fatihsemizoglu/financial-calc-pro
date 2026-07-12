import * as React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

// Set Turkish locale for proper date/number formatting
document.documentElement.lang = 'tr-TR';
document.documentElement.setAttribute('xml:lang', 'tr-TR');

// Disable Service Worker completely in development to prevent reload loops
if (import.meta.env.DEV) {
  // Unregister any existing service workers
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.getRegistrations().then((registrations) => {
      registrations.forEach((registration) => {
        console.log('🧹 Unregistering existing Service Worker:', registration.scope);
        registration.unregister();
      });
    });

    // Also clear all caches
    if ('caches' in window) {
      caches.keys().then((cacheNames) => {
        cacheNames.forEach((cacheName) => {
          console.log('🧹 Deleting cache:', cacheName);
          caches.delete(cacheName);
        });
      });
    }
  }
}

createRoot(document.getElementById('root')!).render(<App />);
