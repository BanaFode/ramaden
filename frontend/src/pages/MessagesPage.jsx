import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { useSocket } from '@/context/SocketContext';
import {
   getConversations,
   getConversationMessages,
   sendMessage,
   getImageUrl,
} from '@/utils/api';

// Helper to generate a temporary client-side ID
let tempIdCounter = 0;
const generateTempId = () => `temp-${Date.now()}-${tempIdCounter++}`;

const MessagesPage = () => {
   const [conversations, setConversations] = useState([]);
   const [selectedConversation, setSelectedConversation] = useState(null);
   const [messages, setMessages] = useState([]);
   const [loadingConversations, setLoadingConversations] = useState(true);
   const [loadingMessages, setLoadingMessages] = useState(false);
   const [newMessage, setNewMessage] = useState('');
   const { user } = useAuth();
   const { socket, setNotifications } = useSocket();
   const { pieceId, otherUserId } = useParams();
   const messagesEndRef = useRef(null);

   const myId = user?.id || user?.userId || user?._id;

   const getConversationId = (pieceId, userA, userB) => {
      const [firstId, secondId] = [String(userA), String(userB)].sort();
      return `${String(pieceId)}_${firstId}_${secondId}`;
   };

   const formatPieceLabel = (piece) => {
      if (!piece) return 'Produit inconnu';
      const category = piece.categorie
         ? piece.categorie.charAt(0).toUpperCase() + piece.categorie.slice(1)
         : '';
      const type = piece.typeRecyclage || '';
      return [category, type].filter(Boolean).join(' · ') || 'Produit inconnu';
   };

   const handleConversationClick = useCallback(
      async (conversation) => {
         if (
            selectedConversation?.conversationId === conversation.conversationId
         )
            return;

         setSelectedConversation(conversation);
         setMessages([]);
         setLoadingMessages(true);
         try {
            const fetchedMessagesResponse = await getConversationMessages(
               conversation.otherUser._id,
               conversation.piece._id
            );
            setMessages(fetchedMessagesResponse.messages);
         } catch (error) {
            console.error('Error fetching messages:', error);
         } finally {
            setLoadingMessages(false);
         }
      },
      [selectedConversation?.conversationId]
   );

   const scrollToBottom = () => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
   };

   useEffect(() => {
      scrollToBottom();
   }, [messages]);

   useEffect(() => {
      // Masquer le footer global pour cette page spécifique afin d'avoir un affichage plein écran
      const footer = document.querySelector('footer');
      if (footer) {
         footer.style.display = 'none';
      }
      return () => {
         // Réafficher le footer quand on quitte la messagerie
         if (footer) {
            footer.style.display = '';
         }
      };
   }, []);

   const fetchConversations = useCallback(async () => {
      try {
         setLoadingConversations(true);
         const convs = await getConversations();
         setConversations(convs);
         return convs;
      } catch (error) {
         console.error('Error fetching conversations:', error);
      } finally {
         setLoadingConversations(false);
      }
   }, []); // Plus de dépendances lourdes ici

   // Effet séparé pour la sélection initiale via URL
   useEffect(() => {
      if (user && pieceId && otherUserId) {
         fetchConversations().then((convs) => {
            const conversation = convs?.find(
               (c) =>
                  (c.piece?._id || c.piece) === pieceId &&
                  (c.otherUser?._id || c.otherUser) === otherUserId
            );
            if (conversation) handleConversationClick(conversation);
         });
      }
   }, [
      user,
      pieceId,
      otherUserId,
      fetchConversations,
      handleConversationClick,
   ]);

   useEffect(() => {
      if (user) {
         fetchConversations();
      }
   }, [user, fetchConversations]);

   // Use a ref to access the current selectedConversation inside the socket listener
   // without re-attaching the listener every time the selection changes.
   const selectedConversationRef = useRef(selectedConversation);
   useEffect(() => {
      selectedConversationRef.current = selectedConversation;
   }, [selectedConversation]);

   useEffect(() => {
      if (!socket || !user) return;

      const handleNewMessage = (message) => {
         const msgPieceId = message.piece?._id || message.piece;
         const msgExpId = message.expediteur?._id || message.expediteur;
         const msgDestId = message.destinataire?._id || message.destinataire;
         const msgConversationId = getConversationId(
            msgPieceId,
            msgExpId,
            msgDestId
         );

         const otherUser =
            msgExpId === myId
               ? {
                    _id: msgDestId,
                    nom: message.destinataire?.nom,
                    profileImage: message.destinataire?.profileImage,
                 }
               : {
                    _id: msgExpId,
                    nom: message.expediteur?.nom,
                    profileImage: message.expediteur?.profileImage,
                 };

         // 1. Update the conversation list
         setConversations((prevConvs) => {
            const convIndex = prevConvs.findIndex(
               (c) => c.conversationId === msgConversationId
            );

            if (convIndex !== -1) {
               // Move conversation to top and update last message
               const updatedConv = {
                  ...prevConvs[convIndex],
                  lastMessage: message,
               };
               const newConvs = [
                  updatedConv,
                  ...prevConvs.slice(0, convIndex),
                  ...prevConvs.slice(convIndex + 1),
               ];
               return newConvs;
            } else {
               return [
                  {
                     otherUser,
                     piece: message.piece,
                     lastMessage: message,
                     conversationId: msgConversationId,
                  },
                  ...prevConvs,
               ];
            }
         });

         // 2. If the conversation is selected, reconcile or add the message
         const selected = selectedConversationRef.current;
         const selectedOtherUserId =
            selected?.otherUser?._id || selected?.otherUser;
         const selectedPieceId = selected?.piece?._id || selected?.piece;

         const shouldAppend =
            selected &&
            selectedPieceId === msgPieceId &&
            ((msgExpId === myId && msgDestId === selectedOtherUserId) ||
               (msgExpId === selectedOtherUserId && msgDestId === myId));

         if (shouldAppend) {
            setMessages((prevMessages) => {
               const isDuplicate = prevMessages.some(
                  (msg) =>
                     (message._id && msg._id === message._id) ||
                     (message.tempId && msg.tempId === message.tempId)
               );

               if (isDuplicate) {
                  const existingMessageIndex = prevMessages.findIndex(
                     (msg) =>
                        (message.tempId && msg.tempId === message.tempId) ||
                        msg._id === message._id
                  );
                  const updatedMessages = [...prevMessages];
                  updatedMessages[existingMessageIndex] = {
                     ...message,
                     status: 'sent',
                  };
                  return updatedMessages;
               } else {
                  return [...prevMessages, { ...message, status: 'sent' }];
               }
            });
         } else {
            // Si le message n'est pas pour la conversation active mais est pour moi
            if (msgDestId === myId) {
               setNotifications((prev) => [...prev, message]);
            }
         }
      };

      socket.on('nouveauMessage', handleNewMessage);

      return () => {
         socket.off('nouveauMessage', handleNewMessage);
      };
   }, [socket, user, myId, setNotifications]); // On ne dépend plus de fetchConversations

   const handleSendMessage = async (e) => {
      e.preventDefault();
      if (!newMessage.trim() || !selectedConversation) return;
      if (!myId) return;

      const tempId = generateTempId(); // Generate tempId for optimistic update
      const optimisticMessage = {
         _id: tempId,
         tempId: tempId,
         piece: selectedConversation.piece._id,
         message: newMessage.trim(),
         expediteur: {
            _id: myId,
            nom: user.nom,
            profileImage: user.profileImage,
         },
         destinataire: { _id: selectedConversation.otherUser._id },
         createdAt: new Date().toISOString(),
         status: 'pending',
      };

      setMessages((prevMessages) => [...prevMessages, optimisticMessage]);
      setNewMessage('');

      try {
         await sendMessage({
            pieceId: selectedConversation.piece._id,
            message: optimisticMessage.message,
            destinataire: selectedConversation.otherUser._id,
            tempId: tempId, // Pass tempId to backend
         });
         // The socket event from the server will confirm this message and update its status
      } catch (error) {
         console.error('Error sending message:', error);
         setMessages((prevMessages) =>
            prevMessages.map((msg) =>
               msg.tempId === tempId ? { ...msg, status: 'failed' } : msg
            )
         );
      }
   };

   const [showConversations, setShowConversations] = useState(true); // State to manage visibility on small screens

   useEffect(() => {
      if (selectedConversation) {
         // On small screens, hide conversations list when a chat is selected
         if (window.innerWidth < 768) {
            // Tailwind's md breakpoint is 768px
            setShowConversations(false);
         }
      } else {
         setShowConversations(true);
      }
   }, [selectedConversation]);

   const handleBackToConversations = () => {
      setSelectedConversation(null);
      setShowConversations(true);
   };

   return (
      <div className="flex h-[calc(100vh-64px)] bg-slate-950">
         {' '}
         {/* Adjusted height for header, added light background */}
         {/* Conversations List */}
         <div
            className={`w-full md:w-80 lg:w-96 border-r border-slate-800 bg-slate-900/30 backdrop-blur-xl flex flex-col ${!showConversations ? 'hidden md:flex' : ''}`}>
            <div className="p-5 border-b border-slate-800/50 flex items-center justify-between">
               <h2 className="text-xl font-black text-white tracking-tight uppercase">
                  Conversations
               </h2>
            </div>
            <div className="overflow-y-auto flex-grow px-2 py-4 space-y-2">
               {loadingConversations ? (
                  <p className="text-center text-slate-500 text-sm p-4">
                     Chargement...
                  </p>
               ) : conversations.length === 0 ? (
                  <p className="text-center text-slate-600 text-sm p-4 italic">
                     Aucune conversation.
                  </p>
               ) : (
                  conversations.map((conv) => (
                     <div
                        key={conv.conversationId}
                        onClick={() => handleConversationClick(conv)}
                        className={`group flex items-center p-4 rounded-2xl cursor-pointer transition-all duration-300
                                      ${
                                         selectedConversation?.conversationId ===
                                         conv.conversationId
                                            ? 'bg-emerald-500/10 ring-1 ring-emerald-500/30'
                                            : 'hover:bg-slate-800/50'
                                      }`}>
                        {conv.otherUser.profileImage ? (
                           <img
                              src={getImageUrl(conv.otherUser.profileImage)}
                              alt={conv.otherUser.nom}
                              className="w-12 h-12 rounded-full mr-3 object-cover"
                           />
                        ) : (
                           <div
                              className={`w-12 h-12 rounded-full mr-3 flex items-center justify-center text-lg font-bold border transition-colors
                              ${selectedConversation?.conversationId === conv.conversationId ? 'bg-emerald-500 text-slate-950 border-emerald-400' : 'bg-slate-800 text-emerald-500 border-emerald-500/20'}`}>
                              {conv.otherUser.nom.charAt(0)}
                           </div>
                        )}
                        <div className="flex-grow">
                           <div className="flex justify-between items-center">
                              <div
                                 className={`font-bold transition-colors ${selectedConversation?.conversationId === conv.conversationId ? 'text-emerald-400' : 'text-slate-200'}`}>
                                 {conv.otherUser.nom}
                              </div>
                              {conv.lastMessage &&
                                 conv.lastMessage.createdAt && (
                                    <span className="text-[10px] uppercase font-bold text-slate-600">
                                       {new Intl.DateTimeFormat('fr-FR', {
                                          hour: 'numeric',
                                          minute: 'numeric',
                                       }).format(
                                          new Date(conv.lastMessage.createdAt)
                                       )}
                                    </span>
                                 )}
                           </div>
                           <div className="text-[11px] text-slate-400 mt-1 truncate">
                              {formatPieceLabel(conv.piece)}
                           </div>
                           {conv.lastMessage && (
                              <div className="text-xs text-slate-500 truncate mt-0.5">
                                 {conv.lastMessage.message}
                              </div>
                           )}
                        </div>
                     </div>
                  ))
               )}
            </div>
         </div>
         {/* Chat Window */}
         <div
            className={`flex-grow flex flex-col bg-slate-950 ${showConversations ? 'hidden md:flex' : ''}`}>
            {selectedConversation ? (
               <>
                  <div className="p-4 border-b border-slate-800/50 bg-slate-900/40 backdrop-blur-md flex items-center sticky top-0 z-10">
                     <button
                        onClick={handleBackToConversations}
                        className="md:hidden mr-4 text-slate-400 hover:text-emerald-400 transition-colors">
                        <svg
                           xmlns="http://www.w3.org/2000/svg"
                           className="h-6 w-6"
                           fill="none"
                           viewBox="0 0 24 24"
                           stroke="currentColor">
                           <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={2}
                              d="M10 19l-7-7m0 0l7-7m-7 7h18"
                           />
                        </svg>
                     </button>
                     {selectedConversation.otherUser.profileImage ? (
                        <img
                           src={getImageUrl(
                              selectedConversation.otherUser.profileImage
                           )}
                           alt={selectedConversation.otherUser.nom}
                           className="w-10 h-10 rounded-full mr-3 object-cover"
                        />
                     ) : (
                        <div className="w-10 h-10 rounded-full mr-3 bg-slate-800 flex items-center justify-center text-emerald-400 font-bold border border-emerald-500/20">
                           {selectedConversation.otherUser.nom.charAt(0)}
                        </div>
                     )}
                     <div>
                        <h2 className="text-base font-black text-white leading-tight">
                           {selectedConversation.otherUser.nom}
                        </h2>
                        <p className="text-sm text-slate-400">
                           <a
                              href={`/dechets/${selectedConversation.piece._id}`}
                              className="text-emerald-400 hover:text-emerald-300 hover:underline">
                              {formatPieceLabel(selectedConversation.piece)}
                           </a>
                        </p>
                     </div>
                  </div>
                  <div className="flex-grow overflow-y-auto p-6 space-y-6 bg-[radial-gradient(circle_at_top_right,_rgba(16,185,129,0.03),_transparent_40%)]">
                     {' '}
                     {/* Chat background */}
                     {loadingMessages ? (
                        <p className="text-center text-slate-600 text-sm py-10">
                           Chargement des messages...
                        </p>
                     ) : messages.length === 0 ? (
                        <div className="flex items-center justify-center h-full text-slate-600 italic text-sm">
                           Commencez la conversation...
                        </div>
                     ) : (
                        messages.map((msg) => (
                           <div
                              key={msg._id || msg.tempId}
                              className={`flex animate-fade-in ${(msg.expediteur?._id || msg.expediteur) === myId ? 'justify-end' : 'justify-start'}`}>
                              <div
                                 className={`relative max-w-[85%] md:max-w-[70%] px-4 py-3 rounded-2xl shadow-xl text-sm
                                                ${(msg.expediteur?._id || msg.expediteur) === myId ? 'bg-emerald-600 text-white rounded-tr-none shadow-emerald-900/20' : 'bg-slate-800 text-slate-100 rounded-tl-none border border-slate-700/50'}
                                                ${msg.status === 'failed' ? 'bg-red-500 text-white' : ''}`}>
                                 <p className="text-sm leading-relaxed whitespace-pre-wrap">
                                    {msg.message}
                                 </p>
                                 <span
                                    className={`text-[9px] uppercase font-bold mt-2 block text-right ${(msg.expediteur?._id || msg.expediteur) === myId ? 'text-emerald-200' : 'text-slate-500'}`}>
                                    {msg.createdAt
                                       ? new Intl.DateTimeFormat('fr-FR', {
                                            day: 'numeric',
                                            month: 'short',
                                            year: 'numeric',
                                            hour: 'numeric',
                                            minute: 'numeric',
                                         }).format(new Date(msg.createdAt))
                                       : ''}
                                    {msg.status === 'pending' && (
                                       <span className="ml-1 text-yellow-200">
                                          {' '}
                                          (Envoi...)
                                       </span>
                                    )}
                                    {msg.status === 'failed' && (
                                       <span className="ml-1 text-red-700">
                                          {' '}
                                          (Échec)
                                       </span>
                                    )}
                                 </span>
                              </div>
                           </div>
                        ))
                     )}
                     <div ref={messagesEndRef} />
                  </div>
                  <form
                     onSubmit={handleSendMessage}
                     className="p-4 bg-slate-900/50 border-t border-slate-800 flex items-center gap-3">
                     <input
                        type="text"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        className="flex-grow border border-slate-700 rounded-2xl p-3 px-5 bg-slate-950 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/50 focus:border-emerald-500 transition-all"
                        placeholder="Écrivez un message..."
                        disabled={loadingMessages}
                     />
                     <button
                        type="submit"
                        className="bg-emerald-500 text-slate-950 font-black uppercase text-xs tracking-widest rounded-2xl px-8 py-3.5 hover:bg-emerald-400 transition-all flex items-center justify-center shadow-lg shadow-emerald-500/20 disabled:opacity-50"
                        disabled={loadingMessages || !newMessage.trim()}>
                        Envoyer
                     </button>
                  </form>
               </>
            ) : (
               <div className="flex flex-col items-center justify-center h-full text-slate-500 space-y-4">
                  <div className="p-6 rounded-full bg-slate-800/50 shadow-[0_0_20px_rgba(34,211,238,0.1)]">
                     <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-12 w-12 text-cyan-400/50"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor">
                        <path
                           strokeLinecap="round"
                           strokeLinejoin="round"
                           strokeWidth={1.5}
                           d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                        />
                     </svg>
                  </div>
                  <p className="text-slate-400 font-medium">
                     Sélectionnez une conversation pour commencer à discuter.
                  </p>
               </div>
            )}
         </div>
      </div>
   );
};

export default MessagesPage;
