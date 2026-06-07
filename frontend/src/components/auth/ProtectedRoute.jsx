import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth'; // Chemin d'importation mis à jour

/**
 * @component ProtectedRoute
 * @description Composant de route protégée qui contrôle l'accès en fonction de l'authentification
 * et du rôle de l'utilisateur. Redirige l'utilisateur s'il n'est pas autorisé.
 * @param {Object} props - Les propriétés du composant.
 * @param {React.ReactNode} props.children - Les composants enfants à rendre si l'accès est autorisé.
 * @param {boolean} [props.adminOnly=false] - Si vrai, seuls les administrateurs peuvent accéder à cette route.
 */
const ProtectedRoute = ({ children, adminOnly = false }) => {
   // Utilisation du hook useAuth pour obtenir l'état d'authentification, l'utilisateur et l'état de chargement
   const { isAuthenticated, user, loading } = useAuth();

   // Tant que l'état auth n'est pas prêt, on évite tout redirect (flicker)
   if (loading) {
      return <div>Chargement de l'authentification...</div>;
   }

   // Si l'utilisateur n'est pas authentifié, redirige vers la page de connexion
   if (!isAuthenticated) {
      return <Navigate to="/login" replace />;
   }

   // Si la route est réservée aux administrateurs et que l'utilisateur n'est pas un admin, redirige vers la page d'accueil
   // Note: on attend explicitement que user existe pour éviter les états transitoires
   if (adminOnly && (!user || user.role !== 'admin')) {
      return <Navigate to="/" replace />;
   }

   // Si toutes les conditions sont remplies, rend les composants enfants (accès autorisé)
   return children;
};

export default ProtectedRoute;
