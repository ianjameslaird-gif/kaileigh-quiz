/* Data-driven catalogues for houses, planets, furniture and avatar options.
   Add a new entry here, then a matching builder in builders.js. */

export const SAVE_KEY = "kq_dollhouse_v1";
export const SAVE_VERSION = 1;

export const HOUSES = [
  {
    id: "small",
    name: "Berry Cottage",
    short: "Cottage",
    sizeLabel: "Small starter",
    blurb: "A snug cottage with a living room and a bedroom.",
    unlockStars: 0,
    unlockPoints: 0,
    nextHouse: "medium",
    starsToUnlockNext: 8,
    unlockCost: 8,
    width: 5.6,
    depth: 4.2,
    floors: 2,
    floorH: 2.2,
    wall: 0.13,
    palette: {
      wall: 0xfff1e4,
      wallSide: 0xffe0cc,
      trim: 0xff7aa8,
      floorA: 0xf3c98a,
      floorB: 0xe8b56e,
      roof: 0xff6b8a,
      roofDark: 0xe24d70,
      accent: 0xffd36a,
      door: 0xff9ec4,
      window: 0xb8ecff
    },
    rooms: [
      { id: "living", name: "Living Room", floor: 0, x0: -2.8, x1: 2.8, z0: -2.1, z1: 2.1 },
      { id: "bedroom", name: "Bedroom", floor: 1, x0: -2.8, x1: 2.8, z0: -2.1, z1: 2.1 }
    ],
    dividers: [],
    style: "cottage"
  },
  {
    id: "medium",
    name: "Meadow House",
    short: "Meadow",
    sizeLabel: "Medium house",
    blurb: "A sunny house with a porch and four rooms.",
    unlockStars: 8,
    unlockPoints: 8,
    nextHouse: "grand",
    starsToUnlockNext: 18,
    unlockCost: 18,
    width: 8.2,
    depth: 5.0,
    floors: 2,
    floorH: 2.35,
    wall: 0.14,
    palette: {
      wall: 0xe9fff4,
      wallSide: 0xd4f5e4,
      trim: 0x3ecf9a,
      floorA: 0xd9b07a,
      floorB: 0xc8965c,
      roof: 0x3aa0c8,
      roofDark: 0x2b7ea0,
      accent: 0xffe08a,
      door: 0x7ad7b0,
      window: 0xc9f3ff
    },
    rooms: [
      { id: "living", name: "Living Room", floor: 0, x0: -4.1, x1: 0, z0: -2.5, z1: 2.5 },
      { id: "kitchen", name: "Kitchen", floor: 0, x0: 0, x1: 4.1, z0: -2.5, z1: 2.5 },
      { id: "bedroom", name: "Bedroom", floor: 1, x0: -4.1, x1: 0, z0: -2.5, z1: 2.5 },
      { id: "play", name: "Playroom", floor: 1, x0: 0, x1: 4.1, z0: -2.5, z1: 2.5 }
    ],
    dividers: [
      { floor: 0, x: 0, doorZ: 0.15, doorW: 1.15 },
      { floor: 1, x: 0, doorZ: -0.1, doorW: 1.1 }
    ],
    style: "townhouse"
  },
  {
    id: "grand",
    name: "Starlight Manor",
    short: "Manor",
    sizeLabel: "Large grand house",
    blurb: "A grand three-floor manor with towers and six rooms.",
    unlockStars: 18,
    unlockPoints: 18,
    nextHouse: null,
    starsToUnlockNext: 18,
    unlockCost: 18,
    width: 10.4,
    depth: 6.0,
    floors: 3,
    floorH: 2.4,
    wall: 0.15,
    palette: {
      wall: 0xf6efff,
      wallSide: 0xe8dcff,
      trim: 0xb07cff,
      floorA: 0xe8c99a,
      floorB: 0xd4ae78,
      roof: 0x7b5cff,
      roofDark: 0x5a3fd0,
      accent: 0xffd36a,
      door: 0xd4b4ff,
      window: 0xd8f4ff
    },
    rooms: [
      { id: "ballroom", name: "Ballroom", floor: 0, x0: -5.2, x1: 0, z0: -3.0, z1: 3.0 },
      { id: "dining", name: "Dining Hall", floor: 0, x0: 0, x1: 5.2, z0: -3.0, z1: 3.0 },
      { id: "library", name: "Library", floor: 1, x0: -5.2, x1: 0, z0: -3.0, z1: 3.0 },
      { id: "bedroom", name: "Bedroom", floor: 1, x0: 0, x1: 5.2, z0: -3.0, z1: 3.0 },
      { id: "nursery", name: "Nursery", floor: 2, x0: -5.2, x1: 0, z0: -3.0, z1: 3.0 },
      { id: "atelier", name: "Art Room", floor: 2, x0: 0, x1: 5.2, z0: -3.0, z1: 3.0 }
    ],
    dividers: [
      { floor: 0, x: 0, doorZ: 0.2, doorW: 1.25 },
      { floor: 1, x: 0, doorZ: -0.1, doorW: 1.2 },
      { floor: 2, x: 0, doorZ: 0.15, doorW: 1.15 }
    ],
    style: "manor"
  }
];

