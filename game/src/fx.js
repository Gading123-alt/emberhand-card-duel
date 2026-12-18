// Ember particle layer: a full-screen canvas behind the table. Ambient embers drift up
// from the felt; bursts mark burned heart-cards so a still screenshot shows the cost.
let canvas, ctx, parts = [], raf = 0, running = false;
export function initFx() {
  canvas = document.getElementById('fx'); if (!canvas) return;
  ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  addEventListener('resize', resize); resize();
  for (let i = 0; i < 90; i++) parts.push(spawn(true));
  if (!running) { running = true; loop(); }
}
function spawn(anywhere = false) {
  return { x: Math.random() * (canvas?.width || 1600),
    y: anywhere ? Math.random() * (canvas?.height || 900) : (canvas?.height || 900) + 10,
    r: 1 + Math.random() * 3.2, vy: -(0.25 + Math.random() * 0.9),
    vx: (Math.random() - 0.5) * 0.35, hue: 18 + Math.random() * 34,
    life: 1, decay: 0.0016 + Math.random() * 0.003, sway: Math.random() * 6.28 };
}
export function burst(x, y, n = 42, hue = 28) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.28, sp = 0.6 + Math.random() * 3.4;
    parts.push({ x, y, r: 1.4 + Math.random() * 3.6, vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp - 1.4, hue: hue + Math.random() * 26,
      life: 1, decay: 0.008 + Math.random() * 0.014, sway: Math.random() * 6.28 });
  }
}
export function burstAt(selector, n = 42, hue = 28) {
  const el = document.querySelector(selector); if (!el) return;
  const r = el.getBoundingClientRect();
  burst(r.left + r.width / 2, r.top + r.height / 2, n, hue);
}
function loop() {
  raf = requestAnimationFrame(loop);
  if (!ctx) return;
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.globalCompositeOperation = 'lighter';
  for (const p of parts) {
    p.sway += 0.02; p.x += p.vx + Math.sin(p.sway) * 0.22; p.y += p.vy;
    p.vy -= 0.004; p.life -= p.decay;
    if (p.life <= 0 || p.y < -16) Object.assign(p, spawn());
    const glow = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.r * 4.2);
    glow.addColorStop(0, `hsla(${p.hue},100%,72%,${0.85 * p.life})`);
    glow.addColorStop(0.45, `hsla(${p.hue},96%,52%,${0.34 * p.life})`);
    glow.addColorStop(1, 'hsla(20,90%,40%,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r * 4.2, 0, 6.29); ctx.fill();
  }
  if (parts.length > 420) parts.splice(0, parts.length - 420);
}
export function freezeFx(frames = 26) {
  // For screenshots: advance the particle field so embers streak mid-motion.
  for (let i = 0; i < frames; i++) for (const p of parts) {
    p.sway += 0.03; p.x += p.vx * 2.4 + Math.sin(p.sway) * 0.5; p.y += p.vy * 2.4;
  }
}
