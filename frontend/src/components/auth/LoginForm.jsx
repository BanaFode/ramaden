import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth'; // Chemin d'importation mis à jour
import api from '@/utils/api'; // Importation de l'instance Axios configurée

// Importation des hooks React pour la gestion des états et des effets
// useState pour gérer les états locaux du formulaire
// useEffect pour gérer les effets de bord comme la redirection après connexion

/**
 * @component LoginForm
 * @description Composant de formulaire pour la connexion des utilisateurs.
 * Gère l'authentification et la redirection après connexion réussie.
 */
const LoginForm = () => {
   // États pour les champs du formulaire
   const [email, setEmail] = useState(''); // État pour stocker l'email saisi par l'utilisateur
   const [password, setPassword] = useState(''); // État pour stocker le mot de passe saisi par l'utilisateur
   // États pour les messages d'erreur et de succès
   const [error, setError] = useState(''); // État pour afficher les messages d'erreur
   const [success, setSuccess] = useState(''); // État pour afficher les messages de succès
   // Hook pour la navigation
   const navigate = useNavigate(); // Hook React Router pour la navigation programmatique
   // Utilisation du hook useAuth pour accéder aux fonctions de connexion et à l'état de l'utilisateur
   const { login, user, loading } = useAuth(); // Récupération des fonctions et états depuis le contexte d'authentification

   // États locaux pour gérer les données du formulaire de connexion
   // email et password stockent les valeurs saisies par l'utilisateur
   // error et success gèrent les messages de feedback pour l'utilisateur
   // navigate permet de rediriger l'utilisateur après connexion
   // login est la fonction d'authentification, user contient les infos utilisateur, loading indique l'état de chargement

   // Fonction pour gérer la soumission du formulaire de connexion

   // Effet de bord pour la redirection après authentification
   useEffect(() => {
      // Redirige uniquement si le chargement est terminé et que l'utilisateur est défini
      if (!loading && user) {
         if (user.role === 'admin') {
            navigate('/admin');
         } else {
            navigate('/mes-annonces');
         }
      }
   }, [user, loading, navigate]); // Dépendances de l'effet

   /**
    * @function handleSubmit
    * @description Gère la soumission du formulaire de connexion.
    * @param {Object} e - L'événement de soumission.
    */
   const handleSubmit = async (e) => {
      e.preventDefault();
      setSuccess('');

      try {
         // Envoi des informations de connexion à l'API
         const response = await api.post('/auth/login', {
            email,
            password,
         });
         setSuccess('Connexion réussie !');

         // Appelle la fonction de connexion du contexte d'authentification pour mettre à jour l'état global
         login(
            response.data.token,
            response.data.userId,
            response.data.role,
            response.data.verifie
         );

         // La redirection est maintenant gérée par l'effet de bord après la mise à jour du contexte d'authentification
         // Réinitialisation des champs du formulaire
         setEmail('');
         setPassword('');
      } catch (err) {
         const errorMessage =
            err.response?.data?.message ||
            err.message ||
            'Une erreur est survenue. Veuillez réessayer.';
         setError(errorMessage);
         setTimeout(() => {
            setError('');
         }, 5000); // Efface erreur apres 5 seconde
      }
   };

   return (
      <div className="bg-slate-900/95 border border-white/10 p-8 rounded-3xl shadow-[0_25px_80px_rgba(15,23,42,0.45)] max-w-sm w-full">
         <h2 className="text-center text-3xl font-bold text-white mb-8">
            Connexion
         </h2>
         <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
               <div
                  className="bg-red-500/10 border border-red-400/40 text-red-200 px-4 py-3 rounded relative transition-opacity duration-500 ease-in-out opacity-100"
                  role="alert">
                  <strong className="font-bold">Erreur:</strong>
                  <span className="block sm:inline"> {error}</span>
               </div>
            )}
            {success && (
               <div
                  className="bg-emerald-500/10 border border-emerald-400/40 text-emerald-200 px-4 py-3 rounded relative"
                  role="alert">
                  <strong className="font-bold">Succès:</strong>
                  <span className="block sm:inline"> {success}</span>
               </div>
            )}
            <div>
               <label
                  htmlFor="email"
                  className="block text-sm font-medium text-slate-200 mb-1">
                  Adresse Email
               </label>
               <input
                  type="email"
                  id="email"
                  name="email"
                  placeholder="votre.email@exemple.com"
                  className="w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-300 transition-colors bg-slate-950 text-slate-100"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
               />
            </div>
            <div>
               <label
                  htmlFor="password"
                  className="block text-sm font-medium text-slate-200 mb-1">
                  Mot de passe
               </label>
               <input
                  type="password"
                  id="password"
                  name="password"
                  placeholder="Mot de passe"
                  className="bg-slate-950 w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-300 transition-colors text-slate-100"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
               />
            </div>
            <button
               type="submit"
               className="w-full text-white py-3 px-4 rounded-lg font-medium transition-all duration-300 transform hover:scale-105 inline-block bg-gradient-to-r from-emerald-400 to-cyan-500 hover:from-emerald-500 hover:to-cyan-600">
               Se connecter
            </button>
            <div className="text-center flex flex-col space-y-2">
               <p className="text-sm text-slate-400">
                  Vous n'avez pas de compte?{' '}
                  <Link
                     to="/register"
                     className="font-medium text-emerald-300 hover:text-emerald-200">
                     Inscrivez-vous
                  </Link>
               </p>
               <Link
                  to="/demande-reinitialisation-mdp"
                  className="text-sm font-medium text-emerald-300 hover:text-emerald-200">
                  Mot de passe oublié ?
               </Link>
            </div>
         </form>
      </div>
   );
};
export default LoginForm;
