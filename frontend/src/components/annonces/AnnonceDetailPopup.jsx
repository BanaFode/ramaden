import React from 'react';
import Modal from '@/components/ui/Modal';
import { getImageUrl } from '@/utils/api';

const AnnonceDetailPopup = ({ annonce, onClose }) => {
   if (!annonce) return null;

   return (
      <Modal onClose={onClose} showCloseButton={true} maxWidth="max-w-4xl">
         <div className="bg-slate-900 rounded-[2rem] shadow-2xl overflow-hidden border border-slate-800">
            <div className="lg:flex">
               {/* Section Image (Gauche) */}
               <div className="lg:w-2/5 p-4 bg-slate-950/30 flex flex-col items-center justify-center border-r border-slate-800/50">
                  <div className="rounded-2xl overflow-hidden w-full aspect-square shadow-inner bg-slate-800/40 flex items-center justify-center border border-slate-700/50">
                     {annonce.images && annonce.images.length > 0 && (
                        <img
                           src={getImageUrl(annonce.images[0])}
                           alt={annonce.categorie}
                           className="w-full h-full object-cover transform transition-transform hover:scale-105 duration-500"
                        />
                     )}
                  </div>
                  {/* Miniatures */}
                  <div className="flex flex-wrap gap-2 mt-4 justify-center">
                     {annonce.images &&
                        annonce.images
                           .slice(1)
                           .map((image, index) => (
                              <img
                                 key={index}
                                 src={getImageUrl(image)}
                                 alt={`${annonce.categorie} ${index + 1}`}
                                 className="w-12 h-12 object-cover rounded-lg border border-slate-700 hover:border-emerald-500 transition-colors cursor-pointer"
                              />
                           ))}
                  </div>
               </div>

               {/* Section Détails (Droite) */}
               <div className="lg:w-3/5 p-6 lg:p-8 flex flex-col justify-center bg-slate-900">
                  <div className="mb-4">
                     <span className="px-3 py-1 bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase rounded-full tracking-widest border border-emerald-500/20">
                        {annonce.categorie || 'Déchet'}
                     </span>
                  </div>

                  <h2 className="text-2xl font-bold text-slate-100 mb-2 capitalize">
                     {annonce.type || annonce.categorie}
                  </h2>

                  <p className="text-slate-400 text-sm mb-6 leading-relaxed font-medium">
                     {annonce.description || 'Aucune description fournie.'}
                  </p>

                  {/* Grille d'infos style "Detail Page" */}
                  <div className="grid grid-cols-3 gap-4 mb-6 border-y border-slate-800 py-6">
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">
                           Recyclage
                        </span>
                        <span className="text-sm font-bold text-slate-200">
                           {annonce.typeRecyclage || 'N/A'}
                        </span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">
                           Ville
                        </span>
                        <span className="text-sm font-bold text-slate-200">
                           {annonce.ville || 'N/A'}
                        </span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">
                           Quantité
                        </span>
                        <span className="text-sm font-bold text-slate-200">
                           {annonce.poids} {annonce.unite}
                        </span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">
                           Statut
                        </span>
                        <span className="text-sm font-bold text-emerald-500">
                           {annonce.statut}
                        </span>
                     </div>
                     <div className="flex flex-col">
                        <span className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">
                           Vues
                        </span>
                        <span className="text-sm font-bold text-orange-400">
                           {annonce.vues}
                        </span>
                     </div>
                  </div>

                  <p className="text-3xl font-black text-slate-50 mb-6">
                     {(() => {
                        const prix = Number(annonce.prixParKilo);
                        if (Number.isFinite(prix)) {
                           return prix === 0 ? 'GRATUIT' : `${prix} GNF`;
                        }
                        return 'N/A';
                     })()}
                  </p>

                  {/* Bloc Vendeur style "Detail Page" */}
                

                  <div className="flex justify-end">
                     <button
                        onClick={onClose}
                        className="bg-slate-800 hover:bg-slate-700 text-slate-100 px-8 py-3 rounded-xl text-sm font-bold transition-all border border-slate-700 active:scale-95 shadow-lg">
                        Fermer
                     </button>
                  </div>
               </div>
            </div>
         </div>
      </Modal>
   );
};

export default AnnonceDetailPopup;
