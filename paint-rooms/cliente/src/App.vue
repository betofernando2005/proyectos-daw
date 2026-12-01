<script setup>
import { ref, nextTick } from 'vue'
import { io } from 'socket.io-client'

const socket = io('http://localhost:3000')

const nombre = ref(sessionStorage.getItem('nombre') || '')
const sala = ref(sessionStorage.getItem('sala') || '')
const dentro = ref(false)   
const usuarios = ref([])    
const cursores = ref({})    
const color = ref('#000000')
const grosor = ref(4)
const canvas = ref(null)

let ctx                
let dibujando = false
let anterior = null    
let otros = {}         



function entrar() {
  if (nombre.value === '' || sala.value === '') {
    alert('Escribe tu nombre y la sala')
    return
  }

  socket.emit('join_room', { roomName: sala.value, username: nombre.value }, async (trazos) => {
    sessionStorage.setItem('nombre', nombre.value)
    sessionStorage.setItem('sala', sala.value)

    dentro.value = true
    await nextTick() 

    ctx = canvas.value.getContext('2d')
    ctx.lineCap = 'round'

    for (let trazo of trazos) {
      for (let i = 1; i < trazo.puntos.length; i++) {
        linea(trazo.puntos[i - 1], trazo.puntos[i], trazo.color, trazo.width)
      }
    }
  })
}

if (nombre.value && sala.value) {
  entrar()
}



function empezar(event) {
  dibujando = true
  anterior = { x: event.offsetX, y: event.offsetY }
  socket.emit('draw_begin', { x: anterior.x, y: anterior.y, color: color.value, width: grosor.value })
}

function mover(event) {
  let punto = { x: event.offsetX, y: event.offsetY }

  socket.emit('cursor_move', punto)

  if (dibujando) {
    linea(anterior, punto, color.value, grosor.value)
    anterior = punto
    socket.emit('draw_move', punto)
  }
}

function terminar() {
  if (dibujando) {
    dibujando = false
    socket.emit('draw_end')
  }
}

function linea(a, b, c, g) {
  ctx.strokeStyle = c
  ctx.lineWidth = g
  ctx.beginPath()
  ctx.moveTo(a.x, a.y)
  ctx.lineTo(b.x, b.y)
  ctx.stroke()
}



socket.on('room_users', (lista) => {
  usuarios.value = lista
})

socket.on('cursor_move', (datos) => {
  cursores.value[datos.id] = datos
})

socket.on('draw_begin', (datos) => {
  otros[datos.id] = datos
})

socket.on('draw_move', (datos) => {
  let ultimo = otros[datos.id]
  linea(ultimo, datos, ultimo.color, ultimo.width)
  ultimo.x = datos.x
  ultimo.y = datos.y
})
</script>

<template>
  <div v-if="!dentro">
    <h2>PaintRooms</h2>
    <p>Tu nombre: <input v-model="nombre"></p>
    <p>Sala: <input v-model="sala"></p>
    <button @click="entrar">Entrar</button>
  </div>

  <div v-else>
    <h3>Sala: {{ sala }}</h3>

    Color <input type="color" v-model="color">
    Grosor <input type="range" min="1" max="20" v-model.number="grosor">

    <p>
      Usuarios:
      <b v-for="u in usuarios" :key="u.id" :style="{ color: u.color }">{{ u.username }} </b>
    </p>

    <div class="pizarra">
      <canvas ref="canvas" width="800" height="500"
        @pointerdown="empezar" @pointermove="mover" @pointerup="terminar" @pointerleave="terminar"></canvas>

      <template v-for="u in usuarios" :key="u.id">
        <div v-if="cursores[u.id]" class="cursor"
          :style="{ left: cursores[u.id].x + 'px', top: cursores[u.id].y + 'px', background: u.color }">
          {{ u.username }}
        </div>
      </template>
    </div>
  </div>
</template>

<style>
body {
  font-family: Arial;
}

.pizarra {
  position: relative;
  width: 800px;
}

canvas {
  border: 1px solid black;
  touch-action: none; 
}

.cursor {
  position: absolute;
  pointer-events: none; 
  color: white;
  font-size: 12px;
  padding: 2px 5px;
  border-radius: 8px;
}
</style>