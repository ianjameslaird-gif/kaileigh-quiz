/* Storybook Houses — original 2D illustrated explorer for Kaileigh */
(function () {
  "use strict";

  var SAVE_KEY = "kq_dollhouse2d_v1";
  var HOUSE_COST = [0, 10, 24];
  var HOUSE_ROOMS = [2, 4, 6];
  var HOUSE_NAMES = ["Little Cottage", "Garden House", "Starlight Manor"];
  var RESPAWN_MS = 48000;
  var FONT = "Fredoka, sans-serif";

  var SKINS = ["#f6d2b8", "#e8b892", "#c68654", "#8d5524", "#5c3317", "#f3c6c0"];
  var HAIR_COLS = ["#3b2416", "#6b3a1f", "#c47a2c", "#f0d27a", "#d94b6a", "#7a4cff", "#2c2c2c", "#f4f0ea"];
  var HAIR_STYLES = ["bob", "pigtails", "long", "curly", "bun", "short"];
  var FACES = ["smile", "grin", "wink", "calm"];
  var OUTFITS = [
    { id: "dress", name: "Pink dress" },
    { id: "overalls", name: "Overalls" },
    { id: "hoodie", name: "Hoodie" },
    { id: "raincoat", name: "Raincoat" },
    { id: "sailor", name: "Sailor" },
    { id: "garden", name: "Garden frock" }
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
  var SHOE_CUT = {
    dress: 0.13,
    overalls: 0.12,
    hoodie: 0.12,
    raincoat: 0.16,
    sailor: 0.12,
    garden: 0.11
  };

  var FURNITURE = [
    { id: "bed", name: "Bed", w: 92, h: 78, interact: "rest" },
    { id: "sofa", name: "Sofa", w: 100, h: 70, interact: "sit" },
    { id: "table", name: "Table", w: 78, h: 62, interact: "tea" },
    { id: "lamp", name: "Lamp", w: 42, h: 78, interact: "light" },
    { id: "plant", name: "Plant", w: 52, h: 74, interact: "grow" },
    { id: "rug", name: "Rug", w: 110, h: 62, interact: "spin" },
    { id: "shelf", name: "Shelf", w: 72, h: 86, interact: "book" },
    { id: "piano", name: "Piano", w: 96, h: 70, interact: "music" },
    { id: "tub", name: "Tub", w: 92, h: 64, interact: "bubbles" },
    { id: "chest", name: "Toy chest", w: 74, h: 58, interact: "toys" }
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

  var DOORS = {
    "land-0": { x: 132, y: 272, w: 68, h: 158, imgW: 564, imgH: 520 },
    "land-1": { x: 198, y: 250, w: 58, h: 128, imgW: 609, imgH: 520 },
    "land-2": { x: 164, y: 344, w: 52, h: 112, imgW: 450, imgH: 520 },
    "sky-0": { x: 114, y: 286, w: 78, h: 136, imgW: 489, imgH: 520 },
    "sky-1": { x: 144, y: 258, w: 70, h: 116, imgW: 511, imgH: 520 },
    "sky-2": { x: 84, y: 374, w: 48, h: 80, imgW: 372, imgH: 520 },
    "ocean-0": { x: 152, y: 260, w: 78, h: 160, imgW: 569, imgH: 520 },
    "ocean-1": { x: 210, y: 234, w: 68, h: 142, imgW: 573, imgH: 520 },
    "ocean-2": { x: 124, y: 354, w: 52, h: 100, imgW: 441, imgH: 520 }
  };

  var CHORE_PROP = {
    mow: "p-00", poop: "poop", cloud: "p-02", dust: "p-12", moon: "p-08",
    feather: "p-05", water: "p-06", leaf: "p-09", apple: "p-10", weed: "p-14",
    shell: "p-17", coral: "p-18", feed: "p-19", sand: "p-20"
  };
  var FUN_PROP = {
    chime: "p-27", scope: "p-29", bounce: "p-30", well: "p-21", hive: "p-22",
    picnic: "p-23", pool: "p-25", chest: "p-26", wand: "p-28"
  };
  var RIDE_PROP = {
    slide: "p-31", swing: "p-32", current: "p-33", bubble: "p-34", cloudride: "p-02"
  };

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
  migrateIllustratedSave();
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
  var doorSwing = {};
  var lampOn = {};
  var particles = [];
  var npcs = [];
  var ride = null;
  var muted = !!save.muted;
  var audioCtx = null;
  var lastTs = 0;
  var IMG = {};
  var assetsReady = false;
  var tintCache = {};
  var pendingPlay = false;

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
      treasures: 0,
      seededFurn: false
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

  function assetList() {
    var list = [
      ["world-land", "art/worlds/land.jpg"],
      ["world-sky", "art/worlds/sky.jpg"],
      ["world-ocean", "art/worlds/ocean.jpg"],
      ["int-cottage", "art/interiors/cottage.jpg"],
      ["int-garden", "art/interiors/garden.jpg"],
      ["int-manor", "art/interiors/manor.jpg"],
      ["poop", "art/props/poop.png"],
      ["acc-bow", "art/acc/bow.png"],
      ["acc-glasses", "art/acc/glasses.png"],
      ["acc-flower", "art/acc/flower.png"],
      ["acc-starclip", "art/acc/starclip.png"],
      ["acc-pearl", "art/acc/pearl.png"],
      ["acc-sunhat", "art/acc/sunhat.png"],
      ["acc-scarf", "art/acc/scarf.png"],
      ["acc-wings", "art/acc/wings.png"],
      ["shoe-pinks", "art/shoes/pinks.png"],
      ["shoe-boots", "art/shoes/boots.png"],
      ["shoe-sneakers", "art/shoes/sneakers.png"],
      ["shoe-sandals", "art/shoes/sandals.png"]
    ];
    ["land", "sky", "ocean"].forEach(function (w) {
      for (var i = 0; i < 3; i++) {
        list.push([w + "-" + i, "art/houses/" + w + "-" + i + ".png"]);
        list.push([w + "-" + i + "-open", "art/doors/" + w + "-" + i + "-open.png"]);
        list.push([w + "-" + i + "-door", "art/doors/" + w + "-" + i + "-door.png"]);
      }
    });
    ["bed", "sofa", "table", "lamp", "plant", "rug", "shelf", "piano", "tub", "chest"].forEach(function (id) {
      list.push(["furn-" + id, "art/furn/" + id + ".png"]);
    });
    ["bird", "bunny", "fish", "jelly", "puff", "pup", "star", "turtle"].forEach(function (id) {
      list.push(["pet-" + id, "art/pets/" + id + ".png"]);
    });
    for (var p = 0; p < 35; p++) {
      var n = (p < 10 ? "0" : "") + p;
      list.push(["p-" + n, "art/props/p-" + n + ".png"]);
    }
    ["bob", "pigtails", "long", "curly", "bun", "short"].forEach(function (id) {
      list.push(["hair-" + id, "art/avatar/hair-" + id + ".png"]);
    });
    ["smile", "grin", "wink", "calm"].forEach(function (id) {
      list.push(["face-" + id, "art/avatar/face-" + id + ".png"]);
    });
    ["dress", "overalls", "hoodie", "raincoat", "sailor", "garden"].forEach(function (id) {
      list.push(["outfit-" + id, "art/avatar/outfit-" + id + ".png"]);
    });
    return list;
  }

  function loadAssets(done) {
    var list = assetList();
    var left = list.length;
    document.getElementById("loadNote").classList.remove("hidden");
    list.forEach(function (pair) {
      var im = new Image();
      im.onload = im.onerror = function () {
        IMG[pair[0]] = im;
        left -= 1;
        if (left <= 0) {
          assetsReady = true;
          document.getElementById("loadNote").classList.add("hidden");
          if (done) done();
          if (pendingPlay) { pendingPlay = false; showPlay(); }
        }
      };
      im.src = pair[1] + "?v=7";
    });
  }

  function worlds() {
    return { sky: makeSky(), land: makeLand(), ocean: makeOcean() };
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
    toast("+1 star!  " + save.points);
    grantBadge("chore");
    if (badge) grantBadge(badge);
    updateHud();
  }

  function makeSky() {
    return {
      id: "sky", w: 1600, h: 1200, spawn: { x: 320, y: 910 },
      houses: [
        { i: 0, x: 280, y: 880, theme: "sky" },
        { i: 1, x: 1040, y: 600, theme: "sky" },
        { i: 2, x: 1240, y: 930, theme: "sky" }
      ],
      chores: [
        { id: "sky-cloud1", x: 640, y: 140, kind: "cloud", label: "Tidy cloud", badge: "cloud" },
        { id: "sky-cloud2", x: 1120, y: 600, kind: "cloud", label: "Tidy cloud", badge: "cloud" },
        { id: "sky-dust1", x: 500, y: 520, kind: "dust", label: "Sweep stardust" },
        { id: "sky-dust2", x: 1360, y: 880, kind: "dust", label: "Sweep stardust" },
        { id: "sky-moon", x: 600, y: 1040, kind: "moon", label: "Water moonbloom" },
        { id: "sky-feather", x: 240, y: 200, kind: "feather", label: "Gather feathers" }
      ],
      finds: [
        { id: "sky-f1", x: 240, y: 220 }, { id: "sky-f2", x: 1320, y: 160 },
        { id: "sky-f3", x: 680, y: 1040 }, { id: "sky-f4", x: 1400, y: 880 },
        { id: "sky-f5", x: 1000, y: 560 }
      ],
      rides: [
        { id: "sky-slide", x: 600, y: 560, kind: "slide", path: [{ x: 600, y: 560 }, { x: 640, y: 520 }, { x: 560, y: 500 }, { x: 520, y: 540 }] },
        { id: "sky-drift", x: 680, y: 120, kind: "cloudride", path: [{ x: 680, y: 120 }, { x: 640, y: 150 }, { x: 600, y: 120 }, { x: 640, y: 100 }] }
      ],
      fun: [
        { id: "sky-chime", x: 200, y: 800, kind: "chime" },
        { id: "sky-scope", x: 1160, y: 520, kind: "scope" },
        { id: "sky-bounce", x: 480, y: 480, kind: "bounce" }
      ],
      npc: [
        { name: "Nimbus", x: 200, y: 860, kind: "puff" },
        { name: "Lumen", x: 1400, y: 900, kind: "star" },
        { name: "Pip", x: 1080, y: 520, kind: "bird" }
      ]
    };
  }
  function makeLand() {
    return {
      id: "land", w: 1600, h: 1200, spawn: { x: 360, y: 700 },
      houses: [
        { i: 0, x: 340, y: 620, theme: "land" },
        { i: 1, x: 1220, y: 520, theme: "land" },
        { i: 2, x: 400, y: 1020, theme: "land" }
      ],
      chores: [
        { id: "land-mow1", x: 250, y: 540, kind: "mow", label: "Mow lawn", badge: "lawn" },
        { id: "land-mow2", x: 1280, y: 700, kind: "mow", label: "Mow lawn", badge: "lawn" },
        { id: "land-poop1", x: 460, y: 760, kind: "poop", label: "Clean up", badge: "puppy" },
        { id: "land-poop2", x: 1080, y: 860, kind: "poop", label: "Clean up", badge: "puppy" },
        { id: "land-water", x: 700, y: 430, kind: "water", label: "Water flowers" },
        { id: "land-leaf", x: 860, y: 900, kind: "leaf", label: "Rake leaves" },
        { id: "land-apple", x: 1360, y: 640, kind: "apple", label: "Pick apples" }
      ],
      finds: [
        { id: "land-f1", x: 220, y: 860 }, { id: "land-f2", x: 1400, y: 420 },
        { id: "land-f3", x: 760, y: 1080 }, { id: "land-f4", x: 1240, y: 1040 },
        { id: "land-f5", x: 560, y: 360 }
      ],
      rides: [
        { id: "land-slide", x: 980, y: 360, kind: "slide", path: [{ x: 980, y: 360 }, { x: 1080, y: 440 }, { x: 1000, y: 540 }, { x: 900, y: 620 }] },
        { id: "land-swing", x: 210, y: 730, kind: "swing", path: [{ x: 210, y: 730 }, { x: 246, y: 706 }, { x: 210, y: 730 }, { x: 174, y: 706 }, { x: 210, y: 730 }] }
      ],
      fun: [
        { id: "land-well", x: 640, y: 780, kind: "well" },
        { id: "land-hive", x: 1140, y: 760, kind: "hive" },
        { id: "land-picnic", x: 300, y: 860, kind: "picnic" }
      ],
      npc: [
        { name: "Biscuit", x: 480, y: 700, kind: "pup" },
        { name: "Marnie", x: 1100, y: 640, kind: "bunny" },
        { name: "Sunny", x: 900, y: 560, kind: "bird" }
      ]
    };
  }
  function makeOcean() {
    return {
      id: "ocean", w: 1600, h: 1200, spawn: { x: 500, y: 860 },
      houses: [
        { i: 0, x: 320, y: 400, theme: "ocean" },
        { i: 1, x: 1260, y: 420, theme: "ocean" },
        { i: 2, x: 760, y: 860, theme: "ocean" }
      ],
      chores: [
        { id: "oc-weed1", x: 280, y: 480, kind: "weed", label: "Clear seaweed", badge: "reef" },
        { id: "oc-weed2", x: 1080, y: 740, kind: "weed", label: "Clear seaweed", badge: "reef" },
        { id: "oc-shell", x: 400, y: 880, kind: "shell", label: "Tidy shells" },
        { id: "oc-coral", x: 1320, y: 360, kind: "coral", label: "Polish coral" },
        { id: "oc-feed", x: 720, y: 520, kind: "feed", label: "Feed fish" },
        { id: "oc-sand", x: 600, y: 960, kind: "sand", label: "Sweep sand" }
      ],
      finds: [
        { id: "oc-f1", x: 240, y: 480 }, { id: "oc-f2", x: 1400, y: 360 },
        { id: "oc-f3", x: 640, y: 1040 }, { id: "oc-f4", x: 1280, y: 1040 },
        { id: "oc-f5", x: 800, y: 640 }
      ],
      rides: [
        { id: "oc-current", x: 720, y: 360, kind: "current", path: [{ x: 720, y: 360 }, { x: 760, y: 400 }, { x: 800, y: 360 }, { x: 760, y: 320 }] },
        { id: "oc-bubble", x: 1040, y: 760, kind: "bubble", path: [{ x: 1040, y: 760 }, { x: 1000, y: 720 }, { x: 1040, y: 760 }, { x: 1080, y: 740 }] }
      ],
      fun: [
        { id: "oc-pool", x: 520, y: 880, kind: "pool" },
        { id: "oc-chest", x: 1000, y: 760, kind: "chest" },
        { id: "oc-wand", x: 840, y: 720, kind: "wand" }
      ],
      npc: [
        { name: "Shelly", x: 480, y: 840, kind: "turtle" },
        { name: "Coral", x: 1160, y: 680, kind: "fish" },
        { name: "Bub", x: 840, y: 560, kind: "jelly" }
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
        img: "int-cottage", w: 1120, h: 682,
        rooms: [
          { name: "Living room", x: 70, y: 400, w: 470, h: 230 },
          { name: "Bedroom", x: 580, y: 400, w: 470, h: 230 }
        ],
        door: { x: 560, y: 640 }
      };
    }
    if (nRooms === 4) {
      return {
        img: "int-garden", w: 1152, h: 864,
        rooms: [
          { name: "Kitchen", x: 76, y: 251, w: 477, h: 175 },
          { name: "Living room", x: 586, y: 251, w: 488, h: 175 },
          { name: "Playroom", x: 76, y: 640, w: 477, h: 148 },
          { name: "Bedroom", x: 586, y: 640, w: 488, h: 148 }
        ],
        door: { x: 575, y: 780 }
      };
    }
    return {
      img: "int-manor", w: 1102, h: 808,
      rooms: [
        { name: "Library", x: 40, y: 348, w: 320, h: 78 },
        { name: "Living room", x: 380, y: 348, w: 330, h: 78 },
        { name: "Kitchen", x: 730, y: 348, w: 330, h: 78 },
        { name: "Playroom", x: 40, y: 628, w: 320, h: 84 },
        { name: "Bedroom", x: 380, y: 628, w: 330, h: 84 },
        { name: "Bath", x: 730, y: 628, w: 330, h: 84 }
      ],
      door: { x: 550, y: 700 }
    };
  }

  function roomAt(lay, x, y) {
    for (var i = 0; i < lay.rooms.length; i++) {
      var r = lay.rooms[i];
      if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return r;
    }
    return null;
  }
  function clampToRooms(lay, x, y) {
    if (roomAt(lay, x, y)) return { x: x, y: y };
    var best = null, bestD = 1e9;
    lay.rooms.forEach(function (r) {
      var cx = Math.max(r.x + 16, Math.min(r.x + r.w - 16, x));
      var cy = Math.max(r.y + 16, Math.min(r.y + r.h - 16, y));
      var d = (cx - x) * (cx - x) + (cy - y) * (cy - y);
      if (d < bestD) { bestD = d; best = { x: cx, y: cy }; }
    });
    return best || { x: lay.door.x, y: lay.door.y - 40 };
  }

  function seedFurniture() {
    if (save.seededFurn) return;
    var cottage = [
      { id: "rug", x: 280, y: 590 }, { id: "sofa", x: 210, y: 545 }, { id: "table", x: 340, y: 575 }, { id: "lamp", x: 455, y: 530 },
      { id: "plant", x: 125, y: 575 }, { id: "rug", x: 790, y: 590 }, { id: "bed", x: 800, y: 555 }, { id: "shelf", x: 970, y: 530 }
    ];
    var garden = [
      { id: "rug", x: 280, y: 390 }, { id: "table", x: 250, y: 376 }, { id: "plant", x: 434, y: 371 },
      { id: "rug", x: 820, y: 390 }, { id: "sofa", x: 803, y: 376 }, { id: "lamp", x: 976, y: 365 },
      { id: "rug", x: 280, y: 748 }, { id: "chest", x: 239, y: 730 }, { id: "piano", x: 430, y: 718 },
      { id: "rug", x: 820, y: 748 }, { id: "bed", x: 868, y: 734 }
    ];
    var manor = [
      { id: "rug", x: 180, y: 420 }, { id: "shelf", x: 145, y: 408 }, { id: "plant", x: 255, y: 418 },
      { id: "rug", x: 530, y: 420 }, { id: "sofa", x: 500, y: 412 }, { id: "lamp", x: 625, y: 400 },
      { id: "rug", x: 880, y: 420 }, { id: "table", x: 860, y: 412 }, { id: "plant", x: 975, y: 418 },
      { id: "rug", x: 180, y: 692 }, { id: "chest", x: 145, y: 680 }, { id: "lamp", x: 255, y: 672 },
      { id: "rug", x: 530, y: 692 }, { id: "bed", x: 500, y: 678 }, { id: "lamp", x: 625, y: 672 },
      { id: "rug", x: 880, y: 692 }, { id: "tub", x: 860, y: 680 }, { id: "plant", x: 975, y: 672 }
    ];
    var seeds = {};
    ["land", "sky", "ocean"].forEach(function (w) {
      seeds[w + "-0"] = cottage;
      seeds[w + "-1"] = garden;
      seeds[w + "-2"] = manor;
    });
    Object.keys(seeds).forEach(function (k) {
      if (!save.furniture[k] || !save.furniture[k].length) {
        save.furniture[k] = seeds[k].map(function (it, i) {
          return { uid: "seed-" + k + "-" + i, id: it.id, x: it.x, y: it.y };
        });
      }
    });
    save.seededFurn = true;
    save.gardenLayout = 2;
    save.layoutRev = 5;
    persist();
  }

  function migrateGardenLayout() {
    if (save.gardenLayout === 2) return;
    var sx = 1152 / 1062, sy = 864 / 792;
    ["land", "sky", "ocean"].forEach(function (w) {
      var list = save.furniture[w + "-1"];
      if (!list) return;
      list.forEach(function (it) {
        if (it.x <= 1062 && it.y <= 792) {
          it.x = Math.round(it.x * sx);
          it.y = Math.round(it.y * sy);
        }
      });
    });
    save.gardenLayout = 2;
    persist();
  }

  function liftFurnitureOntoFloors() {
    ["land", "sky", "ocean"].forEach(function (w) {
      var garden = save.furniture[w + "-1"];
      if (garden) garden.forEach(function (it) {
        if (it.y > 752) it.y -= 12;
      });
      var manor = save.furniture[w + "-2"];
      if (manor) manor.forEach(function (it) {
        if (it.y > 700) it.y -= 36;
      });
    });
  }

  function migrateIllustratedSave() {
    if (save.layoutRev === 5) {
      migrateGardenLayout();
      return;
    }
    if (save.layoutRev === 4) {
      migrateGardenLayout();
      liftFurnitureOntoFloors();
      save.layoutRev = 5;
      persist();
      return;
    }
    if (save.layoutRev === 3) {
      migrateGardenLayout();
      addMissingRugs();
      liftFurnitureOntoFloors();
      save.layoutRev = 5;
      persist();
      return;
    }
    // Earlier rooms used different sizes, so old furniture spots no longer fit.
    save.furniture = {};
    save.seededFurn = false;
    save.gardenLayout = 2;
    save.layoutRev = 5;
    persist();
  }

  function addMissingRugs() {
    var rugs = {
      0: [{ x: 280, y: 590 }, { x: 790, y: 590 }],
      1: [{ x: 280, y: 390 }, { x: 820, y: 390 }, { x: 280, y: 748 }, { x: 820, y: 748 }],
      2: [{ x: 180, y: 420 }, { x: 530, y: 420 }, { x: 880, y: 420 }, { x: 180, y: 692 }, { x: 530, y: 692 }, { x: 880, y: 692 }]
    };
    ["land", "sky", "ocean"].forEach(function (w) {
      for (var hi = 0; hi < 3; hi++) {
        var key = w + "-" + hi;
        var list = save.furniture[key];
        if (!list || !list.length) continue;
        if (list.some(function (it) { return it.id === "rug"; })) continue;
        rugs[hi].forEach(function (spot, i) {
          list.unshift({ uid: "rug-" + key + "-" + i, id: "rug", x: spot.x, y: spot.y });
        });
      }
    });
  }

  function hexRgb(hex) {
    return [parseInt(hex.slice(1, 3), 16), parseInt(hex.slice(3, 5), 16), parseInt(hex.slice(5, 7), 16)];
  }

  var AVATAR_LM = {
    "outfit-dress": [58.8, 86.2, 34.4],
    "outfit-overalls": [61.1, 78.6, 36.5],
    "outfit-hoodie": [61.5, 70.7, 36.5],
    "outfit-raincoat": [100.5, 59.4, 37.1],
    "outfit-sailor": [62.0, 59.0, 36.5],
    "outfit-garden": [77.6, 89.4, 41.9],
    "hair-bob": [77.3, 107.3, 53.7],
    "hair-pigtails": [99.3, 105.7, 52.2],
    "hair-long": [66.5, 87.9, 42.3],
    "hair-curly": [90.8, 98.6, 45.4],
    "hair-bun": [56.5, 113.8, 48.3],
    "hair-short": [72.6, 109.6, 51.7],
    "face-smile": [62.9, 94.7, 46.0],
    "face-grin": [71.7, 93.8, 43.4],
    "face-wink": [76.0, 96.0, 52.0],
    "face-calm": [75.1, 95.4, 50.8]
  };
  var NECK_Y = { dress: 128, overalls: 118, hoodie: 108, raincoat: 100, sailor: 100, garden: 136 };
  // Skin on outfit sprites is only the neck, arms, hands and legs. Boxes keep dress fabric out of the recolor.
  var OUTFIT_LIMBS = {
    dress: [[40, 116, 90, 145], [0, 150, 38, 255], [98, 150, 137, 255], [30, 248, 110, 340]],
    overalls: [[36, 100, 90, 130], [0, 190, 30, 250], [108, 190, 145, 250], [20, 285, 125, 340]],
    hoodie: [[40, 96, 100, 130], [0, 270, 146, 340]],
    raincoat: [[70, 86, 130, 120], [0, 145, 50, 230], [145, 190, 187, 240], [60, 235, 160, 340]],
    sailor: [[40, 86, 100, 125], [0, 145, 36, 230], [104, 145, 143, 230], [28, 235, 120, 340]],
    garden: [[50, 118, 120, 155], [0, 150, 36, 248], [132, 150, 178, 248], [0, 236, 22, 272], [140, 236, 178, 272], [30, 286, 150, 331]]
  };
  function inLimb(outfit, x, y) {
    var boxes = OUTFIT_LIMBS[outfit] || [];
    for (var i = 0; i < boxes.length; i++) {
      var b = boxes[i];
      if (x >= b[0] && x <= b[2] && y >= b[1] && y <= b[3]) return true;
    }
    return false;
  }
  var pixCache = {};
  var maskCache = {};
  var partCache = {};

  function spritePixels(key) {
    if (pixCache[key]) return pixCache[key];
    var img = IMG[key];
    if (!img || !img.width) return null;
    var c = document.createElement("canvas");
    c.width = img.naturalWidth || img.width;
    c.height = img.naturalHeight || img.height;
    var g = c.getContext("2d");
    g.drawImage(img, 0, 0);
    var id = g.getImageData(0, 0, c.width, c.height);
    pixCache[key] = { w: c.width, h: c.height, data: id.data };
    return pixCache[key];
  }
  function pxAt(sp, x, y) {
    var i = (y * sp.w + x) * 4;
    return [sp.data[i], sp.data[i + 1], sp.data[i + 2], sp.data[i + 3]];
  }
  function isPink(r, g, b) {
    return r > 165 && b + 2 >= g && b > 95 && r > g + 18 && g < 210 && (r - b) < 150;
  }
  function isYellow(r, g, b) {
    return r > 170 && g > 178 && b < 110 && g > b + 90 && (r - g) < 70;
  }
  function isBlue(r, g, b) {
    return b > r + 10 && b > g + 2 && b > 60;
  }
  function isPurple(r, g, b) {
    return b > 80 && r > 60 && b > g + 14 && r > g + 4 && Math.abs(r - b) < 90;
  }
  function isWhite(r, g, b) {
    return r > 220 && g > 210 && b > 205 && Math.abs(r - g) < 28 && Math.abs(g - b) < 26;
  }
  function isCream(r, g, b) {
    var mn = Math.min(r, g, b), mx = Math.max(r, g, b);
    return mn > 188 && (mx - mn) < 42 && r > 200;
  }
  function isGreen(r, g, b) {
    return g > r + 6 && g > b + 6 && g > 60;
  }
  function isBlack(r, g, b) {
    return r < 48 && g < 48 && b < 48;
  }
  function isCloth(r, g, b) {
    return isPink(r, g, b) || isYellow(r, g, b) || isBlue(r, g, b) || isPurple(r, g, b) || isWhite(r, g, b) || isCream(r, g, b) || isGreen(r, g, b) || isBlack(r, g, b);
  }
  function isSkin(r, g, b, a) {
    if (a < 40 || isCloth(r, g, b)) return false;
    if (r < 150 || g < 100 || b < 100) return false;
    if (r < g + 6 || g < b + 8) return false;
    if (r - b < 28 || r - b > 160) return false;
    if (g - b > 90 || g > 248) return false;
    return true;
  }
  function isHairHighlight(r, g, b, a) {
    if (a < 30) return false;
    // Golden curl highlights are yellower than cloth, and isYellow was dropping them.
    return r > 175 && g > 125 && g < 200 && b < 125 && (r - g) >= 52 && (g - b) > 40 && (r - b) > 80;
  }
  function isBlush(r, g, b, a) {
    if (a < 40 || isCloth(r, g, b)) return false;
    return r > 185 && g > 100 && g < 190 && b > 100 && r > g + 16 && b + 6 >= g && (r - b) < 110;
  }
  function isBow(r, g, b, a) {
    return a > 40 && r > 175 && b > 115 && g < 175 && b > g - 2 && r > g + 20;
  }
  function isHairColor(r, g, b, a) {
    if (a < 30) return false;
    if (isSkin(r, g, b, a) || isBlush(r, g, b, a) || isBow(r, g, b, a) || isCloth(r, g, b)) return false;
    if (r > 245 && g > 240 && b > 230) return false;
    if (b >= 108) return false;
    var brown = r >= 28 && r + 8 >= g && g + 12 >= b && (r - b) > 8 && g < 200;
    var gold = r > 140 && g > 85 && b < 108 && r > g + 4 && g > b + 18 && (r - b) > 40;
    return brown || gold;
  }
  function isFeature(r, g, b, a) {
    if (a < 40) return false;
    if (r < 110 && g < 90 && b < 80 && (r + g + b) < 240) return true;
    if (r > 230 && g > 220 && b > 200 && a > 80) return true;
    return false;
  }
  function isCostumeFill(r, g, b, a) {
    if (a < 30 || isSkin(r, g, b, a) || isHairColor(r, g, b, a) || isFeature(r, g, b, a) || isBlush(r, g, b, a)) return false;
    return isPink(r, g, b) || isYellow(r, g, b) || isBlue(r, g, b) || isPurple(r, g, b) || isWhite(r, g, b) || isCream(r, g, b) || isGreen(r, g, b) || isBow(r, g, b, a);
  }

  function flood(ok, w, h, seeds) {
    var out = new Uint8Array(w * h);
    var stack = [];
    for (var s = 0; s < seeds.length; s++) {
      var sx = seeds[s][0], sy = seeds[s][1];
      if (sx < 0 || sy < 0 || sx >= w || sy >= h) continue;
      var si = sy * w + sx;
      if (ok[si] && !out[si]) { out[si] = 1; stack.push(si); }
    }
    while (stack.length) {
      var i = stack.pop();
      var y = (i / w) | 0;
      var x = i - y * w;
      var nbs = [i - w, i + w, i - 1, i + 1];
      var nx = [x, x, x - 1, x + 1];
      var ny = [y - 1, y + 1, y, y];
      for (var k = 0; k < 4; k++) {
        if (nx[k] < 0 || ny[k] < 0 || nx[k] >= w || ny[k] >= h) continue;
        var ni = nbs[k];
        if (ok[ni] && !out[ni]) { out[ni] = 1; stack.push(ni); }
      }
    }
    return out;
  }
  function dilate(mask, w, h, n) {
    var cur = mask;
    for (var step = 0; step < n; step++) {
      var next = new Uint8Array(w * h);
      for (var y = 0; y < h; y++) {
        for (var x = 0; x < w; x++) {
          var on = 0;
          for (var dy = -1; dy <= 1 && !on; dy++) {
            var yy = y + dy;
            if (yy < 0 || yy >= h) continue;
            for (var dx = -1; dx <= 1; dx++) {
              var xx = x + dx;
              if (xx < 0 || xx >= w) continue;
              if (cur[yy * w + xx]) { on = 1; break; }
            }
          }
          next[y * w + x] = on;
        }
      }
      cur = next;
    }
    return cur;
  }
  function findSeed(sp, pred, x0, y0, radius) {
    for (var rad = 0; rad <= radius; rad++) {
      for (var y = Math.max(0, y0 - rad); y <= Math.min(sp.h - 1, y0 + rad); y++) {
        for (var x = Math.max(0, x0 - rad); x <= Math.min(sp.w - 1, x0 + rad); x++) {
          if (Math.max(Math.abs(x - x0), Math.abs(y - y0)) !== rad) continue;
          var p = pxAt(sp, x, y);
          if (pred(p[0], p[1], p[2], p[3])) return [x, y];
        }
      }
    }
    return null;
  }
  function andMask(a, b) {
    var out = new Uint8Array(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] && b[i] ? 1 : 0;
    return out;
  }
  function orMask(a, b) {
    var out = new Uint8Array(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] || b[i] ? 1 : 0;
    return out;
  }
  function notMask(a) {
    var out = new Uint8Array(a.length);
    for (var i = 0; i < a.length; i++) out[i] = a[i] ? 0 : 1;
    return out;
  }

  function hairMasks(key) {
    var cacheKey = "hm|" + key;
    if (maskCache[cacheKey]) return maskCache[cacheKey];
    var sp = spritePixels(key);
    var lm = AVATAR_LM[key];
    if (!sp || !lm) return null;
    var w = sp.w, h = sp.h, n = w * h;
    var mx = lm[0], my = lm[1], dist = lm[2];
    var skinOk = new Uint8Array(n);
    var hairOk = new Uint8Array(n);
    var x, y, i, p;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        i = y * w + x;
        p = pxAt(sp, x, y);
        if (isSkin(p[0], p[1], p[2], p[3]) || isBlush(p[0], p[1], p[2], p[3])) skinOk[i] = 1;
        if (isHairColor(p[0], p[1], p[2], p[3]) || isHairHighlight(p[0], p[1], p[2], p[3])) hairOk[i] = 1;
      }
    }
    var seeds = [];
    var offs = [[0, dist * 0.55], [-dist * 0.28, dist * 0.35], [dist * 0.28, dist * 0.35], [0, -dist * 0.15]];
    for (var o = 0; o < offs.length; o++) {
      var seed = findSeed(sp, isSkin, Math.round(mx + offs[o][0]), Math.round(my + offs[o][1]), 16);
      if (seed) seeds.push(seed);
    }
    seed = findSeed(sp, isSkin, Math.round(mx), Math.round(my + dist * 1.15), 20);
    if (seed) seeds.push(seed);
    var skin = flood(skinOk, w, h, seeds);
    skin = orMask(skin, andMask(dilate(skin, w, h, 1), skinOk));

    var hairSeeds = [];
    var hoffs = [[0, -dist * 0.85], [-dist * 0.7, -dist * 0.2], [dist * 0.7, -dist * 0.2], [-dist * 0.95, dist * 0.4], [dist * 0.95, dist * 0.4]];
    for (o = 0; o < hoffs.length; o++) {
      seed = findSeed(sp, isHairColor, Math.round(mx + hoffs[o][0]), Math.round(my + hoffs[o][1]), 22);
      if (seed) hairSeeds.push(seed);
    }
    var hair = flood(andMask(hairOk, notMask(skin)), w, h, hairSeeds);
    var outline = new Uint8Array(n);
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        i = y * w + x;
        p = pxAt(sp, x, y);
        if (p[3] > 40 && p[0] < 70 && p[1] < 55 && p[2] < 48 && !skin[i]) outline[i] = 1;
      }
    }
    hair = orMask(hair, andMask(dilate(hair, w, h, 1), outline));
    hair = orMask(hair, andMask(andMask(dilate(hair, w, h, 1), hairOk), notMask(skin)));
    var feature = new Uint8Array(n);
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        var left = ((x - (mx - dist / 2)) * (x - (mx - dist / 2))) / ((dist * 0.28) * (dist * 0.28)) + ((y - my) * (y - my)) / ((dist * 0.32) * (dist * 0.32)) <= 1;
        var right = ((x - (mx + dist / 2)) * (x - (mx + dist / 2))) / ((dist * 0.28) * (dist * 0.28)) + ((y - my) * (y - my)) / ((dist * 0.32) * (dist * 0.32)) <= 1;
        if (!left && !right) continue;
        p = pxAt(sp, x, y);
        if (isFeature(p[0], p[1], p[2], p[3])) feature[y * w + x] = 1;
      }
    }
    hair = andMask(hair, notMask(feature));
    skin = andMask(andMask(skin, notMask(feature)), notMask(hair));
    maskCache[cacheKey] = { skin: skin, hair: hair, feature: feature, w: w, h: h };
    return maskCache[cacheKey];
  }

  function outfitMasks(outfit) {
    var cacheKey = "om|" + outfit;
    if (maskCache[cacheKey]) return maskCache[cacheKey];
    var sp = spritePixels("outfit-" + outfit);
    var lm = AVATAR_LM["outfit-" + outfit];
    if (!sp || !lm) return null;
    var w = sp.w, h = sp.h, n = w * h;
    var mx = lm[0], dist = lm[2];
    var neck = NECK_Y[outfit];
    var skinOk = new Uint8Array(n);
    var x, y, i, p;
    for (y = 0; y < h; y++) {
      for (x = 0; x < w; x++) {
        p = pxAt(sp, x, y);
        if (inLimb(outfit, x, y) && isSkin(p[0], p[1], p[2], p[3])) skinOk[y * w + x] = 1;
      }
    }
    var seeds = [];
    var legTop = Math.floor(h * 0.72);
    for (y = neck; y < legTop; y++) {
      var found = false;
      for (x = 0; x < Math.floor(w * 0.28); x++) {
        if (skinOk[y * w + x]) { seeds.push([x, y]); found = true; break; }
      }
      for (x = Math.floor(w * 0.72); x < w; x++) {
        if (skinOk[y * w + x]) { seeds.push([x, y]); break; }
      }
      if (found) { /* seeds already recorded */ }
    }
    for (y = legTop; y < h - 2; y++) {
      var xs = [];
      for (x = 0; x < w; x++) if (skinOk[y * w + x]) xs.push(x);
      if (xs.length) {
        seeds.push([xs[0], y]);
        seeds.push([xs[xs.length - 1], y]);
      }
    }
    var neckSeed = findSeed(sp, isSkin, Math.round(mx), neck - 4, 14);
    if (neckSeed) seeds.push(neckSeed);
    for (y = Math.max(0, neck - 10); y < Math.min(h, neck + 8); y++) {
      for (x = 0; x < w; x++) if (skinOk[y * w + x]) seeds.push([x, y]);
    }
    var skin = flood(skinOk, w, h, seeds);
    skin = orMask(skin, andMask(dilate(skin, w, h, 1), skinOk));
    for (y = 0; y < Math.max(0, neck - 8); y++) {
      for (x = 0; x < w; x++) skin[y * w + x] = 0;
    }
    var x0 = Math.max(0, Math.floor(mx - dist * 0.45));
    var x1 = Math.min(w - 1, Math.ceil(mx + dist * 0.45));
    for (y = Math.max(0, neck - 10); y < Math.min(h, neck + 8); y++) {
      for (x = x0; x <= x1; x++) if (skinOk[y * w + x]) skin[y * w + x] = 1;
    }

    var keep = new Uint8Array(n);
    var yKeep = Math.min(h, neck + 6);
    for (y = 0; y < yKeep; y++) {
      for (x = 0; x < w; x++) {
        p = pxAt(sp, x, y);
        if (isCostumeFill(p[0], p[1], p[2], p[3])) keep[y * w + x] = 1;
      }
    }
    var outline = new Uint8Array(n);
    var yOut = Math.min(h, neck + 8);
    for (y = 0; y < yOut; y++) {
      for (x = 0; x < w; x++) {
        p = pxAt(sp, x, y);
        if (p[3] > 40 && p[0] < 90 && p[1] < 78 && p[2] < 68 && !isHairColor(p[0], p[1], p[2], p[3])) outline[y * w + x] = 1;
      }
    }
    keep = orMask(keep, andMask(dilate(keep, w, h, 2), outline));
    var head = new Uint8Array(n);
    for (y = 0; y < Math.min(h, neck); y++) {
      for (x = 0; x < w; x++) {
        i = y * w + x;
        p = pxAt(sp, x, y);
        var headPixel = isSkin(p[0], p[1], p[2], p[3]) || isBlush(p[0], p[1], p[2], p[3]) || isHairColor(p[0], p[1], p[2], p[3]) || isFeature(p[0], p[1], p[2], p[3]);
        if (headPixel || !keep[i]) head[i] = 1;
      }
    }
    maskCache[cacheKey] = { skin: skin, keep: keep, head: head, w: w, h: h };
    return maskCache[cacheKey];
  }

  function canvasFromPixels(w, h, data) {
    var c = document.createElement("canvas");
    c.width = w; c.height = h;
    c.getContext("2d").putImageData(new ImageData(data, w, h), 0, 0);
    return c;
  }
  function recolorSprite(key, mask, target, kind) {
    var sp = spritePixels(key);
    if (!sp || !mask) return null;
    var data = new Uint8ClampedArray(sp.data);
    var lum = [];
    var idx = [];
    var i, p;
    for (i = 0; i < mask.length; i++) {
      if (!mask[i]) continue;
      p = i * 4;
      if (data[p + 3] < 20) continue;
      idx.push(i);
      lum.push(data[p] * 0.35 + data[p + 1] * 0.50 + data[p + 2] * 0.15);
    }
    if (!idx.length) return canvasFromPixels(sp.w, sp.h, data);
    var sorted = lum.slice().sort(function (a, b) { return a - b; });
    var ref = sorted[(sorted.length / 2) | 0] || 1;
    for (var n = 0; n < idx.length; n++) {
      var s = Math.max(0.45, Math.min(1.45, lum[n] / ref));
      p = idx[n] * 4;
      var add = kind === "hair" ? [8, 5, 4] : [0, 0, 0];
      data[p] = Math.max(0, Math.min(255, target[0] * s + add[0]));
      data[p + 1] = Math.max(0, Math.min(255, target[1] * s + add[1]));
      data[p + 2] = Math.max(0, Math.min(255, target[2] * s + add[2]));
    }
    return canvasFromPixels(sp.w, sp.h, data);
  }
  function recolorCanvas(src, mask, target, kind) {
    var g = src.getContext("2d");
    var id = g.getImageData(0, 0, src.width, src.height);
    var data = id.data;
    var lum = [], idx = [], i, p;
    for (i = 0; i < mask.length; i++) {
      if (!mask[i]) continue;
      p = i * 4;
      if (data[p + 3] < 20) continue;
      idx.push(i);
      lum.push(data[p] * 0.35 + data[p + 1] * 0.50 + data[p + 2] * 0.15);
    }
    if (idx.length) {
      var sorted = lum.slice().sort(function (a, b) { return a - b; });
      var ref = sorted[(sorted.length / 2) | 0] || 1;
      for (var n = 0; n < idx.length; n++) {
        var s = Math.max(0.45, Math.min(1.45, lum[n] / ref));
        p = idx[n] * 4;
        var add = kind === "hair" ? [8, 5, 4] : [0, 0, 0];
        data[p] = Math.max(0, Math.min(255, target[0] * s + add[0]));
        data[p + 1] = Math.max(0, Math.min(255, target[1] * s + add[1]));
        data[p + 2] = Math.max(0, Math.min(255, target[2] * s + add[2]));
      }
    }
    var out = document.createElement("canvas");
    out.width = src.width; out.height = src.height;
    out.getContext("2d").putImageData(id, 0, 0);
    return out;
  }
  function scaleCanvas(src, nw, nh, smooth) {
    var c = document.createElement("canvas");
    c.width = Math.max(1, nw); c.height = Math.max(1, nh);
    var g = c.getContext("2d");
    g.imageSmoothingEnabled = smooth !== false;
    if (smooth !== false) g.imageSmoothingQuality = "high";
    g.drawImage(src, 0, 0, c.width, c.height);
    return c;
  }
  function maskCanvas(mask, w, h) {
    var data = new Uint8ClampedArray(w * h * 4);
    for (var i = 0; i < mask.length; i++) {
      var v = mask[i] ? 255 : 0;
      data[i * 4] = v; data[i * 4 + 1] = v; data[i * 4 + 2] = v; data[i * 4 + 3] = 255;
    }
    return canvasFromPixels(w, h, data);
  }

  function hairHeadCanvas(style, face, skinHex, hairHex) {
    var cacheKey = "head|" + style + "|" + face + "|" + skinHex + "|" + hairHex;
    if (partCache[cacheKey]) return partCache[cacheKey];
    var key = "hair-" + style;
    var masks = hairMasks(key);
    var sp = spritePixels(key);
    if (!masks || !sp) return null;
    var skin = hexRgb(skinHex), hair = hexRgb(hairHex);
    var head = recolorSprite(key, masks.skin, skin, "skin");
    head = recolorCanvas(head, masks.hair, hair, "hair");
    if (face && face !== "smile") {
      var fkey = "face-" + face;
      var fm = hairMasks(fkey);
      var fsp = spritePixels(fkey);
      if (fm && fsp) {
        var faceImg = recolorSprite(fkey, fm.skin, skin, "skin");
        var hlm = AVATAR_LM[key], flm = AVATAR_LM[fkey];
        var scale = hlm[2] / flm[2];
        var fw = Math.max(1, Math.round(fsp.w * scale));
        var fh = Math.max(1, Math.round(fsp.h * scale));
        var faceS = scaleCanvas(faceImg, fw, fh, true);
        var hairS = scaleCanvas(maskCanvas(fm.hair, fm.w, fm.h), fw, fh, false);
        var facePx = faceS.getContext("2d").getImageData(0, 0, fw, fh).data;
        var hairPx = hairS.getContext("2d").getImageData(0, 0, fw, fh).data;
        var hg = head.getContext("2d");
        var hid = hg.getImageData(0, 0, head.width, head.height);
        var dx = hlm[0] - flm[0] * scale;
        var dy = hlm[1] - flm[1] * scale;
        for (var y = 0; y < head.height; y++) {
          for (var x = 0; x < head.width; x++) {
            var nx = (x - hlm[0]) / (hlm[2] * 0.72);
            var ny = (y - (hlm[1] + hlm[2] * 0.18)) / (hlm[2] * 0.78);
            if (nx * nx + ny * ny > 1) continue;
            var sx = Math.round(x - dx), sy = Math.round(y - dy);
            if (sx < 0 || sy < 0 || sx >= fw || sy >= fh) continue;
            var fi = (sy * fw + sx) * 4;
            if (facePx[fi + 3] < 40) continue;
            if (hairPx[fi] > 127) continue;
            var hi = (y * head.width + x) * 4;
            hid.data[hi] = facePx[fi];
            hid.data[hi + 1] = facePx[fi + 1];
            hid.data[hi + 2] = facePx[fi + 2];
            hid.data[hi + 3] = facePx[fi + 3];
          }
        }
        hg.putImageData(hid, 0, 0);
      }
    }
    partCache[cacheKey] = head;
    return head;
  }

  function outfitBodyCanvas(outfit, skinHex) {
    var cacheKey = "body|" + outfit + "|" + skinHex;
    if (partCache[cacheKey]) return partCache[cacheKey];
    var masks = outfitMasks(outfit);
    var sp = spritePixels("outfit-" + outfit);
    if (!masks || !sp) return null;
    var body = recolorSprite("outfit-" + outfit, masks.skin, hexRgb(skinHex), "skin");
    var g = body.getContext("2d");
    var id = g.getImageData(0, 0, body.width, body.height);
    var neck = NECK_Y[outfit];
    var costume = document.createElement("canvas");
    costume.width = body.width; costume.height = body.height;
    var cg = costume.getContext("2d");
    var cid = cg.createImageData(body.width, body.height);
    for (var y = 0; y < Math.min(body.height, neck); y++) {
      for (var x = 0; x < body.width; x++) {
        var i = y * body.width + x;
        var p = i * 4;
        if (masks.keep[i] && !masks.head[i]) {
          cid.data[p] = id.data[p];
          cid.data[p + 1] = id.data[p + 1];
          cid.data[p + 2] = id.data[p + 2];
          cid.data[p + 3] = id.data[p + 3];
        }
        if (masks.head[i]) {
          id.data[p] = 0; id.data[p + 1] = 0; id.data[p + 2] = 0; id.data[p + 3] = 0;
        }
      }
    }
    g.putImageData(id, 0, 0);
    cg.putImageData(cid, 0, 0);
    partCache[cacheKey] = { cut: body, costume: costume, w: body.width, h: body.height };
    return partCache[cacheKey];
  }

  function getAvatarComposite(av) {
    var outfit = (OUTFITS[av.outfit] || OUTFITS[0]).id;
    var style = HAIR_STYLES[av.hairStyle] || HAIR_STYLES[0];
    var face = FACES[av.face] || FACES[0];
    var skinHex = SKINS[av.skin] || SKINS[0];
    var hairHex = HAIR_COLS[av.hairColor] || HAIR_COLS[0];
    var cacheKey = "comp|" + outfit + "|" + style + "|" + face + "|" + skinHex + "|" + hairHex;
    if (tintCache[cacheKey]) return tintCache[cacheKey];
    var body = outfitBodyCanvas(outfit, skinHex);
    var head = hairHeadCanvas(style, face, skinHex, hairHex);
    if (!body || !head) return null;
    var hlm = AVATAR_LM["hair-" + style];
    var olm = AVATAR_LM["outfit-" + outfit];
    var scale = olm[2] / hlm[2];
    var hw = Math.max(1, Math.round(head.width * scale));
    var hh = Math.max(1, Math.round(head.height * scale));
    var scaled = scaleCanvas(head, hw, hh, true);
    var smx = hlm[0] * scale, smy = hlm[1] * scale;
    var dx = olm[0] - smx;
    var dy = olm[1] - smy;
    var ox = Math.max(0, Math.ceil(-dx));
    var oy = Math.max(0, Math.ceil(-dy));
    var cw = Math.max(body.w, Math.ceil(dx + hw)) + ox;
    var ch = Math.max(body.h, Math.ceil(dy + hh)) + oy;
    var c = document.createElement("canvas");
    c.width = cw; c.height = ch;
    var g = c.getContext("2d");
    g.imageSmoothingEnabled = true;
    g.drawImage(scaled, ox + dx, oy + dy);
    g.drawImage(body.cut, ox, oy);
    var neckCut = Math.round(smy + hlm[2] * scale * 0.95);
    g.save();
    g.beginPath();
    g.rect(0, 0, cw, oy + dy + neckCut);
    g.clip();
    g.drawImage(scaled, ox + dx, oy + dy);
    g.restore();
    g.drawImage(body.costume, ox, oy);
    var result = {
      canvas: c,
      bodyW: body.w,
      bodyH: body.h,
      ox: ox,
      oy: oy,
      eyeX: ox + olm[0],
      eyeY: oy + olm[1],
      eyeDist: olm[2]
    };
    tintCache[cacheKey] = result;
    return result;
  }

  function hairThumb(style, av) {
    return hairHeadCanvas(style, "smile", SKINS[av.skin] || SKINS[0], HAIR_COLS[av.hairColor] || HAIR_COLS[0]);
  }
  function faceThumb(face, av) {
    var key = "face-" + face;
    var masks = hairMasks(key);
    if (!masks) return null;
    var cacheKey = "faceThumb|" + face + "|" + (SKINS[av.skin] || SKINS[0]);
    if (partCache[cacheKey]) return partCache[cacheKey];
    var img = recolorSprite(key, masks.skin, hexRgb(SKINS[av.skin] || SKINS[0]), "skin");
    partCache[cacheKey] = img;
    return img;
  }
  function outfitThumb(outfit, av) {
    var masks = outfitMasks(outfit);
    if (!masks) return null;
    var cacheKey = "outfitThumb|" + outfit + "|" + (SKINS[av.skin] || SKINS[0]);
    if (partCache[cacheKey]) return partCache[cacheKey];
    var img = recolorSprite("outfit-" + outfit, masks.skin, hexRgb(SKINS[av.skin] || SKINS[0]), "skin");
    partCache[cacheKey] = img;
    return img;
  }

  function drawAcc(c, key, x, y, h) {
    var img = IMG[key];
    if (!img || !img.width) return;
    drawSprite(c, img, x, y, h, "center");
  }

  function drawSprite(c, img, x, y, h, anchor) {
    if (!img || !img.width) return;
    var s = h / img.height;
    var w = img.width * s;
    var dx = anchor === "center" ? x - w / 2 : x - w / 2;
    var dy = anchor === "feet" ? y - h : y - h / 2;
    c.drawImage(img, dx, dy, w, h);
  }

  function labelPlate(c, text, x, y) {
    c.font = "700 15px " + FONT;
    c.textAlign = "center";
    c.textBaseline = "middle";
    var tw = c.measureText(text).width;
    var w = tw + 16, h = 22;
    c.fillStyle = "#fff8ee";
    c.strokeStyle = "#6b3a1f";
    c.lineWidth = 2;
    roundRect(c, x - w / 2, y - h / 2, w, h, 10);
    c.fill();
    c.stroke();
    c.fillStyle = "#3a2a22";
    c.fillText(text, x, y + 1);
  }
  function roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y);
    c.arcTo(x + w, y, x + w, y + h, r);
    c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r);
    c.arcTo(x, y, x + w, y, r);
    c.closePath();
  }

  function drawAvatar(c, x, y, av, face, walk, scale) {
    scale = scale || 1;
    var outfitId = (OUTFITS[av.outfit] || OUTFITS[0]).id;
    var comp = getAvatarComposite(av);
    if (!comp) return;
    var bob = Math.sin(walk) * 2.2;
    var dispH = 118 * scale;
    var s = dispH / comp.bodyH;
    var eyeX = (comp.eyeX - comp.ox - comp.bodyW / 2) * s;
    var eyeY = (comp.eyeY - comp.oy - comp.bodyH) * s;
    var eyeD = comp.eyeDist * s;
    c.save();
    c.translate(x, y + bob);
    c.scale(face < 0 ? -1 : 1, 1);
    c.fillStyle = "rgba(40,24,16,.18)";
    c.beginPath();
    c.ellipse(0, 2, 24 * scale, 7 * scale, 0, 0, Math.PI * 2);
    c.fill();
    if (save.shop.indexOf("wings") >= 0) drawAcc(c, "acc-wings", 0, -58 * scale, 52 * scale);
    var shoeCut = SHOE_CUT[outfitId] || 0.13;
    var drawX = -(comp.ox + comp.bodyW / 2) * s;
    var drawY = -(comp.oy + comp.bodyH) * s;
    var clipTop = Math.min(drawY, -dispH) - 4;
    var clipBot = -dispH * shoeCut;
    c.save();
    c.beginPath();
    c.rect(drawX - 8, clipTop, comp.canvas.width * s + 16, clipBot - clipTop);
    c.clip();
    c.drawImage(comp.canvas, drawX, drawY, comp.canvas.width * s, comp.canvas.height * s);
    c.restore();
    var shoe = SHOES[av.shoes] || SHOES[0];
    var shoeImg = IMG["shoe-" + shoe.id];
    if (shoeImg && shoeImg.width) {
      var shoeH = (shoe.id === "boots" ? 30 : 22) * scale;
      drawSprite(c, shoeImg, 0, 1 * scale, shoeH, "feet");
    }
    var extras = save.shop;
    var glassesImg = IMG["acc-glasses"];
    if (av.acc === 1) drawAcc(c, "acc-bow", eyeX + eyeD * 0.72, eyeY - eyeD * 0.95, 26 * scale);
    if (av.acc === 2 && glassesImg && glassesImg.width) {
      var gw = eyeD * 2.15;
      var gh = gw * glassesImg.height / glassesImg.width;
      drawAcc(c, "acc-glasses", eyeX, eyeY + gh * 0.02, gh);
    }
    if (av.acc === 3) drawAcc(c, "acc-flower", eyeX + eyeD * 0.78, eyeY - eyeD * 0.85, 22 * scale);
    if (av.acc === 4) drawAcc(c, "acc-starclip", eyeX + eyeD * 0.42, eyeY - eyeD * 1.15, 18 * scale);
    if (extras.indexOf("pearl") >= 0) drawAcc(c, "acc-pearl", eyeX - eyeD * 0.55, eyeY - eyeD * 1.05, 14 * scale);
    if (extras.indexOf("sunhat") >= 0) drawAcc(c, "acc-sunhat", eyeX, eyeY - eyeD * 0.55, 34 * scale);
    if (extras.indexOf("scarf") >= 0) drawAcc(c, "acc-scarf", eyeX, eyeY + eyeD * 1.45, 28 * scale);
    c.restore();
  }

  function houseDisplayH(i) {
    var base = i === 0 ? 210 : i === 1 ? 240 : 280;
    if (H < 520) return Math.round(base * 0.82);
    return base;
  }

  function furnScale() {
    if (houseIndex === 0) return 1.62;
    if (houseIndex === 1) return 1.78;
    return 1.7;
  }

  function drawHouseExterior(c, h, unlocked, open) {
    var key = h.theme + "-" + h.i;
    var img = IMG[unlocked && open ? key + "-open" : key];
    if (!img || !img.width) return;
    var dispH = houseDisplayH(h.i);
    var sc = dispH / img.height;
    var dw = img.width * sc;
    c.save();
    if (!unlocked) c.globalAlpha = 0.62;
    c.drawImage(img, h.x - dw / 2, h.y - dispH, dw, dispH);
    c.restore();
    if (unlocked && open) {
      var door = DOORS[key];
      var dimg = IMG[key + "-door"];
      if (door && dimg && dimg.width) {
        var swing = doorSwing[worldId + "-door-" + h.i] || 0;
        // Hinge on the left jamb and swing the panel outward so the doorway stays clear.
        var dx = h.x - dw / 2 + door.x * (dispH / door.imgH);
        var dy = h.y - dispH + door.y * (dispH / door.imgH);
        var dwid = door.w * (dispH / door.imgH);
        var dh = door.h * (dispH / door.imgH);
        c.save();
        if (swing < 0.04) {
          c.drawImage(dimg, dx, dy, dwid, dh);
        } else {
          // Swing the panel out on the left hinge. Keep it wide enough to read, and leave the doorway clear.
          var wide = 0.72 + (1 - swing) * 0.28;
          var tilt = swing * dh * 0.04;
          c.translate(dx, dy);
          c.transform(-wide, tilt / Math.max(1, dwid), 0, 1, 0, 0);
          c.drawImage(dimg, 0, 0, dwid, dh);
        }
        c.restore();
      }
    }
  }

  function drawChore(c, ch) {
    if (!choreReady(ch.id)) return;
    var img = IMG[CHORE_PROP[ch.kind]];
    var bob = Math.sin(time * 3 + ch.x) * 2;
    drawSprite(c, img, ch.x, ch.y + bob, ch.kind === "poop" ? 46 : 52, "feet");
  }

  function drawFind(c, f, world) {
    if (save.collected[world].indexOf(f.id) >= 0) return;
    var bob = Math.sin(time * 3 + f.x) * 3;
    var img = world === "ocean" ? IMG["p-16"] : world === "sky" ? IMG["p-12"] : IMG["p-07"];
    drawSprite(c, img, f.x, f.y + bob, 28, "center");
  }

  function drawNpc(c, n) {
    var img = IMG["pet-" + n.kind];
    var bob = Math.sin(time * 2 + n.t) * 2;
    drawSprite(c, img, n.x, n.y + bob, 64, "feet");
  }

  function drawFun(c, f) {
    drawSprite(c, IMG[FUN_PROP[f.kind]], f.x, f.y, 58, "feet");
  }
  function drawRide(c, r) {
    drawSprite(c, IMG[RIDE_PROP[r.kind]], r.x, r.y, 62, "feet");
  }

  function drawFurniture(c, item, selected) {
    var def = FURNITURE.filter(function (f) { return f.id === item.id; })[0];
    var img = IMG["furn-" + item.id];
    if (!def || !img) return;
    var x = item.x, y = item.y;
    var sc = furnScale();
    var fw = def.w * sc, fh = def.h * sc;
    c.save();
    if (item.id === "rug") c.globalAlpha = 0.96;
    drawSprite(c, img, x, y + fh * 0.28, fh, "feet");
    if (item.id === "lamp" && lampOn[item.uid]) {
      c.fillStyle = "rgba(255, 226, 122, .28)";
      c.beginPath(); c.ellipse(x, y - 10, 34, 18, 0, 0, Math.PI * 2); c.fill();
    }
    if (selected) {
      c.strokeStyle = "#c45a28"; c.lineWidth = 3;
      roundRect(c, x - fw / 2 - 4, y - fh / 2 - 8, fw + 8, fh + 12, 10);
      c.stroke();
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
    migrateIllustratedSave();
    seedFurniture();
    var lay = interiorLayout(HOUSE_ROOMS[i]);
    var spot = clampToRooms(lay, lay.door.x - 36, lay.door.y - 22);
    player.x = spot.x; player.y = spot.y;
    player.tx = player.x; player.ty = player.y;
    document.getElementById("furnBtn").classList.remove("hidden");
    document.getElementById("roomBar").classList.remove("hidden");
    document.getElementById("stage").classList.add("indoors");
  }
  function leaveHouse() {
    scene = "world";
    var h = WORLDS[worldId].houses[houseIndex];
    player.x = h.x; player.y = h.y + 36;
    player.tx = player.x; player.ty = player.y;
    document.getElementById("furnPanel").classList.remove("on");
    document.getElementById("furnBtn").classList.add("hidden");
    document.getElementById("roomBar").classList.add("hidden");
    document.getElementById("stage").classList.remove("indoors");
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
    document.getElementById("starCount").textContent = "Stars " + save.points;
    var need = document.getElementById("needLine");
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
    var mute = document.getElementById("muteBtn");
    mute.querySelector(".snd-on").classList.toggle("hidden", muted);
    mute.querySelector(".snd-off").classList.toggle("hidden", !muted);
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
      if (dist(p.x, p.y, lay.door.x, lay.door.y) < 46) { leaveHouse(); return; }
      var list = furnList(houseIndex);
      if (movingFurn) {
        var moved = clampToRooms(lay, p.x, p.y);
        movingFurn.x = moved.x; movingFurn.y = moved.y; persist(); movingFurn = null; toast("Moved"); return;
      }
      if (selectedFurn) {
        var placed = clampToRooms(lay, p.x, p.y);
        list.push({ uid: "f" + Date.now(), id: selectedFurn, x: placed.x, y: placed.y });
        persist(); grantBadge("decor"); toast("Placed " + selectedFurn); selectedFurn = null; return;
      }
      for (var i = list.length - 1; i >= 0; i--) {
        var it = list[i];
        var def = FURNITURE.filter(function (f) { return f.id === it.id; })[0];
        var fsc = furnScale();
        if (def && Math.abs(p.x - it.x) < def.w * fsc / 2 + 16 && Math.abs(p.y - it.y) < def.h * fsc / 2 + 16) {
          movingFurn = it;
          interactFurn(it);
          return;
        }
      }
      var walk = clampToRooms(lay, p.x, p.y);
      player.tx = walk.x; player.ty = walk.y;
      return;
    }
    var wld = WORLDS[worldId];
    for (var h = 0; h < wld.houses.length; h++) {
      var hs = wld.houses[h];
      var hh = houseDisplayH(hs.i);
      if (Math.abs(p.x - hs.x) < hh * 0.42 && p.y < hs.y + 24 && p.y > hs.y - hh) {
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
      if (dist(p.x, p.y, wld.rides[r].x, wld.rides[r].y) < 42) { startRide(wld.rides[r]); return; }
    }
    for (var n = 0; n < npcs.length; n++) {
      if (dist(p.x, p.y, npcs[n].x, npcs[n].y) < 36) {
        grantBadge("friend"); toast(npcs[n].name + " waves hello!"); burst(npcs[n].x, npcs[n].y, "#fff"); return;
      }
    }
    for (var u = 0; u < wld.fun.length; u++) {
      if (dist(p.x, p.y, wld.fun[u].x, wld.fun[u].y) < 36) {
        toast("Yay!"); burst(wld.fun[u].x, wld.fun[u].y, "#ffe27a"); sfx("collect"); return;
      }
    }
    player.tx = Math.max(30, Math.min(wld.w - 30, p.x));
    player.ty = Math.max(40, Math.min(wld.h - 30, p.y));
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

  function safePad() {
    return H < 520 ? 62 : 86;
  }

  function uiSafeBand() {
    var stage = cv.getBoundingClientRect();
    var top = 10;
    var bot = H - 10;
    var hud = document.getElementById("hud");
    var dock = document.getElementById("dock");
    var room = document.getElementById("roomBar");
    if (hud && !hud.classList.contains("hidden")) {
      top = Math.max(top, hud.getBoundingClientRect().bottom - stage.top + 8);
    }
    if (room && !room.classList.contains("hidden")) {
      top = Math.max(top, room.getBoundingClientRect().bottom - stage.top + 8);
    }
    if (dock && !dock.classList.contains("hidden")) {
      bot = Math.min(bot, dock.getBoundingClientRect().top - stage.top - 8);
    }
    if (bot < top + 80) bot = top + 80;
    return { top: top, bot: bot };
  }

  function update(dt) {
    time += dt;
    if (toastT > 0) { toastT -= dt; if (toastT <= 0) document.getElementById("toast").classList.remove("show"); }
    particles.forEach(function (p) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 80 * dt; p.life -= dt; });
    particles = particles.filter(function (p) { return p.life > 0; });

    Object.keys(doorOpen).forEach(function (k) {
      var target = doorOpen[k] ? 1 : 0;
      var cur = doorSwing[k] || 0;
      if (cur < target) doorSwing[k] = Math.min(target, cur + dt * 3.2);
      else if (cur > target) doorSwing[k] = Math.max(target, cur - dt * 3.2);
    });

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
        var sp = 170 * dt;
        if (sp > d) sp = d;
        player.x += dx / d * sp; player.y += dy / d * sp;
        player.face = dx >= 0 ? 1 : -1;
        player.walk += dt * 10;
      }
    }

    var mapW, mapH;
    var band = uiSafeBand();
    var safeH = Math.max(160, band.bot - band.top);
    if (scene === "house") {
      var lay = interiorLayout(HOUSE_ROOMS[houseIndex]);
      mapW = lay.w; mapH = lay.h;
      zoom = Math.min((W - 20) / lay.w, (safeH - 18) / lay.h);
      var rm = roomAt(lay, player.x, player.y);
      document.getElementById("roomTitle").textContent = rm ? rm.name : HOUSE_NAMES[houseIndex];
    } else {
      mapW = WORLDS[worldId].w; mapH = WORLDS[worldId].h;
      zoom = Math.min(1.12, Math.max(H < 520 ? 0.74 : 0.62, safeH / (H < 520 ? 390 : 430)));
      var coverZoom = W / mapW;
      if (coverZoom > zoom && coverZoom <= 1.12) zoom = coverZoom;
      npcs.forEach(function (n) {
        n.t += dt;
        n.x = n.ox + Math.sin(n.t * 0.6) * 8;
        n.y = n.oy + Math.cos(n.t * 0.5) * 5;
      });
    }
    var viewW = W / zoom, viewH = H / zoom;
    var tx = player.x - viewW / 2, ty = player.y - viewH / 2;
    if (scene === "house") {
      tx = (mapW - viewW) / 2;
      ty = (mapH - viewH) / 2 - ((band.top + band.bot) / 2 - H / 2) / zoom;
    } else {
      var focusY = band.top + safeH * 0.58;
      ty = player.y - focusY / zoom;
      tx = player.x - viewW / 2;
      var group = [];
      function includeHouse(h) {
        if (group.indexOf(h) < 0) group.push(h);
      }
      var nearestHouse = null, nearestDist = 1e9;
      WORLDS[worldId].houses.forEach(function (h) {
        var d = dist(player.x, player.y, h.x, h.y + 20);
        if (d < nearestDist) { nearestDist = d; nearestHouse = h; }
      });
      if (nearestHouse && nearestDist < 520) includeHouse(nearestHouse);
      function fitGroup() {
        if (!group.length) return;
        var topW = player.y - 128;
        var botW = player.y + 18;
        var nearest = group[0], nearD = 1e9;
        group.forEach(function (h) {
          var hh = houseDisplayH(h.i);
          topW = Math.min(topW, h.y - hh - 40);
          botW = Math.max(botW, h.y + 24);
          var d = dist(player.x, player.y, h.x, h.y + 20);
          if (d < nearD) { nearD = d; nearest = h; }
        });
        var need = (botW - topW) * zoom;
        if (need > safeH - 8) {
          zoom = Math.max(0.42, (safeH - 8) / (botW - topW));
          viewW = W / zoom; viewH = H / zoom;
        } else if (viewW > mapW + 1) {
          var cover = Math.min(1.12, W / mapW);
          if (cover > zoom && (botW - topW) * cover <= safeH - 8) {
            zoom = cover;
            viewW = W / zoom; viewH = H / zoom;
          }
        }
        var topScreen = band.top + 6;
        var botScreen = band.bot - 6;
        var camForTop = topW - topScreen / zoom;
        var camForBot = botW - botScreen / zoom;
        if (camForBot > camForTop) ty = (camForTop + camForBot) / 2;
        else ty = Math.max(camForBot, Math.min(camForTop, ty));
        tx = player.x - viewW / 2;
        if (Math.abs(player.x - nearest.x) < viewW * 0.42) {
          var centered = nearest.x - viewW / 2;
          if (player.x > centered + 36 && player.x < centered + viewW - 36) tx = centered;
        }
        clampTarget();
      }
      function clampTarget() {
        viewW = W / zoom; viewH = H / zoom;
        if (viewW >= mapW) tx = (mapW - viewW) / 2;
        else tx = Math.max(0, Math.min(mapW - viewW, tx));
        var minY = -band.top / zoom;
        var maxY = mapH - band.bot / zoom;
        if (viewH >= mapH) {
          var loose = 48 / zoom;
          ty = Math.max(mapH - viewH - loose, Math.min(loose, ty));
        } else if (maxY >= minY) ty = Math.max(minY, Math.min(maxY, ty));
      }
      fitGroup();
      clampTarget();
      for (var pass = 0; pass < 3; pass++) {
        var grew = false;
        WORLDS[worldId].houses.forEach(function (h) {
          if (group.indexOf(h) >= 0) return;
          var hh = houseDisplayH(h.i);
          var hw = hh * 1.15;
          var sTop = (h.y - hh - ty) * zoom;
          var sBot = (h.y + 10 - ty) * zoom;
          var sLeft = (h.x - hw / 2 - tx) * zoom;
          var sRight = (h.x + hw / 2 - tx) * zoom;
          var overlaps = sBot > 0 && sTop < H && sRight > 0 && sLeft < W;
          if (overlaps && (sTop < band.top + 2 || sBot > band.bot - 2)) {
            includeHouse(h);
            grew = true;
          }
        });
        if (!grew) {
          clampTarget();
          break;
        }
        fitGroup();
      }
      clampTarget();
      keepHousesWhole();
      for (var fitPass = 0; fitPass < 8; fitPass++) {
        var clipped = false;
        WORLDS[worldId].houses.forEach(function (h) {
          var box = houseBox(h);
          var s = screenBox(box, tx, ty);
          var onScreen = s.bot > 0 && s.top < H && s.right > 0 && s.left < W;
          if (onScreen && (s.top < band.top + 2 || s.bot > band.bot - 2 || s.left < 2 || s.right > W - 2)) clipped = true;
        });
        if (!clipped || zoom <= 0.42) break;
        zoom = Math.max(0.42, zoom * 0.9);
        viewW = W / zoom;
        viewH = H / zoom;
        fitGroup();
        clampTarget();
        keepHousesWhole();
      }
      function houseBox(h) {
        var hh = houseDisplayH(h.i);
        var img = IMG[h.theme + "-" + h.i];
        var hw = img && img.height ? img.width * (hh / img.height) : hh * 0.95;
        return { top: h.y - hh, bot: h.y + 8, left: h.x - hw / 2, right: h.x + hw / 2, hh: hh };
      }
      function screenBox(box, camX, camY) {
        return {
          top: (box.top - camY) * zoom,
          bot: (box.bot - camY) * zoom,
          left: (box.left - camX) * zoom,
          right: (box.right - camX) * zoom
        };
      }
      function playerVisible(camY) {
        var feet = (player.y - camY) * zoom;
        var head = (player.y - 124 - camY) * zoom;
        return head >= band.top + 2 && feet <= band.bot - 2;
      }
      function nearestVisible(camY) {
        if (!nearestHouse) return true;
        var s = screenBox(houseBox(nearestHouse), tx, camY);
        return s.top >= band.top + 2 && s.bot <= band.bot - 2;
      }
      function keepHousesWhole() {
        WORLDS[worldId].houses.forEach(function (h) {
          var box = houseBox(h);
          var s = screenBox(box, tx, ty);
          var onScreen = s.bot > 0 && s.top < H && s.right > 0 && s.left < W;
          if (!onScreen) return;
          var clippedBot = s.bot > band.bot - 2;
          var clippedTop = s.top < band.top + 2;
          if (!clippedBot && !clippedTop) return;
          if (clippedBot) {
            var lift = box.bot - (band.bot - 4) / zoom;
            if (lift > ty && playerVisible(lift) && nearestVisible(lift)) {
              ty = lift;
              return;
            }
            var drop = box.top - H / zoom;
            if (drop < ty && playerVisible(drop) && nearestVisible(drop)) ty = drop;
          } else if (clippedTop) {
            var lower = box.top - (band.top + 4) / zoom;
            if (lower < ty && playerVisible(lower) && nearestVisible(lower)) {
              ty = lower;
              return;
            }
            var raise = box.bot + 2 / zoom;
            if (raise > ty && playerVisible(raise) && nearestVisible(raise)) ty = raise;
          }
        });
      }
    }
    cam.x += (tx - cam.x) * Math.min(1, dt * 4);
    cam.y += (ty - cam.y) * Math.min(1, dt * 4);
    if (scene === "house") {
      cam.x = tx;
      cam.y = ty;
    } else {
      if (viewW >= mapW) {
        tx = (mapW - viewW) / 2;
        cam.x = tx;
      } else {
        var minCamX = 0;
        var maxCamX = mapW - viewW;
        cam.x = Math.max(minCamX, Math.min(maxCamX, cam.x));
      }
      if (viewH >= mapH) {
        var looseY = 48 / zoom;
        cam.y = Math.max(mapH - viewH - looseY, Math.min(looseY, cam.y));
      } else {
        var minCamY = -band.top / zoom;
        var maxCamY = mapH - band.bot / zoom;
        if (maxCamY < minCamY) cam.y = (mapH - viewH) / 2;
        else cam.y = Math.max(minCamY, Math.min(maxCamY, cam.y));
      }
    }
  }

  function drawWorldLabels() {
    var wld = WORLDS[worldId];
    var band = uiSafeBand();
    var items = [];
    function add(text, x, y, keep) {
      var s = worldToScreen(x, y);
      if (s.x < -50 || s.x > W + 50 || s.y < -40 || s.y > H + 40) return;
      items.push({ text: text, x: s.x, y: s.y, keep: !!keep });
    }
    var nearPx = (W < 700 || H < 520) ? 170 : 220;
    function nearPlayer(x, y) {
      var s = worldToScreen(x, y);
      var p = worldToScreen(player.x, player.y);
      var dx = s.x - p.x, dy = s.y - p.y;
      return dx * dx + dy * dy < nearPx * nearPx;
    }
    wld.houses.forEach(function (h) {
      var unlocked = h.i < save.houses;
      var open = !!doorOpen[worldId + "-door-" + h.i];
      var text = !unlocked ? "Need stars" : open ? "Come in" : HOUSE_NAMES[h.i];
      add(text, h.x, h.y - houseDisplayH(h.i) - 18, true);
    });
    wld.chores.forEach(function (ch) {
      if (!choreReady(ch.id) || !nearPlayer(ch.x, ch.y)) return;
      var cs = worldToScreen(ch.x, ch.y);
      if (cs.y < band.top + 8 || cs.y > band.bot - 8) return;
      add(ch.label, ch.x, ch.y - 58);
    });
    npcs.forEach(function (n) {
      if (nearPlayer(n.x, n.y)) add(n.name, n.x, n.y - 78);
    });
    wld.rides.forEach(function (r) {
      if (nearPlayer(r.x, r.y)) {
        add(r.kind === "slide" ? "Slide" : r.kind === "current" ? "Current" : "Ride", r.x, r.y - 64);
      }
    });
    var placed = [];
    function overlaps(rect, p) {
      return !(rect.r < p.l || rect.l > p.r || rect.b < p.t || rect.t > p.b);
    }
    wld.houses.forEach(function (h) {
      var hh = houseDisplayH(h.i);
      var img = IMG[h.theme + "-" + h.i];
      var hw = img && img.height ? img.width * (hh / img.height) : hh * 0.9;
      var a = worldToScreen(h.x - hw / 2, h.y - hh);
      var b = worldToScreen(h.x + hw / 2, h.y);
      placed.push({ l: a.x, r: b.x, t: a.y, b: b.y });
    });
    function markBody(x, y, rad) {
      var s = worldToScreen(x, y);
      placed.push({ l: s.x - rad, r: s.x + rad, t: s.y - rad * 2.1, b: s.y + 6 });
    }
    markBody(player.x, player.y, 42);
    npcs.forEach(function (n) { markBody(n.x, n.y, 30); });
    var toastEl = document.getElementById("toast");
    if (toastEl && toastEl.classList.contains("show")) {
      var tb = toastEl.getBoundingClientRect();
      placed.push({ l: tb.left - 6, r: tb.right + 6, t: tb.top - 6, b: tb.bottom + 6 });
    }
    ["hud", "dock", "roomBar"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.classList.contains("hidden")) return;
      var rb = el.getBoundingClientRect();
      placed.push({ l: rb.left, r: rb.right, t: rb.top, b: rb.bottom });
    });
    wld.chores.forEach(function (ch) {
      if (choreReady(ch.id)) markBody(ch.x, ch.y, 22);
    });
    items.forEach(function (it) {
      ctx.font = "700 15px " + FONT;
      var tw = ctx.measureText(it.text).width;
      var w = tw + 16;
      var h = 22;
      var tries = it.keep ? [
        [0, 0], [0, -26], [-58, 0], [58, 0], [-58, -26], [58, -26],
        [0, -50], [-86, -8], [86, -8], [0, -74], [-110, 0], [110, 0]
      ] : [
        [0, 0], [0, -28], [0, 28], [-46, 0], [46, 0], [0, -54], [-52, -28], [52, -28],
        [0, 54], [-70, 0], [70, 0], [-40, -54], [40, -54], [0, -80], [-64, 28], [64, 28]
      ];
      var chosen = null;
      for (var i = 0; i < tries.length && !chosen; i++) {
        var x = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, it.x + tries[i][0]));
        var y = Math.max(band.top + h / 2, Math.min(band.bot - h / 2, it.y + tries[i][1]));
        var rect = { l: x - w / 2 - 3, r: x + w / 2 + 3, t: y - h / 2 - 3, b: y + h / 2 + 3 };
        var hit = placed.some(function (p) { return overlaps(rect, p); });
        if (!hit) chosen = { x: x, y: y, rect: rect };
      }
      if (!chosen && it.keep) {
        var xk = Math.max(w / 2 + 8, Math.min(W - w / 2 - 8, it.x + 78));
        var yk = Math.max(band.top + h / 2, Math.min(band.bot - h / 2, it.y - 18));
        var keepRect = { l: xk - w / 2, r: xk + w / 2, t: yk - h / 2, b: yk + h / 2 };
        if (!placed.some(function (p) { return overlaps(keepRect, p); })) {
          chosen = { x: xk, y: yk, rect: keepRect };
        }
      }
      if (!chosen) return;
      placed.push(chosen.rect);
      labelPlate(ctx, it.text, chosen.x, chosen.y);
    });
  }

  function drawWorldBackdrop(bg) {
    if (!bg || !bg.width) return;
    var sc = Math.max(W / bg.width, H / bg.height) * 1.12;
    var bw = bg.width * sc, bh = bg.height * sc;
    ctx.drawImage(bg, (W - bw) / 2, (H - bh) / 2, bw, bh);
    ctx.fillStyle = worldId === "sky" ? "rgba(255, 214, 230, .28)" : worldId === "ocean" ? "rgba(8, 48, 86, .28)" : "rgba(86, 110, 36, .22)";
    ctx.fillRect(0, 0, W, H);
  }

  function drawWorld() {
    var wld = WORLDS[worldId];
    var bg = IMG["world-" + worldId];
    ctx.fillStyle = worldId === "sky" ? "#f3b7c9" : worldId === "ocean" ? "#0b5f96" : "#e4d36a";
    ctx.fillRect(0, 0, W, H);
    if (bg && bg.width && (wld.w * zoom < W - 1 || wld.h * zoom < H - 1)) drawWorldBackdrop(bg);
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);
    if (bg && bg.width) ctx.drawImage(bg, 0, 0, wld.w, wld.h);
    else { ctx.fillStyle = "#d7ef96"; ctx.fillRect(0, 0, wld.w, wld.h); }
    var layers = [];
    wld.fun.forEach(function (f) { layers.push({ y: f.y, draw: function () { drawFun(ctx, f); } }); });
    wld.houses.forEach(function (h) {
      layers.push({ y: h.y, draw: function () { drawHouseExterior(ctx, h, h.i < save.houses, !!doorOpen[worldId + "-door-" + h.i]); } });
    });
    wld.chores.forEach(function (ch) { layers.push({ y: ch.y, draw: function () { drawChore(ctx, ch); } }); });
    wld.finds.forEach(function (f) { layers.push({ y: f.y, draw: function () { drawFind(ctx, f, worldId); } }); });
    wld.rides.forEach(function (r) { layers.push({ y: r.y, draw: function () { drawRide(ctx, r); } }); });
    npcs.forEach(function (n) { layers.push({ y: n.y, draw: function () { drawNpc(ctx, n); } }); });
    layers.push({ y: player.y, draw: function () { drawAvatar(ctx, player.x, player.y, save.avatar, player.face, player.walk, 1); } });
    layers.sort(function (a, b) { return a.y - b.y; });
    layers.forEach(function (L) { L.draw(); });
    particles.forEach(function (p) {
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
    });
    ctx.restore();
    drawWorldLabels();
  }

  function drawHouse() {
    var lay = interiorLayout(HOUSE_ROOMS[houseIndex]);
    ctx.fillStyle = "#f3e0c4";
    ctx.fillRect(0, 0, W, H);
    ctx.save();
    ctx.scale(zoom, zoom);
    ctx.translate(-cam.x, -cam.y);
    var bg = IMG[lay.img];
    if (bg && bg.width) ctx.drawImage(bg, 0, 0, lay.w, lay.h);
    furnList(houseIndex).slice().sort(function (a, b) {
      if (a.id === "rug" && b.id !== "rug") return -1;
      if (b.id === "rug" && a.id !== "rug") return 1;
      return a.y - b.y;
    }).forEach(function (it) { drawFurniture(ctx, it, movingFurn === it); });
    drawAvatar(ctx, player.x, player.y, save.avatar, player.face, player.walk, 1.05);
    particles.forEach(function (p) {
      ctx.fillStyle = p.col;
      ctx.beginPath(); ctx.arc(p.x, p.y, 4, 0, Math.PI * 2); ctx.fill();
    });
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
    pctx.clearRect(0, 0, preview.width, preview.height);
    var g = pctx.createLinearGradient(0, 0, 0, preview.height);
    g.addColorStop(0, "#ffe9c8"); g.addColorStop(1, "#d9f1ff");
    pctx.fillStyle = g; pctx.fillRect(0, 0, preview.width, preview.height);
    drawAvatar(pctx, preview.width / 2, preview.height - 36, save.avatar, 1, 0, 2.35);
  }

  function thumbButton(row, selected, draw, onpick) {
    var b = document.createElement("button");
    b.className = "thumb" + (selected ? " on" : "");
    b.type = "button";
    var cnv = document.createElement("canvas");
    cnv.width = 64; cnv.height = 72;
    var c = cnv.getContext("2d");
    draw(c, 64, 72);
    b.appendChild(cnv);
    b.onclick = onpick;
    document.getElementById(row).appendChild(b);
  }

  function openCreator() {
    document.getElementById("creatorPanel").classList.add("on");
    buildCreator();
    var sc = document.querySelector(".creator-scroll");
    if (sc) sc.scrollTop = 0;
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
    var hairRow = document.getElementById("hairStyleRow");
    hairRow.innerHTML = "";
    HAIR_STYLES.forEach(function (style, i) {
      thumbButton("hairStyleRow", save.avatar.hairStyle === i, function (c, w, h) {
        var img = hairThumb(style, save.avatar);
        if (img) {
          var s = Math.min((w - 4) / img.width, (h - 4) / img.height);
          c.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
        }
      }, function () { save.avatar.hairStyle = i; persist(); buildCreator(); drawPreview(); sfx("tap"); });
    });
    swatches("hairColorRow", HAIR_COLS, function () { return save.avatar.hairColor; }, function (i) { save.avatar.hairColor = i; });
    var faceRow = document.getElementById("faceRow");
    faceRow.innerHTML = "";
    FACES.forEach(function (face, i) {
      thumbButton("faceRow", save.avatar.face === i, function (c, w, h) {
        var img = faceThumb(face, save.avatar);
        if (img) {
          var s = Math.min((w - 4) / img.width, (h - 4) / img.height);
          c.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
        }
      }, function () { save.avatar.face = i; persist(); buildCreator(); drawPreview(); sfx("tap"); });
    });
    var outfitRow = document.getElementById("outfitRow");
    outfitRow.innerHTML = "";
    OUTFITS.forEach(function (outfit, i) {
      thumbButton("outfitRow", save.avatar.outfit === i, function (c, w, h) {
        var img = outfitThumb(outfit.id, save.avatar);
        if (img) {
          var s = Math.min((w - 4) / img.width, (h - 2) / img.height);
          c.drawImage(img, (w - img.width * s) / 2, h - img.height * s, img.width * s, img.height * s);
        }
      }, function () { save.avatar.outfit = i; persist(); buildCreator(); drawPreview(); sfx("tap"); });
    });
    var shoeRow = document.getElementById("shoeRow");
    shoeRow.innerHTML = "";
    SHOES.forEach(function (shoe, i) {
      thumbButton("shoeRow", save.avatar.shoes === i, function (c, w, h) {
        var img = IMG["shoe-" + shoe.id];
        if (img && img.width) {
          var s = Math.min((w - 6) / img.width, (h - 8) / img.height);
          c.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
        }
      }, function () { save.avatar.shoes = i; persist(); buildCreator(); drawPreview(); sfx("tap"); });
      shoeRow.lastChild.setAttribute("aria-label", shoe.name);
    });
    var accRow = document.getElementById("accRow");
    accRow.innerHTML = "";
    ACCS.forEach(function (acc, i) {
      thumbButton("accRow", save.avatar.acc === i, function (c, w, h) {
        if (i === 0) {
          c.fillStyle = "#c4a078";
          c.font = "700 16px Fredoka, sans-serif";
          c.textAlign = "center";
          c.textBaseline = "middle";
          c.fillText("None", w / 2, h / 2);
          return;
        }
        var key = ["", "acc-bow", "acc-glasses", "acc-flower", "acc-starclip"][i];
        var img = IMG[key];
        if (img && img.width) {
          var s = Math.min((w - 8) / img.width, (h - 8) / img.height);
          c.drawImage(img, (w - img.width * s) / 2, (h - img.height * s) / 2, img.width * s, img.height * s);
        }
      }, function () { save.avatar.acc = i; persist(); buildCreator(); drawPreview(); sfx("tap"); });
      accRow.lastChild.setAttribute("aria-label", acc.name);
    });
    drawPreview();
  }

  function buildBadges() {
    var g = document.getElementById("badgeGrid");
    g.innerHTML = "";
    BADGES.forEach(function (b) {
      var d = document.createElement("div");
      var got = save.badges.indexOf(b.id) >= 0;
      d.className = "badge" + (got ? " got" : "");
      d.innerHTML = "<b>" + (got ? "Earned · " : "Locked · ") + b.name + "</b>" + b.hint;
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
      var cnv = document.createElement("canvas");
      cnv.width = 72; cnv.height = 56;
      var c = cnv.getContext("2d");
      var img = IMG["furn-" + f.id];
      if (img && img.width) {
        var s = Math.min(68 / img.width, 52 / img.height);
        c.drawImage(img, (72 - img.width * s) / 2, (56 - img.height * s) / 2, img.width * s, img.height * s);
      }
      b.appendChild(cnv);
      b.appendChild(document.createTextNode(f.name));
      b.onclick = function () { selectedFurn = f.id; movingFurn = null; buildFurn(); toast("Tap a room to place"); };
      row.appendChild(b);
    });
  }

  function showPlay() {
    if (!assetsReady) {
      pendingPlay = true;
      document.getElementById("loadNote").classList.remove("hidden");
      return;
    }
    mode = "play";
    document.getElementById("titleScreen").classList.add("hidden");
    document.getElementById("hud").classList.remove("hidden");
    document.getElementById("dock").classList.remove("hidden");
    document.getElementById("furnBtn").classList.add("hidden");
    switchWorld(save.world || "land");
    grantBadge("hello");
    updateHud();
  }

  function bind() {
    document.getElementById("startBtn").onclick = function () {
      ensureAudio();
      if (!save.created) {
        openCreator();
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
      openCreator();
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
    document.getElementById("exitBtn").onclick = function () { if (scene === "house") leaveHouse(); };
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
          if (scene === "house") {
            var lay = interiorLayout(HOUSE_ROOMS[houseIndex]);
            var walk = clampToRooms(lay, w.x, w.y);
            player.tx = walk.x; player.ty = walk.y;
          } else {
            player.tx = w.x; player.ty = w.y;
          }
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
  loadAssets(function () {
    if (document.getElementById("creatorPanel").classList.contains("on")) buildCreator();
  });
  requestAnimationFrame(frame);
})();
