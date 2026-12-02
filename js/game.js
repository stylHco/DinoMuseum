// =====================================================
//  THE GAME WING — coin hunt, gift shop and final duel
// =====================================================

// Big 3-2-1-GO overlay
function countdown(words = ["3", "2", "1", "GO!"]) {
  return new Promise(res => {
    const o = document.createElement("div");
    o.className = "countdown";
    document.body.appendChild(o);
    words.forEach((w, k) => setTimeout(() => {
      o.innerHTML = `<span>${w}</span>`;
      const last = k === words.length - 1;
      Sound.beep(last ? 990 : 660, last ? 0.4 : 0.18);
      if (last) { Sound.roar(0.9, 0.9); FX.shake(document.body, 1); }
    }, k * 850));
    setTimeout(() => { o.classList.add("out"); setTimeout(() => o.remove(), 400); res(); }, words.length * 850);
  });
}

// ---------------- HIDDEN PRIZES ----------------
// A hidden prize is never drawn as a picture. Instead a black shape is cut out in the picture's
// outline (CSS mask) with a gold outline around it and a big "?". If anything fails, the worst case
// is a plain black box, so the real prize can never show before it's bought / won.
const esc = s => String(s).replace(/&/g, "&amp;").replace(/"/g, "&quot;");
// Your own picture (images/custom/<id>.png or .jpg) wins; without one the built-in default shows.
const artSrcs = item => [`images/custom/${item.id}.png`, `images/custom/${item.id}.jpg`, item.image];
function nextArt(img) {
  const rest = (img.dataset.next || "").split("|").filter(Boolean);
  if (!rest.length) { img.onerror = null; return; }
  img.dataset.next = rest.slice(1).join("|");
  img.src = rest[0];
}
function realArt(srcs, alt) {
  const [first, ...rest] = srcs.filter(Boolean);
  return `<img src="${first}" data-next="${esc(rest.join("|"))}" alt="${esc(alt)}" onerror="nextArt(this)">`;
}
function hiddenArt(srcs) {
  return `<span class="sil-wrap" aria-hidden="true"><span class="sil" data-srcs="${esc(srcs.filter(Boolean).join("|"))}"></span></span>
          <span class="mystery-mark" aria-hidden="true">?</span>`;
}
// give each black shape the outline of the first picture that actually loads
function shapeHidden(root) {
  $$(".sil[data-srcs]", root).forEach(async el => {
    for (const src of el.dataset.srcs.split("|")) {
      const ok = await new Promise(r => { const i = new Image(); i.onload = () => r(true); i.onerror = () => r(false); i.src = src; });
      if (ok) { el.style.webkitMaskImage = el.style.maskImage = `url("${src}")`; el.classList.add("shaped"); break; }
    }
    el.classList.add("ready");
  });
}

function lockedPanel(view, title, text, href, label) {
  view.innerHTML = `
  <section class="locked-panel">
    <div class="lock-badge">${icon("lock")}</div>
    <h1 class="title-l">${title}</h1>
    <p class="lead">${text}</p>
    <a class="btn" href="${href}" data-go="zoom">${label}</a>
  </section>`;
}

// ---------------- COIN HUNT ----------------
Views.hunt = view => {
  const s = Store.get(), h = s.hunt;
  const TOTAL_MS = CONFIG.huntMinutes * 60000;

  if (!Store.tourDone()) {
    return lockedPanel(view, "The Game Wing is closed", `Visit all ${DINOS.length} dinosaurs first. You've seen ${s.visited.length}.`, "#/map", "Back to the map");
  }

  const remaining = () => TOTAL_MS - (Date.now() - h.start);

  function finish(all) {
    if (h.done) return;
    h.done = true; Store.save();
    Sound.setMood("museum");
    if (all) { Sound.fanfare(); setTimeout(() => Sound.roar(1), 900); }
    else { Sound.buzzer(); setTimeout(() => Sound.roar(0.9), 700); }
    FX.shake(document.getElementById("app"), 1.2);
    FX.coinRain(Math.min(20 + h.found * 4, 100));
    setTimeout(() => Sound.speak(all
      ? `Incredible! You found all ${CONFIG.totalCoins} coins!`
      : `Time's up! You found ${h.found} coins. Spend them wisely in the gift shop.`), 1600);
    paint();
  }

  function paint() {
    // --- results ---
    if (h.done) {
      view.innerHTML = `
      <section class="hunt-done">
        <p class="kicker">The Coin Hunt is over</p>
        <img class="big-coin spin" src="images/coin.png" alt="">
        <h1 class="title-xl">You found <span class="gold">${h.found}</span> coin${h.found === 1 ? "" : "s"}!</h1>
        <p class="lead">${h.found >= CONFIG.totalCoins ? "Every single one. A true fossil hunter." : `Out of ${CONFIG.totalCoins} hidden around the museum.`}</p>
        <a class="btn btn-xl" href="#/shop" data-go="zoom">${icon("bag")} Open the Gift Shop</a>
        <a class="btn ghost" href="#/map" data-go="fade">${icon("map")} Map</a>
      </section>`;
      return;
    }

    // --- intro ---
    if (!h.start) {
      view.innerHTML = `
      <section class="hunt-intro">
        <p class="kicker">The Game Wing · Part 1</p>
        <h1 class="title-xl">The Golden Coin Hunt</h1>
        <div class="big-stats">
          <div><span class="big-n">${CONFIG.totalCoins}</span><span>golden coins</span></div>
          <div><span class="big-n">${CONFIG.huntMinutes}:00</span><span>minutes</span></div>
        </div>
        <ol class="steps">
          <li>${CONFIG.totalCoins} golden dino coins are hidden around the house.</li>
          <li>You have ${CONFIG.huntMinutes} minutes. The clock starts when you press Start.</li>
          <li>Every time you find one, tap <b>I found one!</b></li>
          <li>Every coin you find can be spent in the Gift Shop. The Final Duel is in there too.</li>
        </ol>
        <img class="big-coin float" src="images/coin.png" alt="What the coins look like">
        <p class="small muted">This is what you're looking for.</p>
        <button class="btn btn-xl pulse" id="startHunt">Start the hunt</button>
      </section>`;
      $("#startHunt").onclick = async () => {
        Sound.init();
        $("#startHunt").disabled = true;
        await countdown();
        h.start = Date.now(); h.found = 0; Store.save();
        Sound.setMood("hunt");
        paint();
      };
      return;
    }

    // --- running ---
    if (remaining() <= 0) return finish(false);
    const C = 2 * Math.PI * 108;
    view.innerHTML = `
    <section class="hunt-run">
      <p class="kicker">Hunt in progress</p>
      <div class="ring-wrap">
        <svg class="ring" viewBox="0 0 240 240" aria-hidden="true">
          <circle class="ring-bg" cx="120" cy="120" r="108"/>
          <circle class="ring-fg" id="ringFg" cx="120" cy="120" r="108" stroke-dasharray="${C}" stroke-dashoffset="0"/>
        </svg>
        <div class="ring-center">
          <div class="time" id="time" role="timer">${fmtTime(remaining())}</div>
          <div class="small muted">left</div>
        </div>
      </div>
      <div class="found"><span class="found-n" id="foundN">${h.found}</span><span class="found-of">/ ${CONFIG.totalCoins} coins</span></div>
      <button class="coin-btn" id="plusBtn"><img src="images/coin.png" alt=""><span>I found one!</span></button>
      <div class="tray" id="tray">${Array.from({ length: CONFIG.totalCoins }, (_, k) => `<i class="${k < h.found ? "on" : ""}"></i>`).join("")}</div>
      <div class="row-btns">
        <button class="btn ghost small" id="undoBtn">Undo</button>
        <button class="btn ghost small" id="endBtn">Finish early</button>
      </div>
    </section>`;

    const ring = $("#ringFg"), time = $("#time"), wrap = $(".hunt-run");
    let lastSec = null;
    const said = {};
    const announce = [[600, "Ten minutes left!"], [300, "Five minutes left!"], [60, "One minute left! Hurry!"], [10, null]];
    const timer = setInterval(() => {
      const rem = remaining();
      if (rem <= 0) { clearInterval(timer); finish(false); return; }
      const sec = Math.ceil(rem / 1000);
      ring.style.strokeDashoffset = (C * (1 - rem / TOTAL_MS)).toFixed(1);
      time.textContent = fmtTime(rem);
      wrap.classList.toggle("urgent", sec <= 60);
      if (sec !== lastSec) {
        if (sec <= 10) Sound.tick(true);
        else if (sec <= 60) Sound.tick(false);
        for (const [at, text] of announce) {
          if (sec === at && !said[at] && sec < CONFIG.huntMinutes * 60) {
            said[at] = true;
            if (text) { Sound.speak(text); toast(text); }
          }
        }
        lastSec = sec;
      }
    }, 200);
    onLeave(() => clearInterval(timer));

    const refresh = () => {
      $("#foundN").textContent = h.found;
      $$("#tray i").forEach((el, k) => el.classList.toggle("on", k < h.found));
      bumpWallet();
    };

    $("#plusBtn").onclick = e => {
      if (h.found >= CONFIG.totalCoins) return;
      h.found++; Store.save();
      Sound.coin();
      if (navigator.vibrate) navigator.vibrate(40);
      FX.burstAt(e.currentTarget, { count: 22 });
      FX.flyCoin(e.currentTarget, $("#wallet"));
      const n = $("#foundN"); n.classList.remove("pop"); void n.offsetWidth; n.classList.add("pop");
      refresh();
      if (h.found === CONFIG.totalCoins) { clearInterval(timer); setTimeout(() => finish(true), 600); }
    };
    $("#undoBtn").onclick = () => { if (h.found > 0) { h.found--; Store.save(); Sound.thump(); refresh(); } };
    $("#endBtn").onclick = () => { if (confirm("Finish the hunt now? You keep the coins you found.")) { clearInterval(timer); finish(h.found >= CONFIG.totalCoins); } };
  }

  paint();
};

// ---------------- GIFT SHOP ----------------
Views.shop = view => {
  const s = Store.get();
  if (!s.hunt.done && !Store.isAdmin()) {
    return lockedPanel(view, "The Gift Shop is closed", "Finish the coin hunt first. Every coin you find can be spent here.", "#/hunt", "Go to the Coin Hunt");
  }

  const nameOf = id => (CONFIG.catalog.find(c => c.id === id) || {}).name;

  function card(item) {
    const owned = Store.owns(item.id);
    const seen = owned;   // hidden until bought, for everyone (the admin sees the shop exactly as she will)
    const photo = Photos.get(item.id);
    const missing = (item.requires || []).filter(r => !Store.owns(r));
    const short = Store.coins() < item.price;
    let btn = "";
    if (!owned) {
      const why = missing.length ? `Needs ${missing.map(nameOf).join(" + ")}` : short ? `You need ${item.price - Store.coins()} more` : "";
      btn = `<button class="btn buy ${missing.length || short ? "cant" : ""}" data-id="${item.id}">
          Buy · <b>${item.price}</b> <img src="images/coin.png" alt="coins">
        </button>${why ? `<p class="why">${why}</p>` : ""}`;
    }
    return `
    <article class="item ${owned ? "owned" : ""} ${item.id === "duel" ? "feature" : ""}" id="item-${item.id}">
      ${owned ? `<span class="owned-badge">${icon("check")} Yours</span>` : `<span class="price-tag">${item.price}</span>`}
      <div class="item-art">${seen ? realArt([photo && photo.src, ...artSrcs(item)], item.name) : hiddenArt([photo && photo.src, ...artSrcs(item)])}</div>
      <p class="item-tag">${item.tag}</p>
      <h3 class="item-name">${seen || !item.mystery ? item.name : "???"}</h3>
      <p class="item-desc">${item.desc}</p>
      ${owned ? `<p class="item-reveal">${item.reveal}</p>${item.id === "duel" ? `<a class="btn" href="#/duel" data-go="zoom">${icon("swords")} Enter the arena</a>` : ""}` : btn}
    </article>`;
  }

  function paint() {
    view.innerHTML = `
    <section class="shop">
      <p class="kicker">The Game Wing · Part 2</p>
      <h1 class="title-xl">The Mystery Gift Shop</h1>
      <p class="lead">Every treasure hides in the shadows until it's yours. Spend wisely.</p>
      <div class="purse"><img src="images/coin.png" alt=""><span><b id="purseN">${Store.coins()}</b> coin${Store.coins() === 1 ? "" : "s"} to spend</span></div>
      <div class="items">${CONFIG.catalog.map(card).join("")}</div>
    </section>`;

    $$(".buy").forEach(b => b.onclick = () => buy(b.dataset.id, b));
    shapeHidden(view);
  }



  async function buy(id, btn) {
    const item = CONFIG.catalog.find(c => c.id === id);
    const missing = (item.requires || []).filter(r => !Store.owns(r));
    if (missing.length) { Sound.buzzer(); toast(`First buy ${missing.map(nameOf).join(" and ")}.`); return; }
    if (Store.coins() < item.price) { Sound.buzzer(); toast(`You need ${item.price - Store.coins()} more coin(s).`); FX.shake(btn, 0.4); return; }

    $$(".buy").forEach(b => (b.disabled = true));
    const cardEl = $("#item-" + id), art = $(".item-art", cardEl);
    const flights = [];
    for (let k = 0; k < Math.min(item.price, 9); k++) {
      flights.push(FX.flyCoin($("#wallet"), art, k * 110).then(() => Sound.coin()));
    }
    Store.get().bought.push(id); Store.save();
    bumpWallet();
    $("#purseN").textContent = Store.coins();
    await Promise.all(flights);

    // the reveal
    cardEl.classList.add("revealing");
    const ph = Photos.get(item.id);
    art.innerHTML = realArt([ph && ph.src, ...artSrcs(item)], item.name);
    $(".item-name", cardEl).textContent = item.name;
    Sound.chime();
    FX.burstAt(art, { count: 40, speed: 6 });
    if (id === "duel") { setTimeout(() => { Sound.roar(1); FX.shake(document.getElementById("app"), 1.2); }, 500); }
    setTimeout(() => {
      Sound.speak(id === "duel" ? "The arena is open. Face the curator!" : `${item.name}. ${item.reveal}`);
      paint();
      const again = $("#item-" + id); if (again) again.classList.add("just");
    }, 1500);
  }

  paint();
};

// ---------------- FINAL DUEL ----------------
const LINES = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
const BONE_X = '<svg viewBox="0 0 100 100" aria-hidden="true"><path class="bone-x" pathLength="1" d="M22 22 L78 78"/><path class="bone-x b2" pathLength="1" d="M78 22 L22 78"/><circle cx="20" cy="20" r="7"/><circle cx="80" cy="80" r="7"/><circle cx="80" cy="20" r="7"/><circle cx="20" cy="80" r="7"/></svg>';
const COIN_MARK = '<img class="skull-coin" src="images/skull-coin.png" alt="">';

let duelMode = "real";
const R = { active: false, turn: "her", board: Array(9).fill(null), line: null, endAt: 0, timer: null, lastSec: null, awaitingNext: false, roundMsg: "" };

Views.duel = view => {
  const s = Store.get(), d = s.duel;
  if (!Store.owns("duel") && !Store.isAdmin()) {
    return lockedPanel(view, "The arena is locked", "Buy the Final Duel Ticket in the Gift Shop to challenge the curator.", "#/shop", "Go to the Gift Shop");
  }

  const names = { her: CONFIG.herName, cur: CONFIG.curatorName };
  const other = p => (p === "her" ? "cur" : "her");
  const MS = CONFIG.moveSeconds * 1000;

  function stopClock() { clearInterval(R.timer); R.timer = null; }
  onLeave(() => { stopClock(); R.active = false; });

  function startClock(player) {
    stopClock();
    R.turn = player;
    R.endAt = Date.now() + MS;
    R.lastSec = null;
    paintTurn();
    R.timer = setInterval(() => {
      const rem = R.endAt - Date.now();
      const sec = Math.max(0, Math.ceil(rem / 1000));
      const frac = Math.max(0, rem / MS);
      $$(".pclock-fg").forEach(c => (c.style.strokeDashoffset = (126 * (1 - frac)).toFixed(1)));
      const big = $("#bigSec"); if (big) big.textContent = sec;
      const bigRing = $("#bigRing"); if (bigRing) bigRing.style.strokeDashoffset = (2 * Math.PI * 92 * (1 - frac)).toFixed(1);
      document.body.classList.toggle("clock-urgent", sec <= 5);
      if (sec !== R.lastSec && sec <= 5 && sec > 0) Sound.tick(true);
      R.lastSec = sec;
      if (rem <= 0) timeout();
    }, 100);
  }

  function timeout() {
    stopClock();
    const loser = R.turn;
    Sound.buzzer();
    setTimeout(() => Sound.roar(0.7), 400);
    FX.shake(document.getElementById("app"), 1);
    endRound(other(loser), `${names[loser]} ran out of time!`);
  }

  function paintTurn() {
    $$(".player").forEach(p => p.classList.toggle("active", R.active && p.dataset.p === R.turn));
    const st = $("#status");
    if (st) st.textContent = R.active ? (R.turn === "her" ? `${CONFIG.herName}'s move` : `${CONFIG.curatorName}'s move`) : R.roundMsg;
    const tap = $("#tapPass");
    if (tap) {
      tap.classList.toggle("cur", R.turn === "cur");
      $("#tapWho").textContent = R.turn === "her" ? CONFIG.herName : CONFIG.curatorName;
    }
  }

  async function startRound() {
    Sound.init();
    R.board = Array(9).fill(null); R.line = null; R.awaitingNext = false; R.roundMsg = "";
    paint();
    await countdown(["Round " + d.round, "3", "2", "1", "GO!"]);
    R.active = true;
    startClock(d.round % 2 === 1 ? "her" : "cur");
    paint();
  }

  function endRound(winner, msg) {
    R.active = false;
    stopClock();
    document.body.classList.remove("clock-urgent");
    if (winner) d[winner]++;
    d.round++;
    R.roundMsg = msg || (winner ? `${names[winner]} wins the round!` : "A draw! Nobody scores.");

    if (winner === "her") { Sound.chime(); setTimeout(() => Sound.coin(), 300); }
    else if (winner === "cur") { setTimeout(() => Sound.roar(0.95), 200); }
    else Sound.thump();

    if (d.her >= CONFIG.winsNeeded) d.winner = "her";
    else if (d.cur >= CONFIG.winsNeeded) d.winner = "cur";
    Store.save();

    R.awaitingNext = !d.winner;
    paint();
    if (winner) { const card = $(`.player[data-p="${winner}"]`); if (card) FX.burstAt(card, { count: 30 }); }

    if (d.winner === "her") setTimeout(victory, 1400);
    if (d.winner === "cur") setTimeout(() => { Sound.lose(); Sound.speak("The curator wins this time. Every champion deserves a rematch."); }, 1400);
  }

  function victory() {
    Sound.setMood("victory");
    Sound.fanfare();
    setTimeout(() => { Sound.roar(1); FX.shake(document.getElementById("app"), 1.4); }, 1300);
    FX.confetti(4);
    setTimeout(() => FX.coinRain(70), 600);
    setTimeout(() => Sound.speak(`Congratulations, champion! You defeated the curator. ${CONFIG.grandPrizeTitle}!`), 2600);
    paint();
  }

  function place(k) {
    if (!R.active || R.board[k]) return;
    R.board[k] = R.turn;
    Sound.thump();
    if (navigator.vibrate) navigator.vibrate(25);
    const line = LINES.find(l => l.every(x => R.board[x] === R.turn));
    if (line) { R.line = line; stopClock(); paint(); return endRound(R.turn); }
    if (R.board.every(Boolean)) { stopClock(); paint(); return endRound(null); }
    R.turn = other(R.turn);
    paint();
    startClock(R.turn);
  }

  function pass() {
    if (!R.active) return;
    Sound.thump();
    if (navigator.vibrate) navigator.vibrate(25);
    startClock(other(R.turn));
  }

  const pips = n => Array.from({ length: CONFIG.winsNeeded }, (_, k) => `<i class="${k < n ? "on" : ""}"></i>`).join("");
  const pclock = `<svg class="pclock" viewBox="0 0 48 48" aria-hidden="true"><circle class="pclock-bg" cx="24" cy="24" r="20"/><circle class="pclock-fg" cx="24" cy="24" r="20" stroke-dasharray="126" stroke-dashoffset="0"/></svg>`;

  function boardHTML() {
    const cells = R.board.map((v, k) => `<button class="cell ${v ? "filled " + v : ""}" data-k="${k}" aria-label="${v ? (v === "her" ? CONFIG.herName : CONFIG.curatorName) : "Empty square " + (k + 1)}" ${!R.active || v ? "disabled" : ""}>${v === "her" ? COIN_MARK : v === "cur" ? BONE_X : ""}</button>`).join("");
    let lineSvg = "";
    if (R.line) {
      const c = i => [16.67 + (i % 3) * 33.33, 16.67 + Math.floor(i / 3) * 33.33];
      const [x1, y1] = c(R.line[0]), [x2, y2] = c(R.line[2]);
      lineSvg = `<svg class="win-line" viewBox="0 0 100 100" aria-hidden="true"><line pathLength="1" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/></svg>`;
    }
    return `<div class="board-wrap"><div class="board">${cells}</div>${lineSvg}</div>`;
  }

  function realHTML() {
    if (!R.active) return "";
    return `
    <button class="tap-pass ${R.turn === "cur" ? "cur" : ""}" id="tapPass">
      <svg class="big-clock" viewBox="0 0 200 200" aria-hidden="true">
        <circle class="bc-bg" cx="100" cy="100" r="92"/>
        <circle class="bc-fg" id="bigRing" cx="100" cy="100" r="92" stroke-dasharray="${(2 * Math.PI * 92).toFixed(1)}" stroke-dashoffset="0"/>
      </svg>
      <span class="bc-center"><span class="bc-sec" id="bigSec">${CONFIG.moveSeconds}</span><span class="bc-who"><span id="tapWho">${names[R.turn]}</span>'s move</span><span class="bc-hint">Tap after your move</span></span>
    </button>
    <p class="small muted center">Three in a row on the real board? Call it:</p>
    <div class="result-btns">
      <button class="btn small" id="herWins">${CONFIG.herName} wins round</button>
      <button class="btn ghost small" id="drawBtn">Draw</button>
      <button class="btn bone small" id="curWins">Curator wins round</button>
    </div>`;
  }

  // The grand prize card: blacked out with a "?" until she wins the duel, then the real picture.
  function grandPrizeHTML(revealed) {
    const g = CONFIG.grandPrize, photo = Photos.get(g.id);
    return `
      <figure class="grand-prize ${revealed ? "won" : ""}">
        <div class="item-art">${revealed ? realArt([photo && photo.src, ...artSrcs(g)], g.name) : hiddenArt([photo && photo.src, ...artSrcs(g)])}</div>
        <figcaption>${revealed ? g.name : "The Grand Prize · win the duel to reveal it"}</figcaption>
      </figure>`;
  }

  function finalHTML() {
    if (d.winner === "her") {
      return `
      <section class="victory">
        ${grandPrizeHTML(true)}
        <p class="kicker">Champion · ${d.her} – ${d.cur}</p>
        <h1 class="title-xl">${CONFIG.grandPrizeTitle}</h1>
        <p class="lead">${CONFIG.grandPrizeHint}</p>
        <a class="btn" href="#/map" data-go="zoom">${icon("map")} Back to the museum</a>
      </section>`;
    }
    return `
    <section class="defeat">
      ${grandPrizeHTML(false)}
      <p class="kicker">${d.her} – ${d.cur}</p>
      <h1 class="title-l">The curator wins… this time</h1>
      <p class="lead">Every champion deserves a rematch.</p>
      <button class="btn btn-xl" id="rematch">Rematch</button>
    </section>`;
  }

  function paint() {
    view.innerHTML = `
    <section class="duel">
      <header class="page-head">
        <p class="kicker">The Game Wing · Part 3</p>
        <h1 class="title-xl">The Final Duel</h1>
        <p class="lead">Best of three. ${CONFIG.moveSeconds} seconds per move. Run out of time and you lose the round.</p>
      </header>

      <div class="players">
        <div class="player her" data-p="her">
          <div class="avatar">${COIN_MARK}${pclock}</div>
          <div class="pname">${CONFIG.herName}</div>
          <div class="pips">${pips(d.her)}</div>
        </div>
        <div class="vs">VS</div>
        <div class="player cur" data-p="cur">
          <div class="avatar">${BONE_X}${pclock}</div>
          <div class="pname">${CONFIG.curatorName}</div>
          <div class="pips">${pips(d.cur)}</div>
        </div>
      </div>

      ${d.winner ? finalHTML() : `
        ${grandPrizeHTML(false)}
        <div class="tabs" role="tablist">
          <button role="tab" class="tab ${duelMode === "real" ? "on" : ""}" data-mode="real" aria-selected="${duelMode === "real"}" ${R.active ? "disabled" : ""}>Real board</button>
          <button role="tab" class="tab ${duelMode === "digital" ? "on" : ""}" data-mode="digital" aria-selected="${duelMode === "digital"}" ${R.active ? "disabled" : ""}>Digital board</button>
        </div>
        <p class="status" id="status" aria-live="polite">${R.roundMsg || (duelMode === "real" ? "Set up the real board. The phone is the referee and the clock." : "Pass the phone between turns.")}</p>
        ${duelMode === "digital" ? boardHTML() : realHTML()}
        ${!R.active ? `<button class="btn btn-xl pulse" id="startRound">${d.round === 1 && !R.awaitingNext ? "Start the duel" : "Start round " + d.round}</button>` : ""}
      `}
    </section>`;

    shapeHidden(view);
    $$(".tab").forEach(t => t.onclick = () => { duelMode = t.dataset.mode; R.roundMsg = ""; Sound.whoosh(); paint(); });
    $$(".cell").forEach(c => c.onclick = () => place(+c.dataset.k));
    const sr = $("#startRound"); if (sr) sr.onclick = startRound;
    const tp = $("#tapPass"); if (tp) tp.onclick = pass;
    const hw = $("#herWins"); if (hw) hw.onclick = () => endRound("her");
    const cw = $("#curWins"); if (cw) cw.onclick = () => endRound("cur");
    const dr = $("#drawBtn"); if (dr) dr.onclick = () => endRound(null);
    const rm = $("#rematch"); if (rm) rm.onclick = () => {
      Object.assign(d, { her: 0, cur: 0, round: 1, winner: null }); Store.save();
      R.awaitingNext = false; R.roundMsg = ""; R.board = Array(9).fill(null); R.line = null;
      Sound.setMood("duel"); paint();
    };
    paintTurn();
  }

  paint();
};
