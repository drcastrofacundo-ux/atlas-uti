import React from 'react';
import ReactDOM from 'react-dom/client';
import 'katex/dist/katex.min.css';
import './styles/tokens.css';
import './styles/global.css';
import './styles/visuales.css';
import { App } from './App';
import { VisualesProvider } from './visuales/VisualesContext';
import { visuales } from './data/generated/atlas-bindings';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <VisualesProvider visuales={visuales}>
      <App />
    </VisualesProvider>
  </React.StrictMode>
);
