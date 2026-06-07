import axios from 'axios';

// Création d'une instance Axios avec une URL de base
const api = axios.create({
   baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api', // URL de base de l'API. Utilise une variable d'environnement ou un fallback local.
});

// Intercepteur de requête Axios
// Cet intercepteur est exécuté avant chaque requête envoyée par cette instance Axios.
api.interceptors.request.use(
   (config) => {
      // Récupère le jeton d'authentification depuis le localStorage
      const token = localStorage.getItem('token');
      // Si un jeton existe, l'ajoute à l'en-tête d'autorisation de la requête
      if (token) {
         config.headers.Authorization = `Bearer ${token}`;
      }
      return config; // Retourne la configuration de la requête modifiée
   },
   (error) => {
      // Gère les erreurs lors de la préparation de la requête
      return Promise.reject(error);
   }
);

// Intercepteur de réponse Axios
// Cet intercepteur est exécuté après chaque réponse reçue par cette instance Axios.
api.interceptors.response.use(
   (response) => {
      return response; // Retourne la réponse si elle est réussie
   },
   (error) => {
      // Gère les erreurs de réponse
      if (error.response) {
         // L'API a répondu avec un code d'état d'erreur (ex: 4xx, 5xx)
         const { status, data } = error.response;
         let errorMessage = data.message || 'Une erreur est survenue.';

         switch (status) {
            case 400:
               console.error(`Erreur de requête: ${errorMessage}`);
               break;
            case 401:
               console.error(`Non autorisé: ${errorMessage}. Déconnexion...`);
               localStorage.removeItem('token'); // Supprime le token invalide
               // Optionnel: Supprimer d'autres données de session si nécessaire
               if (window.location.pathname !== '/login') {
                  window.location.href = '/login'; // Redirige vers la page de connexion
               }
               break;
            case 403:
               console.error(
                  `Accès refusé: ${errorMessage}. Vous n'avez pas les permissions nécessaires.`
               );
               break;
            case 404:
               console.error(`Ressource introuvable: ${errorMessage}`);
               break;
            case 500:
               console.error(
                  `Erreur serveur: ${errorMessage}. Veuillez réessayer plus tard.`
               );
               break;
            default:
               console.error(`Erreur inattendue (${status}): ${errorMessage}`);
         }
      } else if (error.request) {
         // La requête a été faite mais aucune réponse n'a été reçue (ex: réseau hors ligne)
         console.error(
            'Aucune réponse du serveur. Veuillez vérifier votre connexion internet.'
         );
      } else {
         // Quelque chose s'est passé lors de la configuration de la requête qui a déclenché une erreur
         console.error(`Erreur: ${error.message}`);
      }
      return Promise.reject(error); // Rejette l'erreur pour que les composants puissent la gérer si nécessaire
   }
);

export const getImageUrl = (imageName) => {
   if (!imageName) return '';

   // Certains enregistrements peuvent contenir soit:
   // - un nom de fichier: "abc.jpg"
   // - un chemin complet: "uploads/dechet_images/abc.jpg" ou "/uploads/dechet_images/abc.jpg"
   const name = String(imageName).split('\\').pop().split('/').pop();

   // Si ça ressemble déjà à une URL absolue, on la laisse telle quelle
   if (/^https?:\/\//i.test(String(imageName))) return String(imageName);

   return `${api.defaults.baseURL.replace('/api', '')}/uploads/dechet_images/${name}`;
};

// Preferer la nouvelle route /dechets; garder la compatibilité si besoin côté serveur
export const getUserStats = () => api.get('/dechets/stats/me');

export const sendMessage = (data) =>
   api.post('/messages', data).then((res) => res.data);
export const getConversations = () =>
   api.get('/messages/conversations').then((res) => res.data);
export const getConversationMessages = (otherUserId, pieceId) =>
   api
      .get(`/messages/conversation/${otherUserId}/${pieceId}`)
      .then((res) => res.data);
export const createCollecteRequest = (dechetId, payload) =>
   api.post(`/collectes/${dechetId}/demande`, payload).then((res) => res.data);
export const getCollecteRequestsPourVendeur = () =>
   api.get('/collectes/pour-moi').then((res) => res.data);
export const updateCollecteRequestStatut = (demandeId, statut) =>
   api
      .patch(`/collectes/${demandeId}/statut`, { statut })
      .then((res) => res.data);

export default api;
