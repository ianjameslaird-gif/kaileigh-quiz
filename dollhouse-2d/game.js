/* Storybook Houses — original 2D illustrated explorer for Kaileigh */
(function () {
  "use strict";

  var SAVE_KEY = "kq_dollhouse2d_v1";
  var HOUSE_COST = [0, 10, 24];
  var HOUSE_ROOMS = [2, 4, 6];
  var HOUSE_NAMES = ["Little Cottage", "Garden House", "Starlight Manor"];
  var RESPAWN_MS = 48000;

  var SKINS = ["#f6d2b8", "#e8b892", "#c68654", "#8d5524", "#5c3317", "#f3c6c0"];
  var HAIR_COLS = ["#3b2416", "#6b3a1f", "#c47a2c", "#f0d27a", "#d94b6a", "#7a4cff", "#2c2c2c", "#f4f0ea"];
  var HAIR_STYLES = ["bob", "pigtails", "long", "curly", "bun", "short"];
  var FACES = ["smile", "grin", "wink", "calm"];
  var OUTFITS = [
    { id: "dress", name: "Pink dress", a: "#ff7eb3", b: "#ffd0e6" },
    { id: "overalls", name: "Overalls", a: "#4aa3e0", b: "#ffe08a" },
    { id: "hoodie", name: "Hoodie", a: "#7b5cff", b: "#d9d0ff" },
    { id: "raincoat", name: "Raincoat", a: "#ffd24a", b: "#fff3b0" },
    { id: "sailor", name: "Sailor", a: "#2f6fbf", b: "#ffffff" },
    { id: "garden", name: "Garden frock", a: "#6fbf4a", b: "#fff4c4" }
  ];
  var SHOES = [
    { id: "pinks", name: "Pink", c: "#ff6aa2" },
    { id: "boots", name: "Boots", c: "#8a5a32" },
    { id: "sneakers", name: "Sneakers", c: "#3fb5ff" },
    { id: "sandals", name: "Sandals", c: "#f0c36a" }
  ];
  var ACCS = [
    { id: "none", name: "None" },
    { id: "bow", name: "Bow" },
    { id: "glasses", name: "Glasses" },
    { id: "flower", name: "Flower" },
    { id: "crown", name: "Star clip" }
  ];

  var FURNITURE = [
    { id: "bed", name: "Bed", w: 70, h: 46, interact: "rest" },
    { id: "sofa", name: "Sofa", w: 78, h: 40, interact: "sit" },
    { id: "table", name: "Table", w: 54, h: 40, interact: "tea" },
    { id: "lamp", name: "Lamp", w: 28, h: 48, interact: "light" },
    { id: "plant", name: "Plant", w: 32, h: 44, interact: "grow" },
    { id: "rug", name: "Rug", w: 80, h: 50, interact: "spin" },
    { id: "shelf", name: "Shelf", w: 60, h: 50, interact: "book" },
    { id: "piano", name: "Piano", w: 70, h: 42, interact: "music" },
    { id: "tub", name: "Tub", w: 64, h: 40, interact: "bubbles" },
    { id: "chest", name: "Toy chest", w: 50, h: 36, interact: "toys" }
  ];

  var BADGES = [
    { id: "hello", name: "First steps", hint: "Start exploring" },
    { id: "chore", name: "Helping hands", hint: "Finish a chore" },
    { id: "lawn", name: "Lawn helper", hint: "Mow or tidy a patch" },
    { id: "puppy", name: "Puppy pal", hint: "Clean a cute pet pile" },
    { id: "cloud", name: "Cloud tidier", hint: "Tidy a sky cloud" },
    { id: "reef", name: "Reef keeper", hint: "Clear ocean seaweed" },
    { id: "door", name: "Come inside", hint: "Open a front door" },
    { id: "decor", name: "Decorator", hint: "Place furniture" },
    { id: "house2", name: "Bigger house", hint: "Unlock house two" },
    { id: "house3", name: "Manor day", hint: "Unlock house three" },
    { id: "ride", name: "Wheee!", hint: "Take a ride" },
    { id: "friend", name: "Friendly wave", hint: "Wave to a visitor" },
    { id: "find", name: "Treasure finder", hint: "Find a hidden treasure" }
  ];

  var SHOP = [
    { id: "sunhat", name: "Sun hat", cost: 3 },
    { id: "scarf", name: "Star scarf", cost: 3 },
    { id: "wings", name: "Paper wings", cost: 4 },
    { id: "pearl", name: "Pearl clip", cost: 4 }
  ];

  var defaultAvatar = {
    skin: 1, hairStyle: 1, hairColor: 2, face: 0, outfit: 0, shoes: 0, acc: 1, extra: ""
  };

  var save = loadSave();
  var cv = document.getElementById("cv");
  var ctx = cv.getContext("2d");
  var preview = document.getElementById("preview");
  var pctx = preview.getContext("2d");

  var W = 0, H = 0, dpr = 1;
  var mode = "title";
  var worldId = save.world || "land";
  var scene = "world";
  var houseIndex = 0;
  var cam = { x: 0, y: 0 };
  var zoom = 1;
  var player = { x: 400, y: 400, tx: 400, ty: 400, face: 1, walk: 0, riding: false };
  var pointer = { x: 0, y: 0, down: false, moved: 0, sx: 0, sy: 0, touch: false };
  var toastT = 0;
  var time = 0;
  var selectedFurn = null;
  var movingFurn = null;
  var doorOpen = {};
  var lampOn = {};
  var particles = [];
  var npcs = [];
  var ride = null;
  var muted = !!save.muted;
  var audioCtx = null;
  var bgCache = {};
  var lastTs = 0;

  function loadSave() {
    var s = {
      avatar: Object.assign({}, defaultAvatar),
      created: false,
      points: 0,
      houses: 1,
      world: "land",
      collected: { sky: [], land: [], ocean: [] },
      badges: [],
      shop: [],
      furniture: {},
      chores: {},
      muted: false,
      treasures: 0
    };
    try {
      var raw = JSON.parse(localStorage.getItem(SAVE_KEY) || "null");
      if (raw && typeof raw === "object") {
        s = Object.assign(s, raw);
        s.avatar = Object.assign({}, defaultAvatar, raw.avatar || {});
        s.collected = Object.assign({ sky: [], land: [], ocean: [] }, raw.collected || {});
        s.furniture = raw.furniture || {};
        s.chores = raw.chores || {};
        s.badges = raw.badges || [];
        s.shop = raw.shop || [];
      }
    } catch (e) {}
    return s;
  }
  function persist() {
    save.muted = muted;
    save.world = worldId;
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(save)); } catch (e) {}
  }
  function grantBadge(id) {
    if (save.badges.indexOf(id) >= 0) return;
    save.badges.push(id);
    persist();
    toast("Badge: " + (BADGES.filter(function (b) { return b.id === id; })[0] || {}).name);
    sfx("badge");
  }

  function ensureAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") audioCtx.resume();
  }
  function tone(freq, dur, type, gain) {
    if (muted) return;
    ensureAudio();
    if (!audioCtx) return;
    var o = audioCtx.createOscillator();
    var g = audioCtx.createGain();
    o.type = type || "sine";
    o.frequency.value = freq;
    g.gain.value = gain || 0.05;
    g.gain.exponentialRampToValueAtTime(0.0001, audioCtx.currentTime + dur);
    o.connect(g); g.connect(audioCtx.destination);
    o.start(); o.stop(audioCtx.currentTime + dur);
  }
  function sfx(kind) {
    if (kind === "tap") tone(620, 0.08, "triangle", 0.04);
    else if (kind === "chore") { tone(520, 0.1, "sine", 0.05); setTimeout(function () { tone(780, 0.12, "sine", 0.04); }, 80); }
    else if (kind === "collect") { tone(880, 0.1, "sine", 0.05); setTimeout(function () { tone(1174, 0.14, "sine", 0.04); }, 70); }
    else if (kind === "door") { tone(240, 0.16, "triangle", 0.05); setTimeout(function () { tone(360, 0.12, "sine", 0.04); }, 90); }
    else if (kind === "ride") tone(400, 0.3, "sine", 0.04);
    else if (kind === "badge") { tone(660, 0.1, "sine", 0.05); setTimeout(function () { tone(990, 0.16, "sine", 0.04); }, 90); }
    else if (kind === "unlock") { tone(523, 0.12, "sine", 0.05); setTimeout(function () { tone(659, 0.12, "sine", 0.05); }, 100); setTimeout(function () { tone(784, 0.18, "sine", 0.05); }, 200); }
    else if (kind === "music") { tone(523, 0.12, "triangle", 0.04); setTimeout(function () { tone(659, 0.12, "triangle", 0.04); }, 120); setTimeout(function () { tone(784, 0.16, "triangle", 0.04); }, 240); }
  }

  function toast(msg) {
    var el = document.getElementById("toast");
    el.textContent = msg;
    el.classList.add("show");
    toastT = 2.2;
  }

  function resize() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = Math.max(1, Math.floor(W * dpr));
    cv.height = Math.max(1, Math.floor(H * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function worlds() {
    return {
      sky: makeSky(),
      land: makeLand(),
      ocean: makeOcean()
    };
  }

  function choreReady(id) {
    var t = save.chores[id];
    if (!t) return true;
    return Date.now() - t >= RESPAWN_MS;
  }
  function finishChore(id, badge) {
    if (!choreReady(id)) return;
    save.chores[id] = Date.now();
    save.points += 1;
    persist();
    sfx("chore");
    burst(player.x, player.y - 20, "#ffe27a");
    toast("+1 star!  ⭐ " + save.points);
    grantBadge("chore");
    if (badge) grantBadge(badge);
    updateHud();
  }

  function makeSky() {
    return {
      id: "sky", w: 2400, h: 1800, spawn: { x: 520, y: 980 },
      houses: [
        { i: 0, x: 620, y: 860, theme: "sky" },
        { i: 1, x: 1680, y: 620, theme: "sky" },
        { i: 2, x: 1980, y: 1280, theme: "sky" }
      ],
      chores: [
        { id: "sky-cloud1", x: 900, y: 700, kind: "cloud", label: "Tidy cloud", badge: "cloud" },
        { id: "sky-cloud2", x: 1400, y: 980, kind: "cloud", label: "Tidy cloud", badge: "cloud" },
        { id: "sky-dust1", x: 780, y: 1180, kind: "dust", label: "Sweep stardust" },
        { id: "sky-dust2", x: 1860, y: 900, kind: "dust", label: "Sweep stardust" },
        { id: "sky-moon", x: 1100, y: 1400, kind: "moon", label: "Water moonbloom" },
        { id: "sky-feather", x: 1540, y: 420, kind: "feather", label: "Gather feathers" }
      ],
      finds: [
        { id: "sky-f1", x: 480, y: 640 }, { id: "sky-f2", x: 2100, y: 500 },
        { id: "sky-f3", x: 980, y: 1560 }, { id: "sky-f4", x: 1760, y: 1500 },
        { id: "sky-f5", x: 1280, y: 760 }
      ],
      rides: [
        { id: "sky-slide", x: 1500, y: 380, kind: "slide", path: [{ x: 1500, y: 380 }, { x: 1620, y: 520 }, { x: 1480, y: 700 }, { x: 1320, y: 820 }] },
        { id: "sky-drift", x: 700, y: 500, kind: "cloudride", path: [{ x: 700, y: 500 }, { x: 980, y: 460 }, { x: 1240, y: 540 }, { x: 1460, y: 500 }] }
      ],
      fun: [
        { id: "sky-chime", x: 560, y: 760, kind: "chime" },
        { id: "sky-scope", x: 1880, y: 540, kind: "scope" },
        { id: "sky-bounce", x: 1040, y: 900, kind: "bounce" }
      ],
      npc: [
        { name: "Nimbus", x: 840, y: 1040, c: "#fff", kind: "puff" },
        { name: "Lumen", x: 1600, y: 1100, c: "#ffe27a", kind: "star" },
        { name: "Pip", x: 1200, y: 600, c: "#ffb0d8", kind: "bird" }
      ]
    };
  }
  function makeLand() {
    return {
      id: "land", w: 2400, h: 1800, spawn: { x: 480, y: 1100 },
      houses: [
        { i: 0, x: 560, y: 980, theme: "land" },
        { i: 1, x: 1500, y: 720, theme: "land" },
        { i: 2, x: 1960, y: 1200, theme: "land" }
      ],
      chores: [
        { id: "land-mow1", x: 700, y: 1120, kind: "mow", label: "Mow lawn", badge: "lawn" },
        { id: "land-mow2", x: 860, y: 1200, kind: "mow", label: "Mow lawn", badge: "lawn" },
        { id: "land-poop1", x: 640, y: 1240, kind: "poop", label: "Clean up", badge: "puppy" },
        { id: "land-poop2", x: 980, y: 1080, kind: "poop", label: "Clean up", badge: "puppy" },
        { id: "land-water", x: 1200, y: 980, kind: "water", label: "Water flowers" },
        { id: "land-leaf", x: 1320, y: 1280, kind: "leaf", label: "Rake leaves" },
        { id: "land-apple", x: 1740, y: 980, kind: "apple", label: "Pick apples" }
      ],
      finds: [
        { id: "land-f1", x: 420, y: 860 }, { id: "land-f2", x: 2100, y: 640 },
        { id: "land-f3", x: 1100, y: 1500 }, { id: "land-f4", x: 1880, y: 1500 },
        { id: "land-f5", x: 900, y: 700 }
      ],
      rides: [
        { id: "land-slide", x: 1280, y: 520, kind: "slide", path: [{ x: 1280, y: 520 }, { x: 1400, y: 640 }, { x: 1260, y: 780 }, { x: 1120, y: 900 }] },
        { id: "land-swing", x: 980, y: 860, kind: "swing", path: [{ x: 980, y: 860 }, { x: 1040, y: 820 }, { x: 980, y: 860 }, { x: 920, y: 820 }, { x: 980, y: 860 }] }
      ],
      fun: [
        { id: "land-well", x: 1080, y: 1180, kind: "well" },
        { id: "land-hive", x: 1600, y: 1100, kind: "hive" },
        { id: "land-picnic", x: 800, y: 900, kind: "picnic" }
      ],
      npc: [
        { name: "Biscuit", x: 700, y: 1180, c: "#e8b06a", kind: "pup" },
        { name: "Marnie", x: 1400, y: 1000, c: "#ffd0e6", kind: "bunny" },
        { name: "Sunny", x: 1700, y: 860, c: "#ffe27a", kind: "bird" }
      ]
    };
  }
  function makeOcean() {
    return {
      id: "ocean", w: 2400, h: 1800, spawn: { x: 500, y: 1000 },
      houses: [
        { i: 0, x: 640, y: 900, theme: "ocean" },
        { i: 1, x: 1540, y: 680, theme: "ocean" },
        { i: 2, x: 1980, y: 1240, theme: "ocean" }
      ],
      chores: [
        { id: "oc-weed1", x: 860, y: 1100, kind: "weed", label: "Clear seaweed", badge: "reef" },
        { id: "oc-weed2", x: 1400, y: 1200, kind: "weed", label: "Clear seaweed", badge: "reef" },
        { id: "oc-shell", x: 720, y: 1240, kind: "shell", label: "Tidy shells" },
        { id: "oc-coral", x: 1680, y: 980, kind: "coral", label: "Polish coral" },
        { id: "oc-feed", x: 1100, y: 860, kind: "feed", label: "Feed fish" },
        { id: "oc-sand", x: 980, y: 1400, kind: "sand", label: "Sweep sand" }
      ],
      finds: [
        { id: "oc-f1", x: 460, y: 780 }, { id: "oc-f2", x: 2140, y: 560 },
        { id: "oc-f3", x: 1200, y: 1540 }, { id: "oc-f4", x: 1860, y: 1480 },
        { id: "oc-f5", x: 1320, y: 740 }
      ],
      rides: [
        { id: "oc-current", x: 900, y: 700, kind: "current", path: [{ x: 900, y: 700 }, { x: 1120, y: 760 }, { x: 1360, y: 700 }, { x: 1580, y: 780 }] },
        { id: "oc-bubble", x: 1760, y: 1100, kind: "bubble", path: [{ x: 1760, y: 1100 }, { x: 1760, y: 900 }, { x: 1760, y: 700 }, { x: 1840, y: 620 }] }
      ],
      fun: [
        { id: "oc-pool", x: 800, y: 980, kind: "pool" },
        { id: "oc-chest", x: 1500, y: 1320, kind: "chest" },
        { id: "oc-wand", x: 1180, y: 1080, kind: "wand" }
      ],
      npc: [
        { name: "Shelly", x: 900, y: 1160, c: "#7ad0c8", kind: "turtle" },
        { name: "Coral", x: 1600, y: 1040, c: "#ff8a6a", kind: "fish" },
        { name: "Bub", x: 1240, y: 900, c: "#c9a0ff", kind: "jelly" }
      ]
    };
  }

  var WORLDS = worlds();

  function houseKey(wi) { return worldId + "-" + wi; }
  function furnList(wi) {
    var k = houseKey(wi);
    if (!save.furniture[k]) save.furniture[k] = [];
    return save.furniture[k];
  }

  function interiorLayout(nRooms) {
    if (nRooms === 2) {
      return {
        w: 900, h: 640,
        rooms: [
          { name: "Living room", x: 40, y: 40, w: 400, h: 520, wall: "#ffe4f0", floor: "#f0c9a0" },
          { name: "Bedroom", x: 460, y: 40, w: 400, h: 520, wall: "#e4f0ff", floor: "#e8c8a8" }
        ],
        door: { x: 200, y: 560 }
      };
    }
    if (nRooms === 4) {
      return {
        w: 1100, h: 860,
        rooms: [
          { name: "Kitchen", x: 40, y: 40, w: 500, h: 370, wall: "#fff3c8", floor: "#e8c090" },
          { name: "Living room", x: 560, y: 40, w: 500, h: 370, wall: "#ffe4f0", floor: "#f0c9a0" },
          { name: "Playroom", x: 40, y: 430, w: 500, h: 370, wall: "#e4ffe8", floor: "#d8c09a" },
          { name: "Bedroom", x: 560, y: 430, w: 500, h: 370, wall: "#e4f0ff", floor: "#e8c8a8" }
        ],
        door: { x: 780, y: 800 }
      };
    }
    return {
      w: 1400, h: 900,
      rooms: [
        { name: "Library", x: 30, y: 30, w: 430, h: 400, wall: "#efe4ff", floor: "#d8b890" },
        { name: "Living room", x: 480, y: 30, w: 440, h: 400, wall: "#ffe4f0", floor: "#f0c9a0" },
        { name: "Kitchen", x: 940, y: 30, w: 430, h: 400, wall: "#fff3c8", floor: "#e8c090" },
        { name: "Playroom", x: 30, y: 450, w: 430, h: 400, wall: "#e4ffe8", floor: "#d8c09a" },
        { name: "Bedroom", x: 480, y: 450, w: 440, h: 400, wall: "#e4f0ff", floor: "#e8c8a8" },
        { name: "Bath", x: 940, y: 450, w: 430, h: 400, wall: "#e4fbff", floor: "#cfe0ea" }
      ],
      door: { x: 700, y: 850 }
    };
  }

  /* ---------- drawing helpers ---------- */
  function rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }
  function fillRR(c, x, y, w, h, r, col) { rr(c, x, y, w, h, r); c.fillStyle = col; c.fill(); }
  function ell(c, x, y, rx, ry, col) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); c.fillStyle = col; c.fill(); }
  function shadow(c, x, y, rx, ry) { ell(c, x, y, rx, ry, "rgba(40,20,50,.16)"); }

  function drawAvatar(c, x, y, av, face, walk, scale, extras) {
    scale = scale || 1;
    extras = extras || save.shop;
    c.save();
    c.translate(x, y);
    c.scale(scale * face, scale);
    var bob = Math.sin(walk) * 2.2;
    var step = Math.sin(walk) * 3;
    shadow(c, 0, 30, 18, 6);
    var skin = SKINS[av.skin] || SKINS[0];
    var hair = HAIR_COLS[av.hairColor] || HAIR_COLS[0];
    var hairDark = hair;
    var outfit = OUTFITS[av.outfit] || OUTFITS[0];
    var shoe = SHOES[av.shoes] || SHOES[0];
    if (extras.indexOf("wings") >= 0) {
      ell(c, -22, -4 + bob, 14, 10, "rgba(255,255,255,.9)");
      ell(c, 22, -4 + bob, 14, 10, "rgba(255,255,255,.9)");
      ell(c, -22, -4 + bob, 8, 6, "rgba(255,210,230,.7)");
      ell(c, 22, -4 + bob, 8, 6, "rgba(255,210,230,.7)");
    }
    fillRR(c, -11, 8 + bob + step * 0.2, 9, 18, 4, skin);
    fillRR(c, 2, 8 + bob - step * 0.2, 9, 18, 4, skin);
    fillRR(c, -13, 22 + bob + step * 0.2, 12, 8, 4, shoe.c);
    fillRR(c, 1, 22 + bob - step * 0.2, 12, 8, 4, shoe.c);
    ell(c, -7, 28 + bob, 3, 2, "rgba(255,255,255,.45)");
    ell(c, 7, 28 + bob, 3, 2, "rgba(255,255,255,.45)");
    if (outfit.id === "dress" || outfit.id === "garden") {
      c.beginPath();
      c.moveTo(-12, -6 + bob); c.lineTo(12, -6 + bob);
      c.quadraticCurveTo(22, 8 + bob, 20, 18 + bob);
      c.lineTo(-20, 18 + bob);
      c.quadraticCurveTo(-22, 8 + bob, -12, -6 + bob);
      c.fillStyle = outfit.a; c.fill();
      ell(c, 0, -2 + bob, 7, 5, outfit.b);
      c.strokeStyle = "rgba(255,255,255,.35)"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(-8, 8 + bob); c.quadraticCurveTo(0, 12 + bob, 8, 8 + bob); c.stroke();
    } else if (outfit.id === "overalls") {
      fillRR(c, -13, -6 + bob, 26, 22, 7, outfit.b);
      fillRR(c, -13, 4 + bob, 26, 16, 6, outfit.a);
      fillRR(c, -8, -8 + bob, 5, 14, 2, outfit.a);
      fillRR(c, 3, -8 + bob, 5, 14, 2, outfit.a);
    } else if (outfit.id === "sailor") {
      fillRR(c, -13, -6 + bob, 26, 24, 8, outfit.a);
      c.beginPath(); c.moveTo(-10, -4 + bob); c.lineTo(0, 8 + bob); c.lineTo(10, -4 + bob); c.fillStyle = "#fff"; c.fill();
      fillRR(c, -4, 6 + bob, 8, 8, 2, "#ff6aa2");
    } else {
      fillRR(c, -14, -6 + bob, 28, 24, 9, outfit.a);
      fillRR(c, -8, 2 + bob, 16, 10, 5, outfit.b);
    }
    if (extras.indexOf("scarf") >= 0) {
      fillRR(c, -11, -10 + bob, 22, 7, 3, "#ffe27a");
      fillRR(c, 6, -6 + bob, 6, 14, 3, "#ffd24a");
    }
    fillRR(c, -22, -4 + bob, 9, 18, 4, skin);
    fillRR(c, 13, -4 + bob, 9, 18, 4, skin);
    ell(c, -18, 14 + bob, 4, 4, skin);
    ell(c, 18, 14 + bob, 4, 4, skin);
    if (av.hairStyle === 2) {
      ell(c, 0, -8 + bob, 20, 24, hair);
      ell(c, -14, 4 + bob, 8, 16, hair);
      ell(c, 14, 4 + bob, 8, 16, hair);
    }
    ell(c, 0, -22 + bob, 17, 17, skin);
    ell(c, 0, -30 + bob, 18, 12, hair);
    if (av.hairStyle === 0) { ell(c, -15, -20 + bob, 8, 12, hair); ell(c, 15, -20 + bob, 8, 12, hair); }
    if (av.hairStyle === 1) {
      ell(c, -18, -16 + bob, 8, 14, hair); ell(c, 18, -16 + bob, 8, 14, hair);
      ell(c, -18, -4 + bob, 6, 8, hair); ell(c, 18, -4 + bob, 6, 8, hair);
      ell(c, -18, -22 + bob, 4, 4, "#ff6aa2"); ell(c, 18, -22 + bob, 4, 4, "#ff6aa2");
    }
    if (av.hairStyle === 3) {
      ell(c, -14, -20 + bob, 11, 11, hair); ell(c, 14, -20 + bob, 11, 11, hair);
      ell(c, 0, -32 + bob, 16, 12, hair); ell(c, -8, -28 + bob, 8, 8, hairDark);
    }
    if (av.hairStyle === 4) { ell(c, 0, -40 + bob, 9, 9, hair); ell(c, 0, -34 + bob, 6, 4, hair); }
    if (av.hairStyle === 5) ell(c, 0, -32 + bob, 16, 9, hair);
    ell(c, -12, -16 + bob, 3.4, 2.2, "rgba(255,120,140,.5)");
    ell(c, 12, -16 + bob, 3.4, 2.2, "rgba(255,120,140,.5)");
    var faceId = FACES[av.face] || "smile";
    c.fillStyle = "#fff";
    ell(c, -6, -22 + bob, 3.4, 3.8, "#fff");
    if (faceId !== "wink") ell(c, 6, -22 + bob, 3.4, 3.8, "#fff");
    ell(c, -5.4, -21.6 + bob, 2, 2.4, "#3a2a4a");
    if (faceId === "wink") { c.strokeStyle = "#3a2a4a"; c.lineWidth = 2; c.beginPath(); c.moveTo(3, -22 + bob); c.lineTo(10, -22 + bob); c.stroke(); }
    else ell(c, 6.6, -21.6 + bob, 2, 2.4, "#3a2a4a");
    ell(c, -4.6, -22.6 + bob, 0.8, 0.8, "#fff");
    c.strokeStyle = "#c45a6a"; c.lineWidth = 1.7; c.beginPath();
    if (faceId === "grin") c.arc(0, -14 + bob, 5.2, 0.15, Math.PI - 0.15);
    else if (faceId === "calm") { c.moveTo(-4, -13 + bob); c.lineTo(4, -13 + bob); }
    else c.arc(0, -15 + bob, 4.6, 0.2, Math.PI - 0.2);
    c.stroke();
    if (av.acc === 1) { ell(c, 11, -34 + bob, 7, 4.5, "#ff6aa2"); ell(c, 18, -34 + bob, 7, 4.5, "#ff6aa2"); ell(c, 14.5, -34 + bob, 2.4, 2.4, "#ffe27a"); }
    if (av.acc === 2) { c.strokeStyle = "#5a3a6a"; c.lineWidth = 1.6; c.beginPath(); c.arc(-6, -22 + bob, 5.4, 0, Math.PI * 2); c.arc(6, -22 + bob, 5.4, 0, Math.PI * 2); c.moveTo(-0.6, -22 + bob); c.lineTo(0.6, -22 + bob); c.stroke(); }
    if (av.acc === 3) { ell(c, 10, -36 + bob, 6, 6, "#ff7eb3"); ell(c, 10, -36 + bob, 2.2, 2.2, "#ffe27a"); }
    if (av.acc === 4 || extras.indexOf("pearl") >= 0) { ell(c, 0, -38 + bob, 3.4, 3.4, "#fff6c8"); ell(c, 0, -38 + bob, 1.4, 1.4, "#fff"); }
    if (extras.indexOf("sunhat") >= 0) { ell(c, 0, -34 + bob, 22, 7, "#f0c36a"); ell(c, 0, -38 + bob, 13, 9, "#ffe08a"); fillRR(c, -13, -38 + bob, 26, 4, 2, "#ff7eb3"); }
    c.restore();
  }

  function drawHouseExterior(c, h, unlocked, open) {
    var x = h.x, y = h.y;
    var scale = h.i === 0 ? 1.05 : h.i === 1 ? 1.28 : 1.52;
    c.save();
    c.translate(x, y);
    c.scale(scale, scale);
    shadow(c, 0, 62, 78, 16);
    var wall = h.theme === "sky" ? "#fff6fc" : h.theme === "ocean" ? "#fff4ea" : "#fff8e4";
    var roof = h.theme === "sky" ? "#8eb6ff" : h.theme === "ocean" ? "#ff7a5a" : "#e85a4a";
    var roofDark = h.theme === "sky" ? "#6a96e0" : h.theme === "ocean" ? "#e05a3a" : "#c44438";
    var trim = h.theme === "sky" ? "#c9a0ff" : h.theme === "ocean" ? "#7a4cff" : "#6fbf4a";
    if (!unlocked) {
      fillRR(c, -70, -10, 140, 76, 10, "#f4eef8");
      c.beginPath(); c.moveTo(-86, -8); c.lineTo(0, -70); c.lineTo(86, -8); c.closePath();
      c.fillStyle = "#d7c6e8"; c.fill();
      fillRR(c, -20, 16, 40, 48, 5, "#c9b6dc");
      ell(c, 0, 8, 16, 16, "#ffe27a");
      c.fillStyle = "#6a4cff"; c.font = "bold 14px Trebuchet MS"; c.textAlign = "center";
      c.fillText("★", 0, 13);
      c.fillStyle = "#6a3d8a"; c.font = "bold 13px Trebuchet MS";
      c.fillText("Need stars", 0, 78);
      c.restore();
      return;
    }
    fillRR(c, -18, -78, 16, 28, 3, "#d8c0b0");
    fillRR(c, -20, -82, 20, 8, 2, "#c4a090");
    fillRR(c, -70, -10, 140, 76, 10, wall);
    c.fillStyle = "rgba(180,140,110,.12)";
    c.fillRect(-70, 50, 140, 16);
    c.beginPath(); c.moveTo(-86, -8); c.lineTo(0, -70); c.lineTo(86, -8); c.closePath();
    c.fillStyle = roof; c.fill();
    c.beginPath(); c.moveTo(-70, -8); c.lineTo(0, -58); c.lineTo(70, -8); c.closePath();
    c.fillStyle = roofDark; c.globalAlpha = 0.25; c.fill(); c.globalAlpha = 1;
    fillRR(c, -28, 58, 56, 10, 3, "#e8d2b0");
    fillRR(c, -20, 16, 40, 48, 5, open ? "#5a3424" : trim);
    if (open) {
      fillRR(c, -18, 16, 36, 48, 4, "#ffe7b0");
      fillRR(c, -13, 22, 26, 40, 3, "#4a2c1c");
      c.save();
      c.translate(-18, 18);
      c.rotate(-0.85);
      fillRR(c, -42, 0, 42, 48, 5, trim);
      c.strokeStyle = "#fff"; c.lineWidth = 2;
      rr(c, -42, 0, 42, 48, 5); c.stroke();
      ell(c, -10, 26, 3.2, 3.2, "#ffe27a");
      c.restore();
      c.fillStyle = "#6a3d8a"; c.font = "bold 12px Trebuchet MS"; c.textAlign = "center";
      c.fillText("Come in", 0, 80);
    } else {
      ell(c, 12, 40, 3.2, 3.2, "#ffe27a");
      fillRR(c, -16, 20, 32, 8, 2, "rgba(255,255,255,.25)");
    }
    function win(wx, wy) {
      fillRR(c, wx, wy, 24, 22, 3, "#9fd8f4");
      fillRR(c, wx + 2, wy + 2, 20, 8, 2, "rgba(255,255,255,.45)");
      c.strokeStyle = "#fff"; c.lineWidth = 2; c.strokeRect(wx, wy, 24, 22);
      c.beginPath(); c.moveTo(wx + 12, wy); c.lineTo(wx + 12, wy + 22); c.moveTo(wx, wy + 11); c.lineTo(wx + 24, wy + 11); c.stroke();
    }
    win(-54, 6); win(30, 6);
    if (h.i >= 1) { win(-54, 36); win(30, 36); fillRR(c, -78, 20, 12, 28, 3, trim); fillRR(c, 66, 20, 12, 28, 3, trim); }
    if (h.i >= 2) {
      fillRR(c, -10, -48, 20, 18, 3, "#ffe27a");
      win(-20, -36);
      ell(c, -60, 62, 10, 6, "#ff7eb3"); ell(c, 60, 62, 10, 6, "#ffd24a");
    }
    ell(c, -48, 64, 12, 7, "#6fbf4a"); ell(c, 48, 64, 12, 7, "#6fbf4a");
    c.restore();
  }

  function paintSky(c, wld) {
    var g = c.createLinearGradient(0, 0, 0, wld.h);
    g.addColorStop(0, "#ffc6e6"); g.addColorStop(0.38, "#b9ddff"); g.addColorStop(0.72, "#d7c8ff"); g.addColorStop(1, "#f3c4ea");
    c.fillStyle = g; c.fillRect(0, 0, wld.w, wld.h);
    ell(c, 2080, 170, 92, 92, "rgba(255,233,160,.35)");
    ell(c, 2080, 170, 70, 70, "#ffe9a0");
    ell(c, 2054, 148, 16, 16, "rgba(255,255,255,.5)");
    for (var s = 0; s < 70; s++) {
      var sx = (s * 173) % wld.w, sy = 30 + (s * 97) % 620;
      ell(c, sx, sy, s % 5 === 0 ? 3 : 1.6, s % 5 === 0 ? 3 : 1.6, "rgba(255,255,255,.75)");
    }
    function puff(x, y, rx, ry, col) {
      ell(c, x, y + 22, rx * 0.92, ry * 0.38, "rgba(120,90,160,.10)");
      ell(c, x, y, rx, ry, col || "#ffffff");
      ell(c, x - rx * 0.4, y + 8, rx * 0.5, ry * 0.7, "#f7f0ff");
      ell(c, x + rx * 0.36, y + 4, rx * 0.44, ry * 0.64, "#ffffff");
      ell(c, x - rx * 0.08, y - ry * 0.28, rx * 0.32, ry * 0.3, "rgba(255,255,255,.85)");
      ell(c, x, y + ry * 0.18, rx * 0.55, ry * 0.22, "#fff4fb");
    }
    var islands = [
      [520, 980, 300, 128], [900, 700, 230, 96], [1400, 980, 270, 108],
      [1680, 620, 250, 100], [1100, 1400, 310, 118], [1980, 1280, 270, 108],
      [700, 500, 210, 86], [1860, 900, 190, 76], [1280, 760, 170, 70],
      [400, 1400, 180, 70], [2200, 800, 160, 64], [980, 1180, 150, 60],
      [300, 620, 140, 54], [2140, 1480, 150, 58], [1560, 1500, 170, 64]
    ];
    islands.forEach(function (is, i) { puff(is[0], is[1], is[2], is[3], i % 2 ? "#ffffff" : "#fff7fc"); });
    function tuft(x, y) {
      ell(c, x, y, 18, 8, "#f7d0ea");
      ell(c, x - 8, y - 4, 8, 6, "#ffe7f4");
      ell(c, x + 7, y - 3, 7, 5, "#fff");
    }
    tuft(560, 940); tuft(940, 670); tuft(1440, 950); tuft(1720, 590); tuft(1140, 1360); tuft(2020, 1240);
    c.strokeStyle = "rgba(255,255,255,.62)"; c.lineWidth = 20; c.lineCap = "round";
    c.beginPath(); c.moveTo(700, 540); c.quadraticCurveTo(980, 500, 1280, 760); c.stroke();
    c.beginPath(); c.moveTo(900, 740); c.quadraticCurveTo(1100, 860, 1400, 980); c.stroke();
    c.lineWidth = 11;
    ["#ff7a9a", "#ffd24a", "#7ad07a", "#7eb6ff", "#c9a0ff"].forEach(function (col, i) {
      c.strokeStyle = col; c.beginPath(); c.arc(1500, 520, 128 - i * 12, Math.PI * 1.02, Math.PI * 1.78); c.stroke();
    });
    function lantern(x, y) {
      c.strokeStyle = "#c9a0ff"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y - 36); c.lineTo(x, y - 10); c.stroke();
      ell(c, x, y, 9, 12, "#ffe27a"); ell(c, x, y - 1, 4, 6, "#fff6c8");
      ell(c, x, y + 10, 3, 3, "#ffb0d8");
    }
    lantern(560, 900); lantern(1720, 560); lantern(1120, 1320); lantern(1960, 1200); lantern(780, 640); lantern(1480, 860);
    function moonbloom(x, y) {
      c.strokeStyle = "#d8c8ff"; c.lineWidth = 2; c.beginPath(); c.moveTo(x, y + 14); c.lineTo(x, y); c.stroke();
      ell(c, x, y, 9, 9, "#f4e8ff"); ell(c, x + 3, y - 2, 6, 6, "#c9e7ff");
      ell(c, x, y, 2.4, 2.4, "#ffe27a");
    }
    moonbloom(1040, 1360); moonbloom(1160, 1388); moonbloom(980, 1390); moonbloom(1240, 1360);
    moonbloom(860, 680); moonbloom(1760, 640); moonbloom(1900, 1260);
    function bird(x, y) {
      c.strokeStyle = "#ff8ab8"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 8, y); c.quadraticCurveTo(x - 3, y - 6, x, y); c.quadraticCurveTo(x + 3, y - 6, x + 8, y); c.stroke();
    }
    bird(640, 420); bird(1180, 360); bird(1760, 300); bird(420, 1180);
  }
  function paintLand(c, wld) {
    var g = c.createLinearGradient(0, 0, 0, wld.h);
    g.addColorStop(0, "#ffe7a0"); g.addColorStop(0.22, "#d7ef96"); g.addColorStop(0.55, "#a6dc72"); g.addColorStop(1, "#74c056");
    c.fillStyle = g; c.fillRect(0, 0, wld.w, wld.h);
    ell(c, 280, 150, 100, 100, "rgba(255,226,122,.35)");
    ell(c, 280, 150, 72, 72, "#ffe27a");
    ell(c, 252, 128, 18, 14, "rgba(255,255,255,.45)");
    function cloud(x, y, s) {
      ell(c, x, y, 46 * s, 18 * s, "rgba(255,255,255,.82)");
      ell(c, x - 24 * s, y + 4 * s, 22 * s, 14 * s, "rgba(255,255,255,.78)");
      ell(c, x + 26 * s, y + 2 * s, 24 * s, 15 * s, "rgba(255,255,255,.8)");
    }
    cloud(620, 120, 1.1); cloud(1180, 90, 0.9); cloud(1760, 140, 1.2); cloud(2140, 80, 0.8);
    ell(c, 400, 1500, 560, 200, "#8fd46a");
    ell(c, 1400, 1580, 680, 220, "#79c85a");
    ell(c, 2100, 1480, 440, 180, "#95d872");
    ell(c, 1800, 420, 280, 100, "#b7e37a");
    ell(c, 900, 620, 240, 80, "#c4ea88");
    for (var gx = 40; gx < wld.w; gx += 46) {
      for (var gy = 280; gy < wld.h; gy += 38) {
        if (((gx * 13 + gy * 7) % 5) === 0) {
          c.strokeStyle = "rgba(70,140,40,.28)"; c.lineWidth = 2;
          c.beginPath(); c.moveTo(gx, gy + 8); c.quadraticCurveTo(gx + 3, gy, gx + 1, gy - 6); c.stroke();
        }
      }
    }
    c.strokeStyle = "#f0d2a0"; c.lineWidth = 54; c.lineCap = "round";
    c.beginPath(); c.moveTo(480, 1100); c.quadraticCurveTo(900, 980, 1500, 760); c.quadraticCurveTo(1800, 900, 1960, 1200); c.stroke();
    c.strokeStyle = "#e4bc7e"; c.lineWidth = 10;
    c.beginPath(); c.moveTo(480, 1100); c.quadraticCurveTo(900, 980, 1500, 760); c.quadraticCurveTo(1800, 900, 1960, 1200); c.stroke();
    c.strokeStyle = "#f7e2b8"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(500, 1092); c.quadraticCurveTo(910, 972, 1490, 752); c.stroke();
    ell(c, 1180, 1328, 168, 84, "#4aa8d0");
    ell(c, 1180, 1314, 146, 70, "#6ec4e4");
    ell(c, 1180, 1306, 118, 52, "#8fd8f4");
    ell(c, 1136, 1292, 30, 10, "rgba(255,255,255,.5)");
    ell(c, 1224, 1324, 16, 7, "rgba(255,255,255,.28)");
    function lily(x, y) { ell(c, x, y, 12, 7, "#5aaa48"); ell(c, x + 2, y - 1, 4, 3, "#ffd0e6"); }
    lily(1140, 1310); lily(1210, 1330); lily(1170, 1340);
    function bed(x, y, cols) {
      ell(c, x, y + 8, 86, 34, "#4e8a30");
      ell(c, x, y, 80, 30, "#67a83c");
      ell(c, x, y - 4, 70, 18, "#78b84a");
      for (var i = 0; i < 11; i++) {
        var fx = x - 62 + i * 12, fy = y - 10 + (i % 2) * 10;
        c.strokeStyle = "#3d8a28"; c.lineWidth = 2; c.beginPath(); c.moveTo(fx, fy + 12); c.lineTo(fx, fy); c.stroke();
        ell(c, fx, fy, 7, 7, cols[i % cols.length]);
        ell(c, fx - 3, fy, 4, 4, cols[(i + 1) % cols.length]);
        ell(c, fx + 3, fy + 1, 3.5, 3.5, cols[(i + 2) % cols.length]);
        ell(c, fx, fy, 2.2, 2.2, "#ffe27a");
      }
    }
    bed(980, 1040, ["#ff7eb3", "#ffd24a", "#ff8a4a"]);
    bed(1600, 900, ["#ff8a4a", "#fff", "#ff7eb3"]);
    bed(700, 860, ["#ffd24a", "#ff7eb3", "#fff"]);
    bed(1880, 1080, ["#ff7eb3", "#c9a0ff", "#ffd24a"]);
    bed(480, 1280, ["#ff8a4a", "#ff7eb3", "#fff"]);
    bed(1320, 1480, ["#ffd24a", "#c9a0ff", "#ff7eb3"]);
    bed(2100, 900, ["#fff", "#ff8a4a", "#ffd24a"]);
    bed(860, 1480, ["#ff7eb3", "#fff", "#ffd24a"]);
    bed(1460, 1120, ["#ffd24a", "#ff8a4a", "#ff7eb3"]);
    bed(300, 980, ["#fff", "#ff7eb3", "#c9a0ff"]);
    function tree(x, y, fruit) {
      shadow(c, x, y + 56, 28, 8);
      fillRR(c, x - 10, y, 20, 56, 6, "#8a5a32");
      fillRR(c, x - 4, y + 8, 7, 42, 2, "#a06a3a");
      ell(c, x, y - 16, 44, 34, "#4eae3e");
      ell(c, x - 20, y - 2, 26, 22, "#6fbf4a");
      ell(c, x + 20, y - 2, 26, 22, "#3d9a38");
      ell(c, x - 6, y - 26, 16, 12, "#8ed46a");
      ell(c, x + 10, y - 18, 10, 8, "#9adf78");
      if (fruit) {
        ell(c, x - 12, y - 8, 5, 5, "#e84545");
        ell(c, x + 14, y - 4, 5, 5, "#e84545");
        ell(c, x + 2, y - 18, 5, 5, "#f06050");
      }
    }
    tree(420, 820); tree(980, 780); tree(1740, 900, true); tree(2100, 1100); tree(1300, 1180);
    tree(300, 1400); tree(1560, 1400); tree(2000, 700, true); tree(640, 1500); tree(1120, 560); tree(1860, 1480);
    function bush(x, y) {
      ell(c, x, y, 22, 14, "#4eae3e");
      ell(c, x - 12, y + 2, 12, 10, "#6fbf4a");
      ell(c, x + 12, y + 2, 12, 10, "#3d9a38");
      ell(c, x - 4, y - 4, 4, 4, "#ff7eb3");
    }
    bush(760, 980); bush(1420, 820); bush(1680, 1240); bush(540, 1360); bush(2040, 980);
    function fence(x, y, n) {
      for (var i = 0; i < n; i++) {
        fillRR(c, x + i * 18, y, 7, 30, 2, "#f0e0c4");
        fillRR(c, x + i * 18 + 1, y, 3, 30, 1, "#fff6e4");
      }
      fillRR(c, x, y + 8, n * 18, 5, 2, "#e8d2b0");
      fillRR(c, x, y + 18, n * 18, 5, 2, "#e8d2b0");
    }
    fence(500, 1040, 8); fence(500, 1180, 8);
    ell(c, 560, 1048, 96, 38, "#9ad46a");
    function stone(x, y) { ell(c, x, y, 10, 6, "#d8c8b0"); ell(c, x - 2, y - 1, 4, 2, "#efe4d4"); }
    stone(620, 1088); stone(700, 1060); stone(790, 1036); stone(880, 1010);
  }
  function paintOcean(c, wld) {
    var g = c.createLinearGradient(0, 0, 0, wld.h);
    g.addColorStop(0, "#9ae4f6"); g.addColorStop(0.28, "#4aade0"); g.addColorStop(0.62, "#2178b8"); g.addColorStop(1, "#124e7c");
    c.fillStyle = g; c.fillRect(0, 0, wld.w, wld.h);
    for (var ray = 0; ray < 8; ray++) {
      c.fillStyle = "rgba(255,255,255,.06)";
      c.beginPath();
      c.moveTo(180 + ray * 280, 0);
      c.lineTo(260 + ray * 280, 0);
      c.lineTo(420 + ray * 280, wld.h);
      c.lineTo(220 + ray * 280, wld.h);
      c.fill();
    }
    for (var w = 0; w < 22; w++) {
      c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 3;
      c.beginPath(); c.arc(120 + w * 110, 180 + (w % 4) * 70, 36, 0.2, 2.4); c.stroke();
    }
    function sand(x, y, rx, ry) {
      ell(c, x, y + 14, rx, ry * 0.72, "#d4b07a");
      ell(c, x, y, rx, ry, "#f3ddb0");
      ell(c, x - rx * 0.18, y - ry * 0.18, rx * 0.42, ry * 0.26, "#fff1d0");
      for (var i = 0; i < 8; i++) ell(c, x - rx * 0.5 + i * rx * 0.14, y + ry * 0.2, 3, 2, "rgba(210,170,110,.45)");
    }
    sand(640, 980, 340, 152);
    sand(1540, 760, 300, 132);
    sand(1980, 1280, 320, 142);
    sand(1100, 1200, 280, 122);
    sand(420, 1480, 180, 70);
    sand(1760, 1500, 200, 76);
    ell(c, 900, 700, 200, 78, "rgba(180,230,255,.4)");
    ell(c, 900, 692, 120, 28, "rgba(255,255,255,.18)");
    function coral(x, y, col, h) {
      c.strokeStyle = col; c.lineWidth = 10; c.lineCap = "round";
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x - 12, y - h * 0.5, x - 4, y - h); c.stroke();
      c.beginPath(); c.moveTo(x, y - h * 0.4); c.quadraticCurveTo(x + 18, y - h * 0.6, x + 12, y - h * 0.9); c.stroke();
      c.beginPath(); c.moveTo(x, y - h * 0.2); c.quadraticCurveTo(x - 16, y - h * 0.35, x - 18, y - h * 0.55); c.stroke();
      ell(c, x - 4, y - h, 10, 10, col);
      ell(c, x + 12, y - h * 0.9, 8, 8, col);
      ell(c, x - 4, y - h, 4, 4, "rgba(255,255,255,.35)");
    }
    [[760, 1080, "#ff6b4a"], [820, 1120, "#c45cff"], [1500, 900, "#ff9a3d"], [1680, 1020, "#ff6b4a"],
     [1900, 1180, "#c45cff"], [1040, 1280, "#ff9a3d"], [560, 860, "#ff6b4a"], [1760, 700, "#c45cff"],
     [2100, 1100, "#ff9a3d"], [1280, 1460, "#ff6b4a"], [900, 1500, "#c45cff"], [480, 1200, "#ff9a3d"],
     [2200, 860, "#ff6b4a"], [1360, 980, "#c45cff"], [700, 1560, "#ff6b4a"]].forEach(function (p) {
      coral(p[0], p[1], p[2], 54);
    });
    function anemone(x, y, col) {
      for (var i = 0; i < 8; i++) {
        c.strokeStyle = col; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x, y); c.lineTo(x - 14 + i * 4, y - 18 - (i % 2) * 5); c.stroke();
      }
      ell(c, x, y, 9, 6, "#ffd0c0");
    }
    anemone(700, 1040, "#ff8ab0"); anemone(1600, 820, "#c9a0ff"); anemone(1880, 1340, "#ff9a6a");
    anemone(980, 1120, "#ffb0d0"); anemone(1460, 1280, "#c9a0ff");
    function kelp(x, y) {
      c.strokeStyle = "#2f8a58"; c.lineWidth = 5; c.lineCap = "round";
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + 16, y - 30, x - 4, y - 64); c.stroke();
      c.beginPath(); c.moveTo(x + 10, y); c.quadraticCurveTo(x - 8, y - 24, x + 12, y - 52); c.stroke();
    }
    kelp(500, 1100); kelp(1240, 1380); kelp(1820, 900); kelp(2080, 1420); kelp(860, 1460);
    function star(x, y, col) {
      c.fillStyle = col; c.beginPath();
      for (var i = 0; i < 5; i++) {
        var a = -Math.PI / 2 + i * Math.PI * 2 / 5;
        var b = a + Math.PI / 5;
        c.lineTo(x + Math.cos(a) * 10, y + Math.sin(a) * 10);
        c.lineTo(x + Math.cos(b) * 4, y + Math.sin(b) * 4);
      }
      c.closePath(); c.fill();
    }
    star(600, 1000, "#ff8a6a"); star(1580, 780, "#ffd24a"); star(1920, 1300, "#ff7eb3");
    for (var i = 0; i < 40; i++) {
      ell(c, 120 + (i * 127) % 2160, 140 + (i * 89) % 1500, 4 + (i % 4), 4 + (i % 4), "rgba(255,255,255,.32)");
    }
    ell(c, 640, 1040, 18, 8, "#ffe0c8"); ell(c, 1560, 800, 14, 7, "#ffd0e0");
  }

  function cacheWorld(id) {
    if (bgCache[id]) return bgCache[id];
    var wld = WORLDS[id];
    var off = document.createElement("canvas");
    off.width = wld.w; off.height = wld.h;
    var c = off.getContext("2d");
    if (id === "sky") paintSky(c, wld);
    else if (id === "land") paintLand(c, wld);
    else paintOcean(c, wld);
    bgCache[id] = off;
    return off;
  }

  function drawChore(c, ch) {
    if (!choreReady(ch.id)) return;
    var x = ch.x, y = ch.y;
    shadow(c, x, y + 16, 18, 6);
    if (ch.kind === "mow") {
      for (var i = 0; i < 6; i++) {
        c.strokeStyle = "#3d8a28"; c.lineWidth = 3;
        c.beginPath(); c.moveTo(x - 16 + i * 6, y + 12); c.lineTo(x - 18 + i * 6, y - 10 - (i % 2) * 6); c.stroke();
      }
    } else if (ch.kind === "poop") {
      ell(c, x, y + 6, 12, 8, "#c48a4a");
      ell(c, x, y - 2, 10, 8, "#d4a05a");
      ell(c, x, y - 10, 7, 6, "#e0b06a");
      ell(c, -3 + x, y - 2, 1.6, 1.8, "#3a2a4a");
      ell(c, 3 + x, y - 2, 1.6, 1.8, "#3a2a4a");
      c.strokeStyle = "#8a5a32"; c.lineWidth = 1.2; c.beginPath(); c.arc(x, y + 1, 3, 0.2, Math.PI - 0.2); c.stroke();
    } else if (ch.kind === "cloud") {
      ell(c, x, y, 28, 16, "#ffffff");
      ell(c, x - 16, y + 4, 14, 10, "#f3e9ff");
      ell(c, x + 14, y + 2, 12, 10, "#fff");
    } else if (ch.kind === "dust") {
      for (var d = 0; d < 5; d++) ell(c, x - 10 + d * 5, y + (d % 2) * 4, 3, 3, "#ffe27a");
    } else if (ch.kind === "moon") {
      ell(c, x, y, 10, 10, "#f4e8ff");
      ell(c, x + 4, y - 2, 8, 8, "#c9e7ff");
    } else if (ch.kind === "feather") {
      ell(c, x, y, 6, 14, "#fff");
      c.strokeStyle = "#c9a0ff"; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x, y + 12); c.stroke();
    } else if (ch.kind === "water") {
      ell(c, x, y, 8, 8, "#ff7eb3");
      fillRR(c, x + 10, y - 8, 10, 16, 3, "#7eb6ff");
    } else if (ch.kind === "leaf") {
      ell(c, x - 8, y, 10, 6, "#ff8a4a");
      ell(c, x + 8, y + 4, 10, 6, "#ffd24a");
      ell(c, x, y - 6, 9, 5, "#e85a4a");
    } else if (ch.kind === "apple") {
      ell(c, x, y, 10, 10, "#e84545");
      fillRR(c, x - 1, y - 14, 3, 6, 1, "#6b3a1f");
    } else if (ch.kind === "weed") {
      c.strokeStyle = "#2f8a4a"; c.lineWidth = 4;
      c.beginPath(); c.moveTo(x, y + 12); c.quadraticCurveTo(x - 12, y, x - 4, y - 16); c.stroke();
      c.beginPath(); c.moveTo(x, y + 12); c.quadraticCurveTo(x + 12, y - 4, x + 6, y - 18); c.stroke();
    } else if (ch.kind === "shell") {
      ell(c, x, y, 12, 8, "#ffe0c8");
      ell(c, x, y, 6, 4, "#ffb0c8");
    } else if (ch.kind === "coral") {
      c.strokeStyle = "#ff6b4a"; c.lineWidth = 6; c.beginPath(); c.moveTo(x, y + 10); c.lineTo(x, y - 16); c.stroke();
    } else if (ch.kind === "feed") {
      ell(c, x, y, 14, 8, "#ff9a6a");
      ell(c, x + 10, y - 2, 4, 4, "#fff");
    } else if (ch.kind === "sand") {
      ell(c, x, y, 20, 8, "#e8c890");
    }
    c.font = "bold 12px Trebuchet MS"; c.textAlign = "center";
    var tw = c.measureText(ch.label).width;
    fillRR(c, x - tw / 2 - 6, y - 38, tw + 12, 16, 8, "rgba(255,255,255,.92)");
    c.fillStyle = "#6a3d8a";
    c.fillText(ch.label, x, y - 26);
  }

  function drawFind(c, f, world) {
    if (save.collected[world].indexOf(f.id) >= 0) return;
    var bob = Math.sin(time * 3 + f.x) * 3;
    ell(c, f.x, f.y + bob, 9, 9, world === "ocean" ? "#fff6c8" : world === "sky" ? "#ffe27a" : "#ff7eb3");
    ell(c, f.x, f.y + bob, 4, 4, "#fff");
  }

  function drawNpc(c, n) {
    shadow(c, n.x, n.y + 16, 16, 5);
    if (n.kind === "pup") {
      ell(c, n.x, n.y + 2, 18, 13, n.c);
      ell(c, n.x + 14, n.y - 6, 10, 9, n.c);
      ell(c, n.x + 8, n.y - 12, 5, 7, "#c48a4a");
      ell(c, n.x + 18, n.y - 12, 5, 7, "#c48a4a");
      ell(c, n.x + 12, n.y - 6, 2, 2.2, "#3a2a4a");
      ell(c, n.x + 18, n.y - 6, 2, 2.2, "#3a2a4a");
      ell(c, n.x + 16, n.y - 2, 2.4, 1.8, "#3a2a4a");
      ell(c, n.x - 12, n.y + 10, 5, 6, n.c);
      ell(c, n.x + 4, n.y + 10, 5, 6, n.c);
      c.strokeStyle = "#c48a4a"; c.lineWidth = 3; c.beginPath(); c.moveTo(n.x - 16, n.y); c.quadraticCurveTo(n.x - 24, n.y - 8, n.x - 18, n.y - 12); c.stroke();
    } else if (n.kind === "turtle") {
      ell(c, n.x, n.y, 20, 13, "#3d8a58");
      ell(c, n.x, n.y, 13, 9, n.c);
      ell(c, n.x - 4, n.y - 1, 3, 3, "#2f6a40");
      ell(c, n.x + 4, n.y + 2, 3, 3, "#2f6a40");
      ell(c, n.x + 18, n.y - 2, 7, 6, "#7ad0c8");
      ell(c, n.x + 20, n.y - 3, 1.6, 1.6, "#3a2a4a");
      ell(c, n.x - 12, n.y + 8, 5, 4, "#7ad0c8");
      ell(c, n.x + 8, n.y + 8, 5, 4, "#7ad0c8");
    } else if (n.kind === "fish") {
      ell(c, n.x, n.y, 18, 10, n.c);
      c.beginPath(); c.moveTo(n.x - 16, n.y); c.lineTo(n.x - 28, n.y - 9); c.lineTo(n.x - 28, n.y + 9); c.closePath(); c.fillStyle = n.c; c.fill();
      ell(c, n.x + 8, n.y - 2, 2.2, 2.4, "#fff");
      ell(c, n.x + 8.6, n.y - 2, 1.2, 1.4, "#3a2a4a");
      ell(c, n.x + 2, n.y + 2, 4, 2, "rgba(255,255,255,.35)");
    } else if (n.kind === "jelly") {
      ell(c, n.x, n.y - 4, 16, 13, n.c);
      ell(c, n.x - 5, n.y - 6, 2, 2, "#3a2a4a");
      ell(c, n.x + 5, n.y - 6, 2, 2, "#3a2a4a");
      c.strokeStyle = n.c; c.lineWidth = 2.4;
      for (var i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(n.x + i * 5, n.y + 6); c.quadraticCurveTo(n.x + i * 5 + 3, n.y + 14, n.x + i * 5, n.y + 20); c.stroke(); }
    } else if (n.kind === "puff") {
      ell(c, n.x, n.y, 22, 15, "#fff");
      ell(c, n.x - 10, n.y + 2, 10, 8, "#f4eeff");
      ell(c, n.x + 10, n.y + 2, 10, 8, "#fff");
      ell(c, n.x - 6, n.y - 2, 2.2, 2.4, "#3a2a4a");
      ell(c, n.x + 6, n.y - 2, 2.2, 2.4, "#3a2a4a");
      c.strokeStyle = "#c45a6a"; c.lineWidth = 1.4; c.beginPath(); c.arc(n.x, n.y + 3, 4, 0.2, Math.PI - 0.2); c.stroke();
    } else if (n.kind === "bunny") {
      ell(c, n.x, n.y + 2, 15, 13, "#fff4ea");
      ell(c, n.x - 6, n.y - 18, 4.5, 13, "#fff4ea");
      ell(c, n.x + 6, n.y - 18, 4.5, 13, "#fff4ea");
      ell(c, n.x - 6, n.y - 16, 2, 8, "#ffd0e0");
      ell(c, n.x + 6, n.y - 16, 2, 8, "#ffd0e0");
      ell(c, n.x - 5, n.y, 2, 2.2, "#3a2a4a");
      ell(c, n.x + 5, n.y, 2, 2.2, "#3a2a4a");
      ell(c, n.x, n.y + 4, 2.4, 1.8, "#ff8ab0");
    } else {
      ell(c, n.x, n.y, 13, 10, n.c);
      ell(c, n.x + 9, n.y - 5, 7, 6, n.c);
      c.beginPath(); c.moveTo(n.x - 12, n.y); c.lineTo(n.x - 22, n.y - 6); c.lineTo(n.x - 18, n.y + 4); c.fillStyle = n.c; c.fill();
      ell(c, n.x + 11, n.y - 6, 1.6, 1.8, "#3a2a4a");
      c.beginPath(); c.moveTo(n.x + 15, n.y - 4); c.lineTo(n.x + 20, n.y - 3); c.lineTo(n.x + 15, n.y - 1); c.fillStyle = "#ffb04a"; c.fill();
    }
    c.font = "bold 12px Trebuchet MS"; c.textAlign = "center";
    var nw = c.measureText(n.name).width;
    fillRR(c, n.x - nw / 2 - 5, n.y - 40, nw + 10, 15, 7, "rgba(255,255,255,.9)");
    c.fillStyle = "#3a2a4a";
    c.fillText(n.name, n.x, n.y - 29);
  }

  function drawFun(c, f) {
    var x = f.x, y = f.y;
    shadow(c, x, y + 14, 18, 6);
    if (f.kind === "chime") {
      fillRR(c, x - 2, y - 36, 4, 36, 2, "#c9a0ff");
      ell(c, x, y - 40, 12, 8, "#ffe27a");
      fillRR(c, x - 10, y - 28, 5, 16, 2, "#fff6c8");
      fillRR(c, x + 5, y - 26, 5, 14, 2, "#ffd0e6");
    } else if (f.kind === "scope") {
      fillRR(c, x - 4, y - 4, 8, 22, 3, "#8a7a96");
      fillRR(c, x - 18, y - 16, 36, 12, 5, "#6a4cff");
      ell(c, x + 16, y - 10, 5, 5, "#c9e7ff");
    } else if (f.kind === "bounce") {
      ell(c, x, y, 28, 16, "#fff");
      ell(c, x - 8, y - 4, 10, 7, "#f4eeff");
      ell(c, x + 8, y - 2, 9, 7, "#fff");
    } else if (f.kind === "well") {
      ell(c, x, y + 4, 24, 12, "#8a7a96");
      ell(c, x, y, 18, 10, "#6a5a78");
      ell(c, x, y, 12, 7, "#6ec4e8");
      fillRR(c, x - 16, y - 22, 5, 22, 2, "#c48a4a");
      fillRR(c, x + 11, y - 22, 5, 22, 2, "#c48a4a");
      fillRR(c, x - 18, y - 26, 36, 6, 2, "#e0a060");
    } else if (f.kind === "hive") {
      ell(c, x, y, 16, 18, "#f0c36a");
      c.strokeStyle = "#d4a04a"; c.lineWidth = 2;
      c.beginPath(); c.moveTo(x - 12, y - 6); c.lineTo(x + 12, y - 6); c.moveTo(x - 14, y); c.lineTo(x + 14, y); c.moveTo(x - 12, y + 6); c.lineTo(x + 12, y + 6); c.stroke();
      ell(c, x, y + 16, 5, 4, "#8a5a32");
    } else if (f.kind === "picnic") {
      fillRR(c, x - 26, y - 14, 52, 30, 5, "#ff7eb3");
      fillRR(c, x - 22, y - 10, 44, 22, 3, "#fff6fb");
      ell(c, x - 8, y, 6, 4, "#ffd24a");
      ell(c, x + 8, y + 2, 5, 4, "#ff8a4a");
    } else if (f.kind === "pool") {
      ell(c, x, y + 2, 30, 16, "#4aa8d0");
      ell(c, x, y, 24, 12, "#7fd4f0");
      ell(c, x - 6, y - 2, 6, 3, "rgba(255,255,255,.5)");
    } else if (f.kind === "chest") {
      fillRR(c, x - 20, y - 12, 40, 26, 5, "#c48a4a");
      fillRR(c, x - 20, y - 14, 40, 12, 5, "#e0a060");
      ell(c, x, y + 2, 4, 4, "#ffe27a");
    } else if (f.kind === "wand") {
      fillRR(c, x - 2, y - 22, 4, 30, 2, "#c9a0ff");
      ell(c, x, y - 24, 9, 9, "#fff");
      ell(c, x, y - 24, 4, 4, "#ffe27a");
    }
  }

  function drawFurniture(c, item, selected) {
    var def = FURNITURE.filter(function (f) { return f.id === item.id; })[0];
    if (!def) return;
    var x = item.x, y = item.y;
    c.save();
    c.translate(x, y);
    c.scale(1.18, 1.18);
    c.translate(-x, -y);
    shadow(c, x, y + def.h * 0.35, def.w * 0.4, 6);
    if (item.id === "bed") {
      fillRR(c, x - 38, y - 22, 76, 46, 10, "#f4e8ff");
      fillRR(c, x - 34, y - 16, 68, 28, 8, "#fff");
      fillRR(c, x - 30, y - 14, 26, 16, 6, "#ffd0e6");
      fillRR(c, x - 38, y + 10, 76, 14, 4, "#c9a0ff");
      ell(c, x + 18, y - 4, 10, 6, "#ffe4f0");
    } else if (item.id === "sofa") {
      fillRR(c, x - 42, y - 20, 84, 38, 12, "#6aabe0");
      fillRR(c, x - 36, y - 10, 72, 20, 8, "#b9dcff");
      fillRR(c, x - 42, y - 8, 12, 24, 6, "#5a96cc");
      fillRR(c, x + 30, y - 8, 12, 24, 6, "#5a96cc");
    } else if (item.id === "table") {
      ell(c, x, y - 2, 28, 18, "#e8c090");
      ell(c, x, y - 4, 20, 12, "#f0d2a8");
      fillRR(c, x - 4, y + 4, 8, 16, 2, "#8a5a32");
      ell(c, x - 8, y - 6, 4, 3, "#ff7eb3");
    } else if (item.id === "lamp") {
      fillRR(c, x - 8, y + 16, 16, 6, 2, "#8a7a96");
      fillRR(c, x - 3, y - 6, 6, 24, 2, "#8a7a96");
      c.beginPath(); c.moveTo(x - 16, y - 8); c.lineTo(x + 16, y - 8); c.lineTo(x + 10, y - 24); c.lineTo(x - 10, y - 24); c.closePath();
      c.fillStyle = lampOn[item.uid] ? "#ffe27a" : "#f0e0b0"; c.fill();
      if (lampOn[item.uid]) ell(c, x, y - 8, 22, 10, "rgba(255,226,122,.28)");
    } else if (item.id === "plant") {
      fillRR(c, x - 12, y + 6, 24, 18, 5, "#c48a4a");
      ell(c, x, y - 8, 16, 18, "#6fbf4a");
      ell(c, x - 10, y - 2, 10, 12, "#4eae3e");
      ell(c, x + 10, y - 2, 10, 12, "#8ed46a");
    } else if (item.id === "rug") {
      ell(c, x, y, 44, 26, "#ff9ec8");
      ell(c, x, y, 30, 16, "#ffe4f0");
      ell(c, x, y, 12, 7, "#ff7eb3");
    } else if (item.id === "shelf") {
      fillRR(c, x - 32, y - 26, 64, 52, 5, "#c48a4a");
      fillRR(c, x - 28, y - 22, 56, 6, 2, "#a06a32");
      fillRR(c, x - 28, y - 2, 56, 6, 2, "#a06a32");
      fillRR(c, x - 24, y - 18, 10, 14, 2, "#ff7eb3");
      fillRR(c, x - 10, y - 18, 10, 14, 2, "#7eb6ff");
      fillRR(c, x + 4, y - 18, 10, 14, 2, "#ffe27a");
      fillRR(c, x - 20, y + 6, 12, 14, 2, "#6fbf4a");
    } else if (item.id === "piano") {
      fillRR(c, x - 38, y - 18, 76, 36, 5, "#3a2a4a");
      fillRR(c, x - 32, y - 4, 64, 12, 2, "#fff");
      for (var k = 0; k < 6; k++) fillRR(c, x - 28 + k * 10, y - 4, 4, 8, 1, "#3a2a4a");
    } else if (item.id === "tub") {
      fillRR(c, x - 34, y - 16, 68, 34, 14, "#e4fbff");
      ell(c, x, y, 24, 12, "#7fd4f0");
      ell(c, x - 8, y - 4, 6, 4, "rgba(255,255,255,.6)");
    } else if (item.id === "chest") {
      fillRR(c, x - 26, y - 16, 52, 32, 6, "#e0a050");
      fillRR(c, x - 26, y - 16, 52, 12, 6, "#c48438");
      ell(c, x, y + 2, 4, 4, "#ffe27a");
    }
    if (selected) {
      c.strokeStyle = "#e85a9a"; c.lineWidth = 3;
      rr(c, x - def.w / 2 - 4, y - def.h / 2 - 4, def.w + 8, def.h + 8, 8); c.stroke();
    }
    c.restore();
  }

  function burst(x, y, col) {
    for (var i = 0; i < 10; i++) {
      particles.push({ x: x, y: y, vx: (Math.random() - 0.5) * 80, vy: -40 - Math.random() * 60, life: 0.7, col: col });
    }
  }

  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }

  function worldToScreen(x, y) { return { x: (x - cam.x) * zoom, y: (y - cam.y) * zoom }; }
  function screenToWorld(x, y) { return { x: x / zoom + cam.x, y: y / zoom + cam.y }; }

  function startRide(r) {
    ride = { path: r.path, t: 0, dur: 2.4 };
    player.riding = true;
    sfx("ride");
    grantBadge("ride");
    toast("Hold on!");
  }

  function enterHouse(i) {
    if (i >= save.houses) { toast("Need more stars to unlock"); return; }
    houseIndex = i;
    scene = "house";
    var lay = interiorLayout(HOUSE_ROOMS[i]);
    player.x = lay.door.x; player.y = lay.door.y - 40;
    player.tx = player.x; player.ty = player.y;
    cam.x = Math.max(0, player.x - W / 2); cam.y = Math.max(0, player.y - H / 2);
    document.getElementById("furnBtn").classList.remove("hidden");
    toast(HOUSE_NAMES[i]);
  }
  function leaveHouse() {
    scene = "world";
    var h = WORLDS[worldId].houses[houseIndex];
    player.x = h.x; player.y = h.y + 90;
    player.tx = player.x; player.ty = player.y;
    document.getElementById("furnPanel").classList.remove("on");
    selectedFurn = null; movingFurn = null;
  }

  function tryUnlock() {
    if (save.houses >= 3) return;
    var cost = HOUSE_COST[save.houses];
    if (save.points < cost) { toast("Need " + (cost - save.points) + " more stars"); return; }
    save.points -= cost;
    save.houses += 1;
    persist();
    sfx("unlock");
    grantBadge(save.houses === 2 ? "house2" : "house3");
    toast(HOUSE_NAMES[save.houses - 1] + " unlocked!");
    updateHud();
  }

  function updateHud() {
    var pill = document.getElementById("pointsPill");
    var need = document.getElementById("needLine");
    pill.childNodes[0].textContent = "⭐ " + save.points;
    if (save.houses >= 3) need.textContent = "All houses open";
    else {
      var left = Math.max(0, HOUSE_COST[save.houses] - save.points);
      need.textContent = left === 0
        ? HOUSE_NAMES[save.houses] + " is ready"
        : left + " more for " + HOUSE_NAMES[save.houses];
    }
    var ub = document.getElementById("unlockBtn");
    if (save.houses < 3) {
      ub.classList.remove("hidden");
      ub.textContent = "Unlock " + HOUSE_NAMES[save.houses] + " (" + HOUSE_COST[save.houses] + ")";
    } else ub.classList.add("hidden");
    document.getElementById("muteBtn").textContent = muted ? "🔇" : "🔊";
    Array.prototype.forEach.call(document.querySelectorAll(".worldbtn[data-world]"), function (b) {
      b.classList.toggle("on", b.getAttribute("data-world") === worldId);
    });
  }

  function switchWorld(id) {
    if (scene === "house") leaveHouse();
    worldId = id;
    var wld = WORLDS[id];
    player.x = wld.spawn.x; player.y = wld.spawn.y;
    player.tx = player.x; player.ty = player.y;
    npcs = wld.npc.map(function (n) { return Object.assign({ ox: n.x, oy: n.y, t: Math.random() * 10 }, n); });
    persist();
    updateHud();
    toast(id === "sky" ? "Sky world" : id === "ocean" ? "Ocean world" : "Land world");
  }

  function handleTap(sx, sy) {
    var p = screenToWorld(sx, sy);
    sfx("tap");
    if (scene === "house") {
      var lay = interiorLayout(HOUSE_ROOMS[houseIndex]);
      if (dist(p.x, p.y, lay.door.x, lay.door.y) < 40) { leaveHouse(); return; }
      var list = furnList(houseIndex);
      if (movingFurn) {
        movingFurn.x = p.x; movingFurn.y = p.y; persist(); movingFurn = null; toast("Moved"); return;
      }
      if (selectedFurn) {
        list.push({ uid: "f" + Date.now(), id: selectedFurn, x: p.x, y: p.y });
        persist(); grantBadge("decor"); toast("Placed " + selectedFurn); selectedFurn = null; return;
      }
      for (var i = list.length - 1; i >= 0; i--) {
        var it = list[i];
        var def = FURNITURE.filter(function (f) { return f.id === it.id; })[0];
        if (def && Math.abs(p.x - it.x) < def.w / 2 + 16 && Math.abs(p.y - it.y) < def.h / 2 + 16) {
          movingFurn = it;
          interactFurn(it);
          return;
        }
      }
      player.tx = p.x; player.ty = p.y;
      return;
    }
    var wld = WORLDS[worldId];
    // houses
    for (var h = 0; h < wld.houses.length; h++) {
      var hs = wld.houses[h];
      if (dist(p.x, p.y, hs.x, hs.y + 20) < 70) {
        if (hs.i >= save.houses) { toast("Unlock with stars"); return; }
        var key = worldId + "-door-" + hs.i;
        if (!doorOpen[key]) {
          doorOpen[key] = true; sfx("door"); grantBadge("door"); toast("The door opens");
        } else enterHouse(hs.i);
        return;
      }
    }
    for (var c = 0; c < wld.chores.length; c++) {
      var ch = wld.chores[c];
      if (choreReady(ch.id) && dist(p.x, p.y, ch.x, ch.y) < 46) {
        finishChore(ch.id, ch.badge); return;
      }
    }
    for (var f = 0; f < wld.finds.length; f++) {
      var fd = wld.finds[f];
      if (save.collected[worldId].indexOf(fd.id) < 0 && dist(p.x, p.y, fd.x, fd.y) < 28) {
        save.collected[worldId].push(fd.id);
        save.treasures += 1;
        persist(); sfx("collect"); grantBadge("find"); toast("Treasure! " + save.treasures); return;
      }
    }
    for (var r = 0; r < wld.rides.length; r++) {
      if (dist(p.x, p.y, wld.rides[r].x, wld.rides[r].y) < 40) { startRide(wld.rides[r]); return; }
    }
    for (var n = 0; n < npcs.length; n++) {
      if (dist(p.x, p.y, npcs[n].x, npcs[n].y) < 32) {
        grantBadge("friend"); toast(npcs[n].name + " waves hello!"); burst(npcs[n].x, npcs[n].y, "#fff"); return;
      }
    }
    for (var u = 0; u < wld.fun.length; u++) {
      if (dist(p.x, p.y, wld.fun[u].x, wld.fun[u].y) < 34) {
        toast("Boing!"); burst(wld.fun[u].x, wld.fun[u].y, "#ffe27a"); sfx("collect"); return;
      }
    }
    player.tx = p.x; player.ty = p.y;
  }

  function interactFurn(it) {
    var def = FURNITURE.filter(function (f) { return f.id === it.id; })[0];
    if (!def) return;
    if (def.interact === "light") { lampOn[it.uid] = !lampOn[it.uid]; toast(lampOn[it.uid] ? "Lamp on" : "Lamp off"); }
    else if (def.interact === "music") { sfx("music"); toast("A little song"); }
    else if (def.interact === "rest") toast("Cozy rest");
    else if (def.interact === "sit") toast("Nice seat");
    else if (def.interact === "tea") toast("Tea time");
    else if (def.interact === "grow") toast("The plant wiggles");
    else if (def.interact === "spin") toast("Rug twirl");
    else if (def.interact === "book") toast("A picture book");
    else if (def.interact === "bubbles") toast("Bubbles!");
    else if (def.interact === "toys") toast("Toys pop out");
    burst(it.x, it.y, "#ffe27a");
  }

  function update(dt) {
    time += dt;
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) document.getElementById("toast").classList.remove("show"); }
    particles.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 80 * dt; p.life -= dt; });
    particles = particles.filter(function (p) { return p.life > 0; });

    if (mode !== "play") return;

    if (ride) {
      ride.t += dt;
      var u = Math.min(1, ride.t / ride.dur);
      var path = ride.path;
      var seg = u * (path.length - 1);
      var i = Math.min(path.length - 2, Math.floor(seg));
      var f = seg - i;
      player.x = path[i].x + (path[i + 1].x - path[i].x) * f;
      player.y = path[i].y + (path[i + 1].y - path[i].y) * f;
      player.tx = player.x; player.ty = player.y;
      if (u >= 1) { ride = null; player.riding = false; }
    } else {
      var dx = player.tx - player.x, dy = player.ty - player.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d > 2) {
        var sp = 160 * dt;
        if (sp > d) sp = d;
        player.x += dx / d * sp; player.y += dy / d * sp;
        player.face = dx >= 0 ? 1 : -1;
        player.walk += dt * 10;
      }
    }

    var mapW, mapH;
    if (scene === "house") {
      var lay = interiorLayout(HOUSE_ROOMS[houseIndex]);
      mapW = lay.w; mapH = lay.h;
      var fit = Math.min(1, (W - 16) / lay.w, (H - (H < 520 ? 108 : 150)) / lay.h);
      zoom = (W < 900 || H < 560) ? Math.max(fit, 0.82) : fit;
    } else {
      zoom = 1;
      mapW = WORLDS[worldId].w; mapH = WORLDS[worldId].h;
      npcs.forEach(function (n) {
        n.t += dt;
        n.x = n.ox + Math.sin(n.t * 0.6) * 28;
        n.y = n.oy + Math.cos(n.t * 0.5) * 16;
      });
    }
    var viewW = W / zoom, viewH = H / zoom;
    var tx = player.x - viewW / 2, ty = player.y - viewH / 2;
    if (scene === "house" && mapW <= viewW && mapH <= viewH) {
      tx = (mapW - viewW) / 2;
      ty = (mapH - viewH) / 2;
    }
    cam.x += (tx - cam.x) * Math.min(1, dt * 4);
    cam.y += (ty - cam.y) * Math.min(1, dt * 4);
    cam.x = Math.max(Math.min(0, mapW - viewW), Math.min(Math.max(0, mapW - viewW), cam.x));
    cam.y = Math.max(Math.min(0, mapH - viewH), Math.min(Math.max(0, mapH - viewH), cam.y));
  }

  function drawWorld() {
    var wld = WORLDS[worldId];
    ctx.drawImage(cacheWorld(worldId), -cam.x, -cam.y);
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    var layers = [];
    wld.fun.forEach(function (f) { layers.push({ y: f.y, draw: function () { drawFun(ctx, f); } }); });
    wld.houses.forEach(function (h) {
      layers.push({ y: h.y + 50, draw: function () { drawHouseExterior(ctx, h, h.i < save.houses, !!doorOpen[worldId + "-door-" + h.i]); } });
    });
    wld.chores.forEach(function (ch) { layers.push({ y: ch.y, draw: function () { drawChore(ctx, ch); } }); });
    wld.finds.forEach(function (f) { layers.push({ y: f.y, draw: function () { drawFind(ctx, f, worldId); } }); });
    wld.rides.forEach(function (r) {
      layers.push({ y: r.y, draw: function () {
        ell(ctx, r.x, r.y, 16, 10, "rgba(255,255,255,.7)");
        ctx.fillStyle = "#6a3d8a"; ctx.font = "bold 12px Trebuchet MS"; ctx.textAlign = "center";
        ctx.fillText(r.kind === "slide" ? "Slide" : r.kind === "current" ? "Current" : "Ride", r.x, r.y - 16);
      } });
    });
    npcs.forEach(function (n) { layers.push({ y: n.y, draw: function () { drawNpc(ctx, n); } }); });
    layers.push({ y: player.y, draw: function () { drawAvatar(ctx, player.x, player.y, save.avatar, player.face, player.walk, 1.28); } });
    layers.sort(function (a, b) { return a.y - b.y; });
    layers.forEach(function (L) { L.draw(); });
    particles.forEach(function (p) { ell(ctx, p.x, p.y, 4, 4, p.col); });
    ctx.restore();
  }

  function drawHouse() {
    var lay = interiorLayout(HOUSE_ROOMS[houseIndex]);
    ctx.fillStyle = "#f6e6d4";
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);
    fillRR(ctx, 16, 16, lay.w - 32, lay.h - 32, 18, "#fffaf4");
    lay.rooms.forEach(function (rm) {
      fillRR(ctx, rm.x, rm.y, rm.w, rm.h, 10, rm.wall);
      for (var dx = rm.x + 18; dx < rm.x + rm.w - 12; dx += 22) {
        for (var dy = rm.y + 40; dy < rm.y + 70; dy += 18) ell(ctx, dx, dy, 2, 2, "rgba(255,255,255,.45)");
      }
      fillRR(ctx, rm.x + 8, rm.y + 36, rm.w - 16, rm.h - 48, 8, rm.floor);
      ctx.strokeStyle = "rgba(160,110,70,.18)"; ctx.lineWidth = 1;
      for (var fy = rm.y + 52; fy < rm.y + rm.h - 20; fy += 16) {
        ctx.beginPath(); ctx.moveTo(rm.x + 12, fy); ctx.lineTo(rm.x + rm.w - 12, fy); ctx.stroke();
      }
      ctx.fillStyle = "#6a3d8a"; ctx.font = "bold 16px Trebuchet MS"; ctx.textAlign = "left";
      ctx.fillText(rm.name, rm.x + 16, rm.y + rm.h - 16);
      fillRR(ctx, rm.x + rm.w - 58, rm.y + 8, 40, 26, 4, "#9fd8f4");
      fillRR(ctx, rm.x + rm.w - 56, rm.y + 10, 16, 22, 2, "#ffd0e6");
      fillRR(ctx, rm.x + rm.w - 36, rm.y + 10, 16, 22, 2, "#ffd0e6");
    });
    fillRR(ctx, lay.door.x - 26, lay.door.y - 16, 52, 36, 6, "#8a5a32");
    fillRR(ctx, lay.door.x - 20, lay.door.y - 10, 40, 26, 4, "#c48a4a");
    ctx.fillStyle = "#fff"; ctx.font = "bold 12px Trebuchet MS"; ctx.textAlign = "center";
    ctx.fillText("Out", lay.door.x, lay.door.y + 8);
    furnList(houseIndex).forEach(function (it) { drawFurniture(ctx, it, movingFurn === it); });
    drawAvatar(ctx, player.x, player.y, save.avatar, player.face, player.walk, 1.28);
    particles.forEach(function (p) { ell(ctx, p.x, p.y, 4, 4, p.col); });
    ctx.restore();
  }

  function frame(ts) {
    var dt = Math.min(0.05, (ts - lastTs) / 1000 || 0.016);
    lastTs = ts;
    update(dt);
    ctx.clearRect(0, 0, W, H);
    if (mode === "play") {
      if (scene === "house") drawHouse();
      else drawWorld();
    }
    requestAnimationFrame(frame);
  }

  function drawPreview() {
    pctx.clearRect(0, 0, 140, 160);
    var g = pctx.createLinearGradient(0, 0, 0, 160);
    g.addColorStop(0, "#ffe9f6"); g.addColorStop(1, "#d9f1ff");
    pctx.fillStyle = g; pctx.fillRect(0, 0, 140, 160);
    drawAvatar(pctx, 70, 100, save.avatar, 1, 0, 1.7);
  }

  function buildCreator() {
    function chips(row, items, get, set, labeler) {
      var el = document.getElementById(row);
      el.innerHTML = "";
      items.forEach(function (it, i) {
        var b = document.createElement("button");
        b.className = "chip" + (get() === i ? " on" : "");
        b.textContent = labeler(it, i);
        b.onclick = function () { set(i); persist(); buildCreator(); drawPreview(); sfx("tap"); };
        el.appendChild(b);
      });
    }
    function swatches(row, cols, get, set) {
      var el = document.getElementById(row);
      el.innerHTML = "";
      cols.forEach(function (col, i) {
        var b = document.createElement("button");
        b.className = "swatch" + (get() === i ? " on" : "");
        b.style.background = col;
        b.setAttribute("aria-label", "Choice " + (i + 1));
        b.onclick = function () { set(i); persist(); buildCreator(); drawPreview(); sfx("tap"); };
        el.appendChild(b);
      });
    }
    swatches("skinRow", SKINS, function () { return save.avatar.skin; }, function (i) { save.avatar.skin = i; });
    chips("hairStyleRow", HAIR_STYLES, function () { return save.avatar.hairStyle; }, function (i) { save.avatar.hairStyle = i; }, function (s) { return s; });
    swatches("hairColorRow", HAIR_COLS, function () { return save.avatar.hairColor; }, function (i) { save.avatar.hairColor = i; });
    chips("faceRow", FACES, function () { return save.avatar.face; }, function (i) { save.avatar.face = i; }, function (s) { return s; });
    chips("outfitRow", OUTFITS, function () { return save.avatar.outfit; }, function (i) { save.avatar.outfit = i; }, function (s) { return s.name; });
    chips("shoeRow", SHOES, function () { return save.avatar.shoes; }, function (i) { save.avatar.shoes = i; }, function (s) { return s.name; });
    chips("accRow", ACCS, function () { return save.avatar.acc; }, function (i) { save.avatar.acc = i; }, function (s) { return s.name; });
    drawPreview();
  }

  function buildBadges() {
    var g = document.getElementById("badgeGrid");
    g.innerHTML = "";
    BADGES.forEach(function (b) {
      var d = document.createElement("div");
      var got = save.badges.indexOf(b.id) >= 0;
      d.className = "badge" + (got ? " got" : "");
      d.innerHTML = "<b>" + (got ? "🏅 " : "🔒 ") + b.name + "</b>" + b.hint;
      g.appendChild(d);
    });
  }
  function buildShop() {
    document.getElementById("shopLead").textContent = "Treasures: " + save.treasures + ". Trade them for extras.";
    var row = document.getElementById("shopRow");
    row.innerHTML = "";
    SHOP.forEach(function (it) {
      var b = document.createElement("button");
      b.className = "shopitem";
      var owned = save.shop.indexOf(it.id) >= 0;
      b.textContent = it.name + (owned ? " ✓" : " · " + it.cost);
      b.onclick = function () {
        if (owned) {
          save.avatar.extra = it.id; persist(); toast("Wearing " + it.name); return;
        }
        if (save.treasures < it.cost) { toast("Find more treasures"); return; }
        save.treasures -= it.cost; save.shop.push(it.id); persist(); sfx("collect"); buildShop(); toast("Bought " + it.name);
      };
      row.appendChild(b);
    });
  }
  function buildFurn() {
    var row = document.getElementById("furnRow");
    row.innerHTML = "";
    FURNITURE.forEach(function (f) {
      var b = document.createElement("button");
      b.className = "furn" + (selectedFurn === f.id ? " on" : "");
      b.textContent = f.name;
      b.onclick = function () { selectedFurn = f.id; movingFurn = null; buildFurn(); toast("Tap a room to place"); };
      row.appendChild(b);
    });
  }

  function showPlay() {
    mode = "play";
    document.getElementById("titleScreen").classList.add("hidden");
    document.getElementById("hud").classList.remove("hidden");
    document.getElementById("dock").classList.remove("hidden");
    switchWorld(save.world || "land");
    grantBadge("hello");
    updateHud();
  }

  function bind() {
    document.getElementById("startBtn").onclick = function () {
      ensureAudio();
      if (!save.created) {
        document.getElementById("creatorPanel").classList.add("on");
        buildCreator();
      } else showPlay();
    };
    document.getElementById("howBtn").onclick = function () { document.getElementById("howPanel").classList.add("on"); };
    document.getElementById("howClose").onclick = function () { document.getElementById("howPanel").classList.remove("on"); };
    document.getElementById("creatorDone").onclick = function () {
      save.created = true; persist();
      document.getElementById("creatorPanel").classList.remove("on");
      if (mode !== "play") showPlay();
    };
    document.getElementById("lookBtn").onclick = function () {
      document.getElementById("creatorPanel").classList.add("on"); buildCreator();
    };
    document.getElementById("badgeBtn").onclick = function () { buildBadges(); document.getElementById("badgePanel").classList.add("on"); };
    document.getElementById("badgeClose").onclick = function () { document.getElementById("badgePanel").classList.remove("on"); };
    document.getElementById("shopBtn").onclick = function () { buildShop(); document.getElementById("shopPanel").classList.add("on"); };
    document.getElementById("shopClose").onclick = function () { document.getElementById("shopPanel").classList.remove("on"); };
    document.getElementById("furnBtn").onclick = function () {
      if (scene !== "house") { toast("Go inside a house first"); return; }
      buildFurn(); document.getElementById("furnPanel").classList.add("on");
    };
    document.getElementById("furnClose").onclick = function () { document.getElementById("furnPanel").classList.remove("on"); };
    document.getElementById("furnRemove").onclick = function () {
      if (!movingFurn) { toast("Tap a piece first"); return; }
      var list = furnList(houseIndex);
      save.furniture[houseKey(houseIndex)] = list.filter(function (x) { return x !== movingFurn; });
      movingFurn = null; persist(); toast("Put away");
    };
    document.getElementById("unlockBtn").onclick = tryUnlock;
    document.getElementById("muteBtn").onclick = function () { muted = !muted; persist(); updateHud(); if (!muted) sfx("tap"); };
    Array.prototype.forEach.call(document.querySelectorAll(".worldbtn[data-world]"), function (b) {
      b.onclick = function () { switchWorld(b.getAttribute("data-world")); };
    });

    function pos(e) {
      var r = cv.getBoundingClientRect();
      var t = e.touches ? e.touches[0] || e.changedTouches[0] : e;
      return { x: t.clientX - r.left, y: t.clientY - r.top };
    }
    function down(e) {
      if (mode !== "play") return;
      if (e.target !== cv) return;
      ensureAudio();
      var p = pos(e);
      pointer.down = true; pointer.moved = 0; pointer.sx = p.x; pointer.sy = p.y; pointer.x = p.x; pointer.y = p.y;
      pointer.touch = !!e.touches;
      if (!player.riding && !pointer.touch) {
        var w = screenToWorld(p.x, p.y); player.tx = w.x; player.ty = w.y;
      }
      e.preventDefault();
    }
    function move(e) {
      if (mode !== "play") return;
      var p = pos(e);
      pointer.x = p.x; pointer.y = p.y;
      if (pointer.down) {
        pointer.moved += Math.abs(p.x - pointer.sx) + Math.abs(p.y - pointer.sy);
        pointer.sx = p.x; pointer.sy = p.y;
      }
      if (!player.riding && mode === "play" && scene) {
        if (!pointer.touch || pointer.down) {
          var w = screenToWorld(p.x, p.y);
          player.tx = w.x; player.ty = w.y;
        }
      }
      if (e.cancelable) e.preventDefault();
    }
    function up(e) {
      if (!pointer.down) return;
      pointer.down = false;
      var p = pos(e);
      if (pointer.moved < 18) handleTap(p.x, p.y);
    }
    cv.addEventListener("mousedown", down);
    window.addEventListener("mousemove", move);
    window.addEventListener("mouseup", up);
    cv.addEventListener("touchstart", down, { passive: false });
    cv.addEventListener("touchmove", move, { passive: false });
    cv.addEventListener("touchend", up);
    window.addEventListener("resize", resize);
  }

  resize();
  bind();
  updateHud();
  requestAnimationFrame(frame);

  window.__pw = {
    get save() { return save; },
    get player() { return player; },
    get scene() { return scene; },
    get worldId() { return worldId; },
    showPlay: showPlay,
    switchWorld: switchWorld,
    handleTap: handleTap,
    enterHouse: enterHouse,
    leaveHouse: leaveHouse,
    tryUnlock: tryUnlock,
    finishChore: finishChore,
    furnList: furnList,
    persist: persist,
    setCreated: function () { save.created = true; persist(); },
    addPoints: function (n) { save.points += n; persist(); updateHud(); },
    doorOpen: doorOpen
  };
})();
