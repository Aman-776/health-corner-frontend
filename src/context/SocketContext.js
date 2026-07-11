import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import { BASE_URL } from '../services/api';
import { useAuth } from './AuthContext';

const SocketContext = createContext();

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const socketRef = useRef(null);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [unreadMessages, setUnreadMessages] = useState(0);
  const [lastNotification, setLastNotification] = useState(null);
  const [lastConversationUpdate, setLastConversationUpdate] = useState(null);

  useEffect(() => {
    if (!user?._id) {
      // Cleanup on logout
      if (socketRef.current) {
        socketRef.current.disconnect();
        socketRef.current = null;
      }
      setUnreadNotifications(0);
      setUnreadMessages(0);
      return;
    }

    // Connect socket
    socketRef.current = io(BASE_URL, {
      transports: ['websocket'],
      reconnection: true,
      reconnectionAttempts: 10,
      reconnectionDelay: 2000,
    });

    const socket = socketRef.current;

    socket.on('connect', () => {
      console.log('Socket connected, joining user room:', user._id);
      socket.emit('user_online', user._id);
    });

    // Real-time notification count
    socket.on('notification_count', (data) => {
      setUnreadNotifications(data.count);
    });

    // Real-time new notification
    socket.on('new_notification', (notification) => {
      setLastNotification(notification);
      setUnreadNotifications(prev => prev + 1);
    });

    // Real-time unread messages count
    socket.on('unread_messages_count', (data) => {
      setUnreadMessages(data.count);
    });

    // Real-time conversation update (new message in a conversation)
    socket.on('conversation_updated', (data) => {
      setLastConversationUpdate(data);
    });

    socket.on('disconnect', () => {
      console.log('Socket disconnected');
    });

    return () => {
      socket.disconnect();
      socketRef.current = null;
    };
  }, [user?._id]);

  // Fetch initial unread counts on mount
  useEffect(() => {
    if (!user?._id) return;

    const fetchCounts = async () => {
      try {
        const API = require('../services/api').default;
        const [notifRes, _] = await Promise.all([
          API.get('/notifications/unread-count'),
          // Messages count comes from socket user_online event
        ]);
        setUnreadNotifications(notifRes.data.count || 0);
      } catch (err) {
        console.log('Failed to fetch initial counts:', err.message);
      }
    };

    fetchCounts();
  }, [user?._id]);

  const markNotificationsRead = () => {
    setUnreadNotifications(0);
  };

  const markConversationRead = (conversationId) => {
    if (socketRef.current && user?._id) {
      socketRef.current.emit('mark_conversation_read', {
        conversationId,
        userId: user._id,
      });
    }
  };

  const getSocket = () => socketRef.current;

  return (
    <SocketContext.Provider
      value={{
        socket: socketRef.current,
        getSocket,
        unreadNotifications,
        unreadMessages,
        lastNotification,
        lastConversationUpdate,
        markNotificationsRead,
        markConversationRead,
      }}
    >
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
