import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  HOUSES, PLANETS, FURNITURE, FURNITURE_CATEGORIES, TINTS, AVATAR,
  houseById, planetById, furnitureById
} from "./data.js";
import { loadSave, writeSave } from "./save.js";
import { SFX } from "./audio.js";
import {
  buildHouse, buildPlanet, buildFurniture, recolorFurniture,
  buildAvatar, tickPlanet, tickAvatar
} from "./builders.js";

const $ = (id) => document.getElementById(id);

const save = loadSave();
SFX.setMuted(!!save.muted);

let renderer, previewRenderer, scene, camera, controls, previewScene, previewCam, previewControls;
let planetGroup, houseGroup, furnitureRoot, avatarMesh, previewAvatar;
let hemiLight, ambLight, sunLight, fillLight;
let raycaster, pointer;
let selected = null;
let placingId = null;
let dragging = false;
let dragMoved = false;
let mode = "title";
let clock = new THREE.Clock();
let uid = 1;
let creatorTab = "skin";
let furnCat = "bedroom";
let ignoreClick = false;

function persist() { writeSave(save); }

function show(id) {
  ["title", "creator", "planets", "hud"].forEach((s) => $(s).classList.toggle("on", s === id));
  $("furnSheet").classList.remove("on");
  $("housePicker").classList.remove("on");
  mode = id;
}

function muteIcon() {
  const t = save.muted ? "🔇" : "🔊";
  ["muteTitle", "muteCreator", "mutePlanet", "muteHud"].forEach((id) => { $(id).textContent = t; });
}

function toggleMute() {
  save.muted = !save.muted;
  SFX.setMuted(save.muted);
  persist();
  muteIcon();
  SFX.tap();
}

function currentHouse() { return houseById(save.currentHouse); }
function currentPlanet() { return planetById(save.planet); }

function floorY(house, floor) {
  return floor * house.floorH + 0.12;
}

function makeRenderer(canvas, alpha) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: !!alpha, powerPreference: "high-performance" });
  r.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  r.shadowMap.enabled = true;
  r.shadowMap.type = THREE.PCFSoftShadowMap;
  r.outputColorSpace = THREE.SRGBColorSpace;
  r.toneMapping = THREE.ACESFilmicToneMapping;
  r.toneMappingExposure = 1.05;
  return r;
}

function setupLights(sc, planet) {
  sc.background = new THREE.Color(planet.sky);
  sc.fog = new THREE.Fog(planet.fog, 36, 90);
  hemiLight = new THREE.HemisphereLight(planet.hemiSky, planet.hemiGround, planet.id === "ocean" ? 0.85 : 1.05);
  sc.add(hemiLight);
  ambLight = new THREE.AmbientLight(0xffffff, 0.28);
  sc.add(ambLight);
  sunLight = new THREE.DirectionalLight(planet.sun, planet.id === "ocean" ? 0.85 : 1.15);
  sunLight.position.set(8, 14, 7);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 40;
  sunLight.shadow.camera.left = -14;
  sunLight.shadow.camera.right = 14;
  sunLight.shadow.camera.top = 14;
  sunLight.shadow.camera.bottom = -14;
  sunLight.shadow.bias = -0.0008;
  sc.add(sunLight);
  fillLight = new THREE.DirectionalLight(0xffe6f4, 0.28);
  fillLight.position.set(-6, 6, 8);
  sc.add(fillLight);
}

function applyPlanetLook(planet) {
  scene.background = new THREE.Color(planet.sky);
  if (scene.fog) {
    scene.fog.color.setHex(planet.fog);
    scene.fog.near = 36;
    scene.fog.far = 90;
  }
  if (hemiLight) {
    hemiLight.color.setHex(planet.hemiSky);
    hemiLight.groundColor.setHex(planet.hemiGround);
    hemiLight.intensity = planet.id === "ocean" ? 0.85 : 1.05;
  }
  if (sunLight) {
    sunLight.color.setHex(planet.sun);
    sunLight.intensity = planet.id === "ocean" ? 0.85 : 1.15;
  }
}