export const PLANETS = [
  {
    id: "sky",
    name: "Sky Planet",
    emoji: "☁️",
    blurb: "Pink clouds, blue sky and floating islands.",
    sky: 0x6eb8ff,
    fog: 0xb9dcff,
    hemiSky: 0xb8e0ff,
    hemiGround: 0xffb6dc,
    sun: 0xffe0f2,
    ground: 0xffd0ea,
    skyTop: "#5eb4ff",
    skyHorizon: "#ff8fc8"
  },
  {
    id: "land",
    name: "Land Planet",
    emoji: "🌳",
    blurb: "Yellow sunshine, green hills and orange flowers.",
    sky: 0xffe08a,
    fog: 0xffe7a8,
    hemiSky: 0xfff3b0,
    hemiGround: 0x7dcc4a,
    sun: 0xffc14a,
    ground: 0x6fcf45,
    skyTop: "#ffe566",
    skyHorizon: "#ffb347"
  },
  {
    id: "ocean",
    name: "Ocean Planet",
    emoji: "🪸",
    blurb: "Blue water with red, orange and purple coral.",
    sky: 0x1a6fb8,
    fog: 0x2a86c8,
    hemiSky: 0x7ec8ff,
    hemiGround: 0x164e8a,
    sun: 0xb8e4ff,
    ground: 0x2f86c4,
    skyTop: "#0d4a86",
    skyHorizon: "#4eb0e6"
  }
];

export const FURNITURE_CATEGORIES = [
  { id: "bedroom", name: "Bedroom", emoji: "🛏️" },
  { id: "living", name: "Living", emoji: "🛋️" },
  { id: "kitchen", name: "Kitchen", emoji: "🍳" },
  { id: "bath", name: "Bath", emoji: "🛁" },
  { id: "decor", name: "Decor", emoji: "🪴" },
  { id: "toys", name: "Toys", emoji: "🧸" },
  { id: "planet", name: "Planet", emoji: "🪐" }
];

