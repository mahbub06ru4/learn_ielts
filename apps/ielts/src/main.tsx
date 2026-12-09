import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { HashRouter } from 'react-router-dom';
import { StoreProvider } from '@/lib/store';
import { App } from '@/app/App';
import './index.css';

createRoot(document.getElementById('root')!).render(<StrictMode><HashRouter><StoreProvider><App /></StoreProvider></HashRouter></StrictMode>);
void import('./fonts.css');
