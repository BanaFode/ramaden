import { useContext } from 'react';
import { AuthContext } from '@/context/AuthContextDefinition'; // Chemin d'importation mis à jour

/**
 * @function useAuth
 * @description Hook personnalisé pour accéder facilement au contexte d'authentification.
 * Permet aux composants fonctionnels de consommer les valeurs (utilisateur, état d'authentification, fonctions login/logout) fournies par AuthContext.
 * @returns {Object} L'objet de contexte d'authentification.
 */
export const useAuth = () => {
  return useContext(AuthContext);
};