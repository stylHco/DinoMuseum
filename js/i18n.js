// =====================================================
//  THE GOLDEN DINO MUSEUM — languages (English · Greek)
//  t("key") returns the text in the current language.
//  To add a language: add it to LANGS, add a block to STR and DATA_TR.
// =====================================================
const LANGS = { en: "EN", el: "ΕΛ" };
let LANG = (() => {
  try { const l = localStorage.getItem("dinoLang"); if (LANGS[l]) return l; } catch (e) {}
  return /^el/i.test(navigator.language || "") ? "el" : "en";
})();

// Greek capitals drop their accents (ΜΟΥΣΕΙΟ, not ΜΟΥΣΕΊΟ). CSS does this by itself; this is for SVG/JS text.
const upper = s => (LANG === "el" ? s.normalize("NFD").replace(/́/g, "").normalize("NFC") : s).toUpperCase();
// decimal comma in Greek
const num = n => (LANG === "el" ? String(n).replace(".", ",") : String(n));

const STR = {
  en: {
    "title": "The Golden Dino Museum",
    "brand": "The Golden Dino Museum®",
    "lang.aria": "Language",
    "loader.aria": "Loading the museum",
    "loader.sub": "Unearthing 20 dinosaurs",
    "gate.text": "An anniversary exhibition for one.<br>Twenty real dinosaurs, a treasure hunt and a final duel.",
    "gate.codeLabel": "Enter your access code",
    "gate.unlock": "Unlock",
    "gate.wrongCode": "That's not the code. Try again.",
    "gate.opening": "The museum doors open on <b>12 December</b>",
    "gate.timerAria": "Time until the museum opens",
    "cd.days": "days", "cd.hours": "hours", "cd.min": "min", "cd.sec": "sec",
    "gate.ticket": "Your ticket is ready. Come back on opening day to step inside.",
    "gate.enter": "Enter",
    "gate.silent": "Enter without sound",
    "logout": "Log out · change visitor",
    "brand.aria": "The Golden Dino Museum, home",
    "nav.aria": "Main",
    "nav.museum": "Museum", "nav.map": "Map", "nav.wing": "Game Wing",
    "aria.sound": "Sound", "aria.wallet": "Coins in your wallet", "aria.menu": "Menu",
    "menu.hunt": "Coin Hunt", "menu.shop": "Gift Shop", "menu.duel": "Final Duel",
    "menu.photos": "Shop photos",
    "menu.resetGame": "Reset the game", "menu.resetMuseum": "Reset the museum",
    "menu.foot": "Curated with love · 12.12.2026",
    "scan.close": "Close the 3D view",
    "reset.sure": "Are you sure?", "reset.no": "No", "reset.yes": "Yes, reset",
    "reset.game.text": "This clears the coin hunt, all coins, the gift shop and the duel. The dinosaur tour stays done.",
    "reset.game.done": "The Game Wing has been reset.",
    "reset.museum.text": "This starts the whole museum again: the dinosaur tour, the coin hunt, coins, gift shop and duel.",
    "reset.museum.done": "Fresh start. The museum is brand new.",
    "photos.kicker": "Curator only", "photos.pin": "Curator PIN", "photos.open": "Open", "photos.done": "Done",
    "photos.note": "Photos added here are saved on this device only. To show one in every browser, tap <b>Save file</b> and put the file in <code>images/custom/</code> in the repository, then publish. Until it's bought (or the duel is won), every prize shows as a black shape with a gold outline and a big ?.",
    "photos.wrongPin": "Wrong PIN.",
    "photos.yourCut": "Your cut-out photo", "photos.yours": "Your photo", "photos.default": "Default picture",
    "photos.change": "Change", "photos.choose": "Choose photo", "photos.save": "Save file", "photos.remove": "Remove",
    "photos.saved": "Photo saved.",
    "photos.temp": "Photo added for now, but this browser can't keep it after closing.",
    "photos.bad": "That file couldn't be read as a photo.",
    "photos.savedFile": id => `Saved ${id}.png. Put it in images/custom/ in the repository and publish, so every browser shows it.`,
    "cur.pin": "Curator PIN",
    "cur.wrongPin": "Wrong PIN. Nice try, explorer!",
    "cur.panel": "Curator panel\n\n• A number like 3 or -2 to add/remove coins\n• unlock = open the Game Wing\n• duel = reset the duel score\n• reset = wipe everything",
    "cur.unlocked": "Game Wing unlocked.", "cur.duelReset": "Duel score reset.",
    "cur.wipe": "Wipe all progress?", "cur.fresh": "Fresh start.",
    "cur.wallet": n => `Wallet adjusted by ${n}.`,
    "route.exhibit": "Exhibit", "route.home": "The Museum", "route.map": "The Map",
    "scan.liveKicker": "Meet it alive · 3D", "scan.scanKicker": "Real fossil · 3D scan",
    "scan.liveCredit": (title, by) => `3D model “${title}” by ${by}, an artist's reconstruction of the living animal`,
    "scan.noScan": (name, cousin) => `No scan of ${name} exists yet, so this is ${cousin}. `,
    "scan.scanCredit": (title, by) => `3D scan of a real fossil: “${title}” by ${by}`,
    "scan.liveFrame": title => `3D model of ${title}`, "scan.scanFrame": title => `3D scan of ${title}`,
    "welcome": "Welcome to the Golden Dino Museum. Scroll to explore.",
    // home
    "home.heroAlt": "Tyrannosaurus rex skeleton",
    "home.statement": "Welcome to a museum built for one. Today you will *discover* twenty giants, *hunt* for hidden gold and *duel* the curator for the Grand Fossil.",
    "home.kicker": "Anniversary exhibition — 12.12.2026",
    "home.t1": "the golden", "home.t2": "Dino", "home.t3": "Museum",
    "home.programme": "Today's programme",
    "step.tour": "The Tour", "step.hunt": "The Coin Hunt", "step.duel": "The Final Duel", "bestOf3": "Best of 3",
    "home.continue": "Continue the tour", "home.start": "Start the tour", "map": "Map",
    "home.scrollAria": "Scroll to the exhibits",
    "home.ring": "SCROLL TO EXPLORE • 20 DINOSAURS • ",
    "home.about": "About the exhibition",
    "home.f1": "real dinosaurs", "home.f2": "million years of history", "home.f3": "real fossil scans to spin in 3D",
    "home.trexAlt": "Tyrannosaurus rex",
    "home.cap1": "66 million years ago…", "home.cap2": "…they ruled the Earth.", "home.cap3": "Today, one of them came back.", "home.cap4": "RUN.",
    "home.keepScrolling": "Keep scrolling",
    "cursor.explore": "Explore", "cursor.view": "View", "cursor.enter": "Enter", "cursor.roar": "Roar", "cursor.spin": "Spin", "cursor.next": "Next",
    "home.hall": "Hall", "home.exhibits": n => `${n} exhibits`,
    "home.selected": "selected", "home.exhibitsTitle": "Exhibits", "home.all": "All",
    "tag.visited": "Visited", "tag.fossil": "Fossil scan",
    "home.mq1": "20 dinosaurs ✦ 15 minutes ✦ 20 golden coins ✦ one final duel ✦ the grand fossil ✦",
    "home.mq2": "imagine ✦ discover ✦ hunt ✦ duel ✦ win ✦ imagine ✦ discover ✦ hunt ✦ duel ✦ win ✦",
    "home.wingPre": "the game wing", "home.wingTitle": "Feel like<br>hunting?",
    "coinsN": n => `${n} coin${n === 1 ? "" : "s"}`, "minN": n => `${n} min`,
    "home.enterWing": "Enter the Game Wing", "visitAllFirst": n => `Visit all ${n} dinosaurs first`,
    "home.ring2": "THE GAME WING • HUNT • SHOP • DUEL • ",
    "home.photo": "photo",
    "foot.big1": "imagine,", "foot.big2": "hunt, duel.",
    "foot.love": "Curated with love",
    "foot.photos": "Photos: Wikipedia / Wikimedia Commons · 3D: Sketchfab",
    "foot.voices": "Voices: real alligator recordings (public domain) and bittern recordings by Alejandro Erickson &amp; Miro Demko (CC BY-SA 3.0), via Wikimedia Commons",
    // map
    "map.wing": "The Game Wing", "map.wingSub": "Hunt · Shop · Duel",
    "map.stationAria": (n, name, v) => `Exhibit ${n}: ${name}${v ? ", visited" : ""}`,
    "map.whyHunt": n => `Visit all ${n} dinosaurs first.`,
    "map.whyShop": "Finish the coin hunt first.",
    "map.whyDuel": "Buy the Final Duel Ticket in the gift shop.",
    "map.locked": " (locked)",
    "map.kicker": "Museum map", "map.pre": "follow the", "map.title": "Footprints",
    "map.open": "The Game Wing is open. Good luck, explorer!",
    "map.closed": n => `Visit all ${n} dinosaurs to open the Game Wing.`,
    "map.progress": (a, b) => `${a} of ${b} exhibits visited`,
    // exhibit
    "ex.narration": d => `${d.name}. Its name means ${d.meaning}. It lived in the ${d.period}, about ${d.mya} million years ago. ` +
      `It was ${d.length} long, weighed ${d.weight}, and was a ${d.diet.toLowerCase()}. ` +
      `Its fossils have been found in ${d.found}. Did you know? ${d.fact} ${d.more}`,
    "ex.no": (n, total, hall) => `Exhibit ${n}/${total} — ${hall}`,
    "ex.era": (period, mya) => `${period} · ${mya} million years ago`,
    "ex.hear": "Hear about me", "ex.stop": "Stop", "ex.roar": "Roar",
    "ex.live": "Meet it alive in 3D", "ex.fossil": "Real fossil",
    "ex.specimen": "The specimen", "ex.mya": "million years ago", "ex.long": "metres long", "ex.weight": "weight", "ex.diet": "diet",
    "ex.found": found => `Fossils found in <b>${found}</b>`,
    "ex.you": "You · 1.7 m", "ex.len": (name, len) => `${name} · ${len} m`,
    "ex.in3d": "In 3D", "ex.meetAlive": "Meet it alive",
    "ex.liveNote": by => `A lifelike 3D model by ${by}. Drag to walk around it, pinch to zoom.`,
    "ex.open3d": "Open in 3D",
    "ex.cousinTitle": "Its cousin's skull", "ex.realBones": "The real bones",
    "ex.cousinNote": (name, cousin) => `No scan of ${name} exists yet, so here is ${cousin}. `,
    "ex.scanNote": (title, by) => `“${title}”, scanned by ${by}.`,
    "ex.spin": "Spin the fossil",
    "ex.collection": "From the collection",
    "ex.stripNote": "Real photos from Wikipedia · keep scrolling to see them all",
    "ex.morePhotos": name => `More photos of ${name}`,
    "ex.know": "Did you know?", "ex.encyclopedia": "From the encyclopedia", "ex.readMore": "Read more on Wikipedia",
    "ex.tourDone": "Tour complete", "ex.next": n => `Next exhibit — ${n}`, "ex.gameWing": "The Game Wing",
    "ex.enter": "Enter", "ex.continue": "Continue",
    "ex.tourToast": "Tour complete! The Game Wing is open.",
    "ex.photo": "Photo",
    "ex.soundOff": "Sound is off. Tap the sound button to turn it on.",
    "ex.noSpeech": "This browser can't read aloud.",
    // game wing
    "go": "GO!", "round": n => `Round ${n}`,
    "hunt.closed": "The Game Wing is closed",
    "hunt.closedText": (n, s) => `Visit all ${n} dinosaurs first. You've seen ${s}.`,
    "hunt.backMap": "Back to the map",
    "hunt.sayAll": n => `Incredible! You found all ${n} coins!`,
    "hunt.sayTime": n => `Time's up! You found ${n} coins. Spend them wisely in the gift shop.`,
    "hunt.over": "The Coin Hunt is over",
    "hunt.found": n => `You found <span class="gold">${n}</span> coin${n === 1 ? "" : "s"}!`,
    "hunt.every": "Every single one. A true fossil hunter.",
    "hunt.outOf": n => `Out of ${n} hidden around the museum.`,
    "hunt.openShop": "Open the Gift Shop",
    "hunt.part": "The Game Wing · Part 1", "hunt.title": "The Golden Coin Hunt",
    "hunt.golden": "golden coins", "hunt.minutes": "minutes",
    "hunt.s1": n => `${n} golden dino coins are hidden around the house.`,
    "hunt.s2": m => `You have ${m} minutes. The clock starts when you press Start.`,
    "hunt.s3": "Every time you find one, tap <b>I found one!</b>",
    "hunt.s4": "Every coin you find can be spent in the Gift Shop. The Final Duel is in there too.",
    "hunt.coinAlt": "What the coins look like", "hunt.looking": "This is what you're looking for.",
    "hunt.start": "Start the hunt",
    "hunt.running": "Hunt in progress", "hunt.left": "left", "hunt.coins": "coins",
    "hunt.foundOne": "I found one!", "hunt.undo": "Undo", "hunt.finish": "Finish early",
    "hunt.ten": "Ten minutes left!", "hunt.five": "Five minutes left!", "hunt.one": "One minute left! Hurry!",
    "hunt.confirm": "Finish the hunt now? You keep the coins you found.",
    "shop.closed": "The Gift Shop is closed",
    "shop.closedText": "Finish the coin hunt first. Every coin you find can be spent here.",
    "shop.goHunt": "Go to the Coin Hunt",
    "shop.needs": names => `Needs ${names}`, "shop.needMore": n => `You need ${n} more`,
    "shop.buy": "Buy", "shop.coinsAlt": "coins", "shop.yours": "Yours", "shop.arena": "Enter the arena",
    "shop.part": "The Game Wing · Part 2", "shop.title": "The Mystery Gift Shop",
    "shop.lead": "Every treasure hides in the shadows until it's yours. Spend wisely.",
    "shop.purse": (html, n) => `${html} coin${n === 1 ? "" : "s"} to spend`,
    "shop.and": " and ",
    "shop.firstBuy": names => `First buy ${names}.`,
    "shop.short": n => `You need ${n} more coin(s).`,
    "shop.arenaOpen": "The arena is open. Face the curator!",
    "duel.locked": "The arena is locked",
    "duel.lockedText": "Buy the Final Duel Ticket in the Gift Shop to challenge the curator.",
    "duel.goShop": "Go to the Gift Shop",
    "duel.outOfTime": name => `${name} ran out of time!`,
    "duel.move": name => `${name}'s move`,
    "duel.winsRound": name => `${name} wins the round!`,
    "duel.draw": "A draw! Nobody scores.",
    "duel.sayLose": "The curator wins this time. Every champion deserves a rematch.",
    "duel.sayWin": title => `Congratulations, champion! You defeated the curator. ${title}!`,
    "duel.empty": n => `Empty square ${n}`,
    "duel.tapHint": "Tap after your move",
    "duel.callIt": "Three in a row on the real board? Call it:",
    "duel.herWins": name => `${name} wins round`, "duel.drawBtn": "Draw", "duel.curWins": "Curator wins round",
    "duel.grandHidden": "The Grand Prize · win the duel to reveal it",
    "duel.champion": "Champion", "duel.backMuseum": "Back to the museum",
    "duel.curWinsTitle": "The curator wins… this time",
    "duel.rematchLead": "Every champion deserves a rematch.", "duel.rematch": "Rematch",
    "duel.part": "The Game Wing · Part 3", "duel.title": "The Final Duel",
    "duel.lead": s => `Best of three. ${s} seconds per move. Run out of time and you lose the round.`,
    "duel.real": "Real board", "duel.digital": "Digital board",
    "duel.realHint": "Set up the real board. The phone is the referee and the clock.",
    "duel.digitalHint": "Pass the phone between turns.",
    "duel.start": "Start the duel", "duel.startRound": n => `Start round ${n}`
  },

  el: {
    "title": "Το Χρυσό Μουσείο Δεινοσαύρων",
    "brand": "Το Χρυσό Μουσείο Δεινοσαύρων®",
    "lang.aria": "Γλώσσα",
    "loader.aria": "Το μουσείο φορτώνει",
    "loader.sub": "Ξεθάβουμε 20 δεινόσαυρους",
    "gate.text": "Μια επετειακή έκθεση για ένα άτομο.<br>Είκοσι αληθινοί δεινόσαυροι, ένα κυνήγι θησαυρού και μια τελική μονομαχία.",
    "gate.codeLabel": "Γράψε τον κωδικό πρόσβασης",
    "gate.unlock": "Ξεκλείδωμα",
    "gate.wrongCode": "Δεν είναι αυτός ο κωδικός. Δοκίμασε ξανά.",
    "gate.opening": "Οι πόρτες του μουσείου ανοίγουν στις <b>12 Δεκεμβρίου</b>",
    "gate.timerAria": "Χρόνος μέχρι να ανοίξει το μουσείο",
    "cd.days": "μέρες", "cd.hours": "ώρες", "cd.min": "λεπτά", "cd.sec": "δευτ.",
    "gate.ticket": "Το εισιτήριό σου είναι έτοιμο. Έλα ξανά την ημέρα των εγκαινίων για να μπεις.",
    "gate.enter": "Είσοδος",
    "gate.silent": "Είσοδος χωρίς ήχο",
    "logout": "Αποσύνδεση · αλλαγή επισκέπτη",
    "brand.aria": "Το Χρυσό Μουσείο Δεινοσαύρων, αρχική",
    "nav.aria": "Κύριο μενού",
    "nav.museum": "Μουσείο", "nav.map": "Χάρτης", "nav.wing": "Πτέρυγα Παιχνιδιών",
    "aria.sound": "Ήχος", "aria.wallet": "Νομίσματα στο πορτοφόλι σου", "aria.menu": "Μενού",
    "menu.hunt": "Κυνήγι Νομισμάτων", "menu.shop": "Πωλητήριο", "menu.duel": "Τελική Μονομαχία",
    "menu.photos": "Φωτογραφίες πωλητηρίου",
    "menu.resetGame": "Επαναφορά παιχνιδιού", "menu.resetMuseum": "Επαναφορά μουσείου",
    "menu.foot": "Επιμέλεια με αγάπη · 12.12.2026",
    "scan.close": "Κλείσιμο της προβολής 3D",
    "reset.sure": "Σίγουρα;", "reset.no": "Όχι", "reset.yes": "Ναι, επαναφορά",
    "reset.game.text": "Διαγράφει το κυνήγι νομισμάτων, όλα τα νομίσματα, το πωλητήριο και τη μονομαχία. Η ξενάγηση στους δεινόσαυρους μένει ολοκληρωμένη.",
    "reset.game.done": "Η Πτέρυγα Παιχνιδιών ξεκινά από την αρχή.",
    "reset.museum.text": "Ξεκινά ολόκληρο το μουσείο από την αρχή: την ξενάγηση, το κυνήγι νομισμάτων, τα νομίσματα, το πωλητήριο και τη μονομαχία.",
    "reset.museum.done": "Νέο ξεκίνημα. Το μουσείο είναι ολοκαίνουργιο.",
    "photos.kicker": "Μόνο για την επιμέλεια", "photos.pin": "PIN επιμέλειας", "photos.open": "Άνοιγμα", "photos.done": "Τέλος",
    "photos.note": "Οι φωτογραφίες που προσθέτεις εδώ αποθηκεύονται μόνο σε αυτή τη συσκευή. Για να φαίνεται μια φωτογραφία σε κάθε browser, πάτησε <b>Αποθήκευση αρχείου</b>, βάλε το αρχείο στον φάκελο <code>images/custom/</code> του repository και δημοσίευσε. Μέχρι να αγοραστεί (ή να κερδηθεί η μονομαχία), κάθε έπαθλο φαίνεται ως μαύρο σχήμα με χρυσό περίγραμμα και ένα μεγάλο ?.",
    "photos.wrongPin": "Λάθος PIN.",
    "photos.yourCut": "Η αποκομμένη φωτογραφία σου", "photos.yours": "Η φωτογραφία σου", "photos.default": "Προεπιλεγμένη εικόνα",
    "photos.change": "Αλλαγή", "photos.choose": "Επιλογή φωτογραφίας", "photos.save": "Αποθήκευση αρχείου", "photos.remove": "Αφαίρεση",
    "photos.saved": "Η φωτογραφία αποθηκεύτηκε.",
    "photos.temp": "Η φωτογραφία προστέθηκε προσωρινά, αλλά αυτός ο browser δεν μπορεί να την κρατήσει όταν κλείσει.",
    "photos.bad": "Αυτό το αρχείο δεν διαβάζεται ως φωτογραφία.",
    "photos.savedFile": id => `Αποθηκεύτηκε το ${id}.png. Βάλ' το στο images/custom/ του repository και δημοσίευσε, για να φαίνεται σε κάθε browser.`,
    "cur.pin": "PIN επιμέλειας",
    "cur.wrongPin": "Λάθος PIN. Καλή προσπάθεια, εξερευνήτρια!",
    "cur.panel": "Πάνελ επιμέλειας\n\n• Ένας αριθμός όπως 3 ή -2 για πρόσθεση/αφαίρεση νομισμάτων\n• unlock = ανοίγει την Πτέρυγα Παιχνιδιών\n• duel = μηδενίζει το σκορ της μονομαχίας\n• reset = σβήνει τα πάντα",
    "cur.unlocked": "Η Πτέρυγα Παιχνιδιών άνοιξε.", "cur.duelReset": "Το σκορ της μονομαχίας μηδενίστηκε.",
    "cur.wipe": "Διαγραφή όλης της προόδου;", "cur.fresh": "Νέο ξεκίνημα.",
    "cur.wallet": n => `Το πορτοφόλι άλλαξε κατά ${n}.`,
    "route.exhibit": "Έκθεμα", "route.home": "Το Μουσείο", "route.map": "Ο Χάρτης",
    "scan.liveKicker": "Γνώρισέ το ζωντανό · 3D", "scan.scanKicker": "Αληθινό απολίθωμα · σάρωση 3D",
    "scan.liveCredit": (title, by) => `Μοντέλο 3D «${title}» από ${by}, καλλιτεχνική αναπαράσταση του ζωντανού ζώου`,
    "scan.noScan": (name, cousin) => `${name}: δεν υπάρχει ακόμη σάρωση, οπότε αυτός είναι ${cousin}. `,
    "scan.scanCredit": (title, by) => `Σάρωση 3D αληθινού απολιθώματος: «${title}» από ${by}`,
    "scan.liveFrame": title => `Μοντέλο 3D: ${title}`, "scan.scanFrame": title => `Σάρωση 3D: ${title}`,
    "welcome": "Καλώς ήρθες στο Χρυσό Μουσείο Δεινοσαύρων. Κύλησε προς τα κάτω για να εξερευνήσεις.",
    // home
    "home.heroAlt": "Σκελετός τυραννόσαυρου",
    "home.statement": "Καλώς ήρθες σε ένα μουσείο φτιαγμένο για ένα άτομο. Σήμερα θα *ανακαλύψεις* είκοσι γίγαντες, θα *κυνηγήσεις* κρυμμένο χρυσάφι και θα *μονομαχήσεις* με τον επιμελητή για το Μεγάλο Απολίθωμα.",
    "home.kicker": "Επετειακή έκθεση — 12.12.2026",
    "home.t1": "το χρυσό", "home.t2": "Μουσείο", "home.t3": "Δεινοσαύρων",
    "home.programme": "Το σημερινό πρόγραμμα",
    "step.tour": "Η Ξενάγηση", "step.hunt": "Το Κυνήγι Νομισμάτων", "step.duel": "Η Τελική Μονομαχία", "bestOf3": "2 στις 3",
    "home.continue": "Συνέχισε την ξενάγηση", "home.start": "Ξεκίνα την ξενάγηση", "map": "Χάρτης",
    "home.scrollAria": "Πήγαινε στα εκθέματα",
    "home.ring": "ΕΞΕΡΕΥΝΗΣΕ • 20 ΔΕΙΝΟΣΑΥΡΟΙ • ",
    "home.about": "Σχετικά με την έκθεση",
    "home.f1": "αληθινοί δεινόσαυροι", "home.f2": "εκατομμύρια χρόνια ιστορίας", "home.f3": "σαρώσεις αληθινών απολιθωμάτων να γυρίσεις σε 3D",
    "home.trexAlt": "Τυραννόσαυρος",
    "home.cap1": "Πριν από 66 εκατομμύρια χρόνια…", "home.cap2": "…κυβερνούσαν τη Γη.", "home.cap3": "Σήμερα, ένας τους γύρισε πίσω.", "home.cap4": "ΤΡΕΧΑ.",
    "home.keepScrolling": "Συνέχισε προς τα κάτω",
    "cursor.explore": "Εξερεύνησε", "cursor.view": "Δες", "cursor.enter": "Μπες", "cursor.roar": "Βρυχηθμός", "cursor.spin": "Γύρνα", "cursor.next": "Επόμενο",
    "home.hall": "Αίθουσα", "home.exhibits": n => `${n} εκθέματα`,
    "home.selected": "επιλεγμένα", "home.exhibitsTitle": "Εκθέματα", "home.all": "Όλα",
    "tag.visited": "Το είδες", "tag.fossil": "Σάρωση απολιθώματος",
    "home.mq1": "20 δεινόσαυροι ✦ 15 λεπτά ✦ 20 χρυσά νομίσματα ✦ μία τελική μονομαχία ✦ το μεγάλο απολίθωμα ✦",
    "home.mq2": "φαντάσου ✦ ανακάλυψε ✦ κυνήγησε ✦ μονομάχησε ✦ κέρδισε ✦ φαντάσου ✦ ανακάλυψε ✦ κυνήγησε ✦ μονομάχησε ✦ κέρδισε ✦",
    "home.wingPre": "η πτέρυγα παιχνιδιών", "home.wingTitle": "Έχεις όρεξη<br>για κυνήγι;",
    "coinsN": n => `${n} ${n === 1 ? "νόμισμα" : "νομίσματα"}`, "minN": n => `${n} λεπτά`,
    "home.enterWing": "Μπες στην Πτέρυγα Παιχνιδιών", "visitAllFirst": n => `Δες πρώτα και τους ${n} δεινόσαυρους`,
    "home.ring2": "ΚΥΝΗΓΙ • ΑΓΟΡΕΣ • ΜΟΝΟΜΑΧΙΑ • ",
    "home.photo": "φωτογραφία",
    "foot.big1": "φαντάσου,", "foot.big2": "κυνήγησε, μονομάχησε.",
    "foot.love": "Επιμέλεια με αγάπη",
    "foot.photos": "Φωτογραφίες: Wikipedia / Wikimedia Commons · 3D: Sketchfab",
    "foot.voices": "Φωνές: αληθινές ηχογραφήσεις αλιγάτορα (κοινό κτήμα) και ηχογραφήσεις ήταυρου από τους Alejandro Erickson &amp; Miro Demko (CC BY-SA 3.0), μέσω Wikimedia Commons",
    // map
    "map.wing": "Η Πτέρυγα Παιχνιδιών", "map.wingSub": "Κυνήγι · Πωλητήριο · Μονομαχία",
    "map.stationAria": (n, name, v) => `Έκθεμα ${n}: ${name}${v ? ", το είδες" : ""}`,
    "map.whyHunt": n => `Δες πρώτα και τους ${n} δεινόσαυρους.`,
    "map.whyShop": "Τελείωσε πρώτα το κυνήγι νομισμάτων.",
    "map.whyDuel": "Αγόρασε το Εισιτήριο Τελικής Μονομαχίας στο πωλητήριο.",
    "map.locked": " (κλειδωμένο)",
    "map.kicker": "Χάρτης μουσείου", "map.pre": "ακολούθησε τα", "map.title": "Ίχνη",
    "map.open": "Η Πτέρυγα Παιχνιδιών άνοιξε. Καλή τύχη, εξερευνήτρια!",
    "map.closed": n => `Δες και τους ${n} δεινόσαυρους για να ανοίξει η Πτέρυγα Παιχνιδιών.`,
    "map.progress": (a, b) => `Είδες ${a} από τα ${b} εκθέματα`,
    // exhibit
    "ex.narration": d => `${d.name}. Το όνομά του σημαίνει «${d.meaning}». Έζησε στο ${d.period}, πριν από περίπου ${d.mya} εκατομμύρια χρόνια. ` +
      `Είχε μήκος ${d.length}, ζύγιζε ${d.weight} και ήταν ${d.diet.toLowerCase()}. ` +
      `Απολιθώματά του έχουν βρεθεί ${d.found}. Το ήξερες; ${d.fact} ${d.more}`,
    "ex.no": (n, total, hall) => `Έκθεμα ${n}/${total} — ${hall}`,
    "ex.era": (period, mya) => `${period} · πριν από ${mya} εκατ. χρόνια`,
    "ex.hear": "Άκου για μένα", "ex.stop": "Σταμάτα", "ex.roar": "Βρυχηθμός",
    "ex.live": "Γνώρισέ το ζωντανό σε 3D", "ex.fossil": "Αληθινό απολίθωμα",
    "ex.specimen": "Το δείγμα", "ex.mya": "εκατομμύρια χρόνια πριν", "ex.long": "μέτρα μήκος", "ex.weight": "βάρος", "ex.diet": "διατροφή",
    "ex.found": found => `Απολιθώματα βρέθηκαν <b>${found}</b>`,
    "ex.you": "Εσύ · 1,7 μ.", "ex.len": (name, len) => `${name} · ${len} μ.`,
    "ex.in3d": "Σε 3D", "ex.meetAlive": "Γνώρισέ το ζωντανό",
    "ex.liveNote": by => `Ρεαλιστικό μοντέλο 3D από ${by}. Σύρε για να το δεις από παντού, τσίμπησε για ζουμ.`,
    "ex.open3d": "Άνοιγμα σε 3D",
    "ex.cousinTitle": "Το κρανίο ενός ξαδέρφου", "ex.realBones": "Τα αληθινά κόκαλα",
    "ex.cousinNote": (name, cousin) => `${name}: δεν υπάρχει ακόμη σάρωση, οπότε εδώ είναι ${cousin}. `,
    "ex.scanNote": (title, by) => `«${title}», σάρωση από ${by}.`,
    "ex.spin": "Γύρνα το απολίθωμα",
    "ex.collection": "Από τη συλλογή",
    "ex.stripNote": "Αληθινές φωτογραφίες από τη Wikipedia · συνέχισε προς τα κάτω για να τις δεις όλες",
    "ex.morePhotos": name => `Περισσότερες φωτογραφίες: ${name}`,
    "ex.know": "Το ήξερες;", "ex.encyclopedia": "Από την εγκυκλοπαίδεια", "ex.readMore": "Διάβασε περισσότερα στη Wikipedia",
    "ex.tourDone": "Η ξενάγηση ολοκληρώθηκε", "ex.next": n => `Επόμενο έκθεμα — ${n}`, "ex.gameWing": "Η Πτέρυγα Παιχνιδιών",
    "ex.enter": "Μπες", "ex.continue": "Συνέχεια",
    "ex.tourToast": "Η ξενάγηση ολοκληρώθηκε! Η Πτέρυγα Παιχνιδιών άνοιξε.",
    "ex.photo": "Φωτογραφία",
    "ex.soundOff": "Ο ήχος είναι κλειστός. Πάτησε το κουμπί ήχου για να τον ανοίξεις.",
    "ex.noSpeech": "Αυτός ο browser δεν μπορεί να διαβάσει φωναχτά.",
    // game wing
    "go": "ΠΑΜΕ!", "round": n => `Γύρος ${n}`,
    "hunt.closed": "Η Πτέρυγα Παιχνιδιών είναι κλειστή",
    "hunt.closedText": (n, s) => `Δες πρώτα και τους ${n} δεινόσαυρους. Έχεις δει ${s}.`,
    "hunt.backMap": "Πίσω στον χάρτη",
    "hunt.sayAll": n => `Απίστευτο! Βρήκες και τα ${n} νομίσματα!`,
    "hunt.sayTime": n => `Τέλος χρόνου! Βρήκες ${n} ${n === 1 ? "νόμισμα" : "νομίσματα"}. Ξόδεψέ τα σοφά στο πωλητήριο.`,
    "hunt.over": "Το Κυνήγι Νομισμάτων τελείωσε",
    "hunt.found": n => `Βρήκες <span class="gold">${n}</span> ${n === 1 ? "νόμισμα" : "νομίσματα"}!`,
    "hunt.every": "Μέχρι και το τελευταίο. Αληθινή κυνηγός απολιθωμάτων.",
    "hunt.outOf": n => `Από τα ${n} που ήταν κρυμμένα στο μουσείο.`,
    "hunt.openShop": "Άνοιξε το Πωλητήριο",
    "hunt.part": "Πτέρυγα Παιχνιδιών · Μέρος 1", "hunt.title": "Το Κυνήγι των Χρυσών Νομισμάτων",
    "hunt.golden": "χρυσά νομίσματα", "hunt.minutes": "λεπτά",
    "hunt.s1": n => `${n} χρυσά νομίσματα δεινοσαύρων είναι κρυμμένα στο σπίτι.`,
    "hunt.s2": m => `Έχεις ${m} λεπτά. Το ρολόι ξεκινά μόλις πατήσεις «Ξεκίνα».`,
    "hunt.s3": "Κάθε φορά που βρίσκεις ένα, πάτα <b>Βρήκα ένα!</b>",
    "hunt.s4": "Κάθε νόμισμα που βρίσκεις ξοδεύεται στο Πωλητήριο. Εκεί είναι και η Τελική Μονομαχία.",
    "hunt.coinAlt": "Έτσι μοιάζουν τα νομίσματα", "hunt.looking": "Αυτό ψάχνεις.",
    "hunt.start": "Ξεκίνα το κυνήγι",
    "hunt.running": "Το κυνήγι είναι σε εξέλιξη", "hunt.left": "απομένουν", "hunt.coins": "νομίσματα",
    "hunt.foundOne": "Βρήκα ένα!", "hunt.undo": "Αναίρεση", "hunt.finish": "Τέλος νωρίτερα",
    "hunt.ten": "Δέκα λεπτά ακόμα!", "hunt.five": "Πέντε λεπτά ακόμα!", "hunt.one": "Ένα λεπτό ακόμα! Βιάσου!",
    "hunt.confirm": "Να τελειώσει τώρα το κυνήγι; Κρατάς τα νομίσματα που βρήκες.",
    "shop.closed": "Το Πωλητήριο είναι κλειστό",
    "shop.closedText": "Τελείωσε πρώτα το κυνήγι νομισμάτων. Κάθε νόμισμα που βρίσκεις ξοδεύεται εδώ.",
    "shop.goHunt": "Πήγαινε στο Κυνήγι Νομισμάτων",
    "shop.needs": names => `Χρειάζεται: ${names}`, "shop.needMore": n => `Χρειάζεσαι ακόμα ${n}`,
    "shop.buy": "Αγορά", "shop.coinsAlt": "νομίσματα", "shop.yours": "Δικό σου", "shop.arena": "Μπες στην αρένα",
    "shop.part": "Πτέρυγα Παιχνιδιών · Μέρος 2", "shop.title": "Το Μυστηριώδες Πωλητήριο",
    "shop.lead": "Κάθε θησαυρός κρύβεται στις σκιές μέχρι να γίνει δικός σου. Ξόδεψε σοφά.",
    "shop.purse": (html, n) => `${html} ${n === 1 ? "νόμισμα" : "νομίσματα"} για ψώνια`,
    "shop.and": " και ",
    "shop.firstBuy": names => `Αγόρασε πρώτα: ${names}.`,
    "shop.short": n => `Χρειάζεσαι ακόμα ${n} ${n === 1 ? "νόμισμα" : "νομίσματα"}.`,
    "shop.arenaOpen": "Η αρένα άνοιξε. Αντιμετώπισε τον επιμελητή!",
    "duel.locked": "Η αρένα είναι κλειδωμένη",
    "duel.lockedText": "Αγόρασε το Εισιτήριο Τελικής Μονομαχίας στο Πωλητήριο για να προκαλέσεις τον επιμελητή.",
    "duel.goShop": "Πήγαινε στο Πωλητήριο",
    "duel.outOfTime": name => `${name}: τέλος χρόνου!`,
    "duel.move": name => `Σειρά: ${name}`,
    "duel.winsRound": name => `${name}: νίκη στον γύρο!`,
    "duel.draw": "Ισοπαλία! Κανείς δεν παίρνει πόντο.",
    "duel.sayLose": "Ο επιμελητής κερδίζει αυτή τη φορά. Κάθε πρωταθλήτρια αξίζει μια ρεβάνς.",
    "duel.sayWin": title => `Συγχαρητήρια, πρωταθλήτρια! Νίκησες τον επιμελητή. ${title}!`,
    "duel.empty": n => `Κενό τετράγωνο ${n}`,
    "duel.tapHint": "Πάτα μετά την κίνησή σου",
    "duel.callIt": "Τρία στη σειρά στο αληθινό ταμπλό; Δήλωσέ το:",
    "duel.herWins": name => `Νίκη: ${name}`, "duel.drawBtn": "Ισοπαλία", "duel.curWins": "Νίκη: Επιμελητής",
    "duel.grandHidden": "Το Μεγάλο Έπαθλο · κέρδισε τη μονομαχία για να το αποκαλύψεις",
    "duel.champion": "Πρωταθλήτρια", "duel.backMuseum": "Πίσω στο μουσείο",
    "duel.curWinsTitle": "Ο επιμελητής κερδίζει… αυτή τη φορά",
    "duel.rematchLead": "Κάθε πρωταθλήτρια αξίζει μια ρεβάνς.", "duel.rematch": "Ρεβάνς",
    "duel.part": "Πτέρυγα Παιχνιδιών · Μέρος 3", "duel.title": "Η Τελική Μονομαχία",
    "duel.lead": s => `Δύο νίκες στις τρεις. ${s} δευτερόλεπτα ανά κίνηση. Αν τελειώσει ο χρόνος, χάνεις τον γύρο.`,
    "duel.real": "Αληθινό ταμπλό", "duel.digital": "Ψηφιακό ταμπλό",
    "duel.realHint": "Στήσε το αληθινό ταμπλό. Το κινητό είναι ο διαιτητής και το ρολόι.",
    "duel.digitalHint": "Δίνετε το κινητό ο ένας στον άλλον σε κάθε σειρά.",
    "duel.start": "Ξεκίνα τη μονομαχία", "duel.startRound": n => `Ξεκίνα τον γύρο ${n}`
  }
};

