import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { StoreProvider } from '@/lib/store';
import { App } from '@/app/App';
import './index.css';

createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><StoreProvider><App /></StoreProvider></HashRouter></StrictMode>);
void import('./fonts.css');

if ('serviceWorker' in navigator && import.meta.env.PROD) window.addEventListener('load', () => { void navigator.serviceWorker.register(`${import.meta.env.BASE_URL}sw.js`).catch(() => undefined); });
