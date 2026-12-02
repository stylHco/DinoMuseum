// =====================================================
//  VISUAL EFFECTS — particles, coin rain, confetti,
//  screen shake, flying coins and footprint transitions
// =====================================================
const FX = (() => {
  const canvas = document.createElement("canvas");
  canvas.className = "fx-canvas";
  canvas.setAttribute("aria-hidden", "true");
  const c = canvas.getContext("2d");
  let parts = [], running = false, dpr = 1;
  const reduced = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = innerWidth * dpr; canvas.height = innerHeight * dpr;
    c.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function mount() {
    document.body.appendChild(canvas);
    resize();
    addEventListener("resize", resize);
  }

  function loop() {
    c.clearRect(0, 0, innerWidth, innerHeight);
    parts = parts.filter(p => p.life > 0);
    for (const p of parts) {
      p.vx *= p.drag; p.vy = p.vy * p.drag + p.g;
      p.x += p.vx; p.y += p.vy; p.rot += p.vr; p.life--;
      const a = Math.min(1, p.life / 25);
      c.save(); c.globalAlpha = a; c.translate(p.x, p.y); c.rotate(p.rot);
      if (p.shape === "coin") {
        const sx = Math.abs(Math.cos(p.rot * 2)) * p.size + 1;
        c.fillStyle = "#c99a1e"; c.beginPath(); c.ellipse(0, 0, sx, p.size, 0, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#ffd84a"; c.beginPath(); c.ellipse(0, 0, sx * 0.8, p.size * 0.8, 0, 0, Math.PI * 2); c.fill();
      } else if (p.shape === "rect") {
        c.fillStyle = p.color; c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
      } else {
        c.fillStyle = p.color; c.beginPath(); c.arc(0, 0, p.size, 0, Math.PI * 2); c.fill();
      }
      c.restore();
    }
    if (parts.length) requestAnimationFrame(loop);
    else { running = false; c.clearRect(0, 0, innerWidth, innerHeight); }
  }

  function add(p) {
    parts.push(Object.assign({ vx: 0, vy: 0, g: 0, drag: 0.98, rot: 0, vr: 0, life: 60, size: 3, color: "#ffd84a", shape: "dot" }, p));
    if (!running) { running = true; requestAnimationFrame(loop); }
  }

  function burst(x, y, opts = {}) {
    if (reduced) return;
    const n = opts.count || 24;
    const colors = opts.colors || ["#ffd84a", "#e8a33d", "#f3e9c6"];
    for (let i = 0; i < n; i++) {
      const ang = Math.random() * Math.PI * 2, sp = (opts.speed || 5) * (0.4 + Math.random());
      add({ x, y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, g: opts.gravity ?? 0.12,
        size: (opts.size || 3) * (0.5 + Math.random()), color: colors[i % colors.length],
        life: (opts.life || 60) * (0.6 + Math.random() * 0.6), shape: opts.shape || "dot" });
    }
  }

  function burstAt(el, opts) {
    const r = el.getBoundingClientRect();
    burst(r.left + r.width / 2, r.top + r.height / 2, opts);
  }

  function dust(el) {
    const r = el.getBoundingClientRect();
    for (let i = 0; i < 40; i++) {
      add({ x: r.left + Math.random() * r.width, y: r.bottom - Math.random() * 20,
        vx: (Math.random() - 0.5) * 2, vy: -Math.random() * 2.5, g: 0.01, drag: 0.97,
        size: 2 + Math.random() * 4, color: Math.random() > 0.5 ? "rgba(233,220,176,.6)" : "rgba(181,170,136,.5)",
        life: 70 + Math.random() * 50 });
    }
  }

  function coinRain(count = 60) {
    if (reduced) return;
    for (let i = 0; i < count; i++) {
      setTimeout(() => add({ x: Math.random() * innerWidth, y: -20, vx: (Math.random() - 0.5) * 1.5,
        vy: 2 + Math.random() * 3, g: 0.12, drag: 0.995, size: 9 + Math.random() * 6, shape: "coin",
        vr: (Math.random() - 0.5) * 0.2, life: 160 }), i * 35);
    }
  }

  function confetti(waves = 3) {
    if (reduced) return;
    const colors = ["#ffd84a", "#e98b6d", "#8fc79a", "#f3e9c6", "#e8a33d"];
    for (let w = 0; w < waves; w++) {
      setTimeout(() => {
        [0.1, 0.9].forEach(side => {
          for (let i = 0; i < 70; i++) {
            const ang = (side < 0.5 ? -1 : 1) * (Math.PI / 4 + Math.random() * 0.5) - Math.PI / 2 * (side < 0.5 ? -1 : 1);
            add({ x: innerWidth * side, y: innerHeight * 0.9,
              vx: (side < 0.5 ? 1 : -1) * (4 + Math.random() * 7), vy: -(9 + Math.random() * 9),
              g: 0.25, drag: 0.985, size: 8 + Math.random() * 6, shape: "rect",
              color: colors[i % colors.length], vr: (Math.random() - 0.5) * 0.4, life: 150, rot: ang });
          }
        });
      }, w * 700);
    }
  }

  function shake(el = document.getElementById("app"), strength = 1) {
    if (reduced || !el || !el.animate) return;
    const s = 8 * strength;
    el.animate([
      { transform: "translate(0,0)" }, { transform: `translate(${-s}px,${s / 2}px)` },
      { transform: `translate(${s}px,${-s / 2}px)` }, { transform: `translate(${-s / 2}px,${s}px)` },
      { transform: `translate(${s / 2}px,${-s}px)` }, { transform: "translate(0,0)" }
    ], { duration: 450, easing: "ease-out" });
  }

  // A coin image flies from one element to another
  function flyCoin(fromEl, toEl, delay = 0) {
    return new Promise(res => {
      setTimeout(() => {
        if (!fromEl || !toEl) return res();
        const a = fromEl.getBoundingClientRect(), b = toEl.getBoundingClientRect();
        const img = document.createElement("img");
        img.src = "images/coin.png"; img.className = "flying-coin"; img.alt = "";
        img.style.left = (a.left + a.width / 2 - 18) + "px"; img.style.top = (a.top + a.height / 2 - 18) + "px";
        document.body.appendChild(img);
        const dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
        const anim = img.animate([
          { transform: "translate(0,0) scale(.6)", opacity: 0 },
          { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 90}px) scale(1.3) rotate(180deg)`, opacity: 1, offset: 0.5 },
          { transform: `translate(${dx}px, ${dy}px) scale(.7) rotate(360deg)`, opacity: 1 }
        ], { duration: 650, easing: "cubic-bezier(.5,0,.5,1)" });
        anim.onfinish = () => { img.remove(); res(); };
      }, delay);
    });
  }

  // Giant footprints stomp across the screen between exhibits
  const FOOT = '<svg viewBox="0 0 100 110" aria-hidden="true"><path d="M50 108 C26 108 20 84 32 66 L10 24 C6 16 16 10 22 18 L42 52 L44 8 C44 -1 56 -1 56 8 L58 52 L78 18 C84 10 94 16 90 24 L68 66 C80 84 74 108 50 108 Z"/></svg>';
  function footprints() {
    if (reduced) return Promise.resolve();
    return new Promise(res => {
      const wrap = document.createElement("div");
      wrap.className = "foot-wipe";
      const steps = [[12, 62, -18], [38, 28, 8], [62, 66, -12], [86, 30, 12]];
      steps.forEach(([x, y, r], i) => {
        const f = document.createElement("div");
        f.className = "foot"; f.innerHTML = FOOT;
        f.style.left = x + "%"; f.style.top = y + "%";
        f.style.setProperty("--r", r + "deg");
        f.style.animationDelay = i * 160 + "ms";
        wrap.appendChild(f);
        setTimeout(() => { Sound.stomp(); shake(document.body, 0.35); }, i * 160 + 60);
      });
      document.body.appendChild(wrap);
      setTimeout(res, 780);
      setTimeout(() => wrap.classList.add("out"), 900);
      setTimeout(() => wrap.remove(), 1500);
    });
  }



  return { mount, burst, burstAt, dust, coinRain, confetti, shake, flyCoin, footprints, FOOT };
})();
