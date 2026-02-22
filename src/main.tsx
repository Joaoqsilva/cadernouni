import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'

// Error boundary for the entire app
const rootElement = document.getElementById('root');
if (rootElement) {
    try {
        const root = ReactDOM.createRoot(rootElement);
        root.render(
            <React.StrictMode>
                <App />
            </React.StrictMode>,
        );
    } catch (err) {
        console.error('Fatal render error:', err);
        rootElement.innerHTML = `<div style="color:white;background:#1a1410;height:100vh;display:flex;align-items:center;justify-content:center;font-family:sans-serif;"><div><h1>Erro ao carregar</h1><pre>${err}</pre></div></div>`;
    }
} else {
    console.error('Root element not found');
}
