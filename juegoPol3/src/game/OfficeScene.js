import Phaser from 'phaser';

export class OfficeScene extends Phaser.Scene {
  constructor() { super('OfficeScene'); }

  preload() {
    this.load.image('tiles_office', '/assets/tilesets/tileset.png');
    this.load.tilemapTiledJSON('mapa_office', '/assets/maps/oficina.json');
    this.load.spritesheet('george', '/assets/sprites/george.png', { frameWidth: 32, frameHeight: 32 });
  }

  create() {
    const map = this.make.tilemap({ key: 'mapa_office' });
    const tileset = map.addTilesetImage('tileset_tiled', 'tiles_office');
    map.createLayer('Terra', tileset, 0, 0);
    map.createLayer('Mobles', tileset, 0, 0);
    this.capaParets = map.createLayer('Parets', tileset, 0, 0);
    this.capaParets?.setCollisionByProperty({ collides: true });

    this.zones = [];
    this.monitors = [];
    map.getObjectLayer('Objectes')?.objects.forEach((obj) => {
      const props = this.obtenirPropietats(obj);
      const cx = obj.x + (obj.width || 0) / 2, cy = obj.y + (obj.height || 0) / 2;

      if (props.tipus === 'spawn') {
        this.jugador = this.physics.add.sprite(cx, cy, 'george', 0);
        this.jugador.body.setSize(14, 8);
        this.jugador.body.setOffset(9, 23);
        this.jugador.setCollideWorldBounds(true);
        this.jugador.setDepth(10);
        if (this.capaParets) this.physics.add.collider(this.jugador, this.capaParets);
      }

      if (props.tipus === 'zona') {
        const rect = new Phaser.Geom.Rectangle(obj.x, obj.y, obj.width, obj.height);
        this.zones.push({ nom: props.nomSala || 'Sala', rect });
        this.add.rectangle(cx, cy, obj.width, obj.height, 0x10b981, 0.18).setStrokeStyle(1.5, 0x10b981);
        this.add.text(cx, obj.y + 12, props.nomSala || 'Sala', { fontSize: '11px', color: '#a7f3d0' }).setOrigin(0.5);
      }

      if (props.tipus === 'monitor') {
        this.monitors.push({ titol: props.titol || 'Monitor', x: cx, y: cy });
      }
    });
    this.zonaActual = null;
    this.monitorActual = null;

    this.direccio = 'avall';
    this.frameQuiets = { avall: 0, esquerra: 4, dreta: 8, amunt: 12 };
    this.etiqueta = this.add.text(this.jugador.x, this.jugador.y - 22, 'George', {
      fontSize: '13px', fontFamily: 'sans-serif', color: '#ffffff', backgroundColor: '#0f172a88'
    }).setOrigin(0.5).setDepth(11);
    this.crearAnimacions();
    this.cursors = this.input.keyboard.createCursorKeys();
    this.teclesWASD = this.input.keyboard.addKeys('W,A,S,D');
    this.teclaShift = this.input.keyboard.addKey('SHIFT');
  }

  crearAnimacions() {
    const dirs = [
      { clau: 'caminar-avall',    frames: [0, 1, 2, 3] },
      { clau: 'caminar-esquerra', frames: [4, 5, 6, 7] },
      { clau: 'caminar-dreta',    frames: [8, 9, 10, 11] },
      { clau: 'caminar-amunt',    frames: [12, 13, 14, 15] }
    ];
    dirs.forEach((d) => {
      this.anims.create({
        key: d.clau,
        frames: this.anims.generateFrameNumbers('george', { frames: d.frames }),
        frameRate: 8, repeat: -1
      });
    });
  }

  update() {
    if (!this.jugador) return;
    let vx = 0, vy = 0;
    if (this.cursors.left.isDown  || this.teclesWASD.A.isDown) vx = -1;
    if (this.cursors.right.isDown || this.teclesWASD.D.isDown) vx = 1;
    if (this.cursors.up.isDown    || this.teclesWASD.W.isDown) vy = -1;
    if (this.cursors.down.isDown  || this.teclesWASD.S.isDown) vy = 1;

    const sprint = this.teclaShift.isDown;
    const velocitat = sprint ? 260 : 160;
    this.jugador.anims.timeScale = sprint ? 1.6 : 1.0;

    const vel = new Phaser.Math.Vector2(vx, vy).normalize().scale(velocitat);
    this.jugador.setVelocity(vel.x, vel.y);

    if (vx !== 0 || vy !== 0) {
      if (Math.abs(vx) > Math.abs(vy)) this.direccio = vx < 0 ? 'esquerra' : 'dreta';
      else this.direccio = vy < 0 ? 'amunt' : 'avall';
      this.jugador.anims.play(`caminar-${this.direccio}`, true);
    } else {
      this.jugador.anims.stop();
      this.jugador.setFrame(this.frameQuiets[this.direccio]);
    }
    this.etiqueta.setPosition(this.jugador.x, this.jugador.y - 22);
    this.comprovarZones();
    this.comprovarMonitors();
  }

  comprovarZones() {
    const peuY = this.jugador.y + 12;
    const trobada = this.zones.find((z) => Phaser.Geom.Rectangle.Contains(z.rect, this.jugador.x, peuY)) || null;
    if (trobada?.nom !== this.zonaActual?.nom) {
      this.zonaActual = trobada;
      this.game.events.emit('canvi-zona', trobada ? { nom: trobada.nom } : null);
    }
  }

  comprovarMonitors() {
    const proper = this.monitors.find((m) =>
      Phaser.Math.Distance.Between(this.jugador.x, this.jugador.y, m.x, m.y) < 40) || null;
    if (proper?.titol !== this.monitorActual?.titol) {
      this.monitorActual = proper;
      this.game.events.emit('a-prop-monitor', proper ? { titol: proper.titol } : null);
    }
  }

  obtenirPropietats(obj) {
    const res = {}; (obj.properties || []).forEach((p) => { res[p.name] = p.value; }); return res;
  }
}