import { Exhibit } from '../data/museumData';
import { sound } from '../audio/sound';
import { getArtifactSprite, getPaintingSprite } from '../engine/pixelArt';

type PowerUpKind = 'multi' | 'wide' | 'pierce' | 'shield';

interface Brick {
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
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
    const rows = this.exhibit.difficulty === 1 ? 4 : this.exhibit.difficulty === 2 ? 5 : 5;
    const padX = 42;
    const gap = 8;
    const brickW = (W - padX * 2 - gap * (cols - 1)) / cols;
    const brickH = 29;
    const startY = 64;

    const palette = ['#f43f5e', '#a855f7', '#3b82f6', '#06b6d4', '#f59e0b'];
    const tags = this.exhibit.corruptedTags;

    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        // Leave subtle architectural notches on harder levels for fun ricochets
        if (this.exhibit.difficulty === 3 && r === 2 && (c === 2 || c === 3)) {
          continue;
        }
        const armored =
          (this.exhibit.difficulty >= 2 && r === 0 && (c === 1 || c === 4)) ||
          (this.exhibit.difficulty === 3 && r === 1 && (c === 0 || c === 5));
        const hp = armored ? 2 : 1;
        this.bricks.push({
          x: padX + c * (brickW + gap),
          y: startY + r * (brickH + gap),
          w: brickW,
          h: brickH,
          hp,
          maxHp: hp,
          label: tags[(r * cols + c) % tags.length],
          color: armored ? '#e2e8f0' : palette[r % palette.length],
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

  /** Instant win shortcut for live demos (destroys remaining bricks with particles) */
  public forceWin() {
    if (this.finished) return;
    for (const br of this.bricks) {
      if (br.alive) {
        br.alive = false;
        this.score += 100;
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

  private update(dt: number) {
    if (this.finished) {
      this.updateParticles(dt);
      return;
    }

    const W = this.canvas.width;
    const H = this.canvas.height;

    // Keyboard paddle control
    const speed = 560;
    if (this.keys.left) this.paddleX -= speed * dt;
    if (this.keys.right) this.paddleX += speed * dt;

    // Power-up timers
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

    // Update bricks hit flash
    for (const br of this.bricks) {
      if (br.hitFlash > 0) br.hitFlash = Math.max(0, br.hitFlash - dt * 6);
    }

    // Update balls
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

      // Wall bounce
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

      // Bottom shield bounce
      if (this.shieldTimer > 0 && b.y + b.r >= H - 10 && b.vy > 0) {
        b.y = H - 10 - b.r;
        b.vy = -Math.abs(b.vy);
        sound.paddleHit();
      }

      // Paddle collision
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

      // Brick collisions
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
            br.alive = false;
            const gained = 100 * this.combo;
            this.score += gained;
            this.combo = Math.min(12, this.combo + 1);
            this.shake = 5;
            sound.brickHit(this.combo, true);
            this.spawnBrickExplosion(br, `+${gained}`);
            this.maybeDropPowerup(br);
          } else {
            this.score += 40;
            this.shake = 2.5;
            sound.brickHit(this.combo, false);
          }
          this.cb.onHudUpdate(this.score, this.combo, this.lives);
          if (this.pierceTimer <= 0) break;
        }
      }

      // Ball fell off bottom
      if (b.y - b.r > H + 10) {
        this.balls.splice(i, 1);
      }
    }

    // Lose life if no balls left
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

    // Update falling powerups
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

    // Check victory
    if (this.bricks.every((b) => !b.alive)) {
      this.finished = true;
      sound.victory();
      this.cb.onWin(this.score);
    }
  }

  private maybeDropPowerup(br: Brick) {
    if (Math.random() > 0.28) return;
    const pool: { kind: PowerUpKind; label: string; color: string }[] = [
      { kind: 'multi', label: 'CTRL+V', color: '#38bdf8' },
      { kind: 'wide', label: 'width:200%', color: '#34d399' },
      { kind: 'pierce', label: '!important', color: '#f59e0b' },
      { kind: 'shield', label: 'z-index:9999', color: '#c084fc' },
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
        const angles = [-0.55, 0.55];
        for (const a of angles) {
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
      color: '#fef08a',
      life: 0.75,
      maxLife: 0.75,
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

    // Subtle retro CRT horizontal scanlines
    ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
    for (let sy = 0; sy < H; sy += 4) {
      ctx.fillRect(0, sy, W, 2);
    }

    // Subtle browser window frame behind bricks (the "website page" being revealed!)
    const aliveCount = this.bricks.filter((b) => b.alive).length;
    const revealRatio = 1 - aliveCount / Math.max(1, this.bricks.length);

    ctx.save();
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = 'rgba(148,163,184,0.22)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.roundRect(24, 24, W - 48, 260, 12);
    ctx.fill();
    ctx.stroke();

    // Fake browser chrome dots
    ctx.fillStyle = '#f43f5e';
    ctx.beginPath();
    ctx.arc(42, 40, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f59e0b';
    ctx.beginPath();
    ctx.arc(57, 40, 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#22c55e';
    ctx.beginPath();
    ctx.arc(72, 40, 4.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = 'rgba(148,163,184,0.55)';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`https://chrono-musee.2046/oeuvres/${this.exhibit.id}`, 92, 44);

    // Revealed exhibit pixel-art & info underneath the bricks
    ctx.globalAlpha = 0.25 + revealRatio * 0.75;
    ctx.imageSmoothingEnabled = false;
    const artSprite =
      this.exhibit.display === 'pedestal'
        ? getArtifactSprite(this.exhibit.artifactKind)
        : getPaintingSprite(this.exhibit.artifactKind);
    const aw = this.exhibit.display === 'pedestal' ? 68 : 88;
    const ah = 66;
    ctx.drawImage(artSprite, Math.round(W * 0.5 - aw * 0.5), 86, aw, ah);

    ctx.textAlign = 'center';
    ctx.fillStyle = this.exhibit.accent;
    ctx.font = '700 13px "JetBrains Mono", monospace';
    ctx.fillText(`${this.exhibit.year} · ${this.exhibit.category.toUpperCase()}`, W * 0.5, 186);

    ctx.fillStyle = '#f8fafc';
    ctx.font = '700 22px "Space Grotesk", sans-serif';
    ctx.fillText(this.exhibit.title, W * 0.5, 218);

    ctx.fillStyle = '#cbd5e1';
    ctx.font = '400 13px "Space Grotesk", sans-serif';
    ctx.fillText(this.exhibit.subtitle, W * 0.5, 244);

    ctx.fillStyle = '#38bdf8';
    ctx.font = '600 11px "JetBrains Mono", monospace';
    ctx.fillText(`MÉMOIRE DÉFRAGMENTÉE : ${Math.round(revealRatio * 100)}%`, W * 0.5, 270);
    ctx.restore();

    // Draw corrupted web bricks
    for (const br of this.bricks) {
      if (!br.alive) continue;
      ctx.save();
      ctx.fillStyle = br.hitFlash > 0.2 ? '#ffffff' : br.color;
      ctx.beginPath();
      ctx.roundRect(br.x, br.y, br.w, br.h, 6);
      ctx.fill();

      // Inner dark code-badge styling
      ctx.fillStyle = 'rgba(9, 14, 29, 0.72)';
      ctx.beginPath();
      ctx.roundRect(br.x + 2, br.y + 2, br.w - 4, br.h - 4, 4);
      ctx.fill();

      // Left accent bar
      ctx.fillStyle = br.color;
      ctx.fillRect(br.x + 2, br.y + 2, 5, br.h - 4);

      // Crack lines if armored & damaged
      if (br.maxHp > 1 && br.hp === 1) {
        ctx.strokeStyle = '#fb7185';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(br.x + br.w * 0.25, br.y + 2);
        ctx.lineTo(br.x + br.w * 0.45, br.y + br.h * 0.55);
        ctx.lineTo(br.x + br.w * 0.7, br.y + br.h - 2);
        ctx.stroke();
      }

      ctx.fillStyle = '#f8fafc';
      ctx.font = '700 11px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(br.label, br.x + br.w * 0.5 + 2, br.y + br.h * 0.5);
      ctx.restore();
    }

    // Bottom z-index:9999 shield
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

    // Falling CSS/HTML powerups
    for (const pw of this.powerups) {
      ctx.save();
      ctx.fillStyle = '#0f172a';
      ctx.strokeStyle = pw.color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(pw.x - 42, pw.y - 11, 84, 22, 11);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = pw.color;
      ctx.font = '700 10px "JetBrains Mono", monospace';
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
    pGrad.addColorStop(0, '#38bdf8');
    pGrad.addColorStop(0.5, this.pierceTimer > 0 ? '#f59e0b' : '#f5b942');
    pGrad.addColorStop(1, '#38bdf8');
    ctx.fillStyle = pGrad;
    ctx.shadowColor = this.pierceTimer > 0 ? '#f59e0b' : '#38bdf8';
    ctx.shadowBlur = 14;
    ctx.beginPath();
    ctx.roundRect(
      this.paddleX - this.paddleW * 0.5,
      this.paddleY,
      this.paddleW,
      this.paddleH,
      7
    );
    ctx.fill();
    ctx.restore();

    // Balls + trails
    for (const b of this.balls) {
      for (let t = 0; t < b.trail.length; t++) {
        const pt = b.trail[t];
        const a = (t + 1) / (b.trail.length + 1);
        ctx.fillStyle =
          this.pierceTimer > 0
            ? `rgba(245, 158, 11, ${a * 0.45})`
            : `rgba(56, 189, 248, ${a * 0.35})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, b.r * a * 0.85, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.fillStyle = this.pierceTimer > 0 ? '#fde047' : '#ffffff';
      ctx.shadowColor = this.pierceTimer > 0 ? '#f59e0b' : '#38bdf8';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Hint when ball is stuck
    if (this.balls.some((b) => b.stuck)) {
      ctx.fillStyle = 'rgba(248, 250, 252, 0.85)';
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
        ctx.font = '700 14px "JetBrains Mono", monospace';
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
