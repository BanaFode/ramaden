import React, { useState, useEffect } from 'react';
import api from '@/utils/api';

const UtilisateurForm = ({ onSuccess, userToEdit, onCancel, firstAdminId }) => {
   const [formData, setFormData] = useState({
      nom: '',
      email: '',
      role: '',
      contactTel: '',
      contactWhatsapp: '',
      ville: 'Conakry',
      boutique: '',
   });
   const [error, setError] = useState('');
   const isEditMode = Boolean(userToEdit);
   const isFirstAdmin =
      isEditMode &&
      userToEdit._id === firstAdminId &&
      userToEdit.role === 'admin';

   const prefectures = [
      'Beyla',
      'Boffa',
      'Boké',
      'Conakry',
      'Coyah',
      'Dabola',
      'Dalaba',
      'Dinguiraye',
      'Dubréka',
      'Faranah',
      'Forécariah',
      'Fria',
      'Gaoual',
      'Guéckédou',
      'Kankan',
      'Kérouané',
      'Kindia',
      'Kissidougou',
      'Koubia',
      'Koundara',
      'Kouroussa',
      'Labé',
      'Lélouma',
      'Lola',
      'Macenta',
      'Mali',
      'Mamou',
      'Mandiana',
      'Nzérékoré',
      'Pita',
      'Siguiri',
      'Télimélé',
      'Tougué',
   ];

   useEffect(() => {
      if (isEditMode && userToEdit) {
         setFormData({
            nom: userToEdit.nom || '',
            email: userToEdit.email || '',
            role: userToEdit.role || '',
            contactTel: userToEdit.contactTel || '',
            contactWhatsapp: userToEdit.contactWhatsapp || '',
            ville: userToEdit.ville || 'Conakry',
            boutique: userToEdit.boutique || '',
         });
      }
   }, [userToEdit, isEditMode]);

   const handleChange = (e) => {
      setFormData({ ...formData, [e.target.name]: e.target.value });
   };

   const handleSubmit = async (e) => {
      e.preventDefault();
      setError('');
      try {
         const dataToSend = { ...formData };
         await api.put(`/admin/users/${userToEdit._id}`, dataToSend);
         onSuccess();
      } catch (err) {
         setError(err.response?.data?.message || 'Une erreur est survenue.');
      }
   };

   return (
      <div className="bg-slate-950/95 p-8 max-w-2xl w-full rounded-3xl border border-slate-700 shadow-2xl">
         <h3 className="text-2xl font-bold text-center text-slate-100 mb-8">
            Modifier l'utilisateur
         </h3>
         {error && (
            <div
               className="bg-red-900/50 border border-red-600 text-red-200 px-4 py-3 rounded-2xl relative transition-opacity duration-500 ease-in-out opacity-100"
               role="alert">
               <strong className="font-bold">Erreur:</strong>
               <span className="block sm:inline"> {error}</span>
            </div>
         )}
         <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                  <label
                     htmlFor="nom"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Nom
                  </label>
                  <input
                     type="text"
                     id="nom"
                     name="nom"
                     value={formData.nom}
                     onChange={handleChange}
                     className="w-full p-3 border border-slate-700 bg-slate-950 text-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                     required
                  />
               </div>
               <div>
                  <label
                     htmlFor="email"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Email
                  </label>
                  <input
                     type="email"
                     id="email"
                     name="email"
                     value={formData.email}
                     onChange={handleChange}
                     className="w-full p-3 border border-slate-700 bg-slate-950 text-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                     required
                  />
               </div>
               <div>
                  <label
                     htmlFor="role"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Rôle
                  </label>
                  <select
                     id="role"
                     name="role"
                     value={formData.role}
                     onChange={handleChange}
                     className="block w-full p-3 border border-slate-700 rounded-2xl bg-slate-950 text-slate-100 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500"
                     required
                     disabled={isFirstAdmin}>
                     <option value="acheteur">Acheteur</option>
                     <option value="vendeur">Vendeur</option>
                     <option value="collecteur">Collecteur</option>
                     <option value="admin">Admin</option>
                  </select>
               </div>
               <div>
                  <label
                     htmlFor="contactTel"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Téléphone
                  </label>
                  <input
                     type="tel"
                     id="contactTel"
                     name="contactTel"
                     value={formData.contactTel}
                     onChange={handleChange}
                     className="w-full p-3 border border-slate-700 bg-slate-950 text-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
               </div>
               <div>
                  <label
                     htmlFor="contactWhatsapp"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Whatsapp
                  </label>
                  <input
                     type="tel"
                     id="contactWhatsapp"
                     name="contactWhatsapp"
                     value={formData.contactWhatsapp}
                     onChange={handleChange}
                     className="w-full p-3 border border-slate-700 bg-slate-950 text-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
               </div>
               <div>
                  <label
                     htmlFor="ville"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Ville
                  </label>
                  <select
                     id="ville"
                     name="ville"
                     value={formData.ville}
                     onChange={handleChange}
                     className="block w-full p-3 border border-slate-700 rounded-2xl bg-slate-950 text-slate-100 appearance-none cursor-pointer focus:outline-none focus:ring-2 focus:ring-cyan-500"
                     required>
                     {prefectures.map((pref) => (
                        <option key={pref} value={pref}>
                           {pref}
                        </option>
                     ))}
                  </select>
               </div>
               <div className="md:col-span-2">
                  <label
                     htmlFor="boutique"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Nom de la boutique (optionnel)
                  </label>
                  <input
                     type="text"
                     id="boutique"
                     name="boutique"
                     value={formData.boutique}
                     onChange={handleChange}
                     className="w-full p-3 border border-slate-700 bg-slate-950 text-slate-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-cyan-500"
                  />
               </div>
            </div>
            <div className="flex justify-end space-x-4 mt-8">
               <button
                  type="button"
                  onClick={onCancel}
                  className="px-6 py-2 font-semibold rounded-lg shadow-md bg-slate-700 hover:bg-slate-600 text-white">
                  Annuler
               </button>
               <button
                  type="submit"
                  className="px-6 py-2 text-slate-950 font-semibold rounded-lg shadow-md bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:from-emerald-600 hover:to-sky-600">
                  Mettre à jour
               </button>
            </div>
         </form>
      </div>
   );
};

export default UtilisateurForm;
