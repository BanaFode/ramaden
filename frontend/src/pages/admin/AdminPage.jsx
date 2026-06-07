import React from 'react';
import AdminTabs from '../../components/admin/AdminTabs'; // Importation du nouveau composant AdminTabs

/**
 * @component AdminPage
 * @description Page principale du panneau d'administration.
 * Affiche un titre et intègre le composant AdminTabs pour la navigation entre les sections d'administration.
 */
const AdminPage = () => {
  return (
    <div className="admin-page">
      {/* Rendu du composant AdminTabs qui gère les différentes sections de l'administration */}
      <AdminTabs />
    </div>
  );
};

export default AdminPage;