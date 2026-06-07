/**
 * @file StatistiquesTab.jsx
 * @description Ce composant affiche un tableau de bord des statistiques générales pour l'administrateur.
 * Il récupère les données depuis l'API et les présente sous forme de cartes.
 */

import React, { useState, useEffect, useCallback } from 'react';
import api from '@/utils/api';
import {
   FaUsers,
   FaBox,
   FaCheckCircle,
   FaTimesCircle,
   FaHandHoldingUsd,
   FaDollarSign,
   FaShoppingCart,
   FaUserCheck,
   FaUserTimes,
   FaUserShield,
   FaTag,
} from 'react-icons/fa';
import { MdPendingActions } from 'react-icons/md';

/**
 * @component StatCard
 * @description Un composant de carte réutilisable pour afficher une statistique individuelle.
 */
const StatCard = ({ title, value, icon }) => (
   <div className="bg-slate-950/90 p-4 rounded-3xl shadow-inner border border-slate-800">
      <p className="text-sm font-medium text-slate-400 truncate">{title}</p>
      <div className="flex items-center mt-2">
         <div className="mr-3">{icon}</div>
         <p className="font-semibold text-slate-100 truncate">{value}</p>
      </div>
   </div>
);

/**
 * @component StatGroupCard
 * @description Un composant pour regrouper des StatCards sous un titre commun.
 */
const StatGroupCard = ({ title, children }) => (
   <div className="bg-slate-950/90 p-4 rounded-3xl shadow-xl border border-slate-700">
      <h3 className="text-xl font-bold text-slate-100 mb-4">{title}</h3>
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">{children}</div>
   </div>
);

/**
 * @component StatistiquesTab
 * @description Le composant principal pour l'onglet des statistiques dans le panneau d'administration.
 */
const StatistiquesTab = () => {
   const [stats, setStats] = useState(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);

   const fetchStatistiques = useCallback(async () => {
      setLoading(true);
      try {
         const response = await api.get('/admin/statistiques');
         setStats(response.data);
      } catch (err) {
         console.error('Error fetching stats:', err);
         setError('Erreur lors de la récupération des statistiques.');
      } finally {
         setLoading(false);
      }
   }, []);

   useEffect(() => {
      fetchStatistiques();
   }, [fetchStatistiques]);

   if (loading)
      return <p className="text-slate-200">Chargement des statistiques...</p>;
   if (error) return <p className="text-red-300">{error}</p>;
   if (!stats)
      return <p className="text-slate-400">Aucune statistique disponible.</p>;

   return (
      <div className="space-y-6 text-slate-100">
         <h2 className="text-2xl font-bold text-slate-100 mb-6">
            Statistiques Générales
         </h2>
         <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            <StatGroupCard title="Utilisateurs">
               <StatCard
                  title="Utilisateurs inscrits"
                  value={stats.totalUsers}
                  icon={<FaUsers className="h-6 w-6 text-blue-500" />}
               />
               <StatCard
                  title="Utilisateurs vérifiés"
                  value={stats.verifiedUsers}
                  icon={<FaUserCheck className="h-6 w-6 text-cyan-500" />}
               />
               <StatCard
                  title="Utilisateurs non vérifiés"
                  value={stats.unverifiedUsers}
                  icon={<FaUserTimes className="h-6 w-6 text-orange-500" />}
               />
               <StatCard
                  title="Administrateurs"
                  value={stats.adminUsers}
                  icon={<FaUserShield className="h-6 w-6 text-slate-400" />}
               />
            </StatGroupCard>

            <StatGroupCard title="Annonces">
               <StatCard
                  title="Annonces créées"
                  value={stats.totalDechets}
                  icon={<FaBox className="h-6 w-6 text-green-500" />}
               />
               <StatCard
                  title="Annonces en attente"
                  value={stats.pendingDechets}
                  icon={
                     <MdPendingActions className="h-6 w-6 text-yellow-500" />
                  }
               />
               <StatCard
                  title="Annonces validées"
                  value={stats.approvedDechets}
                  icon={<FaCheckCircle className="h-6 w-6 text-teal-500" />}
               />
               <StatCard
                  title="Annonces refusées"
                  value={stats.rejectedDechets}
                  icon={<FaTimesCircle className="h-6 w-6 text-red-500" />}
               />
            </StatGroupCard>

            <StatGroupCard title="Finances">
               <StatCard
                  title="Annonces vendues"
                  value={stats.soldDechets ?? 0}
                  icon={
                     <FaHandHoldingUsd className="h-6 w-6 text-purple-500" />
                  }
               />
               <StatCard
                  title="Total des ventes"
                  value={stats.totalSales ?? 0}
                  icon={<FaShoppingCart className="h-6 w-6 text-indigo-500" />}
               />
               <StatCard
                  title="Revenu total"
                  value={`${stats.totalRevenue ?? 0} GNF`}
                  icon={<FaDollarSign className="h-6 w-6 text-pink-500" />}
               />
               <StatCard
                  title="Prix moyen des déchets"
                  value={`${(stats.averageDechetPrice ?? 0).toFixed(2)} GNF`}
                  icon={<FaTag className="h-5 w-5 text-fuchsia-500" />}
               />
            </StatGroupCard>
         </div>
      </div>
   );
};

export default StatistiquesTab;
