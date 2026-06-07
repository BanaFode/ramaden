import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App.jsx';
import './index.css';
import { AuthProvider } from './context/AuthContext.jsx';
import { SocketProvider } from './context/SocketContext.jsx';

// Point d'entrée de l'application React
createRoot(document.getElementById('root')).render(
  // StrictMode active des vérifications supplémentaires et des avertissements pour les problèmes potentiels dans l'application
  <StrictMode>
    <AuthProvider>
      <SocketProvider>
        <App /> {/* Le composant racine de l'application */}
      </SocketProvider>
    </AuthProvider>
  </StrictMode>,
);