import React, { useState, useEffect } from 'react';
import { jwtDecode } from 'jwt-decode';

import { AuthContext } from './AuthContextDefinition';

/**
 * @component AuthProvider
 * @description Fournit le contexte d'authentification à toute l'application.
 * Gère l'état de l'utilisateur (connecté/déconnecté, rôle, etc.) et les fonctions de connexion/déconnexion.
 */
export const AuthProvider = ({ children }) => {
  // États pour stocker les informations de l'utilisateur et l'état de chargement
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null); 

  // Dérive l'état d'authentification directement de l'objet utilisateur
  console.log('AuthContext: objet utilisateur pour le calcul de isAuthenticated:', user);
  const isAuthenticated = !!user; // `true` si `user` n'est pas null ou undefined, sinon `false`

  // Effet de bord pour initialiser l'état d'authentification au chargement de l'application
  useEffect(() => {
    console.log('AuthProvider useEffect: Starting authentication check.');
    try {
      const token = localStorage.getItem('token');
      console.log('AuthProvider useEffect: Token from localStorage:', token ? 'present' : 'not present');

      if (token) {
        try {
          const decodedToken = jwtDecode(token);
          console.log('AuthProvider useEffect: Decoded token:', decodedToken);

          // Vérifie si le jeton a expiré
          const isTokenExpired = decodedToken.exp * 1000 < Date.now();
          console.log('AuthProvider useEffect: Is token expired?', isTokenExpired);

          if (!isTokenExpired) {
            // Si le jeton est valide et non expiré, définit l'utilisateur à partir du localStorage
            const userId = localStorage.getItem('userId');
            const role = localStorage.getItem('role');
            const verifie = localStorage.getItem('verifie') === 'true';
            setUser({ id: userId, role, verifie, token });
            console.log('AuthProvider useEffect: User set:', { id: userId, role, verifie, token });
          } else {
            // Si le jeton est expiré, efface le localStorage et déconnecte l'utilisateur
            console.log('AuthProvider useEffect: Token expired. Clearing localStorage.');
            localStorage.clear();
            setUser(null);
          }
        } catch (decodeError) {
          // Gère les erreurs de décodage ou de jeton invalide
          console.error('AuthProvider useEffect: Token decoding or invalid token error:', decodeError);
          setError('Erreur lors du décodage du jeton. Veuillez vous reconnecter.'); // Set error state
          localStorage.clear();
          setUser(null);
        }
      } else {
        // Si aucun jeton n'est trouvé, l'utilisateur n'est pas connecté
        console.log('AuthProvider useEffect: No token found. User not authenticated.');
        setUser(null);
      }
    } catch (initialError) {
      console.error('AuthProvider useEffect: Unexpected error during initial authentication check:', initialError);
      setError('Une erreur inattendue est survenue lors du chargement de l\'authentification.'); // Set error state
      setUser(null);
    } finally {
      setLoading(false); // Le chargement est terminé
      console.log('AuthProvider useEffect: Loading finished. setLoading(false).');
    }
  }, []); // Le tableau de dépendances vide assure que cet effet ne s'exécute qu'une seule fois au montage

  /**
   * @function login
   * @description Fonction de connexion : stocke le jeton et les informations utilisateur dans le localStorage et met à jour l'état.
   * @param {string} token - Le jeton JWT reçu du serveur.
   * @param {string} userId - L'ID de l'utilisateur.
   * @param {string} role - Le rôle de l'utilisateur.
   * @param {boolean} verifie - L'état de vérification de l'utilisateur.
   */
  const login = (token, userId, role, verifie) => {
    localStorage.setItem('token', token);
    localStorage.setItem('userId', userId);
    localStorage.setItem('role', role);
    localStorage.setItem('verifie', verifie);
    setUser({ id: userId, role, verifie, token });
    setError(null); 
  };

  /**
   * @function logout
   * @description Fonction de déconnexion : efface le localStorage et réinitialise l\'état de l\'utilisateur.
   */
  const logout = () => {
    localStorage.clear();
    setUser(null);
    setError(null); 
  };

  return (
    // Fournit les valeurs du contexte aux composants enfants
    <AuthContext.Provider value={{ user, setUser, isAuthenticated, loading, login, logout, error }}>
      {children}
    </AuthContext.Provider>
  );
};