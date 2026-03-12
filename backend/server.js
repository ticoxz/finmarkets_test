const { Server } = require("socket.io");
const http = require("http");

// 1. Creamos un servidor HTTP nativo de Node.js. 
// No usamos Express porque para este test solo nos interesan los WebSockets (Socket.io),
// no necesitamos servir rutas HTTP tradicionales (API REST o HTML).
const httpServer = http.createServer();

// 2. Inicializamos Socket.io pasándole nuestro servidor HTTP.
const io = new Server(httpServer, {
  cors: {
    // origin: "*" permite que cualquier frontend se pueda conectar sin bloqueos CORS.
    // Nota: En producción especificar los dominios permitidos en lugar de "*".
    origin: "*", 
    methods: ["GET", "POST"]
  }
});

// 3. Escuchamos el evento 'connection', que se dispara automáticamente 
// cuando un cliente (React o Vue) logra conectarse al socket.
io.on("connection", (socket) => {
  console.log(`Usuario conectado: ${socket.id}`);

  // 4. Escuchamos el evento personalizado "message".
  // Este es el evento que nuestros clientes frontend van a emitir al enviar un mensaje.
  socket.on("message", (messageData) => {
    console.log("Nuevo mensaje:", messageData);
    
    // 5. io.emit() envía el mensaje a TODOS los clientes conectados al servidor.
    // A diferencia de socket.broadcast.emit() (que envía a todos menos al que originó el mensaje),
    // io.emit() nos sirve para que el propio emisor también reciba la confirmación 
    // y lo agregue a su UI a través de la misma vía centralizada.
    io.emit("message", messageData);
  });

  // 6. Manejo de desconexión. Importante para limpiar recursos o saber cuándo alguien se va.
  socket.on("disconnect", () => {
    console.log(`Usuario desconectado: ${socket.id}`);
  });
});

const PORT = 3001;

// 7. Arrancamos el servidor en el puerto requerido (3001).
httpServer.listen(PORT, () => {
  console.log(`Servidor Socket.io corriendo en el puerto ${PORT}`);
});
