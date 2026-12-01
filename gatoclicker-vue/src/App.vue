<template>
  <div>
    <h1>Cat Clicker</h1>

    <ul>
      <li @click="mostrarGat(0)">Michifu</li>
      <li @click="mostrarGat(1)">Minino</li>
      <li @click="mostrarGat(2)">Garfield</li>
      <li @click="mostrarGat(3)">LindoGatito</li>
    </ul>

    <img
      :src="gatos[catActive].image"
      alt="Gat"
      width="300"
      @click="incrementarClicks"
    >

    <h3>{{ gatos[catActive].name }}</h3>
    <h3>Nombre de clics: {{ gatos[catActive].nclicks }}</h3>

    <button @click="mostrarAdmin">Admin</button>

    <div v-show="adminVisible">
      <h2>Administració</h2>

      <p>Nom:</p>
      <input
        type="text"
        :value="adminGat.name"
        @input="adminGat.name = $event.target.value"
      >

      <p>URL de la imatge:</p>
      <input
        type="text"
        :value="adminGat.image"
        @input="adminGat.image = $event.target.value"
      >

      <p>Nombre de clics:</p>
      <input
        type="number"
        :value="adminGat.nclicks"
        @input="adminGat.nclicks = Number($event.target.value)"
      >

      <br><br>

      <button @click="guardarCanvis">Guardar</button>
      <button @click="cancelarAdmin">Cancel·lar</button>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      catActive: 0,
      adminVisible: false,

      adminGat: {
        name: "",
        image: "",
        nclicks: 0
      },

      gatos: [
        { name: "Michifu", image: "/public/gato1.jpg", nclicks: 0 },
        { name: "Minino", image: "/public/gato2.jpg", nclicks: 0 },
        { name: "Garfield", image: "/public/gato3.jpg", nclicks: 0 },
        { name: "LindoGatito", image: "/public/gato4.jpg", nclicks: 0 }
      ]
    };
  },

  methods: {
    mostrarGat(id) {
      this.catActive = id;
    },

    incrementarClicks() {
      this.gatos[this.catActive].nclicks++;
    },

    mostrarAdmin() {
      this.adminGat.name = this.gatos[this.catActive].name;
      this.adminGat.image = this.gatos[this.catActive].image;
      this.adminGat.nclicks = this.gatos[this.catActive].nclicks;

      this.adminVisible = true;
    },

    guardarCanvis() {
      this.gatos[this.catActive].name = this.adminGat.name;
      this.gatos[this.catActive].image = this.adminGat.image;
      this.gatos[this.catActive].nclicks = this.adminGat.nclicks;

      this.adminVisible = false;
    },

    cancelarAdmin() {
      this.adminVisible = false;
    }
  }
};
</script>