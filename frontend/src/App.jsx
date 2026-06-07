import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { SocketProvider } from './context/SocketContext';
import ProtectedRoute from './components/auth/ProtectedRoute';
import Layout from './components/layout/Layout';
import PageToutDechet from './pages/PageToutDechet';

import HomePage from './pages/HomePage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import DemandeReinitialisationMdpPage from './pages/DemandeReinitialisationMdpPage';
import ReinitialiserMdpPage from './pages/ReinitialiserMdpPage';
import ScrollToTop from './components/utils/ScrollToTop';

import AdminPage from './pages/admin/AdminPage';
import DechetDetailPage from './pages/DechetDetailPage';

import UserProfilePage from './pages/UserProfilePage';
import MesAnnoncesPage from './pages/MesAnnoncesPage';
import EditAnnoncePage from './pages/EditAnnoncePage';
import DashboardAnnonceurPage from './pages/DashboardAnnonceurPage';
import CollecteRequestsPage from './pages/CollecteRequestsPage';
import ContactPage from './pages/ContactPage';
import MessagesPage from './pages/MessagesPage';

/**
 * @function App
 * @description Composant racine de l'application. Configure le routage et le fournisseur d'authentification.
 */
function App() {
   return (
      <AuthProvider>
         <SocketProvider>
            <BrowserRouter>
               <ScrollToTop />
               <Routes>
                  {/* Routes publiques */}
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />
                  <Route
                     path="/demande-reinitialisation-mdp"
                     element={<DemandeReinitialisationMdpPage />}
                  />
                  <Route
                     path="/reinitialiser-mdp/:jeton"
                     element={<ReinitialiserMdpPage />}
                  />

                  <Route element={<Layout hideFooter={true} />}>
                     <Route path="/contact" element={<ContactPage />} />
                  </Route>
                  <Route element={<Layout />}>
                     <Route path="/" element={<HomePage />} />
                     <Route path="/dechets" element={<PageToutDechet />} />

                     <Route
                        path="/dechets/:id"
                        element={<DechetDetailPage />}
                     />

                     {/* route privé */}

                     <Route
                        path="/admin"
                        element={
                           <ProtectedRoute adminOnly={true}>
                              <AdminPage />
                           </ProtectedRoute>
                        }
                     />
                     <Route
                        path="/profil"
                        element={
                           <ProtectedRoute>
                              <UserProfilePage />
                           </ProtectedRoute>
                        }
                     />
                     <Route
                        path="/mes-annonces"
                        element={
                           <ProtectedRoute>
                              <MesAnnoncesPage />
                           </ProtectedRoute>
                        }
                     />
                     <Route
                        path="/dashboard"
                        element={
                           <ProtectedRoute>
                              <DashboardAnnonceurPage />
                           </ProtectedRoute>
                        }
                     />
                     <Route
                        path="/annonces/edit/:id"
                        element={
                           <ProtectedRoute>
                              <EditAnnoncePage />
                           </ProtectedRoute>
                        }
                     />
                     <Route
                        path="/messages"
                        element={
                           <ProtectedRoute>
                              <MessagesPage />
                           </ProtectedRoute>
                        }
                     />
                     <Route
                        path="/messages/:pieceId/:otherUserId"
                        element={
                           <ProtectedRoute>
                              <MessagesPage />
                           </ProtectedRoute>
                        }
                     />
                     <Route
                        path="/collectes/pour-moi"
                        element={
                           <ProtectedRoute>
                              <CollecteRequestsPage />
                           </ProtectedRoute>
                        }
                     />
                  </Route>
               </Routes>
            </BrowserRouter>
         </SocketProvider>
      </AuthProvider>
   );
}

export default App;
