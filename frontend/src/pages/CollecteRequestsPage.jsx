import React, { useEffect, useState } from 'react';
import {
   getCollecteRequestsPourVendeur,
   updateCollecteRequestStatut,
} from '../utils/api';

const CollecteRequestsPage = () => {
   const [demandes, setDemandes] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   const [message, setMessage] = useState(null);
   const [actionLoading, setActionLoading] = useState({});
   const [expandedRequests, setExpandedRequests] = useState([]);

   const fetchDemandes = async () => {
      try {
         const response = await getCollecteRequestsPourVendeur();
         setDemandes(response.demandes || []);
      } catch (err) {
         console.error('Erreur récupération demandes de collecte :', err);
         setError(
            err.response?.data?.message ||
               'Impossible de charger les demandes de collecte.'
         );
      } finally {
         setLoading(false);
      }
   };

   useEffect(() => {
      fetchDemandes();
   }, []);

   const toggleDetails = (id) => {
      setExpandedRequests((prev) =>
         prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
      );
   };

   const handleUpdateStatut = async (id, statut) => {
      setActionLoading((prev) => ({ ...prev, [id]: true }));
      setMessage(null);
      try {
         await updateCollecteRequestStatut(id, statut);
         setMessage(
            statut === 'accepte'
               ? 'Demande acceptée avec succès.'
               : 'Demande refusée avec succès.'
         );
         await fetchDemandes();
      } catch (err) {
         console.error('Erreur mise à jour statut demande :', err);
         setError(
            err.response?.data?.message ||
               'Impossible de mettre à jour le statut de la demande.'
         );
      } finally {
         setActionLoading((prev) => ({ ...prev, [id]: false }));
      }
   };

   const formatDate = (value) => {
      if (!value) return 'Non spécifié';
      const date = new Date(value);
      return date.toLocaleDateString('fr-FR', {
         year: 'numeric',
         month: 'long',
         day: 'numeric',
      });
   };

   return (
      <div className="min-h-screen bg-slate-950 py-10">
         <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="mb-6">
               <h1 className="text-3xl font-extrabold text-slate-100 mb-2">
                  Demandes de collecte
               </h1>
               <p className="text-slate-400 max-w-2xl">
                  Retrouvez ici les demandes de collecte reçues pour vos
                  annonces.
               </p>
            </div>

            {message && (
               <div className="mb-4 rounded-xl border border-emerald-500 bg-emerald-500/10 px-4 py-3 text-emerald-200">
                  {message}
               </div>
            )}
            {error && (
               <div className="mb-4 rounded-xl border border-rose-500 bg-rose-500/10 px-4 py-3 text-rose-200">
                  {error}
               </div>
            )}

            {loading ? (
               <div className="text-slate-400">Chargement des demandes...</div>
            ) : demandes.length === 0 ? (
               <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-8 text-slate-300 text-center">
                  Aucune demande de collecte pour le moment.
               </div>
            ) : (
               <div className="space-y-4">
                  {demandes.map((demande) => {
                     const dechet = demande.dechet || {};
                     const demandeur = demande.demandeur || {};
                     const isExpanded = expandedRequests.includes(demande._id);
                     return (
                        <div
                           key={demande._id}
                           className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 shadow-inner shadow-black/20">
                           <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                              <div className="min-w-0">
                                 <p className="text-xs uppercase tracking-[0.3em] text-slate-500 mb-1">
                                    Demandeur
                                 </p>
                                 <p className="text-base font-semibold text-slate-100 truncate">
                                    {demandeur.nom ||
                                       demandeur.email ||
                                       'Utilisateur'}
                                 </p>
                                 <p className="text-xs text-slate-400 truncate">
                                    {demandeur.email ||
                                       demandeur.contactTel ||
                                       'Contact non fourni'}
                                 </p>
                              </div>
                              <div className="flex items-center gap-3">
                                 <span className="inline-flex rounded-full bg-slate-800 px-2.5 py-1 text-[11px] uppercase tracking-[0.25em] text-slate-300">
                                    {demande.statut}
                                 </span>
                                 <p className="text-xs text-slate-500">
                                    {formatDate(demande.createdAt)}
                                 </p>
                              </div>
                           </div>

                           <div className="mt-4 grid gap-3 sm:grid-cols-2">
                              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                                 <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500 mb-1">
                                    Annonce
                                 </p>
                                 <p className="text-sm font-semibold text-slate-100 truncate">
                                    {dechet.categorie || 'Déchet inconnu'}
                                 </p>
                                 <p className="text-xs text-slate-400">
                                    {dechet.poids || 'N/A'}{' '}
                                    {dechet.unite || 'kg'} •{' '}
                                    {dechet.typeRecyclage || 'Type inconnu'}
                                 </p>
                              </div>
                              <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                                 <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500 mb-1">
                                    Collecte souhaitée
                                 </p>
                                 <p className="text-sm text-slate-100 truncate">
                                    {demande.adresseCollecte ||
                                       'Adresse non spécifiée'}
                                 </p>
                                 <p className="text-xs text-slate-400">
                                    {formatDate(demande.dateCollecteProposee)}
                                 </p>
                              </div>
                           </div>

                           {isExpanded && (
                              <div className="mt-4 rounded-2xl border border-slate-800 bg-slate-950/70 p-3">
                                 <p className="text-[10px] uppercase tracking-[0.3em] text-slate-500 mb-1">
                                    Message du demandeur
                                 </p>
                                 <p className="text-sm text-slate-300 whitespace-pre-line">
                                    {demande.message || 'Aucun message fourni.'}
                                 </p>
                              </div>
                           )}

                           <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                              <button
                                 type="button"
                                 onClick={() => toggleDetails(demande._id)}
                                 className="inline-flex items-center justify-center rounded-xl border border-slate-700 bg-slate-800 px-4 py-2 text-sm font-medium text-slate-100 transition hover:bg-slate-700">
                                 {isExpanded ? 'Voir moins' : 'Voir plus'}
                              </button>
                              {demande.statut === 'en_attente' && (
                                 <div className="flex flex-wrap gap-2">
                                    <button
                                       type="button"
                                       disabled={actionLoading[demande._id]}
                                       onClick={() =>
                                          handleUpdateStatut(
                                             demande._id,
                                             'accepte'
                                          )
                                       }
                                       className="inline-flex justify-center rounded-xl bg-emerald-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700">
                                       {actionLoading[demande._id]
                                          ? 'Traitement...'
                                          : 'Accepter'}
                                    </button>
                                    <button
                                       type="button"
                                       disabled={actionLoading[demande._id]}
                                       onClick={() =>
                                          handleUpdateStatut(
                                             demande._id,
                                             'refuse'
                                          )
                                       }
                                       className="inline-flex justify-center rounded-xl bg-rose-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-400 disabled:cursor-not-allowed disabled:bg-slate-700">
                                       {actionLoading[demande._id]
                                          ? 'Traitement...'
                                          : 'Refuser'}
                                    </button>
                                 </div>
                              )}
                           </div>
                        </div>
                     );
                  })}
               </div>
            )}
         </div>
      </div>
   );
};

export default CollecteRequestsPage;
