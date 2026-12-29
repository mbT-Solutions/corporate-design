import { mount } from 'svelte';
import '@mbtdi/corporate-design-svelte/tokens.css';
import './app.css';
import { initTheme } from '@mbtdi/corporate-design-svelte/theme';
import { applyTypography } from './typography';
import App from './App.svelte';

initTheme();
applyTypography();
mount(App, { target: document.getElementById('app')! });
