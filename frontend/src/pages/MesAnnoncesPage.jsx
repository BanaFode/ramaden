/**
 * Composant MesAnnoncesPage : Affiche la liste des annonces de l'utilisateur connecté.
 * Permet la création, la modification et la suppression d'annonces.
 */

import React, { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import api, { getImageUrl } from '../utils/api';
import AnnonceForm from '../components/annonces/AnnonceForm';
import Modal from '../components/ui/Modal';
import { useAuth } from '@/hooks/useAuth';

import AnnonceDetailPopup from '../components/annonces/AnnonceDetailPopup';
import { FaEye } from 'react-icons/fa';
/**
 * Composant AnnonceRow : Représente une ligne dans le tableau des annonces.
 * Affiche les détails d'une annonce et les actions possibles (modifier, supprimer).
 */
const AnnonceRow = ({
   annonce,
   canEditOrDelete,
   handleOpenEditModal,
   handleDelete,
   handleOpenDetailModal,
}) => (
   <tr
      key={annonce._id}
      className="bg-slate-950/90 border-b border-slate-700 hover:bg-slate-900/80">
      <td className="px-6 py-4">
         {annonce.images && annonce.images.length > 0 && (
            <img
               src={getImageUrl(annonce.images[0])}
               alt={annonce.categorie}
               loading="lazy"
               className="w-10 h-10 object-cover rounded-md"
            />
         )}
      </td>
      <td className="px-6 py-2 font-medium text-slate-100 whitespace-nowrap">
         {annonce.categorie}
      </td>
      <td className="px-6 py-2 text-slate-300">
         {annonce.prixParKilo === 'gratuit'
            ? 'Gratuit'
            : `${annonce.prixParKilo} GNF`}
      </td>
      <td className="px-6 py-2 text-slate-300">{annonce.poids}</td>
      <td className="px-6 py-2 text-slate-300">{annonce.statut}</td>
      <td className="px-6 py-2 text-slate-300">{annonce.vues}</td>
      <td className="px-6 py-2">
         {' '}
         <button
            onClick={() => handleOpenDetailModal(annonce)}
            className="p-2 text-sm font-medium ">
            <FaEye className="text-orange-500" />
         </button>
      </td>
      <td className="px-6 py-2 flex items-center space-x-2">
         {canEditOrDelete && (
            <button
               onClick={() => handleOpenEditModal(annonce)}
               className="px-4 py-2 text-sm font-medium rounded-lg bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:text-slate-950 text-slate-950">
               Modifier
            </button>
         )}
         {canEditOrDelete && (
            <button
               onClick={() => handleDelete(annonce)}
               className="px-4 py-2 text-sm font-medium bg-red-600 hover:text-white hover:bg-red-700 text-white rounded-lg">
               Supprimer
            </button>
         )}
      </td>
   </tr>
);

/**
 * Composant principal MesAnnoncesPage.
 * Gère l'état des annonces, les modales, la pagination, et les interactions utilisateur.
 */
const MesAnnoncesPage = () => {
   // États pour stocker les annonces, les messages d'erreur et de succès, et les états des modales
   const [annonces, setAnnonces] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   const [success, setSuccess] = useState(null);

   const [isFormModalOpen, setIsFormModalOpen] = useState(false);
   const [editingAnnonce, setEditingAnnonce] = useState(null);

   const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
   const [annonceToDelete, setAnnonceToDelete] = useState(null);

   const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
   const [annonceToView, setAnnonceToView] = useState(null);

   // Récupération de l'utilisateur connecté via le contexte d'authentification
   const { user, setUser } = useAuth();

   useEffect(() => {
      // Masquer le footer global pour la gestion des annonces
      const footer = document.querySelector('footer');
      if (footer) {
         footer.style.display = 'none';
      }
      return () => {
         // Réafficher le footer en quittant la page
         if (footer) {
            footer.style.display = '';
         }
      };
   }, []);

   // Vérifie si l'utilisateur a les droits pour modifier ou supprimer une annonce
   // On inclut 'collecteur' qui était manquant et 'admin'
   const canEditOrDelete =
      user &&
      ['admin', 'vendeur', 'collecteur', 'acheteur'].includes(user.role);

   // États pour la pagination
   const [page, setPage] = useState(1);
   const [limit] = useState(5);
   const [totalAnnonces, setTotalAnnonces] = useState(0);
   const totalPages = Math.ceil(totalAnnonces / limit);

   /**
    * Fonction pour récupérer les annonces de l'utilisateur avec pagination.
    */
   const fetchAnnonces = useCallback(async () => {
      try {
         const params = {
            page: page,
            limit: limit,
         };
         const response = await api.get('/users/profile/dechets', {
            params,
         });
         const announcementsData = response.data.dechets;
         setAnnonces(Array.isArray(announcementsData) ? announcementsData : []);
         setTotalAnnonces(response.data.total);
         setError(null);
      } catch (err) {
         if (err.response?.status !== 404) {
            setError('Impossible de charger vos annonces.');
         } else {
            setAnnonces([]);
            setTotalAnnonces(0);
            setError(null);
         }
      } finally {
         setLoading(false);
      }
   }, [page, limit]);

   /**
    * Récupère les informations du profil utilisateur au chargement du composant.
    */
   useEffect(() => {
      const fetchUserProfile = async () => {
         try {
            const response = await api.get('/users/profile');
            setUser(response.data);
         } catch (error) {
            console.error(
               'Échec de la récupération du profil utilisateur :',
               error
            );
         }
      };

      fetchUserProfile();
   }, [setUser]);

   /**
    * Met à jour la liste des annonces à chaque changement de page ou limite.
    */
   useEffect(() => {
      fetchAnnonces();
   }, [fetchAnnonces]);

   /**
    * Affiche un message temporaire (erreur ou succès).
    */
   const displayMessage = (setter, message) => {
      setter(message);
      setTimeout(() => setter(null), 5000);
   };

   /**
    * Ouvre la modale de confirmation de suppression.
    */
   const handleDelete = useCallback((annonce) => {
      setAnnonceToDelete(annonce);
      setIsDeleteModalOpen(true);
      setError(null);
   }, []);

   /**
    * Confirme la suppression d'une annonce.
    */
   const confirmDelete = useCallback(async () => {
      if (!annonceToDelete) return;

      try {
         await api.delete(`/dechets/${annonceToDelete._id}`);
         fetchAnnonces();
         displayMessage(setSuccess, 'Annonce supprimée avec succès.');
         setError(null);
      } catch (err) {
         const errorMessage =
            err.response?.data?.message ||
            "Erreur lors de la suppression de l'annonce.";
         displayMessage(setError, errorMessage);
      } finally {
         setIsDeleteModalOpen(false);
         setAnnonceToDelete(null);
      }
   }, [annonceToDelete, fetchAnnonces]);

   /**
    * Ouvre la modale pour créer une nouvelle annonce.
    */
   const handleOpenCreateModal = useCallback(() => {
      setEditingAnnonce(null);
      setIsFormModalOpen(true);
      setError(null);
   }, []);

   /**
    * Ouvre la modale pour modifier une annonce existante.
    */
   const handleOpenEditModal = useCallback((annonce) => {
      setEditingAnnonce(annonce);
      setIsFormModalOpen(true);
      setError(null);
   }, []);

   const handleOpenDetailModal = useCallback((annonce) => {
      setAnnonceToView(annonce);
      setIsDetailModalOpen(true);
   }, []);

   /**
    * Gère le succès du formulaire (création ou modification).
    */
   const handleFormSuccess = useCallback(
      (message) => {
         setIsFormModalOpen(false);
         fetchAnnonces();
         displayMessage(setSuccess, message);
         setError(null);
      },
      [fetchAnnonces]
   );

   /**
    * Gère la pagination - page précédente.
    */
   const handlePreviousPage = useCallback(() => {
      setPage((prevPage) => Math.max(1, prevPage - 1));
   }, []);

   /**
    * Gère la pagination - page suivante.
    */
   const handleNextPage = useCallback(() => {
      setPage((prevPage) => Math.min(prevPage + 1, totalPages));
   }, [totalPages]);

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
                  className="relative inline-flex items-center px-4 py-2 border border-slate-700 bg-slate-900 text-sm font-medium text-slate-400">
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

   if (loading) {
      return (
         <div className="text-center py-12">
            <div className="loader ease-linear rounded-full border-8 border-t-8 border-slate-800 h-32 w-32 mx-auto"></div>
            <p className="mt-4 text-lg font-semibold text-slate-300">
               Chargement de vos annonces...
            </p>
         </div>
      );
   }

   return (
      <div className="p-4 sm:p-6 lg:p-8">
         <h2 className="text-2xl font-bold text-slate-100 mb-6">
            Mes Annonces
         </h2>

         {error && (
            <p className="bg-red-900/40 border border-red-600 text-red-200 px-4 py-3 rounded relative mb-4 text-center">
               {error}
            </p>
         )}
         {success && (
            <p className="bg-emerald-900/30 border border-emerald-600 text-emerald-200 px-4 py-3 rounded relative mb-4 text-center">
               {success}
            </p>
         )}

         <div className="mb-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            {canEditOrDelete && (
               <button
                  onClick={handleOpenCreateModal}
                  className="px-6 py-2 font-semibold rounded-lg shadow-md bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:text-slate-950 text-slate-950">
                  Ajouter une annonce
               </button>
            )}
            {canEditOrDelete && (
               <Link
                  to="/collectes/pour-moi"
                  className="inline-flex items-center justify-center px-6 py-2 font-semibold rounded-lg bg-slate-800 text-slate-100 hover:bg-slate-700 transition">
                  Voir demandes de collecte
               </Link>
            )}
         </div>
         {isFormModalOpen && (
            <Modal
               onClose={() => setIsFormModalOpen(false)}
               showCloseButton={false}
               maxWidth="max-w-2xl">
               <AnnonceForm
                  onSuccess={handleFormSuccess}
                  annonceToEdit={editingAnnonce}
                  onModalClose={() => setIsFormModalOpen(false)}
               />
            </Modal>
         )}

         {isDeleteModalOpen && (
            <Modal onClose={() => setIsDeleteModalOpen(false)}>
               <div className="bg-slate-950 p-8 rounded-xl w-full max-w-lg text-center border border-slate-700">
                  <h2 className="text-xl font-bold text-slate-100 mb-4">
                     Confirmer la suppression
                  </h2>
                  <p className="text-slate-300 mb-6">
                     Êtes-vous sûr de vouloir supprimer l'annonce : "
                     {annonceToDelete?.categorie}" ?
                  </p>
                  <div className="flex justify-center space-x-4">
                     <button
                        onClick={() => setIsDeleteModalOpen(false)}
                        className="px-6 py-2 font-semibold rounded-lg shadow-md bg-slate-700 hover:text-white hover:bg-slate-600 text-white">
                        Annuler
                     </button>
                     <button
                        onClick={confirmDelete}
                        className="px-6 py-2  font-semibold rounded-lg shadow-md bg-red-600 hover:text-white hover:bg-red-700 text-white">
                        Supprimer
                     </button>
                  </div>
               </div>
            </Modal>
         )}
         {isDetailModalOpen && (
            <AnnonceDetailPopup
               annonce={annonceToView}
               onClose={() => setIsDetailModalOpen(false)}
            />
         )}
         {annonces.length === 0 && !loading ? (
            <div className="text-center p-4 bg-slate-950 rounded-lg shadow-md mt-4 border border-slate-700">
               <p className="text-slate-300 text-lg mb-4">
                  Vous n'avez posté aucune annonce pour le moment.
               </p>
            </div>
         ) : (
            <div>
               <div className="overflow-x-auto shadow-md sm:rounded-lg">
                  <table className="w-full text-sm text-left text-slate-300">
                     <thead className="text-xs text-slate-400 uppercase bg-slate-900/80">
                        <tr>
                           <th scope="col" className="px-6 py-3">
                              Image
                           </th>
                           <th scope="col" className="px-6 py-3">
                              Type de déchet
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
                              Vues
                           </th>
                           <th scope="col" className="px-6 py-3">
                              Detail
                           </th>
                           <th scope="col" className="px-6 py-3">
                              Actions
                           </th>
                        </tr>
                     </thead>
                     <tbody>
                        {annonces.map((annonce) => (
                           <AnnonceRow
                              key={annonce._id}
                              annonce={annonce}
                              canEditOrDelete={canEditOrDelete}
                              handleOpenEditModal={handleOpenEditModal}
                              handleDelete={handleDelete}
                              handleOpenDetailModal={handleOpenDetailModal}
                           />
                        ))}
                     </tbody>
                  </table>
               </div>

               {renderPagination()}
            </div>
         )}
      </div>
   );
};

export default MesAnnoncesPage;
