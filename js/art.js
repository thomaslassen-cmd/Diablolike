// Procedural sprite generation — retro-futurist placeholder art
// Palette: oxidized teal, rust orange, gunmetal, amber accents

const Art = (() => {
  // Retro-futurist palette
  const PALETTE = {
    bg:        0x05070d,
    floor:     0x141c28,
    floorAlt:  0x1a2332,
    floorLine: 0x0d131d,
    wall:      0x0a0f18,
    wallEdge:  0x2a3a4a,
    wallGlow:  0xff6600,
    player:    0x00d4aa,
    playerDark:0x008866,
    playerLite:0x88ffe0,
    enemy:     0xcc4400,
    enemyDark: 0x882200,
    enemyLite: 0xff8844,
    loot:      0xffaa00,
    lootGlow:  0xffcc44,
    blood:     0xaa2200,
  };

  function createTextures(scene) {
    // ── Floor tile (isometric diamond) ──────────────────────────────
    if (!scene.textures.exists('floor')) {
      const g = scene.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(PALETTE.floor, 1);
      g.beginPath();
      g.moveTo(32, 0); g.lineTo(64, 16); g.lineTo(32, 32); g.lineTo(0, 16);
      g.closePath(); g.fillPath();
      // Subtle inner grid detail
      g.lineStyle(1, PALETTE.floorLine, 0.5);
      g.beginPath();
      g.moveTo(32, 4); g.lineTo(56, 16); g.lineTo(32, 28); g.lineTo(8, 16);
      g.closePath(); g.strokePath();
      // Corner rivets
      g.fillStyle(PALETTE.floorAlt, 1);
      g.fillCircle(32, 2, 1.5);
      g.fillCircle(62, 16, 1.5);
      g.fillCircle(32, 30, 1.5);
      g.fillCircle(2, 16, 1.5);
      g.generateTexture('floor', 64, 32);
      g.destroy();
    }

    // ── Wall block (isometric cube) ─────────────────────────────────
    if (!scene.textures.exists('wall')) {
      const g = scene.make.graphics({ x: 0, y: 0 }, false);
      // Top face
      g.fillStyle(PALETTE.wallEdge, 1);
      g.beginPath();
      g.moveTo(32, 0); g.lineTo(64, 16); g.lineTo(32, 32); g.lineTo(0, 16);
      g.closePath(); g.fillPath();
      // Left face
      g.fillStyle(PALETTE.wall, 1);
      g.beginPath();
      g.moveTo(0, 16); g.lineTo(32, 32); g.lineTo(32, 64); g.lineTo(0, 48);
      g.closePath(); g.fillPath();
      // Right face
      g.fillStyle(0x0d141f, 1);
      g.beginPath();
      g.moveTo(64, 16); g.lineTo(32, 32); g.lineTo(32, 64); g.lineTo(64, 48);
      g.closePath(); g.fillPath();
      // Glowing edge accent (retro-futurist energy seam)
      g.lineStyle(2, PALETTE.wallGlow, 0.7);
      g.beginPath();
      g.moveTo(0, 16); g.lineTo(32, 32); g.lineTo(64, 16);
      g.strokePath();
      g.generateTexture('wall', 64, 64);
      g.destroy();
    }

    // ── Player: angular mech-unit ───────────────────────────────────
    if (!scene.textures.exists('player')) {
      const g = scene.make.graphics({ x: 0, y: 0 }, false);
      const cx = 16, cy = 20;
      // Shadow
      g.fillStyle(0x000000, 0.4);
      g.beginPath(); g.ellipse(cx, cy + 10, 10, 4, 0, 0, Math.PI * 2); g.fillPath();
      // Body — angular chrome plates
      g.fillStyle(PALETTE.playerDark, 1);
      g.beginPath();
      g.moveTo(cx, cy - 12); g.lineTo(cx + 8, cy - 4); g.lineTo(cx + 6, cy + 8);
      g.lineTo(cx - 6, cy + 8); g.lineTo(cx - 8, cy - 4);
      g.closePath(); g.fillPath();
      // Center core
      g.fillStyle(PALETTE.player, 1);
      g.beginPath();
      g.moveTo(cx, cy - 8); g.lineTo(cx + 4, cy - 2); g.lineTo(cx + 3, cy + 5);
      g.lineTo(cx - 3, cy + 5); g.lineTo(cx - 4, cy - 2);
      g.closePath(); g.fillPath();
      // Glowing core dot
      g.fillStyle(PALETTE.playerLite, 1);
      g.fillCircle(cx, cy, 2.5);
      // Shoulder pauldrons
      g.fillStyle(PALETTE.player, 1);
      g.fillTriangle(cx - 8, cy - 4, cx - 12, cy + 2, cx - 6, cy + 2);
      g.fillTriangle(cx + 8, cy - 4, cx + 12, cy + 2, cx + 6, cy + 2);
      // Visor slit
      g.fillStyle(PALETTE.playerLite, 1);
      g.fillRect(cx - 3, cy - 6, 6, 1.5);
      g.generateTexture('player', 32, 32);
      g.destroy();
    }

    // ── Enemy: rusted crawler ───────────────────────────────────────
    if (!scene.textures.exists('enemy')) {
      const g = scene.make.graphics({ x: 0, y: 0 }, false);
      const cx = 16, cy = 20;
      // Shadow
      g.fillStyle(0x000000, 0.4);
      g.beginPath(); g.ellipse(cx, cy + 10, 11, 4, 0, 0, Math.PI * 2); g.fillPath();
      // Body — jagged angular carapace
      g.fillStyle(PALETTE.enemyDark, 1);
      g.beginPath();
      g.moveTo(cx, cy - 14); g.lineTo(cx + 10, cy - 6); g.lineTo(cx + 8, cy + 8);
      g.lineTo(cx + 3, cy + 10); g.lineTo(cx - 3, cy + 10); g.lineTo(cx - 8, cy + 8);
      g.lineTo(cx - 10, cy - 6);
      g.closePath(); g.fillPath();
      // Inner core
      g.fillStyle(PALETTE.enemy, 1);
      g.beginPath();
      g.moveTo(cx, cy - 9); g.lineTo(cx + 6, cy - 3); g.lineTo(cx + 5, cy + 6);
      g.lineTo(cx - 5, cy + 6); g.lineTo(cx - 6, cy - 3);
      g.closePath(); g.fillPath();
      // Glowing eyes (multiple, menacing)
      g.fillStyle(PALETTE.enemyLite, 1);
      g.fillCircle(cx - 3, cy - 4, 1.5);
      g.fillCircle(cx + 3, cy - 4, 1.5);
      g.fillCircle(cx, cy - 7, 1);
      // Spikes
      g.fillStyle(PALETTE.enemyDark, 1);
      g.fillTriangle(cx - 10, cy - 6, cx - 14, cy - 2, cx - 8, cy);
      g.fillTriangle(cx + 10, cy - 6, cx + 14, cy - 2, cx + 8, cy);
      g.generateTexture('enemy', 32, 32);
      g.destroy();
    }

    // ── Loot drop: glowing canister ─────────────────────────────────
    if (!scene.textures.exists('loot')) {
      const g = scene.make.graphics({ x: 0, y: 0 }, false);
      const cx = 8, cy = 10;
      // Glow halo
      g.fillStyle(PALETTE.lootGlow, 0.15);
      g.fillCircle(cx, cy, 7);
      // Canister body
      g.fillStyle(PALETTE.loot, 1);
      g.fillRect(cx - 3, cy - 5, 6, 10);
      // Cap
      g.fillStyle(PALETTE.lootGlow, 1);
      g.fillRect(cx - 2, cy - 7, 4, 2);
      // Highlight
      g.fillStyle(0xffffff, 0.6);
      g.fillRect(cx - 2, cy - 4, 1, 6);
      g.generateTexture('loot', 16, 16);
      g.destroy();
    }

    // ── Slash effect ────────────────────────────────────────────────
    if (!scene.textures.exists('slash')) {
      const g = scene.make.graphics({ x: 0, y: 0 }, false);
      g.lineStyle(3, PALETTE.playerLite, 0.9);
      g.beginPath();
      g.arc(16, 16, 12, -Math.PI * 0.3, Math.PI * 0.3);
      g.strokePath();
      g.lineStyle(1, 0xffffff, 0.6);
      g.beginPath();
      g.arc(16, 16, 10, -Math.PI * 0.3, Math.PI * 0.3);
      g.strokePath();
      g.generateTexture('slash', 32, 32);
      g.destroy();
    }
  }

  return { createTextures, PALETTE };
})();
