# PaintRooms

Pizarra para dibujar en grupo en tiempo real. Entras con tu nombre y el nombre de una sala, y todos los que estén en la misma sala ven lo que dibujan los demás y dónde tienen el cursor. Si entras tarde, se carga lo que ya estaba dibujado.

## Tecnologías

- Cliente: Vue 3, Vite, Canvas y Socket.IO
- Servidor: Node.js y Socket.IO

## Cómo arrancarlo

Necesitas tener instalado [Node.js](https://nodejs.org/). Hacen falta dos terminales.

Terminal 1, el servidor (puerto 3000):

```bash
cd servidor
npm install
npm start
```

Terminal 2, el cliente:

```bash
cd cliente
npm install
npm run dev
```

Abre la dirección que sale en la segunda terminal en dos ventanas del navegador, entra en la misma sala con nombres distintos y dibuja.
