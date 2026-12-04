// =====================================================
//  THE GOLDEN DINO MUSEUM — app shell
//  preloader · gate · router + curtain transitions · cursor ·
//  scroll engine · home · map · exhibits
// =====================================================
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const pad2 = n => String(n).padStart(2, "0");
const fmtTime = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${pad2(s % 60)}`; };
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = t => 1 - Math.pow(1 - clamp(t), 3);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const REDUCED = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
const FINE = window.matchMedia && matchMedia("(hover: hover) and (pointer: fine)").matches;
const GLYPHS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#%&*+=";

const Views = {};
let cleanups = [];
const onLeave = fn => cleanups.push(fn);

// ---------- icons ----------
const ICONS = {
  lock: '<path d="M7 11V8a5 5 0 0 1 10 0v3"/><rect x="5" y="11" width="14" height="10" rx="2"/>',
  check: '<path d="M5 12l5 5 9-10"/>',
  hourglass: '<path d="M6 3h12M6 21h12M7 3c0 5 10 6 10 9s-10 4-10 9M17 3c0 5-10 6-10 9s10 4 10 9"/>',
  bag: '<path d="M5 8h14l-1 13H6L5 8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/>',
  swords: '<path d="M4 20l9-9M14 4h6v6l-9 9-2-2 9-9"/><path d="M20 20l-9-9M10 4H4v6l3 3"/>',
  map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/>',
  play: '<path d="M7 4l13 8-13 8V4z"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  roar: '<path d="M3 12c3-6 9-8 15-6l3 2-2 2 2 3-3 1c-5 2-11 2-15-2z"/><path d="M9 11l1 2 1-2 1 2 1-2"/>',
  left: '<path d="M15 5l-7 7 7 7"/>',
  right: '<path d="M9 5l7 7-7 7"/>',
  dr: '<path d="M7 7l10 10M17 9v8H9"/>',
  rotate: '<path d="M20 12a8 8 0 1 1-2.3-5.6"/><path d="M20 4v5h-5"/>'
};
const icon = (name, cls = "") => `<svg class="ic ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

// ---------- toasts ----------
function toast(text, withCoin = false) {
  const t = document.createElement("div");
  t.className = "toast"; t.setAttribute("role", "status");
  if (withCoin) { const i = document.createElement("img"); i.src = "images/coin.png"; i.alt = ""; t.appendChild(i); }
  const s = document.createElement("span"); s.textContent = text; t.appendChild(s);
  $("#toasts").appendChild(t);
  requestAnimationFrame(() => t.classList.add("show"));
  setTimeout(() => { t.classList.remove("show"); setTimeout(() => t.remove(), 400); }, 3200);
}

// ---------- Wikipedia: real photos + summaries ----------
const wikiCache = {};
function wiki(title) {
  if (wikiCache[title]) return wikiCache[title];
  const key = "wiki3:" + title;
  try { const hit = JSON.parse(localStorage.getItem(key)); if (hit && hit.img) return (wikiCache[title] = Promise.resolve(hit)); } catch (e) {}
  wikiCache[title] = fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(title))
    .then(r => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(j => {
      // Wikimedia only serves standard thumbnail widths (330, 500, 960, 1280…)
      const orig = j.originalimage && j.originalimage.source;
      const origW = (j.originalimage && j.originalimage.width) || 0;
      const thumb = j.thumbnail && j.thumbnail.source;
      const at = w => (thumb ? thumb.replace(/\/\d+px-/, `/${w}px-`) : null);
      const big = origW > 1280 ? at(1280) : orig;
      const mid = origW > 960 ? at(960) : orig;
      const small = origW > 500 ? at(500) : orig || thumb;
      const info = { img: big || mid || thumb, mid: mid || thumb, small: small || thumb, orig, extract: j.extract || "", url: (j.content_urls && j.content_urls.desktop.page) || "https://en.wikipedia.org/wiki/" + title };
      try { localStorage.setItem(key, JSON.stringify(info)); } catch (e) {}
      return info;
    })
    .catch(() => { delete wikiCache[title]; return { img: null, extract: "", url: "https://en.wikipedia.org/wiki/" + title }; });
  return wikiCache[title];
}
// set an <img> from a list of candidate urls, falling back on error
function setImg(img, urls, onDone) {
  const list = urls.filter(Boolean);
  const next = () => {
    if (!list.length) { onDone && onDone(false); return; }
    img.onerror = next;
    img.onload = () => onDone && onDone(true);
    img.src = list.shift();
  };
  next();
}
function prefetchWiki() { DINOS.forEach((d, i) => setTimeout(() => wiki(d.wiki), i * 120)); }

// ---------- more real photos from each Wikipedia article ----------
const mediaCache = {};
const SKIP_IMG = /restoration|reconstruct|life[_ ]|paleoart|palaeoart|artist|size|scale|comparison|human|diagram|map|chart|cladogram|range|silhouette|logo|icon|\.svg|\.gif|\.png/i;
function mediaList(title) {
  if (mediaCache[title]) return mediaCache[title];
  return (mediaCache[title] = fetch("https://en.wikipedia.org/api/rest_v1/page/media-list/" + encodeURIComponent(title))
    .then(r => (r.ok ? r.json() : { items: [] }))
    .then(j => (j.items || [])
      .filter(it => it.type === "image" && it.srcset && it.srcset.length && !SKIP_IMG.test(it.title))
      .map(it => {
        const src = it.srcset[it.srcset.length - 1].src;
        return { src: (src.startsWith("//") ? "https:" : "") + src, caption: (it.caption && it.caption.text) || "", file: it.title };
      }))
    .catch(() => []));
}