function resize() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  if (renderer) {
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (mode === "hud") resetCamera();
  }
  const prev = $("preview");
  if (previewRenderer && prev) {
    const pw = prev.clientWidth || 320;
    const ph = prev.clientHeight || 280;
    previewRenderer.setSize(pw, ph, false);
    previewCam.aspect = pw / ph;
    previewCam.updateProjectionMatrix();
  }
}

function resetCamera() {
  const h = currentHouse();
  const height = h.floors * h.floorH + 1.7;
  const short = window.innerHeight < 500;
  const aspect = camera.aspect || 1;
  const portrait = aspect < 0.85;
  controls.target.set(0, height * (short ? 0.58 : portrait ? 0.4 : 0.46), 0.12);
  let fit = 1.06;
  if (aspect < 0.55) fit = h.width > 10 ? 1.78 : 1.5;
  else if (aspect < 0.72) fit = h.width > 10 ? 1.48 : 1.28;
  else if (aspect < 1.05) fit = h.width > 10 ? 1.18 : 1.08;
  else if (short) fit = 1.2;
  const dist = (Math.max(h.width, h.depth) * 1.16 + 3.3) * fit;
  camera.position.set(dist * 0.6, height * 0.36 + 1.7, dist * 1.16);
  controls.minDistance = 4;
  controls.maxDistance = dist + 12;
  controls.update();
}

function clearGroup(g) {
  if (!g) return;
  g.traverse((o) => {
    if (o.geometry && o.geometry.dispose && o.userData && o.userData.ownedGeo) o.geometry.dispose();
  });
}

function rebuildWorld() {
  if (planetGroup) scene.remove(planetGroup);
  if (houseGroup) scene.remove(houseGroup);
  if (furnitureRoot) scene.remove(furnitureRoot);
  if (avatarMesh) scene.remove(avatarMesh);

  const planet = currentPlanet();
  applyPlanetLook(planet);

  planetGroup = buildPlanet(planet);
  scene.add(planetGroup);

  const spec = currentHouse();
  houseGroup = buildHouse(spec);
  scene.add(houseGroup);

  furnitureRoot = new THREE.Group();
  scene.add(furnitureRoot);
  (save.layouts[spec.id] || []).forEach((item) => spawnFurniture(item, false));

  avatarMesh = buildAvatar(save.avatar);
  const pos = save.avatarPos[spec.id] || { x: 0, z: 0.5, rot: 0, floor: 0 };
  avatarMesh.position.set(pos.x, floorY(spec, pos.floor || 0), pos.z);
  avatarMesh.rotation.y = pos.rot || 0;
  avatarMesh.scale.setScalar(1.18);
  avatarMesh.userData.baseY = avatarMesh.position.y;
  avatarMesh.userData.floor = pos.floor || 0;
  scene.add(avatarMesh);

  selected = null;
  placingId = null;
  updateTools();
  updateHud();
  resetCamera();
}

function spawnFurniture(item, selectIt) {
  const def = furnitureById(item.type);
  if (!def) return null;
  const mesh = buildFurniture(item.type, item.color || def.color);
  mesh.position.set(item.x, item.y, item.z);
  mesh.rotation.y = item.rot || 0;
  mesh.userData.uid = item.uid;
  mesh.userData.item = item;
  furnitureRoot.add(mesh);
  if (selectIt) selectObject(mesh);
  return mesh;
}

function layoutOf(houseId) {
  if (!save.layouts[houseId]) save.layouts[houseId] = [];
  return save.layouts[houseId];
}

function selectObject(obj) {
  selected = obj;
  placingId = null;
  updateTools();
  $("hint").textContent = obj && obj.userData.kind === "avatar"
    ? "Drag Kaileigh to walk around the house."
    : "Drag to move. Use Turn, colours, or Put away.";
  $("hint").classList.add("on");
}

function updateTools() {
  const on = !!selected && mode === "hud";
  $("tools").classList.toggle("on", on);
  $("tints").style.display = selected && selected.userData.kind === "furniture" ? "flex" : "none";
  $("removeBtn").style.display = selected && selected.userData.kind === "furniture" ? "inline-flex" : "none";
}

