import { defineStore } from 'pinia';
import { ref, watch } from 'vue';

export interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  avatar: string;
  timestamp: number;
}

export const useChatStore = defineStore('chat', () => {
  // Estado Reactivo (Equivalente a estado en Zustand/React)
  const messages = ref<Message[]>([]);
  const connected = ref(false); // NO se persiste
  const hasJoined = ref(false); // Nuevo estado
  const currentUser = ref({
    userId: '',
    username: '',
    avatar: ''
  });

  // Persistencia en LocalStorage manual
  // Al inicializar el store, leemos de localStorage:
  const savedState = localStorage.getItem('vue-chat-storage');
  if (savedState) {
    try {
      const parsed = JSON.parse(savedState);
      if (parsed.messages) messages.value = parsed.messages;
      if (parsed.currentUser) currentUser.value = parsed.currentUser;
      if (typeof parsed.hasJoined === 'boolean') hasJoined.value = parsed.hasJoined;
    } catch (e) {
      console.error("Error leyendo localStorage", e);
    }
  }

  // Persistimos mensajes, usuario, y hasJoined.
  watch(
    [messages, currentUser, hasJoined],
    () => {
      localStorage.setItem('vue-chat-storage', JSON.stringify({
        messages: messages.value,
        currentUser: currentUser.value,
        hasJoined: hasJoined.value
      }));
    },
    { deep: true }
  );

  // Acciones (Equivalente a los setters en Zustand)
  function addMessage(msg: Message) {
    messages.value.push(msg);
  }

  function setConnectionStatus(status: boolean) {
    connected.value = status;
  }

  function login(username: string) {
    hasJoined.value = true;
    currentUser.value = {
      userId: `user_${Math.random().toString(36).substring(2, 9)}`,
      username,
      avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`
    };
  }

  function logout() {
    hasJoined.value = false;
    currentUser.value = { userId: '', username: '', avatar: '' };
  }

  return {
    messages,
    connected,
    hasJoined,
    currentUser,
    addMessage,
    setConnectionStatus,
    login,
    logout
  };
});