// ---------- Greek encyclopedia summary ----------
// Finds the Greek Wikipedia article linked from the English one. Resolves to { extract, url } (empty when there is none).
const wikiElCache = {};
function wikiEl(title) {
  if (wikiElCache[title]) return wikiElCache[title];
  const key = "wikiEl1:" + title;
  try { const hit = JSON.parse(localStorage.getItem(key)); if (hit) return (wikiElCache[title] = Promise.resolve(hit)); } catch (e) {}
  return (wikiElCache[title] = fetch("https://en.wikipedia.org/w/api.php?action=query&format=json&origin=*&redirects=1&prop=langlinks&lllang=el&titles=" + encodeURIComponent(title))
    .then(r => r.json())
    .then(j => {
      const page = Object.values((j.query && j.query.pages) || {})[0];
      const link = page && page.langlinks && page.langlinks[0];
      const elTitle = link && (link["*"] || link.title);
      if (!elTitle) return null;
      return fetch("https://el.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(elTitle.replace(/ /g, "_"))).then(r => (r.ok ? r.json() : null));
    })
    .then(j => {
      const info = { extract: (j && j.extract) || "", url: (j && j.content_urls && j.content_urls.desktop.page) || "" };
      try { localStorage.setItem(key, JSON.stringify(info)); } catch (e) {}
      return info;
    })
    .catch(() => { delete wikiElCache[title]; return { extract: "", url: "" }; }));
}

// ---------- real 3D scans (Sketchfab) ----------
function scanEmbed(uid) {
  return `https://sketchfab.com/models/${uid}/embed?autostart=1&preload=1&ui_theme=dark&ui_infos=0&ui_hint=2&ui_settings=0&ui_vr=0&ui_ar=0&ui_help=0&ui_annotations=0&dnt=1&autospin=0.25`;
}
function openScan(d, which = "scan") {
  const m = which === "live" ? d.live : d.scan;
  if (!m) return;
  const o = $("#scanOverlay");
  $("#scanKicker").textContent = which === "live" ? t("scan.liveKicker") : t("scan.scanKicker");
  $("#scanTitle").textContent = d.name;
  $("#scanCredit").innerHTML = which === "live"
    ? `${t("scan.liveCredit", m.title, m.by)} · <a href="https://sketchfab.com/3d-models/${m.uid}" target="_blank" rel="noopener">Sketchfab</a>`
    : `${m.cousin ? t("scan.noScan", d.name, m.cousin) : ""}${t("scan.scanCredit", m.title, m.by)} · <a href="https://sketchfab.com/3d-models/${m.uid}" target="_blank" rel="noopener">Sketchfab</a>`;
  $("#scanFrame").innerHTML = `<iframe title="${which === "live" ? t("scan.liveFrame", m.title) : t("scan.scanFrame", m.title)}" src="${scanEmbed(m.uid)}" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>`;
  o.hidden = false;
  requestAnimationFrame(() => o.classList.add("show"));
  Sound.whoosh();
  if (which === "live") setTimeout(() => Sound.roar(d.size ?? 0.8, 0.6, d.voice), 500);
  if (lenis) lenis.stop();
  document.body.classList.add("no-scroll");
}
function closeScan() {
  const o = $("#scanOverlay");
  if (o.hidden) return;
  o.classList.remove("show");
  setTimeout(() => { o.hidden = true; $("#scanFrame").innerHTML = ""; }, 450);
  if (lenis) lenis.start();
  document.body.classList.remove("no-scroll");
}

// ---------- scroll engine ----------
const Scroll = (() => {
  const items = new Set();
  function measure() {
    const vh = innerHeight;
    items.forEach(it => {
      if (!it.el.isConnected) return;
      const r = it.el.getBoundingClientRect();
      let p = it.pin ? -r.top / Math.max(1, r.height - vh) : (vh - r.top) / (vh + r.height);
      p = clamp(p);
      if (Math.abs(p - it.last) > 0.0005) { it.last = p; it.fn(p, r); }
    });
  }
  function loop() { measure(); requestAnimationFrame(loop); }
  requestAnimationFrame(loop);
  return {
    add(el, fn, pin = false) { if (!el) return; const it = { el, fn, pin, last: -1 }; items.add(it); return () => items.delete(it); },
    clear() { items.clear(); }
  };
})();
let lenis = null;
function initSmoothScroll() {
  if (!window.Lenis || REDUCED || !FINE) return;
  try {
    lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    const raf = t => { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  } catch (e) { lenis = null; }
}
function scrollTop() { if (lenis) lenis.scrollTo(0, { immediate: true, force: true }); window.scrollTo(0, 0); }
function scrollToEl(el) { if (!el) return; if (lenis) lenis.scrollTo(el, { offset: -80 }); else el.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth" }); }

// ---------- text effects ----------
function decode(el, dur = 900) {
  const text = el.dataset.text || el.textContent;
  el.dataset.text = text;
  if (REDUCED) { el.textContent = text; return; }
  const start = performance.now();
  const tick = now => {
    const p = Math.min(1, (now - start) / dur), n = Math.floor(p * text.length);
    let out = text.slice(0, n);
    for (let i = n; i < text.length; i++) out += text[i] === " " ? " " : GLYPHS[(Math.random() * GLYPHS.length) | 0];
    el.textContent = out;
    if (p < 1) requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}
function countUp(el) {
  const to = parseFloat(el.dataset.count), dec = parseInt(el.dataset.dec || "0", 10);
  if (isNaN(to)) return;
  if (REDUCED) { el.textContent = to.toFixed(dec); return; }
  const start = performance.now(), dur = 1600;
  const tick = now => { const p = Math.min(1, (now - start) / dur); el.textContent = (to * ease(p)).toFixed(dec); if (p < 1) requestAnimationFrame(tick); };
  requestAnimationFrame(tick);
}
const splitLetters = text => text.split(" ").map((w, wi, arr) => {
  const start = arr.slice(0, wi).join("").length;
  return `<span class="word">${[...w].map((c, k) => `<span class="ch" style="--k:${start + k}">${c}</span>`).join("")}</span>`;
}).join(" ");
const rollText = text => `<span class="roll" aria-hidden="true"><span>${[...text].map((c, k) => `<i style="--k:${k}">${c === " " ? "&nbsp;" : c}</i>`).join("")}</span><span>${[...text].map((c, k) => `<i style="--k:${k}">${c === " " ? "&nbsp;" : c}</i>`).join("")}</span></span><span class="sr">${text}</span>`;

let io = null;
// reset = true only when a whole new page is rendered; later calls just add elements
function observe(root, reset = false) {
  if (reset && io) { io.disconnect(); io = null; }
  if (!io) io = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target;
    el.classList.add("in");
    if (el.hasAttribute("data-decode")) decode(el);
    if (el.hasAttribute("data-count")) countUp(el);
    io.unobserve(el);
  }), { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$("[data-reveal],[data-decode],[data-count]", root).forEach(el => { if (!el.classList.contains("in")) io.observe(el); });
}

// ---------- top bar ----------
function updateBar() {
  $("#walletCount").textContent = Store.coins();
  const snd = $("#soundBtn");
  snd.classList.toggle("off", Sound.muted);
  snd.setAttribute("aria-pressed", Sound.muted ? "false" : "true");
  const route = currentRoute().name;
  $$(".nav a, .menu-links a").forEach(a => a.classList.toggle("active", a.dataset.route === route || (route === "dino" && a.dataset.route === "home")));
}
function bumpWallet() {
  const w = $("#wallet");
  w.classList.remove("bump"); void w.offsetWidth; w.classList.add("bump");
  updateBar();
}
let walletTaps = 0, walletTimer = null;
function curatorTap() {
  walletTaps++;
  clearTimeout(walletTimer);
  walletTimer = setTimeout(() => (walletTaps = 0), 1500);
  if (walletTaps < 5) return;
  walletTaps = 0;
  const pin = prompt(t("cur.pin"));
  if (pin === null) return;
  if (pin !== CONFIG.curatorPin) { Sound.buzzer(); toast(t("cur.wrongPin")); return; }
  const cmd = prompt(t("cur.panel"));
  if (!cmd) return;
  const s = Store.get(), v = cmd.trim().toLowerCase();
  if (v === "unlock") { s.unlocked = true; Store.save(); toast(t("cur.unlocked")); }
  else if (v === "duel") { s.duel = { her: 0, cur: 0, round: 1, winner: null }; Store.save(); toast(t("cur.duelReset")); }
  else if (v === "reset") { if (confirm(t("cur.wipe"))) { Store.reset(); toast(t("cur.fresh")); location.hash = "#/"; } }
  else if (!isNaN(parseInt(v, 10))) { s.bonus += parseInt(v, 10); Store.save(); Sound.coin(); toast(t("cur.wallet", parseInt(v, 10)), true); }
  bumpWallet();
  render();
}

// ---------- router + curtain ----------
const ROUTES = [
  [/^#?\/?$/, "home"],
  [/^#\/map$/, "map"],
  [/^#\/dino\/(\d+)$/, "dino"],
  [/^#\/hunt$/, "hunt"],
  [/^#\/shop$/, "shop"],
  [/^#\/duel$/, "duel"]
];
function parseRoute(h) {
  h = h || "#/";
  for (const [re, name] of ROUTES) { const m = h.match(re); if (m) return { name, arg: m[1] }; }
  return { name: "home" };
}
const currentRoute = () => parseRoute(location.hash);
function labelFor(r) {
  if (r.name === "dino") { const d = DINOS[clamp(parseInt(r.arg, 10) - 1, 0, DINOS.length - 1)]; return d ? d.name : t("route.exhibit"); }
  return { home: t("route.home"), map: t("route.map"), hunt: t("menu.hunt"), shop: t("menu.shop"), duel: t("menu.duel") }[r.name] || t("route.home");
}
function moodFor(name) {
  if (name === "hunt") { const h = Store.get().hunt; return h.start && !h.done ? "hunt" : "museum"; }
  if (name === "duel") return Store.get().duel.winner === "her" ? "victory" : "duel";
  return "museum";
}

let renderedHash = null, navigating = false, onLeaveGlobal = null;
function render() {
  cleanups.forEach(f => { try { f(); } catch (e) {} });
  cleanups = [];
  if (onLeaveGlobal) onLeaveGlobal();
  Scroll.clear();
  const r = currentRoute();
  renderedHash = location.hash;
  document.body.dataset.route = r.name;
  const view = $("#view");
  view.innerHTML = "";
  (Views[r.name] || Views.home)(view, r.arg);
  observe(view, true);
  updateBar();
  scrollTop();
  if (Sound.mood) Sound.setMood(moodFor(r.name));
  closeMenu();
}
async function navigate() {
  if (navigating) return;
  if (REDUCED || renderedHash === null) { render(); return; }
  navigating = true;
  const c = $("#curtain"), lab = $(".curtain-label", c);
  lab.textContent = labelFor(currentRoute());
  lab.removeAttribute("data-text");
  c.hidden = false;
  Sound.whoosh();
  const inAnim = c.animate([{ transform: "translateY(100%)" }, { transform: "translateY(0)" }], { duration: 620, easing: "cubic-bezier(.76,0,.24,1)", fill: "forwards" });
  decode(lab, 520);
  await inAnim.finished;
  render();
  await sleep(180);
  const outAnim = c.animate([{ transform: "translateY(0)" }, { transform: "translateY(-100%)" }], { duration: 720, easing: "cubic-bezier(.76,0,.24,1)", fill: "forwards" });
  await outAnim.finished;
  c.hidden = true;
  navigating = false;
  if (location.hash !== renderedHash) navigate();
}

// ---------- reset panel ----------
// Two resets for anyone, each confirmed with Yes / No:
//  "game"   → the Game Wing (coin hunt, coins, gift shop, duel). The tour stays done.
//  "museum" → everything: the tour and the Game Wing. The login stays remembered.
const RESETS = {
  game: { title: "menu.resetGame", text: "reset.game.text", done: "reset.game.done", go: "#/hunt" },
  museum: { title: "menu.resetMuseum", text: "reset.museum.text", done: "reset.museum.done", go: "#/" }
};
let resetWhat = null;
function openReset(what) {
  closeMenu();
  resetWhat = what;
  paintReset();
  const p = $("#resetPanel");
  p.hidden = false;
  requestAnimationFrame(() => p.classList.add("show"));
  setTimeout(() => $("#resetNo").focus(), 300);
}
function paintReset() {
  if (!RESETS[resetWhat]) return;
  $("#resetTitle").textContent = t(RESETS[resetWhat].title);
  $("#resetText").textContent = t(RESETS[resetWhat].text);
}
function closeReset() {
  const p = $("#resetPanel");
  p.classList.remove("show");
  setTimeout(() => (p.hidden = true), 300);
}
function doReset() {
  const r = RESETS[resetWhat];
  if (!r) return closeReset();
  if (resetWhat === "museum") Store.reset(); else Store.resetWing();
  galleryFilter = "all";
  closeReset();
  Sound.chime();
  toast(t(r.done));
  bumpWallet();
  if (location.hash === r.go) render(); else location.hash = r.go;
}

// ---------- shop photos panel ----------
function openPhotos() {
  if (!Store.isAdmin()) return;
  closeMenu();
  const p = $("#photosPanel");
  $("#photosErr").textContent = ""; $("#photosPin").value = "";
  $("#photosPinForm").hidden = false; $("#photosList").hidden = true; $("#photosNote").hidden = true;
  p.hidden = false;
  requestAnimationFrame(() => p.classList.add("show"));
  setTimeout(() => $("#photosPin").focus(), 300);
}
function closePhotos() {
  const p = $("#photosPanel");
  p.classList.remove("show");
  setTimeout(() => (p.hidden = true), 300);
  if (currentRoute().name === "shop") render();
}
function paintPhotos() {
  const list = $("#photosList");
  list.innerHTML = [...CONFIG.catalog, CONFIG.grandPrize].map(item => {
    const ph = Photos.get(item.id);
    return `
    <div class="photo-row">
      <div class="photo-thumb ${ph ? "" : "empty"}">${ph ? `<img src="${ph.src}" alt="">` : realArt(artSrcs(item), "")}</div>
      <div class="photo-info">
        <b>${item.name}</b>
        <small>${ph ? (ph.cut ? t("photos.yourCut") : t("photos.yours")) : t("photos.default")}</small>
        <div class="photo-btns">
          <label class="btn small"><input type="file" accept="image/*" data-id="${item.id}" hidden>${ph ? t("photos.change") : t("photos.choose")}</label>
          ${ph ? `<button type="button" class="btn ghost small" data-save="${item.id}">${t("photos.save")}</button><button type="button" class="btn ghost small" data-remove="${item.id}">${t("photos.remove")}</button>` : ""}
        </div>
      </div>
    </div>`;
  }).join("");
  $$("input[type=file]", list).forEach(inp => inp.addEventListener("change", async () => {
    const f = inp.files && inp.files[0];
    if (!f) return;
    const row = inp.closest(".photo-row"); row.classList.add("busy");
    try {
      const rec = await preparePhoto(f);
      const ok = await Photos.set(inp.dataset.id, rec);
      Sound.coin();
      toast(ok ? t("photos.saved") : t("photos.temp"));
    } catch (e) { Sound.buzzer(); toast(t("photos.bad")); }
    paintPhotos();
  }));
  $$("[data-remove]", list).forEach(b => b.addEventListener("click", async () => { await Photos.remove(b.dataset.remove); paintPhotos(); }));
  $$("[data-save]", list).forEach(b => b.addEventListener("click", () => savePhotoFile(b.dataset.save)));
}

// Photos uploaded here live on this device only. "Save file" downloads the photo as
// images/custom/<id>.png so it can be put in the repository: then every browser sees it.
async function savePhotoFile(id) {
  const ph = Photos.get(id);
  if (!ph) return;
  let url = ph.src;
  if (!url.startsWith("data:image/png")) {
    // the site looks for .png files, so convert JPEG photos to PNG first
    const img = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = ph.src; });
    const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
    c.getContext("2d").drawImage(img, 0, 0);
    url = c.toDataURL("image/png");
  }
  const a = document.createElement("a");
  a.href = url; a.download = `${id}.png`;
  document.body.appendChild(a); a.click(); a.remove();
  toast(t("photos.savedFile", id));
}

// ---------- menu ----------
// While the menu is open the page behind it is frozen (smooth scroll stopped, body locked).
function openMenu() {
  document.body.classList.add("menu-open", "no-scroll");
  if (lenis) lenis.stop();
  $("#menu").scrollTop = 0;
  $("#menuBtn").setAttribute("aria-expanded", "true"); Sound.whoosh();
}
function closeMenu() {
  if (!document.body.classList.contains("menu-open")) return;
  document.body.classList.remove("menu-open", "no-scroll");
  if (lenis) lenis.start();
  const b = $("#menuBtn"); if (b) b.setAttribute("aria-expanded", "false");
}

// ---------- cursor ----------
function initCursor() {
  if (!FINE) return;
  const c = $("#cursor"), label = $(".cursor-label", c);
  document.body.classList.add("has-cursor");
  let x = innerWidth / 2, y = innerHeight / 2, cx = x, cy = y;
  addEventListener("pointermove", e => { x = e.clientX; y = e.clientY; c.classList.add("live"); });
  (function loop() { cx += (x - cx) * 0.2; cy += (y - cy) * 0.2; c.style.transform = `translate3d(${cx}px,${cy}px,0)`; requestAnimationFrame(loop); })();
  let lastHover = 0;
  document.addEventListener("pointerover", e => {
    const t = e.target.closest("[data-cursor], a, button");
    const text = t ? t.dataset.cursor || "" : "";
    c.classList.toggle("hover", !!t);
    c.classList.toggle("label", !!text);
    label.textContent = text;
    if (t && performance.now() - lastHover > 70) { lastHover = performance.now(); Sound.hover(); }
  });
  document.addEventListener("pointerdown", () => c.classList.add("down"));
  document.addEventListener("pointerup", () => c.classList.remove("down"));
}

// ---------- preloader (ASCII skull + percentage) ----------
const preload = src => new Promise(r => { if (!src) return r(); const i = new Image(); i.onload = i.onerror = r; i.src = src; });
function asciiMask(cols, rows) {
  const c = document.createElement("canvas");
  c.width = cols; c.height = rows;
  const g = c.getContext("2d");
  g.scale(cols / 104, rows / 72);
  g.translate(-296, -40);
  g.fillStyle = "#000";
  g.fill(new Path2D("M302 70 L304 56 L330 46 L360 46 L382 52 L394 62 L394 74 L360 78 L330 80 L312 82 Z"));
  g.fill(new Path2D("M346 79 L349 87 L352 79 Z M356 78 L359 86 L362 78 Z M366 77 L369 85 L372 77 Z M376 76 L379 84 L382 76 Z M386 75 L388 82 L390 75 Z"));
  g.fill(new Path2D("M312 88 L336 95 L388 93 L386 101 L336 105 L316 98 Z"));
  g.fill(new Path2D("M350 94 L353 87 L356 94 Z M360 94 L363 87 L366 94 Z M370 94 L373 87 L376 94 Z M380 93 L383 87 L386 93 Z"));
  g.globalCompositeOperation = "destination-out";
  g.beginPath(); g.arc(340, 58, 6, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(364, 63, 9, 5, 0, 0, Math.PI * 2); g.fill();
  g.beginPath(); g.ellipse(318, 68, 6, 7, 0, 0, Math.PI * 2); g.fill();
  const d = g.getImageData(0, 0, cols, rows).data;
  const out = [];
  for (let y = 0; y < rows; y++) { const row = []; for (let x = 0; x < cols; x++) row.push(d[(y * cols + x) * 4 + 3] > 90); out.push(row); }
  return out;
}
async function runLoader() {
  const pre = $("#ascii"), pctEl = $("#pct");
  const cols = innerWidth < 600 ? 40 : 60, rows = Math.round(cols * 0.42);
  const mask = asciiMask(cols, rows);
  const cells = [];
  mask.forEach((row, y) => row.forEach((on, x) => on && cells.push([y, x])));
  for (let i = cells.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; [cells[i], cells[j]] = [cells[j], cells[i]]; }
  const chars = mask.map(r => r.map(() => " "));
  const SET = "//////////////\\\\|#%@0123456789";
  const tasks = [
    document.fonts ? document.fonts.ready : null,
    Promise.race([wiki(DINOS[19].wiki).then(i => preload(i.img)), sleep(5000)]),
    Promise.race([wiki(DINOS[0].wiki), sleep(4000)]),
    sleep(1500)
  ];
  let done = 0, target = 4, val = 0, shown = 0;
  tasks.forEach(p => Promise.resolve(p).catch(() => {}).then(() => { done++; target = Math.max(target, (done / tasks.length) * 100); }));
  await new Promise(res => {
    const frame = () => {
      val = Math.min(target, val + Math.max(0.35, (target - val) * 0.07));
      pctEl.textContent = Math.floor(val);
      const want = Math.floor(cells.length * (val / 100));
      while (shown < want) { const [y, x] = cells[shown++]; chars[y][x] = SET[(Math.random() * SET.length) | 0]; }
      for (let k = 0; k < 6 && shown > 0; k++) { const [y, x] = cells[(Math.random() * shown) | 0]; chars[y][x] = SET[(Math.random() * SET.length) | 0]; }
      pre.textContent = chars.map(r => r.join("")).join("\n");
      if (val >= 99.9) res(); else requestAnimationFrame(frame);
    };
    frame();
  });
  pctEl.textContent = "100";
  await sleep(250);
}

// ---------- gate ----------
// ---------- access code ----------
async function sha256(text) {
  const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
}
function storedAccess() { try { return localStorage.getItem("dinoAccess"); } catch (e) { return null; } }
function hasAccess() {
  if (!CONFIG.accessCodeHash) return true;
  const a = storedAccess();
  return a === CONFIG.accessCodeHash || (!!CONFIG.adminCodeHash && a === CONFIG.adminCodeHash);
}
const openTime = () => (CONFIG.openDate ? new Date(CONFIG.openDate).getTime() : 0);
const museumOpen = () => !openTime() || Date.now() >= openTime();
// Things only the admin sees
function applyRole() { $("#photosOpen").hidden = !Store.isAdmin(); }
function logout() {
  try { localStorage.removeItem("dinoAccess"); } catch (e) {}
  location.reload();
}

// Guests who arrive before opening day wait here until the doors open.
// (The admin never gets here: logging in with the admin password skips this screen.)
function waitForOpening() {
  return new Promise(res => {
    const box = $("#opening");
    $("#enterBtn").hidden = true; $("#enterSilent").hidden = true;
    box.hidden = false;
    const pad = n => String(n).padStart(2, "0");
    const tick = () => {
      const left = Math.max(0, openTime() - Date.now()), sec = Math.floor(left / 1000);
      $("#cdD").textContent = pad(Math.floor(sec / 86400));
      $("#cdH").textContent = pad(Math.floor(sec / 3600) % 24);
      $("#cdM").textContent = pad(Math.floor(sec / 60) % 60);
      $("#cdS").textContent = pad(sec % 60);
      if (!left) {
        clearInterval(timer);
        box.hidden = true;
        $("#enterBtn").hidden = false; $("#enterSilent").hidden = false;
        res();
      }
    };
    const timer = setInterval(tick, 1000);
    tick();
  });
}
function askCode() {
  return new Promise(res => {
    const form = $("#codeForm"), input = $("#codeInput"), err = $("#codeErr");
    $("#enterBtn").hidden = true; $("#enterSilent").hidden = true;
    form.hidden = false;
    setTimeout(() => input.focus(), 600);
    form.onsubmit = async e => {
      e.preventDefault();
      let hash = null;
      try {
        const admin = CONFIG.adminCodeHash && (await sha256(input.value.trim())) === CONFIG.adminCodeHash;
        if (admin) hash = CONFIG.adminCodeHash;
        // guest code: digits only (10/12/2020 or 10122020). Anything with letters must be the exact admin password,
        // so a mistyped admin password is rejected instead of quietly logging in as a guest.
        else if (!/[a-z]/i.test(input.value) && (await sha256(input.value.replace(/\D/g, ""))) === CONFIG.accessCodeHash) hash = CONFIG.accessCodeHash;
      } catch (x) { hash = null; }
      if (!hash) {
        err.textContent = t("gate.wrongCode");
        input.value = "";
        form.classList.remove("nope"); void form.offsetWidth; form.classList.add("nope");
        if (navigator.vibrate) navigator.vibrate(120);
        return;
      }
      try { localStorage.setItem("dinoAccess", hash); } catch (x) {}
      err.textContent = "";
      form.hidden = true;
      $("#enterBtn").hidden = false; $("#enterSilent").hidden = false;
      $("#eyeLid").classList.add("blink"); setTimeout(() => $("#eyeLid").classList.remove("blink"), 200);
      res();
    };
  });
}

function showGate() {
  return new Promise(async res => {
    const gate = $("#gate");
    gate.hidden = false;
    $("#gateLogout").onclick = logout;
    if (!hasAccess()) { requestAnimationFrame(() => gate.classList.add("show")); await askCode(); }
    requestAnimationFrame(() => gate.classList.add("show"));
    if (!Store.isAdmin() && !museumOpen()) await waitForOpening();
    const eye = $("#eyePupil");
    const move = e => {
      const r = $("#eye").getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      const a = Math.atan2(dy, dx), d = Math.min(1, Math.hypot(dx, dy) / 300);
      eye.style.transform = `translate(${Math.cos(a) * d * 14}px, ${Math.sin(a) * d * 7}px)`;
    };
    addEventListener("pointermove", move);
    const blink = setInterval(() => { const l = $("#eyeLid"); l.classList.add("blink"); setTimeout(() => l.classList.remove("blink"), 180); }, 3200);
    const go = async withSound => {
      removeEventListener("pointermove", move);
      clearInterval(blink);
      Sound.init();
      if (!withSound && !Sound.muted) Sound.toggleMute();
      if (withSound && Sound.muted) Sound.toggleMute();
      updateBar();
      $("#eyeLid").classList.add("blink");
      Sound.rumble(2.2);
      Sound.roarSoon(1, 1.2, "bellow");
      FX.shake(gate, 1.4);
      await sleep(450);
      gate.classList.add("leave");
      Sound.setMood(moodFor(currentRoute().name));
      await sleep(1100);
      gate.hidden = true;
      res();
      if (withSound && currentRoute().name === "home") setTimeout(() => Sound.speak(t("welcome")), 600);
    };
    document.body.classList.remove("locked");
    $("#enterBtn").onclick = () => go(true);
    $("#enterSilent").onclick = () => go(false);
  });
}

// =====================================================
//  HOME
// =====================================================
let galleryFilter = "all";
Views.home = view => {
  const s = Store.get();
  const counts = Object.keys(HALLS).reduce((o, k) => (o[k] = DINOS.filter(d => d.hall === k).length, o), {});
  const visited = s.visited.length, tour = Store.tourDone();
  const heroDino = DINOS[DINOS.length - 1];
  const statement = t("home.statement");
  const words = statement.split(" ").map(w => w.startsWith("*") ? `<b class="w">${w.replace(/\*/g, "")}</b>` : `<span class="w">${w}</span>`).join(" ");
  const nextUnseen = DINOS.findIndex((d, i) => !s.visited.includes(i));
  const tourHref = `#/dino/${nextUnseen >= 0 ? nextUnseen + 1 : 1}`;
  const scans = DINOS.filter(d => d.scan).length;

  view.innerHTML = `
  <section class="hero">
    <div class="hero-media" id="heroMedia"><img id="heroImg" alt="${t("home.heroAlt")}"><span class="fallback" aria-hidden="true"></span></div>
    <div class="hero-shade"></div>
    <div class="hero-grid wrap">
      <p class="kicker hero-kicker" data-decode>${t("home.kicker")}</p>
      <h1 class="hero-title" id="heroTitle">
        <span class="line serif">${t("home.t1")}</span>
        <span class="line big">${t("home.t2")}</span>
        <span class="line big">${t("home.t3")}<sup>®</sup></span>
      </h1>
      <aside class="programme" data-reveal>
        <p class="kicker">${t("home.programme")}</p>
        <a href="${tourHref}" class="prog-row"><span class="pn">01</span><span class="pt">${t("step.tour")}</span><span class="pv">${visited}/${DINOS.length}</span></a>
        <a href="#/hunt" class="prog-row"><span class="pn">02</span><span class="pt">${t("step.hunt")}</span><span class="pv">${CONFIG.huntMinutes}:00</span></a>
        <a href="#/duel" class="prog-row"><span class="pn">03</span><span class="pt">${t("step.duel")}</span><span class="pv">${t("bestOf3")}</span></a>
      </aside>
      <div class="hero-ctas">
        <a class="btn" href="${tourHref}">${visited ? t("home.continue") : t("home.start")} ${icon("dr")}</a>
        <a class="btn ghost" href="#/map">${icon("map")} ${t("map")}</a>
      </div>
    </div>
    <p class="hero-credit" id="heroCredit"></p>
    <a href="#exhibits" class="badge" id="scrollBadge" aria-label="${t("home.scrollAria")}">
      <svg viewBox="0 0 120 120" class="badge-ring" aria-hidden="true">
        <defs><path id="circ" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0"/></defs>
        <text><textPath href="#circ">${t("home.ring")}</textPath></text>
      </svg>
      <img src="images/coin.png" alt="">
    </a>
  </section>

  <section class="statement paper">
    <div class="gridlines" aria-hidden="true"></div>
    <div class="wrap">
      <p class="kicker" data-decode>${t("home.about")}</p>
      <p class="statement-text" id="statement">${words}</p>
      <div class="facts-row">
        <div data-reveal><span class="fr-n" data-count="20">0</span><span class="fr-l">${t("home.f1")}</span></div>
        <div data-reveal><span class="fr-n" data-count="165">0</span><span class="fr-l">${t("home.f2")}</span></div>
        <div data-reveal><span class="fr-n" data-count="${scans}">0</span><span class="fr-l">${t("home.f3")}</span></div>
      </div>
    </div>
  </section>

  <section class="charge" id="charge">
    <div class="charge-sticky">
      <div class="charge-media" id="chargeMedia"><img id="chargeImg" alt="${t("home.trexAlt")}"></div>
      <div class="charge-vignette"></div>
      <p class="cap" data-from="0.02" data-to="0.24">${t("home.cap1")}</p>
      <p class="cap" data-from="0.26" data-to="0.48">${t("home.cap2")}</p>
      <p class="cap" data-from="0.5" data-to="0.76">${t("home.cap3")}</p>
      <p class="cap cap-run" data-from="0.84" data-to="1.01">${t("home.cap4")}</p>
      <p class="charge-hint">${t("home.keepScrolling")}</p>
    </div>
  </section>

  <section class="halls">
    ${Object.entries(HALLS).map(([k, h], n) => `
    <button class="hall-block ${n % 2 ? "from-r" : "from-l"}" data-hall="${k}" style="--hc:${h.color}" data-cursor="${t("cursor.explore")}">
      <span class="hb-bg"></span>
      <span class="hb-inner">
        <span class="hb-top"><span class="kicker">${t("home.hall")} ${pad2(n + 1)}</span><span class="hb-range">${h.range}</span></span>
        <span class="hb-name">${h.short}</span>
        <span class="hb-bottom"><span>${t("home.exhibits", counts[k])}</span>${icon("dr")}</span>
      </span>
      <span class="hb-photos">${DINOS.filter(d => d.hall === k).slice(0, 3).map(d => `<img data-wiki="${d.wiki}" alt="">`).join("")}</span>
    </button>`).join("")}
  </section>

  <section class="gallery wrap" id="exhibits">
    <div class="gallery-head">
      <h2 class="section-title"><span class="serif">${t("home.selected")}</span> ${t("home.exhibitsTitle")}</h2>
      <div class="pills" role="tablist">
        <button class="pill-f" data-f="all" role="tab">${t("home.all")} <sup>${DINOS.length}</sup></button>
        ${Object.entries(HALLS).map(([k, h]) => `<button class="pill-f" data-f="${k}" role="tab">${h.short} <sup>${counts[k]}</sup></button>`).join("")}
      </div>
    </div>
    <div class="cards" id="cards">
      ${DINOS.map((d, i) => `
      <a class="card" href="#/dino/${i + 1}" data-hall="${d.hall}" data-reveal data-cursor="${t("cursor.view")}" style="--hc:${HALLS[d.hall].color}">
        <span class="card-media">
          <img class="card-img" alt="${d.name}" loading="lazy">
          <span class="card-fallback" aria-hidden="true"></span>
          <span class="card-grain"></span>
          <span class="card-no">${pad2(i + 1)}</span>
          <span class="card-tags">${s.visited.includes(i) ? `<span class="tag">${icon("check")} ${t("tag.visited")}</span>` : ""}${d.live || d.scan ? `<span class="tag gold">3D</span>` : ""}${d.scan ? `<span class="tag">${t("tag.fossil")}</span>` : ""}</span>
        </span>
        <span class="card-foot">
          <span class="card-text"><span class="card-name">${d.name}</span><span class="card-sub">${d.period} · ${d.meaning}</span></span>
          ${icon("dr", "card-arrow")}
        </span>
      </a>`).join("")}
    </div>
  </section>

  <section class="marquee" aria-hidden="true">
    <div class="mq"><span>${t("home.mq1")}&nbsp;</span><span>${t("home.mq1")}&nbsp;</span></div>
    <div class="mq rev outline"><span>${t("home.mq2")}&nbsp;</span><span>${t("home.mq2")}&nbsp;</span></div>
  </section>

  <section class="wing paper">
    <div class="gridlines" aria-hidden="true"></div>
    <div class="wrap wing-inner">
      <p class="serif wing-pre" data-reveal>${t("home.wingPre")}</p>
      <h2 class="wing-title" data-reveal>${t("home.wingTitle")}</h2>
      <div class="wing-steps">
        <div class="wstep ${tour ? "done" : ""}" data-reveal><span class="pn">01</span><span>${t("step.tour")}</span><span class="pv">${tour ? icon("check") : `${visited}/${DINOS.length}`}</span></div>
        <div class="wstep ${s.hunt.done ? "done" : ""}" data-reveal><span class="pn">02</span><span>${t("step.hunt")}</span><span class="pv">${s.hunt.done ? t("coinsN", s.hunt.found) : t("minN", CONFIG.huntMinutes)}</span></div>
        <div class="wstep ${s.duel.winner === "her" ? "done" : ""}" data-reveal><span class="pn">03</span><span>${t("step.duel")}</span><span class="pv">${s.duel.winner === "her" ? icon("check") : t("bestOf3")}</span></div>
      </div>
      <a class="btn btn-xl" href="#/hunt" data-cursor="${t("cursor.enter")}">${tour ? t("home.enterWing") : t("visitAllFirst", DINOS.length)} ${icon("dr")}</a>
      <a href="#/hunt" class="badge badge-ink" aria-hidden="true" tabindex="-1">
        <svg viewBox="0 0 120 120" class="badge-ring"><defs><path id="circ2" d="M60 60 m-46 0 a46 46 0 1 1 92 0 a46 46 0 1 1 -92 0"/></defs>
        <text><textPath href="#circ2">${t("home.ring2")}</textPath></text></svg>
        <img src="images/coin.png" alt="">
      </a>
    </div>
  </section>
  ${footer()}`;

  let alive = true; onLeave(() => (alive = false));

  // hero: real photo, slow push-in, parallax on scroll
  const heroImg = $("#heroImg"), heroMedia = $("#heroMedia"), title = $("#heroTitle");
  wiki(heroDino.wiki).then(info => alive && setImg(heroImg, [info.img, info.mid], ok => {
    heroMedia.classList.toggle("has-img", ok);
    if (ok) $("#heroCredit").innerHTML = `${heroDino.name} · ${t("home.photo")}: <a href="${info.url}" target="_blank" rel="noopener">Wikipedia</a>`;
  }));
  if (FINE) {
    const mv = e => { const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; heroMedia.style.setProperty("--mx", x); heroMedia.style.setProperty("--my", y); };
    addEventListener("pointermove", mv); onLeave(() => removeEventListener("pointermove", mv));
  }
  Scroll.add($(".hero"), p => {
    const q = clamp((p - 0.5) * 2);
    title.style.transform = `translateY(${-q * 90}px)`;
    title.style.opacity = 1 - q * 1.2;
    heroMedia.style.setProperty("--sp", q);
  });

  // statement words light up
  const ws = $$("#statement .w");
  Scroll.add($(".statement"), p => {
    const lit = Math.floor(clamp((p - 0.15) / 0.45) * ws.length);
    ws.forEach((w, i) => w.classList.toggle("lit", i < lit));
  });

  // the charge: a real T. rex comes out of the dark at you
  const caps = $$(".cap"), cImg = $("#chargeImg"), cMedia = $("#chargeMedia");
  wiki(heroDino.wiki).then(info => alive && setImg(cImg, [info.img, info.mid]));
  let lastStomp = -1, roared = false;
  Scroll.add($("#charge"), p => {
    const w = ease(clamp(p / 0.84));
    const scale = 0.18 + w * 1.55 + (p > 0.84 ? (p - 0.84) * 3 : 0);
    const bright = 0.08 + w * 0.92;
    cMedia.style.transform = `translate3d(0, ${(1 - w) * 6}vh, 0) scale(${scale})`;
    cMedia.style.filter = `brightness(${bright}) blur(${(1 - w) * 6}px) saturate(${0.4 + w * 0.6})`;
    caps.forEach(c => c.classList.toggle("on", p >= +c.dataset.from && p < +c.dataset.to));
    $(".charge-hint").classList.toggle("on", p < 0.84);
    const step = Math.floor(p * 26);
    if (p > 0.04 && p < 0.84 && step !== lastStomp) {
      lastStomp = step;
      if (step % 2 === 0) { Sound.stomp(0.3 + p * 0.7); FX.shake(cMedia, 0.15 + p * 0.5); }
    }
    if (p > 0.84 && !roared) {
      roared = true;
      Sound.roar(1, 1.2, "bellow");
      FX.shake(document.getElementById("app"), 1.8);
      $(".charge").classList.add("flash");
      setTimeout(() => $(".charge") && $(".charge").classList.remove("flash"), 500);
      if (navigator.vibrate) navigator.vibrate([60, 40, 140]);
    }
    if (p < 0.7) roared = false;
  }, true);

  // colour blocks slide in, with real photos
  $$(".hall-block").forEach(b => {
    const dir = b.classList.contains("from-r") ? 1 : -1;
    const bg = $(".hb-bg", b), inner = $(".hb-inner", b), photos = $(".hb-photos", b);
    Scroll.add(b, p => {
      const e = ease(clamp(p * 2.2));
      bg.style.transform = `translateX(${dir * (1 - e) * 70}%)`;
      inner.style.transform = `translateX(${dir * (1 - e) * 30}%)`;
      inner.style.opacity = e;
      photos.style.transform = `translateX(${dir * (1 - e) * -40}%) translateY(${(0.5 - p) * 40}px)`;
      photos.style.opacity = e;
    });
    $$("img[data-wiki]", b).forEach(img => wiki(img.dataset.wiki).then(info => alive && setImg(img, [info.small, info.mid])));
    b.onclick = () => { setFilter(b.dataset.hall); scrollToEl($("#exhibits")); };
  });

  // gallery
  function setFilter(f) {
    galleryFilter = f;
    $$(".pill-f").forEach(p => { const on = p.dataset.f === f; p.classList.toggle("on", on); p.setAttribute("aria-selected", on); });
    $$(".card").forEach((c, i) => {
      const show = f === "all" || c.dataset.hall === f;
      if (show && c.hidden) { c.hidden = false; c.classList.remove("in"); void c.offsetWidth; setTimeout(() => c.classList.add("in"), 30 + (i % 6) * 40); }
      else if (!show) c.hidden = true;
    });
  }
  $$(".pill-f").forEach(p => p.onclick = () => { Sound.beep(880, 0.06); setFilter(p.dataset.f); });
  setFilter(galleryFilter);
  $$(".card").forEach((card, i) => {
    const img = $(".card-img", card);
    wiki(DINOS[i].wiki).then(info => alive && setImg(img, [info.mid, info.small, info.img], ok => card.classList.toggle("has-img", ok)));
    if (FINE) {
      const media = $(".card-media", card);
      card.addEventListener("pointermove", e => {
        const r = card.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        media.style.transform = `perspective(900px) rotateY(${x * 6}deg) rotateX(${-y * 6}deg)`;
      });
      card.addEventListener("pointerleave", () => (media.style.transform = ""));
    }
  });
  $("#scrollBadge").onclick = e => { e.preventDefault(); scrollToEl($("#exhibits")); };
};

function footer() {
  return `
  <footer class="foot wrap">
    <div class="foot-big"><span class="serif">${t("foot.big1")}</span> ${t("foot.big2")}</div>
    <div class="foot-row">
      <span>${t("foot.love")}</span>
      <span>10 · 12 · 2026</span>
      <span>${t("foot.photos")}</span>
      <span>${t("foot.voices")}</span>
    </div>
  </footer>`;
}

// =====================================================
//  MAP
// =====================================================
const MAP_W = 360, MAP_TOP = 170, MAP_STEP = 80;
function mapPoints() {
  const hallKeys = Object.keys(HALLS);
  const pts = DINOS.map((d, i) => ({ x: 180 + 100 * Math.sin(i * 0.8), y: MAP_TOP + i * MAP_STEP + hallKeys.indexOf(d.hall) * 70, kind: "dino", i }));
  const last = pts[pts.length - 1].y;
  pts.push({ x: 180, y: last + 160, kind: "hunt" });
  pts.push({ x: 110, y: last + 260, kind: "shop" });
  pts.push({ x: 250, y: last + 360, kind: "duel" });
  return pts;
}
function segPath(p0, p1, p2, p3) {
  const c1x = p1.x + (p2.x - p0.x) / 6, c1y = p1.y + (p2.y - p0.y) / 6;
  const c2x = p2.x - (p3.x - p1.x) / 6, c2y = p2.y - (p3.y - p1.y) / 6;
  return `M${p1.x.toFixed(1)} ${p1.y.toFixed(1)} C${c1x.toFixed(1)} ${c1y.toFixed(1)} ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
}
Views.map = view => {
  const s = Store.get(), pts = mapPoints();
  const height = pts[pts.length - 1].y + 120;
  const visitedCount = s.visited.length;
  const nextDino = DINOS.findIndex((d, i) => !s.visited.includes(i));
  const admin = Store.isAdmin();
  const tour = Store.tourDone(), huntDone = admin || s.hunt.done, hasTicket = admin || Store.owns("duel");
  const reached = k => {
    const p = pts[k];
    if (p.kind === "dino") return s.visited.includes(p.i);
    if (p.kind === "hunt") return tour;
    if (p.kind === "shop") return huntDone;
    return hasTicket;
  };
  const bands = Object.entries(HALLS).map(([key, h]) => {
    const idx = DINOS.map((d, i) => (d.hall === key ? i : -1)).filter(i => i >= 0);
    const y1 = pts[idx[0]].y - 78, y2 = pts[idx[idx.length - 1]].y + 40;
    return `<g class="hall"><rect x="6" y="${y1}" width="${MAP_W - 12}" height="${y2 - y1}" rx="22" fill="${h.color}" fill-opacity=".06" stroke="${h.color}" stroke-opacity=".35" stroke-dasharray="6 6"/>
      <text x="22" y="${y1 + 26}" class="hall-name" fill="${h.color}">${upper(LANG === "el" ? h.short : h.name)}</text>
      <text x="22" y="${y1 + 42}" class="hall-range">${h.range}</text></g>`;
  }).join("");
  const wingTop = pts[DINOS.length].y - 78;
  const wing = `<g class="hall"><rect x="6" y="${wingTop}" width="${MAP_W - 12}" height="${height - wingTop - 20}" rx="22" fill="#ffd84a" fill-opacity=".1" stroke="#ffd84a" stroke-opacity=".6"/>
    <text x="22" y="${wingTop + 26}" class="hall-name" fill="#ffd84a">${upper(t("map.wing"))}</text>
    <text x="22" y="${wingTop + 42}" class="hall-range">${t("map.wingSub")}</text></g>`;
  let track = "", gold = "";
  for (let k = 0; k < pts.length - 1; k++) {
    const d = segPath(pts[Math.max(0, k - 1)], pts[k], pts[k + 1], pts[Math.min(pts.length - 1, k + 2)]);
    track += d + " ";
    if (reached(k) && reached(k + 1)) gold += `<path class="seg" pathLength="1" style="--d:${(k * 0.05).toFixed(2)}s" d="${d}"/>`;
  }
  const stations = pts.map((p, k) => {
    if (p.kind === "dino") {
      const d = DINOS[p.i], v = s.visited.includes(p.i), isNext = p.i === nextDino, right = p.x <= 180;
      return `<a href="#/dino/${p.i + 1}" class="station ${v ? "visited" : ""} ${isNext ? "next" : ""}" style="--d:${(k * 0.04).toFixed(2)}s" aria-label="${t("map.stationAria", p.i + 1, d.name, v)}">
        <g transform="translate(${p.x.toFixed(1)} ${p.y})">
          <circle class="halo" r="31"/><circle class="dot" r="23" style="--hc:${HALLS[d.hall].color}"/>
          ${v ? `<g transform="translate(-10 -10) scale(.85)" class="tick">${ICONS.check}</g>` : `<text class="num" y="6">${p.i + 1}</text>`}
          <text class="label" x="${right ? 34 : -34}" y="5" text-anchor="${right ? "start" : "end"}">${d.name}</text>
        </g></a>`;
    }
    const meta = {
      hunt: { href: "#/hunt", label: t("menu.hunt"), ic: "hourglass", open: tour, why: t("map.whyHunt", DINOS.length) },
      shop: { href: "#/shop", label: t("menu.shop"), ic: "bag", open: huntDone, why: t("map.whyShop") },
      duel: { href: "#/duel", label: t("menu.duel"), ic: "swords", open: hasTicket, why: t("map.whyDuel") }
    }[p.kind];
    const right = p.x <= 180;
    return `<a href="${meta.open ? meta.href : "#/map"}" class="station wing-st ${meta.open ? "open" : "locked"}" data-why="${meta.why}" style="--d:${(k * 0.04).toFixed(2)}s" aria-label="${meta.label}${meta.open ? "" : t("map.locked")}">
      <g transform="translate(${p.x} ${p.y})"><circle class="halo" r="38"/><circle class="dot" r="30"/>
        <g transform="translate(-12 -12)" class="wing-ic">${meta.open ? ICONS[meta.ic] : ICONS.lock}</g>
        <text class="label big" x="${right ? 42 : -42}" y="6" text-anchor="${right ? "start" : "end"}">${meta.label}</text></g></a>`;
  }).join("");

  view.innerHTML = `
  <section class="map-page wrap">
    <header class="page-head">
      <p class="kicker" data-decode>${t("map.kicker")}</p>
      <h1 class="section-title"><span class="serif">${t("map.pre")}</span> ${t("map.title")}</h1>
      <p class="lead">${tour ? t("map.open") : t("map.closed", DINOS.length)}</p>
      <div class="progress" role="progressbar" aria-valuemin="0" aria-valuemax="${DINOS.length}" aria-valuenow="${visitedCount}"><div class="progress-fill" style="--p:${(visitedCount / DINOS.length) * 100}%"></div></div>
      <p class="small muted">${t("map.progress", visitedCount, DINOS.length)}</p>
    </header>
    <svg class="map" viewBox="0 0 ${MAP_W} ${height}" role="group" aria-label="${t("map.kicker")}">${bands}${wing}<path class="track" d="${track}"/>${gold}${stations}</svg>
  </section>
  ${footer()}`;
  $$(".station.locked").forEach(a => a.addEventListener("click", e => { e.preventDefault(); Sound.buzzer(); toast(a.dataset.why); }));
  const target = $(".station.next") || (tour ? $$(".station.wing-st.open").pop() : null);
  if (target && visitedCount > 0) setTimeout(() => target.scrollIntoView({ behavior: REDUCED ? "auto" : "smooth", block: "center" }), 500);
};

// =====================================================
//  EXHIBIT
// =====================================================
function narration(d) { return t("ex.narration", d); }
Views.dino = (view, arg) => {
  const i = clamp(parseInt(arg, 10) - 1, 0, DINOS.length - 1);
  const d = DINOS[i], hall = HALLS[d.hall];
  const firstVisit = !Store.get().visited.includes(i);
  Store.visit(i);
  const last = i === DINOS.length - 1;
  const next = last ? null : DINOS[i + 1];
  const lenPct = Math.min(100, (d.len / 26) * 100), humanPct = (1.75 / 26) * 100;
  const mya = parseFloat(d.mya);

  view.innerHTML = `
  <article class="ex" style="--hall:${hall.color}">
    <section class="ex-stage" id="exStage">
      <div class="ex-sticky">
        <div class="ex-media" id="exMedia" data-cursor="${t("cursor.roar")}">
          <img id="exImg" alt="${d.name}">
          <span class="fallback" aria-hidden="true"></span>
          <span class="spotlight"></span>
        </div>
        <div class="ex-shade"></div>
        <div class="ex-top wrap">
          <a href="#/" class="chip">${icon("left")} ${t("nav.museum")}</a>
          <p class="ex-no" data-decode>${t("ex.no", pad2(i + 1), DINOS.length, hall.name)}</p>
        </div>
        <div class="ex-title wrap" id="exTitle">
          <p class="ex-era"><span class="dot"></span>${t("ex.era", d.period, d.mya)}</p>
          <h1 class="ex-name ${d.name.length > (LANG === "el" ? 12 : 14) ? "long" : ""}" aria-label="${d.name}">${splitLetters(d.name)}</h1>
          <p class="ex-meaning serif">${LANG === "el" ? `«${d.meaning}»` : `“${d.meaning}”`}</p>
          <div class="ex-controls">
            <button class="pill gold" id="hearBtn">${icon("play")} <span>${t("ex.hear")}</span></button>
            <button class="pill" id="roarBtn" data-cursor="${t("cursor.roar")}">${icon("roar")} ${t("ex.roar")}</button>
            ${d.live ? `<button class="pill" id="liveBtn" data-cursor="3D">${icon("rotate")} ${t("ex.live")}</button>` : ""}
            ${d.scan ? `<button class="pill" id="scanBtn" data-cursor="${t("cursor.spin")}">${icon("rotate")} ${t("ex.fossil")}</button>` : ""}
          </div>
          <div class="voice" id="voice" aria-hidden="true">${"<i></i>".repeat(18)}</div>
        </div>
        <p class="ex-credit" id="exCredit"></p>
      </div>
    </section>

    <section class="ex-facts paper">
      <div class="gridlines" aria-hidden="true"></div>
      <div class="wrap">
        <p class="kicker" data-decode>${t("ex.specimen")}</p>
        <div class="bignums">
          <div class="bignum" data-reveal><span class="n" data-count="${mya}">0</span><span class="u">${t("ex.mya")}</span></div>
          <div class="bignum" data-reveal><span class="n" data-count="${d.len}" data-dec="${d.len % 1 ? 1 : 0}">0</span><span class="u">${t("ex.long")}</span></div>
          <div class="bignum" data-reveal><span class="n txt">${d.weight.replace(/^(about|περίπου) /, "")}</span><span class="u">${t("ex.weight")}</span></div>
          <div class="bignum" data-reveal><span class="n txt">${d.diet}</span><span class="u">${t("ex.diet")}</span></div>
        </div>
        <p class="found" data-reveal>${t("ex.found", d.found)}</p>
        <div class="size" data-reveal>
          <div class="size-row"><svg class="human" viewBox="0 0 20 40" style="width:${Math.max(humanPct, 3.5)}%" aria-hidden="true"><circle cx="10" cy="5" r="4"/><path d="M10 10v15M10 25l-5 13M10 25l5 13M3 15h14"/></svg><span class="size-label">${t("ex.you")}</span></div>
          <div class="size-row"><div class="size-bar" style="--w:${lenPct}%"></div><span class="size-label">${t("ex.len", d.name, num(d.len))}</span></div>
        </div>
      </div>
    </section>

    ${d.live || d.scan ? `
    <section class="ex-scan wrap">
      <p class="kicker" data-decode>${t("ex.in3d")}</p>
      <div class="scan-grid">
        ${d.live ? `
        <button class="scan-card" id="liveCard" data-reveal data-cursor="3D">
          <span class="scan-label">${t("ex.meetAlive")}</span>
          <span class="scan-title">${d.name}</span>
          <span class="scan-note">${t("ex.liveNote", d.live.by)}</span>
          <span class="scan-go">${icon("rotate")} ${t("ex.open3d")}</span>
        </button>` : ""}
        ${d.scan ? `
        <button class="scan-card fossil" id="scanCard" data-reveal data-cursor="${t("cursor.spin")}">
          <span class="scan-label">${t("scan.scanKicker")}</span>
          <span class="scan-title">${d.scan.cousin ? t("ex.cousinTitle") : t("ex.realBones")}</span>
          <span class="scan-note">${d.scan.cousin ? t("ex.cousinNote", d.name, d.scan.cousin) : ""}${t("ex.scanNote", d.scan.title, d.scan.by)}</span>
          <span class="scan-go">${icon("rotate")} ${t("ex.spin")}</span>
        </button>` : ""}
      </div>
    </section>` : ""}

    <section class="ex-strip" id="exStrip">
      <div class="strip-pin">
        <div class="wrap strip-head">
          <p class="kicker" data-decode>${t("ex.collection")}</p>
          <p class="small muted">${t("ex.stripNote")}</p>
        </div>
        <div class="strip" id="strip" aria-label="${t("ex.morePhotos", d.name)}"></div>
      </div>
    </section>

    <section class="ex-know wrap">
      <p class="kicker" data-decode>${t("ex.know")}</p>
      <blockquote class="quote serif" data-reveal>${d.fact}</blockquote>
      <p class="more" data-reveal>${d.more}</p>
      <div class="wiki-box" id="wikiBox" hidden data-reveal>
        <p class="kicker">${t("ex.encyclopedia")}</p>
        <p id="extract"></p>
        <a id="wikiLink" target="_blank" rel="noopener">${t("ex.readMore")} ${icon("dr")}</a>
      </div>
    </section>

    <a class="ex-next" href="${last ? "#/hunt" : `#/dino/${i + 2}`}" data-cursor="${t("cursor.next")}">
      <span class="next-media"><img id="nextImg" alt=""></span>
      <span class="next-text wrap">
        <span class="kicker">${last ? t("ex.tourDone") : t("ex.next", pad2(i + 2))}</span>
        <span class="next-name">${last ? t("ex.gameWing") : next.name}</span>
        <span class="next-go">${last ? t("ex.enter") : t("ex.continue")} ${icon("dr")}</span>
      </span>
    </a>
  </article>
  ${footer()}`;

  if (firstVisit && Store.get().visited.length === DINOS.length) setTimeout(() => { Sound.chime(); toast(t("ex.tourToast")); }, 1800);

  let alive = true; onLeave(() => (alive = false));
  const media = $("#exMedia"), img = $("#exImg"), title = $("#exTitle");

  function showExtract(text, url) {
    if (!alive || !text) return;
    $("#wikiLink").href = url;
    $("#extract").textContent = (text.match(/[^.!?]+[.!?]+/g) || [text]).slice(0, 3).join(" ").trim();
    $("#wikiBox").hidden = false;
  }
  if (LANG === "el") wikiEl(d.wiki).then(x => showExtract(x.extract, x.url));

  // the real photo: emerges from shadow, then roars
  wiki(d.wiki).then(info => {
    if (!alive) return;
    if (LANG === "en") showExtract(info.extract, info.url);
    setImg(img, [info.img, info.mid, info.small], ok => {
      if (!alive) return;
      media.classList.toggle("has-img", ok);
      $("#exCredit").innerHTML = ok ? `${t("ex.photo")}: <a href="${info.url}" target="_blank" rel="noopener">Wikipedia / Wikimedia Commons</a>` : "";
      if (ok) setTimeout(() => {
        if (!alive) return;
        media.classList.add("revealed");
        Sound.roar(d.size, 0.75, d.voice);
        FX.shake(media, 0.6 + d.size * 0.6);
        FX.dust(media);
      }, 700);
    });
  });

  // scroll: push into the photo until it lunges at you
  let lunged = false;
  Scroll.add($("#exStage"), p => {
    const e = ease(clamp(p * 1.1));
    media.style.setProperty("--zoom", 1 + e * 0.75);
    title.style.opacity = clamp(1 - p * 2.2);
    title.style.transform = `translateY(${-p * 70}px)`;
    if (p > 0.8 && !lunged) { lunged = true; roar(); }
    if (p < 0.55) lunged = false;
  }, true);
  if (FINE) {
    const mv = e => { media.style.setProperty("--mx", e.clientX / innerWidth - 0.5); media.style.setProperty("--my", e.clientY / innerHeight - 0.5); };
    addEventListener("pointermove", mv); onLeave(() => removeEventListener("pointermove", mv));
  }

  function roar() {
    Sound.init();
    Sound.roar(d.size, 1, d.voice);
    FX.shake(document.getElementById("app"), 0.6 + d.size * 0.8);
    media.classList.remove("lunge"); void media.offsetWidth; media.classList.add("lunge");
    if (navigator.vibrate) navigator.vibrate(80);
  }
  media.addEventListener("dblclick", roar);
  let lastTap = 0;
  media.addEventListener("pointerup", e => { if (e.pointerType !== "touch") return; const n = performance.now(); if (n - lastTap < 300) roar(); lastTap = n; });
  $("#roarBtn").onclick = e => { FX.burstAt(e.currentTarget, { count: 18, colors: ["#e9dcb0", "#b5aa88"], speed: 4 }); roar(); };
  if (d.live) { $("#liveBtn").onclick = () => openScan(d, "live"); $("#liveCard").onclick = () => openScan(d, "live"); }
  if (d.scan) { $("#scanBtn").onclick = () => openScan(d, "scan"); $("#scanCard").onclick = () => openScan(d, "scan"); }

  // more real photos
  const strip = $("#strip");
  mediaList(d.wiki).then(list => {
    if (!alive) return;
    const lead = (img.currentSrc || img.src || "").split("/").pop();
    const items = list.filter(it => !lead || !it.src.endsWith(lead)).slice(0, 8);
    if (!items.length) { $(".ex-strip").hidden = true; return; }
    strip.innerHTML = items.map((it, k) => `
      <figure class="strip-item" style="--k:${k}">
        <img src="${it.src}" alt="${(it.caption || d.name).replace(/"/g, "&quot;").slice(0, 120)}" loading="lazy">
        ${it.caption ? `<figcaption>${it.caption.replace(/</g, "&lt;").slice(0, 140)}</figcaption>` : ""}
      </figure>`).join("");
    $$(".strip-item img", strip).forEach(im => (im.onerror = () => { im.closest(".strip-item").remove(); layoutStrip(); }));
    layoutStrip();
  });

  // Pin the photo strip: while it is on screen, vertical scrolling slides the
  // photos sideways; once the last photo is in view the page carries on down.
  const stripSec = $("#exStrip"), pin = $(".strip-pin", stripSec);
  let stripDist = 0, stripTick = 0;
  function moveStrip() {
    stripTick = 0;
    const p = stripDist ? Math.min(1, Math.max(0, -stripSec.getBoundingClientRect().top / stripDist)) : 0;
    strip.style.transform = `translate3d(${-p * stripDist}px,0,0)`;
  }
  function layoutStrip() {
    if (!alive) return;
    stripDist = Math.max(0, strip.scrollWidth - pin.clientWidth);
    stripSec.style.height = `${pin.offsetHeight + stripDist}px`;
    moveStrip();
  }
  const onStripScroll = () => { if (!stripTick) stripTick = requestAnimationFrame(moveStrip); };
  addEventListener("scroll", onStripScroll, { passive: true });
  addEventListener("resize", layoutStrip);
  onLeave(() => { removeEventListener("scroll", onStripScroll); removeEventListener("resize", layoutStrip); cancelAnimationFrame(stripTick); });
  layoutStrip();

  if (next) wiki(next.wiki).then(info => alive && setImg($("#nextImg"), [info.mid, info.small], ok => $(".ex-next") && $(".ex-next").classList.toggle("has-img", ok)));
  else $("#nextImg").src = "images/coin.png";

  // narration
  const hear = $("#hearBtn"), voice = $("#voice");
  let speaking = false;
  const setSpeaking = on => {
    speaking = on;
    voice.classList.toggle("on", on);
    hear.innerHTML = on ? `${icon("stop")} <span>${t("ex.stop")}</span>` : `${icon("play")} <span>${t("ex.hear")}</span>`;
  };
  hear.onclick = () => {
    Sound.init();
    if (speaking) { Sound.stopSpeaking(); setSpeaking(false); return; }
    if (Sound.muted) { toast(t("ex.soundOff")); return; }
    const ok = Sound.speak(narration(d), () => alive && setSpeaking(false));
    if (ok) setSpeaking(true); else toast(t("ex.noSpeech"));
  };
  onLeave(() => Sound.stopSpeaking());
};

// ---------- language switch ----------
// Called by setLang() in i18n.js after the data and the static text have been swapped.
let booted = false;
function onLangChange() {
  Sound.stopSpeaking();
  if (!$("#resetPanel").hidden) paintReset();
  if (!$("#photosList").hidden) paintPhotos();
  if (!booted) return;
  // never interrupt a running duel round: the board repaints in the new language on the next move
  if (currentRoute().name === "duel" && typeof R !== "undefined" && R.active) return;
  render();
}

// =====================================================
//  BOOT
// =====================================================
document.addEventListener("DOMContentLoaded", async () => {
  FX.mount();
  Sound.prefetch();
  initCursor();
  initSmoothScroll();
  if (new URLSearchParams(location.search).get("reset") === "1") { Store.reset(); history.replaceState(null, "", location.pathname + location.hash); }

  $("#wallet").addEventListener("click", curatorTap);
  $("#soundBtn").addEventListener("click", () => { Sound.init(); Sound.toggleMute(); if (!Sound.mood) Sound.setMood(moodFor(currentRoute().name)); updateBar(); });
  $("#menuBtn").addEventListener("click", () => (document.body.classList.contains("menu-open") ? closeMenu() : openMenu()));
  $$(".menu-links a").forEach(a => a.addEventListener("click", closeMenu));
  addEventListener("keydown", e => { if (e.key === "Escape") { closeMenu(); closeScan(); closeReset(); if (!$("#photosPanel").hidden) closePhotos(); } });
  $("#scanClose").addEventListener("click", closeScan);
  $("#resetGameBtn").addEventListener("click", () => openReset("game"));
  $("#resetMuseumBtn").addEventListener("click", () => openReset("museum"));
  $("#photosOpen").addEventListener("click", openPhotos);
  $("#logoutBtn").addEventListener("click", logout);
  $("#photosDone").addEventListener("click", closePhotos);
  $("#photosPanel").addEventListener("click", e => { if (e.target.id === "photosPanel") closePhotos(); });
  $("#photosPinForm").addEventListener("submit", e => {
    e.preventDefault();
    if ($("#photosPin").value.trim() !== CONFIG.curatorPin) { $("#photosErr").textContent = t("photos.wrongPin"); Sound.buzzer(); $("#photosPin").value = ""; return; }
    $("#photosPinForm").hidden = true; $("#photosList").hidden = false; $("#photosNote").hidden = false;
    paintPhotos();
  });
  Photos.loadAll().then(() => { if (currentRoute().name === "shop") render(); });
  $("#resetNo").addEventListener("click", closeReset);
  $("#resetYes").addEventListener("click", doReset);
  $("#resetPanel").addEventListener("click", e => { if (e.target.id === "resetPanel") closeReset(); });
  onLeaveGlobal = closeScan;
  addEventListener("hashchange", () => { if (location.hash === "#exhibits") { history.replaceState(null, "", "#/"); return; } navigate(); });

  if (!hasAccess()) document.body.classList.add("locked");
  render();
  booted = true;
  await runLoader();
  $("#loader").classList.add("done");
  setTimeout(() => ($("#loader").hidden = true), 900);
  prefetchWiki();
  applyRole();
  await showGate();
  // someone may have just logged in as admin at the gate: redraw so everything is unlocked
  if (Store.isAdmin()) { applyRole(); render(); }
});
