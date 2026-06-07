import React, { useState } from 'react';
import { MdEmail, MdPhone, MdLocationOn } from 'react-icons/md';
import { FaPaperPlane } from 'react-icons/fa';
import api from '../utils/api'; // Importer l'instance api

const ContactPage = () => {
   const [formData, setFormData] = useState({
      name: '',
      email: '',
      subject: '',
      message: '',
   });
   const [status, setStatus] = useState('');

   const handleChange = (e) => {
      const { name, value } = e.target;
      setFormData((prevData) => ({
         ...prevData,
         [name]: value,
      }));
   };

   const handleSubmit = async (e) => {
      e.preventDefault();
      setStatus('Envoi en cours...');

      // Validation de base
      if (
         !formData.name ||
         !formData.email ||
         !formData.subject ||
         !formData.message
      ) {
         setStatus('Veuillez remplir tous les champs.');
         return;
      }

      try {
         // Appel à l'API backend
         await api.post('/messages/contact', formData);

         setStatus('Message envoyé avec succès !');
         setFormData({
            name: '',
            email: '',
            subject: '',
            message: '',
         });
      } catch (error) {
         console.error("Erreur lors de l'envoi du message :", error);
         const errorMessage =
            error.response?.data?.message ||
            "Échec de l'envoi du message. Veuillez réessayer plus tard.";
         setStatus(errorMessage);
      }
   };

   return (
      <div className="bg-slate-950 py-10 px-4 sm:px-6 lg:px-8 min-h-screen flex justify-center">
         <div className="max-w-4xl w-full bg-slate-900/90 border border-white/10 rounded-3xl shadow-[0_30px_90px_rgba(15,23,42,0.35)] overflow-hidden md:flex md:h-[500px]">
            {/* Colonne de gauche : Informations de contact */}
            <div className="md:w-1/2 p-6 flex flex-col justify-center bg-gradient-to-br from-emerald-500/20 via-cyan-500/10 to-slate-950/95 text-white font-bold relative">
               <div className="absolute inset-0 bg-slate-950/70"></div>
               <div className="relative z-10">
                  <h2 className="text-4xl font-extrabold mb-3 text-center md:text-left text-white">
                     Contactez-nous
                  </h2>
                  <p className="text-sm mb-4 text-center md:text-left opacity-90">
                     Nous sommes là pour vous aider. N'hésitez pas à nous
                     envoyer un message ou à nous contacter via les informations
                     ci-dessous.
                  </p>
                  <div className="space-y-3 text-sm">
                     <div className="flex items-center justify-center md:justify-start">
                        <MdEmail className="h-4 w-4 mr-2" />
                        <a
                           href="mailto:contact@ramadenrecycling.com"
                           className="hover:underline">
                           contact@RAMADENrecycling.com
                        </a>
                     </div>
                     <div className="flex items-center justify-center md:justify-start">
                        <MdPhone className="h-4 w-4 mr-2" />
                        <span>+224 627046378 </span>
                     </div>
                     <div className="flex items-center justify-center md:justify-start">
                        <MdLocationOn className="h-4 w-4 mr-2" />
                        <span>Guinée, Conakry</span>
                     </div>
                  </div>
               </div>
            </div>

            {/* Colonne de droite : Formulaire de contact */}
            <div className="md:w-1/2 p-6 flex flex-col justify-center bg-slate-950/80">
               <h2 className="text-xl font-bold text-white mb-4 text-center">
                  Envoyez-nous un Message
               </h2>
               <form onSubmit={handleSubmit} className="space-y-3">
                  <div>
                     <label
                        htmlFor="name"
                        className="block text-xs font-medium text-slate-300">
                        Nom Complet
                     </label>
                     <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full mt-1 block px-2 py-2 border border-slate-700 rounded-lg bg-slate-900 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                        required
                     />
                  </div>
                  <div>
                     <label
                        htmlFor="email"
                        className="block text-xs font-medium text-slate-300">
                        Adresse Email
                     </label>
                     <input
                        type="email"
                        id="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        className="w-full mt-1 block px-2 py-2 border border-slate-700 rounded-lg bg-slate-900 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                        required
                     />
                  </div>
                  <div>
                     <label
                        htmlFor="subject"
                        className="block text-xs font-medium text-slate-300">
                        Sujet
                     </label>
                     <input
                        type="text"
                        id="subject"
                        name="subject"
                        value={formData.subject}
                        onChange={handleChange}
                        className="w-full mt-1 block px-2 py-2 border border-slate-700 rounded-lg bg-slate-900 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                        required
                     />
                  </div>
                  <div>
                     <label
                        htmlFor="message"
                        className="block text-xs font-medium text-slate-300">
                        Votre Message
                     </label>
                     <textarea
                        id="message"
                        name="message"
                        rows="2"
                        value={formData.message}
                        onChange={handleChange}
                        className="w-full mt-1 block px-2 py-2 border border-slate-700 rounded-lg bg-slate-900 text-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-300"
                        required></textarea>
                  </div>
                  <div className="flex justify-center">
                     <button
                        type="submit"
                        className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-gradient-to-r from-emerald-400 to-cyan-500 focus:outline-none focus:ring-2 focus:ring-emerald-300 hover:from-emerald-500 hover:to-cyan-600 transition duration-300 ease-in-out transform hover:scale-105">
                        Envoyer le Message
                        <FaPaperPlane className="ml-1.5 h-4 w-4" />
                     </button>
                  </div>
                  {status && (
                     <p
                        className={`mt-2 text-center text-xs font-medium ${
                           status.includes('succès')
                              ? 'text-green-600'
                              : 'text-red-600'
                        }`}>
                        {status}
                     </p>
                  )}
               </form>
            </div>
         </div>
      </div>
   );
};

export default ContactPage;