function starsNeeded() {
  const h = currentHouse();
  if (h.nextHouse && !save.unlocked.includes(h.nextHouse)) return h.starsToUnlockNext;
  const locked = HOUSES.find((x) => !save.unlocked.includes(x.id));
  return locked ? locked.unlockStars : HOUSES[HOUSES.length - 1].starsToUnlockNext;
}

function updateHud() {
  const h = currentHouse();
  $("houseName").textContent = h.name;
  const next = HOUSES.find((x) => !save.unlocked.includes(x.id));
  if (!next) {
    $("starLab").textContent = "⭐ " + save.stars + " stars · All houses unlocked!";
    $("starBar").style.width = "100%";
  } else {
    $("starLab").textContent = "⭐ " + save.stars + " / " + next.unlockStars + " to unlock " + next.name;
    $("starBar").style.width = Math.min(100, (save.stars / next.unlockStars) * 100) + "%";
  }
}

function awardStar(type) {
  const hid = save.currentHouse;
  if (!save.earned[hid]) save.earned[hid] = [];
  if (save.earned[hid].includes(type)) return;
  save.earned[hid].push(type);
  save.stars += 1;
  SFX.star();
  persist();
  updateHud();
  checkUnlocks();
}

function checkUnlocks() {
  HOUSES.forEach((h) => {
    if (h.id === "small") return;
    if (save.stars >= h.unlockStars && !save.unlocked.includes(h.id)) {
      save.unlocked.push(h.id);
      persist();
      if (!save.seenUnlock[h.id]) {
        save.seenUnlock[h.id] = true;
        persist();
        $("celeMsg").textContent = h.name + " is unlocked! A bigger dollhouse to decorate.";
        $("celebrate").classList.add("on");
        SFX.unlock();
      }
    }
  });
  updateHud();
}

function clampToHouse(x, z, floor, def) {
  const h = currentHouse();
  const padX = (def ? def.w : 0.4) * 0.45;
  const padZ = (def ? def.d : 0.4) * 0.45;
  const minX = -h.width / 2 + h.wall + padX;
  const maxX = h.width / 2 - h.wall - padX;
  const minZ = -h.depth / 2 + h.wall + padZ;
  const maxZ = h.depth / 2 - 0.08 - padZ;
  return {
    x: Math.max(minX, Math.min(maxX, x)),
    z: Math.max(minZ, Math.min(maxZ, z)),
    y: floorY(h, floor)
  };
}

function pick(ev) {
  const rect = renderer.domElement.getBoundingClientRect();
  const x = ((ev.clientX - rect.left) / rect.width) * 2 - 1;
  const y = -((ev.clientY - rect.top) / rect.height) * 2 + 1;
  pointer.set(x, y);
  raycaster.setFromCamera(pointer, camera);
  const objs = [];
  if (furnitureRoot) furnitureRoot.traverse((o) => { if (o.isMesh) objs.push(o); });
  if (avatarMesh) avatarMesh.traverse((o) => { if (o.isMesh) objs.push(o); });
  if (houseGroup) houseGroup.traverse((o) => { if (o.isMesh && o.userData.kind === "floor") objs.push(o); });
  return raycaster.intersectObjects(objs, false);
}

function floorHit(ev) {
  const hits = pick(ev);
  return hits.find((h) => h.object.userData.kind === "floor") || null;
}

function onPointerDown(ev) {
  if (mode !== "hud") return;
  if (ev.target.closest && ev.target.closest("button, a, .sheet, .tools, .houses, .navbtn, .zoombar, .topline, .progress")) return;
  SFX.unlockAudio();
  dragMoved = false;
  const hits = pick(ev);
  const furnHit = hits.find((h) => h.object.userData.pickRoot && h.object.userData.pickRoot.userData.kind === "furniture");
  const avHit = hits.find((h) => h.object.userData.pickRoot && h.object.userData.pickRoot.userData.kind === "avatar");
  if (placingId) {
    const fl = hits.find((h) => h.object.userData.kind === "floor");
    if (fl) {
      placeAt(fl);
      ignoreClick = true;
    }
    return;
  }
  if (furnHit) {
    selectObject(furnHit.object.userData.pickRoot);
    dragging = true;
    controls.enabled = false;
    SFX.tap();
    ev.preventDefault();
    return;
  }
  if (avHit) {
    selectObject(avatarMesh);
    dragging = true;
    controls.enabled = false;
    SFX.tap();
    ev.preventDefault();
    return;
  }
  selected = null;
  updateTools();
  $("hint").classList.remove("on");
}

