// =====================================================
//  THE GOLDEN DINO MUSEUM — everything you can edit
// =====================================================

const CONFIG = {
  herName: "Explorer",
  curatorName: "The Curator",

  // Coin hunt
  totalCoins: 20,
  huntMinutes: 15,

  // Final duel (tic-tac-toe, best of three)
  winsNeeded: 2,
  moveSeconds: 15,          // shot clock per move. Run out of time = lose the round.

  // The tour must be finished before the Game Wing opens
  requireFullTour: true,

  // Tap the coin wallet 5 times quickly, then enter this PIN to open the curator panel
  curatorPin: "1012",

  // Access code shown on the first screen. Only a fingerprint (SHA-256) of the code is stored here,
  // so the code itself isn't readable in the files. Code: 10122020 (10/12/2020 also works)
  // To change it, run:  echo -n YOURCODE | sha256sum   (digits only) and paste the long result below.
  // Set it to "" to switch the code screen off.
  accessCodeHash: "7af95ce09b0a423bdb5588c7a2957c5667f558771432d16d2409b04887420c50",

  // Admin password: skips the opening countdown. Typed exactly (case-sensitive).
  // To change it, run:  echo -n YOURPASSWORD | shasum -a 256   and paste the result below.
  adminCodeHash: "c01d75c6601420af4b188a92daa4bd74758919d34ab003eaeec548aaa16f2e24",

  // Event day. Guests who arrive before this see a countdown instead of the museum.
  // Local time on the visitor's device. Set it to "" to switch the countdown off.
  openDate: "2026-12-12T00:00:00",

  grandPrizeTitle: "The Grand Fossil is yours",
  grandPrizeHint: "Ask the curator to open the vault.",
  // The grand prize picture: hidden (black outline + ?) during the duel, revealed when she wins.
  // To use your own picture, put images/custom/grand.png (or .jpg) in the repository.
  grandPrize: {
    id: "grand",
    name: "The Grand Fossil",
    image: "images/items/grand.svg"
  },

  // ---------- Gift shop ----------
  // "image" is the built-in default. To use your own picture instead, put it in images/custom/
  // named after the id: board.png, marks.png, prize1.png, duel.png, grand.png (.jpg works too).
  // Remove it again and the default comes back. Everything shows as a black
  // silhouette until it is bought. Prices total 20, so only finding every coin buys everything,
  // and reaching the duel (board + marks + ticket) takes 15.
  catalog: [
    {
      id: "board",
      name: "The Duel Board",
      tag: "Tic-tac-toe base",
      price: 4,
      image: "images/items/board.svg",
      desc: "The arena where the final battle is fought.",
      reveal: "The curator will set up the board in the arena."
    },
    {
      id: "marks",
      name: "The Dino Marks",
      tag: "Tic-tac-toe pieces",
      price: 3,
      image: "images/items/marks.svg",
      desc: "Your golden dino pieces. No duel without them.",
      reveal: "Your dino marks are waiting next to the board."
    },
    {
      id: "prize1",
      name: "Prize No. 1",
      tag: "Mystery treasure",
      mystery: true,
      price: 5,
      image: "images/items/prize1.png",
      desc: "Something precious, hiding in the shadows.",
      reveal: "Look where the coffee sleeps."
    },
    {
      id: "duel",
      name: "Final Duel Ticket",
      tag: "Entry to the arena",
      price: 8,
      requires: ["board", "marks"],
      image: "images/items/duel.svg",
      desc: "Challenge the curator. Win best of three and claim the Grand Fossil.",
      reveal: "The arena is open. Face the curator!"
    }
  ]
};

// ---------- The 20 exhibits ----------
// wiki = English Wikipedia article title (used to load a real photo and a short summary)
// size = 0 (tiny, shrieks) … 1 (giant, deep roar). len = length in metres (for the size comparison)
const HALLS = {
  triassic:   { name: "Triassic Hall", short: "Triassic",   range: "252–201 million years ago", color: "#e98b6d" },
  jurassic:   { name: "Jurassic Hall", short: "Jurassic",   range: "201–145 million years ago", color: "#8fc79a" },
  cretaceous: { name: "Cretaceous Hall", short: "Cretaceous", range: "145–66 million years ago",  color: "#ffd84a" }
};

