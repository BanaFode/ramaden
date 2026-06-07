import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSocket } from '@/context/SocketContext';
import { FaBars, FaBell } from 'react-icons/fa';
import { FiLogOut } from 'react-icons/fi';
import { FaUser } from 'react-icons/fa';

const Header = () => {
   const [isMobileMenuOpen, setMobileMenuOpen] = useState(false);
   const [isDropdownOpen, setDropdownOpen] = useState(false);
   const [isMobileDropdownOpen, setMobileDropdownOpen] = useState(false);
   const [isNotificationOpen, setNotificationOpen] = useState(false);
   const mobileMenuRef = useRef(null);
   const mobileMenuButtonRef = useRef(null);

   const { isAuthenticated, user, logout } = useAuth();
   const { notifications, setNotifications } = useSocket();
   const navigate = useNavigate();

   useEffect(() => {
      const handleClickOutside = (event) => {
         if (
            isMobileMenuOpen &&
            mobileMenuRef.current &&
            !mobileMenuRef.current.contains(event.target) &&
            mobileMenuButtonRef.current &&
            !mobileMenuButtonRef.current.contains(event.target)
         ) {
            setMobileMenuOpen(false);
         }
      };

      document.addEventListener('mousedown', handleClickOutside);

      return () => {
         document.removeEventListener('mousedown', handleClickOutside);
      };
   }, [isMobileMenuOpen]);

   const isAdmin = isAuthenticated && user && user.role === 'admin';

   const handleLogout = () => {
      logout();
      navigate('/login');
   };

   const toggleMobileMenu = () => {
      setMobileMenuOpen(!isMobileMenuOpen);
   };

   const toggleMobileDropdown = () => {
      setMobileDropdownOpen(!isMobileDropdownOpen);
   };

   const handleNotificationClick = () => {
      setNotificationOpen(!isNotificationOpen);
   };

   const handleNotificationClose = () => {
      setNotificationOpen(false);
      setNotifications([]);
   };

   return (
      <nav className="bg-slate-950/95 backdrop-blur-xl border-b border-slate-800 sticky top-0 z-50 shadow-[0_10px_30px_rgba(0,0,0,0.25)]">
         <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
               <div className="flex-shrink-0">
                  <h1 className="text-2xl font-extrabold bg-gradient-to-r from-emerald-400 via-cyan-300 to-sky-400 bg-clip-text text-transparent">
                     <Link to="/">RAMADEN Recycling</Link>
                  </h1>
               </div>
               <div className="hidden lg:block">
                  <div className="ml-10 flex items-baseline md:space-x-4">
                     <Link
                        to="/"
                        className="text-slate-100 hover:text-emerald-300 px-3 py-2 text-sm font-medium transition-colors">
                        Accueil
                     </Link>

                     <Link
                        to="/dechets"
                        className="text-slate-100 hover:text-emerald-300 px-3 py-2 text-sm font-medium transition-colors">
                        Trouvez un déchet
                     </Link>
                     <Link
                        to="/contact"
                        className="text-slate-100 hover:text-emerald-300 px-3 py-2 text-sm font-medium transition-colors">
                        Nous contactez
                     </Link>
                     {isAuthenticated && (
                        <>
                           <Link
                              to="/dashboard"
                              className="text-slate-100 hover:text-emerald-300 px-3 py-2 text-sm font-medium transition-colors">
                              Tableau de bord
                           </Link>
                           <Link
                              to="/mes-annonces"
                              className="text-slate-100 hover:text-emerald-300 px-3 py-2 text-sm font-medium transition-colors">
                              Mes Annonces
                           </Link>
                        </>
                     )}
                     {isAdmin && (
                        <Link
                           to="/admin"
                           className="text-emerald-300 hover:text-emerald-500 px-3 py-2 text-sm font-medium transition-colors">
                           Admin
                        </Link>
                     )}
                  </div>
               </div>
               <div className="hidden lg:flex items-center md:space-x-2">
                  {!isAuthenticated && (
                     <button className="px-3 py-2 text-sm font-medium transition-colors bg-gradient-to-r from-emerald-400 to-cyan-500 hover:from-emerald-500 hover:to-cyan-600 text-white rounded-lg shadow-lg shadow-emerald-500/20">
                        <Link to="/login" className="text-white">
                           Connexion
                        </Link>
                     </button>
                  )}

                  {!isAuthenticated && (
                     <button className="bg-gradient-to-r from-emerald-400 to-cyan-500 text-white px-4 py-2 rounded-lg text-sm font-medium hover:from-emerald-500 hover:to-cyan-600 transition-all shadow-lg shadow-cyan-500/20">
                        <Link
                           to="/register"
                           className="text-white hover:text-white">
                           Inscription
                        </Link>
                     </button>
                  )}
                  {isAuthenticated && (
                     <div className="relative">
                        <button
                           onClick={handleNotificationClick}
                           className="text-white hover:text-emerald-300 px-3 py-2 text-sm font-medium transition-colors flex items-center">
                           <FaBell className="h-4 w-4" />
                           {notifications.length > 0 && (
                              <span className="ml-1 text-xs font-bold text-white bg-red-500 rounded-full px-1.5 py-0.5">
                                 {notifications.length}
                              </span>
                           )}
                        </button>
                        {isNotificationOpen && (
                           <div className="absolute right-0 mt-3 w-80 bg-slate-900 rounded-xl shadow-2xl py-1 ring-1 ring-slate-800 focus:outline-none z-50 border border-slate-800">
                              <div className="px-4 py-2 text-sm text-slate-100 font-bold border-b border-slate-800">
                                 Notifications
                              </div>
                              {notifications.length > 0 ? (
                                 notifications.map((notif, index) => {
                                    const dechetId =
                                       notif.dechet?._id || notif.dechet;
                                    const senderId =
                                       notif.expediteur?._id ||
                                       notif.expediteur;
                                    const senderName =
                                       notif.expediteur?.nom ||
                                       'Un utilisateur';
                                    const dechetName =
                                       notif.dechet?.typeRecyclage ||
                                       notif.dechet?.categorie ||
                                       'une annonce';

                                    return (
                                       <div
                                          key={index}
                                          className="px-4 py-3 text-sm text-slate-200 hover:bg-slate-800 cursor-pointer border-b border-slate-800 transition-colors">
                                          <Link
                                             to={`/messages/${dechetId}/${senderId}`}
                                             onClick={handleNotificationClose}>
                                             <div className="font-semibold text-emerald-600">
                                                {senderName}
                                             </div>
                                             <div className="text-xs text-gray-500 mb-1">
                                                Sujet : {dechetName}
                                             </div>
                                             <div className="text-slate-400 truncate italic">
                                                "{notif.message}"
                                             </div>
                                          </Link>
                                       </div>
                                    );
                                 })
                              ) : (
                                 <div className="px-4 py-2 text-sm text-slate-400 text-center">
                                    Aucune nouvelle notification
                                 </div>
                              )}
                           </div>
                        )}
                     </div>
                  )}
                  {isAuthenticated && (
                     <div className="relative">
                        <button
                           onClick={() => setDropdownOpen(!isDropdownOpen)}
                           className="text-white hover:text-emerald-300 px-3 py-2 text-sm font-medium transition-colors flex items-center">
                           <FaUser className="mr-1 h-5 w-5" />
                           {user?.username}
                        </button>
                        {isDropdownOpen && (
                           <div className="absolute right-0 mt-3 w-48 bg-slate-900 rounded-xl shadow-2xl py-1 ring-1 ring-slate-800 focus:outline-none z-50 border border-slate-800">
                              <Link
                                 to="/profil"
                                 onClick={() => setDropdownOpen(false)}
                                 className="block px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 transition-colors">
                                 Mon Profil
                              </Link>
                              <button
                                 onClick={() => {
                                    handleLogout();
                                    setDropdownOpen(false);
                                 }}
                                 className="w-full text-left px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 transition-colors flex items-center">
                                 <FiLogOut className="mr-2" />
                                 Déconnexion
                              </button>
                           </div>
                        )}
                     </div>
                  )}
               </div>

               <div className="lg:hidden">
                  <button
                     ref={mobileMenuButtonRef}
                     onClick={toggleMobileMenu}
                     id="mobile-menu-button"
                     className="p-2 text-white rounded-md cursor-pointer bg-gradient-to-r from-emerald-400 to-cyan-500 shadow-lg shadow-cyan-500/20">
                     <FaBars className="w-6 h-6" />
                  </button>
               </div>
            </div>
         </div>

         <div
            ref={mobileMenuRef}
            id="mobile-menu"
            className={`${isMobileMenuOpen ? '' : 'hidden'} lg:hidden`}>
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-slate-950 border-t border-slate-800">
               <Link
                  to="/"
                  onClick={toggleMobileMenu}
                  className="text-slate-100 hover:text-emerald-400 block px-3 py-2 rounded-md text-base font-medium transition-colors">
                  Accueil
               </Link>

               <Link
                  to="/dechets"
                  onClick={toggleMobileMenu}
                  className="text-slate-100 hover:text-emerald-400 block px-3 py-2 rounded-md text-base font-medium transition-colors">
                  Trouvez un déchet
               </Link>
               <Link
                  to="/contact"
                  onClick={toggleMobileMenu}
                  className="text-slate-100 hover:text-emerald-400 block px-3 py-2 rounded-md text-base font-medium transition-colors">
                  Nous Contactez
               </Link>

               {isAuthenticated && (
                  <>
                     <Link
                        to="/dashboard"
                        onClick={toggleMobileMenu}
                        className="text-slate-100 hover:text-emerald-400 block px-3 py-2 rounded-md text-base font-medium transition-colors">
                        Tableau de bord
                     </Link>
                     <Link
                        to="/mes-annonces"
                        onClick={toggleMobileMenu}
                        className="text-slate-100 hover:text-emerald-400 block px-3 py-2 rounded-md text-base font-medium transition-colors">
                        Mes Annonces
                     </Link>
                     <Link
                        to="/messages"
                        onClick={toggleMobileMenu}
                        className="text-slate-100 hover:text-emerald-400 block px-3 py-2 rounded-md text-base font-medium transition-colors">
                        Messages
                     </Link>
                     {isAdmin && (
                        <Link
                           to="/admin"
                           onClick={toggleMobileMenu}
                           className="text-emerald-400 hover:text-emerald-500 block px-3 py-2 rounded-md text-base font-medium transition-colors">
                           Admin
                        </Link>
                     )}

                     {isAuthenticated && (
                        <div className="relative">
                           <button
                              onClick={handleNotificationClick}
                              className="text-slate-100 hover:text-emerald-400 w-full px-3 py-2 rounded-md text-base font-medium transition-colors flex items-center">
                              <FaBell className="h-4 w-4 mr-2" />
                              <span>Notifications</span>
                              {notifications.length > 0 && (
                                 <span className="ml-auto text-xs font-bold text-white bg-red-500 rounded-full px-1.5 py-0.5">
                                    {notifications.length}
                                 </span>
                              )}
                           </button>
                           {isNotificationOpen && (
                              <div className="mt-2 w-full bg-slate-900 rounded-xl shadow-lg py-1 ring-1 ring-slate-800 focus:outline-none z-50 border border-slate-800">
                                 <div className="px-4 py-2 text-sm text-slate-100 font-bold border-b border-slate-800">
                                    Notifications
                                 </div>
                                 {notifications.length > 0 ? (
                                    notifications.map((notif, index) => {
                                       const dechetId =
                                          notif.dechet?._id || notif.dechet;
                                       const senderId =
                                          notif.expediteur?._id ||
                                          notif.expediteur;
                                       return (
                                          <div
                                             key={index}
                                             className="px-4 py-2 text-sm text-slate-200 hover:bg-slate-800 cursor-pointer border-b border-slate-800">
                                             <Link
                                                to={`/messages/${dechetId}/${senderId}`}
                                                onClick={
                                                   handleNotificationClose
                                                }>
                                                <div className="font-semibold text-emerald-400">
                                                   {notif.expediteur?.nom ||
                                                      'Message'}
                                                </div>
                                                <div className="text-xs text-slate-400 truncate">
                                                   {notif.message}
                                                </div>
                                             </Link>
                                          </div>
                                       );
                                    })
                                 ) : (
                                    <div className="px-4 py-2 text-sm text-slate-500">
                                       Aucune nouvelle notification
                                    </div>
                                 )}
                              </div>
                           )}
                        </div>
                     )}

                     <div className="relative">
                        <button
                           onClick={toggleMobileDropdown}
                           className="text-slate-100 hover:text-emerald-400 px-3 py-2 rounded-md text-base font-medium transition-colors w-full text-left flex justify-between items-center">
                           <span className="flex items-center">
                              {'Mon Compte'}
                           </span>
                           <svg
                              className={`ml-2 h-4 w-4 transform ${
                                 isMobileDropdownOpen
                                    ? 'rotate-180'
                                    : 'rotate-0'
                              }`}
                              xmlns="http://www.w3.org/2000/svg"
                              viewBox="0 0 20 20"
                              fill="currentColor"
                              aria-hidden="true">
                              <path
                                 fillRule="evenodd"
                                 d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                 clipRule="evenodd"
                              />
                           </svg>
                        </button>
                        {isMobileDropdownOpen && (
                           <div className=" border-l border-slate-800 ml-4">
                              <Link
                                 to="/profil"
                                 onClick={() => {
                                    toggleMobileMenu();
                                    setMobileDropdownOpen(false);
                                 }}
                                 className="block px-3 py-2 text-sm text-slate-300 hover:text-emerald-400">
                                 Mon Profil
                              </Link>
                              <button
                                 onClick={() => {
                                    handleLogout();
                                    toggleMobileMenu();
                                    setMobileDropdownOpen(false);
                                 }}
                                 className="w-full text-left px-3 py-2 text-sm text-slate-300 hover:text-emerald-400 flex items-center">
                                 <FiLogOut className="mr-2" />
                                 Déconnexion
                              </button>
                           </div>
                        )}
                     </div>
                  </>
               )}

               {!isAuthenticated && (
                  <>
                     <Link
                        to="/login"
                        onClick={toggleMobileMenu}
                        className="text-slate-100 block px-3 py-2 rounded-md text-base font-medium transition-colors hover:text-emerald-400">
                        Connexion
                     </Link>
                     <Link
                        to="/register"
                        onClick={toggleMobileMenu}
                        className="text-white bg-gradient-to-r from-emerald-400 to-cyan-500 block px-3 py-2 rounded-md text-base font-medium transition-colors shadow-lg shadow-emerald-500/20">
                        Inscription
                     </Link>
                  </>
               )}
            </div>
         </div>
      </nav>
   );
};

export default Header;
