// Procedural isometric dungeon generation — room & corridor
// Grid is logical (top-down); rendered isometrically.

class Dungeon {
  constructor(cols = 48, rows = 48) {
    this.cols = cols;
    this.rows = rows;
    // 0 = void, 1 = floor, 2 = wall
    this.grid = Array.from({ length: rows }, () => Array(cols).fill(0));
    this.rooms = [];
  }

  generate() {
    this.grid = Array.from({ length: this.rows }, () => Array(this.cols).fill(0));
    this.rooms = [];

    const numRooms = 8 + Math.floor(Math.random() * 5);
    const maxAttempts = 60;

    for (let attempt = 0; attempt < maxAttempts && this.rooms.length < numRooms; attempt++) {
      const w = 5 + Math.floor(Math.random() * 6);
      const h = 5 + Math.floor(Math.random() * 6);
      const x = 2 + Math.floor(Math.random() * (this.cols - w - 4));
      const y = 2 + Math.floor(Math.random() * (this.rows - h - 4));
      const room = { x, y, w, h, cx: x + Math.floor(w / 2), cy: y + Math.floor(h / 2) };

      // Check overlap with existing rooms (with 2-tile buffer)
      const overlaps = this.rooms.some(r =>
        x < r.x + r.w + 2 && x + w + 2 > r.x &&
        y < r.y + r.h + 2 && y + h + 2 > r.y
      );
      if (overlaps) continue;

      this.rooms.push(room);
      this._carveRoom(room);

      // Connect to previous room
      if (this.rooms.length > 1) {
        const prev = this.rooms[this.rooms.length - 2];
        this._carveCorridor(prev.cx, prev.cy, room.cx, room.cy);
      }
    }

    // Wall pass: any void tile adjacent to floor becomes wall
    const walls = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (this.grid[y][x] === 0 && this._hasFloorNeighbor(x, y)) {
          walls.push({ x, y });
        }
      }
    }
    for (const { x, y } of walls) this.grid[y][x] = 2;

    return this;
  }

  _carveRoom(room) {
    for (let y = room.y; y < room.y + room.h; y++) {
      for (let x = room.x; x < room.x + room.w; x++) {
        this.grid[y][x] = 1;
      }
    }
  }

  _carveCorridor(x1, y1, x2, y2) {
    // L-shaped corridor: horizontal then vertical (randomized order)
    if (Math.random() < 0.5) {
      this._hCorridor(x1, x2, y1);
      this._vCorridor(y1, y2, x2);
    } else {
      this._vCorridor(y1, y2, x1);
      this._hCorridor(x1, x2, y2);
    }
  }

  _hCorridor(x1, x2, y) {
    const [a, b] = x1 < x2 ? [x1, x2] : [x2, x1];
    for (let x = a; x <= b; x++) {
      if (this.grid[y] && this.grid[y][x] === 0) this.grid[y][x] = 1;
    }
  }

  _vCorridor(y1, y2, x) {
    const [a, b] = y1 < y2 ? [y1, y2] : [y2, y1];
    for (let y = a; y <= b; y++) {
      if (this.grid[y] && this.grid[y][x] === 0) this.grid[y][x] = 1;
    }
  }

  _hasFloorNeighbor(x, y) {
    for (let dy = -1; dy <= 1; dy++) {
      for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (ny >= 0 && ny < this.rows && nx >= 0 && nx < this.cols && this.grid[ny][nx] === 1) {
          return true;
        }
      }
    }
    return false;
  }

  isWalkable(x, y) {
    return y >= 0 && y < this.rows && x >= 0 && x < this.cols && this.grid[y][x] === 1;
  }

  getFloorTiles() {
    const tiles = [];
    for (let y = 0; y < this.rows; y++) {
      for (let x = 0; x < this.cols; x++) {
        if (this.grid[y][x] === 1) tiles.push({ x, y });
      }
    }
    return tiles;
  }

  getRandomFloorTile() {
    const floors = this.getFloorTiles();
    return floors[Math.floor(Math.random() * floors.length)];
  }

  // Isometric conversion: logical (x,y) → screen (px,py)
  static isoX(x, y) { return (x - y) * 32; }
  static isoY(x, y) { return (x + y) * 16; }
}