const DINOS = [
  {
    name: "Eoraptor", wiki: "Eoraptor", hall: "triassic",
    meaning: "Dawn plunderer", period: "Late Triassic", mya: "231",
    length: "about 1 m", len: 1, weight: "about 10 kg", diet: "Omnivore", found: "Argentina",
    fact: "One of the very first dinosaurs. It was about the size of a fox and ran on two legs.",
    more: "Scientists still debate exactly where it sits on the dinosaur family tree.",
    size: 0.1
  },
  {
    name: "Herrerasaurus", wiki: "Herrerasaurus", hall: "triassic",
    meaning: "Herrera's lizard", period: "Late Triassic", mya: "231",
    length: "about 4 to 6 m", len: 5, weight: "about 250 kg", diet: "Carnivore", found: "Argentina",
    fact: "It is named after Victorino Herrera, the goat herder who spotted its first fossil.",
    more: "It was one of the earliest big meat-eating dinosaurs, with a flexible jaw for gripping prey.",
    size: 0.45
  },
  {
    name: "Coelophysis", wiki: "Coelophysis", hall: "triassic",
    meaning: "Hollow form", period: "Late Triassic", mya: "210",
    length: "about 3 m", len: 3, weight: "about 20 kg", diet: "Carnivore", found: "USA",
    fact: "A Coelophysis skull flew to space aboard the Space Shuttle Endeavour in 1998.",
    more: "Hundreds of skeletons were found together at Ghost Ranch in New Mexico.",
    size: 0.2
  },
  {
    name: "Plateosaurus", wiki: "Plateosaurus", hall: "triassic",
    meaning: "Broad lizard", period: "Late Triassic", mya: "214",
    length: "about 5 to 10 m", len: 8, weight: "up to 4 tonnes", diet: "Herbivore", found: "Germany, Switzerland and France",
    fact: "One of the most common dinosaurs in Europe, with well over a hundred skeletons found.",
    more: "It was an early cousin of the giant long-necked sauropods that came later.",
    size: 0.55
  },
  {
    name: "Dilophosaurus", wiki: "Dilophosaurus", hall: "jurassic",
    meaning: "Two-crested lizard", period: "Early Jurassic", mya: "193",
    length: "about 7 m", len: 7, weight: "about 400 kg", diet: "Carnivore", found: "USA",
    fact: "In real life it had no neck frill and there is no evidence it spat venom. That was Hollywood.",
    more: "The two thin crests on its head were probably for display, not fighting.",
    size: 0.5
  },
  {
    name: "Allosaurus", wiki: "Allosaurus", hall: "jurassic",
    meaning: "Different lizard", period: "Late Jurassic", mya: "150",
    length: "about 8.5 to 9.5 m", len: 9, weight: "about 2 tonnes", diet: "Carnivore", found: "USA and Portugal",
    fact: "A famous skeleton nicknamed Big Al shows many injuries and infections it survived.",
    more: "It was the top predator of its time, about 80 million years before T. rex.",
    size: 0.75
  },
  {
    name: "Stegosaurus", wiki: "Stegosaurus", hall: "jurassic",
    meaning: "Roofed lizard", period: "Late Jurassic", mya: "152",
    length: "about 9 m", len: 9, weight: "about 5 tonnes", diet: "Herbivore", found: "USA and Portugal",
    fact: "Its spiky tail is nicknamed a thagomizer, a word that started as a joke in a cartoon.",
    more: "Despite its huge body, its brain was tiny for its size.",
    size: 0.7
  },
  {
    name: "Brachiosaurus", wiki: "Brachiosaurus", hall: "jurassic",
    meaning: "Arm lizard", period: "Late Jurassic", mya: "153",
    length: "about 18 to 22 m", len: 21, weight: "about 30 to 45 tonnes", diet: "Herbivore", found: "USA",
    fact: "Its front legs were longer than its back legs, giving it a giraffe-like stance.",
    more: "It could reach leaves around 9 metres up, higher than a three-storey building.",
    size: 1
  },
  {
    name: "Diplodocus", wiki: "Diplodocus", hall: "jurassic",
    meaning: "Double beam", period: "Late Jurassic", mya: "153",
    length: "about 24 to 26 m", len: 25, weight: "about 15 tonnes", diet: "Herbivore", found: "USA",
    fact: "Some scientists think it could crack its long tail like a whip.",
    more: "Its name comes from the double-beamed bones under its tail.",
    size: 0.95
  },
  {
    name: "Archaeopteryx", wiki: "Archaeopteryx", hall: "jurassic",
    meaning: "Ancient wing", period: "Late Jurassic", mya: "150",
    length: "about 50 cm", len: 0.5, weight: "about 1 kg", diet: "Carnivore (small prey)", found: "Germany",
    fact: "Part dinosaur, part bird: it had feathers and wings, but also teeth and clawed fingers.",
    more: "It is one of the key fossils showing that birds evolved from dinosaurs.",
    size: 0
  },
  {
    name: "Iguanodon", wiki: "Iguanodon", hall: "cretaceous",
    meaning: "Iguana tooth", period: "Early Cretaceous", mya: "125",
    length: "about 10 m", len: 10, weight: "about 3.5 tonnes", diet: "Herbivore", found: "Belgium and England",
    fact: "Early scientists put its thumb spike on its nose, like a horn. It belonged on its hand.",
    more: "Dozens of skeletons were discovered in a Belgian coal mine in 1878.",
    size: 0.65
  },
  {
    name: "Spinosaurus", wiki: "Spinosaurus", hall: "cretaceous",
    meaning: "Spine lizard", period: "Mid Cretaceous", mya: "97",
    length: "about 14 m", len: 14, weight: "about 7 tonnes", diet: "Carnivore (mostly fish)", found: "Egypt and Morocco",
    fact: "Possibly the longest meat-eating dinosaur ever, and it spent lots of time in water.",
    more: "The first skeleton was destroyed in a bombing raid on Munich in 1944.",
    size: 0.95
  },
  {
    name: "Velociraptor", wiki: "Velociraptor", hall: "cretaceous",
    meaning: "Swift seizer", period: "Late Cretaceous", mya: "73",
    length: "about 2 m", len: 2, weight: "about 15 kg", diet: "Carnivore", found: "Mongolia",
    fact: "The real Velociraptor was about the size of a turkey and covered in feathers.",
    more: "A famous fossil shows one locked in battle with a Protoceratops.",
    size: 0.15
  },
  {
    name: "Ankylosaurus", wiki: "Ankylosaurus", hall: "cretaceous",
    meaning: "Fused lizard", period: "Late Cretaceous", mya: "67",
    length: "about 6 to 8 m", len: 7, weight: "about 5 to 8 tonnes", diet: "Herbivore", found: "USA and Canada",
    fact: "A living tank: bony armour plates on its back and a heavy club at the end of its tail.",
    more: "Even its eyelids had bony armour.",
    size: 0.7
  },
  {
    name: "Pachycephalosaurus", wiki: "Pachycephalosaurus", hall: "cretaceous",
    meaning: "Thick-headed lizard", period: "Late Cretaceous", mya: "68",
    length: "about 4.5 m", len: 4.5, weight: "about 450 kg", diet: "Herbivore", found: "USA",
    fact: "The dome on its skull was about 20 centimetres of solid bone.",
    more: "Scientists still argue whether they head-butted each other.",
    size: 0.4
  },
  {
    name: "Parasaurolophus", wiki: "Parasaurolophus", hall: "cretaceous",
    meaning: "Near crested lizard", period: "Late Cretaceous", mya: "75",
    length: "about 9.5 m", len: 9.5, weight: "about 2.5 tonnes", diet: "Herbivore", found: "Canada and USA",
    fact: "Its long hollow crest worked like a trombone, making deep calls that carried far.",
    more: "Scientists have even made computer models of what its call sounded like.",
    size: 0.6
  },
  {
    name: "Triceratops", wiki: "Triceratops", hall: "cretaceous",
    meaning: "Three-horned face", period: "Late Cretaceous", mya: "67",
    length: "about 8 to 9 m", len: 9, weight: "about 6 to 12 tonnes", diet: "Herbivore", found: "USA and Canada",
    fact: "Triceratops bones have been found with T. rex bite marks. They lived side by side.",
    more: "Its skull is one of the largest of any land animal.",
    size: 0.8
  },
  {
    name: "Carnotaurus", wiki: "Carnotaurus", hall: "cretaceous",
    meaning: "Meat-eating bull", period: "Late Cretaceous", mya: "70",
    length: "about 8 m", len: 8, weight: "about 1.5 tonnes", diet: "Carnivore", found: "Argentina",
    fact: "It had bull-like horns over its eyes and arms even tinier than a T. rex's.",
    more: "Its skeleton was found with rare skin impressions showing rows of scales.",
    size: 0.7
  },
  {
    name: "Therizinosaurus", wiki: "Therizinosaurus", hall: "cretaceous",
    meaning: "Scythe lizard", period: "Late Cretaceous", mya: "70",
    length: "about 9 to 10 m", len: 9.5, weight: "about 5 tonnes", diet: "Herbivore", found: "Mongolia",
    fact: "Its hand claws were over half a metre long, yet it mostly ate plants.",
    more: "When its claws were first found, scientists thought they belonged to a giant turtle.",
    size: 0.6
  },
  {
    name: "Tyrannosaurus rex", wiki: "Tyrannosaurus", hall: "cretaceous",
    meaning: "Tyrant lizard king", period: "Late Cretaceous", mya: "67",
    length: "about 12 to 13 m", len: 12.5, weight: "about 8 to 9 tonnes", diet: "Carnivore", found: "USA and Canada",
    fact: "It had one of the strongest bites of any land animal ever, strong enough to crush bone.",
    more: "The most complete skeleton, named Sue, is in Chicago.",
    size: 1
  }
];

