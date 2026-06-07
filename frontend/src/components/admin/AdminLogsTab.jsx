import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { FaEye } from 'react-icons/fa';
import Modal from '../ui/Modal'; // Import du composant Modal

const AdminLogsTab = () => {
   const [logs, setLogs] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   const [page, setPage] = useState(1);
   const [limit] = useState(10);
   const [totalPages, setTotalPages] = useState(0);
   const [totalLogs, setTotalLogs] = useState(0);
   const [selectedLog, setSelectedLog] = useState(null); // Pour stocker le log sélectionné
   const [isModalOpen, setIsModalOpen] = useState(false); // Pour gérer la visibilité de la modal

   useEffect(() => {
      const fetchAdminLogs = async () => {
         setLoading(true);
         try {
            const token = localStorage.getItem('token');
            const response = await axios.get(
               `${import.meta.env.VITE_API_BASE_URL}/admin/logs`,
               {
                  headers: {
                     Authorization: `Bearer ${token}`,
                  },
                  params: {
                     page,
                     limit,
                  },
               }
            );
            setLogs(response.data.logs);
            setTotalPages(Math.ceil(response.data.total / limit));
            setTotalLogs(response.data.total);
         } catch (err) {
            console.error('Error fetching admin logs:', err);
            setError('Failed to fetch admin logs. Please try again later.');
         } finally {
            setLoading(false);
         }
      };

      fetchAdminLogs();
   }, [page, limit]);

   // Fonctions pour ouvrir et fermer la modal
   const openModal = (log) => {
      setSelectedLog(log);
      setIsModalOpen(true);
   };

   const closeModal = () => {
      setIsModalOpen(false);
      setSelectedLog(null);
   };

   const handlePreviousPage = () => {
      setPage((prevPage) => Math.max(prevPage - 1, 1));
   };

   const handleNextPage = () => {
      setPage((prevPage) => Math.min(prevPage + 1, totalPages));
   };

   const handlePageClick = (pageNumber) => {
      setPage(pageNumber);
   };

   const truncateDescription = (description) => {
      if (description.length > 50) {
         return description.substring(0, 50) + '...';
      }
      return description;
   };

   const renderLogData = (data) => {
      if (!data) {
         return <p className="text-sm text-slate-100">N/A</p>;
      }

      return (
         <div className="text-sm text-slate-100 bg-slate-900/90 p-4 rounded-2xl border border-slate-700">
            {Object.entries(data).map(([key, value]) => {
               // Special rendering for 'proprietaire'
               if (
                  key === 'proprietaire' &&
                  typeof value === 'object' &&
                  value !== null
               ) {
                  return (
                     <div key={key} className="mb-2">
                        <p className="font-semibold capitalize">{key}:</p>
                        <div className="pl-4">
                           <p>
                              <span className="font-semibold">Nom:</span>{' '}
                              {value.nom}
                           </p>
                           <p>
                              <span className="font-semibold">Email:</span>{' '}
                              {value.email}
                           </p>
                        </div>
                     </div>
                  );
               }

               // Special rendering for 'champsConsernés'
               if (
                  key === 'champsConsernés' &&
                  typeof value === 'object' &&
                  value !== null
               ) {
                  return (
                     <div key={key} className="mb-2">
                        <p className="font-semibold capitalize">{key}:</p>
                        <div className="pl-4">
                           {Object.entries(value).map(([field, fieldValue]) => (
                              <p key={field}>
                                 <span className="font-semibold">{field}:</span>{' '}
                                 {fieldValue.toString()}
                              </p>
                           ))}
                        </div>
                     </div>
                  );
               }

               if (typeof value === 'object' && value !== null) {
                  return (
                     <div key={key} className="mb-2">
                        <p className="font-semibold capitalize">{key}:</p>
                        <pre className="whitespace-pre-wrap text-xs bg-slate-800 p-2 rounded-lg text-slate-100">
                           {JSON.stringify(value, null, 2)}
                        </pre>
                     </div>
                  );
               }

               return (
                  <p key={key}>
                     <span className="font-semibold capitalize">{key}:</span>{' '}
                     {value.toString()}
                  </p>
               );
            })}
         </div>
      );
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
                     ? 'z-10 bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 border-cyan-500 text-slate-950'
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
         <div className="text-center py-4 text-slate-200">
            Chargement des activités de l'administrateur...
         </div>
      );
   }

   if (error) {
      return <div className="text-center py-4 text-red-300">{error}</div>;
   }

   return (
      <div className="space-y-6 text-slate-100">
         <h2 className="text-2xl font-bold text-slate-100 mb-6">
            Activités administrateur ({totalLogs})
         </h2>
         {logs.length === 0 ? (
            <p className="text-center text-slate-400">
               Pas de données des activités de l'administrateur.
            </p>
         ) : (
            <>
               <div className="overflow-x-auto bg-slate-950 shadow-xl rounded-3xl border border-slate-700">
                  <table className="min-w-full divide-y divide-slate-700">
                     <thead className="bg-slate-900/80">
                        <tr>
                           <th
                              scope="col"
                              className="px-5 py-2 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                              Date
                           </th>
                           <th
                              scope="col"
                              className="px-5 py-2 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                              Admin
                           </th>
                           <th
                              scope="col"
                              className="px-5 py-2 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                              Action
                           </th>
                           <th
                              scope="col"
                              className="px-5 py-2 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                              Propriétaire
                           </th>
                           <th
                              scope="col"
                              className="px-5 py-2 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                              Description
                           </th>
                           <th
                              scope="col"
                              className="px-5 py-2 text-left text-xs font-medium text-slate-400 uppercase tracking-wider">
                              Détails
                           </th>
                        </tr>
                     </thead>
                     <tbody className="bg-slate-950 divide-y divide-slate-800">
                        {logs.map((log) => (
                           <tr key={log._id}>
                              <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-100">
                                 {format(
                                    new Date(log.createdAt),
                                    'dd/MM/yyyy HH:mm',
                                    { locale: fr }
                                 )}
                              </td>
                              <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-100">
                                 {log.admin ? log.admin.nom : 'N/A'}
                              </td>
                              <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-100">
                                 {log.action}
                              </td>
                              <td className="px-5 py-4 whitespace-nowrap text-sm text-slate-100">
                                 {log.action === 'Suppression pièce' &&
                                 log.data.proprietaire
                                    ? log.data.proprietaire.nom
                                    : 'N/A'}
                              </td>
                              <td className="px-5 py-4 text-sm text-slate-100">
                                 {truncateDescription(log.description)}
                              </td>
                              <td className="px-5 py-4 text-sm text-slate-100">
                                 <button
                                    onClick={() => openModal(log)}
                                    className="text-cyan-400 hover:text-cyan-200"
                                    aria-label="Voir les données">
                                    <FaEye className="h-5 w-5" />
                                 </button>
                              </td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               </div>
               {renderPagination()}
            </>
         )}

         {isModalOpen && selectedLog && (
            <Modal onClose={closeModal} maxWidth="max-w-2xl">
               <div className="p-6">
                  <h3 className="text-lg font-medium leading-6 text-slate-100 mb-4">
                     Détails du Log
                  </h3>
                  <div className="mt-2 space-y-4">
                     <div>
                        <h4 className="text-sm font-medium text-slate-400">
                           Admin
                        </h4>
                        <p className="text-sm text-slate-100">
                           {selectedLog.admin
                              ? `${selectedLog.admin.nom} (${selectedLog.admin.email})`
                              : 'N/A'}
                        </p>
                     </div>
                     <div>
                        <h4 className="text-sm font-medium text-slate-400">
                           Action
                        </h4>
                        <p className="text-sm text-slate-100">
                           {selectedLog.action}
                        </p>
                     </div>
                     <div>
                        <h4 className="text-sm font-medium text-slate-400">
                           Type Cible
                        </h4>
                        <p className="text-sm text-slate-100">
                           {selectedLog.typeCible}
                        </p>
                     </div>
                     <div>
                        <h4 className="text-sm font-medium text-slate-400">
                           Description Complète
                        </h4>
                        <p className="text-sm text-slate-100">
                           {selectedLog.description}
                        </p>
                     </div>
                     <div>
                        <h4 className="text-sm font-medium text-slate-400">
                           Données
                        </h4>
                        {renderLogData(selectedLog.data)}
                     </div>
                  </div>
                  <div className="mt-6 text-right">
                     <button
                        type="button"
                        onClick={closeModal}
                        className="inline-flex justify-center rounded-md border border-transparent bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 px-4 py-2 text-sm font-medium text-slate-950 hover:from-emerald-600 hover:to-sky-600 focus:outline-none focus-visible:ring-2 focus-visible:ring-cyan-500 focus-visible:ring-offset-slate-950">
                        Fermer
                     </button>
                  </div>
               </div>
            </Modal>
         )}
      </div>
   );
};

export default AdminLogsTab;
