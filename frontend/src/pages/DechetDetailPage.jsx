import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api, { getImageUrl, createCollecteRequest } from '../utils/api';
import { useAuth } from '../hooks/useAuth';
import ChatWindow from '../components/chat/ChatWindow';
import Modal from '../components/ui/Modal'; // Import the Modal component

/**
 * @component DechetDetailPage
 * @description Page d'affichage des détails d'un déchet spécifique.
 */
const DechetDetailPage = () => {
   const { id } = useParams();
   const navigate = useNavigate();
   const { isAuthenticated, user } = useAuth();
   const [dechet, setDechet] = useState(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   const [isChatModalOpen, setIsChatModalOpen] = useState(false); // State for modal visibility
   const [isRequestingCollecte, setIsRequestingCollecte] = useState(false);
   const [collecteFeedback, setCollecteFeedback] = useState(null);

   useEffect(() => {
      const fetchDechetDetails = async () => {
         try {
            const response = await api.get(`/dechets/${id}`);
            setDechet(response.data);
         } catch (err) {
            console.error(
               'Erreur lors de la récupération des détails du déchet:',
               err
            );
            setError(
               'Impossible de charger les détails du déchet. Veuillez réessayer plus tard.'
            );
         } finally {
            setLoading(false);
         }
      };

      fetchDechetDetails();
   }, [id]);

   const handleContactSeller = () => {
      if (!isAuthenticated) {
         alert('Veuillez vous connecter pour contacter le vendeur.');
         navigate('/login');
         return;
      }
      const currentUserId = user.id || user.userId || user._id;
      // Prevent seller from contacting themselves
      if (dechet && user && String(dechet.vendeur._id) === String(currentUserId)) {
         alert('Vous ne pouvez pas vous envoyer un message à vous-même.');
         return;
      }
      setIsChatModalOpen(true); // Open the modal
   };

   const handleRequestCollecte = async () => {
      if (!isAuthenticated) {
         alert('Veuillez vous connecter pour demander une collecte.');
         navigate('/login');
         return;
      }
      const currentUserId = user.id || user.userId || user._id;
      if (dechet && String(dechet.vendeur._id) === String(currentUserId)) {
         alert('Vous ne pouvez pas demander la collecte de votre propre déchet.');
         return;
      }
      if (!dechet || dechet.statut === 'collecté' || dechet.statut === 'vendu') {
         return;
      }

      setIsRequestingCollecte(true);
      setCollecteFeedback(null);
      try {
         await createCollecteRequest(dechet._id, {
            message: 'Je souhaite récupérer ce déchet.',
            adresseCollecte: dechet.adresseCollecte || '',
         });
         setCollecteFeedback({
            type: 'success',
            text: 'Demande de collecte envoyée avec succès.',
         });
      } catch (err) {
         console.error('Erreur demande de collecte :', err);
         setCollecteFeedback({
            type: 'error',
            text:
               err.response?.data?.message ||
               'Impossible d’envoyer la demande de collecte.',
         });
      } finally {
         setIsRequestingCollecte(false);
      }
   };

   if (loading) {
      return (
         <div className="text-center p-4 text-gray-600">
            Chargement des détails du déchet...
         </div>
      );
   }

   if (error) {
      return (
         <div
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative text-center"
            role="alert">
            <strong className="font-bold">Erreur:</strong>
            <span className="block sm:inline"> {error}</span>
         </div>
      );
   }

   if (!dechet) {
      return (
         <div className="text-center p-4 text-gray-600">Déchet non trouvé.</div>
      );
   }

   return (
      // Contenu principal de la page

      <div className="flex-grow bg-slate-950 min-h-screen px-4 py-6">
         <div className="container max-w-5xl mx-auto bg-slate-900 rounded-[2rem] shadow-2xl shadow-black/50 overflow-hidden lg:flex border border-slate-800 ">
            {/* Section de l'image du produit */}
            <div className="lg:w-2/5 p-2 md:p-4 flex items-center justify-center bg-slate-950/30">
               <div className="rounded-2xl overflow-hidden w-full h-full shadow-inner bg-slate-800/40 flex items-center justify-center min-h-[250px]">
                  {dechet.images && dechet.images.length > 0 ? (
                     <img
                        src={getImageUrl(dechet.images[0])}
                        loading="lazy"
                        className="w-full h-auto object-contain max-h-[300px] transform transition-transform hover:scale-105 duration-500"
                     />
                  ) : (
                     <div className="text-gray-300 flex flex-col items-center">
                        <svg
                           className="w-20 h-20 mb-4"
                           fill="none"
                           stroke="currentColor"
                           viewBox="0 0 24 24">
                           <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth="1"
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                           />
                        </svg>
                        <span className="text-lg font-medium italic">
                           Aucune image disponible
                        </span>
                     </div>
                  )}
               </div>
            </div>

            {/*Section des détails du produit*/}
            <div className="lg:w-3/5 p-5 lg:p-8 flex flex-col justify-center">
               <div className="mb-1">
                  <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold uppercase rounded-full tracking-widest border border-emerald-500/20">
                     {dechet.categorie}
                  </span>
               </div>

               <p className="text-slate-400 text-sm mb-4 leading-relaxed font-medium line-clamp-2 hover:line-clamp-none transition-all">
                  {dechet.description}
               </p>

               {/*Tableau des informations du produit*/}
               <div className="grid grid-cols-3 gap-2 mb-4 text-slate-300 border-y border-slate-800 py-4">
                  <div className="flex flex-col">
                     <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">
                        Recyclage
                     </span>
                     <span className="text-sm font-bold text-slate-200">
                        {dechet.typeRecyclage || 'N/A'}
                     </span>
                  </div>
                  <div className="flex flex-col">
                     <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">
                        Ville
                     </span>
                     <span className="text-sm font-bold text-slate-200">
                        {dechet.ville}
                     </span>
                  </div>
                  <div className="flex flex-col">
                     <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">
                        Quantité
                     </span>
                     <span className="text-sm font-bold text-slate-200">
                        {typeof dechet.poids === 'number'
                           ? `${dechet.poids} ${dechet.unite || 'kg'}`
                           : 'N/A'}
                     </span>
                  </div>
               </div>
               <div className="grid grid-cols-1 gap-2 mb-4 text-slate-300 border-b border-slate-800 pb-4">
                  <div className="flex flex-col">
                     <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">
                        Statut
                     </span>
                     <span className="text-sm font-bold text-slate-200">
                        {dechet.statut === 'collecté'
                           ? 'Collecté'
                           : dechet.statut === 'vendu'
                             ? 'Vendu'
                             : dechet.statut}
                     </span>
                  </div>
               </div>

               <p className="text-3xl font-black text-slate-50 mb-4">
                  {(() => {
                     const prix = Number(dechet.prixParKilo);
                     if (Number.isFinite(prix)) {
                        return prix === 0 ? 'GRATUIT' : `${prix} GNF`;
                     }
                     return 'N/A';
                  })()}
               </p>

               {/*  Informations sur le vendeur*/}
               {dechet.vendeur && (
                  <div className="bg-slate-800/40 rounded-xl p-3 mb-4 border border-slate-800">
                     <h3 className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center">
                        <span className="w-4 h-px bg-slate-700 mr-2"></span>
                        Vendeur
                     </h3>
                     <div className="grid grid-cols-2 gap-y-2">
                        <div className="flex flex-col">
                           <span className="text-[10px] text-slate-500">
                              Nom
                           </span>
                           <span className="text-sm font-bold text-slate-200">
                              {dechet.vendeur.nom}
                           </span>
                        </div>
                        <div className="flex flex-col items-end">
                           <span className="text-[10px] text-slate-500">
                              Contact
                           </span>
                           <span className="text-sm font-bold text-emerald-400">
                              {dechet.vendeur.contactWhatsapp ||
                                 dechet.vendeur.contactTel ||
                                 'N/A'}
                           </span>
                        </div>
                     </div>
                  </div>
               )}

               {/*  Boutons d'action */}
               <div className="flex flex-col sm:flex-row gap-4">
                  {dechet.vendeur && (
                     <button
                        onClick={handleContactSeller}
                        disabled={
                           dechet.statut === 'collecté' ||
                           dechet.statut === 'vendu'
                        }
                        className={`px-6 py-3 rounded-xl text-base font-bold transition-all shadow-lg flex-grow transform active:scale-95 ${
                           dechet.statut === 'collecté' ||
                           dechet.statut === 'vendu'
                              ? 'bg-slate-600 text-slate-400 cursor-not-allowed shadow-none'
                              : 'bg-emerald-500 hover:bg-emerald-400 text-white shadow-emerald-500/20 hover:-translate-y-1'
                        }`}>
                        {dechet.statut === 'collecté'
                           ? 'Déchet déjà récupéré'
                           : dechet.statut === 'vendu'
                              ? 'Déchet vendu'
                              : 'Contacter le vendeur'}
                     </button>
                  )}
                  {dechet.vendeur && (
                     <button
                        onClick={handleRequestCollecte}
                        disabled={
                           dechet.statut === 'collecté' ||
                           dechet.statut === 'vendu' ||
                           isRequestingCollecte
                        }
                        className={`px-6 py-3 rounded-xl text-base font-bold transition-all shadow-lg flex-grow transform active:scale-95 ${
                           dechet.statut === 'collecté' ||
                           dechet.statut === 'vendu' ||
                           isRequestingCollecte
                              ? 'bg-slate-600 text-slate-400 cursor-not-allowed shadow-none'
                              : 'bg-sky-500 hover:bg-sky-400 text-white shadow-sky-500/20 hover:-translate-y-1'
                        }`}>
                        {isRequestingCollecte
                           ? 'Envoi de la demande...'
                           : 'Demander une collecte'}
                     </button>
                  )}
               </div>
               {collecteFeedback && (
                  <div
                     className={`mt-4 rounded-xl border px-4 py-3 text-sm ${
                        collecteFeedback.type === 'success'
                           ? 'border-emerald-500 bg-emerald-500/10 text-emerald-200'
                           : 'border-rose-500 bg-rose-500/10 text-rose-200'
                     }`}>
                     {collecteFeedback.text}
                  </div>
               )}
               {(dechet.statut === 'collecté' || dechet.statut === 'vendu') && (
                  <div className="mt-4 rounded-xl border border-slate-700 bg-slate-900/80 p-4 text-sm text-slate-300">
                     {dechet.statut === 'collecté'
                        ? "Ce déchet a été récupéré : il n'est plus disponible."
                        : 'Ce déchet a été vendu et n’est plus disponible.'}
                  </div>
               )}
            </div>
         </div>

         {isChatModalOpen && dechet && user && (
            <Modal
               isOpen={isChatModalOpen}
               onClose={() => setIsChatModalOpen(false)}
               title={`Chat avec ${dechet.vendeur.nom}`}>
               <ChatWindow
                  dechetId={dechet._id}
                  sellerId={dechet.vendeur._id}
                  sellerName={dechet.vendeur.nom}
                  otherUserId={dechet.vendeur._id}
                  dechetTitle={dechet.categorie}
               />
            </Modal>
         )}
      </div>
   );
};

export default DechetDetailPage;