function onPointerMove(ev) {
  if (!dragging || !selected || mode !== "hud") return;
  const fl = floorHit(ev);
  if (!fl) return;
  dragMoved = true;
  const def = selected.userData.kind === "furniture" ? furnitureById(selected.userData.item.type) : { w: 0.5, d: 0.5 };
  const floor = fl.object.userData.floor || 0;
  const c = clampToHouse(fl.point.x, fl.point.z, floor, def);
  selected.position.set(c.x, c.y, c.z);
  if (selected.userData.kind === "avatar") {
    selected.userData.baseY = c.y;
    selected.userData.floor = floor;
  }
}

function onPointerUp() {
  if (!dragging) {
    controls.enabled = true;
    return;
  }
  dragging = false;
  controls.enabled = true;
  if (!selected) return;
  if (selected.userData.kind === "furniture" && selected.userData.item) {
    selected.userData.item.x = selected.position.x;
    selected.userData.item.y = selected.position.y;
    selected.userData.item.z = selected.position.z;
    persist();
  } else if (selected.userData.kind === "avatar") {
    save.avatarPos[save.currentHouse] = {
      x: selected.position.x,
      z: selected.position.z,
      rot: selected.rotation.y,
      floor: selected.userData.floor || 0
    };
    persist();
  }
}

function placeAt(fl) {
  const def = furnitureById(placingId);
  if (!def) return;
  const floor = fl.object.userData.floor || 0;
  const c = clampToHouse(fl.point.x, fl.point.z, floor, def);
  const item = {
    uid: "f" + Date.now() + "_" + (uid++),
    type: def.id,
    x: c.x, y: c.y, z: c.z,
    rot: 0,
    color: def.color
  };
  layoutOf(save.currentHouse).push(item);
  const mesh = spawnFurniture(item, true);
  persist();
  SFX.place();
  awardStar(def.id);
  placingId = null;
  $("furnSheet").classList.remove("on");
  $("furnBtn").classList.remove("on");
  $("hint").textContent = "Placed " + def.name + "! Drag to move it.";
  $("hint").classList.add("on");
  return mesh;
}

function rotateSelected(dir) {
  if (!selected) return;
  selected.rotation.y += dir * Math.PI / 8;
  if (selected.userData.kind === "furniture" && selected.userData.item) {
    selected.userData.item.rot = selected.rotation.y;
  } else if (selected.userData.kind === "avatar") {
    save.avatarPos[save.currentHouse].rot = selected.rotation.y;
  }
  persist();
  SFX.rotate();
}

function removeSelected() {
  if (!selected || selected.userData.kind !== "furniture") return;
  const uidSel = selected.userData.uid;
  save.layouts[save.currentHouse] = layoutOf(save.currentHouse).filter((it) => it.uid !== uidSel);
  furnitureRoot.remove(selected);
  selected = null;
  persist();
  updateTools();
  SFX.remove();
}

function recolorSelected(color) {
  if (!selected || selected.userData.kind !== "furniture") return;
  recolorFurniture(selected, color);
  selected.userData.item.color = color;
  persist();
  SFX.tap();
}

function fillTints() {
  const box = $("tints");
  box.innerHTML = "";
  TINTS.forEach((c) => {
    const b = document.createElement("button");
    b.className = "swatch";
    b.style.background = "#" + c.toString(16).padStart(6, "0");
    b.setAttribute("aria-label", "Colour");
    b.addEventListener("click", () => recolorSelected(c));
    box.appendChild(b);
  });
}

