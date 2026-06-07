// Importation des dépendances nécessaires
import React, { useState } from 'react';
import { AiFillEye, AiFillEyeInvisible } from 'react-icons/ai';
import { useNavigate, Link } from 'react-router-dom';
import api from '@/utils/api'; // Importation de l'instance Axios configurée

// Définition du composant RegisterForm
const RegisterForm = () => {
   // Hook pour la navigation
   const navigate = useNavigate();

   // State to toggle password visibility
   const [showPassword, setShowPassword] = useState(false);

   // État pour les champs du formulaire
   const [formData, setFormData] = useState({
      nom: '',
      email: '',
      password: '',
      role: 'acheteur',
      carteIdentite: null,
   });

   // États pour les messages d'erreur et de succès
   const [error, setError] = useState('');
   const [success, setSuccess] = useState('');
   const [loading, setLoading] = useState(false);

   // Liste des préfectures pour le champ de sélection de la ville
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

   const handleChange = (e) => {
      const { name, value, files } = e.target;
      if (name === 'carteIdentite') {
         setFormData((prev) => ({ ...prev, [name]: files[0] }));
      } else if (name === 'contactWhatsapp') {
         const whatsappValue = value;
         if (!whatsappValue.startsWith('224')) {
            setFormData((prev) => ({
               ...prev,
               [name]: '224' + whatsappValue.replace(/^224/, ''),
            }));
         } else {
            setFormData((prev) => ({ ...prev, [name]: whatsappValue }));
         }
      } else {
         setFormData((prev) => ({ ...prev, [name]: value }));
      }
   };

   // Fonction pour gérer la soumission du formulaire
   const handleSubmit = async (e) => {
      e.preventDefault(); // Empêche le rechargement de la page
      setError('');
      setSuccess('');
      setLoading(true);

      const data = new FormData();

      // Ajout des champs uniquement s'ils sont valides (évite d'envoyer undefined/null)
      Object.entries(formData).forEach(([key, value]) => {
         if (value === undefined || value === null) return;
         data.append(key, value);
      });

      try {
         // Envoi des données d'inscription à l'API
         await api.post('/auth/register', data);
         // Affichage du message de succès
         setSuccess(
            'Inscription réussie ! Vous allez être redirigé vers la page de connexion.'
         );

         // Redirection vers la page de connexion après une inscription réussie
         setTimeout(() => {
            navigate('/login');
         }, 2000);
      } catch (err) {
         // Gestion des erreurs d'inscription
         const message = err.response?.data?.message;
         const errors = err.response?.data?.errors;
         setError(
            errors && Array.isArray(errors)
               ? `${message || 'Erreur'}\n${errors.join('\n')}`
               : message || 'Une erreur est survenue.'
         );
         console.error(err);
      } finally {
         setLoading(false);
      }
   };

   // Rendu du formulaire d'inscription
   return (
      <div className="bg-slate-950 border border-slate-700 p-8 rounded-3xl shadow-[0_25px_80px_rgba(2,6,23,0.6)] max-w-2xl mx-auto w-full">
         <h2 className="text-center text-3xl font-bold text-slate-100 mb-8">
            Inscription
         </h2>
         <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
               <div
                  className="bg-red-900/40 border border-red-600 text-red-200 px-4 py-3 rounded relative"
                  role="alert">
                  {error}
               </div>
            )}
            {success && (
               <div
                  className="bg-emerald-900/30 border border-emerald-600 text-emerald-200 px-4 py-3 rounded relative"
                  role="alert">
                  {success}
               </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <div>
                  <label
                     htmlFor="nom"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Nom complet <span className="text-emerald-400">*</span>
                  </label>
                  <input
                     type="text"
                     id="nom"
                     name="nom"
                     placeholder="Votre nom complet"
                     className="w-full p-3 border border-slate-700 rounded-lg bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                     value={formData.nom}
                     onChange={handleChange}
                     required
                     disabled={loading}
                  />
               </div>

               <div>
                  <label
                     htmlFor="email"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Adresse Email <span className="text-emerald-400">*</span>
                  </label>
                  <input
                     type="email"
                     id="email"
                     name="email"
                     placeholder="votre.email@exemple.com"
                     className="w-full p-3 border border-slate-700 rounded-lg bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                     value={formData.email}
                     onChange={handleChange}
                     required
                     disabled={loading}
                  />
               </div>

               <div>
                  <label
                     htmlFor="password"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Mot de passe <span className="text-emerald-400">*</span>
                  </label>
                  <div className="relative">
                     <input
                        type={showPassword ? 'text' : 'password'}
                        id="password"
                        name="password"
                        placeholder="Mot de passe"
                        className="w-full p-3 border border-slate-700 rounded-lg bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        disabled={loading}
                     />
                     <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute inset-y-0 right-3 flex items-center text-slate-300"
                        tabIndex={-1}>
                        {showPassword ? (
                           <AiFillEyeInvisible className="h-5 w-5" />
                        ) : (
                           <AiFillEye className="h-5 w-5" />
                        )}
                     </button>
                  </div>
               </div>

               <div>
                  <label
                     htmlFor="contactTel"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Numéro de téléphone
                  </label>
                  <input
                     type="tel"
                     id="contactTel"
                     name="contactTel"
                     placeholder="Votre numéro de téléphone"
                     className="w-full p-3 border border-slate-700 rounded-lg bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                     value={formData.contactTel}
                     onChange={handleChange}
                     disabled={loading}
                  />
               </div>

               <div>
                  <label
                     htmlFor="contactWhatsapp"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Numéro WhatsApp <span className="text-emerald-400">*</span>
                  </label>
                  <input
                     type="tel"
                     id="contactWhatsapp"
                     name="contactWhatsapp"
                     required
                     placeholder="Votre numéro WhatsApp"
                     className="w-full p-3 border border-slate-700 rounded-lg bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                     value={formData.contactWhatsapp}
                     onChange={handleChange}
                     disabled={loading}
                  />
               </div>

               <div>
                  <label
                     htmlFor="ville"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Ville <span className="text-emerald-400">*</span>
                  </label>
                  <select
                     id="ville"
                     name="ville"
                     value={formData.ville}
                     onChange={handleChange}
                     required
                     className="block w-full p-3 border border-slate-700 rounded-lg bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-slate-700 appearance-none cursor-pointer select-arrow-custom"
                     disabled={loading}>
                     {prefectures.map((pref) => (
                        <option key={pref} value={pref}>
                           {pref}
                        </option>
                     ))}
                  </select>
               </div>

               <div>
                  <label
                     htmlFor="role"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Je m'inscris comme...{' '}
                     <span className="text-emerald-400">*</span>
                  </label>
                  <select
                     id="role"
                     name="role"
                     value={formData.role}
                     onChange={handleChange}
                     className="block w-full p-3 border border-slate-700 rounded-lg bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300 focus:border-slate-700 appearance-none cursor-pointer select-arrow-custom"
                     disabled={loading}>
                     <option value="acheteur">Acheteur</option>
                     <option value="vendeur">Vendeur de déchets</option>
                     <option value="collecteur">Collecteur</option>
                  </select>
               </div>

               <div>
                  <label
                     htmlFor="boutique"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Nom de la structure / entreprise (optionnel)
                  </label>
                  <input
                     type="text"
                     id="boutique"
                     name="boutique"
                     placeholder="Ex: Centre de collecte, Recycleur"
                     className="w-full p-3 border border-slate-700 rounded-lg bg-slate-950 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                     value={formData.boutique}
                     onChange={handleChange}
                     disabled={loading}
                  />
               </div>
               <div className="md:col-span-2">
                  <label
                     htmlFor="carteIdentite"
                     className="block text-sm font-medium text-slate-200 mb-1">
                     Carte d'identité (recto-verso){' '}
                     <span className="text-emerald-400">*</span>{' '}
                     <span className="text-xs text-slate-400">
                        (jpeg, jpg, png, gif, pdf, webp, avif)
                     </span>
                  </label>
                  <input
                     type="file"
                     id="carteIdentite"
                     name="carteIdentite"
                     onChange={handleChange}
                     accept="image/jpeg,image/png,image/webp,image/avif,application/pdf"
                     required
                     className="w-full p-2 border border-slate-700 rounded-lg bg-slate-950 text-slate-100 focus:outline-none focus:ring-3 focus:ring-emerald-300 focus:border-slate-700 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-slate-800 file:text-slate-200 hover:file:bg-slate-700"
                     disabled={loading}
                  />
               </div>
            </div>

            <div className="flex justify-end space-x-4 mt-8 md:col-span-2">
               <button
                  type="button"
                  onClick={() => navigate(-1)}
                  className="px-6 py-2 font-semibold rounded-lg shadow-md bg-slate-700 hover:bg-slate-600 text-white">
                  Annuler
               </button>
               <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 text-slate-950 font-semibold rounded-lg shadow-md bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 hover:from-emerald-600 hover:to-sky-600 disabled:opacity-50">
                  {loading ? 'Inscription...' : "S'inscrire"}
               </button>
            </div>

            <div className="text-center mt-4">
               <p className="text-sm text-slate-400">
                  Vous avez déjà un compte?{' '}
                  <Link
                     to="/login"
                     className="font-medium text-emerald-300 hover:text-emerald-200">
                     Connectez-vous
                  </Link>
               </p>
            </div>
         </form>
      </div>
   );
};

// Exportation du composant
export default RegisterForm;
