import React from 'react';
import { FaTwitter, FaPinterestP } from 'react-icons/fa';
import { MdEmail, MdPhone, MdLocationOn } from 'react-icons/md';

/**
 * @component Footer
 * @description Composant de pied de page de l'application.
 * Affiche les informations de copyright.
 */
const Footer = () => {
   return (
      <footer className="bg-slate-950 text-slate-200 border-t border-slate-800">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-13 pb-5">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
               <div>
                  <h3 className="text-2xl font-bold bg-gradient-to-r from-emerald-400 to-cyan-500 bg-clip-text text-transparent">
                     RAMADEN Recycling
                  </h3>
                  <p className="text-slate-400 mb-6 leading-relaxed">
                     La plateforme de référence pour l'achat et la vente de
                     déchets recyclables.
                  </p>
                  <div className="flex space-x-4">
                     <a
                        href="#"
                        className="text-slate-400 hover:text-emerald-300 transition-colors">
                        <FaTwitter className="w-6 h-6" />
                     </a>
                     <a
                        href="#"
                        className="text-slate-400 hover:text-emerald-300 transition-colors">
                        <FaTwitter className="w-6 h-6" />
                     </a>
                     <a
                        href="#"
                        className="text-slate-400 hover:text-emerald-300 transition-colors">
                        <FaPinterestP className="w-6 h-6" />
                     </a>
                  </div>
               </div>

               <div>
                  <h4 className="text-lg font-semibold mb-6">Liens rapides</h4>
                  <ul className="space-y-3">
                     <li>
                        <a
                           href="#"
                           className="text-gray-300 hover:text-white transition-colors">
                           Accueil
                        </a>
                     </li>
                     <li>
                        <a
                           href="#"
                           className="text-gray-300 hover:text-white transition-colors">
                           Trouvez un déchet
                        </a>
                     </li>
                     <li>
                        <a
                           href="#"
                           className="text-gray-300 hover:text-white transition-colors">
                           Vendre un déchet
                        </a>
                     </li>
                     <li>
                        <a
                           href="#"
                           className="text-gray-300 hover:text-white transition-colors">
                           Comment ça marche
                        </a>
                     </li>
                  </ul>
               </div>

               <div>
                  <h4 className="text-lg font-semibold mb-6">Support</h4>
                  <ul className="space-y-3">
                     <li>
                        <a
                           href="#"
                           className="text-slate-400 hover:text-white transition-colors">
                           Centre d'aide
                        </a>
                     </li>
                     <li>
                        <a
                           href="#"
                           className="text-gray-300 hover:text-white transition-colors">
                           Conditions d'utilisation
                        </a>
                     </li>
                     <li>
                        <a
                           href="#"
                           className="text-gray-300 hover:text-white transition-colors">
                           Politique de confidentialité
                        </a>
                     </li>
                  </ul>
               </div>

               <div>
                  <h4 className="text-lg font-semibold mb-6">Contact</h4>
                  <div className="space-y-4">
                     <div className="flex items-center space-x-3">
                        <MdEmail className="w-5 h-5 text-emerald-400" />
                        <span className="text-slate-300">
                           contact@RAMADEN.com
                        </span>
                     </div>
                     <div className="flex items-center space-x-3">
                        <MdPhone className="w-5 h-5 text-emerald-400" />
                        <span className="text-slate-300">
                           +224 627 04 63 78
                        </span>
                     </div>
                     <div className="flex items-center space-x-3">
                        <MdLocationOn className="w-5 h-5 text-emerald-400" />
                        <span className="text-slate-300">Conakry, Guinée</span>
                     </div>
                  </div>
               </div>
            </div>
         </div>

         {/* droit d'auteur*/}

         <div className="border-t border-slate-800">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
               <div className="flex flex-col md:flex-row justify-between items-center">
                  <p className="text-slate-400 text-sm">
                     © 2026 RAMADEN Recycling. Tous droits réservés.
                  </p>
                  <p className="text-slate-400 text-sm mt-2 md:mt-0">
                     Sauvons la nature
                  </p>
               </div>
            </div>
         </div>
      </footer>
   );
};

export default Footer;
