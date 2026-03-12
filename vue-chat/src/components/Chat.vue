<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, nextTick } from 'vue';
import { useChatStore } from '../stores/chat';
import { socketService } from '../services/socket';
import { Send, LogOut } from 'lucide-vue-next';

// 1. Instanciamos el Store de Pinia
const store = useChatStore();

// 2. Estado local para el input del usuario
const inputText = ref('');
const loginName = ref('');

// 3. Referencia al div final para el Auto-Scroll
const messagesEndRef = ref<HTMLElement | null>(null);

// 4. Ciclo de Vida (Limpieza de listeners)
onMounted(() => {
  if (store.hasJoined) {
    socketService.connect();
  }
});

// Watcher para conectar/desconectar basado en el login
watch(() => store.hasJoined, (joined) => {
  if (joined) socketService.connect();
  else socketService.disconnect();
});

onUnmounted(() => {
  // Desconectar cuando el componente se destruye para evitar memory leaks
  socketService.disconnect();
});

// 5. Watcher para el Scroll Automático
// Observamos los cambios en el array de mensajes dentro del store
watch(
  () => store.messages,
  async () => {
    // nextTick asegura que el DOM ya se actualizó con el nuevo mensaje 
    // antes de intentar hacer scroll hacia abajo.
    await nextTick();
    messagesEndRef.value?.scrollIntoView({ behavior: 'smooth' });
  },
  { deep: true }
);

// 6. Action para enviar
const handleSend = () => {
  if (inputText.value.trim()) {
    socketService.sendMessage(inputText.value);
    inputText.value = '';
  }
};

const handleLogin = () => {
  if (loginName.value.trim()) {
    store.login(loginName.value.trim());
  }
};

const handleLogout = () => {
  store.logout();
};

// Función auxiliar para parsear timestamp
const formatTime = (ts: number) => {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};
</script>

<template>
  <div v-if="!store.hasJoined" class="flex flex-col items-center justify-center h-full w-full bg-telegram-bg">
    <div class="w-full max-w-md bg-telegram-panel rounded-2xl p-8 shadow-2xl flex flex-col items-center animate-slide-up border border-white/5">
      <div class="w-24 h-24 rounded-full bg-telegram-mine overflow-hidden mb-6 border-4 border-telegram-bg">
        <img :src="`https://api.dicebear.com/7.x/bottts/svg?seed=${loginName || 'telegram'}?backgroundColor=transparent`" alt="avatar-preview" class="w-full h-full object-cover" />
      </div>
      <h2 class="text-2xl font-bold text-telegram-text mb-2">Telegram Web Hub (Vue)</h2>
      <p class="text-telegram-muted mb-8 text-center text-sm">Por favor ingresa tu nombre para conectarte al chat global.</p>
      
      <form @submit.prevent="handleLogin" class="w-full flex flex-col gap-4">
        <input
          type="text"
          placeholder="Tu nombre..."
          v-model="loginName"
          autofocus
          class="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-telegram-text outline-none focus:border-telegram-mine transition-colors text-center"
        />
        <button 
          type="submit" 
          :disabled="!loginName.trim()"
          class="w-full bg-telegram-mine hover:bg-[#725fc8] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-all"
        >
          Empezar a chatear
        </button>
      </form>
    </div>
  </div>

  <div v-else class="flex justify-center items-center h-screen w-full p-0 sm:p-4 md:p-8">
    <div class="w-full max-w-3xl h-full sm:h-[90vh] sm:rounded-2xl flex flex-col overflow-hidden bg-telegram-bg sm:border sm:border-white/10 shadow-2xl animate-slide-up relative z-10">
      
      <!-- Header (Telegram Style) -->
      <header class="bg-telegram-panel px-4 py-3 flex items-center justify-between shadow-sm z-20">
        <div class="flex items-center gap-3">
          <img :src="store.currentUser.avatar" alt="Mi perfil" class="w-11 h-11 rounded-full bg-telegram-mine object-cover" />
          <div class="flex flex-col">
            <h1 class="text-telegram-text font-semibold text-base leading-tight">Canal Global</h1>
            <div class="flex items-center gap-1.5 text-xs font-medium">
              <span v-if="store.connected" class="text-[#55a4f7]">● en línea ({{ store.currentUser.username }})</span>
              <span v-else class="text-telegram-muted">● esperando red...</span>
            </div>
          </div>
        </div>
        <button 
          @click="handleLogout" 
          class="w-10 h-10 rounded-full flex items-center justify-center text-telegram-muted hover:bg-white/5 hover:text-red-400 transition-colors"
          title="Cerrar sesión"
        >
          <LogOut :size="20" />
        </button>
      </header>
      
      <!-- Messages Area -->
      <div class="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
        <div v-if="store.messages.length === 0" class="m-auto text-center px-6 py-2 rounded-full bg-black/20 text-telegram-text/70 text-sm backdrop-blur-sm">
          Aún no hay mensajes aquí...
        </div>
        
        <template v-else>
          <div 
            v-for="msg in store.messages" 
            :key="msg.id"
            :class="['flex max-w-[85%] animate-slide-up', msg.userId === store.currentUser.userId ? 'self-end flex-row-reverse' : 'self-start']"
          >
            <img 
              v-if="msg.userId !== store.currentUser.userId" 
              :src="msg.avatar" 
              alt="avatar" 
              class="w-9 h-9 rounded-full bg-telegram-mine mr-3 self-end mb-1 shrink-0" 
            />
            
            <div :class="['flex flex-col px-3 py-2 rounded-2xl relative', msg.userId === store.currentUser.userId ? 'bg-telegram-mine text-white rounded-br-sm' : 'bg-telegram-panel text-telegram-text rounded-bl-sm ml-1']">
               <!-- User Name Tag for others -->
              <span v-if="msg.userId !== store.currentUser.userId" class="text-xs font-medium text-[#55a4f7] mb-0.5">{{ msg.username || msg.userId.substring(0,8) }}</span>
              
              <p class="text-[15px] leading-snug wrap-break-word pr-8">
                {{ msg.text }}
                <span :class="['inline-block text-[11px] ml-2 float-right mt-1.5', msg.userId === store.currentUser.userId ? 'text-white/70' : 'text-telegram-muted']">
                  {{ formatTime(msg.timestamp) }}
                </span>
              </p>
            </div>
          </div>
        </template>
        <!-- Ancla para el scroll final -->
        <div ref="messagesEndRef"></div>
      </div>

      <!-- Input Area -->
      <div class="bg-telegram-panel px-4 py-3 flex gap-2 items-center">
        <form @submit.prevent="handleSend" class="w-full flex gap-3 items-center">
          <input
            type="text"
            v-model="inputText"
            :placeholder="store.connected ? 'Escribe un mensaje...' : 'Conectando...'"
            :disabled="!store.connected"
            autofocus
             class="flex-1 bg-[#181818] text-telegram-text placeholder-telegram-muted rounded-full px-5 py-3 outline-none focus:bg-[#1f1f1f] border border-transparent focus:border-white/10 transition-colors disabled:opacity-50 text-[15px]"
          />
          <button 
            type="submit" 
            :disabled="!store.connected || !inputText.trim()" 
             class="w-12 h-12 rounded-full bg-telegram-bg text-[#55a4f7] hover:bg-white/5 active:scale-95 flex items-center justify-center shrink-0 disabled:opacity-50 disabled:text-telegram-muted transition-all"
            aria-label="Enviar"
          >
            <Send :size="20" class="-ml-0.5" />
          </button>
        </form>
      </div>

    </div>
  </div>
</template>
