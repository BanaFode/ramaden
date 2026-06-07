// Importation des dépendances nécessaires depuis React et le fichier api.
import React, { useState, useEffect } from 'react';
import api from '../../utils/api';

/**
 * @component AnnonceForm
 * @description Composant de formulaire pour créer ou modifier une annonce de déchet recyclable.
 * Gère la soumission des données du formulaire, y compris le téléchargement d'images.
 * @param {Object} annonceToEdit - L'annonce à modifier (optionnel, pour le mode édition).
 * @param {Function} onSuccess - Callback exécuté après une soumission réussie.
 * @param {Function} onModalClose - Callback pour fermer la modale contenant ce formulaire.
 */
const AnnonceForm = ({ annonceToEdit, onSuccess, onModalClose }) => {
   // Détermine si le formulaire est en mode édition en vérifiant la présence de `annonceToEdit`.
   const isEditMode = !!annonceToEdit;

   // État pour stocker les valeurs des champs du formulaire.
   const [formData, setFormData] = useState({
      categorie: '',
      poids: '',
      unite: 'kg',
      prixParKilo: '',
      disponibilite: 'immédiate',
      typeRecyclage: '',
      description: '',
      ville: 'Conakry',
      adresseCollecte: '',
   });
   // État pour le fichier image sélectionné.
   const [imageFile, setImageFile] = useState(null);
   // État pour l'URL de l'aperçu de l'image.
   const [imagePreview, setImagePreview] = useState(null);
   // État pour gérer l'indicateur de chargement pendant la soumission.
   const [loading, setLoading] = useState(false);
   // État pour stocker les messages d'erreur.
   const [error, setError] = useState(null);
   // État pour stocker les messages de succès.
   const [success, setSuccess] = useState(null);

   // Désactive le formulaire si une opération de chargement est en cours.
   const isFormDisabled = loading;

   // Liste des préfectures de Guinée pour le champ de sélection de la ville.
   const prefectures = [
      'Beyla',
      'Boffa',
      'Boké',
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
      'Yomou',
   ];

   const categories = [
      'organique',
      'mixte',
      'plastique',
      'carton',
      'métal',
      'verre',
      'papier',
      'électronique',
      'batteries',
      'industriel',
   ];

   const etatDechetOptions = [
      'Brut',
      'Trié',
      'Compacté',
      'Broyé',
      'Calciné',
      'Autre',
   ];

   const availableEtatDechetOptions = [
      ...(etatDechetOptions.includes(formData.typeRecyclage)
         ? etatDechetOptions
         : [formData.typeRecyclage, ...etatDechetOptions].filter(Boolean)),
   ];

   const disponibilites = ['immédiate', 'sur_rendez_vous'];
   const unites = ['kg', 'tonne'];

   // Effet pour pré-remplir le formulaire avec les données de l'annonce en mode édition.
   useEffect(() => {
      if (isEditMode && annonceToEdit) {
         setFormData({
            categorie: annonceToEdit.categorie || '',
            poids: annonceToEdit.poids || '',
            unite: annonceToEdit.unite || 'kg',
            prixParKilo: annonceToEdit.prixParKilo || '',
            disponibilite: annonceToEdit.disponibilite || 'immédiate',
            typeRecyclage: annonceToEdit.typeRecyclage || '',
            description: annonceToEdit.description || '',
            ville: annonceToEdit.ville || 'Conakry',
            adresseCollecte: annonceToEdit.adresseCollecte || '',
         });
      }
   }, [isEditMode, annonceToEdit]); // Se déclenche si `isEditMode` ou `annonceToEdit` change.

   // Gère les changements de valeur dans les champs de saisie du formulaire.
   const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData((prevData) => ({
         ...prevData,
         [name]: value,
      }));
   };

   // Gère la sélection d'un fichier image et met à jour l'aperçu.
   const handleImageChange = (e) => {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(file ? URL.createObjectURL(file) : null);
   };

   // Gère la soumission du formulaire.
   const handleSubmit = async (e) => {
      e.preventDefault(); // Empêche le rechargement de la page.
      setLoading(true);
      setError(null);
      setSuccess(null);

      // Crée un objet FormData pour envoyer les données, y compris le fichier image.
      const data = new FormData();
      for (const key in formData) {
         data.append(key, formData[key]);
      }
      if (imageFile) {
         data.append('images', imageFile);
      }

      try {
         if (isEditMode) {
            // Met à jour l'annonce existante.
            await api.put(`/dechets/${annonceToEdit._id}`, data);
            onSuccess('Annonce mise à jour avec succès!');
         } else {
            // Crée une nouvelle annonce.
            await api.post('/dechets', data);
            onSuccess('Annonce créée avec succès!');
            // Réinitialise le formulaire après la création.
            setFormData({
               categorie: '',
               poids: '',
               unite: 'kg',
               prixParKilo: '',
               disponibilite: 'immédiate',
               typeRecyclage: '',
               description: '',
               ville: 'Conakry',
               adresseCollecte: '',
            });
            setImageFile(null);
            setImagePreview(null);
         }
         onModalClose(); // Ferme la modale en cas de succès.
      } catch (err) {
         console.error('Erreur lors de la soumission du formulaire :', err);
         const serverErrors = err.response?.data?.errors;
         setError(
            Array.isArray(serverErrors)
               ? `${err.response?.data?.message}\n${serverErrors.join('\n')}`
               : err.response?.data?.message ||
                    "Erreur lors de la soumission de l'annonce."
         );
      } finally {
         setLoading(false); // Arrête l'indicateur de chargement.
      }
   };

   // Rendu du composant.
   return (
      // Conteneur principal du formulaire avec stylisation Tailwind CSS.
      <div className="bg-slate-900/95 border border-slate-800 p-8 rounded-3xl shadow-2xl max-w-2xl mx-auto w-full">
         {/* Titre du formulaire, conditionnel au mode (création ou édition). */}
         <h3 className="text-2xl font-bold text-center text-slate-100 mb-8">
            {isEditMode
               ? "Modifier l'annonce de déchet"
               : 'Créer une nouvelle annonce de déchet'}
         </h3>
         {/* Affiche un message d'erreur s'il y en a un. */}
         {error && (
            <div
               className="bg-red-500/10 border border-red-500/50 text-red-200 px-4 py-3 rounded-xl relative mb-4"
               role="alert">
               {error}
            </div>
         )}
         {/* Affiche un message de succès s'il y en a un. */}
         {success && (
            <div
               className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-200 px-4 py-3 rounded-xl relative mb-4"
               role="alert">
               {success}
            </div>
         )}

         {/* Formulaire avec gestion de la soumission. */}
         <form onSubmit={handleSubmit} className="space-y-6">
            {/* Grille pour organiser les champs du formulaire. */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                  <label
                     htmlFor="categorie"
                     className="block text-sm font-medium text-slate-300 mb-1">
                     Catégorie de déchet <span className="text-red-500">*</span>
                  </label>
                  <select
                     id="categorie"
                     name="categorie"
                     value={formData.categorie}
                     onChange={handleChange}
                     required
                     disabled={isFormDisabled}
                     className="block w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 bg-slate-950 text-slate-100 appearance-none cursor-pointer select-arrow-custom">
                     <option value="">Sélectionner une catégorie</option>
                     {categories.map((categorie) => (
                        <option key={categorie} value={categorie}>
                           {categorie.charAt(0).toUpperCase() +
                              categorie.slice(1)}
                        </option>
                     ))}
                  </select>
               </div>

               <div>
                  <label
                     htmlFor="typeRecyclage"
                     className="block text-sm font-medium text-slate-300 mb-1">
                     État du déchet <span className="text-red-500">*</span>
                  </label>
                  <select
                     id="typeRecyclage"
                     name="typeRecyclage"
                     value={formData.typeRecyclage}
                     onChange={handleChange}
                     required
                     disabled={isFormDisabled}
                     className="block w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 bg-slate-950 text-slate-100 appearance-none cursor-pointer select-arrow-custom">
                     <option value="">Sélectionner l'état du déchet</option>
                     {availableEtatDechetOptions.map((option) => (
                        <option key={option} value={option}>
                           {option}
                        </option>
                     ))}
                  </select>
               </div>

               <div>
                  <label
                     htmlFor="disponibilite"
                     className="block text-sm font-medium text-slate-300 mb-1">
                     Disponibilité <span className="text-red-500">*</span>
                  </label>
                  <select
                     id="disponibilite"
                     name="disponibilite"
                     value={formData.disponibilite}
                     onChange={handleChange}
                     required
                     disabled={isFormDisabled}
                     className="block w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 bg-slate-950 text-slate-100 appearance-none cursor-pointer select-arrow-custom">
                     <option value="">Sélectionner</option>
                     {disponibilites.map((disponibilite) => (
                        <option key={disponibilite} value={disponibilite}>
                           {disponibilite === 'immédiate'
                              ? 'Immédiate'
                              : 'Sur rendez-vous'}
                        </option>
                     ))}
                  </select>
               </div>

               <div>
                  <label
                     htmlFor="poids"
                     className="block text-sm font-medium text-slate-300 mb-1">
                     Poids <span className="text-red-500">*</span>
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                     <input
                        type="number"
                        id="poids"
                        name="poids"
                        value={formData.poids}
                        onChange={handleChange}
                        required
                        min="0"
                        step="0.1"
                        disabled={isFormDisabled}
                        className="col-span-2 w-full p-3 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                        placeholder="Ex: 10"
                     />
                     <select
                        id="unite"
                        name="unite"
                        value={formData.unite}
                        onChange={handleChange}
                        disabled={isFormDisabled}
                        className="col-span-1 w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 bg-slate-950 text-slate-100 appearance-none cursor-pointer select-arrow-custom">
                        {unites.map((unite) => (
                           <option key={unite} value={unite}>
                              {unite}
                           </option>
                        ))}
                     </select>
                  </div>
               </div>

               <div>
                  <label
                     htmlFor="prixParKilo"
                     className="block text-sm font-medium text-slate-300 mb-1">
                     Prix par kilo (GNF) <span className="text-red-500">*</span>
                  </label>
                  <input
                     type="number"
                     id="prixParKilo"
                     name="prixParKilo"
                     value={formData.prixParKilo}
                     onChange={handleChange}
                     required
                     min="0"
                     step="100"
                     disabled={isFormDisabled}
                     className="w-full p-3 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                     placeholder="Ex: 1500"
                  />
               </div>

               <div>
                  <label
                     htmlFor="adresseCollecte"
                     className="block text-sm font-medium text-slate-300 mb-1">
                     Adresse de collecte <span className="text-red-500">*</span>
                  </label>
                  <input
                     type="text"
                     id="adresseCollecte"
                     name="adresseCollecte"
                     value={formData.adresseCollecte}
                     onChange={handleChange}
                     required
                     disabled={isFormDisabled}
                     className="w-full p-3 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                     placeholder="Ex: Quartier Kipé, Conakry"
                  />
               </div>

               <div>
                  <label
                     htmlFor="ville"
                     className="block text-sm font-medium text-slate-300 mb-1">
                     Ville <span className="text-red-500">*</span>
                  </label>
                  <select
                     id="ville"
                     name="ville"
                     value={formData.ville}
                     onChange={handleChange}
                     required
                     disabled={isFormDisabled}
                     className="block w-full p-3 border border-slate-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50 bg-slate-950 text-slate-100 appearance-none cursor-pointer select-arrow-custom">
                     {prefectures.map((prefecture) => (
                        <option key={prefecture} value={prefecture}>
                           {prefecture}
                        </option>
                     ))}
                  </select>
               </div>
               {/* Champ pour le téléchargement d'images. */}
               <div>
                  <label
                     htmlFor="images"
                     className="block text-sm font-medium text-slate-300 mb-1">
                     Images<span className="text-red-500">*</span>{' '}
                     <span className="text-xs text-gray-500">
                        (jpeg, jpg, png, gif, webp, avif)
                     </span>
                  </label>
                  <input
                     type="file"
                     id="images"
                     name="images"
                     onChange={handleImageChange}
                     accept="image/jpeg,image/png,image/gif,image/webp,image/avif"
                     required={!isEditMode && !imageFile && !imagePreview}
                     className="p-1 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:outline-none focus:ring-3 focus:ring-emerald-500/20 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                     disabled={isFormDisabled}
                  />
                  {/* Affiche un aperçu de l'image sélectionnée. */}
                  {imagePreview && (
                     <div className="mt-2">
                        <div className="relative w-24 h-24 border border-slate-700 rounded-md overflow-hidden shadow-lg">
                           <img
                              src={imagePreview}
                              alt="Aperçu de l'image"
                              className="w-full h-full object-cover"
                           />
                        </div>
                     </div>
                  )}
               </div>
            </div>

            {/* Champ pour la description. */}
            <div className="md:col-span-2">
               <label
                  htmlFor="description"
                  className="block text-sm font-medium text-slate-300 mb-1">
                  Description
               </label>
               <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  disabled={isFormDisabled}
                  className="w-full p-3 border border-slate-700 bg-slate-950 text-slate-100 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
                  placeholder="Décrivez le déchet en détail: état, compatibilité, etc."></textarea>
            </div>
            {/* Boutons d'action du formulaire. */}
            <div className="flex justify-end space-x-4 mt-8 md:col-span-2">
               <button
                  type="button"
                  onClick={onModalClose}
                  className="px-6 py-2 font-semibold rounded-lg shadow-md bg-slate-700 hover:bg-slate-600 text-white transition-all">
                  Annuler
               </button>
               <button
                  type="submit"
                  className="px-6 py-2 text-slate-950 font-black rounded-lg shadow-xl bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 hover:from-emerald-500 hover:to-sky-500 transform hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50">
                  {isEditMode
                     ? "Mettre à jour l'annonce de déchet"
                     : "Créer l'annonce de déchet"}
               </button>
            </div>
         </form>
      </div>
   );
};

// Exporte le composant pour qu'il puisse être utilisé ailleurs dans l'application.
export default AnnonceForm;