function fillFurnitureMenu() {
  const cats = $("furnCats");
  cats.innerHTML = "";
  FURNITURE_CATEGORIES.forEach((c) => {
    const b = document.createElement("button");
    b.className = "cat" + (c.id === furnCat ? " on" : "");
    b.textContent = c.emoji + " " + c.name;
    b.addEventListener("click", () => { furnCat = c.id; SFX.tap(); fillFurnitureMenu(); });
    cats.appendChild(b);
  });
  const items = $("furnItems");
  items.innerHTML = "";
  FURNITURE.filter((f) => f.cat === furnCat).forEach((f) => {
    const b = document.createElement("button");
    b.className = "item" + (placingId === f.id ? " on" : "");
    const chip = f.planet ? "<i class='pchip' style='background:#" + f.color.toString(16).padStart(6, "0") + "'></i>" : "";
    b.innerHTML = "<span class='em'>" + f.emoji + "</span><span>" + f.name + "</span>" + chip;
    b.addEventListener("click", () => {
      placingId = f.id;
      selected = null;
      updateTools();
      $("furnSheet").classList.remove("on");
      $("furnBtn").classList.remove("on");
      $("hint").textContent = "Tap a floor to put down the " + f.name + ".";
      $("hint").classList.add("on");
      SFX.tap();
    });
    items.appendChild(b);
  });
}

function fillHouses() {
  const box = $("housePicker");
  box.innerHTML = "";
  HOUSES.forEach((h) => {
    const locked = !save.unlocked.includes(h.id);
    const b = document.createElement("button");
    b.className = "housebtn" + (save.currentHouse === h.id ? " on" : "") + (locked ? " lock" : "");
    b.innerHTML = (locked ? "🔒 " : "🏠 ") + h.name + "<br><span style='font-weight:600;font-size:14px'>" + (locked ? ("Need " + h.unlockStars + " stars") : h.sizeLabel) + "</span>";
    b.addEventListener("click", () => {
      if (locked) { SFX.tap(); $("hint").textContent = "Decorate to earn stars and unlock " + h.name + "!"; $("hint").classList.add("on"); return; }
      save.currentHouse = h.id;
      persist();
      rebuildWorld();
      fillHouses();
      $("housePicker").classList.remove("on");
      $("houseBtn").classList.remove("on");
      SFX.whoosh();
    });
    box.appendChild(b);
  });
}

function fillPlanets() {
  const grid = $("planetGrid");
  grid.innerHTML = "";
  PLANETS.forEach((p) => {
    const b = document.createElement("button");
    b.className = "planet-card " + p.id + (save.planet === p.id ? " on" : "");
    const sw = {
      sky: ["#4aa8ff", "#ff8fc4", "#8ec8ff", "#ffb6dc"],
      land: ["#ffe566", "#6fcf45", "#ff9a3c", "#ffc14a"],
      ocean: ["#0d4a86", "#2f86c4", "#e23b3b", "#ff7a2e", "#9b4dff"]
    }[p.id] || [];
    b.innerHTML = "<div class='em'>" + p.emoji + "</div><div class='nm'>" + p.name + "</div><div class='ds'>" + p.blurb + "</div><div class='swatches'>" + sw.map((c) => "<i style='background:" + c + "'></i>").join("") + "</div>";
    b.addEventListener("click", () => {
      save.planet = p.id;
      persist();
      SFX.whoosh();
      enterPlay();
    });
    grid.appendChild(b);
  });
}

function fillAvatarTabs() {
  const tabs = [
    ["skin", "Skin"], ["hairStyle", "Hair"], ["hairColor", "Hair colour"],
    ["face", "Face"], ["outfit", "Outfit"], ["outfitColor", "Clothes colour"],
    ["shoes", "Shoes"], ["shoeColor", "Shoe colour"], ["accessory", "Extras"]
  ];
  const bar = $("avatarTabs");
  bar.innerHTML = "";
  tabs.forEach(([id, name]) => {
    const b = document.createElement("button");
    b.className = "tab" + (creatorTab === id ? " on" : "");
    b.textContent = name;
    b.addEventListener("click", () => { creatorTab = id; SFX.tap(); fillAvatarTabs(); fillAvatarChoices(); });
    bar.appendChild(b);
  });
}