export const FURNITURE = [
  { id: "bed", name: "Cosy Bed", cat: "bedroom", emoji: "🛏️", color: 0xff8fb8, w: 1.7, d: 1.15, h: 0.85 },
  { id: "bunk", name: "Bunk Bed", cat: "bedroom", emoji: "🛌", color: 0x7ec8ff, w: 1.55, d: 1.05, h: 1.7 },
  { id: "nightstand", name: "Nightstand", cat: "bedroom", emoji: "🗄️", color: 0xf0c27a, w: 0.55, d: 0.45, h: 0.55 },
  { id: "wardrobe", name: "Wardrobe", cat: "bedroom", emoji: "🚪", color: 0xe8b4ff, w: 1.05, d: 0.55, h: 1.7 },
  { id: "crib", name: "Baby Crib", cat: "bedroom", emoji: "👶", color: 0xfff0c8, w: 1.15, d: 0.7, h: 0.85 },
  { id: "sofa", name: "Sofa", cat: "living", emoji: "🛋️", color: 0x7ad0ff, w: 1.85, d: 0.85, h: 0.85 },
  { id: "armchair", name: "Armchair", cat: "living", emoji: "💺", color: 0xffb0d0, w: 0.9, d: 0.85, h: 0.9 },
  { id: "coffee", name: "Coffee Table", cat: "living", emoji: "🪵", color: 0xe0b070, w: 1.15, d: 0.7, h: 0.42 },
  { id: "dining", name: "Dining Table", cat: "living", emoji: "🍽️", color: 0xd9a066, w: 1.5, d: 0.95, h: 0.72 },
  { id: "chair", name: "Chair", cat: "living", emoji: "🪑", color: 0xffc978, w: 0.5, d: 0.5, h: 0.85 },
  { id: "bookshelf", name: "Bookshelf", cat: "living", emoji: "📚", color: 0xc9844a, w: 1.05, d: 0.38, h: 1.55 },
  { id: "tvstand", name: "TV Stand", cat: "living", emoji: "📺", color: 0x8fd4c8, w: 1.25, d: 0.42, h: 0.95 },
  { id: "fridge", name: "Fridge", cat: "kitchen", emoji: "🧊", color: 0xd8f4ff, w: 0.7, d: 0.65, h: 1.55 },
  { id: "stove", name: "Stove", cat: "kitchen", emoji: "🔥", color: 0xffd0a8, w: 0.75, d: 0.65, h: 0.9 },
  { id: "sink", name: "Sink Counter", cat: "kitchen", emoji: "🚰", color: 0xb8e8ff, w: 1.15, d: 0.6, h: 0.9 },
  { id: "island", name: "Kitchen Island", cat: "kitchen", emoji: "🧁", color: 0xffe0b0, w: 1.2, d: 0.7, h: 0.88 },
  { id: "stool", name: "Stool", cat: "kitchen", emoji: "⭕", color: 0xff9ec4, w: 0.42, d: 0.42, h: 0.62 },
  { id: "tub", name: "Bathtub", cat: "bath", emoji: "🛁", color: 0xe8f7ff, w: 1.45, d: 0.75, h: 0.62 },
  { id: "toilet", name: "Toilet", cat: "bath", emoji: "🚽", color: 0xf4fbff, w: 0.5, d: 0.65, h: 0.75 },
  { id: "bathsink", name: "Bath Sink", cat: "bath", emoji: "🧼", color: 0xd8f0ff, w: 0.7, d: 0.48, h: 0.85 },
  { id: "washer", name: "Towel Stand", cat: "bath", emoji: "🧺", color: 0xffd6ea, w: 0.45, d: 0.35, h: 1.15 },
  { id: "lamp", name: "Floor Lamp", cat: "decor", emoji: "💡", color: 0xffe08a, w: 0.45, d: 0.45, h: 1.45 },
  { id: "tablelamp", name: "Table Lamp", cat: "decor", emoji: "🏮", color: 0xffc4e0, w: 0.35, d: 0.35, h: 0.55 },
  { id: "rug", name: "Round Rug", cat: "decor", emoji: "🟣", color: 0xff9ec8, w: 1.35, d: 1.35, h: 0.04 },
  { id: "ruglong", name: "Long Rug", cat: "decor", emoji: "🟥", color: 0x9ad8ff, w: 1.7, d: 0.95, h: 0.04 },
  { id: "plant", name: "Potted Plant", cat: "decor", emoji: "🪴", color: 0x5cbc62, w: 0.5, d: 0.5, h: 0.95 },
  { id: "flowers", name: "Flower Pot", cat: "decor", emoji: "🌸", color: 0xff8fb0, w: 0.42, d: 0.42, h: 0.7 },
  { id: "teddy", name: "Teddy Bear", cat: "toys", emoji: "🧸", color: 0xd4a06a, w: 0.4, d: 0.35, h: 0.55 },
  { id: "toybox", name: "Toy Box", cat: "toys", emoji: "🎁", color: 0xffb347, w: 0.85, d: 0.55, h: 0.55 },
  { id: "horse", name: "Rocking Horse", cat: "toys", emoji: "🐴", color: 0xf0c090, w: 0.95, d: 0.4, h: 0.85 },
  { id: "blocks", name: "Toy Blocks", cat: "toys", emoji: "🧱", color: 0x7ec8ff, w: 0.55, d: 0.45, h: 0.4 },
  { id: "dollbed", name: "Doll Cradle", cat: "toys", emoji: "🎀", color: 0xffc0e0, w: 0.7, d: 0.45, h: 0.55 },
  { id: "cloudbed", name: "Cloud Bed", cat: "planet", emoji: "☁️", color: 0xff8fc4, w: 1.7, d: 1.15, h: 0.8, planet: "sky" },
  { id: "starlamp", name: "Star Lamp", cat: "planet", emoji: "⭐", color: 0xff8fc4, w: 0.4, d: 0.4, h: 1.2, planet: "sky" },
  { id: "rainbowrug", name: "Sky Rug", cat: "planet", emoji: "💗", color: 0x6eb8ff, w: 1.5, d: 1.5, h: 0.04, planet: "sky" },
  { id: "mushroom", name: "Mushroom Stool", cat: "planet", emoji: "🍄", color: 0xff9a3c, w: 0.55, d: 0.55, h: 0.55, planet: "land" },
  { id: "logbench", name: "Log Bench", cat: "planet", emoji: "🪵", color: 0xff9a3c, w: 1.25, d: 0.45, h: 0.5, planet: "land" },
  { id: "flowerbed", name: "Flower Planter", cat: "planet", emoji: "🌼", color: 0x6fcf45, w: 0.95, d: 0.45, h: 0.55, planet: "land" },
  { id: "shellchair", name: "Shell Chair", cat: "planet", emoji: "🐚", color: 0xb06cff, w: 0.85, d: 0.8, h: 0.9, planet: "ocean" },
  { id: "corallamp", name: "Coral Lamp", cat: "planet", emoji: "🪸", color: 0xff5a4a, w: 0.45, d: 0.45, h: 1.15, planet: "ocean" },
  { id: "treasure", name: "Treasure Chest", cat: "planet", emoji: "💎", color: 0xff9a3c, w: 0.75, d: 0.5, h: 0.55, planet: "ocean" },
  { id: "bubbletank", name: "Bubble Tank", cat: "planet", emoji: "🫧", color: 0x3aa0e0, w: 0.7, d: 0.4, h: 0.95, planet: "ocean" }
];

