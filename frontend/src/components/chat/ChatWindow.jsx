import React, { useState, useEffect, useRef } from 'react';
import { useSocket } from '../../context/SocketContext';
import { useAuth } from '../../hooks/useAuth';
import api from '../../utils/api';

// Helper to generate a temporary client-side ID
let tempIdCounter = 0;
const generateTempId = () => `temp-${Date.now()}-${tempIdCounter++}`;

const ChatWindow = ({
   dechetId,
   sellerName,
   otherUserId,
   initialMessages = [],
   dechetTitle,
}) => {
   const { socket, setNotifications } = useSocket();
   const { user } = useAuth();
   const [messages, setMessages] = useState(initialMessages);
   const [newMessage, setNewMessage] = useState('');
   const [isLoading, setIsLoading] = useState(true);
   const [fetchError, setFetchError] = useState(null);
   const messagesEndRef = useRef(null);

   const currentUserId = user?.id || user?.userId || user?._id;

   useEffect(() => {
      // Fetch message history when the component mounts
      const fetchMessages = async () => {
         if (!currentUserId || !otherUserId || !dechetId) {
            setIsLoading(false);
            return;
         }
         try {
            setIsLoading(true);
            setFetchError(null);
            const response = await api.get(
               `/messages/conversation/${otherUserId}/${dechetId}`
            );
            // Vérification que messages est bien un tableau
            setMessages(
               Array.isArray(response.data.messages)
                  ? response.data.messages
                  : []
            );
         } catch (error) {
            console.error('Error fetching messages:', error);
            setFetchError(
               'Impossible de charger les messages. Veuillez réessayer.'
            );
         } finally {
            setIsLoading(false);
         }
      };
      fetchMessages();
   }, [dechetId, currentUserId, otherUserId]);

   useEffect(() => {
      // Listen for new messages from the socket
      if (socket) {
         const handleNewMessage = (message) => {
            const msgPieceId = message.piece?._id || message.piece;
            const msgExpId = message.expediteur?._id || message.expediteur;
            const msgDestId = message.destinataire?._id || message.destinataire;
            const myId = user?.id || user?.userId || user?._id;

            // Only add message if it belongs to the current chat (piece/dechet ID and participants)
            const isForThisChat =
               String(msgPieceId) === String(dechetId) &&
               ((msgExpId === myId && msgDestId === otherUserId) ||
                  (msgExpId === otherUserId && msgDestId === myId));

            if (isForThisChat) {
               setMessages((prevMessages) => {
                  // Réconciliation robuste pour éviter les doublons
                  const isDuplicate = prevMessages.some(
                     (msg) =>
                        (message._id && msg._id === message._id) ||
                        (message.tempId && msg.tempId === message.tempId) ||
                        msg._id === message.tempId
                  );

                  if (isDuplicate) {
                     const existingMessageIndex = prevMessages.findIndex(
                        (msg) =>
                           (message.tempId && msg.tempId === message.tempId) ||
                           msg._id === message._id
                     );
                     // Update the existing optimistic message with server data
                     const updatedMessages = [...prevMessages];
                     updatedMessages[existingMessageIndex] = {
                        ...message,
                        status: 'sent',
                     };
                     return updatedMessages;
                  } else {
                     // It's a new message (from other user or a message sent from another device of current user)
                     return [...prevMessages, { ...message, status: 'sent' }];
                  }
               });
            } else {
               // Notification si le message est pour moi mais pas dans cette fenêtre
               if (msgDestId === myId) {
                  setNotifications((prev) => [...prev, message]);
               }
            }
         };
         socket.on('nouveauMessage', handleNewMessage);

         return () => {
            socket.off('nouveauMessage', handleNewMessage);
         };
      }
   }, [socket, dechetId, currentUserId, otherUserId, setNotifications, user]);

   useEffect(() => {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
   }, [messages]);

   const handleSendMessage = async (e) => {
      e.preventDefault();
      const trimmedMessage = newMessage.trim();
      if (
         !trimmedMessage ||
         !socket ||
         !currentUserId ||
         !otherUserId ||
         !dechetId
      )
         return;

      const tempId = generateTempId();
      const optimisticMessage = {
         _id: tempId, // Use tempId for optimistic update
         tempId: tempId,
         piece: dechetId,
         message: trimmedMessage,
         destinataire: { _id: otherUserId }, // Populate for display
         expediteur: {
            _id: currentUserId,
            nom: user?.nom,
            profileImage: user?.profileImage,
         }, // Populate for display
         createdAt: new Date().toISOString(),
         status: 'pending', // Add a status for optimistic messages
      };

      // Optimistically add the message to the UI
      setMessages((prevMessages) => [...prevMessages, optimisticMessage]);
      setNewMessage(''); // Clear input immediately

      try {
         // Send message via HTTP for persistence
         // The backend will save it and then emit via socket.io, which will confirm this message
         await api.post('/messages', {
            pieceId: dechetId,
            message: trimmedMessage,
            destinataire: otherUserId,
            tempId,
         });
      } catch (error) {
         console.error('Error sending message:', error);
         // On error, update the status of the optimistic message to 'failed'
         setMessages((prevMessages) =>
            prevMessages.map((msg) =>
               msg.tempId === tempId ? { ...msg, status: 'failed' } : msg
            )
         );
         // Optionally, keep the message in the input field for retry
         // setNewMessage(trimmedMessage);
      }
   };

   return (
      <div className="flex flex-col h-[500px] bg-slate-900 rounded-2xl p-4">
         <h3 className="text-lg font-bold mb-4 text-slate-100 border-b border-slate-800 pb-3">
            Chat à propos de{' '}
            <a
               href={`/dechets/${dechetId}`}
               className="text-emerald-400 hover:text-emerald-300 transition-colors">
               {dechetTitle}
            </a>{' '}
            <span className="text-slate-500 font-normal">avec</span>{' '}
            {sellerName}
         </h3>
         <div className="flex-1 overflow-y-auto mb-4 p-2 rounded-xl bg-slate-950/50 border border-slate-800/50">
            {isLoading ? (
               <p className="text-slate-500 text-center py-10">
                  Chargement des messages...
               </p>
            ) : fetchError ? (
               <p className="text-red-400 text-center py-10">{fetchError}</p>
            ) : messages.length === 0 ? (
               <p className="text-slate-500 text-center py-10 italic">
                  Commencez la conversation...
               </p>
            ) : (
               messages.map((msg) => {
                  const isMe =
                     (msg.expediteur?._id || msg.expediteur) === currentUserId;
                  return (
                     <div
                        key={msg._id || msg.tempId}
                        className={`flex mb-3 ${isMe ? 'justify-end' : 'justify-start'}`}>
                        <div
                           className={`relative max-w-[70%] px-4 py-2 rounded-xl shadow-md text-sm
                                                ${
                                                   isMe
                                                      ? 'bg-gradient-to-br from-emerald-500 to-emerald-600 text-white rounded-br-none'
                                                      : 'bg-slate-800 text-slate-100 rounded-bl-none'
                                                }
                                                ${msg.status === 'failed' ? 'bg-red-500 text-white' : ''}
                                                animate-fade-in`}>
                           <p className="text-sm leading-relaxed">
                              {msg.message}
                           </p>
                           <span className="text-xs opacity-80 mt-1 block text-right">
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
                                 <span className="ml-1 text-emerald-200/50">
                                    {' '}
                                    (Envoi...)
                                 </span>
                              )}
                              {msg.status === 'failed' && (
                                 <span className="ml-1 text-red-300">
                                    {' '}
                                    (Échec)
                                 </span>
                              )}
                           </span>
                        </div>
                     </div>
                  );
               })
            )}
            <div ref={messagesEndRef} />
         </div>
         <form
            onSubmit={handleSendMessage}
            className="p-4 bg-slate-900/50 border-t border-slate-800 flex gap-2">
            <input
               type="text"
               value={newMessage}
               onChange={(e) => setNewMessage(e.target.value)}
               placeholder="Écrivez un message..."
               className="flex-grow border border-slate-700 rounded-xl p-2.5 px-4 bg-slate-950 text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all"
               disabled={isLoading}
            />
            <button
               type="submit"
               className="bg-emerald-500 text-slate-950 font-black uppercase text-[10px] tracking-tighter rounded-xl px-5 hover:bg-emerald-400 transition-all shadow-lg shadow-emerald-500/20"
               disabled={isLoading || !newMessage.trim()}>
               Envoyer
            </button>
         </form>
      </div>
   );
};

export default ChatWindow;
