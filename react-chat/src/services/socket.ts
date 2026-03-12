import { io, Socket } from 'socket.io-client';
import { useChatStore } from '../store/chatStore';
import type { Message } from '../store/chatStore';

// Singleton Pattern:
// No debemos manejar `io(...)` dentro del componente React por 2 razones:
// 1. Evitamos re-conexiones accidentales cuando React re-renderiza.
// 2. Mantenemos la lógica de transporte de datos separada de la UI (Single Responsibility Principle).
class SocketService {
  private socket: Socket | null = null;
  private readonly URL = 'http://localhost:3001';

  public connect() {
    if (this.socket) return; // Evitar múltiples conexiones si ya existe la instancia

    this.socket = io(this.URL, {
      reconnection: true,             // Configuración de auto-reconectado
      reconnectionAttempts: Infinity, // Intentará infinitamente
      reconnectionDelay: 1000,
    });

    // Escuchando eventos básicos del servidor Socket.io
    this.socket.on('connect', () => {
      console.log('Conectado al servidor WebSocket');
      useChatStore.getState().setConnectionStatus(true);
    });

    this.socket.on('disconnect', () => {
      console.log('Desconectado del servidor WebSocket');
      useChatStore.getState().setConnectionStatus(false);
    });

    // Nuevo mensaje llega y actualizamos el store central
    this.socket.on('message', (message: Message) => {
      useChatStore.getState().addMessage(message);
    });
  }

  public disconnect() {
    if (this.socket) {
      this.socket.disconnect(); // Buena práctica: Limpiar conexión al desmontar
      this.socket = null;
    }
  }

  public sendMessage(text: string) {
    if (this.socket && this.socket.connected) {
      // Tomamos el usuario desde Zustand global 
      const { currentUser } = useChatStore.getState();

      const message: Message = {
        // En una app real de producción usamos una lib sólida como uuidv4()
        id: crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(),
        text,
        userId: currentUser.userId,
        username: currentUser.username,
        avatar: currentUser.avatar,
        timestamp: Date.now(),
      };

      // Emitimos el evento 'message' hacia el servidor Node
      this.socket.emit('message', message);
    }
  }
}

// Exportamos una única instancia (Singleton)
export const socketService = new SocketService();
