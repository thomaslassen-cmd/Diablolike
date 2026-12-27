// Main game scene — bootstraps dungeon, player, enemies, camera, input.

class BootScene extends Phaser.Scene {
  constructor() { super('boot'); }
  create() {
    Art.createTextures(this);
    this.scene.start('game');
  }
}

class GameScene extends Phaser.Scene {
  constructor() { super('game'); }

  create() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,SPACE');

    // Generate dungeon
    this.dungeon = new Dungeon(48, 48).generate();

    // Render tiles
    this.renderDungeon();

    // Spawn player at first room center
    const startRoom = this.dungeon.rooms[0];
    this.player = new Player(this, startRoom.cx, startRoom.cy);

    // Spawn enemies in other rooms
    this.enemies = [];
    this.lootDrops = [];
    for (let i = 1; i < this.dungeon.rooms.length; i++) {
      const room = this.dungeon.rooms[i];
      const numEnemies = 1 + Math.floor(Math.random() * 3);
      for (let e = 0; e < numEnemies; e++) {
        const ex = room.x + Math.floor(Math.random() * room.w);
        const ey = room.y + Math.floor(Math.random() * room.h);
        this.enemies.push(new Enemy(this, ex, ey));
      }
    }

    // Camera follows player
    this.cameras.main.setBounds(-2400, -400, 4800, 2800);
    this.cameras.main.startFollow(this.player.sprite, true, 0.08, 0.08);
    this.cameras.main.setZoom(1.2);

    // Click or spacebar to attack nearest enemy in range
    this.input.on('pointerdown', () => this.tryAttack());
    this.input.keyboard.on('keydown-SPACE', () => this.tryAttack());

    this.updateHUD();
  }

  renderDungeon() {
    for (let y = 0; y < this.dungeon.rows; y++) {
      for (let x = 0; x < this.dungeon.cols; x++) {
        const cell = this.dungeon.grid[y][x];
        if (cell === 0) continue;
        const px = isoX(x, y);
        const py = isoY(x, y);
        if (cell === 1) {
          const tile = this.add.image(px, py, 'floor');
          tile.setDepth(Math.round(py));
          tile.setOrigin(0.5, 0);
        } else if (cell === 2) {
          const wall = this.add.image(px, py - 16, 'wall');
          wall.setDepth(50 + Math.round(py));
          wall.setOrigin(0.5, 0);
        }
      }
    }
  }

  tryAttack() {
    if (!this.player.canAttack()) return;
    let nearest = null;
    let nearestDist = Infinity;
    for (const enemy of this.enemies) {
      if (enemy.dead) continue;
      const dx = enemy.gx - this.player.gx;
      const dy = enemy.gy - this.player.gy;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < nearestDist) { nearestDist = dist; nearest = enemy; }
    }
    this.player.attack();
    if (nearest && nearestDist <= this.player.attackRange + 0.5) {
      const dx = nearest.gx - this.player.gx;
      const dy = nearest.gy - this.player.gy;
      const len = Math.sqrt(dx * dx + dy * dy) || 1;
      this.player.facing = { x: dx / len, y: dy / len };
      this.time.delayedCall(100, () => {
        if (!nearest.dead) nearest.takeDamage(this.player.attackDamage);
      });
    }
  }

  updateHUD() {
    document.getElementById('hp-value').textContent = Math.max(0, Math.round(this.player.hp));
    document.getElementById('level-value').textContent = this.player.level;
    document.getElementById('gold-value').textContent = this.player.gold;
  }

  gameOver() {
    this.cameras.main.flash(400, 128, 0, 0);
    const cam = this.cameras.main;
    const overlay = this.add.text(cam.scrollX + 640, cam.scrollY + 360, 'SIGNAL LOST\n\nClick to reboot', {
      fontFamily: 'Courier New', fontSize: '32px', color: '#ff4444',
      fontStyle: 'bold', align: 'center',
    });
    overlay.setOrigin(0.5);
    overlay.setScrollFactor(0);
    overlay.setDepth(1000);
    this.player.sprite.setAlpha(0.3);
    this.input.once('pointerdown', () => this.scene.restart());
  }

  update(time, delta) {
    if (!this.player || this.player.hp <= 0) return;
    this.player.update(time, delta);
    for (const enemy of [...this.enemies]) enemy.update(time, delta);
    for (const loot of [...this.lootDrops]) loot.checkCollect(this.player);
  }
}

window.onload = () => {
  const config = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: 1280,
    height: 720,
    backgroundColor: '#05070d',
    pixelArt: true,
    scene: [BootScene, GameScene],
  };
  new Phaser.Game(config);
};