function t(key, ...args) {
  let v = STR[LANG][key];
  if (v === undefined) v = STR.en[key];
  if (v === undefined) return key;
  return typeof v === "function" ? v(...args) : v;
}

// ---------- translated museum content (names, facts, prizes) ----------
// English lives in data.js. Only the Greek is here; anything missing falls back to English.
const DATA_TR = {
  el: {
    config: {
      herName: "Εξερευνήτρια",
      curatorName: "Επιμελητής",
      grandPrizeTitle: "Το Μεγάλο Απολίθωμα είναι δικό σου",
      grandPrizeHint: "Ζήτα από τον επιμελητή να ανοίξει το θησαυροφυλάκιο."
    },
    grandPrize: { name: "Το Μεγάλο Απολίθωμα" },
    catalog: {
      board: { name: "Το Ταμπλό της Μονομαχίας", tag: "Βάση για τρίλιζα", desc: "Η αρένα όπου δίνεται η τελική μάχη.", reveal: "Ο επιμελητής θα στήσει το ταμπλό στην αρένα." },
      marks: { name: "Τα Πιόνια Δεινοσαύρων", tag: "Πιόνια για τρίλιζα", desc: "Τα χρυσά σου πιόνια-δεινόσαυροι. Χωρίς αυτά δεν γίνεται μονομαχία.", reveal: "Τα πιόνια σου περιμένουν δίπλα στο ταμπλό." },
      prize1: { name: "Έπαθλο Νο. 1", tag: "Μυστηριώδης θησαυρός", desc: "Κάτι πολύτιμο, κρυμμένο στις σκιές.", reveal: "Ψάξε εκεί που κοιμάται ο καφές." },
      duel: { name: "Εισιτήριο Τελικής Μονομαχίας", tag: "Είσοδος στην αρένα", desc: "Προκάλεσε τον επιμελητή. Κέρδισε δύο στους τρεις γύρους και πάρε το Μεγάλο Απολίθωμα.", reveal: "Η αρένα άνοιξε. Αντιμετώπισε τον επιμελητή!" }
    },
    halls: {
      triassic:   { name: "Αίθουσα Τριαδικού",  short: "Τριαδικό",  range: "252–201 εκατομμύρια χρόνια πριν" },
      jurassic:   { name: "Αίθουσα Ιουρασικού", short: "Ιουρασικό", range: "201–145 εκατομμύρια χρόνια πριν" },
      cretaceous: { name: "Αίθουσα Κρητιδικού", short: "Κρητιδικό", range: "145–66 εκατομμύρια χρόνια πριν" }
    },
    // keyed by the English name in data.js. "found" includes its preposition ("στην Αργεντινή").
    dinos: {
      "Eoraptor": { name: "Ηοράπτορας", meaning: "Ληστής της αυγής", period: "Ύστερο Τριαδικό", length: "περίπου 1 μέτρο", weight: "περίπου 10 κιλά", diet: "Παμφάγο", found: "στην Αργεντινή",
        fact: "Ένας από τους πρώτους δεινόσαυρους. Είχε περίπου το μέγεθος μιας αλεπούς και έτρεχε στα δύο πόδια.",
        more: "Οι επιστήμονες ακόμα συζητούν πού ακριβώς ανήκει στο γενεαλογικό δέντρο των δεινοσαύρων." },
      "Herrerasaurus": { name: "Ερρεράσαυρος", meaning: "Η σαύρα του Ερρέρα", period: "Ύστερο Τριαδικό", length: "περίπου 4 έως 6 μέτρα", weight: "περίπου 250 κιλά", diet: "Σαρκοφάγο", found: "στην Αργεντινή",
        fact: "Πήρε το όνομά του από τον Βικτορίνο Ερρέρα, τον βοσκό που εντόπισε το πρώτο του απολίθωμα.",
        more: "Ήταν από τους πρώτους μεγάλους σαρκοφάγους δεινόσαυρους, με εύκαμπτο σαγόνι για να αρπάζει τη λεία του." },
      "Coelophysis": { name: "Κοιλόφυσις", meaning: "Κούφια μορφή", period: "Ύστερο Τριαδικό", length: "περίπου 3 μέτρα", weight: "περίπου 20 κιλά", diet: "Σαρκοφάγο", found: "στις ΗΠΑ",
        fact: "Ένα κρανίο κοιλόφυσι ταξίδεψε στο διάστημα με το διαστημικό λεωφορείο Endeavour το 1998.",
        more: "Εκατοντάδες σκελετοί βρέθηκαν μαζί στο Γκοστ Ραντς, στο Νέο Μεξικό." },
      "Plateosaurus": { name: "Πλατεόσαυρος", meaning: "Πλατιά σαύρα", period: "Ύστερο Τριαδικό", length: "περίπου 5 έως 10 μέτρα", weight: "έως 4 τόνους", diet: "Φυτοφάγο", found: "στη Γερμανία, την Ελβετία και τη Γαλλία",
        fact: "Ένας από τους πιο κοινούς δεινόσαυρους της Ευρώπης: έχουν βρεθεί πάνω από εκατό σκελετοί του.",
        more: "Ήταν πρώιμος συγγενής των γιγάντιων μακρυλαιμών σαυρόποδων που ήρθαν αργότερα." },
      "Dilophosaurus": { name: "Διλοφόσαυρος", meaning: "Σαύρα με δύο λοφία", period: "Πρώιμο Ιουρασικό", length: "περίπου 7 μέτρα", weight: "περίπου 400 κιλά", diet: "Σαρκοφάγο", found: "στις ΗΠΑ",
        fact: "Στην πραγματικότητα δεν είχε περιλαίμιο, ούτε υπάρχει απόδειξη ότι έφτυνε δηλητήριο. Αυτό ήταν το Χόλιγουντ.",
        more: "Τα δύο λεπτά λοφία στο κεφάλι του ήταν μάλλον για επίδειξη, όχι για μάχη." },
      "Allosaurus": { name: "Αλλόσαυρος", meaning: "Διαφορετική σαύρα", period: "Ύστερο Ιουρασικό", length: "περίπου 8,5 έως 9,5 μέτρα", weight: "περίπου 2 τόνους", diet: "Σαρκοφάγο", found: "στις ΗΠΑ και την Πορτογαλία",
        fact: "Ένας διάσημος σκελετός με το παρατσούκλι «Big Al» έχει πολλά τραύματα και λοιμώξεις από τις οποίες επέζησε.",
        more: "Ήταν ο κορυφαίος θηρευτής της εποχής του, περίπου 80 εκατομμύρια χρόνια πριν από τον τυραννόσαυρο." },
      "Stegosaurus": { name: "Στεγόσαυρος", meaning: "Σαύρα με στέγη", period: "Ύστερο Ιουρασικό", length: "περίπου 9 μέτρα", weight: "περίπου 5 τόνους", diet: "Φυτοφάγο", found: "στις ΗΠΑ και την Πορτογαλία",
        fact: "Η αγκαθωτή ουρά του λέγεται «thagomizer», μια λέξη που ξεκίνησε ως αστείο σε ένα κόμικ.",
        more: "Παρά το τεράστιο σώμα του, ο εγκέφαλός του ήταν μικροσκοπικός για το μέγεθός του." },
      "Brachiosaurus": { name: "Βραχιόσαυρος", meaning: "Σαύρα-βραχίονας", period: "Ύστερο Ιουρασικό", length: "περίπου 18 έως 22 μέτρα", weight: "περίπου 30 έως 45 τόνους", diet: "Φυτοφάγο", found: "στις ΗΠΑ",
        fact: "Τα μπροστινά του πόδια ήταν μακρύτερα από τα πίσω, κάτι που του έδινε στάση σαν καμηλοπάρδαλη.",
        more: "Έφτανε φύλλα σε ύψος περίπου 9 μέτρων, ψηλότερα από ένα τριώροφο κτίριο." },
      "Diplodocus": { name: "Διπλόδοκος", meaning: "Διπλή δοκός", period: "Ύστερο Ιουρασικό", length: "περίπου 24 έως 26 μέτρα", weight: "περίπου 15 τόνους", diet: "Φυτοφάγο", found: "στις ΗΠΑ",
        fact: "Κάποιοι επιστήμονες πιστεύουν ότι μπορούσε να κροταλίζει τη μακριά ουρά του σαν μαστίγιο.",
        more: "Το όνομά του προέρχεται από τα κόκαλα σε σχήμα διπλής δοκού κάτω από την ουρά του." },
      "Archaeopteryx": { name: "Αρχαιοπτέρυξ", meaning: "Αρχαία φτερούγα", period: "Ύστερο Ιουρασικό", length: "περίπου 50 εκατοστά", weight: "περίπου 1 κιλό", diet: "Σαρκοφάγο (μικρή λεία)", found: "στη Γερμανία",
        fact: "Μισός δεινόσαυρος, μισό πουλί: είχε φτερά και φτερούγες, αλλά και δόντια και δάχτυλα με νύχια.",
        more: "Είναι ένα από τα βασικά απολιθώματα που δείχνουν ότι τα πουλιά εξελίχθηκαν από τους δεινόσαυρους." },
      "Iguanodon": { name: "Ιγκουανόδοντας", meaning: "Δόντι ιγκουάνα", period: "Πρώιμο Κρητιδικό", length: "περίπου 10 μέτρα", weight: "περίπου 3,5 τόνους", diet: "Φυτοφάγο", found: "στο Βέλγιο και την Αγγλία",
        fact: "Οι πρώτοι επιστήμονες έβαλαν το αγκάθι του αντίχειρά του στη μύτη του, σαν κέρατο. Στην πραγματικότητα ανήκε στο χέρι του.",
        more: "Δεκάδες σκελετοί ανακαλύφθηκαν σε ένα βελγικό ανθρακωρυχείο το 1878." },
      "Spinosaurus": { name: "Σπινόσαυρος", meaning: "Σαύρα με αγκάθια", period: "Μέσο Κρητιδικό", length: "περίπου 14 μέτρα", weight: "περίπου 7 τόνους", diet: "Σαρκοφάγο (κυρίως ψάρια)", found: "στην Αίγυπτο και το Μαρόκο",
        fact: "Ίσως ο μακρύτερος σαρκοφάγος δεινόσαυρος όλων των εποχών, και περνούσε πολύ χρόνο στο νερό.",
        more: "Ο πρώτος σκελετός καταστράφηκε σε βομβαρδισμό του Μονάχου το 1944." },
      "Velociraptor": { name: "Βελοσιράπτορας", meaning: "Γρήγορος αρπαχτής", period: "Ύστερο Κρητιδικό", length: "περίπου 2 μέτρα", weight: "περίπου 15 κιλά", diet: "Σαρκοφάγο", found: "στη Μογγολία",
        fact: "Ο αληθινός βελοσιράπτορας είχε περίπου το μέγεθος μιας γαλοπούλας και ήταν καλυμμένος με φτερά.",
        more: "Ένα διάσημο απολίθωμα δείχνει έναν βελοσιράπτορα πιασμένο σε μάχη με έναν πρωτοκεράτωπα." },
      "Ankylosaurus": { name: "Αγκυλόσαυρος", meaning: "Συμφυής σαύρα", period: "Ύστερο Κρητιδικό", length: "περίπου 6 έως 8 μέτρα", weight: "περίπου 5 έως 8 τόνους", diet: "Φυτοφάγο", found: "στις ΗΠΑ και τον Καναδά",
        fact: "Ένα ζωντανό τανκ: οστέινες πλάκες θωράκισης στην πλάτη και ένα βαρύ ρόπαλο στην άκρη της ουράς.",
        more: "Ακόμα και τα βλέφαρά του είχαν οστέινη θωράκιση.",
        cousin: "ο ευοπλοκέφαλος, ένας στενός θωρακισμένος ξάδερφος" },
      "Pachycephalosaurus": { name: "Παχυκεφαλόσαυρος", meaning: "Σαύρα με χοντρό κεφάλι", period: "Ύστερο Κρητιδικό", length: "περίπου 4,5 μέτρα", weight: "περίπου 450 κιλά", diet: "Φυτοφάγο", found: "στις ΗΠΑ",
        fact: "Ο θόλος στο κρανίο του ήταν περίπου 20 εκατοστά συμπαγές κόκαλο.",
        more: "Οι επιστήμονες ακόμα διαφωνούν για το αν κουτουλούσαν ο ένας τον άλλον.",
        cousin: "ο στεγόκερας, ένας μικρότερος ξάδερφος με θολωτό κεφάλι" },
      "Parasaurolophus": { name: "Παρασαυρόλοφος", meaning: "Σχεδόν λοφιοφόρα σαύρα", period: "Ύστερο Κρητιδικό", length: "περίπου 9,5 μέτρα", weight: "περίπου 2,5 τόνους", diet: "Φυτοφάγο", found: "στον Καναδά και τις ΗΠΑ",
        fact: "Το μακρύ κούφιο λοφίο του λειτουργούσε σαν τρομπόνι και έβγαζε βαθιές κραυγές που ακούγονταν μακριά.",
        more: "Οι επιστήμονες έχουν φτιάξει ακόμα και μοντέλα στον υπολογιστή για το πώς ακουγόταν η κραυγή του." },
      "Triceratops": { name: "Τρικεράτωψ", meaning: "Πρόσωπο με τρία κέρατα", period: "Ύστερο Κρητιδικό", length: "περίπου 8 έως 9 μέτρα", weight: "περίπου 6 έως 12 τόνους", diet: "Φυτοφάγο", found: "στις ΗΠΑ και τον Καναδά",
        fact: "Έχουν βρεθεί κόκαλα τρικεράτωπα με σημάδια από δαγκωνιές τυραννόσαυρου. Ζούσαν δίπλα δίπλα.",
        more: "Το κρανίο του είναι από τα μεγαλύτερα που είχε ποτέ ζώο της ξηράς." },
      "Carnotaurus": { name: "Καρνόταυρος", meaning: "Σαρκοφάγος ταύρος", period: "Ύστερο Κρητιδικό", length: "περίπου 8 μέτρα", weight: "περίπου 1,5 τόνο", diet: "Σαρκοφάγο", found: "στην Αργεντινή",
        fact: "Είχε κέρατα σαν του ταύρου πάνω από τα μάτια και χέρια ακόμα πιο μικροσκοπικά από του τυραννόσαυρου.",
        more: "Ο σκελετός του βρέθηκε με σπάνια αποτυπώματα δέρματος που δείχνουν σειρές από λέπια." },
      "Therizinosaurus": { name: "Θεριζινόσαυρος", meaning: "Σαύρα-δρεπάνι", period: "Ύστερο Κρητιδικό", length: "περίπου 9 έως 10 μέτρα", weight: "περίπου 5 τόνους", diet: "Φυτοφάγο", found: "στη Μογγολία",
        fact: "Τα νύχια των χεριών του ξεπερνούσαν το μισό μέτρο, κι όμως έτρωγε κυρίως φυτά.",
        more: "Όταν βρέθηκαν πρώτη φορά τα νύχια του, οι επιστήμονες νόμιζαν ότι ανήκαν σε μια γιγάντια χελώνα." },
      "Tyrannosaurus rex": { name: "Τυραννόσαυρος ρεξ", meaning: "Τύραννος σαύρα βασιλιάς", period: "Ύστερο Κρητιδικό", length: "περίπου 12 έως 13 μέτρα", weight: "περίπου 8 έως 9 τόνους", diet: "Σαρκοφάγο", found: "στις ΗΠΑ και τον Καναδά",
        fact: "Είχε ένα από τα πιο δυνατά δαγκώματα ζώου της ξηράς όλων των εποχών, αρκετά δυνατό για να συνθλίβει κόκαλα.",
        more: "Ο πιο πλήρης σκελετός, που λέγεται Sue, βρίσκεται στο Σικάγο." }
    }
  }
};

