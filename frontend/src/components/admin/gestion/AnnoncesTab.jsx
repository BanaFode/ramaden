import React, { useState, useEffect, useCallback } from 'react';
import api, { getImageUrl } from '@/utils/api';
import Modal from '@/components/ui/Modal';
import { FaChevronDown } from 'react-icons/fa';

const AnnonceRow = React.memo(function AnnonceRow({ annonce, handleAction }) {
   return (
      <tr
         key={annonce._id}
         className="bg-slate-950/90 border-b border-slate-700 hover:bg-slate-900/80">
         <td className="px-6 py-2">
            {annonce.images && annonce.images.length > 0 && (
               <img
                  src={getImageUrl(annonce.images[0])}
                  alt={annonce.type}
                  className="w-5 h-5 object-cover rounded-md"
                  loading="lazy"
               />
            )}
         </td>
         <td className="px-6 py-2 font-medium text-slate-100 whitespace-nowrap">
            {annonce.categorie}
         </td>
         <td className="px-6 py-2 text-slate-200">
            {annonce.vendeur?.nom || 'N/A'}
         </td>
         <td className="px-6 py-2 text-slate-200">{annonce.prixParKilo} GNF</td>
         <td className="px-6 py-2 text-slate-200">{annonce.poids} {annonce.unite}</td>
         <td className="px-6 py-2 text-slate-200">{annonce.statut}</td>
         <td className="px-6 py-2 flex items-center space-x-2">
            {annonce.statut === 'en_attente' && (
               <>
                  <button
                     onClick={() =>
                        handleAction('statusChange', annonce, 'valide')
                     }
                     className="flex items-center justify-center px-2 py-1 text-sm font-medium rounded-lg bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:text-slate-950 text-slate-950 shadow-lg">
                     Valider
                  </button>
                  <button
                     onClick={() =>
                        handleAction('statusChange', annonce, 'refuse')
                     }
                     className="flex items-center justify-center px-2 py-1 text-sm font-medium rounded-lg bg-slate-700 hover:text-white hover:bg-slate-600 text-white">
                     Refuser
                  </button>
               </>
            )}
            <button
               onClick={() => handleAction('delete', annonce)}
               className="flex items-center justify-center px-2 py-1 text-sm font-medium rounded-lg bg-red-600 hover:text-white hover:bg-red-700 text-white">
               Supprimer
            </button>
         </td>
      </tr>
   );
});

