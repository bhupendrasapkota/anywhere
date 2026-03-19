/**
 * Socket.IO Server
 * Real-time communication for notifications and live updates
 */

import { Server } from 'socket.io';
import jwt from 'jsonwebtoken';
import config from '../config/config.js';
import { User } from '../models/index.js';

// Store socket instance globally
let io = null;

// Map of userId to socketId(s) - users can have multiple connections
const userSockets = new Map();

/**
 * Initialize Socket.IO server
 * @param {http.Server} httpServer - HTTP server instance
 * @returns {Server} Socket.IO server instance
 */
export const initializeSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: config.clientUrl || '*',
      methods: ['GET', 'POST'],
      credentials: true
    },
    pingTimeout: 60000,
    pingInterval: 25000
  });

  // Authentication middleware
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token || 
                    socket.handshake.headers?.authorization?.replace('Bearer ', '');

      if (!token) {
        return next(new Error('Authentication required'));
      }

      // Verify JWT
      const decoded = jwt.verify(token, config.jwtSecret);
      
      // Get user
      const user = await User.findById(decoded.userId).select('_id username role');
      if (!user) {
        return next(new Error('User not found'));
      }

      // Attach user to socket
      socket.user = {
        _id: user._id.toString(),
        username: user.username,
        role: user.role
      };

      next();
    } catch (error) {
      if (error.name === 'JsonWebTokenError') {
        return next(new Error('Invalid token'));
      }
      if (error.name === 'TokenExpiredError') {
        return next(new Error('Token expired'));
      }
      return next(new Error('Authentication failed'));
    }
  });

  // Connection handler
  io.on('connection', (socket) => {
    const userId = socket.user._id;
    
    console.log(`[Socket] User connected: ${socket.user.username} (${userId})`);

    // Add socket to user's socket list
    if (!userSockets.has(userId)) {
      userSockets.set(userId, new Set());
    }
    userSockets.get(userId).add(socket.id);

    // Join user's personal room
    socket.join(`user:${userId}`);

    // Handle joining event rooms
    socket.on('join:event', (eventId) => {
      if (eventId && typeof eventId === 'string') {
        socket.join(`event:${eventId}`);
        console.log(`[Socket] ${socket.user.username} joined event:${eventId}`);
      }
    });

    // Handle leaving event rooms
    socket.on('leave:event', (eventId) => {
      if (eventId && typeof eventId === 'string') {
        socket.leave(`event:${eventId}`);
        console.log(`[Socket] ${socket.user.username} left event:${eventId}`);
      }
    });

    // Handle joining chat rooms
    socket.on('join:chat', (chatId) => {
      if (chatId && typeof chatId === 'string') {
        socket.join(`chat:${chatId}`);
        console.log(`[Socket] ${socket.user.username} joined chat:${chatId}`);
      }
    });

    // Handle leaving chat rooms
    socket.on('leave:chat', (chatId) => {
      if (chatId && typeof chatId === 'string') {
        socket.leave(`chat:${chatId}`);
        console.log(`[Socket] ${socket.user.username} left chat:${chatId}`);
      }
    });

    // Handle location updates (for nearby posts)
    socket.on('location:update', (location) => {
      if (location?.latitude && location?.longitude) {
        socket.location = location;
        // Could emit to nearby users here
      }
    });

    // Handle typing indicators for chat
    socket.on('typing:start', (chatId) => {
      socket.to(`chat:${chatId}`).emit('user:typing', {
        userId,
        username: socket.user.username,
        chatId
      });
    });

    socket.on('typing:stop', (chatId) => {
      socket.to(`chat:${chatId}`).emit('user:stopped_typing', {
        userId,
        chatId
      });
    });

    // Handle disconnect
    socket.on('disconnect', (reason) => {
      console.log(`[Socket] User disconnected: ${socket.user.username} (${reason})`);
      
      // Remove socket from user's socket list
      const sockets = userSockets.get(userId);
      if (sockets) {
        sockets.delete(socket.id);
        if (sockets.size === 0) {
          userSockets.delete(userId);
        }
      }
    });

    // Handle errors
    socket.on('error', (error) => {
      console.error(`[Socket] Error for ${socket.user.username}:`, error.message);
    });
  });

  console.log('[Socket] Socket.IO server initialized');
  return io;
};

/**
 * Get Socket.IO instance
 * @returns {Server|null}
 */
export const getIO = () => io;

/**
 * Emit event to a specific user
 * @param {string} userId - User ID to emit to
 * @param {string} event - Event name
 * @param {any} data - Event data
 * @returns {boolean} - Whether user is online
 */
export const emitToUser = (userId, event, data) => {
  if (!io) {
    console.warn('[Socket] Socket.IO not initialized');
    return false;
  }

  const userIdStr = userId.toString();
  const isOnline = userSockets.has(userIdStr);
  
  io.to(`user:${userIdStr}`).emit(event, data);
  
  return isOnline;
};

/**
 * Emit event to an event room
 * @param {string} eventId - Event ID
 * @param {string} event - Event name
 * @param {any} data - Event data
 */
export const emitToEvent = (eventId, event, data) => {
  if (!io) {
    console.warn('[Socket] Socket.IO not initialized');
    return;
  }

  io.to(`event:${eventId.toString()}`).emit(event, data);
};

/**
 * Emit event to a chat room
 * @param {string} chatId - Chat ID
 * @param {string} event - Event name
 * @param {any} data - Event data
 */
export const emitToChat = (chatId, event, data) => {
  if (!io) {
    console.warn('[Socket] Socket.IO not initialized');
    return;
  }

  io.to(`chat:${chatId.toString()}`).emit(event, data);
};

/**
 * Broadcast to all connected users
 * @param {string} event - Event name
 * @param {any} data - Event data
 */
export const broadcast = (event, data) => {
  if (!io) {
    console.warn('[Socket] Socket.IO not initialized');
    return;
  }

  io.emit(event, data);
};

/**
 * Check if user is online
 * @param {string} userId - User ID
 * @returns {boolean}
 */
export const isUserOnline = (userId) => {
  return userSockets.has(userId.toString());
};

/**
 * Get online users count
 * @returns {number}
 */
export const getOnlineUsersCount = () => {
  return userSockets.size;
};

/**
 * Get all online user IDs
 * @returns {string[]}
 */
export const getOnlineUserIds = () => {
  return Array.from(userSockets.keys());
};

export default {
  initializeSocket,
  getIO,
  emitToUser,
  emitToEvent,
  emitToChat,
  broadcast,
  isUserOnline,
  getOnlineUsersCount,
  getOnlineUserIds
};