export const TINTS = [
  0xff8fb8, 0xffb347, 0xffe066, 0x7dcc5a, 0x7ad7ff, 0x7b8cff, 0xc9a0ff, 0xffffff, 0x6b4a32, 0xff6b7a
];

export const AVATAR = {
  skins: [
    { id: "s1", name: "Porcelain", color: 0xffe0d0 },
    { id: "s2", name: "Peach", color: 0xffd0b5 },
    { id: "s3", name: "Honey", color: 0xf0c09a },
    { id: "s4", name: "Tan", color: 0xd4a07a },
    { id: "s5", name: "Cocoa", color: 0xa86b4a },
    { id: "s6", name: "Deep", color: 0x6e4330 }
  ],
  hairStyles: [
    { id: "bob", name: "Bob" },
    { id: "long", name: "Long" },
    { id: "pigtails", name: "Pigtails" },
    { id: "ponytail", name: "Ponytail" },
    { id: "bun", name: "Bun" },
    { id: "curly", name: "Curly" }
  ],
  hairColors: [
    { id: "h1", name: "Black", color: 0x2a211c },
    { id: "h2", name: "Brown", color: 0x6b3e24 },
    { id: "h3", name: "Auburn", color: 0xa14a2a },
    { id: "h4", name: "Blonde", color: 0xf0d080 },
    { id: "h5", name: "Pink", color: 0xff8fbf },
    { id: "h6", name: "Lilac", color: 0xc9a0ff },
    { id: "h7", name: "Sky", color: 0x7ec8ff },
    { id: "h8", name: "Mint", color: 0x7dcc9a }
  ],
  faces: [
    { id: "happy", name: "Happy" },
    { id: "shy", name: "Shy" },
    { id: "wow", name: "Wow" },
    { id: "sleepy", name: "Sleepy" }
  ],
  outfits: [
    { id: "dress", name: "Party Dress" },
    { id: "overalls", name: "Overalls" },
    { id: "hoodie", name: "Hoodie" },
    { id: "tutu", name: "Tutu" },
    { id: "raincoat", name: "Raincoat" },
    { id: "pajamas", name: "Pajamas" }
  ],
  outfitColors: [
    { id: "o1", name: "Pink", color: 0xff7aa8 },
    { id: "o2", name: "Coral", color: 0xff8a6a },
    { id: "o3", name: "Gold", color: 0xffd36a },
    { id: "o4", name: "Mint", color: 0x5ed0a0 },
    { id: "o5", name: "Sky", color: 0x6ec4ff },
    { id: "o6", name: "Lilac", color: 0xb08cff },
    { id: "o7", name: "Navy", color: 0x4a5a9a },
    { id: "o8", name: "Cream", color: 0xfff1dc }
  ],
  shoes: [
    { id: "sneakers", name: "Sneakers" },
    { id: "boots", name: "Boots" },
    { id: "sandals", name: "Sandals" },
    { id: "slippers", name: "Slippers" }
  ],
  shoeColors: [
    { id: "sh1", name: "Pink", color: 0xff8fb8 },
    { id: "sh2", name: "White", color: 0xfff7f0 },
    { id: "sh3", name: "Red", color: 0xff5a6a },
    { id: "sh4", name: "Blue", color: 0x5aa8ff },
    { id: "sh5", name: "Gold", color: 0xf0c14a }
  ],
  accessories: [
    { id: "none", name: "None" },
    { id: "bow", name: "Hair Bow" },
    { id: "glasses", name: "Glasses" },
    { id: "headband", name: "Headband" },
    { id: "backpack", name: "Backpack" },
    { id: "star", name: "Star Clip" }
  ]
};

