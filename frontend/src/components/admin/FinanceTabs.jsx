import React, { useState } from 'react';
import StatistiquesTab from './finance/StatistiquesTab';

/**
 * @component FinanceTabs
 * @description Composant gérant l'interface à onglets pour la section Finance du panneau d'administration.
 * Permet de naviguer entre les statistiques générales et le suivi des paiements.
 */
const FinanceTabs = () => {
   // État pour gérer l'onglet actuellement actif. Par défaut, l'onglet 'statistiques' est actif.
   const [activeTab, setActiveTab] = useState('statistiques');

   /**
    * @function renderTabContent
    * @description Rend le contenu de l'onglet actif en fonction de la valeur de `activeTab`.
    * @returns {JSX.Element} Le composant correspondant à l'onglet actif.
    */
   const renderTabContent = () => {
      switch (activeTab) {
         case 'statistiques':
            return <StatistiquesTab />;
         case 'statistiquesGenerales':
            return <StatistiquesTab />;
         default:
            return <StatistiquesTab />;
      }
   };

   return (
      <div className="p-4 bg-slate-950 border border-slate-700 rounded-3xl shadow-2xl">
         <nav
            className="flex flex-wrap gap-3 border-b border-slate-700 pb-4 mb-6"
            role="tablist">
            {[
               { id: 'statistiques', label: 'Statistiques Générales' },
               {
                  id: 'statistiquesGenerales',
                  label: 'Statistiques Détaillées',
               },
            ].map((tab) => (
               <button
                  key={tab.id}
                  id={`tab-${tab.id}`}
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls={`panel-${tab.id}`}
                  className={`py-3 px-4 text-sm font-medium transition-colors duration-200 ease-in-out rounded-lg w-full sm:w-auto ${activeTab === tab.id ? 'bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 text-slate-950 shadow-lg' : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'}`}
                  onClick={() => setActiveTab(tab.id)}>
                  {tab.label}
               </button>
            ))}
         </nav>
         <div
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            className="p-4 bg-slate-900/90 rounded-3xl shadow-xl border border-slate-700">
            {renderTabContent()}
         </div>
      </div>
   );
};

export default FinanceTabs;
