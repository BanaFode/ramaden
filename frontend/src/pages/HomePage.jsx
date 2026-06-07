import React, { useState, useEffect } from 'react';
import api, { getImageUrl } from '../utils/api';
import { Link } from 'react-router-dom';
import {
   FaRecycle,
   FaSearch,
   FaIndustry,
   FaBoxes,
   FaGlassMartiniAlt,
   FaMicrochip,
   FaBatteryFull,
   FaCube,
   FaLeaf,
   FaChartLine,
   FaUsers,
   FaShieldAlt,
   FaShippingFast,
} from 'react-icons/fa';
import { AiFillStar } from 'react-icons/ai';

const HomePage = () => {
   const [recentDechets, setRecentDechets] = useState([]);
   const [loading, setLoading] = useState(true);
   

   useEffect(() => {
      const fetchRecentDechets = async () => {
         try {
            const response = await api.get('/dechets', {
               params: { limit: 6 },
            });
            setRecentDechets(response.data.dechets);
         } catch (error) {
            console.error(
               'Erreur lors de la récupération des annonces:',
               error
            );
         } finally {
            setLoading(false);
         }
      };
      fetchRecentDechets();
   }, []);

   const categoryCards = [
      {
         title: 'Plastique',
         icon: <FaRecycle className="text-2xl" />,
         accent: 'from-emerald-500 to-teal-400',
      },
      {
         title: 'Métal',
         icon: <FaIndustry className="text-2xl" />,
         accent: 'from-slate-700 to-slate-500',
      },
      {
         title: 'Papier',
         icon: <FaBoxes className="text-2xl" />,
         accent: 'from-cyan-500 to-sky-400',
      },
      {
         title: 'Verre',
         icon: <FaGlassMartiniAlt className="text-2xl" />,
         accent: 'from-blue-600 to-indigo-500',
      },
      {
         title: 'Électronique',
         icon: <FaMicrochip className="text-2xl" />,
         accent: 'from-violet-600 to-fuchsia-500',
      },
      {
         title: 'Batteries',
         icon: <FaBatteryFull className="text-2xl" />,
         accent: 'from-amber-500 to-orange-400',
      },
      {
         title: 'Carton',
         icon: <FaCube className="text-2xl" />,
         accent: 'from-stone-500 to-zinc-400',
      },
   ];

   const processSteps = [
      {
         title: 'Publication instantanée',
         description:
            'Publiez vos déchets en quelques clics via notre interface intuitive.',
         icon: <FaSearch className="text-2xl" />,
      },
      {
         title: 'Validation experte',
         description:
            'Notre équipe vérifie chaque annonce pour garantir une collecte sereine.',
         icon: <FaShieldAlt className="text-2xl" />,
      },
      {
         title: 'Collecte dédiée',
         description:
            'Nos partenaires locaux prennent en charge la récupération technique.',
         icon: <FaShippingFast className="text-2xl" />,
      },
      {
         title: 'Recyclage intelligent',
         description:
            'Vos déchets sont valorisés dans un cycle 100% traçable et durable.',
         icon: <FaChartLine className="text-2xl" />,
      },
   ];

   const testimonials = [
      {
         name: 'Mouna A.',
         role: 'Responsable RSE',
         quote: 'Ramaden a transformé notre pratique de collecte en un levier de performance durable.',
         rating: 5,
      },
      {
         name: 'Issa D.',
         role: 'Entrepreneur circulaire',
         quote: 'Une plateforme premium qui rend le recyclage simple, sûr et rentable.',
         rating: 5,
      },
      {
         name: 'Seynabou S.',
         role: 'Collectrice terrain',
         quote: 'J’apprécie la qualité des annonces et l’efficacité de la coordination.',
         rating: 5,
      },
   ];

   return (
      <div className="bg-slate-950 text-slate-100 min-h-screen">
         <main className="relative overflow-hidden">
            <div className="absolute inset-x-0 top-0 h-72 bg-[radial-gradient(circle_at_top,_rgba(99,179,79,0.24),_transparent_55%)] pointer-events-none" />
            <div className="absolute right-0 top-40 h-80 w-80 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />

            {/* Hero Section */}
            <section className="relative pt-24 pb-16 px-4 sm:px-6 lg:px-8">
               <div className="mx-auto max-w-7xl">
                  <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
                     <div className="space-y-8">
                        <span className="inline-flex rounded-full bg-white/10 px-4 py-2 text-sm font-semibold uppercase tracking-[0.24em] text-emerald-300 shadow-glow">
                           Recyclage intelligent · Économie circulaire
                        </span>
                        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold leading-tight tracking-tight text-white">
                           Ramaden rend le recyclage plus simple, plus rentable
                           et plus responsable.
                        </h1>
                        <p className="max-w-2xl text-lg sm:text-xl text-slate-300/90 leading-8">
                           Une plateforme premium qui connecte entreprises,
                           collectivités et particuliers pour valoriser chaque
                           déchet dans un cycle transparent et hautement
                           optimisé.
                        </p>
                        <div className="flex flex-col sm:flex-row sm:items-center sm:gap-4 gap-4">
                           <Link
                              to="/dechets"
                              className="inline-flex items-center justify-center rounded-full bg-emerald-400 px-8 py-4 text-base font-semibold text-slate-950 shadow-[0_20px_60px_-30px_rgba(16,185,129,0.8)] transition hover:-translate-y-0.5 hover:bg-emerald-300 focus:outline-none">
                              Découvrir les annonces
                           </Link>
                           <Link
                              to="/contact"
                              className="inline-flex items-center justify-center rounded-full border border-slate-700/70 bg-slate-900/70 px-8 py-4 text-base font-semibold text-slate-100 transition hover:border-emerald-300 hover:text-emerald-300">
                              Parler à un expert
                           </Link>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-center">
                           <div className="rounded-[28px] border border-white/10 bg-slate-900/70 px-5 py-6 backdrop-blur-xl shadow-glass transition hover:border-emerald-300/30 hover:shadow-[0_20px_60px_rgba(16,185,129,0.18)]">
                              <p className="text-3xl font-semibold text-white">
                                 15k+
                              </p>
                              <p className="mt-2 text-sm uppercase tracking-[0.22em] text-slate-400">
                                 Utilisateurs actifs
                              </p>
                           </div>
                           <div className="rounded-[28px] border border-white/10 bg-slate-900/70 px-5 py-6 backdrop-blur-xl shadow-glass transition hover:border-cyan-300/30 hover:shadow-[0_20px_60px_rgba(56,189,248,0.18)]">
                              <p className="text-3xl font-semibold text-white">
                                 42t
                              </p>
                              <p className="mt-2 text-sm uppercase tracking-[0.22em] text-slate-400">
                                 Déchets recyclés
                              </p>
                           </div>
                           <div className="rounded-[28px] border border-white/10 bg-slate-900/70 px-5 py-6 backdrop-blur-xl shadow-glass transition hover:border-violet-300/30 hover:shadow-[0_20px_60px_rgba(168,85,247,0.18)]">
                              <p className="text-3xl font-semibold text-white">
                                 320
                              </p>
                              <p className="mt-2 text-sm uppercase tracking-[0.22em] text-slate-400">
                                 Collecteurs actifs
                              </p>
                           </div>
                        </div>
                     </div>

                     <div className="relative isolate overflow-hidden rounded-[40px] border border-white/10 bg-slate-900/80 p-6 shadow-[0_40px_120px_rgba(0,0,0,0.35)] sm:p-8">
                        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(16,185,129,0.22),_transparent_35%)]" />
                        <div className="relative flex h-full flex-col justify-between gap-6">
                           <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6 shadow-inner">
                              <div className="flex items-center justify-between gap-4">
                                 <div>
                                    <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">
                                       Ramaden Premium
                                    </p>
                                    <h2 className="mt-3 text-3xl font-bold text-white">
                                       Récolte d’impact
                                    </h2>
                                 </div>
                                 <div className="rounded-3xl bg-emerald-500/10 px-4 py-3 text-emerald-200">
                                    🌿
                                 </div>
                              </div>
                              <p className="mt-5 text-slate-300 leading-7">
                                 Une expérience visuelle conçue pour les
                                 entreprises exigeantes qui souhaitent
                                 transformer leurs déchets en valeur circulaire.
                              </p>
                           </div>
                           <div className="grid gap-4 sm:grid-cols-2">
                              <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                                 <p className="text-sm uppercase tracking-[0.24em] text-slate-400">
                                    Collecte planifiée
                                 </p>
                                 <p className="mt-4 text-xl font-semibold text-white">
                                    Choisissez un créneau adapté à vos besoins.
                                 </p>
                              </div>
                              <div className="rounded-3xl border border-white/10 bg-white/5 p-5 backdrop-blur-xl">
                                 <p className="text-sm uppercase tracking-[0.24em] text-slate-400">
                                    Traçabilité totale
                                 </p>
                                 <p className="mt-4 text-xl font-semibold text-white">
                                    Suivez chaque étape jusqu’à la valorisation
                                    finale.
                                 </p>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </section>

            {/* Impact Section */}
            <section className="px-4 py-16 sm:px-6 lg:px-8">
               <div className="mx-auto max-w-7xl">
                  <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:items-center">
                     <div className="space-y-6">
                        <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">
                           Impact écologique
                        </p>
                        <h2 className="text-3xl sm:text-4xl font-bold tracking-tight text-white">
                           Des bénéfices tangibles pour l’environnement et votre
                           entreprise
                        </h2>
                        <p className="max-w-xl text-slate-300 leading-8">
                           Ramaden transforme chaque collecte en avantage
                           durable : réduction des déchets, optimisation des
                           coûts et une image responsable pour vos parties
                           prenantes.
                        </p>
                     </div>
                     <div className="grid gap-4 sm:grid-cols-2">
                        <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-7 shadow-glass transition hover:-translate-y-1">
                           <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-300">
                              <FaLeaf className="text-2xl" />
                           </div>
                           <h3 className="mt-5 text-xl font-semibold text-white">
                              Réduction carbone
                           </h3>
                           <p className="mt-3 text-slate-400 leading-7">
                              Chaque déchet redirigé évite des émissions et
                              soutient des cycles de production plus propres.
                           </p>
                        </div>
                        <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-7 shadow-glass transition hover:-translate-y-1">
                           <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-500/10 text-cyan-300">
                              <FaChartLine className="text-2xl" />
                           </div>
                           <h3 className="mt-5 text-xl font-semibold text-white">
                              Performance industrielle
                           </h3>
                           <p className="mt-3 text-slate-400 leading-7">
                              Pilotez vos flux matières avec précision et
                              réduisez les coûts logistiques.
                           </p>
                        </div>
                        <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-7 shadow-glass transition hover:-translate-y-1">
                           <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-500/10 text-blue-300">
                              <FaUsers className="text-2xl" />
                           </div>
                           <h3 className="mt-5 text-xl font-semibold text-white">
                              Satisfaction client
                           </h3>
                           <p className="mt-3 text-slate-400 leading-7">
                              Une expérience fluide pour les particuliers comme
                              pour les grandes structures.
                           </p>
                        </div>
                        <div className="rounded-[32px] border border-white/10 bg-slate-900/70 p-7 shadow-glass transition hover:-translate-y-1">
                           <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-300">
                              <FaShieldAlt className="text-2xl" />
                           </div>
                           <h3 className="mt-5 text-xl font-semibold text-white">
                              Confiance certifiée
                           </h3>
                           <p className="mt-3 text-slate-400 leading-7">
                              Validation sécurisée des annonces et suivi
                              transparent du parcours déchets.
                           </p>
                        </div>
                     </div>
                  </div>
               </div>
            </section>

            {/* Categories Section */}
            <section className="bg-slate-900/90 px-4 py-16 sm:px-6 lg:px-8">
               <div className="mx-auto max-w-7xl">
                  <div className="flex flex-col gap-6 mb-16">
                     <p className="text-xs font-black uppercase tracking-[0.3em] text-emerald-400">
                        Catégories de déchets
                     </p>
                     <h2 className="text-4xl sm:text-5xl font-black text-white leading-tight">
                        Toutes les matières valorisées par notre marketplace
                     </h2>
                     <p className="max-w-3xl text-slate-300 text-lg leading-relaxed font-medium">
                        Découvrez des segments premium conçus pour chaque type
                        de récupération, du plastique industriel aux composants
                        électroniques fragiles.
                     </p>
                  </div>
                  <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                     {categoryCards.map((item) => (
                        <div
                           key={item.title}
                           className={`group rounded-[2.5rem] border border-white/10 bg-slate-950/80 p-8 shadow-2xl transition duration-500 hover:-translate-y-2 hover:border-emerald-400/30 hover:bg-slate-900`}>
                           <div
                              className={`inline-flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br ${item.accent} text-white shadow-lg shadow-slate-950/10 transition group-hover:scale-105`}>
                              {item.icon}
                           </div>
                           <h3 className="mt-8 text-xl font-bold text-white tracking-tight">
                              {item.title}
                           </h3>
                           <p className="mt-4 text-slate-300/80 text-sm leading-relaxed font-medium">
                              Flux premium, prise en charge complète et
                              traçabilité optimale.
                           </p>
                        </div>
                     ))}
                  </div>
               </div>
            </section>

            {/* Process Section */}
            <section className="px-4 py-16 sm:px-6 lg:px-8">
               <div className="mx-auto max-w-7xl">
                  <div className="space-y-6 text-center">
                     <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">
                        Comment ça marche
                     </p>
                     <h2 className="text-3xl sm:text-4xl font-bold text-white">
                        Un parcours fluide pour chaque dépôt et collecte
                     </h2>
                     <p className="mx-auto max-w-2xl text-slate-400 leading-8">
                        Quatre étapes claires et haut de gamme pour faire de vos
                        déchets une ressource circulaire.
                     </p>
                  </div>
                  <div className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
                     {processSteps.map((step, index) => (
                        <div
                           key={step.title}
                           className="group relative overflow-hidden rounded-[32px] border border-white/10 bg-slate-900/80 p-8 text-white shadow-[0_20px_60px_rgba(0,0,0,0.35)] transition hover:-translate-y-1">
                           <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-emerald-500/10 blur-3xl" />
                           <div className="relative z-10">
                              <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-slate-800/90 text-emerald-300 shadow-inner">
                                 {step.icon}
                              </div>
                              <p className="mt-6 text-sm uppercase tracking-[0.24em] text-slate-400">
                                 Étape {index + 1}
                              </p>
                              <h3 className="mt-3 text-xl font-semibold text-white">
                                 {step.title}
                              </h3>
                              <p className="mt-4 text-slate-400 leading-7">
                                 {step.description}
                              </p>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </section>

            {/* Stats Section */}
            <section className="bg-gradient-to-r from-slate-950 via-slate-900 to-emerald-950 px-4 py-16 sm:px-6 lg:px-8">
               <div className="mx-auto max-w-7xl">
                  <div className="grid gap-6 md:grid-cols-4">
                     <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 text-center shadow-glass transition hover:-translate-y-1">
                        <p className="text-5xl font-extrabold text-white">
                           15k+
                        </p>
                        <p className="mt-3 text-sm uppercase tracking-[0.24em] text-slate-400">
                           Utilisateurs
                        </p>
                     </div>
                     <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 text-center shadow-glass transition hover:-translate-y-1">
                        <p className="text-5xl font-extrabold text-white">
                           42t
                        </p>
                        <p className="mt-3 text-sm uppercase tracking-[0.24em] text-slate-400">
                           Déchets recyclés
                        </p>
                     </div>
                     <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 text-center shadow-glass transition hover:-translate-y-1">
                        <p className="text-5xl font-extrabold text-white">
                           320
                        </p>
                        <p className="mt-3 text-sm uppercase tracking-[0.24em] text-slate-400">
                           Collecteurs
                        </p>
                     </div>
                     <div className="rounded-[32px] border border-white/10 bg-white/5 p-8 text-center shadow-glass transition hover:-translate-y-1">
                        <p className="text-5xl font-extrabold text-white">18</p>
                        <p className="mt-3 text-sm uppercase tracking-[0.24em] text-slate-400">
                           Villes couvertes
                        </p>
                     </div>
                  </div>
               </div>
            </section>

            {/* Recent Ads */}
            <section className="px-4 py-16 sm:px-6 lg:px-8">
               <div className="mx-auto max-w-7xl">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                     <div>
                        <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">
                           Marketplace premium
                        </p>
                        <h2 className="mt-3 text-3xl sm:text-4xl font-bold text-white">
                           Annonces récentes sélectionnées
                        </h2>
                     </div>
                     <Link
                        to="/dechets"
                        className="inline-flex items-center justify-center rounded-full border border-emerald-300/20 bg-slate-900/80 px-6 py-3 text-sm font-semibold text-emerald-300 transition hover:border-emerald-300 hover:bg-slate-950">
                        Voir toutes les annonces
                     </Link>
                  </div>
                  {loading ? (
                     <div className="text-center py-20 text-slate-300">
                        Chargement...
                     </div>
                  ) : (
                     <div className="mt-10 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
                        {recentDechets.map((dechet) => (
                           <div
                              key={dechet._id}
                              className="group overflow-hidden rounded-[32px] border border-white/10 bg-slate-950/80 shadow-[0_30px_80px_rgba(0,0,0,0.24)] transition hover:-translate-y-1 hover:shadow-[0_35px_90px_rgba(16,185,129,0.18)]">
                              <div className="relative h-60 overflow-hidden bg-slate-900">
                                 <img
                                    src={
                                       dechet.images?.[0]
                                          ? getImageUrl(dechet.images[0])
                                          : '/placeholder.png'
                                    }
                                    alt="image dechet"
                                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                                 />
                                 <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/90 to-transparent px-5 py-4">
                                    <span className="inline-flex rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-200">
                                       {dechet.categorie}
                                    </span>
                                 </div>
                              </div>
                              <div className="space-y-4 p-4">
                                 <div className="flex items-start justify-between gap-4">
                                    <div>
                                       <h3 className="mt-2 text-2xl font-semibold text-white">
                                          {dechet.poids} kg
                                       </h3>
                                    </div>
                                    <div className="rounded-3xl bg-slate-900/80 px-4 py-3 text-right text-slate-200">
                                       <p className="text-base font-semibold text-white">
                                          {dechet.prixParKilo === 0
                                             ? 'GRATUIT'
                                             : `${dechet.prixParKilo} GNF/kg`}
                                       </p>
                                    </div>
                                 </div>
                                 <div className="flex flex-wrap gap-2 text-sm text-slate-400">
                                    <span className="rounded-full bg-white/5 px-3 py-2">
                                       Adresse : {dechet.adresseCollecte}
                                    </span>
                                    <span className="rounded-full bg-white/5 px-3 py-2">
                                       Ville : {dechet.ville}
                                    </span>
                                    <p className=" px-3 py-2">
                                       Disponibilité : {dechet.disponibilite}
                                    </p>
                                 </div>
                                 <div className="flex justify-between items-center ">
                                    <Link
                                       to={`/dechets/${dechet._id}`}
                                       className="bg-emerald-500 hover:bg-emerald-400 text-white  py-2 rounded-xl text-base font-bold transition-all shadow-lg shadow-emerald-500/20 flex-grow transform hover:-translate-y-1 active:scale-95 text-center">
                                       Voir détails
                                    </Link>
                                 </div>
                               
                              </div>
                           </div>
                        ))}
                     </div>
                  )}
               </div>
            </section>

            {/* Enterprise Section */}
            <section className="bg-slate-900/90 px-4 py-16 sm:px-6 lg:px-8">
               <div className="mx-auto max-w-7xl">
                  <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:items-center">
                     <div className="space-y-6">
                        <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">
                           Solutions entreprises
                        </p>
                        <h2 className="text-3xl sm:text-4xl font-bold text-white">
                           Gestion durable des déchets industriels à l’échelle
                           professionnelle
                        </h2>
                        <p className="max-w-xl text-slate-400 leading-8">
                           Des partenariats robustes, une collecte optimisée et
                           une expertise circulaire pour donner de la valeur à
                           vos flux de déchets les plus complexes.
                        </p>
                        <div className="grid gap-4 sm:grid-cols-2">
                           <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 transition hover:-translate-y-1">
                              <h3 className="text-lg font-semibold text-white">
                                 Partenariat stratégique
                              </h3>
                              <p className="mt-3 text-slate-400 leading-7">
                                 Approche sur mesure pour vos flux matières et
                                 vos rapports RSE.
                              </p>
                           </div>
                           <div className="rounded-[28px] border border-white/10 bg-slate-950/80 p-6 transition hover:-translate-y-1">
                              <h3 className="text-lg font-semibold text-white">
                                 Collecte premium
                              </h3>
                              <p className="mt-3 text-slate-400 leading-7">
                                 Logistique dédiée, planification sécurisée,
                                 réactivité terrain.
                              </p>
                           </div>
                        </div>
                     </div>
                     <div className="rounded-[40px] border border-white/10 bg-gradient-to-br from-emerald-500/10 via-slate-900/80 to-cyan-500/10 p-8 shadow-[0_40px_90px_rgba(16,185,129,0.12)]">
                        <div className="rounded-[32px] border border-white/10 bg-slate-950/90 p-8 shadow-inner">
                           <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">
                              Accompagnement premium
                           </p>
                           <h3 className="mt-4 text-2xl font-bold text-white">
                              Gestion écologique et intelligente de vos déchets
                              industriels
                           </h3>
                           <p className="mt-5 text-slate-400 leading-7">
                              Du tri à la valorisation, nous créons un circuit
                              circulaire sécurisé pour vos activités les plus
                              exigeantes.
                           </p>
                           <div className="mt-8 grid gap-4 sm:grid-cols-2">
                              <div className="rounded-3xl bg-slate-900/80 p-5">
                                 <p className="text-sm uppercase tracking-[0.24em] text-slate-400">
                                    Analyse des flux
                                 </p>
                                 <p className="mt-3 text-white font-semibold">
                                    Audit rapide et recommandations
                                    opérationnelles
                                 </p>
                              </div>
                              <div className="rounded-3xl bg-slate-900/80 p-5">
                                 <p className="text-sm uppercase tracking-[0.24em] text-slate-400">
                                    Suivi dédié
                                 </p>
                                 <p className="mt-3 text-white font-semibold">
                                    Tableaux de bord simplifiés et rapports
                                    transparents
                                 </p>
                              </div>
                           </div>
                        </div>
                     </div>
                  </div>
               </div>
            </section>

            {/* Testimonials Section */}
            <section className="px-4 py-16 sm:px-6 lg:px-8">
               <div className="mx-auto max-w-7xl">
                  <div className="space-y-6 text-center">
                     <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">
                        Témoignages
                     </p>
                     <h2 className="text-3xl sm:text-4xl font-bold text-white">
                        Ce que disent nos partenaires
                     </h2>
                  </div>
                  <div className="mt-10 grid gap-6 md:grid-cols-3">
                     {testimonials.map((item) => (
                        <div
                           key={item.name}
                           className="rounded-[32px] border border-white/10 bg-slate-950/90 p-8 shadow-glass transition hover:-translate-y-1">
                           <div className="flex items-center gap-4">
                              <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-emerald-500/10 text-emerald-300">
                                 {item.name.charAt(0)}
                              </div>
                              <div>
                                 <p className="font-semibold text-white">
                                    {item.name}
                                 </p>
                                 <p className="text-sm text-slate-400">
                                    {item.role}
                                 </p>
                              </div>
                           </div>
                           <div className="mt-6 space-y-2 text-slate-300">
                              <p className="text-2xl">“{item.quote}”</p>
                              <div className="flex items-center gap-1 text-amber-400">
                                 {Array.from({ length: item.rating }).map(
                                    (_, i) => (
                                       <AiFillStar key={i} />
                                    )
                                 )}
                              </div>
                           </div>
                        </div>
                     ))}
                  </div>
               </div>
            </section>

            {/* Final CTA Section */}
            <section className="relative overflow-hidden bg-gradient-to-r from-emerald-500/20 via-slate-900 to-cyan-500/20 px-4 py-20 sm:px-6 lg:px-8">
               <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,_rgba(16,185,129,0.14),_transparent_40%)]" />
               <div className="relative mx-auto max-w-7xl rounded-[40px] border border-white/10 bg-slate-950/95 p-10 shadow-[0_40px_100px_rgba(0,0,0,0.35)] backdrop-blur-xl">
                  <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] lg:items-center">
                     <div className="space-y-6">
                        <p className="text-sm uppercase tracking-[0.28em] text-emerald-300">
                           Prêt à franchir le pas ?
                        </p>
                        <h2 className="text-4xl sm:text-5xl font-bold text-white">
                           Rejoignez la révolution du recyclage intelligent avec
                           Ramaden.
                        </h2>
                        <p className="max-w-2xl text-slate-300 leading-8">
                           Un écosystème international qui valorise les déchets
                           comme des actifs, tout en générant un impact
                           écologique mesurable.
                        </p>
                     </div>
                     <div className="flex items-center justify-start gap-4 sm:justify-end">
                        <Link
                           to="/register"
                           className="inline-flex items-center justify-center rounded-full bg-white px-8 py-4 text-base font-semibold text-slate-950 shadow-[0_20px_60px_rgba(255,255,255,0.18)] transition hover:-translate-y-0.5 hover:bg-slate-100">
                           Commencer maintenant
                        </Link>
                     </div>
                  </div>
               </div>
            </section>
         </main>
      </div>
   );
};

export default HomePage;
