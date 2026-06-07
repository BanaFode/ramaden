import React from 'react';
import { Link } from 'react-router-dom';
import {
   FaMicrochip,
   FaCog,
   FaBolt,
   FaMobileAlt,
   FaLaptop,
   FaTv,
} from 'react-icons/fa';

/**
 * @component CategoriesSection
 * @description Section d'affichage des catégories de pièces avec icônes et liens.
 * Permet à l'utilisateur d'explorer les pièces par catégorie.
 */

// Données des catégories avec icônes, titres, descriptions et liens
const categoryData = [
   {
      icon: <FaMicrochip className="w-10 h-10 text-red-500" />,
      title: 'Pièces Électroniques',
      description: 'Composants pour tous vos appareils électroniques.',
      link: '/dechets?categorie=Déchets Électroniques',
   },
   {
      icon: <FaCog className="w-10 h-10 text-orange-500" />,
      title: 'Pièces Mécaniques',
      description: 'Pièces robustes pour la réparation de vos équipements.',
      link: '/dechets?categorie=Déchets Mécaniques',
   },
   {
      icon: <FaBolt className="w-10 h-10 text-yellow-500" />,
      title: 'Pièces Électriques',
      description: 'Solutions pour tous vos besoins en électricité.',
      link: '/dechets?categorie=Déchets Électriques',
   },
   {
      icon: <FaMobileAlt className="w-10 h-10 text-blue-500" />,
      title: 'Appareils Défectueux',
      description: 'Smartphones, tablettes et autres gadgets à réparer.',
      link: '/dechets?categorie=Appareils Défectueux',
   },
];

/**
 * Composant CategoriesSection
 * Affiche une grille de catégories avec des cartes cliquables.
 */
const CategoriesSection = () => {
   return (
      <section className="py-20 bg-gray-100">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-16">
               <h2 className="text-4xl font-bold text-gray-900 mb-4">
                  Explorer par Catégorie
               </h2>
               <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                  Trouvez rapidement ce dont vous avez besoin en parcourant nos
                  catégories.
               </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
               {categoryData.map((category, index) => (
                  <div key={index}>
                     <div className="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-2 flex flex-col items-center text-center h-full">
                        <div className="mb-6">{category.icon}</div>
                        <h3 className="text-xl font-bold text-gray-900 mb-4">
                           {category.title}
                        </h3>
                        <p className="text-gray-600 leading-relaxed h-20 overflow-hidden">
                           {category.description}
                        </p>
                        <div className="mt-auto ">
                           <Link
                              to={category.link}
                              className="inline-block bg-gradient-to-r from-red-500 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg hover:from-red-600 hover:to-orange-600 transition-all duration-300 transform hover:scale-105">
                              Explorer
                           </Link>
                        </div>
                     </div>
                  </div>
               ))}
            </div>
         </div>
      </section>
   );
};

export default CategoriesSection;
