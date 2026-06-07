import React, { useState, useEffect, useCallback } from 'react';
import api, { getImageUrl } from '@/utils/api';
import AnnonceForm from '@/components/annonces/AnnonceForm';
import Modal from '@/components/ui/Modal';
import { FaEye } from 'react-icons/fa';

import AnnonceDetailPopup from '@/components/annonces/AnnonceDetailPopup';

const ValidationRow = ({
   annonce,
   handleAction,
   handleOpenEditModal,
   handleOpenDetailModal,
}) => (
   <tr
      key={annonce._id}
      className="border-b border-slate-700 hover:bg-slate-950/70">
      <td className="px-6 py-4">
         {annonce.images && annonce.images.length > 0 && (
            <img
               src={getImageUrl(annonce.images[0])}
               alt={annonce.type}
               className="w-16 h-16 object-cover rounded"
            />
         )}
      </td>
      <td className="px-6 py-4 text-slate-100">{annonce.type}</td>
      <td className="px-6 py-4 text-slate-200">
         {annonce.vendeur?.nom || 'N/A'}
      </td>
      <td className="px-6 py-4 text-slate-200">{annonce.prixParKilo} GNF</td>
      <td className="px-6 py-4">
         <button
            onClick={() => handleOpenDetailModal(annonce)}
            className="p-2 text-sm text-cyan-300 hover:text-cyan-100">
            <FaEye className="text-cyan-400" />
         </button>
      </td>
      <td className="px-6 py-4">
         <div className="flex items-center space-x-2">
            <button
               onClick={() => handleAction('statusChange', annonce, 'valide')}
               className="px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:text-slate-950 text-slate-950 shadow-lg">
               Valider
            </button>
            <button
               onClick={() => handleAction('statusChange', annonce, 'refuse')}
               className="px-4 py-2 text-sm font-medium rounded-lg bg-slate-700 hover:text-white hover:bg-slate-600 text-white">
               Refuser
            </button>
            <button
               onClick={() => handleOpenEditModal(annonce)}
               className="px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:text-slate-950 text-slate-950 shadow-lg">
               Modifier
            </button>
            <button
               onClick={() => handleAction('delete', annonce)}
               className="px-4 py-2 text-sm font-medium rounded-lg bg-red-600 hover:text-white hover:bg-red-700 text-white">
               Supprimer
            </button>
         </div>
      </td>
   </tr>
);

