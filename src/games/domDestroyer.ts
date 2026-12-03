import { sound } from '../audio/sound';

interface DomBrick {
  el: HTMLElement | null;
  x: number;
  y: number;
  w: number;
  h: number;
  hp: number;
  maxHp: number;
  label: string;
  tag: string;
  color: string;
  alive: boolean;
  flash: number;
}

interface DestroyBall {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  trail: { x: number; y: number }[];
}

interface Debris {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  color: string;
  life: number;
  maxLife: number;
  tag?: string;
}

export interface DomDestroyCallbacks {
  onStats: (percent: number, score: number, message: string) => void;
}

/**
 * MODE CASSE-SITE TOTAL :
 * Scans real visible DOM elements ([data-breakable]) at their exact screen coordinates
 * and turns the actual website UI into a playable full-screen brick-breaker!
 */
export class DomDestroyerMode {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private cb: DomDestroyCallbacks;

  private active = false;
  private rafId = 0;
  private lastTime = 0;

  private bricks: DomBrick[] = [];
  private balls: DestroyBall[] = [];
  private debris: Debris[] = [];
  private touchedElements: HTMLElement[] = [];

  private paddleX = 0;
  private paddleW = 160;
  private paddleH = 16;
  private paddleY = 0;
  private score = 0;
  private combo = 1;
  private keys = { left: false, right: false };

  private onMouseMoveBound: (e: MouseEvent) => void;
  private onMouseDownBound: () => void;
  private onTouchMoveBound: (e: TouchEvent) => void;
  private onKeyDownBound: (e: KeyboardEvent) => void;
  private onKeyUpBound: (e: KeyboardEvent) => void;
  private onResizeBound: () => void;

  constructor(canvas: HTMLCanvasElement, cb: DomDestroyCallbacks) {
    this.canvas = canvas;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('2D context unavailable');
    this.ctx = ctx;
    this.cb = cb;

    this.onMouseMoveBound = this.handleMouseMove.bind(this);
    this.onMouseDownBound = this.handleClickSpawn.bind(this);
    this.onTouchMoveBound = this.handleTouchMove.bind(this);
    this.onKeyDownBound = this.handleKeyDown.bind(this);
    this.onKeyUpBound = this.handleKeyUp.bind(this);
    this.onResizeBound = this.resize.bind(this);
  }

  public isActive(): boolean {
    return this.active;
  }

  public start() {
    if (this.active) return;
    this.active = true;
    this.score = 0;
    this.combo = 1;
    this.debris = [];
    this.bricks = [];
    this.touchedElements = [];

    this.resize();
    this.scanRealDomElements();
    this.spawnInitialBalls();

    this.canvas.classList.remove('hidden');
    window.addEventListener('mousemove', this.onMouseMoveBound);
    this.canvas.addEventListener('mousedown', this.onMouseDownBound);
    window.addEventListener('touchmove', this.onTouchMoveBound, { passive: false });
    window.addEventListener('keydown', this.onKeyDownBound);
    window.addEventListener('keyup', this.onKeyUpBound);
    window.addEventListener('resize', this.onResizeBound);

    this.cb.onStats(0, 0, 'Bougez la souris et cliquez pour ajouter une balle !');
    sound.powerup();

    this.lastTime = performance.now();
    const loop = (now: number) => {
      if (!this.active) return;
      const dt = Math.min(0.033, (now - this.lastTime) / 1000);
      this.lastTime = now;
      this.update(dt);
      this.render();
      this.rafId = requestAnimationFrame(loop);
    };
    this.rafId = requestAnimationFrame(loop);
  }

  public stopAndRepair() {
    if (!this.active) return;
    this.active = false;
    cancelAnimationFrame(this.rafId);

    this.canvas.classList.add('hidden');
    window.removeEventListener('mousemove', this.onMouseMoveBound);
    this.canvas.removeEventListener('mousedown', this.onMouseDownBound);
    window.removeEventListener('touchmove', this.onTouchMoveBound);
    window.removeEventListener('keydown', this.onKeyDownBound);
    window.removeEventListener('keyup', this.onKeyUpBound);
    window.removeEventListener('resize', this.onResizeBound);

    // Restore every shattered real DOM element with springy pop-back!
    for (const el of this.touchedElements) {
      el.classList.remove('dom-cracked', 'dom-shattered');
      el.classList.add('dom-restored');
      window.setTimeout(() => el.classList.remove('dom-restored'), 600);
    }
    this.touchedElements = [];
    sound.repair();
  }

