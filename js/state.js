// ---------- Shop photos uploaded from the curator panel ----------
// Saved on this device only (IndexedDB). Each record: { src: dataURL, cut: true if it has a transparent background }
const Photos = (() => {
  const mem = {};
  let dbp = null;
  const db = () => dbp || (dbp = new Promise((res, rej) => {
    if (!window.indexedDB) return rej(new Error("no indexedDB"));
    const r = indexedDB.open("dinoMuseumPhotos", 1);
    r.onupgradeneeded = () => r.result.createObjectStore("photos");
    r.onsuccess = () => res(r.result);
    r.onerror = () => rej(r.error);
  }));
  const tx = (mode, fn) => db().then(d => new Promise((res, rej) => {
    const t = d.transaction("photos", mode), st = t.objectStore("photos"), out = fn(st);
    t.oncomplete = () => res(out && out.result);
    t.onerror = () => rej(t.error);
  }));
  return {
    async loadAll() {
      try {
        await tx("readonly", st => { const req = st.openCursor(); req.onsuccess = () => { const c = req.result; if (c) { mem[c.key] = c.value; c.continue(); } }; return null; });
      } catch (e) {}
      return mem;
    },
    get: id => mem[id] || null,
    async set(id, rec) { mem[id] = rec; try { await tx("readwrite", st => st.put(rec, id)); return true; } catch (e) { return false; } },
    async remove(id) { delete mem[id]; try { await tx("readwrite", st => st.delete(id)); } catch (e) {} }
  };
})();

// shrink a picked photo to max 1100px and detect a transparent background
function preparePhoto(file) {
  return new Promise((res, rej) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => {
      const k = Math.min(1, 1100 / Math.max(img.width, img.height));
      const w = Math.round(img.width * k), h = Math.round(img.height * k);
      const c = document.createElement("canvas"); c.width = w; c.height = h;
      const g = c.getContext("2d"); g.drawImage(img, 0, 0, w, h);
      let cut = false;
      try {
        const px = g.getImageData(0, 0, w, h).data;
        let clear = 0, n = 0;
        for (let i = 3; i < px.length; i += 4 * 97) { n++; if (px[i] < 20) clear++; }
        cut = clear / n > 0.08;
      } catch (e) {}
      URL.revokeObjectURL(url);
      res({ src: cut ? c.toDataURL("image/png") : c.toDataURL("image/jpeg", 0.85), cut });
    };
    img.onerror = () => { URL.revokeObjectURL(url); rej(new Error("not an image")); };
    img.src = url;
  });
}

// Progress is saved in the browser on her phone.
const Store = (() => {
  const KEY = "goldenDinoMuseum";
  const fresh = () => ({
    visited: [],
    unlocked: false,                        // curator override for the Game Wing
    hunt: { start: null, found: 0, done: false },
    bonus: 0,                               // coins added or removed by the curator
    bought: [],
    duel: { her: 0, cur: 0, round: 1, winner: null }
  });

  let s = fresh();
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (saved && typeof saved === "object") s = Object.assign(fresh(), saved);
  } catch (e) {}

  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} };

  return {
    get: () => s,
    save,
    reset() { s = fresh(); save(); },
    resetWing() { const f = fresh(); s.hunt = f.hunt; s.bought = f.bought; s.duel = f.duel; s.bonus = 0; save(); },
    visit(i) { if (!s.visited.includes(i)) { s.visited.push(i); save(); } },
    // Logged in with the admin password: every room and treasure is open.
    isAdmin: () => { try { return !!CONFIG.adminCodeHash && localStorage.getItem("dinoAccess") === CONFIG.adminCodeHash; } catch (e) { return false; } },
    tourDone: () => Store.isAdmin() || s.unlocked || !CONFIG.requireFullTour || s.visited.length >= DINOS.length,
    spent: () => s.bought.reduce((t, id) => t + ((CONFIG.catalog.find(c => c.id === id) || {}).price || 0), 0),
    coins: () => s.hunt.found + s.bonus - Store.spent(),
    owns: id => s.bought.includes(id)
  };
})();
