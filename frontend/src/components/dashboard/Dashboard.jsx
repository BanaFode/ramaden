import React, { useEffect, useState } from 'react';
import { getUserStats } from '../../utils/api';
import {
   FaEye,
   FaBullhorn,
   FaCheckCircle,
   FaTimesCircle,
   FaBan,
   FaChartBar,
   FaDollarSign,
} from 'react-icons/fa';
import { MdPendingActions } from 'react-icons/md';

/**
 * @component StatCard
 * @description Un composant de carte réutilisable pour afficher une statistique individuelle.
 */
const StatCard = ({ title, value, icon, colorClass = 'text-blue-500' }) => (
   <div className="bg-slate-950 p-4 rounded-xl shadow-inner border border-slate-800 transition-all duration-300">
      <p className="text-sm font-medium text-slate-400 uppercase tracking-wider mb-2">
         {title}
      </p>
      <div className="flex items-center">
         <div className={`text-2xl mr-3 ${colorClass}`}>{icon}</div>
         <p className="text-2xl font-ebold text-slate-100">{value}</p>
      </div>
   </div>
);

/**
 * @component AnnonceCard
 * @description Un composant de carte pour afficher une annonce individuelle.
 */
const AnnonceCard = ({ annonce }) => (
   <div className="bg-slate-950 p-4 rounded-lg shadow-sm flex items-center justify-between gap-4 border border-slate-700 hover:border-slate-600 transition-colors duration-200">
      <div className="flex-grow">
         <p className="font-semibold text-slate-100 truncate">
            {annonce.categorie} {annonce.poids} <span> {annonce.unite}</span>
         </p>
      </div>
      <div className="flex items-center gap-3 flex-shrink-0">
         <span className="font-bold text-base flex items-center bg-slate-800 text-orange-500 px-3 py-1 rounded-full">
            {annonce.vues} <FaEye className="ml-2 text-orange-500" />
         </span>
      </div>
   </div>
);

const Dashboard = () => {
   const [stats, setStats] = useState(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);

   useEffect(() => {
      // Masquer le footer global pour le tableau de bord
      const footer = document.querySelector('footer');
      if (footer) {
         footer.style.display = 'none';
      }
      return () => {
         // Réafficher le footer en quittant le dashboard
         if (footer) {
            footer.style.display = '';
         }
      };
   }, []);

   useEffect(() => {
      const fetchStats = async () => {
         try {
            const response = await getUserStats();
            setStats(response.data);
         } catch (err) {
            setError('Erreur lors de la récupération des statistiques');
            console.error(err);
         } finally {
            setLoading(false);
         }
      };

      fetchStats();
   }, []);

   if (loading) {
      return (
         <div className="flex justify-center items-center min-h-screen text-xl text-slate-400">
            Chargement des statistiques...
         </div>
      );
   }

   if (error) {
      return (
         <div className="flex justify-center items-center min-h-screen text-xl text-red-500">
            {error}
         </div>
      );
   }

   if (!stats) {
      return (
         <div className="flex justify-center items-center min-h-screen text-xl text-slate-400">
            Aucune statistique à afficher.
         </div>
      );
   }

   const {
      totalAnnonces,
      totalVues,
      statsParStatut,
      topAnnonces,
      totalRevenue,
   } = stats;

   const averageViews =
      totalAnnonces > 0 ? (totalVues / totalAnnonces).toFixed(2) : 0;

   const statusCards = Object.entries(statsParStatut).map(([statut, count]) => {
      let icon, title, colorClass;
      switch (statut) {
         case 'en_attente':
            title = 'Annonces en attente';
            icon = <MdPendingActions />;
            colorClass = 'text-yellow-500';
            break;
         case 'valide':
            title = 'Annonces validées';
            icon = <FaCheckCircle />;
            colorClass = 'text-green-500';
            break;
         case 'vendu':
            title = 'Annonces vendues';
            icon = <FaCheckCircle />;
            colorClass = 'text-purple-500';
            break;
         case 'refuse':
            title = 'Annonces refusées';
            icon = <FaTimesCircle />;
            colorClass = 'text-red-500';
            break;
         case 'desactive':
            title = 'Annonces désactivées';
            icon = <FaBan />;
            colorClass = 'text-gray-500';
            break;
         default:
            title = `Annonces ${statut}`;
            icon = null;
            colorClass = 'text-gray-700';
      }
      return (
         <StatCard
            key={statut}
            title={title}
            value={count}
            icon={icon}
            colorClass={colorClass}
         />
      );
   });

   return (
      <div className="bg-slate-950 min-h-screen pb-10">
         {/* Header Section */}
         <div className="relative bg-[url(./img-electronique.png)] bg-cover bg-center py-6 mb-10">
            <div className="absolute inset-0 bg-black opacity-60"></div>
            <div className="relative z-10 text-center max-w-4xl mx-auto px-4">
               <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white leading-tight mb-2">
                  Votre Tableau de Bord
               </h1>
               <p className="text-lg sm:text-xl text-slate-200">
                  Un aperçu détaillé de vos activités et performances.
               </p>
            </div>
         </div>

         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-slate-100 mb-6">
               Statistiques Générales
            </h2>{' '}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
               {/* Left Column: General and Status Stats */}
               <div className="lg:col-span-2 space-y-8">
                  {/* General Statistics */}
                  <section>
                     <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
                        <StatCard
                           title="Annonces totales"
                           value={totalAnnonces}
                           icon={<FaBullhorn />}
                           colorClass="text-indigo-600"
                        />
                        <StatCard
                           title="Vues totales"
                           value={totalVues}
                           icon={<FaEye />}
                           colorClass="text-green-600"
                        />
                        <StatCard
                           title="Vues moyennes"
                           value={averageViews}
                           icon={<FaChartBar />}
                           colorClass="text-yellow-600"
                        />
                        <StatCard
                           title="Revenu total"
                           value={`${totalRevenue} GNF`}
                           icon={<FaDollarSign />}
                           colorClass="text-purple-600"
                        />
                     </div>
                  </section>

                  {/* Statistics by Status */}
                  <section>
                     <h2 className="text-2xl font-bold text-slate-100 mb-4">
                        Statistiques par Statut
                     </h2>
                     <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                        {statusCards}
                     </div>
                  </section>
               </div>

               {/* Right Column: Top Announcements */}
               <div className="lg:col-span-1">
                  <section className="bg-slate-900 p-6 rounded-xl shadow-md border border-slate-700">
                     <h2 className="text-2xl font-bold text-slate-100 mb-5">
                        Top 5 des Annonces
                     </h2>
                     <div className="space-y-4">
                        {topAnnonces.length > 0 ? (
                           topAnnonces.map((annonce) => (
                              <AnnonceCard
                                 key={annonce._id}
                                 annonce={annonce}
                              />
                           ))
                        ) : (
                           <p className="text-gray-600 text-center py-4">
                              Aucune annonce à afficher.
                           </p>
                        )}
                     </div>
                  </section>
               </div>
            </div>
         </div>
      </div>
   );
};

export default Dashboard;