  private resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    this.paddleY = this.canvas.height - 46;
    if (this.paddleX === 0) this.paddleX = this.canvas.width * 0.5;
  }

  private scanRealDomElements() {
    const candidates = Array.from(
      document.querySelectorAll<HTMLElement>('[data-breakable]')
    );
    const palette = ['#f43f5e', '#fb923c', '#f59e0b', '#38bdf8', '#a855f7', '#34d399'];

    // Prefer leaf breakables so we break individual buttons/cards rather than only one giant wrapper
    const leafElements = candidates.filter((el) => {
      const hasBreakableChild = el.querySelector('[data-breakable]') !== null;
      return !hasBreakableChild;
    });

    leafElements.forEach((el, idx) => {
      const r = el.getBoundingClientRect();
      if (r.width < 12 || r.height < 12) return;
      if (r.bottom < 0 || r.top > window.innerHeight - 90) return;

      const text = (el.innerText || el.dataset.breakable || el.tagName)
        .replace(/\s+/g, ' ')
        .trim()
        .slice(0, 26);

      const big = r.width * r.height > 14000;
      this.touchedElements.push(el);
      this.bricks.push({
        el,
        x: r.left,
        y: r.top,
        w: r.width,
        h: r.height,
        hp: big ? 2 : 1,
        maxHp: big ? 2 : 1,
        label: text || el.tagName.toLowerCase(),
        tag: `<${el.tagName.toLowerCase()}>`,
        color: palette[idx % palette.length],
        alive: true,
        flash: 0,
      });
    });

    // Add a fun mid-screen cluster of floating "HTML/CSS" site blocks so there's always juicy action in the center!
    const centerTags = [
      '<section class="musee">',
      'display: flex;',
      'z-index: 999;',
      'npm run build',
      '404 Not Found',
      '<canvas id="iso">',
      'position: absolute;',
      'git push --force',
    ];
    const cols = 4;
    const bw = Math.min(155, (this.canvas.width - 140) / cols);
    const bh = 32;
    const totalW = cols * bw + (cols - 1) * 12;
    const startX = (this.canvas.width - totalW) * 0.5;
    const startY = Math.max(150, this.canvas.height * 0.27);

    centerTags.forEach((lbl, i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      this.bricks.push({
        el: null,
        x: startX + c * (bw + 12),
        y: startY + r * (bh + 12),
        w: bw,
        h: bh,
        hp: 1,
        maxHp: 1,
        label: lbl,
        tag: lbl.startsWith('<') ? lbl : '<code>',
        color: palette[(i + 2) % palette.length],
        alive: true,
        flash: 0,
      });
    });
  }

  private spawnInitialBalls() {
    const cx = this.canvas.width * 0.5;
    const cy = this.paddleY - 18;
    this.balls = [
      { x: cx - 18, y: cy, vx: -270, vy: -460, r: 10, trail: [] },
      { x: cx + 18, y: cy, vx: 290, vy: -440, r: 10, trail: [] },
    ];
  }

  private handleClickSpawn() {
    if (!this.active) return;
    if (this.balls.length < 5) {
      this.balls.push({
        x: this.paddleX,
        y: this.paddleY - 16,
        vx: (Math.random() - 0.5) * 380,
        vy: -490,
        r: 10,
        trail: [],
      });
      sound.paddleHit();
    }
  }

  private handleMouseMove(e: MouseEvent) {
    this.paddleX = Math.max(
      this.paddleW * 0.5 + 10,
      Math.min(this.canvas.width - this.paddleW * 0.5 - 10, e.clientX)
    );
  }

  private handleTouchMove(e: TouchEvent) {
    if (e.touches.length === 0) return;
    e.preventDefault();
    this.paddleX = Math.max(
      this.paddleW * 0.5 + 10,
      Math.min(this.canvas.width - this.paddleW * 0.5 - 10, e.touches[0].clientX)
    );
  }

  private handleKeyDown(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'a') this.keys.left = true;
    if (e.key === 'ArrowRight' || e.key === 'd') this.keys.right = true;
    if (e.key === ' ') {
      e.preventDefault();
      this.handleClickSpawn();
    }
  }

  private handleKeyUp(e: KeyboardEvent) {
    if (e.key === 'ArrowLeft' || e.key === 'q' || e.key === 'a') this.keys.left = false;
    if (e.key === 'ArrowRight' || e.key === 'd') this.keys.right = false;
  }

  private update(dt: number) {
    const W = this.canvas.width;
    const H = this.canvas.height;

    if (this.keys.left) this.paddleX -= 760 * dt;
    if (this.keys.right) this.paddleX += 760 * dt;
    this.paddleX = Math.max(
      this.paddleW * 0.5 + 10,
      Math.min(W - this.paddleW * 0.5 - 10, this.paddleX)
    );

    for (const br of this.bricks) {
      if (br.flash > 0) br.flash = Math.max(0, br.flash - dt * 5);
    }

    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      b.trail.push({ x: b.x, y: b.y });
      if (b.trail.length > 10) b.trail.shift();

      b.x += b.vx * dt;
      b.y += b.vy * dt;

      if (b.x - b.r < 0) {
        b.x = b.r;
        b.vx = Math.abs(b.vx);
        sound.wallHit();
      } else if (b.x + b.r > W) {
        b.x = W - b.r;
        b.vx = -Math.abs(b.vx);
        sound.wallHit();
      }
      if (b.y - b.r < 0) {
        b.y = b.r;
        b.vy = Math.abs(b.vy);
        sound.wallHit();
      }

      // Paddle bounce
      const pL = this.paddleX - this.paddleW * 0.5;
      const pR = this.paddleX + this.paddleW * 0.5;
      if (
        b.vy > 0 &&
        b.y + b.r >= this.paddleY &&
        b.y - b.r <= this.paddleY + this.paddleH &&
        b.x >= pL - b.r &&
        b.x <= pR + b.r
      ) {
        const ratio = (b.x - this.paddleX) / (this.paddleW * 0.5);
        const speed = Math.min(680, Math.max(520, Math.hypot(b.vx, b.vy) * 1.02));
        const ang = ratio * 1.1;
        b.vx = Math.sin(ang) * speed;
        b.vy = -Math.cos(ang) * speed;
        b.y = this.paddleY - b.r - 1;
        this.combo = 1;
        sound.paddleHit();
      }

      // Collide with real DOM bricks!
      for (const br of this.bricks) {
        if (!br.alive) continue;
        const cx = Math.max(br.x, Math.min(b.x, br.x + br.w));
        const cy = Math.max(br.y, Math.min(b.y, br.y + br.h));
        const dx = b.x - cx;
        const dy = b.y - cy;
        if (dx * dx + dy * dy <= b.r * b.r) {
          const ovX = br.w * 0.5 - Math.abs(b.x - (br.x + br.w * 0.5));
          const ovY = br.h * 0.5 - Math.abs(b.y - (br.y + br.h * 0.5));
          if (ovX < ovY) b.vx = -b.vx;
          else b.vy = -b.vy;

          br.hp -= 1;
          br.flash = 1;

          if (br.hp <= 0) {
            br.alive = false;
            if (br.el) {
              br.el.classList.remove('dom-cracked');
              br.el.classList.add('dom-shattered');
            }
            const pts = 250 * this.combo;
            this.score += pts;
            this.combo = Math.min(10, this.combo + 1);
            sound.domSmash(this.combo);
            this.spawnDebris(br);
            this.triggerPageShake();

            const destroyed = this.bricks.filter((x) => !x.alive).length;
            const pct = Math.round((destroyed / Math.max(1, this.bricks.length)) * 100);
            const msg =
              pct >= 100
                ? '100% DU SITE PULVÉRISÉ ! (Cliquez Réparer pour reconstruire)'
                : `[KO] ${br.tag} "${br.label}" détruit ! (+${pts})`;
            this.cb.onStats(pct, this.score, msg);
            if (pct >= 100) sound.victory();
          } else {
            if (br.el) br.el.classList.add('dom-cracked');
            this.score += 75;
            sound.brickHit(this.combo, false);
            const destroyed = this.bricks.filter((x) => !x.alive).length;
            const pct = Math.round((destroyed / Math.max(1, this.bricks.length)) * 100);
            this.cb.onStats(pct, this.score, `[FISSURE] ${br.tag} "${br.label}" fissuré !`);
          }
          break;
        }
      }

      if (b.y - b.r > H + 20) {
        this.balls.splice(i, 1);
      }
    }

    // Keep the demolition party going: auto-respawn a ball on paddle if all lost
    if (this.balls.length === 0) {
      sound.loseLife();
      this.balls.push({
        x: this.paddleX,
        y: this.paddleY - 18,
        vx: (Math.random() > 0.5 ? 1 : -1) * 260,
        vy: -470,
        r: 10,
        trail: [],
      });
    }

    // Update flying DOM debris
    for (let i = this.debris.length - 1; i >= 0; i--) {
      const d = this.debris[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;
      d.vy += 460 * dt;
      d.rot += d.vrot * dt;
      d.life -= dt;
      if (d.life <= 0) this.debris.splice(i, 1);
    }
  }

  private spawnDebris(br: DomBrick) {
    const cx = br.x + br.w * 0.5;
    const cy = br.y + br.h * 0.5;
    for (let i = 0; i < 16; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = 90 + Math.random() * 280;
      this.debris.push({
        x: br.x + Math.random() * br.w,
        y: br.y + Math.random() * br.h,
        vx: Math.cos(a) * sp,
        vy: Math.sin(a) * sp - 110,
        rot: Math.random() * 6,
        vrot: (Math.random() - 0.5) * 10,
        size: 5 + Math.random() * 8,
        color: br.color,
        life: 0.7 + Math.random() * 0.6,
        maxLife: 1.3,
      });
    }
    // Flying closing HTML tag!
    const closingTag = br.tag.startsWith('<') ? `</${br.tag.slice(1)}` : 'DEL';
    this.debris.push({
      x: cx,
      y: cy,
      vx: (Math.random() - 0.5) * 120,
      vy: -170,
      rot: 0,
      vrot: (Math.random() - 0.5) * 2.5,
      size: 14,
      color: '#fef08a',
      life: 1.15,
      maxLife: 1.15,
      tag: closingTag,
    });
  }

  private triggerPageShake() {
    document.body.classList.remove('site-shake');
    void document.body.offsetWidth;
    document.body.classList.add('site-shake');
  }

  private render() {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Subtle red demolition vignette around viewport border
    ctx.save();
    ctx.strokeStyle = 'rgba(244, 63, 94, 0.55)';
    ctx.lineWidth = 6;
    ctx.strokeRect(3, 3, this.canvas.width - 6, this.canvas.height - 6);
    ctx.restore();

    // Draw target brackets on real DOM elements & solid cards for floating code bricks
    for (const br of this.bricks) {
      if (!br.alive) continue;
      ctx.save();
      if (br.el) {
        // Neon targeting outline hugging the REAL HTML element
        ctx.strokeStyle = br.flash > 0.2 ? '#ffffff' : br.color;
        ctx.lineWidth = 2.5;
        ctx.setLineDash([6, 4]);
        ctx.strokeRect(br.x - 2, br.y - 2, br.w + 4, br.h + 4);
        ctx.setLineDash([]);
        if (br.hp < br.maxHp) {
          ctx.strokeStyle = '#fb7185';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(br.x + 8, br.y + 4);
          ctx.lineTo(br.x + br.w * 0.48, br.y + br.h * 0.55);
          ctx.lineTo(br.x + br.w - 10, br.y + br.h - 4);
          ctx.stroke();
        }
      } else {
        // Floating synthetic HTML/CSS bricks in the middle
        ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
        ctx.strokeStyle = br.color;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(br.x, br.y, br.w, br.h, 8);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#f8fafc';
        ctx.font = '700 12px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(br.label, br.x + br.w * 0.5, br.y + br.h * 0.5);
      }
      ctx.restore();
    }

    // Neon demolition paddle
    ctx.save();
    const grad = ctx.createLinearGradient(
      this.paddleX - this.paddleW * 0.5,
      this.paddleY,
      this.paddleX + this.paddleW * 0.5,
      this.paddleY
    );
    grad.addColorStop(0, '#f43f5e');
    grad.addColorStop(0.5, '#f59e0b');
    grad.addColorStop(1, '#f43f5e');
    ctx.fillStyle = grad;
    ctx.shadowColor = '#f43f5e';
    ctx.shadowBlur = 18;
    ctx.beginPath();
    ctx.roundRect(
      this.paddleX - this.paddleW * 0.5,
      this.paddleY,
      this.paddleW,
      this.paddleH,
      8
    );
    ctx.fill();
    ctx.restore();

    // Balls
    for (const b of this.balls) {
      for (let i = 0; i < b.trail.length; i++) {
        const pt = b.trail[i];
        const a = (i + 1) / (b.trail.length + 1);
        ctx.fillStyle = `rgba(244, 63, 94, ${a * 0.5})`;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, b.r * a * 0.9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.save();
      ctx.fillStyle = '#fff1f2';
      ctx.shadowColor = '#fb7185';
      ctx.shadowBlur = 16;
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Debris
    for (const d of this.debris) {
      const a = Math.max(0, d.life / d.maxLife);
      ctx.save();
      ctx.globalAlpha = a;
      ctx.translate(d.x, d.y);
      ctx.rotate(d.rot);
      ctx.fillStyle = d.color;
      if (d.tag) {
        ctx.font = '700 15px "JetBrains Mono", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(d.tag, 0, 0);
      } else {
        ctx.fillRect(-d.size * 0.5, -d.size * 0.5, d.size, d.size * 0.7);
      }
      ctx.restore();
    }
  }
}
