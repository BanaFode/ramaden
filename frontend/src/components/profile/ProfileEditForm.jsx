import React, { useState } from 'react';
import api from '../../utils/api';

const ProfileEditForm = ({ user, onSuccess, onCancel }) => {
   const [formData, setFormData] = useState({
      nom: user.nom || '',
      email: user.email || '',
      contactTel: user.contactTel || '',
      contactWhatsapp: user.contactWhatsapp || '',
      ville: user.ville || '',
   });
   const [error, setError] = useState(null);

   const handleInputChange = (e) => {
      setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
   };

   const handleSubmit = async (e) => {
      e.preventDefault();
      try {
         const response = await api.put('/users/profile', formData);
         onSuccess(response.data);
      } catch (err) {
         setError(`Erreur lors de la mise à jour du profil: ${err.message}`);
      }
   };

   return (
      <div className="bg-white p-8 rounded-3xl shadow-2xl max-w-2xl w-full">
         <h2 className="text-2xl font-bold text-gray-800 text-center mb-6">
            Modifier le profil
         </h2>
         {error && (
            <div
               className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative transition-opacity duration-500 ease-in-out opacity-100"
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
                     className="block text-sm font-medium text-gray-700 mb-1">
                     Nom:
                  </label>
                  <input
                     id="nom"
                     type="text"
                     name="nom"
                     value={formData.nom}
                     onChange={handleInputChange}
                     className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 transition-colors bg-white"
                  />
               </div>
               <div>
                  <label
                     htmlFor="email"
                     className="block text-sm font-medium text-gray-700 mb-1">
                     Email:
                  </label>
                  <input
                     id="email"
                     type="email"
                     name="email"
                     value={formData.email}
                     onChange={handleInputChange}
                     className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 transition-colors bg-white"
                  />
               </div>
               <div>
                  <label
                     htmlFor="contactTel"
                     className="block text-sm font-medium text-gray-700 mb-1">
                     Téléphone:
                  </label>
                  <input
                     id="contactTel"
                     type="text"
                     name="contactTel"
                     value={formData.contactTel}
                     onChange={handleInputChange}
                     className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 transition-colors bg-white"
                  />
               </div>
               <div>
                  <label
                     htmlFor="contactWhatsapp"
                     className="block text-sm font-medium text-gray-700 mb-1">
                     WhatsApp:
                  </label>
                  <input
                     id="contactWhatsapp"
                     type="text"
                     name="contactWhatsapp"
                     value={formData.contactWhatsapp}
                     onChange={handleInputChange}
                     className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 transition-colors bg-white"
                  />
               </div>
            </div>{' '}
            <div>
               <label
                  htmlFor="ville"
                  className="block text-sm font-medium text-gray-700 mb-1">
                  Ville:
               </label>
               <input
                  id="ville"
                  type="text"
                  name="ville"
                  value={formData.ville}
                  onChange={handleInputChange}
                  className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-gray-300 transition-colors bg-white"
               />
            </div>
            <div className="flex justify-end space-x-4 mt-6">
               <button
                  type="button"
                  onClick={onCancel}
                  className="px-6 py-2 font-semibold rounded-lg shadow-md bg-gray-400 hover:text-white hover:bg-gray-500 text-white">
                  Annuler
               </button>
               <button
                  type="submit"
                  className="px-6 py-2 text-white font-semibold rounded-lg shadow-md bg-gradient-to-r from-red-500 to-orange-500 hover:from-red-600 hover:to-orange-600">
                  Enregistrer
               </button>
            </div>
         </form>
      </div>
   );
};

export default ProfileEditForm;
