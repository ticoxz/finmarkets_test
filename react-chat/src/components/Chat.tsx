import React, { useState, useEffect, useRef } from 'react';
import { useChatStore } from '../store/chatStore';
import { socketService } from '../services/socket';
import { Send, LogOut } from 'lucide-react';

export const Chat: React.FC = () => {
  // Obtenemos todo el estado reactivo desde nuestro store
  const messages = useChatStore((state) => state.messages);
  const connected = useChatStore((state) => state.connected);
  const currentUser = useChatStore((state) => state.currentUser);
  const hasJoined = useChatStore((state) => state.hasJoined);
  const login = useChatStore((state) => state.login);
  const logout = useChatStore((state) => state.logout);
  
  const [inputText, setInputText] = useState('');
  const [loginName, setLoginName] = useState('');
  
  // Referencia al final de la lista de mensajes (Scroll Automático)
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Side-Effect (Montaje)
  // Conectamos solo si el usuario ha hecho login
  useEffect(() => {
    if (hasJoined) {
      socketService.connect();
    }
    
    return () => {
      socketService.disconnect();
    };
  }, [hasJoined]);

  // Efecto secundario: Cada vez que los mensajes cambian, ejecutamos smooth scroll.
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputText.trim()) {
      socketService.sendMessage(inputText);
      setInputText('');
    }
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (loginName.trim()) {
      login(loginName.trim());
    }
  };

  const handleLogout = () => {
    socketService.disconnect();
    logout();
  };

  if (!hasJoined) {
    return (
      <div className="flex flex-col items-center justify-center h-full w-full bg-telegram-bg">
        <div className="w-full max-w-md bg-telegram-panel rounded-2xl p-8 shadow-2xl flex flex-col items-center animate-slide-up border border-white/5">
          <div className="w-24 h-24 rounded-full bg-telegram-mine overflow-hidden mb-6 border-4 border-telegram-bg">
            <img src={`https://api.dicebear.com/7.x/bottts/svg?seed=${loginName || 'telegram'}?backgroundColor=transparent`} alt="avatar-preview" className="w-full h-full object-cover" />
          </div>
          <h2 className="text-2xl font-bold text-telegram-text mb-2">Telegram Web Hub</h2>
          <p className="text-telegram-muted mb-8 text-center text-sm">Por favor ingresa tu nombre para conectarte al chat global.</p>
          
          <form onSubmit={handleLogin} className="w-full flex flex-col gap-4">
            <input
              type="text"
              placeholder="Tu nombre..."
              value={loginName}
              onChange={(e) => setLoginName(e.target.value)}
              autoFocus
              className="w-full bg-[#181818] border border-white/10 rounded-xl px-4 py-3 text-telegram-text outline-none focus:border-telegram-mine transition-colors text-center"
            />
            <button 
              type="submit" 
              disabled={!loginName.trim()}
              className="w-full bg-telegram-mine hover:bg-[#725fc8] disabled:opacity-50 disabled:cursor-not-allowed text-white font-medium py-3 rounded-xl transition-all"
            >
              Empezar a chatear
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="flex justify-center items-center h-screen w-full p-0 sm:p-4 md:p-8">
      <div className="w-full max-w-3xl h-full sm:h-[90vh] sm:rounded-2xl flex flex-col overflow-hidden bg-telegram-bg sm:border sm:border-white/10 shadow-2xl animate-slide-up relative z-10">
        
        {/* Header (Telegram Style) */}
        <header className="bg-telegram-panel px-4 py-3 flex items-center justify-between shadow-sm z-20">
          <div className="flex items-center gap-3">
            <img src={currentUser.avatar} alt="Mi perfil" className="w-11 h-11 rounded-full bg-telegram-mine object-cover" />
            <div className="flex flex-col">
              <h1 className="text-telegram-text font-semibold text-base leading-tight">Canal Global</h1>
              <div className="flex items-center gap-1.5 text-xs font-medium">
                {connected ? (
                  <span className="text-[#55a4f7]">● en línea ({currentUser.username})</span>
                ) : (
                  <span className="text-telegram-muted">● esperando red...</span>
                )}
              </div>
            </div>
          </div>
          <button 
            onClick={handleLogout} 
            className="w-10 h-10 rounded-full flex items-center justify-center text-telegram-muted hover:bg-white/5 hover:text-red-400 transition-colors"
            title="Cerrar sesión"
          >
            <LogOut size={20} />
          </button>
        </header>
        
        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
          {messages.length === 0 ? (
            <div className="m-auto text-center px-6 py-2 rounded-full bg-black/20 text-telegram-text/70 text-sm backdrop-blur-sm">
              Aún no hay mensajes aquí...
            </div>
          ) : (
            messages.map((msg) => {
              const isMine = msg.userId === currentUser.userId;
              return (
                <div key={msg.id} className={`flex max-w-[85%] animate-slide-up ${isMine ? 'self-end flex-row-reverse' : 'self-start'}`}>
                  {!isMine && (
                    <img src={msg.avatar} alt="avatar" className="w-9 h-9 rounded-full bg-telegram-mine mr-3 self-end mb-1 shrink-0" />
                  )}
                  
                  <div className={`flex flex-col px-3 py-2 rounded-2xl relative ${isMine ? 'bg-telegram-mine text-white rounded-br-sm' : 'bg-telegram-panel text-telegram-text rounded-bl-sm ml-1'}`}>
                    {/* User Name Tag for others */}
                    {!isMine && (
                      <span className="text-xs font-medium text-[#55a4f7] mb-0.5">{msg.username || msg.userId.substring(0,8)}</span>
                    )}
                    
                    <p className="text-[15px] leading-snug wrap-break-word pr-8">
                      {msg.text}
                      {/* Floating Time indicator inline Telegram style */}
                      <span className={`inline-block text-[11px] ml-2 float-right mt-1.5 ${isMine ? 'text-white/70' : 'text-telegram-muted'}`}>
                        {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </p>
                  </div>
                </div>
              );
            })
          )}
          {/* Este elemento invisible sirve como "ancla" para scrollear hacia el final */}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-telegram-panel px-4 py-3 flex gap-2 items-center">
          <form onSubmit={handleSend} className="w-full flex gap-3 items-center">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={connected ? "Escribe un mensaje..." : "Conectando..."}
              disabled={!connected}
              autoFocus={true}
              className="flex-1 bg-[#181818] text-telegram-text placeholder-telegram-muted rounded-full px-5 py-3 outline-none focus:bg-[#1f1f1f] border border-transparent focus:border-white/10 transition-colors disabled:opacity-50 text-[15px]"
            />
            <button 
              type="submit" 
              disabled={!connected || !inputText.trim()} 
              className="w-12 h-12 rounded-full bg-telegram-bg text-[#55a4f7] hover:bg-white/5 active:scale-95 flex items-center justify-center shrink-0 disabled:opacity-50 disabled:text-telegram-muted transition-all"
              aria-label="Enviar"
            >
              <Send size={20} className="-ml-0.5" />
            </button>
          </form>
        </div>

      </div>
    </div>
  );
};
