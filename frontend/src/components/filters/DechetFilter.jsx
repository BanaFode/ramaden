import React from 'react';

/**
 * Filtre liste "Déchets" (modèle Dechet)
 * - Catégorie : combo (doit matcher le titre "Créer une nouvelle annonce de déchet")
 * - Ville : combo (toutes les villes de Guinée, côté front)
 * - Supprime les filtres "État" (selon demande)
 */
const VILLES_GUINEE = [
   'Boké',
   'Conakry',
   'Coyah',
   'Dubréka',
   'Fria',
   'Kankan',
   'Kindia',
   'Kissidougou',
   'Macenta',
   'Mamou',
   'Nzérékoré',
   'Pita',
   'Siguiri',
   'Télimélé',
   'Tougué',
   'Yomou',
   'Gaoual',
   'Dalaba',
   'Boffa',
   'Dabola',
   'Kouroussa',
   'Kerouanè',
   'Labe',
   'Lélouma',
   'Lola',
   'Forécariah',
   'Kérouané',
   'Mandiana',
   'Nzérékoré',
   'Guéckédou',
   'Koubia',
   'Koundara',
   'Dinguiraye',
];

const DechetFilter = ({
   filters,
   onFilterChange,
   onResetFilters,
   categories,
   villes,
}) => {
   const handleInputChange = (e) => {
      const { name, value } = e.target;
      onFilterChange({ ...filters, [name]: value });
   };

   const highlightCategories = ['organique', 'mixte'];
   const categoriesFromApi = Array.isArray(categories) ? categories : [];
   const categoriesSet = new Set(
      categoriesFromApi.map((cat) => cat.toLowerCase())
   );
   const categoriesList = [
      ...highlightCategories.filter((cat) => categoriesSet.has(cat)),
      ...[...categoriesFromApi]
         .filter((cat) => !highlightCategories.includes(cat.toLowerCase()))
         .sort((a, b) => a.localeCompare(b, 'fr', { sensitivity: 'base' })),
   ];
   const villesList =
      Array.isArray(villes) && villes.length > 0 ? villes : VILLES_GUINEE;

   const uniqueVillesList = [
      ...new Set(villesList.map((ville) => ville.trim())),
   ];

   const commonInputClasses =
      'block w-full p-3 border border-slate-700 rounded-xl bg-slate-900 text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-400 transition-colors duration-200 shadow-sm';

   const commonSelectClasses = `${commonInputClasses} appearance-none cursor-pointer select-arrow-custom`;

   const pillButtonClasses =
      'w-full bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 text-slate-950 font-bold py-3 px-4 rounded-xl shadow-md hover:shadow-lg transition-all duration-200 transform hover:scale-[1.01]';

   return (
      <div className="p-4 sm:p-6 bg-slate-950 rounded-2xl shadow-inner border border-slate-800 mb-8">
         <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-100 mb-5">
            Filtres de recherche
         </h2>

         <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Catégorie (combo) */}
            <div className="relative">
               <label
                  htmlFor="categorie"
                  className="absolute -top-2 left-3 px-2 bg-slate-950 text-xs font-medium text-slate-300 rounded-full shadow-sm">
                  Catégorie de déchet *
               </label>
               <select
                  id="categorie"
                  name="categorie"
                  value={filters.categorie || ''}
                  onChange={handleInputChange}
                  className={commonSelectClasses}>
                  <option value="">Toutes</option>
                  {categoriesList.map((cat) => (
                     <option key={cat} value={cat}>
                        {cat.charAt(0).toUpperCase() + cat.slice(1)}
                     </option>
                  ))}
               </select>
            </div>

            {/* Type de recyclage (texte) */}
            <div className="relative">
               <label
                  htmlFor="typeRecyclage"
                  className="absolute -top-2 left-3 px-2 bg-slate-950 text-xs font-medium text-slate-300 rounded-full shadow-sm">
                  Type de recyclage
               </label>
               <input
                  type="text"
                  id="typeRecyclage"
                  name="typeRecyclage"
                  value={filters.typeRecyclage || ''}
                  onChange={handleInputChange}
                  placeholder="Ex: PET, Aluminium"
                  className={commonInputClasses}
               />
            </div>

            {/* Ville (combo) */}
            <div className="relative">
               <label
                  htmlFor="ville"
                  className="absolute -top-2 left-3 px-2 bg-slate-950 text-xs font-medium text-slate-300 rounded-full shadow-sm">
                  Ville
               </label>
               <select
                  id="ville"
                  name="ville"
                  value={filters.ville || ''}
                  onChange={handleInputChange}
                  className={commonSelectClasses}>
                  <option value="">Toutes</option>
                  {uniqueVillesList.map((v) => (
                     <option key={v} value={v}>
                        {v}
                     </option>
                  ))}
               </select>
            </div>

            {/* Prix Min */}
            <div className="relative">
               <label
                  htmlFor="minPrix"
                  className="absolute -top-2 left-3 px-2 bg-slate-950 text-xs font-medium text-slate-300 rounded-full shadow-sm">
                  Prix Min
               </label>
               <input
                  type="number"
                  id="minPrix"
                  name="minPrix"
                  value={filters.minPrix ?? ''}
                  onChange={handleInputChange}
                  placeholder="0"
                  className={commonInputClasses}
                  min="0"
                  step="100"
               />
            </div>

            {/* Prix Max */}
            <div className="relative">
               <label
                  htmlFor="maxPrix"
                  className="absolute -top-2 left-3 px-2 bg-slate-950 text-xs font-medium text-slate-300 rounded-full shadow-sm">
                  Prix Max
               </label>
               <input
                  type="number"
                  id="maxPrix"
                  name="maxPrix"
                  value={filters.maxPrix ?? ''}
                  onChange={handleInputChange}
                  placeholder="1,000,000+"
                  className={commonInputClasses}
                  min="0"
                  step="100"
               />
            </div>

            {/* Reset */}
            <div className="sm:col-span-2 lg:col-span-1 flex items-end">
               <button onClick={onResetFilters} className={pillButtonClasses}>
                  Réinitialiser
               </button>
            </div>
         </div>
      </div>
   );
};

export default DechetFilter;
