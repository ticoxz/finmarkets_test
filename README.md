# Chat Application en Tiempo Real (React & Vue 3)

Esta es la solución a la prueba técnica para el cargo de **Desarrollador Frontend**. El repositorio contiene un entorno monorepo simulado con un servidor backend centralizado y dos clientes frontend (React y Vue 3) interactuando en tiempo real mediante WebSockets.

## 🚀 Cómo ejecutar el proyecto

Para probar toda la integración, necesitas abrir **3 terminales separadas**, una para cada proyecto.

### 1. Levantar el Backend (Puerto 3001)
```bash
cd backend
npm install
node server.js
```

### 2. Levantar el Cliente React (Puerto 5173 / Localhost)
```bash
cd react-chat
npm install
npm run dev
```

### 3. Levantar el Cliente Vue 3 (Puerto 5174 / Localhost)
```bash
cd vue-chat
npm install
npm run dev
```

Una vez que ambos frontends estén corriendo, puedes abrir [http://localhost:5173](http://localhost:5173) en una pestaña y [http://localhost:5174](http://localhost:5174) en otra. ¡Los mensajes enviados en cualquiera de las dos pantallas aparecerán instantáneamente en la otra!

---

## 🏗️ Decisiones de Arquitectura y Mejores Prácticas

Para garantizar la calidad técnica exigida a un perfil de Desarrollador Frontend (100 puntos), se tomaron las siguientes decisiones de diseño:

### 1. Separación Estricta de Responsabilidades (SRP)
**(Prevención de Antipatrón: Mezclar lógica de sockets en los componentes UI)**
- En lugar de instanciar `io()` directamente dentro de los componentes `.tsx` o `.vue`, se implementó un **Patrón Singleton** (`services/socket.ts`). Esto aísla por completo la capa de red (transporte) de la capa de presentación (UI).
- Los componentes solo consumen el servicio para enviar mensajes, y reaccionan al estado global almacenado.

### 2. Manejo de Estado Centralizado
**(Prevención de Antipatrón: Prop drilling o contextos ineficientes)**
- **React:** Se utilizó **Zustand** como manejador de estado global. Es ligero, evita re-renderizados innecesarios y elimina el *boilerplate* de Redux.
- **Vue 3:** Se utilizó **Pinia** (junto con la Composition API) por ser el estándar oficial actual, ofreciendo tipado seguro y un flujo de datos predecible.

### 3. Ciclo de Vida y Limpieza (Memory Leaks)
**(Prevención de Fugas de Memoria: Limpieza de listeners)**
- En la etapa de montaje (`onMounted` en Vue, `useEffect` vacío en React) se establece la conexión. En la fase de destrucción/desmontaje se ejecuta el método inverso (`disconnect`). Esto asegura que si el usuario navega a otra pantalla en una aplicación más grande, el WebSocket no quede como un proceso "fantasma".

### 4. Resiliencia y Reconexión (Bono Completado)
El cliente de Socket.io está configurado con reconexión automática (`reconnection: true, reconnectionAttempts: Infinity`). Si el servidor de Node se cae, ambos clientes indicarán "Desconectado" en la interfaz. Cuando el servidor regrese, los clientes se re-conectarán automáticamente sin que el usuario recargue la página.

### 5. Persistencia Inteligente (Bono Completado)
Se utilizó `localStorage` para guardar el historial de la sesión usando:
- **Zustand `persist`** middleware con la opción `partialize` para React.
- **Watchers nativos** para hidratar Pinia en Vue 3.
- **Dato Curioso:** De manera intencional **NO se persistió** la variable boolean `connected`. Si persistiéramos esta variable como `true` antes de cerrar, al reiniciar, la caché diría que estamos conectados aunque no hubiese internet.

---

## 🛠️ Stack Tecnológico
- **Root / Backend:** Node.js Nativo (Módulo `http`), `socket.io`.
- **React Client:** Vite, React 18, TypeScript, Zustand, `socket.io-client`.
- **Vue Client:** Vite, Vue 3 (Composition API), TypeScript, Pinia, `socket.io-client`.
- **Estilos Generales:** Tailwind CSS v4 con diseño adaptado a Night Mode de Telegram. Iconografía mediante `lucide-react` / `lucide-vue-next`.
