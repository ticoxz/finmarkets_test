import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface Message {
  id: string;
  text: string;
  userId: string;
  username: string;
  avatar: string;
  timestamp: number;
}

interface ChatState {
  messages: Message[];
  connected: boolean;
  hasJoined: boolean;
  currentUser: { userId: string; username: string; avatar: string };
  addMessage: (msg: Message) => void;
  setConnectionStatus: (status: boolean) => void;
  login: (username: string) => void;
  logout: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      connected: false,
      hasJoined: false,
      currentUser: {
        userId: '',
        username: '',
        avatar: '',
      },
      addMessage: (msg) => set((state) => ({ messages: [...state.messages, msg] })),
      setConnectionStatus: (status) => set({ connected: status }),
      login: (username) => set({
        hasJoined: true,
        currentUser: {
          userId: `user_${Math.random().toString(36).substring(2, 9)}`,
          username,
          avatar: `https://api.dicebear.com/7.x/bottts/svg?seed=${username}`,
        }
      }),
      logout: () => set({
        hasJoined: false,
        currentUser: { userId: '', username: '', avatar: '' }
      }),
    }),
    {
      name: 'react-chat-storage',
      // Solo persistimos lo importante, obviamos 'connected'
      partialize: (state) => ({ 
        messages: state.messages, 
        currentUser: state.currentUser,
        hasJoined: state.hasJoined
      }),
    }
  )
);
