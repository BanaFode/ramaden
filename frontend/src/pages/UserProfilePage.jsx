import React, { useState, useEffect, useCallback } from 'react';
import api from '../utils/api';
import Modal from '../components/ui/Modal';
import ProfileEditForm from '../components/profile/ProfileEditForm'; // Import the new form component
import {
   FaUser,
   FaEnvelope,
   FaPhone,
   FaWhatsapp,
   FaMapMarkerAlt,
   FaEdit,
   FaShieldAlt,
   FaBullhorn,
   FaCommentDots,
} from 'react-icons/fa';
import { useSocket } from '../context/SocketContext';

const UserProfilePage = () => {
   const [user, setUser] = useState(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);
   const [stats, setStats] = useState({ totalAnnonces: 0 });
   const [success, setSuccess] = useState(null);
   const [isModalOpen, setIsModalOpen] = useState(false);
   const { notifications } = useSocket();

   useEffect(() => {
      // Masquer le footer global pour la page profil
      const footer = document.querySelector('footer');
      if (footer) {
         footer.style.display = 'none';
      }
      return () => {
         // Réafficher le footer en quittant le profil
         if (footer) {
            footer.style.display = '';
         }
      };
   }, []);

   useEffect(() => {
      const fetchUserProfile = async () => {
         try {
            const response = await api.get('/users/profile');
            setUser(response.data);
            setLoading(false);
         } catch (err) {
            setError(
               `Erreur lors de la récupération du profil: ${err.message}`
            );
            setLoading(false);
         }
      };

      const fetchUserStats = async () => {
         try {
            // Récupère le nombre total d'annonces de l'utilisateur
            const response = await api.get('/users/profile/dechets', {
               params: { limit: 1 },
            });
            setStats({ totalAnnonces: response.data.total || 0 });
         } catch (err) {
            console.error('Erreur lors de la récupération des stats:', err);
         }
      };

      fetchUserProfile();
      fetchUserStats();
   }, []);

   const handleUpdateSuccess = useCallback((updatedUser) => {
      setUser(updatedUser);
      setIsModalOpen(false);
      setSuccess('Profil mis à jour avec succès');
      setError(null);

      setTimeout(() => setSuccess(null), 5000);
   }, []);

   if (loading)
      return (
         <div className="text-center p-8 text-slate-300">Chargement...</div>
      );
   if (error)
      return (
         <div
            className="bg-red-900/40 border border-red-600 text-red-200 px-4 py-3 rounded relative transition-opacity duration-500 ease-in-out opacity-100"
            role="alert">
            <strong className="font-bold">Erreur:</strong>
            <span className="block sm:inline"> {error}</span>
         </div>
      );
   if (!user) return null;

   const InfoCard = ({ icon, label, value }) => (
      <div className="bg-slate-900/50 border border-slate-800 p-5 rounded-2xl flex items-start gap-4 transition-all hover:border-emerald-500/30 group">
         <div className="p-3 rounded-xl bg-slate-800 text-emerald-400 group-hover:scale-110 transition-transform duration-300">
            {icon}
         </div>
         <div className="overflow-hidden">
            <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">
               {label}
            </p>
            <p className="text-slate-100 font-bold truncate">
               {value || 'Non fourni'}
            </p>
         </div>
      </div>
   );

   return (
      <div className="min-h-screen bg-slate-950 pb-12">
         {/* Banner & Avatar Section */}
         <div className="relative h-48 bg-gradient-to-r from-emerald-900/20 via-slate-900 to-cyan-900/20 border-b border-slate-800">
            <div className="absolute -bottom-16 left-1/2 -translate-x-1/2">
               <div className="relative">
                  <div className="w-32 h-32 rounded-full bg-slate-900 border-4 border-slate-950 flex items-center justify-center text-5xl font-black text-emerald-400 shadow-2xl overflow-hidden">
                     {user.profileImage ? (
                        <img
                           src={user.profileImage}
                           alt={user.nom}
                           className="w-full h-full object-cover"
                        />
                     ) : (
                        user.nom.charAt(0)
                     )}
                  </div>
                  {user.verifie && (
                     <div className="absolute bottom-1 right-1 bg-emerald-500 text-slate-950 p-1.5 rounded-full border-2 border-slate-950 shadow-lg">
                        <FaShieldAlt size={12} />
                     </div>
                  )}
               </div>
            </div>
         </div>

         <div className="container mx-auto px-4 pt-20">
            {success && (
               <div className="max-w-2xl mx-auto mb-6 bg-emerald-500/10 border border-emerald-500/50 text-emerald-200 px-6 py-3 rounded-2xl text-sm font-medium animate-fade-in text-center">
                  {success}
               </div>
            )}

            <div className="max-w-3xl mx-auto">
               {/* Nom et Rôle */}
               <div className="text-center mb-10">
                  <h1 className="text-3xl font-black text-white mb-2">
                     {user.nom}
                  </h1>
                  <div className="inline-flex items-center px-3 py-1 bg-slate-900 border border-slate-800 rounded-full">
                     <span className="w-2 h-2 rounded-full bg-emerald-500 mr-2 animate-pulse"></span>
                     <span className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
                        {user.role || 'Utilisateur'}
                     </span>
                  </div>
               </div>

               {/* Grille d'infos */}
               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
                  <InfoCard
                     icon={<FaUser />}
                     label="Nom complet"
                     value={user.nom}
                  />
                  <InfoCard
                     icon={<FaEnvelope />}
                     label="Adresse Email"
                     value={user.email}
                  />
                  <InfoCard
                     icon={<FaPhone />}
                     label="Téléphone"
                     value={user.contactTel}
                  />
                  <InfoCard
                     icon={<FaWhatsapp />}
                     label="WhatsApp"
                     value={user.contactWhatsapp}
                  />
                  <div className="md:col-span-2">
                     <InfoCard
                        icon={<FaMapMarkerAlt />}
                        label="Localisation / Ville"
                        value={user.ville}
                     />
                  </div>
               </div>

               {/* Statistiques personnelles */}
               <div className="mb-12">
                  <h2 className="text-xl font-black text-white mb-6 flex items-center gap-3">
                     <span className="w-8 h-1 bg-emerald-500 rounded-full"></span>
                     Statistiques personnelles
                  </h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                     {/* Carte Annonces */}
                     <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl flex items-center justify-between group hover:border-cyan-500/30 transition-all">
                        <div>
                           <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">
                              Annonces publiées
                           </p>
                           <p className="text-4xl font-black text-white">
                              {stats.totalAnnonces}
                           </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-800 text-cyan-400 group-hover:scale-110 group-hover:rotate-12 transition-all duration-300">
                           <FaBullhorn size={28} />
                        </div>
                     </div>

                     {/* Carte Messages non lus */}
                     <div className="bg-slate-900/50 border border-slate-800 p-6 rounded-2xl flex items-center justify-between group hover:border-emerald-500/30 transition-all">
                        <div>
                           <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 mb-1">
                              Messages non lus
                           </p>
                           <p className="text-4xl font-black text-white">
                              {notifications.length}
                           </p>
                        </div>
                        <div className="p-4 rounded-2xl bg-slate-800 text-emerald-400 group-hover:scale-110 group-hover:-rotate-12 transition-all duration-300">
                           <FaCommentDots size={28} />
                        </div>
                     </div>
                  </div>
               </div>

               {/* Actions */}
               <div className="flex justify-center">
                  <button
                     onClick={() => setIsModalOpen(true)}
                     className="group relative flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-emerald-500 via-cyan-500 to-sky-500 text-slate-950 font-black uppercase text-xs tracking-widest rounded-2xl shadow-xl shadow-emerald-500/20 transition-all hover:scale-105 active:scale-95">
                     <FaEdit className="text-lg group-hover:rotate-12 transition-transform" />
                     Modifier mon profil
                  </button>
               </div>
            </div>
         </div>

         {/* Edition Profil Modal */}
         {isModalOpen && (
            <Modal
               onClose={() => setIsModalOpen(false)}
               showCloseButton={false}
               maxWidth="max-w-2xl">
               <ProfileEditForm
                  user={user}
                  onSuccess={handleUpdateSuccess}
                  onCancel={() => setIsModalOpen(false)}
               />
            </Modal>
         )}
      </div>
   );
};

export default UserProfilePage;
