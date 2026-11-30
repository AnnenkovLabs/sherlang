import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './theme.css';
import Lab from './Lab.jsx';

// ?offline keeps "Use my device" away from the public IP mirrors.
const allowNetwork = !new URLSearchParams(location.search).has('offline');

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Lab allowNetwork={allowNetwork} />
  </StrictMode>,
);
