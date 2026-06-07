import React, {
   createContext,
   useContext,
   useEffect,
   useState,
   useCallback,
} from 'react';
import io from 'socket.io-client';
import { useAuth } from '../hooks/useAuth';

const SocketContext = createContext();

export const useSocket = () => {
   return useContext(SocketContext);
};

export const SocketProvider = ({ children }) => {
   const [socket, setSocket] = useState(null);
   const [notifications, setNotifications] = useState([]);
   const { user } = useAuth();

   const addNotification = useCallback((notification) => {
      setNotifications((prev) => [...prev, notification]);
   }, []);

   useEffect(() => {
      if (user) {
         const socketUrl =
            import.meta.env.VITE_SOCKET_SERVER_URL ||
            (import.meta.env.VITE_API_BASE_URL
               ? import.meta.env.VITE_API_BASE_URL.replace('/api', '')
               : 'http://localhost:3000');
         const newSocket = io(socketUrl);
         setSocket(newSocket);

         const userId = user.id || user.userId || user._id;

         const joinUserRoom = () => {
            if (userId) {
               newSocket.emit('joindreRoom', userId);
            }
         };

         newSocket.on('connect', () => {
            joinUserRoom();
         });

         newSocket.on('reconnect', () => {
            joinUserRoom();
         });

         newSocket.on('nouveauMessage', (message) => {
            addNotification(message);
         });

         newSocket.on('connect_error', (error) => {
            console.error('Socket connection error:', error);
         });

         return () => {
            newSocket.off('connect');
            newSocket.off('reconnect');
            newSocket.off('nouveauMessage');
            newSocket.off('connect_error');
            newSocket.close();
         };
      } else {
         if (socket) {
            socket.close();
            setSocket(null);
         }
      }
   }, [user, addNotification]);

   const value = {
      socket,
      notifications,
      addNotification,
      setNotifications,
   };

   return (
      <SocketContext.Provider value={value}>{children}</SocketContext.Provider>
   );
};
