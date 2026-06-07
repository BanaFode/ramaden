import React from 'react';
import FinanceTabs from '../../components/admin/FinanceTabs';

/**
 * @component FinancePage
 * @description Page principale pour la gestion financière dans le panneau d'administration.
 * Affiche un titre et intègre le composant FinanceTabs pour la navigation entre les sections financières.
 */
const FinancePage = () => {
  return (
    <div className="admin-page">
      <h1>Gestion Financière</h1>
      {/* Rendu du composant FinanceTabs qui gère les différentes sections financières */}
      <FinanceTabs />
    </div>
  );
};

export default FinancePage;