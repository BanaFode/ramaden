import React, { useState, useEffect, useMemo, useCallback } from 'react';
import api, { getImageUrl } from '../utils/api';
import { Link, useSearchParams } from 'react-router-dom';
import { useDebounce } from '../hooks/useDebounce';
import DechetFilter from '../components/filters/DechetFilter';

const PageToutDechet = () => {
   const [dechets, setDechets] = useState([]);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   const [page, setPage] = useState(1);
   const [limit] = useState(12);
   const [totalDechets, setTotalDechets] = useState(0);
   const [categories, setCategories] = useState([]);

   const [searchParams, setSearchParams] = useSearchParams();

   const filters = useMemo(
      () => ({
         categorie: searchParams.get('categorie') || '',
         typeRecyclage: searchParams.get('typeRecyclage') || '',
         ville: searchParams.get('ville') || '',
         minPrix: searchParams.get('minPrix') || '',
         maxPrix: searchParams.get('maxPrix') || '',
      }),
      [searchParams]
   );

   const debouncedTypeRecyclage = useDebounce(filters.typeRecyclage, 500);
   const debouncedVille = useDebounce(filters.ville, 500);

   const apiParams = useMemo(() => {
      const { categorie, ...restFilters } = filters;
      const params = {
         ...restFilters,
         typeRecyclage: debouncedTypeRecyclage,
         ville: debouncedVille,
      };

      if (
         categorie &&
         categorie !== 'categories' &&
         categorie !== 'all' &&
         categorie.trim() !== ''
      ) {
         params.categorie = categorie;
      }

      Object.keys(params).forEach((key) => {
         if (
            !params[key] ||
            params[key] === 'undefined' ||
            params[key] === 'null'
         ) {
            delete params[key];
         }
      });
      return params;
   }, [filters, debouncedTypeRecyclage, debouncedVille]);

   useEffect(() => {
      api.get('/dechets/categories')
         .then((response) => {
            setCategories(
               Array.isArray(response.data)
                  ? response.data
                  : response.data.categories || []
            );
         })
         .catch((err) => {
            console.error(
               'Erreur lors de la récupération des catégories:',
               err
            );
         });
   }, []);

   useEffect(() => {
      setLoading(true);
      setError(null);

      const params = { ...apiParams, page, limit };

      api.get('/dechets', { params })
         .then((response) => {
            setDechets(response.data.dechets);
            setTotalDechets(response.data.total);
         })
         .catch((err) => {
            console.error('Erreur lors de la récupération des déchets:', err);
            setError(
               'Impossible de charger les annonces. Veuillez réessayer plus tard.'
            );
         })
         .finally(() => {
            setLoading(false);
         });
   }, [page, limit, apiParams]);

   const handleFilterChange = useCallback(
      (newFilters) => {
         setPage(1);
         const { categorie, ...restOfNewFilters } = newFilters;
         const cleanedFilters = Object.fromEntries(
            Object.entries(restOfNewFilters).filter(([, value]) => value !== '')
         );
         if (categorie) {
            cleanedFilters.categorie = categorie;
         }
         setSearchParams(cleanedFilters, { replace: true });
      },
      [setSearchParams]
   );

   const handleResetFilters = useCallback(() => {
      setPage(1);
      setSearchParams({}, { replace: true });
   }, [setSearchParams]);

   const totalPages = Math.ceil(totalDechets / limit);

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
            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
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
               className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 relative inline-flex items-center px-4 py-2 border text-sm font-medium">
               1
            </button>
         );
         if (startPage > 2) {
            pageNumbers.push(
               <span
                  key="start-ellipsis"
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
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
                     : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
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
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-700">
                  ...
               </span>
            );
         }
         pageNumbers.push(
            <button
               key={totalPages}
               onClick={() => handlePageClick(totalPages)}
               className="bg-white border-gray-300 text-gray-500 hover:bg-gray-50 relative inline-flex items-center px-4 py-2 border text-sm font-medium">
               {totalPages}
            </button>
         );
      }

      pageNumbers.push(
         <button
            key="next"
            onClick={handleNextPage}
            disabled={page === totalPages}
            className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50">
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

   if (error) {
      return (
         <div
            className="bg-red-900/40 border border-red-600 text-red-200 px-4 py-3 rounded relative text-center"
            role="alert">
            <strong className="font-bold">Erreur:</strong>
            <span className="block sm:inline"> {error}</span>
         </div>
      );
   }

   return (
      <div className="home-page bg-slate-950 min-h-screen">
         <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <DechetFilter
               filters={filters}
               onFilterChange={handleFilterChange}
               onResetFilters={handleResetFilters}
               categories={categories}
            />

            {loading ? (
               <div className="text-center py-12">
                  <div className="loader ease-linear rounded-full border-8 border-t-8 border-slate-800 h-32 w-32 mx-auto"></div>
                  <p className="mt-4 text-lg font-semibold text-slate-300">
                     Chargement des déchets...
                  </p>
               </div>
            ) : (
               <>
                  <h2 className="text-3xl font-bold text-slate-100 mb-8">
                     Déchets récents
                  </h2>
                  {dechets.length === 0 ? (
                     <p className="text-center p-4 text-slate-400">
                        Aucune annonce de déchet ne correspond à vos critères de
                        recherche.
                     </p>
                  ) : (
                     <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 mb-12 py-8 px-4">
                        {dechets.map((dechet) => (
                           <div
                              key={dechet._id}
                              className="group bg-slate-950 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 overflow-hidden flex flex-col border border-slate-700">
                              <div className="relative overflow-hidden">
                                 <img
                                    src={
                                       dechet.images?.[0]
                                          ? getImageUrl(dechet.images[0])
                                          : '/placeholder.png'
                                    }
                                    alt={dechet.categorie}
                                    className="w-full text-amber-100 h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                                 />
                                 <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-5 py-4">
                                    <span className="inline-flex rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200">
                                       {dechet.categorie}
                                    </span>
                                 </div>
                              </div>
                              <div className="p-4 flex flex-col flex-grow">
                                 <div className=" text-sm text-slate-400">
                                 
                                    <p className="rounded-full bg-white/5 px-3 py-2">
                                       Ville : {dechet.ville} <span className=' ml-3'>Quantité : {dechet.poids} {dechet.unite}</span> 
                                    </p>
                                    <p className=" px-3 py-2">
                                       Disponibilité : {dechet.disponibilite}
                                    </p>
                                    <p className="rounded-full bg-white/5 px-3 py-2">
                                        {dechet.description}
                                    </p>
                                 </div>
                                 
                                 <div className="flex justify-between items-center mt-auto">
                                    <span className="text-xl font-bold text-slate-100">
                                       {dechet.prixParKilo === 0
                                          ? 'GRATUIT'
                                          : `${dechet.prixParKilo} GNF/kg`}
                                    </span>
                                    <Link
                                       to={`/dechets/${dechet._id}`}
                                       className="bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 text-slate-950 px-4 py-2 rounded-lg text-sm font-medium hover:from-emerald-600 hover:to-sky-600 transition-all">
                                       détails
                                    </Link>
                                 </div>
                              </div>
                           </div>
                        ))}
                     </div>
                  )}
                  {renderPagination()}
               </>
            )}
         </main>
      </div>
   );
};

export default PageToutDechet;
