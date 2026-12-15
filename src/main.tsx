import '@fontsource-variable/noto-sans-jp/wght.css';
import '@fontsource/yusei-magic/400.css';
import './shimana-ui/theme/themes.css';
import './shimana-ui/theme/global.css';
import './theme/sasshite.css';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './ui/App';

const root = document.getElementById('root');
if (root) createRoot(root).render(<StrictMode><App /></StrictMode>);
