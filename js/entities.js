// Entities: Player, Enemy, LootDrop
// All positions are logical grid coordinates (floats for smooth movement).

const TILE_W = 64;
const TILE_H = 32;

function isoX(gx, gy) { return (gx - gy) * (TILE_W / 2); }
function isoY(gx, gy) { return (gx + gy) * (TILE_H / 2); }

class Player {
  constructor(scene, gx, gy) {
    this.scene = scene;
    this.gx = gx;
    this.gy = gy;
    this.hp = 100;
    this.maxHp = 100;
    this.level = 1;
    this.gold = 0;
    this.speed = 6; // tiles per second
    this.attackRange = 1.5;
    this.attackDamage = 15;
    this.attackCooldown = 0;
    this.facing = { x: 1, y: 0 };

    this.sprite = scene.add.image(isoX(gx, gy), isoY(gx, gy), 'player');
    this.sprite.setDepth(100);

    this.shadow = scene.add.ellipse(isoX(gx, gy), isoY(gx, gy) + 6, 20, 8, 0x000000, 0.35);
    this.shadow.setDepth(99);
  }

  update(time, delta) {
    const dt = delta / 1000;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;

    // Isometric WASD: W=up-screen, S=down, A=left, D=right
    // Grid deltas: W(-1,-1) S(+1,+1) A(-1,+1) D(+1,-1)
    const k = this.scene.keys;
    let dx = 0, dy = 0;
    if (k.A.isDown || this.scene.cursors.left.isDown)  { dx -= 1; dy += 1; }
    if (k.D.isDown || this.scene.cursors.right.isDown) { dx += 1; dy -= 1; }
    if (k.W.isDown || this.scene.cursors.up.isDown)    { dx -= 1; dy -= 1; }
    if (k.S.isDown || this.scene.cursors.down.isDown)  { dx += 1; dy += 1; }

    if (dx !== 0 || dy !== 0) {
      const len = Math.sqrt(dx * dx + dy * dy);
      dx /= len; dy /= len;
      const nx = this.gx + dx * this.speed * dt;
      const ny = this.gy + dy * this.speed * dt;
      if (this.scene.dungeon.isWalkable(Math.round(nx), Math.round(ny))) {
        this.gx = nx;
        this.gy = ny;
        this.facing = { x: dx, y: dy };
      }
    }

    this.syncSprite();
  }

  syncSprite() {
    const px = isoX(this.gx, this.gy);
    const py = isoY(this.gx, this.gy);
    this.sprite.setPosition(px, py);
    this.shadow.setPosition(px, py + 6);
    // Depth sort by iso Y
    this.sprite.setDepth(100 + Math.round(py));
    this.shadow.setDepth(99 + Math.round(py));
  }

  canAttack() { return this.attackCooldown <= 0; }

  attack() {
    this.attackCooldown = 0.4;
    const px = isoX(this.gx, this.gy);
    const py = isoY(this.gx, this.gy) - 10;
    const slash = this.scene.add.image(px, py, 'slash');
    slash.setDepth(200 + Math.round(py));
    slash.setScale(0.5);
    this.scene.tweens.add({
      targets: slash,
      scale: 1.4,
      alpha: 0,
      duration: 180,
      ease: 'Cubic.easeOut',
      onComplete: () => slash.destroy(),
    });
  }

  takeDamage(amount) {
    this.hp = Math.max(0, this.hp - amount);
    this.scene.updateHUD();
    // Hit flash
    this.sprite.setTint(0xff4444);
    this.scene.time.delayedCall(120, () => this.sprite.clearTint());
    if (this.hp <= 0) this.scene.gameOver();
  }

  addGold(n) {
    this.gold += n;
    this.scene.updateHUD();
  }

  destroy() {
    this.sprite.destroy();
    this.shadow.destroy();
  }
}

class Enemy {
  constructor(scene, gx, gy) {
    this.scene = scene;
    this.gx = gx;
    this.gy = gy;
    this.hp = 30 + Math.floor(Math.random() * 20);
    this.maxHp = this.hp;
    this.speed = 2.5 + Math.random() * 1.5;
    this.damage = 5 + Math.floor(Math.random() * 5);
    this.attackRange = 1.2;
    this.attackCooldown = 0;
    this.aggroRange = 8;
    this.dead = false;

    this.sprite = scene.add.image(isoX(gx, gy), isoY(gx, gy), 'enemy');
    this.sprite.setDepth(100);

    this.shadow = scene.add.ellipse(isoX(gx, gy), isoY(gx, gy) + 6, 22, 8, 0x000000, 0.35);
    this.shadow.setDepth(99);

    // Health bar
    this.hpBg = scene.add.rectangle(isoX(gx, gy), isoY(gx, gy) - 24, 24, 4, 0x331111);
    this.hpFill = scene.add.rectangle(isoX(gx, gy) - 12, isoY(gx, gy) - 24, 24, 4, 0xff4444);
    this.hpBg.setDepth(300);
    this.hpFill.setDepth(301);
    this.hpFill.setOrigin(0, 0.5);
    this.syncHealthBar();
  }