// ---------- Real 3D scans (Sketchfab) ----------
// Scans of real fossils, casts and museum mounts (kind "scan", the default). "cousin" = a close relative's real fossil,
// shown when no scan of the species itself exists. Dinosaurs without a scan show photos only.
const SCANS = {
  "Coelophysis":        { uid: "8ff7660b4abd4822bd51e61dcd09de0c", title: "Coelophysis bauri", by: "GM3Dscan" },
  "Plateosaurus":       { uid: "80683eb568cc46caac0649e395fa5a1b", title: "Plateosaurus skeleton", by: "Natural History Museum Vienna" },
  "Allosaurus":         { uid: "6c2d7547b46e465b8d5d4a620b2cbcc7", title: "Allosaurus skull", by: "3DScan4You.de" },
  "Stegosaurus":        { uid: "dc6e1c748484449587b81426d41da6cb", title: "Stegosaurus skeleton", by: "Artec 3D" },
  "Diplodocus":         { uid: "1d07ae9e002f4e8ab930dc92d07eb078", title: "Diplodocus carnegii", by: "Natural History Museum Vienna" },
  "Archaeopteryx":      { uid: "eea4d66eaad34adb80969d9939835d05", title: "Archaeopteryx fossil cast", by: "University of Dundee Museum Collections" },
  "Ankylosaurus":       { uid: "137ae311d1574ffa8c10d130c901f05c", title: "Euoplocephalus skull", by: "WitmerLab, Ohio University", cousin: "Euoplocephalus, a close armoured cousin" },
  "Pachycephalosaurus": { uid: "f7fc7cccf9624aeb803788810d6261d5", title: "Stegoceras skull", by: "WitmerLab, Ohio University", cousin: "Stegoceras, a smaller dome-headed cousin" },
  "Triceratops":        { uid: "209bffe6866042379a704ce46bb6e632", title: "Triceratops horridus, Oxford", by: "Thomas Flynn" },
  "Carnotaurus":        { uid: "a86fb3f398334190aaa6dec8644adcfe", title: "Carnotaurus skull", by: "Ibaraki Nature Museum" },
  "Tyrannosaurus rex":  { uid: "816d1a0d27e146669f09e6fc2d260dc7", title: "Tyrannosaurus rex", by: "Natural History Museum Vienna" }
};

