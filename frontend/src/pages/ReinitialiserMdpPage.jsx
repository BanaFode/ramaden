import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../utils/api';
import Header from '../components/layout/Header'; // Importation du Header

const ReinitialiserMdpPage = () => {
   const { jeton } = useParams();
   const navigate = useNavigate();
   const [nouveauMotDePasse, setNouveauMotDePasse] = useState('');
   const [confirmerMotDePasse, setConfirmerMotDePasse] = useState('');
   const [message, setMessage] = useState('');
   const [erreur, setErreur] = useState('');
   const [chargement, setChargement] = useState(false);

   const handleSubmit = async (e) => {
      e.preventDefault();
      if (nouveauMotDePasse !== confirmerMotDePasse) {
         setErreur('Les mots de passe ne correspondent pas.');
         return;
      }
      setChargement(true);
      setMessage('');
      setErreur('');

      try {
         const reponse = await api.post('/auth/reinitialiser-mdp', {
            jeton,
            nouveauMotDePasse,
         });
         setMessage(
            reponse.data.message +
               ' Vous allez être redirigé vers la page de connexion.'
         );
         setTimeout(() => {
            navigate('/login');
         }, 3000);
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
               <h2 className="text-center text-3xl font-bold text-slate-100 mb-8">
                  Réinitialiser le mot de passe
               </h2>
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
                        htmlFor="nouveauMotDePasse"
                        className="block text-sm font-medium text-slate-300 mb-1">
                        Nouveau mot de passe
                     </label>
                     <input
                        type="password"
                        id="nouveauMotDePasse"
                        placeholder="Nouveau mot de passe"
                        className="w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-colors bg-slate-950 text-slate-100"
                        value={nouveauMotDePasse}
                        onChange={(e) => setNouveauMotDePasse(e.target.value)}
                        required
                     />
                  </div>
                  <div>
                     <label
                        htmlFor="confirmerMotDePasse"
                        className="block text-sm font-medium text-slate-300 mb-1">
                        Confirmer le mot de passe
                     </label>
                     <input
                        type="password"
                        id="confirmerMotDePasse"
                        placeholder="Confirmez le mot de passe"
                        className="w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 transition-colors bg-slate-950 text-slate-100"
                        value={confirmerMotDePasse}
                        onChange={(e) => setConfirmerMotDePasse(e.target.value)}
                        required
                     />
                  </div>
                  <button
                     type="submit"
                     disabled={chargement}
                     className="w-full text-slate-950 py-3 px-4 rounded-lg font-bold
                       transition-all duration-300 transform hover:scale-105
                       bg-gradient-to-r from-emerald-400 to-cyan-500 hover:from-emerald-500 hover:to-cyan-600 disabled:opacity-50 shadow-lg shadow-emerald-500/20">
                     {chargement
                        ? 'Réinitialisation...'
                        : 'Réinitialiser le mot de passe'}
                  </button>
               </form>
            </div>
         </div>
      </div>
   );
};

export default ReinitialiserMdpPage;
