// Light snowfall behind the stages. The landscape draws its own.
let on = true;
export const setSnow = (value) => { on = value; };
export function startSnow(canvas) {
  const g = canvas.getContext("2d");
  const flakes = Array.from({ length: 70 }, () => ({ x: Math.random(), y: Math.random(), r: 1 + Math.random() * 2.4, p: Math.random() * 6 }));
  let last = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    canvas.hidden = !on;
    if (!on) return;
    if (canvas.width !== innerWidth || canvas.height !== innerHeight) { canvas.width = innerWidth; canvas.height = innerHeight; }
    g.clearRect(0, 0, canvas.width, canvas.height);
    g.fillStyle = "#ffffffb0";
    g.beginPath();
    for (const f of flakes) {
      f.y += dt * f.r * 0.025; if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      const x = f.x * canvas.width + Math.sin(now / 1400 + f.p) * 12, y = f.y * canvas.height;
      g.moveTo(x + f.r, y); g.arc(x, y, f.r, 0, 7);
    }
    g.fill();
  };
  requestAnimationFrame(frame);
}
