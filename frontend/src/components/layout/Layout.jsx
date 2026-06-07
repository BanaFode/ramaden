import React, { useContext, useState, useEffect } from 'react'; // Importation de useContext, useState, useEffect
import { Outlet, Link } from 'react-router-dom';
import Header from './Header';
import Footer from './Footer';
import { AuthContext } from '../../context/AuthContextDefinition'; // Importation de AuthContext
import { FaCommentDots } from 'react-icons/fa'; // Import FaCommentDots

/**
 * @component Layout
 * @description Composant de mise en page principal de l'application.
 * Il inclut l'en-tête, le contenu principal (via Outlet) et le pied de page.
 */
const Layout = ({ hideFooter = false }) => {
   // Utilisation de useContext pour consommer l'état d'authentification (isAuthenticated) du AuthContext
   const { isAuthenticated } = useContext(AuthContext);

   const [isVisible, setIsVisible] = useState(true);
   const [lastScrollY, setLastScrollY] = useState(0);

   useEffect(() => {
      const handleScroll = () => {
         const currentScrollY = window.scrollY;
         // Cache l'icône si on défile vers le bas et qu'on a dépassé 50px
         if (currentScrollY > lastScrollY && currentScrollY > 50) {
            setIsVisible(false);
         } else {
            // Affiche l'icône si on remonte
            setIsVisible(true);
         }
         setLastScrollY(currentScrollY);
      };

      window.addEventListener('scroll', handleScroll, { passive: true });
      return () => window.removeEventListener('scroll', handleScroll);
   }, [lastScrollY]);

   return (
      <div className="app-container bg-slate-950 text-slate-100 min-h-screen">
         {/* Le composant Header est rendu. La prop `key` est utilisée pour forcer le re-rendu du Header
          lorsque l'état d'authentification change, afin de mettre à jour les liens de navigation. */}
         <Header key={isAuthenticated} />
         {/* La section principale de l'application où le contenu des routes sera affiché */}
         <main className="main-content bg-slate-950 text-slate-100">
            <Outlet />{' '}
            {/* Outlet rend le composant correspondant à la route enfant active */}
         </main>
         {!hideFooter && <Footer />}
         {isAuthenticated && (
            <Link
               to="/messages"
               className={`fixed bottom-10 right-4 bg-gradient-to-r from-emerald-400 via-cyan-400 to-sky-400 text-slate-950 p-3 rounded-full shadow-xl shadow-cyan-500/20 cursor-pointer hover:from-emerald-500 hover:via-cyan-500 hover:to-sky-500 z-50 transition-all duration-300 transform ${
                  isVisible
                     ? 'translate-y-0 opacity-100 scale-100'
                     : 'translate-y-20 opacity-0 scale-50 pointer-events-none'
               } hover:-translate-y-1 active:scale-95`}>
               <FaCommentDots className="h-5 w-5" />
            </Link>
         )}
      </div>
   );
};

export default Layout;
