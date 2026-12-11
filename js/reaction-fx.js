// Telegram 风格表情点击粒子爆发动画引擎（HTML5 Canvas，零外部依赖，空闲时 0 占用）

let canvas = null;
let ctx = null;
let particles = [];
let rings = [];
let rafId = null;
const imgCache = new Map();

const BURST_COLORS = ['#3390ec', '#54a9eb', '#ff007c', '#00f3ff', '#ffd166', '#9d4edd'];

function ensureCanvas() {
    if (canvas) return;
    canvas = document.createElement('canvas');
    canvas.id = 'tg-reaction-fx-canvas';
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99999;';
    document.body.appendChild(canvas);
    ctx = canvas.getContext('2d');
    resize();
    window.addEventListener('resize', resize, { passive: true });
}

function resize() {
    if (!canvas || !ctx) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
}

function getCachedImage(src) {
    if (imgCache.has(src)) return imgCache.get(src);
    const img = new Image();
    img.src = src;
    imgCache.set(src, img);
    return img;
}

class SparkParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        const angle = Math.random() * Math.PI * 2;
        const speed = 2.4 + Math.random() * 5.2;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - 1.4;
        this.size = 2.2 + Math.random() * 3.4;
        this.alpha = 1;
        this.decay = 0.022 + Math.random() * 0.018;
        this.color = BURST_COLORS[Math.floor(Math.random() * BURST_COLORS.length)];
        this.kind = Math.random() < 0.35 ? 'star' : 'dot';
        this.rot = Math.random() * Math.PI * 2;
        this.vrot = (Math.random() - 0.5) * 0.25;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.14;
        this.vx *= 0.96;
        this.vy *= 0.96;
        this.rot += this.vrot;
        this.alpha -= this.decay;
    }

    draw(c) {
        c.save();
        c.globalAlpha = Math.max(0, this.alpha);
        c.translate(this.x, this.y);
        c.rotate(this.rot);
        c.fillStyle = this.color;
        if (this.kind === 'star') {
            const r = this.size * 1.35;
            c.beginPath();
            for (let i = 0; i < 4; i++) {
                const a = (i * Math.PI) / 2;
                c.lineTo(Math.cos(a) * r, Math.sin(a) * r);
                c.lineTo(Math.cos(a + Math.PI / 4) * (r * 0.35), Math.sin(a + Math.PI / 4) * (r * 0.35));
            }
            c.closePath();
            c.fill();
        } else {
            c.beginPath();
            c.arc(0, 0, this.size, 0, Math.PI * 2);
            c.fill();
        }
        c.restore();
    }
}

class MiniEmojiParticle {
    constructor(x, y, item) {
        this.x = x;
        this.y = y;
        const angle = -Math.PI / 2 + (Math.random() - 0.5) * Math.PI * 1.4;
        const speed = 2.8 + Math.random() * 3.8;
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - 1.2;
        this.scale = 0.55 + Math.random() * 0.45;
        this.alpha = 1;
        this.decay = 0.02 + Math.random() * 0.012;
        this.rot = (Math.random() - 0.5) * 0.5;
        this.vrot = (Math.random() - 0.5) * 0.12;
        this.item = item;
        this.img = item && item.type === 'image' ? getCachedImage(item.src) : null;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += 0.16;
        this.vx *= 0.97;
        this.rot += this.vrot;
        this.scale *= 0.992;
        this.alpha -= this.decay;
    }

    draw(c) {
        c.save();
        c.globalAlpha = Math.max(0, this.alpha);
        c.translate(this.x, this.y);
        c.rotate(this.rot);
        const s = 22 * this.scale;
        if (this.img && this.img.complete && this.img.naturalWidth > 0) {
            c.drawImage(this.img, -s / 2, -s / 2, s, s);
        } else if (this.item && this.item.type === 'emoji') {
            c.font = `${Math.round(s)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", sans-serif`;
            c.textAlign = 'center';
            c.textBaseline = 'middle';
            c.fillText(this.item.value, 0, 0);
        }
        c.restore();
    }
}

class ShockwaveRing {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.r = 8;
        this.maxR = 46;
        this.alpha = 0.75;
    }

    update() {
        this.r += (this.maxR - this.r) * 0.18;
        this.alpha -= 0.045;
    }

    draw(c) {
        c.save();
        c.globalAlpha = Math.max(0, this.alpha);
        c.strokeStyle = '#3390ec';
        c.lineWidth = 2.5;
        c.beginPath();
        c.arc(this.x, this.y, this.r, 0, Math.PI * 2);
        c.stroke();
        c.restore();
    }
}

function tick() {
    if (!ctx || !canvas) return;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = rings.length - 1; i >= 0; i--) {
        rings[i].update();
        rings[i].draw(ctx);
        if (rings[i].alpha <= 0) rings.splice(i, 1);
    }

    for (let i = particles.length - 1; i >= 0; i--) {
        particles[i].update();
        particles[i].draw(ctx);
        if (particles[i].alpha <= 0) particles.splice(i, 1);
    }

    if (particles.length > 0 || rings.length > 0) {
        rafId = requestAnimationFrame(tick);
    } else {
        rafId = null;
    }
}

/**
 * 在指定屏幕坐标触发 Telegram 风格表情粒子爆发特效
 * @param {number} x
 * @param {number} y
 * @param {{ type: 'emoji'|'image', value?: string, src?: string }} item
 */
export function triggerReactionBurst(x, y, item) {
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    ensureCanvas();

    rings.push(new ShockwaveRing(x, y));
    for (let i = 0; i < 16; i++) {
        particles.push(new SparkParticle(x, y));
    }
    for (let i = 0; i < 5; i++) {
        particles.push(new MiniEmojiParticle(x, y, item));
    }

    if (!rafId) {
        rafId = requestAnimationFrame(tick);
    }
}
