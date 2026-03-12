import { io, Socket } from 'socket.io-client';
import { useChatStore } from '../stores/chat';
import type { Message } from '../stores/chat';

// Singleton Pattern:
// La conexión a Socket.io vive en un servicio puro en TypeScript 
// obediciendo al principio de responsabilidad única.
class SocketService {
  private socket: Socket | null = null;
  private readonly URL = 'http://localhost:3001';

  public connect() {
    if (this.socket) return; // Singletón: evita reconexiones si ya existe

    this.socket = io(this.URL, {
      reconnection: true,             // Reconexión automática
      reconnectionAttempts: Infinity,
      reconnectionDelay: 1000,
    });

    const store = useChatStore(); // Obtenemos la instancia de Pinia

    this.socket.on('connect', () => {
      console.log('Vue: Conectado al servidor WebSocket');
      store.setConnectionStatus(true);
    });

    this.socket.on('disconnect', () => {
      console.log('Vue: Desconectado del servidor WebSocket');
      store.setConnectionStatus(false);
    });

    this.socket.on('message', (message: Message) => {
      store.addMessage(message);
    });
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  public sendMessage(text: string) {
    if (this.socket && this.socket.connected) {
      const store = useChatStore();
      const currentUser = store.currentUser;
      
      const message: Message = {
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(),
        text,
        userId: currentUser.userId,
        username: currentUser.username,
        avatar: currentUser.avatar,
        timestamp: Date.now(),
      };
      
      this.socket.emit('message', message);
    }
  }
}

export const socketService = new SocketService();