// Remember the English once, then swap fields in place so the rest of the code keeps reading d.name, d.fact…
const TR_FIELDS = {
  config: ["herName", "curatorName", "grandPrizeTitle", "grandPrizeHint"],
  item: ["name", "tag", "desc", "reveal"],
  hall: ["name", "short", "range"],
  dino: ["name", "meaning", "period", "length", "weight", "diet", "found", "fact", "more"]
};
function snap(obj, fields) { if (!obj._en) { obj._en = {}; fields.forEach(f => (obj._en[f] = obj[f])); } }
function swap(obj, fields, tr) { snap(obj, fields); fields.forEach(f => (obj[f] = (tr && tr[f] != null) ? tr[f] : obj._en[f])); }
function applyLangData() {
  const tr = DATA_TR[LANG] || {};
  swap(CONFIG, TR_FIELDS.config, tr.config);
  CONFIG.catalog.forEach(c => swap(c, TR_FIELDS.item, tr.catalog && tr.catalog[c.id]));
  swap(CONFIG.grandPrize, ["name"], tr.grandPrize);
  Object.entries(HALLS).forEach(([k, h]) => swap(h, TR_FIELDS.hall, tr.halls && tr.halls[k]));
  DINOS.forEach(d => {
    snap(d, TR_FIELDS.dino);
    const x = tr.dinos && tr.dinos[d._en.name];
    swap(d, TR_FIELDS.dino, x);
    if (d.scan && d.scan.cousin) { d.scan._cousinEn = d.scan._cousinEn || d.scan.cousin; d.scan.cousin = (x && x.cousin) || d.scan._cousinEn; }
  });
}

// ---------- static text in index.html ----------
// data-i18n → text, data-i18n-html → HTML, data-i18n-aria → aria-label
function applyLangStatic() {
  document.documentElement.lang = LANG;
  document.title = t("title");
  $$i("[data-i18n]").forEach(el => (el.textContent = t(el.dataset.i18n)));
  $$i("[data-i18n-html]").forEach(el => (el.innerHTML = t(el.dataset.i18nHtml)));
  $$i("[data-i18n-aria]").forEach(el => el.setAttribute("aria-label", t(el.dataset.i18nAria)));
  $$i(".lang-switch button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === LANG ? "true" : "false"));
}
function $$i(sel) { return [...document.querySelectorAll(sel)]; }

function setLang(l) {
  if (!LANGS[l] || l === LANG) return;
  LANG = l;
  try { localStorage.setItem("dinoLang", l); } catch (e) {}
  applyLangData();
  applyLangStatic();
  if (typeof onLangChange === "function") onLangChange();
}

applyLangData();
applyLangStatic();
document.addEventListener("click", e => {
  const b = e.target.closest(".lang-switch button[data-lang]");
  if (b) setLang(b.dataset.lang);
});
