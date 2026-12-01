# TIME ATTACK

Juego en el que tienes que pulsar las teclas A, S, D y F cuando creas que han pasado 2, 4, 5 y 7 segundos. Gana quien tenga menos error total. La clasificación global se comparte entre jugadores con Socket.IO.

## Tecnologías

Vue 3, Vite, Pinia, Vue Router, Socket.IO (cliente) y Bootstrap.

## Cómo arrancarlo

Necesitas tener instalado [Node.js](https://nodejs.org/).

```bash
npm install
npm run dev
```

Luego abre la dirección que sale en la terminal (normalmente http://localhost:5173).

Para la clasificación global hace falta un servidor de Socket.IO funcionando en `http://localhost:3000`. La dirección se cambia en el archivo `.env`. Sin el servidor se puede jugar igual, pero no se ve la clasificación global.