export const DEFAULT_AVATAR = {
  skin: "s2",
  hairStyle: "pigtails",
  hairColor: "h2",
  face: "happy",
  outfit: "dress",
  outfitColor: "o1",
  shoes: "sneakers",
  shoeColor: "sh1",
  accessory: "bow"
};

export const CHORES = {
  land: [
    { id: "mow", name: "Mow the tall grass", points: 1, respawn: 16 },
    { id: "poop", name: "Clean a puppy poop", points: 1, respawn: 20 },
    { id: "water", name: "Water the flowers", points: 1, respawn: 18 },
    { id: "fruit", name: "Pick up fallen fruit", points: 1, respawn: 22 },
    { id: "leaves", name: "Sweep the leaves", points: 1, respawn: 15 }
  ],
  sky: [
    { id: "cloud", name: "Tidy a puffy cloud", points: 1, respawn: 16 },
    { id: "poop", name: "Clean a bunny poop", points: 1, respawn: 20 },
    { id: "star", name: "Catch a falling star", points: 1, respawn: 18 },
    { id: "dust", name: "Dust a floating island", points: 1, respawn: 22 },
    { id: "bow", name: "Tie a cloud bow", points: 1, respawn: 15 }
  ],
  ocean: [
    { id: "weed", name: "Clear the seaweed", points: 1, respawn: 16 },
    { id: "poop", name: "Clean a seal pup poop", points: 1, respawn: 20 },
    { id: "shell", name: "Gather loose shells", points: 1, respawn: 18 },
    { id: "pearl", name: "Find a shiny pearl", points: 1, respawn: 22 },
    { id: "bubbles", name: "Pop the bubble clutter", points: 1, respawn: 15 }
  ]
};

export function houseById(id) {
  return HOUSES.find((h) => h.id === id) || HOUSES[0];
}
export function planetById(id) {
  return PLANETS.find((p) => p.id === id) || PLANETS[0];
}
export function furnitureById(id) {
  return FURNITURE.find((f) => f.id === id);
}
export function avatarColor(list, id, fallback) {
  const hit = list.find((x) => x.id === id);
  return hit ? hit.color : fallback;
}