function fillAvatarChoices() {
  const box = $("avatarChoices");
  box.innerHTML = "";
  const map = {
    skin: AVATAR.skins, hairStyle: AVATAR.hairStyles, hairColor: AVATAR.hairColors,
    face: AVATAR.faces, outfit: AVATAR.outfits, outfitColor: AVATAR.outfitColors,
    shoes: AVATAR.shoes, shoeColor: AVATAR.shoeColors, accessory: AVATAR.accessories
  };
  const list = map[creatorTab] || [];
  const colorTabs = { skin: 1, hairColor: 1, outfitColor: 1, shoeColor: 1 };
  list.forEach((opt) => {
    const b = document.createElement("button");
    if (colorTabs[creatorTab]) {
      b.className = "swatch" + (save.avatar[creatorTab] === opt.id ? " on" : "");
      b.style.background = "#" + opt.color.toString(16).padStart(6, "0");
      b.title = opt.name;
      b.setAttribute("aria-label", opt.name);
    } else {
      b.className = "choice" + (save.avatar[creatorTab] === opt.id ? " on" : "");
      b.textContent = opt.name;
    }
    b.addEventListener("click", () => {
      save.avatar[creatorTab] = opt.id;
      persist();
      refreshPreviewAvatar();
      fillAvatarChoices();
      SFX.tap();
    });
    box.appendChild(b);
  });
}

function refreshPreviewAvatar() {
  if (!previewScene) return;
  if (previewAvatar) previewScene.remove(previewAvatar);
  previewAvatar = buildAvatar(save.avatar);
  previewAvatar.position.y = 0;
  previewScene.add(previewAvatar);
}

function setupPreview() {
  const canvas = $("preview");
  previewRenderer = makeRenderer(canvas, true);
  previewRenderer.setClearColor(0x000000, 0);
  previewScene = new THREE.Scene();
  previewCam = new THREE.PerspectiveCamera(35, 1, 0.1, 40);
  previewCam.position.set(0.15, 1.15, 3.55);
  previewControls = new OrbitControls(previewCam, canvas);
  previewControls.enablePan = false;
  previewControls.minDistance = 2.2;
  previewControls.maxDistance = 5;
  previewControls.target.set(0, 0.82, 0);
  previewControls.enableDamping = true;
  previewScene.add(new THREE.HemisphereLight(0xffffff, 0xffd6ef, 1.1));
  const sun = new THREE.DirectionalLight(0xfff4d8, 1.05);
  sun.position.set(2, 4, 3);
  previewScene.add(sun);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.75, 0.08, 24), new THREE.MeshStandardMaterial({ color: 0xffe0f0, roughness: 0.7 }));
  disc.position.y = -0.04;
  previewScene.add(disc);
  refreshPreviewAvatar();
}

function enterCreator() {
  show("creator");
  $("avatarDone").textContent = save.started ? "Save look ▶" : "Next ▶";
  fillAvatarTabs();
  fillAvatarChoices();
  refreshPreviewAvatar();
  resize();
}

function enterPlanets() {
  show("planets");
  fillPlanets();
}

function enterPlay() {
  save.started = true;
  persist();
  show("hud");
  rebuildWorld();
  $("hint").classList.remove("on");
}

