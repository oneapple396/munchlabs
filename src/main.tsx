import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './app/setup';
import '@fontsource-variable/outfit';
import '@fontsource-variable/plus-jakarta-sans';
import './styles/tokens.css';
import './styles/base.css';
import './styles/pages.css';
import './styles/learn.css';
import './styles/path.css';
import './styles/game.css';
import './styles/cafe.css';
import './styles/cafe-scene.css';
import './styles/blaster.css';
import './styles/blaster-space.css';
import './styles/grocery.css';
import './styles/grocery-store.css';
import './styles/system.css';
import './styles/checkpoint.css';
import './styles/identity.css';
import './styles/vibrant.css';
import './styles/howto.css';
import './styles/kitchen-fx.css';
import './styles/cafe-depth.css';
import './styles/anatomy.css';
import './styles/chest.css';
import './styles/kitchen.css';
import './styles/ai.css';
import './styles/quest.css';
import './styles/story.css';
import './styles/nav.css';
import { App } from './app/App';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
