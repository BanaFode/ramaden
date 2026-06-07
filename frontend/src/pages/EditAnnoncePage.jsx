import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import AnnonceForm from '../components/annonces/AnnonceForm';
import api from '../utils/api';

const EditAnnoncePage = () => {
   const { id } = useParams();
   const navigate = useNavigate();
   const [annonce, setAnnonce] = useState(null);
   const [loading, setLoading] = useState(true);
   const [error, setError] = useState(null);

   useEffect(() => {
      const fetchAnnonce = async () => {
         try {
            const response = await api.get(`/dechets/${id}`);
            setAnnonce(response.data);
         } catch {
            setError("Impossible de charger l'annonce.");
         } finally {
            setLoading(false);
         }
      };

      fetchAnnonce();
   }, [id]);

   const handleSuccess = (message) => {
      alert(message);
      navigate('/mes-annonces');
   };

   if (loading)
      return <p className="text-center p-4 text-gray-600">Chargement...</p>;
   if (error)
      return (
         <div
            className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded relative text-center"
            role="alert">
            <strong className="font-bold">Erreur:</strong>
            <span className="block sm:inline"> {error}</span>
         </div>
      );

   return (
      <div className="p-4 sm:p-6 lg:p-8">
         <h1 className="text-2xl font-bold text-gray-800 mb-6">
            Modifier l'annonce de déchet
         </h1>
         {annonce && (
            <AnnonceForm annonceToEdit={annonce} onSuccess={handleSuccess} />
         )}
      </div>
   );
};

export default EditAnnoncePage;
