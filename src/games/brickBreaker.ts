import { Exhibit } from '../data/museumData';
import { sound } from '../audio/sound';
import { getArtifactSprite, getPaintingSprite } from '../engine/pixelArt';

type PowerUpKind = 'multi' | 'wide' | 'pierce' | 'shield';
type BrickRole = 'obstacle' | 'material' | 'property' | 'eureka';

interface Brick {
  row: number;
  col: number;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  role: BrickRole;
  label: string;
  color: string;
  alive: boolean;
  hitFlash: number;
}

interface Ball {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  stuck: boolean;
  trail: { x: number; y: number }[];
}

interface PowerUp {
  x: number;
  y: number;
  vy: number;
  kind: PowerUpKind;
  label: string;
  color: string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  text?: string;
}

export interface BreakerCallbacks {
  onHudUpdate: (score: number, combo: number, lives: number) => void;
  onWin: (score: number) => void;
  onGameOver: (score: number) => void;
}

const ROLE_COLORS: Record<BrickRole, string> = {
  obstacle: '#e11d48',
  material: '#38bdf8',
  property: '#4da870',
  eureka: '#e8b04b',
};

export class BrickBreakerGame {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private exhibit: Exhibit;
  private cb: BreakerCallbacks;

  private rafId = 0;
  private lastTime = 0;
  private running = false;
  private finished = false;

  private bricks: Brick[] = [];
  private unlockedWords: string[] = [];
  private balls: Ball[] = [];
  private powerups: PowerUp[] = [];
  private particles: Particle[] = [];

  private paddleX = 380;
  private basePaddleW = 122;
  private paddleW = 122;
  private paddleH = 14;
  private paddleY = 432;

  private wideTimer = 0;
  private pierceTimer = 0;
  private shieldTimer = 0;

  private score = 0;
  private combo = 1;
  private lives = 3;
  private shake = 0;

  private keys = { left: false, right: false };

  private onMouseMoveBound: (e: MouseEvent) => void;
  private onMouseDownBound: () => void;
  private onTouchMoveBound: (e: TouchEvent) => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;

  constructor(canvas: HTMLCanvasElement, exhibit: Exhibit, cb: BreakerCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.exhibit = exhibit;
    this.cb = cb;

    this.onMouseMoveBound = this.handleMouseMove.bind(this);
    this.onMouseDownBound = this.launchStuckBalls.bind(this);
    this.onTouchMoveBound = this.handleTouchMove.bind(this);
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);