  update(time, delta) {
    if (this.dead) return;
    const dt = delta / 1000;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;

    const player = this.scene.player;
    const dx = player.gx - this.gx;
    const dy = player.gy - this.gy;
    const dist = Math.sqrt(dx * dx + dy * dy);

    if (dist < this.aggroRange && dist > this.attackRange) {
      // Chase
      const nx = this.gx + (dx / dist) * this.speed * dt;
      const ny = this.gy + (dy / dist) * this.speed * dt;
      if (this.scene.dungeon.isWalkable(Math.round(nx), Math.round(ny))) {
        this.gx = nx;
        this.gy = ny;
      }
    } else if (dist <= this.attackRange && this.attackCooldown <= 0) {
      // Attack
      this.attackCooldown = 1.2;
      player.takeDamage(this.damage);
    }

    this.syncSprite();
  }

  syncSprite() {
    const px = isoX(this.gx, this.gy);
    const py = isoY(this.gx, this.gy);
    this.sprite.setPosition(px, py);
    this.shadow.setPosition(px, py + 6);
    this.sprite.setDepth(100 + Math.round(py));
    this.shadow.setDepth(99 + Math.round(py));
    this.hpBg.setPosition(px, py - 24);
    this.hpFill.setPosition(px - 12, py - 24);
  }

  syncHealthBar() {
    const ratio = Math.max(0, this.hp / this.maxHp);
    this.hpFill.width = 24 * ratio;
  }

  takeDamage(amount) {
    this.hp -= amount;
    this.syncHealthBar();
    this.sprite.setTint(0xffffff);
    this.scene.time.delayedCall(80, () => this.sprite.clearTint());
    // Damage number
    const px = isoX(this.gx, this.gy);
    const py = isoY(this.gx, this.gy) - 30;
    const dmgText = this.scene.add.text(px, py, `-${amount}`, {
      fontFamily: 'Courier New', fontSize: '16px', color: '#ff8844', fontStyle: 'bold',
    });
    dmgText.setOrigin(0.5);
    dmgText.setDepth(400);
    this.scene.tweens.add({
      targets: dmgText,
      y: py - 20,
      alpha: 0,
      duration: 600,
      onComplete: () => dmgText.destroy(),
    });
    if (this.hp <= 0) this.die();
  }

  die() {
    this.dead = true;
    this.scene.enemies = this.scene.enemies.filter(e => e !== this);
    // Death explosion
    const px = isoX(this.gx, this.gy);
    const py = isoY(this.gx, this.gy);
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8;
      const particle = this.scene.add.rectangle(px, py, 3, 3, 0xcc4400);
      particle.setDepth(350);
      this.scene.tweens.add({
        targets: particle,
        x: px + Math.cos(angle) * 30,
        y: py + Math.sin(angle) * 15 + 10,
        alpha: 0,
        duration: 400 + Math.random() * 200,
        onComplete: () => particle.destroy(),
      });
    }
    // Drop loot
    if (Math.random() < 0.7) {
      new LootDrop(this.scene, this.gx, this.gy, Math.floor(5 + Math.random() * 20));
    }
    this.sprite.destroy();
    this.shadow.destroy();
    this.hpBg.destroy();
    this.hpFill.destroy();
  }
}

class LootDrop {
  constructor(scene, gx, gy, gold) {
    this.scene = scene;
    this.gx = gx;
    this.gy = gy;
    this.gold = gold;
    this.collected = false;

    this.sprite = scene.add.image(isoX(gx, gy), isoY(gx, gy) - 4, 'loot');
    this.sprite.setDepth(150);

    // Bobbing animation
    scene.tweens.add({
      targets: this.sprite,
      y: isoY(gx, gy) - 10,
      duration: 800,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Glow pulse
    scene.tweens.add({
      targets: this.sprite,
      scale: 1.3,
      duration: 600,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    scene.lootDrops.push(this);
  }

  checkCollect(player) {
    if (this.collected) return;
    const dx = player.gx - this.gx;
    const dy = player.gy - this.gy;
    if (dx * dx + dy * dy < 0.5) {
      this.collected = true;
      player.addGold(this.gold);
      const px = isoX(this.gx, this.gy);
      const py = isoY(this.gx, this.gy) - 20;
      const goldText = this.scene.add.text(px, py, `+${this.gold}g`, {
        fontFamily: 'Courier New', fontSize: '14px', color: '#ffaa00', fontStyle: 'bold',
      });
      goldText.setOrigin(0.5);
      goldText.setDepth(400);
      this.scene.tweens.add({
        targets: goldText,
        y: py - 24,
        alpha: 0,
        duration: 700,
        onComplete: () => { goldText.destroy(); this.sprite.destroy(); },
      });
      this.scene.lootDrops = this.scene.lootDrops.filter(l => l !== this);
    }
  }
}