const AnnoncesTab = () => {
   const [annonces, setAnnonces] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   const [success, setSuccess] = useState(null);
   const [filtreStatut, setFiltreStatut] = useState('');

   const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
   const [annonceToConfirm, setAnnonceToConfirm] = useState(null);
   const [confirmAction, setConfirmAction] = useState(null);

   const [page, setPage] = useState(1);
   const [limit] = useState(10);
   const [total, setTotal] = useState(0);
   const totalPages = Math.ceil(total / limit);

   const fetchAnnonces = useCallback(async () => {
      setLoading(true);
      try {
         const params = {
            page: page,
            limit: limit,
         };
         if (filtreStatut) {
            params.statut = filtreStatut;
         }
         const response = await api.get('/admin/dechets', { params });
         setAnnonces(response.data.dechets);
         setTotal(response.data.total);
      } catch (err) {
         console.error('Error fetching annonces:', err);
         setError('Erreur lors de la récupération des annonces.');
      } finally {
         setLoading(false);
      }
   }, [page, limit, filtreStatut]);

   useEffect(() => {
      fetchAnnonces();
   }, [filtreStatut, page, limit, fetchAnnonces]);

   const displayMessage = (setter, message) => {
      setter(message);
      setTimeout(() => setter(null), 5000);
   };

   const handleAction = useCallback(
      (actionType, annonce, newStatut = null) => {
         setAnnonceToConfirm(annonce);
         const action = async () => {
            try {
               let successMsg = '';
               if (actionType === 'delete') {
                  await api.delete(`/admin/dechets/${annonce._id}`);
                  successMsg = 'Annonce supprimée avec succès.';
               } else if (actionType === 'statusChange') {
                  await api.patch(`/admin/dechets/${annonce._id}/statut`, {
                     statut: newStatut,
                  });
                  successMsg = `Statut de l'annonce mis à jour avec succès.`;
               }

               fetchAnnonces();
               displayMessage(setSuccess, successMsg);
            } catch (err) {
               console.error('Error performing action:', err);
               displayMessage(
                  setError,
                  `Erreur lors de l'action sur l'annonce.`
               );
            }
            closeConfirmModal();
         };
         setConfirmAction(() => action);
         setIsConfirmModalOpen(true);
      },
      [fetchAnnonces]
   );

   const closeConfirmModal = () => {
      setIsConfirmModalOpen(false);
      setAnnonceToConfirm(null);
      setConfirmAction(null);
   };

   const handlePreviousPage = () => {
      setPage((prevPage) => Math.max(1, prevPage - 1));
   };

   const handleNextPage = () => {
      setPage((prevPage) => Math.min(prevPage + 1, totalPages));
   };

   const handlePageClick = (pageNumber) => {
      setPage(pageNumber);
   };

   const renderPagination = () => {
      if (totalPages <= 1) return null;

      const pageNumbers = [];
      const displayPages = 5;
      const halfDisplay = Math.floor(displayPages / 2);

      let startPage = Math.max(1, page - halfDisplay);
      let endPage = Math.min(totalPages, page + halfDisplay);

      if (page - halfDisplay < 1) {
         endPage = Math.min(totalPages, displayPages);
      }

      if (page + halfDisplay > totalPages) {
         startPage = Math.max(1, totalPages - displayPages + 1);
      }

      pageNumbers.push(
         <button
            key="prev"
            onClick={handlePreviousPage}
            disabled={page === 1}
            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-slate-700 bg-slate-900 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50">
            <span className="sr-only">Précedent</span>
            <svg
               className="h-5 w-5"
               xmlns="http://www.w3.org/2000/svg"
               viewBox="0 0 20 20"
               fill="currentColor"
               aria-hidden="true">
               <path
                  fillRule="evenodd"
                  d="M12.707 5.293a1 1 0 010 1.414L9.414 10l3.293 3.293a1 1 0 01-1.414 1.414l-4-4a1 1 0 010-1.414l4-4a1 1 0 011.414 0z"
                  clipRule="evenodd"
               />
            </svg>
         </button>
      );

      if (startPage > 1) {
         pageNumbers.push(
            <button
               key={1}
               onClick={() => handlePageClick(1)}
               className="bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800 relative inline-flex items-center px-4 py-2 border text-sm font-medium">
               1
            </button>
         );
         if (startPage > 2) {
            pageNumbers.push(
               <span
                  key="start-ellipsis"
                  className="relative inline-flex items-center px-4 py-2 border border-slate-700 bg-slate-900 text-sm font-medium text-slate-200">
                  ...
               </span>
            );
         }
      }

      for (let i = startPage; i <= endPage; i++) {
         const isActive = page === i;
         pageNumbers.push(
            <button
               key={i}
               onClick={() => handlePageClick(i)}
               className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                  isActive
                     ? 'z-10 bg-gradient-to-r from-red-500 to-orange-500 border-red-500 text-white'
                     : 'bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800'
               }`}>
               {i}
            </button>
         );
      }

      if (endPage < totalPages) {
         if (endPage < totalPages - 1) {
            pageNumbers.push(
               <span
                  key="end-ellipsis"
                  className="relative inline-flex items-center px-4 py-2 border border-slate-700 bg-slate-900 text-sm font-medium text-slate-400">
                  ...
               </span>
            );
         }
         pageNumbers.push(
            <button
               key={totalPages}
               onClick={() => handlePageClick(totalPages)}
               className="bg-slate-900 border-slate-700 text-slate-200 hover:bg-slate-800 relative inline-flex items-center px-4 py-2 border text-sm font-medium">
               {totalPages}
            </button>
         );
      }

      pageNumbers.push(
         <button
            key="next"
            onClick={handleNextPage}
            disabled={page === totalPages}
            className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-slate-700 bg-slate-900 text-sm font-medium text-slate-200 hover:bg-slate-800 disabled:opacity-50">
            <span className="sr-only">Suivant</span>
            <svg
               className="h-5 w-5"
               xmlns="http://www.w3.org/2000/svg"
               viewBox="0 0 20 20"
               fill="currentColor"
               aria-hidden="true">
               <path
                  fillRule="evenodd"
                  d="M7.293 14.707a1 1 0 010-1.414L10.586 10 7.293 6.707a1 1 0 011.414-1.414l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
               />
            </svg>
         </button>
      );

      return (
         <div className="mt-4 flex justify-center">
            <nav
               className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px"
               aria-label="Pagination">
               {pageNumbers}
            </nav>
         </div>
      );
   };

   if (loading)
      return <p className="text-center p-4 text-slate-200">Chargement...</p>;

   return (
      <div className="space-y-6 text-slate-100">
         <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6">
            <h2 className="text-2xl font-bold text-slate-100 mb-4 sm:mb-0">
               Gestion des Annonces
            </h2>
            <div className="relative">
               <select
                  value={filtreStatut}
                  onChange={(e) => setFiltreStatut(e.target.value)}
                  className="appearance-none block w-full sm:w-auto bg-slate-900 border border-slate-700 text-slate-200 py-2 px-4 pr-8 rounded-xl leading-tight focus:outline-none focus:ring-2 focus:ring-cyan-500 transition-all duration-150 ease-in-out shadow-sm hover:border-slate-500">
                  <option value="">Filtrer par statut</option>
                  <option value="en_attente">En attente</option>
                  <option value="valide">Validé</option>
                  <option value="refuse">Refusé</option>
                  <option value="vendu">Vendu</option>
                  <option value="desactive">Désactivé</option>
               </select>
               <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-slate-400">
                  <FaChevronDown className="h-4 w-4" />
               </div>
            </div>
         </div>

         {error && (
            <div
               className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded-2xl relative transition-opacity duration-500 ease-in-out opacity-100"
               role="alert">
               <strong className="font-bold">Erreur:</strong>
               <span className="block sm:inline"> {error}</span>
            </div>
         )}
         {success && (
            <p className="bg-emerald-900/50 border border-emerald-500 text-emerald-200 px-4 py-3 rounded-2xl relative mb-4">
               {success}
            </p>
         )}

         <div className="overflow-x-auto shadow-xl sm:rounded-3xl border border-slate-700 bg-slate-950">
            <table className="w-full text-sm text-left text-slate-300">
               <thead className="text-xs text-slate-400 uppercase bg-slate-900/80">
                  <tr>
                     <th scope="col" className="px-6 py-3">
                        Image
                     </th>
                     <th scope="col" className="px-6 py-3">
                        Titre
                     </th>
                     <th scope="col" className="px-6 py-3">
                        Vendeur
                     </th>
                     <th scope="col" className="px-6 py-3">
                        Prix
                     </th>
                     <th scope="col" className="px-6 py-3">
                        Quantité
                     </th>
                     <th scope="col" className="px-6 py-3">
                        Statut
                     </th>
                     <th scope="col" className="px-6 py-3">
                        Actions
                     </th>
                  </tr>
               </thead>
               <tbody className="divide-y divide-slate-700 bg-slate-950">
                  {annonces.map((annonce) => (
                     <AnnonceRow
                        key={annonce._id}
                        annonce={annonce}
                        handleAction={handleAction}
                     />
                  ))}
               </tbody>
            </table>
         </div>

         {renderPagination()}

         {isConfirmModalOpen && (
            <Modal onClose={closeConfirmModal}>
               <div className="bg-slate-950 p-8 rounded-3xl w-full max-w-lg text-center border border-slate-700">
                  <h2 className="text-xl font-bold text-slate-100 mb-4">
                     Confirmer l'action
                  </h2>
                  <p className="text-slate-300 mb-6">
                     Êtes-vous sûr de vouloir continuer l'action pour l'annonce
                     "{annonceToConfirm?.type}"?
                  </p>
                  <div className="flex justify-center space-x-4">
                     <button
                        onClick={closeConfirmModal}
                        className="px-6 py-2 font-semibold rounded-lg shadow-md bg-slate-700 hover:text-white hover:bg-slate-600 text-white">
                        Annuler
                     </button>
                     <button
                        onClick={confirmAction}
                        className="px-6 py-2 font-semibold rounded-lg shadow-md bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:from-emerald-600 hover:to-sky-600 text-slate-950">
                        Confirmer
                     </button>
                  </div>
               </div>
            </Modal>
         )}
      </div>
   );
};

export default AnnoncesTab;
