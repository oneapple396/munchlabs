import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './app/setup';
import '@fontsource-variable/fredoka';
import '@fontsource-variable/nunito';
import './styles/tokens.css';
import './styles/base.css';
import './styles/pages.css';
import './styles/learn.css';
import './styles/path.css';
import './styles/game.css';
import './styles/cafe.css';
import './styles/blaster.css';
import './styles/grocery.css';
import { App } from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