    this.initLevel();
  }

  private initLevel() {
    const W = this.canvas.width;
    this.bricks = [];
    this.unlockedWords = [];
    this.powerups = [];
    this.particles = [];
    this.score = 0;
    this.combo = 1;
    this.lives = 3;
    this.wideTimer = 0;
    this.pierceTimer = 0;
    this.shieldTimer = 0;
    this.paddleW = this.basePaddleW;
    this.paddleX = W * 0.5;
    this.finished = false;

    const cols = 6;
    const rows = this.exhibit.difficulty === 1 ? 4 : 5;
    const padX = 36;
    const gap = 8;
    const brickW = (W - padX * 2 - gap * (cols - 1)) / cols;
    const brickH = 29;
    const startY = 58;

    const obstacles = this.exhibit.obstacles;
    const materials = this.exhibit.materialWords;
    const properties = this.exhibit.propertyWords;

    const eurekaRow = Math.floor(rows / 2);
    const eurekaCol = Math.floor(cols / 2);

    let obsIdx = 0;
    let matIdx = 0;
    let propIdx = 0;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        let role: BrickRole;
        let label: string;
        let hp = 1;

        if (r === eurekaRow && c === eurekaCol) {
          role = 'eureka';
          label = this.exhibit.eurekaWord;
          hp = 1;
        } else if (r === 0) {
          role = 'obstacle';
          label = obstacles[obsIdx % obstacles.length];
          obsIdx++;
          hp = this.exhibit.difficulty >= 2 && (c === 1 || c === 4) ? 2 : 1;
        } else if (r === 1) {
          role = 'material';
          label = materials[matIdx % materials.length];
          matIdx++;
          hp = this.exhibit.difficulty === 3 && (c === 0 || c === 5) ? 2 : 1;
        } else {
          role = 'property';
          label = properties[propIdx % properties.length];
          propIdx++;
          hp = 1;
        }

        const color =
          role === 'property' && r % 2 === 1 ? '#b47ef0' : ROLE_COLORS[role];

        this.bricks.push({
          row: r,
          col: c,
          x: padX + c * (brickW + gap),
          y: startY + r * (brickH + gap),
          w: brickW,
          h: brickH,
          hp,
          maxHp: hp,
          role,
          label,
          color,
          alive: true,
          hitFlash: 0,
        });
      }
    }

    this.resetBall();
    this.cb.onHudUpdate(this.score, this.combo, this.lives);
  }

  private resetBall() {
    this.balls = [
      {
        x: this.paddleX,
        y: this.paddleY - 12,
        vx: (Math.random() > 0.5 ? 1 : -1) * 230,
        vy: -360,
        r: 8,
        stuck: true,
        trail: [],
      },
    ];
  }

  public start() {
    if (this.running) return;
    this.running = true;
    this.canvas.addEventListener('mousemove', this.onMouseMoveBound);
    this.canvas.addEventListener('mousedown', this.onMouseDownBound);
    this.canvas.addEventListener('touchmove', this.onTouchMoveBound, { passive: false });
    this.canvas.addEventListener('touchstart', this.onMouseDownBound, { passive: true });
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);

    this.lastTime = performance.now();
    const tick = (now: number) => {
      if (!this.running) return;
      const dt = Math.min(0.033, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  public destroy() {
    this.running = false;
    cancelAnimationFrame(this.rafId);
    this.canvas.removeEventListener('mousemove', this.onMouseMoveBound);
    this.canvas.removeEventListener('mousedown', this.onMouseDownBound);
    this.canvas.removeEventListener('touchmove', this.onTouchMoveBound);
    this.canvas.removeEventListener('touchstart', this.onMouseDownBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
  }

  public restart() {
    this.initLevel();
  }

  public forceWin() {
    if (this.finished) return;
    for (const br of this.bricks) {
      if (br.alive) {
        br.alive = false;
        this.score += 100;
        if (br.role !== 'obstacle' && !this.unlockedWords.includes(br.label)) {
          this.unlockedWords.push(br.label);
        }
        this.spawnBrickExplosion(br, '+100');
      }
    }
    this.shake = 6;
    this.finished = true;
    this.cb.onHudUpdate(this.score, this.combo, this.lives);
    sound.victory();
    this.cb.onWin(this.score);
  }

  private handleMouseMove(e: MouseEvent) {
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const x = (e.clientX - rect.left) * scaleX;
    this.paddleX = Math.max(
      this.paddleW * 0.5 + 8,
      Math.min(this.canvas.width - this.paddleW * 0.5 - 8, x)
    );
  }

  private handleTouchMove(e: TouchEvent) {
    if (e.touches.length === 0) return;
    e.preventDefault();
    const rect = this.canvas.getBoundingClientRect();
    const scaleX = this.canvas.width / rect.width;
    const x = (e.touches[0].clientX - rect.left) * scaleX;
    this.paddleX = Math.max(
      this.paddleW * 0.5 + 8,
      Math.min(this.canvas.width - this.paddleW * 0.5 - 8, x)
    );
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'Q' || e.key === 'a' || e.key === 'A') {
      this.keys.left = true;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.keys.right = true;
    }
    if (e.key === ' ') {
      e.preventDefault();
      this.launchStuckBalls();
    }
    if (e.key === 'k' || e.key === 'K' || e.key === 'F9') {
      e.preventDefault();
      this.forceWin();
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'Q' || e.key === 'a' || e.key === 'A') {
      this.keys.left = false;
    }
    if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      this.keys.right = false;
    }
  }

  private launchStuckBalls() {
    if (this.finished) return;
    for (const b of this.balls) {
      if (b.stuck) {
        b.stuck = false;
        sound.paddleHit();
      }
    }
  }

  private destroyBrick(br: Brick, fromEureka = false) {
    if (!br.alive) return;
    br.alive = false;
    const gained = (br.role === 'eureka' ? 250 : br.role === 'obstacle' ? 150 : 100) * this.combo;
    this.score += gained;
    this.combo = Math.min(12, this.combo + 1);
    this.shake = br.role === 'eureka' ? 9 : 5;

    if (br.role !== 'obstacle' && !this.unlockedWords.includes(br.label)) {
      this.unlockedWords.push(br.label);
    }

    const popup =
      br.role === 'eureka'
        ? 'EUREKA !'
        : br.role === 'obstacle'
          ? 'OBSTACLE BRISÉ'
          : `+${gained}`;

    this.spawnBrickExplosion(br, popup);
    if (!fromEureka) {
      sound.brickHit(this.combo, true);
      this.maybeDropPowerup(br);
    }

    // Eureka brick triggers a cross shockwave breaking neighboring bricks!
    if (br.role === 'eureka') {
      sound.powerup();
      for (const other of this.bricks) {
        if (!other.alive) continue;
        const dist = Math.abs(other.row - br.row) + Math.abs(other.col - br.col);
        if (dist === 1) {
          this.destroyBrick(other, true);
        }
      }
    }
  }

  private update(dt: number) {
    if (this.finished) {
      this.updateParticles(dt);
      return;
    }

    const W = this.canvas.width;
    const H = this.canvas.height;

    const speed = 560;
    if (this.keys.left) this.paddleX -= speed * dt;
    if (this.keys.right) this.paddleX += speed * dt;

    if (this.wideTimer > 0) {
      this.wideTimer = Math.max(0, this.wideTimer - dt);
      this.paddleW = this.basePaddleW * 1.58;
    } else {
      this.paddleW = this.basePaddleW;
    }
    if (this.pierceTimer > 0) this.pierceTimer = Math.max(0, this.pierceTimer - dt);
    if (this.shieldTimer > 0) this.shieldTimer = Math.max(0, this.shieldTimer - dt);
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 28);

    this.paddleX = Math.max(
      this.paddleW * 0.5 + 8,
      Math.min(W - this.paddleW * 0.5 - 8, this.paddleX)
    );

    for (const br of this.bricks) {
      if (br.hitFlash > 0) br.hitFlash = Math.max(0, br.hitFlash - dt * 6);
    }

    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      if (b.stuck) {
        b.x = this.paddleX;
        b.y = this.paddleY - b.r - 2;
        continue;
      }

      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 9) b.trail.shift();

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x - b.r < 8) {
        b.x = 8 + b.r;
        b.vx = Math.abs(b.vx);
        sound.wallHit();
      } else if (b.x + b.r > W - 8) {
        b.x = W - 8 - b.r;
        b.vx = -Math.abs(b.vx);
        sound.wallHit();
      }
      if (b.y - b.r < 8) {
        b.y = 8 + b.r;
        b.vy = Math.abs(b.vy);
        sound.wallHit();
      }

      if (this.shieldTimer > 0 && b.y + b.r >= H - 10 && b.vy > 0) {
        b.y = H - 10 - b.r;
        b.vy = -Math.abs(b.vy);
        sound.paddleHit();
      }

      const pLeft = this.paddleX - this.paddleW * 0.5;
      const pRight = this.paddleX + this.paddleW * 0.5;
      if (
        b.vy > 0 &&
        b.y + b.r >= this.paddleY &&
        b.y - b.r <= this.paddleY + this.paddleH &&
        b.x >= pLeft - b.r &&
        b.x <= pRight + b.r
      ) {
        const hitRatio = (b.x - this.paddleX) / (this.paddleW * 0.5);
        const speedMag = Math.min(540, Math.max(410, Math.hypot(b.vx, b.vy) * 1.015));
        const angle = hitRatio * 1.08;
        b.vx = Math.sin(angle) * speedMag;
        b.vy = -Math.cos(angle) * speedMag;
        b.y = this.paddleY - b.r - 1;
        this.combo = 1;
        this.cb.onHudUpdate(this.score, this.combo, this.lives);
        sound.paddleHit();
      }

      for (const br of this.bricks) {
        if (!br.alive) continue;
        const closestX = Math.max(br.x, Math.min(b.x, br.x + br.w));
        const closestY = Math.max(br.y, Math.min(b.y, br.y + br.h));
        const dx = b.x - closestX;
        const dy = b.y - closestY;
        if (dx * dx + dy * dy <= b.r * b.r) {
          if (this.pierceTimer <= 0) {
            const overlapX = br.w * 0.5 - Math.abs(b.x - (br.x + br.w * 0.5));
            const overlapY = br.h * 0.5 - Math.abs(b.y - (br.y + br.h * 0.5));
            if (overlapX < overlapY) {
              b.vx = -b.vx;
            } else {
              b.vy = -b.vy;
            }
          }

          br.hp -= this.pierceTimer > 0 ? 2 : 1;
          br.hitFlash = 1;
          if (br.hp <= 0) {
            this.destroyBrick(br, false);
          } else {
            this.score += 40;
            this.shake = 2.5;
            sound.brickHit(this.combo, false);
          }
          this.cb.onHudUpdate(this.score, this.combo, this.lives);
          if (this.pierceTimer <= 0) break;
        }
      }

      if (b.y - b.r > H + 10) {
        this.balls.splice(i, 1);
      }
    }

    if (this.balls.length === 0) {
      this.lives -= 1;
      this.combo = 1;
      this.cb.onHudUpdate(this.score, this.combo, this.lives);
      sound.loseLife();
      if (this.lives <= 0) {
        this.finished = true;
        this.cb.onGameOver(this.score);
        return;
      }
      this.resetBall();
    }

    for (let i = this.powerups.length - 1; i >= 0; i--) {
      const pw = this.powerups[i];
      pw.y += pw.vy * dt;
      const pLeft = this.paddleX - this.paddleW * 0.5;
      const pRight = this.paddleX + this.paddleW * 0.5;
      if (
        pw.y + 12 >= this.paddleY &&
        pw.y - 12 <= this.paddleY + this.paddleH &&
        pw.x >= pLeft - 24 &&
        pw.x <= pRight + 24
      ) {
        this.applyPowerup(pw.kind);
        this.powerups.splice(i, 1);
        continue;
      }
      if (pw.y > H + 30) {
        this.powerups.splice(i, 1);
      }
    }

    this.updateParticles(dt);

    if (this.bricks.every((b) => !b.alive)) {
      this.finished = true;
      sound.victory();
      this.cb.onWin(this.score);
    }
  }

  private maybeDropPowerup(br: Brick) {
    const chance = br.role === 'obstacle' ? 0.42 : 0.24;
    if (Math.random() > chance) return;
    const pool: { kind: PowerUpKind; label: string; color: string }[] = [
      { kind: 'multi', label: 'MULTI-BALLE', color: '#38bdf8' },
      { kind: 'wide', label: 'RAQUETTE XL', color: '#4da870' },
      { kind: 'pierce', label: 'PERFORANTE', color: '#e8b04b' },
      { kind: 'shield', label: 'BOUCLIER', color: '#c084fc' },
    ];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    this.powerups.push({
      x: br.x + br.w * 0.5,
      y: br.y + br.h * 0.5,
      vy: 145,
      ...pick,
    });
  }

  private applyPowerup(kind: PowerUpKind) {
    sound.powerup();
    if (kind === 'multi') {
      const src = this.balls[0];
      if (src) {
        const sp = Math.hypot(src.vx, src.vy) || 420;
        for (const a of [-0.55, 0.55]) {
          if (this.balls.length >= 6) break;
          this.balls.push({
            x: src.x,
            y: src.y,
            vx: Math.sin(a) * sp,
            vy: -Math.abs(Math.cos(a) * sp),
            r: src.r,
            stuck: false,
            trail: [],
          });
        }
      }
    } else if (kind === 'wide') {
      this.wideTimer = 10;
    } else if (kind === 'pierce') {
      this.pierceTimer = 6;
    } else if (kind === 'shield') {
      this.shieldTimer = 12;
    }
  }

  private spawnBrickExplosion(br: Brick, scoreText: string) {
    const cx = br.x + br.w * 0.5;
    const cy = br.y + br.h * 0.5;
    for (let i = 0; i < 11; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 70 + Math.random() * 190;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 40,
        size: 3 + Math.random() * 4,
        color: br.color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
      });
    }
    this.particles.push({
      x: cx,
      y: cy,
      vx: 0,
      vy: -55,
      size: 12,
      color: br.role === 'eureka' ? '#ffe07d' : '#fef08a',
      life: 0.8,
      maxLife: 0.8,
      text: scoreText,
    });
  }

  private updateParticles(dt: number) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (!p.text) p.vy += 320 * dt;
      p.life -= dt;
      if (p.life <= 0) this.particles.splice(i, 1);
    }
  }

  private render() {
    const ctx = this.ctx;
    const W = this.canvas.width;
    const H = this.canvas.height;

    ctx.save();
    if (this.shake > 0.2) {
      ctx.translate((Math.random() - 0.5) * this.shake * 2, (Math.random() - 0.5) * this.shake * 2);
    }

    // Background retro arcade CRT arena
    ctx.fillStyle = '#140f20';
    ctx.fillRect(0, 0, W, H);

    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    for (let sy = 0; sy < H; sy += 4) {
      ctx.fillRect(0, sy, W, 2);
    }

    // Museum dossier backdrop revealed behind the property bricks
    const aliveCount = this.bricks.filter((b) => b.alive).length;
    const revealRatio = 1 - aliveCount / Math.max(1, this.bricks.length);

    ctx.save();
    ctx.fillStyle = '#1d1629';
    ctx.strokeStyle = 'rgba(232, 176, 75, 0.32)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(22, 18, W - 44, 286, 8);
    ctx.fill();
    ctx.stroke();

    // Top inventory header inside card
    ctx.fillStyle = 'rgba(232, 176, 75, 0.72)';
    ctx.font = '700 10.5px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`DOSSIER MUSÉAL · ${this.exhibit.inventoryNo}`, 36, 38);
    ctx.textAlign = 'right';
    ctx.fillStyle = '#63c5ea';
    ctx.fillText(`RECONSTITUTION : ${Math.round(revealRatio * 100)}%`, W - 36, 38);

    // Revealed exhibit pixel-art & title underneath the bricks
    ctx.globalAlpha = 0.22 + revealRatio * 0.78;
    ctx.imageSmoothingEnabled = false;
    const artSprite =
      this.exhibit.display === 'pedestal'
        ? getArtifactSprite(this.exhibit.artifactKind)
        : getPaintingSprite(this.exhibit.artifactKind);
    const aw = this.exhibit.display === 'pedestal' ? 66 : 86;
    const ah = 64;
    ctx.drawImage(artSprite, Math.round(W * 0.5 - aw * 0.5), 92, aw, ah);

    ctx.textAlign = 'center';
    ctx.fillStyle = this.exhibit.accent;
    ctx.font = '700 12px "JetBrains Mono", monospace';
    ctx.fillText(`${this.exhibit.year} · ${this.exhibit.category.toUpperCase()}`, W * 0.5, 180);

    ctx.fillStyle = '#fdf8ea';
    ctx.font = '700 21px "Space Grotesk", sans-serif';
    ctx.fillText(this.exhibit.title, W * 0.5, 210);

    ctx.fillStyle = '#c8bdd4';
    ctx.font = '400 12.5px "Space Grotesk", sans-serif';
    ctx.fillText(this.exhibit.subtitle, W * 0.5, 234);

    // Live unlocked properties ribbon at bottom of dossier card
    ctx.globalAlpha = 0.92;
    const recent = this.unlockedWords.slice(-6);
    if (recent.length > 0) {
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      const tagLine = recent.map((w) => `[${w}]`).join('  ');
      ctx.fillStyle = '#e8b04b';
      ctx.fillText(`PROPRIÉTÉS LIBÉRÉES : ${tagLine}`, W * 0.5, 286);
    } else {
      ctx.font = '600 10.5px "JetBrains Mono", monospace';
      ctx.fillStyle = 'rgba(200, 189, 212, 0.55)';
      ctx.fillText('BRISEZ LES OBSTACLES ET LIBÉREZ LES PROPRIÉTÉS DE CETTE ŒUVRE', W * 0.5, 286);
    }
    ctx.restore();

    // Draw exhibit-property bricks
    for (const br of this.bricks) {
      if (!br.alive) continue;
      ctx.save();
      ctx.fillStyle = br.hitFlash > 0.2 ? '#ffffff' : br.color;
      ctx.fillRect(br.x, br.y, br.w, br.h);

      // Inner retro dark plate
      ctx.fillStyle =
        br.role === 'eureka' ? 'rgba(42, 29, 10, 0.85)' : 'rgba(18, 13, 28, 0.82)';
      ctx.fillRect(br.x + 2, br.y + 2, br.w - 4, br.h - 4);

      // Left role strip (and gold frame for Eureka breakthrough brick)
      ctx.fillStyle = br.color;
      ctx.fillRect(br.x + 2, br.y + 2, 5, br.h - 4);
      if (br.role === 'eureka') {
        ctx.strokeStyle = '#ffe07d';
        ctx.lineWidth = 2;
        ctx.strokeRect(br.x + 1, br.y + 1, br.w - 2, br.h - 2);
      }

      // Crack lines if 2-HP obstacle/material is damaged
      if (br.maxHp > 1 && br.hp === 1) {
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(br.x + br.w * 0.25, br.y + 2);
        ctx.lineTo(br.x + br.w * 0.45, br.y + br.h * 0.55);
        ctx.lineTo(br.x + br.w * 0.72, br.y + br.h - 2);
        ctx.stroke();
      }

      ctx.fillStyle = br.role === 'eureka' ? '#ffe07d' : '#fdf8ea';
      ctx.font = '700 10.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(br.label, br.x + br.w * 0.5 + 2, br.y + br.h * 0.5);
      ctx.restore();
    }

    // Bottom shield
    if (this.shieldTimer > 0) {
      ctx.save();
      ctx.strokeStyle = '#c084fc';
      ctx.lineWidth = 5;
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(14, H - 8);
      ctx.lineTo(W - 14, H - 8);
      ctx.stroke();
      ctx.restore();
    }

    // Falling powerups
    for (const pw of this.powerups) {
      ctx.save();
      ctx.fillStyle = '#181224';
      ctx.strokeStyle = pw.color;
      ctx.lineWidth = 2;
      ctx.fillRect(pw.x - 44, pw.y - 11, 88, 22);
      ctx.strokeRect(pw.x - 44, pw.y - 11, 88, 22);
      ctx.fillStyle = pw.color;
      ctx.font = '700 9.5px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(pw.label, pw.x, pw.y);
      ctx.restore();
    }

    // Paddle
    ctx.save();
    const pGrad = ctx.createLinearGradient(
      this.paddleX - this.paddleW * 0.5,
      this.paddleY,
      this.paddleX + this.paddleW * 0.5,
      this.paddleY
    );
    pGrad.addColorStop(0, '#63c5ea');
    pGrad.addColorStop(0.5, this.pierceTimer > 0 ? '#f59e0b' : '#e8b04b');
    pGrad.addColorStop(1, '#63c5ea');
    ctx.fillStyle = pGrad;
    ctx.shadowColor = this.pierceTimer > 0 ? '#f59e0b' : '#63c5ea';
    ctx.shadowBlur = 12;
    ctx.fillRect(
      this.paddleX - this.paddleW * 0.5,
      this.paddleY,
      this.paddleW,
      this.paddleH
    );
    ctx.restore();

    // Balls + trails
    for (const b of this.balls) {
      for (let t = 0; t < b.trail.length; t++) {
        const pt = b.trail[t];
        const a = (t + 1) / (b.trail.length + 1);
        ctx.fillStyle =
          this.pierceTimer > 0
            ? `rgba(232, 176, 75, ${a * 0.45})`
            : `rgba(99, 197, 234, ${a * 0.35})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, b.r * a * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.fillStyle = this.pierceTimer > 0 ? '#ffe07d' : '#fdf8ea';
      ctx.shadowColor = this.pierceTimer > 0 ? '#e8b04b' : '#63c5ea';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.balls.some((b) => b.stuck)) {
      ctx.fillStyle = 'rgba(253, 248, 234, 0.88)';
      ctx.font = '600 13px "Space Grotesk", sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Cliquez ou appuyez sur ESPACE pour lancer la balle !', W * 0.5, 368);
    }

    // Particles
    for (const p of this.particles) {
      const a = Math.max(0, p.life / p.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.fillStyle = p.color;
      if (p.text) {
        ctx.font = '700 13px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(p.text, p.x, p.y);
      } else {
        ctx.fillRect(p.x - p.size * 0.5, p.y - p.size * 0.5, p.size, p.size);
      }
      ctx.restore();
    }

    ctx.restore();
  }
}
