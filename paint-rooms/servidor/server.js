const { Server } = require("socket.io");

const io = new Server(3000, { cors: { origin: "*" } });

let salas = {};

const colores = ["red", "green", "blue", "orange", "purple", "teal"];

io.on("connection", (socket) => {

    socket.on("join_room", (datos, responder) => {
        if (!salas[datos.roomName]) {
            salas[datos.roomName] = { usuarios: [], trazos: [] };
        }

        let sala = salas[datos.roomName];

        sala.usuarios.push({
            id: socket.id,
            username: datos.username,
            color: colores[sala.usuarios.length % colores.length]
        });

        socket.join(datos.roomName);
        socket.sala = datos.roomName; 

        responder(sala.trazos); 
        io.to(socket.sala).emit("room_users", sala.usuarios);
    });

    socket.on("cursor_move", (punto) => {
        socket.to(socket.sala).emit("cursor_move", { id: socket.id, x: punto.x, y: punto.y });
    });

    socket.on("draw_begin", (datos) => {
        let sala = salas[socket.sala];

        socket.trazo = { color: datos.color, width: datos.width, puntos: [{ x: datos.x, y: datos.y }] };
        sala.trazos.push(socket.trazo);

        if (sala.trazos.length > 500) {
            sala.trazos.shift();
        }

        socket.to(socket.sala).emit("draw_begin", { id: socket.id, ...datos });
    });

    socket.on("draw_move", (punto) => {
        socket.trazo.puntos.push(punto);
        socket.to(socket.sala).emit("draw_move", { id: socket.id, x: punto.x, y: punto.y });
    });

    socket.on("draw_end", () => {
        socket.trazo = null;
    });

    socket.on("disconnect", () => {
        let sala = salas[socket.sala];
        if (!sala) return;

        sala.usuarios = sala.usuarios.filter((u) => u.id !== socket.id);
        io.to(socket.sala).emit("room_users", sala.usuarios);
    });

});

console.log("Servidor iniciado en el puerto 3000");