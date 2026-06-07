import React, { useState, useEffect, useCallback } from 'react';
import api from '@/utils/api';
import Modal from '@/components/ui/Modal';
import UtilisateurForm from './UtilisateurForm';
import { FaEye } from 'react-icons/fa';

const getSafePath = (path) => {
   if (path) {
      let correctedPath = path.replace(/\\/g, '/');
      if (correctedPath.startsWith('uploads/')) {
         correctedPath = correctedPath.substring('uploads/'.length);
      }
      return correctedPath;
   }
   return '';
};

const UserRow = ({
   user,
   firstAdminId,
   adminCount,
   handleOpenEditModal,
   openConfirmModal,
   handleDeleteUser,
   handleVerifyUser,
   handleUnverifyUser,
}) => {
   const safeCarteIdentite = getSafePath(user.carteIdentite);
   const isLastAdmin = user.role === 'admin' && adminCount === 1;
   const isFirstAdmin = user._id === firstAdminId;

   return (
      <tr
         key={user._id}
         className="border-b border-slate-700 bg-slate-950/90 hover:bg-slate-900/80">
         <td className="px-6 py-2 font-medium text-slate-100 whitespace-nowrap">
            {user.nom}
         </td>
         <td className="px-6 py-3">{user.email}</td>
         <td className="px-6 py-3">{user.role}</td>
         <td className="px-6 py-3">{user.contactTel}</td>
         <td className="px-6 py-3">
            {safeCarteIdentite ? (
               <a
                  href={`${(
                     import.meta.env.VITE_API_BASE_URL ||
                     'http://localhost:3000/api'
                  ).replace(
                     '/api',
                     ''
                  )}/uploads/user_documents/${safeCarteIdentite}`}
                  target="_blank"
                  rel="noopener noreferrer">
                  <FaEye className="ml-5 text-orange-500" />
               </a>
            ) : (
               'N/A'
            )}
         </td>
         <td className="px-6 py-3">
            {user.verifie ? (
               <span className="text-green-500 font-semibold">Oui</span>
            ) : (
               <span className="text-red-500 font-semibold">Non</span>
            )}
         </td>
         <td className="px-6 py-3 flex items-center space-x-2">
            <button
               onClick={() => handleOpenEditModal(user)}
               className="px-4 py-1 text-sm font-medium rounded-lg bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:text-slate-950 text-slate-950 shadow-lg">
               Modifier
            </button>
            <button
               onClick={() =>
                  openConfirmModal(
                     user,
                     () => handleDeleteUser(user._id),
                     `Êtes-vous sûr de vouloir supprimer l'utilisateur ${user.nom} ?`
                  )
               }
               disabled={isLastAdmin || isFirstAdmin}
               className="px-4 py-1 text-sm font-medium rounded-lg bg-red-600 hover:text-white hover:bg-red-700 text-white disabled:opacity-50 disabled:cursor-not-allowed">
               Supprimer
            </button>
            {!user.verifie &&
               (user.role === 'reparateur' ||
                  user.role === 'vendeur' ||
                  user.role === 'collecteur' ||
                  user.role === 'acheteur' ||
                  user.role === 'maintenancier' ||
                  user.role === 'electricien' ||
                  user.role === 'specialisteDiagnostic' ||
                  user.role === 'particulier' ||
                  user.role === 'autre') && (
                  <button
                     onClick={() =>
                        openConfirmModal(
                           user,
                           () => handleVerifyUser(user._id),
                           `Êtes-vous sûr de vouloir vérifier l'utilisateur ${user.nom} ?`
                        )
                     }
                     className="px-4 py-1 text-sm font-medium rounded-lg bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:text-slate-950 text-slate-950 shadow-lg">
                     Vérifier
                  </button>
               )}
            {user.verifie &&
               (user.role === 'reparateur' ||
                  user.role === 'vendeur' ||
                  user.role === 'collecteur' ||
                  user.role === 'acheteur' ||
                  user.role === 'maintenancier' ||
                  user.role === 'electricien' ||
                  user.role === 'specialisteDiagnostic' ||
                  user.role === 'particulier' ||
                  user.role === 'autre') && (
                  <button
                     onClick={() =>
                        openConfirmModal(
                           user,
                           () => handleUnverifyUser(user._id),
                           `Êtes-vous sûr de vouloir bloquer l'utilisateur ${user.nom} ?`
                        )
                     }
                     className="px-4 py-1 text-sm font-medium rounded-lg bg-slate-700 hover:text-white hover:bg-slate-600 text-white">
                     Bloquer
                  </button>
               )}
         </td>
      </tr>
   );
};

