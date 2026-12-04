import './app.css';
import { mount } from 'svelte';
import App from './App.svelte';
import { applyClientLanguageRedirect } from './lib/i18n/client-redirect';

const target = document.getElementById('app')!;
const placeholder = document.getElementById('app-placeholder');

// Skip mounting when a language redirect is underway (avoids a flash of English UI).
const redirecting = applyClientLanguageRedirect();
const app = redirecting ? null : mount(App, { target });

// bfcache restores skip module re-execution; re-check so a returning visitor still lands on their language.
window.addEventListener('pageshow', (e) => { if (e.persisted) applyClientLanguageRedirect(); });

if (!redirecting && placeholder && placeholder.parentNode) {
  requestAnimationFrame(() => {
    placeholder.style.visibility = 'hidden';
    placeholder.style.pointerEvents = 'none';
    requestAnimationFrame(() => {
      placeholder.remove();
    });
  });
}

export default app;
