import React, { useState, useEffect } from 'react';
import AnnoncesTab from './gestion/AnnoncesTab';
import UtilisateursTab from './gestion/UtilisateursTab';
import ValidationTab from './gestion/ValidationTab';
import StatistiquesTab from './finance/StatistiquesTab';
import AdminLogsTab from './AdminLogsTab';

const AdminTabs = () => {
   const [activeTab, setActiveTab] = useState('statistiques');

   useEffect(() => {
      // Masquer le footer global pour les pages d'administration
      const footer = document.querySelector('footer');
      if (footer) {
         footer.style.display = 'none';
      }
      return () => {
         // Réafficher le footer quand on quitte l'administration
         if (footer) {
            footer.style.display = '';
         }
      };
   }, []);

   const tabs = [
      { id: 'statistiques', label: 'Statistiques Générales' },
      { id: 'annonces', label: 'Annonces' },
      { id: 'validation', label: 'Validation' },
      { id: 'utilisateurs', label: 'Utilisateurs' },
      { id: 'adminlogs', label: 'Activités Admin' },
   ];

   return (
      <div className="bg-slate-950/95 border border-slate-700 shadow-2xl rounded-3xl overflow-hidden">
         {/* entete panneau administrateur */}

         <div className="relative bg-[url('/img-electronique.png')] bg-cover bg-center p-3 ">
            <div className="absolute inset-0 bg-black opacity-50"></div>
            <h1 className="relative z-10 text-3xl font-bold text-white mb-6 text-center">
               Panneau d'Administration
            </h1>
            <nav
               className="relative z-10 flex flex-wrap justify-center gap-2 mb-6"
               role="tablist">
               {tabs.map((tab) => (
                  <button
                     key={tab.id}
                     id={`tab-${tab.id}`}
                     role="tab"
                     aria-selected={activeTab === tab.id}
                     aria-controls={`panel-${tab.id}`}
                     className={`py-3 px-4 text-sm font-medium transition-colors duration-200 ease-in-out rounded-lg ${
                        activeTab === tab.id
                           ? 'bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 text-slate-950 shadow-lg'
                           : 'bg-slate-800/90 text-slate-200 hover:bg-slate-700'
                     }`}
                     onClick={() => setActiveTab(tab.id)}>
                     {tab.label}
                  </button>
               ))}
            </nav>
         </div>
         <div
            id={`panel-${activeTab}`}
            role="tabpanel"
            aria-labelledby={`tab-${activeTab}`}
            className="p-4 bg-slate-900/90 border-t border-slate-700 min-h-[200px]">
            {activeTab === 'statistiques' && <StatistiquesTab />}
            {activeTab === 'annonces' && <AnnoncesTab />}
            {activeTab === 'validation' && <ValidationTab />}
            {activeTab === 'utilisateurs' && <UtilisateursTab />}
            {activeTab === 'adminlogs' && <AdminLogsTab />}
         </div>
      </div>
   );
};

export default AdminTabs;