function boot() {
  const canvas = $("view");
  try {
    renderer = makeRenderer(canvas, false);
  } catch (e) {
    $("nogl").classList.add("on");
    return;
  }
  if (!renderer.getContext()) {
    $("nogl").classList.add("on");
    return;
  }
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(50, 1, 0.1, 140);
  controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.08;
  controls.maxPolarAngle = Math.PI * 0.48;
  controls.minPolarAngle = 0.18;
  controls.enablePan = true;
  controls.screenSpacePanning = false;
  controls.touches = { ONE: THREE.TOUCH.ROTATE, TWO: THREE.TOUCH.DOLLY_PAN };

  setupLights(scene, currentPlanet());
  raycaster = new THREE.Raycaster();
  pointer = new THREE.Vector2();
  setupPreview();
  resize();
  muteIcon();
  fillTints();

  if (save.started) $("continueBtn").hidden = false;

  $("playBtn").addEventListener("click", () => { SFX.unlockAudio(); SFX.tap(); enterCreator(); });
  $("continueBtn").addEventListener("click", () => { SFX.unlockAudio(); SFX.tap(); enterPlay(); });
  $("creatorBack").addEventListener("click", () => { SFX.tap(); show("title"); });
  $("avatarDone").addEventListener("click", () => {
    SFX.tap();
    persist();
    if (save.started && mode === "creator" && $("avatarDone").textContent.indexOf("Save") !== -1) enterPlay();
    else enterPlanets();
  });
  $("planetBack").addEventListener("click", () => { SFX.tap(); enterCreator(); });
  ["muteTitle", "muteCreator", "mutePlanet", "muteHud"].forEach((id) => $(id).addEventListener("click", toggleMute));

  $("furnBtn").addEventListener("click", () => {
    const open = !$("furnSheet").classList.contains("on");
    $("furnSheet").classList.toggle("on", open);
    $("furnBtn").classList.toggle("on", open);
    $("housePicker").classList.remove("on");
    $("houseBtn").classList.remove("on");
    if (open) fillFurnitureMenu();
    SFX.tap();
  });
  $("houseBtn").addEventListener("click", () => {
    const open = !$("housePicker").classList.contains("on");
    fillHouses();
    $("housePicker").classList.toggle("on", open);
    $("houseBtn").classList.toggle("on", open);
    $("furnSheet").classList.remove("on");
    $("furnBtn").classList.remove("on");
    SFX.tap();
  });
  $("planetBtn").addEventListener("click", () => { SFX.tap(); enterPlanets(); });
  $("avatarBtn").addEventListener("click", () => { SFX.tap(); enterCreator(); $("avatarDone").textContent = "Save look ▶"; });
  $("rotLeft").addEventListener("click", () => rotateSelected(-1));
  $("rotRight").addEventListener("click", () => rotateSelected(1));
  $("removeBtn").addEventListener("click", removeSelected);
  $("doneBtn").addEventListener("click", () => { selected = null; updateTools(); $("hint").classList.remove("on"); SFX.tap(); });
  $("zoomIn").addEventListener("click", () => { camera.position.lerp(controls.target, 0.18); controls.update(); SFX.tap(); });
  $("zoomOut").addEventListener("click", () => { camera.position.sub(controls.target).multiplyScalar(1.18).add(controls.target); controls.update(); SFX.tap(); });
  $("zoomReset").addEventListener("click", () => { resetCamera(); SFX.tap(); });
  $("celeOk").addEventListener("click", () => { $("celebrate").classList.remove("on"); SFX.tap(); fillHouses(); });

  canvas.addEventListener("pointerdown", onPointerDown, true);
  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", onPointerUp);
  window.addEventListener("resize", resize);

  $("avatarDone").textContent = "Next ▶";

  function loop() {
    requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    if (mode === "hud") {
      controls.update();
      tickPlanet(planetGroup, t);
      tickAvatar(avatarMesh, t);
      renderer.render(scene, camera);
    } else if (mode === "creator") {
      previewControls.update();
      if (previewAvatar) previewAvatar.rotation.y = Math.sin(t * 0.4) * 0.25;
      tickAvatar(previewAvatar, t);
      previewRenderer.render(previewScene, previewCam);
    } else {
      renderer.render(scene, camera);
    }
  }
  loop();

  window.__dollhouse = {
    save,
    get mode() { return mode; },
    enterCreator, enterPlanets, enterPlay, rebuildWorld,
    placeById(id, x, z, floor) {
      const def = furnitureById(id);
      const spec = currentHouse();
      const fl = floor || 0;
      const c = clampToHouse(x || 0, z || 0, fl, def);
      const item = { uid: "t" + (uid++), type: id, x: c.x, y: c.y, z: c.z, rot: 0, color: def.color };
      layoutOf(spec.id).push(item);
      spawnFurniture(item, false);
      awardStar(id);
      persist();
      return item;
    },
    unlockCheck: checkUnlocks,
    reset() {
      localStorage.removeItem("kq_dollhouse_v1");
      location.reload();
    }
  };
}

boot();