const ValidationTab = () => {
   const [pendingAnnonces, setPendingAnnonces] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   const [success, setSuccess] = useState(null);

   const [isFormModalOpen, setIsFormModalOpen] = useState(false);
   const [editingAnnonce, setEditingAnnonce] = useState(null);

   const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
   const [annonceToConfirm, setAnnonceToConfirm] = useState(null);
   const [confirmAction, setConfirmAction] = useState(null);

   const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
   const [annonceToView, setAnnonceToView] = useState(null);

   const [page, setPage] = useState(1);
   const [limit] = useState(10);
   const [total, setTotal] = useState(0);
   const totalPages = Math.ceil(total / limit);

   const fetchPendingAnnonces = useCallback(async () => {
      setLoading(true);
      try {
         const response = await api.get('/admin/dechets', {
            params: {
               statut: 'en_attente',
               page: page,
               limit: limit,
            },
         });
         setPendingAnnonces(response.data.dechets);
         setTotal(response.data.total);
      } catch (err) {
         console.error('Error fetching pending annonces:', err);
         setError('Impossible de charger les annonces en attente.');
      } finally {
         setLoading(false);
      }
   }, [page, limit]);

   useEffect(() => {
      fetchPendingAnnonces();
   }, [page, limit, fetchPendingAnnonces]);

   const displayMessage = (setter, message) => {
      setter(message);
      setTimeout(() => setter(null), 5000);
   };

   const handleAction = (actionType, annonce, newStatut = null) => {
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
               successMsg = `Annonce ${newStatut === 'valide' ? 'validée' : 'refusée'} avec succès.`;
            }

            fetchPendingAnnonces();
            displayMessage(setSuccess, successMsg);
         } catch (err) {
            console.error('Error performing action:', err);
            displayMessage(setError, `Erreur lors de l'action sur l'annonce.`);
         }
         closeConfirmModal();
      };
      setConfirmAction(() => action);
      setIsConfirmModalOpen(true);
   };

   const closeConfirmModal = () => {
      setIsConfirmModalOpen(false);
      setAnnonceToConfirm(null);
      setConfirmAction(null);
   };

   const handleOpenEditModal = (annonce) => {
      setEditingAnnonce(annonce);
      setIsFormModalOpen(true);
   };

   const handleOpenDetailModal = (annonce) => {
      setAnnonceToView(annonce);
      setIsDetailModalOpen(true);
   };

   const handleFormSuccess = (message, updatedAnnonce) => {
      setIsFormModalOpen(false);
      setPendingAnnonces((prev) =>
         prev.map((a) => (a._id === updatedAnnonce._id ? updatedAnnonce : a))
      );
      displayMessage(setSuccess, message);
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
      return (
         <p className="text-slate-200">Chargement des annonces en attente...</p>
      );

   return (
      <div className="space-y-6 text-slate-100">
         <h2 className="text-2xl font-bold text-slate-100 mb-4">
            Validation des Annonces
         </h2>

         {error && (
            <p className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded-2xl relative mb-4">
               {error}
            </p>
         )}
         {success && (
            <p className="bg-emerald-900/50 border border-emerald-500 text-emerald-200 px-4 py-3 rounded-2xl relative mb-4">
               {success}
            </p>
         )}

         <div className="shadow-xl rounded-3xl overflow-x-auto mb-6 border border-slate-700 bg-slate-950">
            <table className="min-w-full divide-y divide-slate-700">
               <thead className="bg-slate-900/80">
                  <tr>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                        Image
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                        Titre
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                        Vendeur
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                        Prix
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                        Voir
                     </th>
                     <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                        Actions
                     </th>
                  </tr>
               </thead>
               <tbody className="bg-slate-950 divide-y divide-slate-700">
                  {pendingAnnonces.map((annonce) => (
                     <ValidationRow
                        key={annonce._id}
                        annonce={annonce}
                        handleAction={handleAction}
                        handleOpenEditModal={handleOpenEditModal}
                        handleOpenDetailModal={handleOpenDetailModal}
                     />
                  ))}
               </tbody>
            </table>
         </div>

         {pendingAnnonces.length === 0 && !loading && (
            <p className="text-center text-slate-400 mt-4 p-4 bg-slate-950 rounded-3xl shadow-xl border border-slate-700">
               Aucune annonce en attente de validation.
            </p>
         )}

         {renderPagination()}

         {isDetailModalOpen && (
            <AnnonceDetailPopup
               annonce={annonceToView}
               onClose={() => setIsDetailModalOpen(false)}
            />
         )}

         {isFormModalOpen && (
            <Modal
               onClose={() => setIsFormModalOpen(false)}
               maxWidth="max-w-2xl">
               <AnnonceForm
                  onSuccess={handleFormSuccess}
                  annonceToEdit={editingAnnonce}
                  onModalClose={() => setIsFormModalOpen(false)}
               />
            </Modal>
         )}

         {isConfirmModalOpen && (
            <Modal onClose={closeConfirmModal}>
               <div className="p-6 bg-slate-950 rounded-3xl shadow-xl border border-slate-700">
                  <h2 className="text-xl font-semibold text-slate-100 mb-4">
                     Confirmer l'action
                  </h2>
                  <p className="text-slate-300 mb-6">
                     Êtes-vous sûr de vouloir continuer l'action pour l'annonce
                     "{annonceToConfirm?.type}"?
                  </p>
                  <div className="flex justify-end space-x-4">
                     <button
                        onClick={closeConfirmModal}
                        className="px-6 py-2 font-semibold rounded-lg shadow-md bg-slate-700 hover:bg-slate-600 text-white">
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

export default ValidationTab;
