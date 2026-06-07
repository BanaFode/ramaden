import React, { useState } from 'react';
import api from '../utils/api';
import Header from '../components/layout/Header'; // Importation du Header
import { Link } from 'react-router-dom';

const DemandeReinitialisationMdpPage = () => {
   const [email, setEmail] = useState('');
   const [message, setMessage] = useState('');
   const [erreur, setErreur] = useState('');
   const [chargement, setChargement] = useState(false);

   const handleSubmit = async (e) => {
      e.preventDefault();
      setChargement(true);
      setMessage('');
      setErreur('');

      try {
         const reponse = await api.post('/auth/demande-reinitialisation-mdp', {
            email,
         });
         setMessage(reponse.data.message);
      } catch (error) {
         const messageErreur =
            error.response?.data?.message || "Une erreur s'est produite.";
         setErreur(messageErreur);
      } finally {
         setChargement(false);
      }
   };

   return (
      <div className="bg-slate-950 min-h-screen flex flex-col">
         <Header />
         <div className="flex-grow flex items-center justify-center p-4">
            <div className="bg-slate-900/95 border border-slate-800 p-8 rounded-3xl shadow-2xl max-w-sm w-full">
               <h2 className="text-center text-3xl font-bold text-slate-100 mb-4">
                  Mot de passe oublié
               </h2>
               <p className="text-center text-slate-400 mb-8">
                  Entrez votre e-mail pour recevoir un lien de réinitialisation.
               </p>
               <form onSubmit={handleSubmit} className="space-y-6">
                  {erreur && (
                     <div
                        className="bg-red-500/10 border border-red-500/40 text-red-200 px-4 py-3 rounded-xl relative"
                        role="alert">
                        <strong className="font-bold">Erreur:</strong>
                        <span className="block sm:inline"> {erreur}</span>
                     </div>
                  )}
                  {message && (
                     <div
                        className="bg-emerald-500/10 border border-emerald-500/40 text-emerald-200 px-4 py-3 rounded-xl relative"
                        role="alert">
                        <strong className="font-bold">Succès:</strong>
                        <span className="block sm:inline"> {message}</span>
                     </div>
                  )}
                  <div>
                     <label
                        htmlFor="email"
                        className="block text-sm font-medium text-slate-300 mb-1">
                        Adresse Email
                     </label>
                     <input
                        type="email"
                        id="email"
                        name="email"
                        placeholder="votre.email@exemple.com"
                        className="w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-colors bg-slate-950 text-slate-100"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        required
                     />
                  </div>
                  <button
                     type="submit"
                     disabled={chargement}
                     className="w-full text-slate-950 py-3 px-4 rounded-lg font-bold
                       transition-all duration-300 transform hover:scale-105
                       bg-gradient-to-r from-emerald-400 to-cyan-500 hover:from-emerald-500 hover:to-cyan-600 disabled:opacity-50 shadow-lg shadow-emerald-500/20">
                     {chargement ? 'Envoi en cours...' : 'Envoyer le lien'}
                  </button>
                  <div className="text-center mt-4">
                     <Link
                        to="/login"
                        className="text-sm font-medium text-emerald-400 hover:text-emerald-300">
                        Retour à la connexion
                     </Link>
                  </div>
               </form>
            </div>
         </div>
      </div>
   );
};

export default DemandeReinitialisationMdpPage;
