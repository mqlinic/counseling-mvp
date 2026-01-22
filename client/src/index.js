import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css';
import App from './App';
import { StripeProvider } from './contexts/StripeContext';

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <StripeProvider>
      <App />
    </StripeProvider>
  </React.StrictMode>
); 