const UtilisateursTab = () => {
   const [users, setUsers] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState('');
   const [isModalOpen, setIsModalOpen] = useState(false);
   const [userToEdit, setUserToEdit] = useState(null);
   const [firstAdminId, setFirstAdminId] = useState(null);
   const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
   const [itemToConfirm, setItemToConfirm] = useState(null);
   const [confirmAction, setConfirmAction] = useState(null);
   const [confirmMessage, setConfirmMessage] = useState('');

   const [page, setPage] = useState(1);
   const [limit] = useState(10);
   const [total, setTotal] = useState(0);
   const totalPages = Math.ceil(total / limit);

   const fetchUsers = useCallback(async () => {
      setLoading(true);
      try {
         const response = await api.get('/admin/users', {
            params: {
               page: page,
               limit: limit,
            },
         });
         setUsers(response.data.users);
         setTotal(response.data.total);
      } catch (err) {
         setError('Erreur lors de la récupération des utilisateurs.');
         console.error(err);
      } finally {
         setLoading(false);
      }
   }, [page, limit]);

   const fetchFirstAdmin = useCallback(async () => {
      try {
         const response = await api.get('/admin/users/first-admin');
         setFirstAdminId(response.data._id);
      } catch (err) {
         console.error(
            'Erreur lors de la récupération du premier administrateur',
            err
         );
      }
   }, []);

   useEffect(() => {
      fetchUsers();
      fetchFirstAdmin();
   }, [fetchUsers, fetchFirstAdmin]);

   const openConfirmModal = (item, action, message) => {
      setItemToConfirm(item);
      setConfirmAction(() => action);
      setConfirmMessage(message);
      setIsConfirmModalOpen(true);
   };

   const closeConfirmModal = () => {
      setIsConfirmModalOpen(false);
      setItemToConfirm(null);
      setConfirmAction(null);
      setConfirmMessage('');
   };

   const handleVerifyUser = async (userId) => {
      try {
         await api.patch(`/admin/users/${userId}/verify`);
         fetchUsers();
      } catch {
         setError("Erreur lors de la vérification de l'utilisateur.");
      }
      closeConfirmModal();
   };

   const handleUnverifyUser = async (userId) => {
      try {
         await api.patch(`/admin/users/${userId}/unverify`);
         fetchUsers();
      } catch {
         setError(
            "Erreur lors de l'annulation de la vérification de l'utilisateur."
         );
      }
      closeConfirmModal();
   };

   const handleDeleteUser = async (userId) => {
      try {
         await api.delete(`/admin/users/${userId}`);
         fetchUsers();
      } catch (err) {
         setError(
            err.response?.data?.message ||
               "Erreur lors de la suppression de l'utilisateur."
         );
      }
      closeConfirmModal();
   };

   const handleOpenEditModal = (user) => {
      setUserToEdit(user);
      setIsModalOpen(true);
   };

   const handleFormSuccess = () => {
      setIsModalOpen(false);
      setUserToEdit(null);
      fetchUsers();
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

   const adminCount = users.filter((u) => u.role === 'admin').length;

   if (error)
      return (
         <div
            className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-2 rounded-2xl relative transition-opacity duration-500 ease-in-out opacity-100"
            role="alert">
            <strong className="font-bold">Erreur:</strong>
            <span className="block sm:inline"> {error}</span>
         </div>
      );

   return (
      <div className="space-y-6 text-slate-100">
         <h2 className="text-2xl font-bold text-slate-100 mb-6">
            Gestion des Utilisateurs
         </h2>
         <div className="overflow-x-auto shadow-xl sm:rounded-3xl border border-slate-700 bg-slate-950">
            <table className="w-full text-sm text-left text-slate-300">
               <thead className="text-xs text-slate-400 uppercase bg-slate-900/80">
                  <tr>
                     <th scope="col" className="px-6">
                        Nom
                     </th>
                     <th scope="col" className="px-6">
                        Email
                     </th>
                     <th scope="col" className="px-6">
                        Rôle
                     </th>
                     <th scope="col" className="px-6">
                        Téléphone
                     </th>
                     <th scope="col" className="px-6">
                        Carte d'identité
                     </th>
                     <th scope="col" className="px-6">
                        Statut
                     </th>
                     <th scope="col" className="px-6">
                        Actions
                     </th>
                  </tr>
               </thead>
               <tbody className="bg-slate-950 divide-y divide-slate-700">
                  {users.map((user) => (
                     <UserRow
                        key={user._id}
                        user={user}
                        firstAdminId={firstAdminId}
                        adminCount={adminCount}
                        handleOpenEditModal={handleOpenEditModal}
                        openConfirmModal={openConfirmModal}
                        handleDeleteUser={handleDeleteUser}
                        handleVerifyUser={handleVerifyUser}
                        handleUnverifyUser={handleUnverifyUser}
                     />
                  ))}
               </tbody>
            </table>
         </div>
         {users.length === 0 && !loading && !error && (
            <p className="text-center p-4 text-slate-400">
               Aucun utilisateur trouvé.
            </p>
         )}

         {renderPagination()}

         {isModalOpen && (
            <Modal
               onClose={() => setIsModalOpen(false)}
               showCloseButton={false}
               maxWidth="max-w-2xl">
               <UtilisateurForm
                  onSuccess={handleFormSuccess}
                  userToEdit={userToEdit}
                  onCancel={() => setIsModalOpen(false)}
                  firstAdminId={firstAdminId}
               />
            </Modal>
         )}

         {isConfirmModalOpen && (
            <Modal onClose={closeConfirmModal}>
               <div className="p-6 rounded-3xl bg-slate-950 border border-slate-700 shadow-xl">
                  <h2 className="text-xl font-semibold text-slate-100 mb-4">
                     Confirmer l'action
                  </h2>
                  <p className="text-slate-300 mb-6">{confirmMessage}</p>
                  <div className="flex justify-end space-x-4">
                     <button
                        onClick={closeConfirmModal}
                        className="px-6 py-2 font-semibold rounded-lg shadow-md bg-slate-700 hover:bg-slate-600 text-white">
                        Annuler
                     </button>
                     <button
                        onClick={() => confirmAction(itemToConfirm)}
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

export default UtilisateursTab;