// ---------- Lifelike 3D models (Sketchfab) ----------
// "Meet it alive": full-body models by 3D artists, mostly from the curator's own Sketchfab collection.
const LIVE = {
  "Eoraptor":           { uid: "ef6e5b69a9db47639991b9a9116e4277", title: "Eoraptor lunensis", by: "Pomona Pictures" },
  "Herrerasaurus":      { uid: "a99b682f9e9b4a2db4a68cfb9f7ed85a", title: "Herrerasaurus", by: "PaleoZardoz" },
  "Coelophysis":        { uid: "c8fee7a21dbc465d8fae98a0df4d190e", title: "Coelophysis", by: "Matthew Schroyer" },
  "Plateosaurus":       { uid: "b099245bdf1b4f74bcc27c960db72600", title: "Plateosaurus trossingensis", by: "hsejira" },
  "Dilophosaurus":      { uid: "a06747a5569446e2a651b88189e1615b", title: "Dilophosaurus", by: "robertfabiani" },
  "Allosaurus":         { uid: "e957609623604e918e93c7658efca3ce", title: "Allosaurus fragilis", by: "robertfabiani" },
  "Stegosaurus":        { uid: "a4adea3b5cfe44f79d894385ee452492", title: "Jurassic Park Stegosaurus", by: "Ignacio Barthelemiez" },
  "Brachiosaurus":      { uid: "9c977103382a4a48832b0e05151bedbf", title: "Brachiosaurus", by: "pxltiger" },
  "Diplodocus":         { uid: "45d895637bd548659d823565580ab491", title: "Diplodocus", by: "AllThingsSaurus" },
  "Iguanodon":          { uid: "6a379a99853c44fa85dcf60fba758a6e", title: "Iguanodon bernissartensis", by: "Kyan0s" },
  "Spinosaurus":        { uid: "f136cb45937b4695af705ffd032809d9", title: "Spinosaurus", by: "pxltiger" },
  "Velociraptor":       { uid: "01af63b918b544209872a448db12c113", title: "Velociraptor", by: "robertfabiani" },
  "Ankylosaurus":       { uid: "d1c0d08fb44a4c24834c35efe71defe3", title: "Ankylosaurus", by: "FletchTech" },
  "Pachycephalosaurus": { uid: "17de43fe62624038b208037ae9f66ac8", title: "Pachycephalosaurus", by: "JoseDiaz" },
  "Parasaurolophus":    { uid: "1fd82baa09584cc182ffbb4bd6262cad", title: "Parasaurolophus walkeri", by: "Kyan0s" },
  "Triceratops":        { uid: "9d6cb34c2c7b4aeb9539d668ad90783c", title: "Triceratops", by: "Marco Fascinetto" },
  "Carnotaurus":        { uid: "13a78c91ef0a48f4a92f4e1fd81405cb", title: "Carnotaurus animations", by: "GremorySaiyan" },
  "Therizinosaurus":    { uid: "100bc54cc6324fa4bc234e8714e7658d", title: "Therizinosaurus", by: "MADD Designs" },
  "Tyrannosaurus rex":  { uid: "f55001db6db7454fbe5f311b7358dcfc", title: "Jurassic World Rebirth T. rex", by: "ChoochooLi Models" }
};
DINOS.forEach(d => {
  d.scan = SCANS[d.name] || null;
  d.live = LIVE[d.name] || null;
  // voice from its closest living relatives: big meat-eaters bellow like alligators,
  // small ones hiss, plant-eaters boom like birds
  d.voice = /carnivore/i.test(d.diet) ? (d.size >= 0.4 ? "bellow" : "hiss") : "boom";
});
