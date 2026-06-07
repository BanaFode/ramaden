import React from 'react';

/**
 * @component Modal
 * @description Composant de modal réutilisable pour afficher du contenu dans une fenêtre popup.
 * @param {Function} onClose - Fonction appelée pour fermer la modal.
 * @param {ReactNode} children - Contenu à afficher dans la modal.
 * @param {string} maxWidth - Classe Tailwind pour la largeur maximale de la modal (par défaut 'max-w-lg').
 */
const Modal = ({ onClose, children, maxWidth = 'max-w-lg' }) => {
   // Définition des classes de largeur maximale disponibles
   const maxWidthClass =
      {
         'max-w-lg': 'max-w-lg',
         'max-w-xl': 'max-w-xl',
         'max-w-2xl': 'max-w-2xl',
         'max-w-3xl': 'max-w-3xl',
         'max-w-4xl': 'max-w-4xl',
         'max-w-5xl': 'max-w-5xl',
      }[maxWidth] || 'max-w-lg';

   return (
      <div
         className="fixed inset-0 bg-slate-950/90 backdrop-blur-sm flex justify-center items-center z-[1000] p-4"
         onClick={onClose}>
         <div
            className={`bg-slate-950 text-slate-100 rounded-3xl w-full ${maxWidthClass} max-h-[100%] overflow-y-auto relative border border-slate-700 shadow-2xl`}
            onClick={(e) => e.stopPropagation()}>
            {/* Contenu de la modal passé en props */}
            {children}
         </div>
      </div>
   );
};

export default Modal;
