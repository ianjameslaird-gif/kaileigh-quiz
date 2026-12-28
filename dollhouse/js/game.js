import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import {
  HOUSES, PLANETS, FURNITURE, FURNITURE_CATEGORIES, TINTS, AVATAR, CHORES,
  houseById, planetById, furnitureById
} from "./data.js";
import { loadSave, writeSave } from "./save.js";
import { SFX } from "./audio.js";
import {
  buildHouse, buildPlanet, buildFurniture, recolorFurniture,
  buildAvatar, tickPlanet, tickAvatar, tickDoors, buildChores, tickChores
} from "./builders.js";

const $ = (id) => document.getElementById(id);

const save = loadSave();
SFX.setMuted(!!save.muted);

let renderer, previewRenderer, scene, camera, controls, previewScene, previewCam, previewControls;
let planetGroup, houseGroup, furnitureRoot, avatarMesh, previewAvatar, choreGroup;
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
  r.toneMappingExposure = 1.16;
  return r;
}

function setupLights(sc, planet) {
  sc.background = new THREE.Color(planet.sky);
  sc.fog = new THREE.Fog(planet.fog, 48, 110);
  hemiLight = new THREE.HemisphereLight(0xfff7f0, 0xf3e6d8, 0.78);
  sc.add(hemiLight);
  ambLight = new THREE.AmbientLight(0xffffff, 0.62);
  sc.add(ambLight);
  sunLight = new THREE.DirectionalLight(0xfff8f2, 1.28);
  sunLight.position.set(7, 15, 8);
  sunLight.castShadow = true;
  sunLight.shadow.mapSize.set(1024, 1024);
  sunLight.shadow.camera.near = 1;
  sunLight.shadow.camera.far = 42;
  sunLight.shadow.camera.left = -16;
  sunLight.shadow.camera.right = 16;
  sunLight.shadow.camera.top = 16;
  sunLight.shadow.camera.bottom = -16;
  sunLight.shadow.bias = -0.0008;
  sc.add(sunLight);
  fillLight = new THREE.DirectionalLight(0xffffff, 0.55);
  fillLight.position.set(-7, 8, 9);
  sc.add(fillLight);
}

function applyPlanetLook(planet) {
  scene.background = new THREE.Color(planet.sky);
  if (scene.fog) {
    scene.fog.color.setHex(planet.fog);
    scene.fog.near = 48;
    scene.fog.far = 110;
  }
  if (hemiLight) {
    hemiLight.color.setHex(0xfff7f0);
    hemiLight.groundColor.setHex(0xf3e6d8);
    hemiLight.intensity = 0.78;
  }
  if (sunLight) {
    sunLight.color.setHex(0xfff8f2);
    sunLight.intensity = 1.28;
  }
  if (ambLight) ambLight.intensity = 0.62;
  if (fillLight) fillLight.intensity = 0.55;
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

let focusRoomId = null;

function houseSpan(h) {
  const extraW = h.style === "townhouse" ? 2.4 : h.style === "manor" ? 1.6 : 0.8;
  const extraH = h.style === "manor" ? 3.2 : h.style === "cottage" ? 2.3 : 2.0;
  return { w: h.width + extraW, h: h.floors * h.floorH + extraH, d: h.depth + 1.4 };
}

function resetCamera() {
  focusRoomId = null;
  fillRooms();
  const h = currentHouse();
  const span = houseSpan(h);
  const short = window.innerHeight < 500;
  const aspect = camera.aspect || 1;
  const portrait = aspect < 0.85;
  controls.target.set(0, span.h * (short ? 0.5 : portrait ? 0.46 : 0.44), 0.15);
  let fit = 1.08;
  if (aspect < 0.55) fit = h.width > 10 ? 1.72 : 1.68;
  else if (aspect < 0.72) fit = h.width > 10 ? 1.28 : 1.12;
  else if (aspect < 1.05) fit = h.width > 10 ? 1.08 : 0.98;
  else if (short) fit = 1.08;
  const dist = (Math.max(span.w, span.d) * 0.98 + 2.6) * fit;
  camera.position.set(dist * 0.5, span.h * 0.38 + 1.05, dist * 1.05);
  controls.target.set(0, span.h * (portrait ? 0.5 : 0.46), 0.1);
  controls.minDistance = 3.2;
  controls.maxDistance = dist + 14;
  controls.update();
}

function focusRoom(room) {
  if (!room) { resetCamera(); return; }
  focusRoomId = room.id + ":" + room.floor;
  const h = currentHouse();
  const cx = (room.x0 + room.x1) / 2;
  const cy = room.floor * h.floorH + h.floorH * 0.48;
  const cz = (room.z0 + room.z1) / 2;
  controls.target.set(cx, cy, cz);
  const aspect = camera.aspect || 1;
  const dist = aspect < 0.7 ? 5.4 : 4.6;
  camera.position.set(cx + dist * 0.28, cy + 1.15, cz + dist);
  controls.update();
  fillRooms();
  $("hint").textContent = room.name;
  $("hint").classList.add("on");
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
  if (choreGroup) scene.remove(choreGroup);

  const planet = currentPlanet();
  applyPlanetLook(planet);

  const spec = currentHouse();
  planetGroup = buildPlanet(planet, spec);
  scene.add(planetGroup);

  houseGroup = buildHouse(spec);
  scene.add(houseGroup);

  furnitureRoot = new THREE.Group();
  scene.add(furnitureRoot);
  (save.layouts[spec.id] || []).forEach((item) => spawnFurniture(item, false));

  avatarMesh = buildAvatar(save.avatar);
  const pos = save.avatarPos[spec.id] || { x: 0, z: 0.5, rot: 0, floor: 0 };
  avatarMesh.position.set(pos.x, floorY(spec, pos.floor || 0), pos.z);
  avatarMesh.rotation.y = pos.rot || 0;
  avatarMesh.scale.setScalar(1.12);
  avatarMesh.userData.baseY = avatarMesh.position.y;
  avatarMesh.userData.floor = pos.floor || 0;
  scene.add(avatarMesh);

  choreGroup = buildChores(planet, spec);
  scene.add(choreGroup);
  choreWait = {};

  selected = null;
  placingId = null;
  updateTools();
  updateHud();
  resetCamera();
  $("hint").textContent = "Tap chores around the house to earn points.";
  $("hint").classList.add("on");
}

function spawnFurniture(item, selectIt) {
  const def = furnitureById(item.type);
  if (!def) return null;
  const mesh = buildFurniture(item.type, item.color || def.color);
  const placed = clampToHouse(item.x, item.z, Math.round((item.y - 0.12) / currentHouse().floorH) || 0, def);
  item.x = placed.x;
  item.z = placed.z;
  item.y = placed.y;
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

function updateHud() {
  const h = currentHouse();
  $("houseName").textContent = h.name;
  const next = HOUSES.find((x) => !save.unlocked.includes(x.id));
  const pts = save.points || 0;
  if (!next) {
    $("starLab").textContent = pts + " points · All houses unlocked!";
    $("starBar").style.width = "100%";
  } else {
    $("starLab").textContent = pts + " / " + next.unlockPoints + " points to unlock " + next.name;
    $("starBar").style.width = Math.min(100, (pts / next.unlockPoints) * 100) + "%";
  }
}

function awardPoints(n, label) {
  save.points = (save.points || 0) + n;
  save.stars = save.points;
  SFX.star();
  persist();
  updateHud();
  checkUnlocks();
  $("hint").textContent = label + "! +" + n + " point" + (n === 1 ? "" : "s") + ".";
  $("hint").classList.add("on");
}

function checkUnlocks() {
  HOUSES.forEach((h) => {
    if (h.id === "small") return;
    if ((save.points || 0) >= h.unlockPoints && !save.unlocked.includes(h.id)) {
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

let choreWait = {};

function choreDef(id) {
  const list = CHORES[save.planet] || CHORES.land;
  return list.find((c) => c.id === id);
}

function completeChore(mesh) {
  if (!mesh || !mesh.userData.active) return;
  const def = choreDef(mesh.userData.choreId);
  mesh.userData.active = false;
  mesh.visible = false;
  choreWait[mesh.userData.choreId] = performance.now() + ((def && def.respawn) || 18) * 1000;
  awardPoints((def && def.points) || 1, def ? def.name : "Chore done");
}

function tickChoreRespawn(now) {
  if (!choreGroup) return;
  choreGroup.children.forEach((mesh) => {
    const id = mesh.userData.choreId;
    if (!id || mesh.userData.active) return;
    if (choreWait[id] && now >= choreWait[id]) {
      mesh.userData.active = true;
      mesh.visible = true;
      delete choreWait[id];
    }
  });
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
  if (houseGroup) houseGroup.traverse((o) => { if (o.isMesh && (o.userData.kind === "floor" || o.userData.door)) objs.push(o); });
  if (choreGroup) choreGroup.traverse((o) => { if (o.isMesh && o.userData.chore) objs.push(o); });
  return raycaster.intersectObjects(objs, false);
}

function floorHit(ev) {
  const hits = pick(ev);
  return hits.find((h) => h.object.userData.kind === "floor") || null;
}

function onPointerDown(ev) {
  if (mode !== "hud") return;
  if (ev.target.closest && ev.target.closest("button, a, .sheet, .tools, .houses, .navbtn, .zoombar, .topline, .progress, .rooms")) return;
  SFX.unlockAudio();
  dragMoved = false;
  const hits = pick(ev);
  const furnHit = hits.find((h) => h.object.userData.pickRoot && h.object.userData.pickRoot.userData.kind === "furniture");
  const avHit = hits.find((h) => h.object.userData.pickRoot && h.object.userData.pickRoot.userData.kind === "avatar");
  const doorHit = hits.find((h) => h.object.userData.door);
  const choreHit = hits.find((h) => h.object.userData.chore && h.object.userData.pickRoot && h.object.userData.pickRoot.userData.active);
  if (placingId) {
    const fl = hits.find((h) => h.object.userData.kind === "floor");
    if (fl) {
      placeAt(fl);
      ignoreClick = true;
    }
    return;
  }
  if (doorHit && (!furnHit || hits.indexOf(doorHit) < hits.indexOf(furnHit)) && (!avHit || hits.indexOf(doorHit) < hits.indexOf(avHit))) {
    toggleDoor();
    return;
  }
  if (choreHit) {
    completeChore(choreHit.object.userData.pickRoot);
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
  placingId = null;
  $("furnSheet").classList.remove("on");
  $("furnBtn").classList.remove("on");
  $("hint").textContent = "Placed " + def.name + "! Drag to move it.";
  $("hint").classList.add("on");
  return mesh;
}

function toggleDoor() {
  if (!houseGroup || !houseGroup.userData.doors) return;
  houseGroup.userData.doorOpen = !houseGroup.userData.doorOpen;
  SFX.door(houseGroup.userData.doorOpen);
  $("hint").textContent = houseGroup.userData.doorOpen ? "The front door is open." : "The front door is closed.";
  $("hint").classList.add("on");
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

const thumbCache = new Map();
let thumbRenderer, thumbScene, thumbCam;

function furnitureThumb(def) {
  const key = def.id + ":" + def.color;
  if (thumbCache.has(key)) return thumbCache.get(key);
  if (!thumbRenderer) {
    const canvas = document.createElement("canvas");
    canvas.width = 128;
    canvas.height = 128;
    thumbRenderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, preserveDrawingBuffer: true });
    thumbRenderer.setClearColor(0x000000, 0);
    thumbRenderer.outputColorSpace = THREE.SRGBColorSpace;
    thumbScene = new THREE.Scene();
    thumbScene.add(new THREE.HemisphereLight(0xffffff, 0xffe6f2, 1.15));
    const sun = new THREE.DirectionalLight(0xfff8f0, 1.1);
    sun.position.set(2, 4, 3);
    thumbScene.add(sun);
    thumbCam = new THREE.PerspectiveCamera(32, 1, 0.1, 20);
  }
  const mesh = buildFurniture(def.id, def.color);
  thumbScene.add(mesh);
  const box = new THREE.Box3().setFromObject(mesh);
  const size = box.getSize(new THREE.Vector3());
  const center = box.getCenter(new THREE.Vector3());
  const span = Math.max(size.x, size.y, size.z, 0.6);
  thumbCam.position.set(center.x + span * 1.15, center.y + span * 0.85, center.z + span * 1.35);
  thumbCam.lookAt(center);
  thumbRenderer.render(thumbScene, thumbCam);
  const url = thumbRenderer.domElement.toDataURL("image/png");
  thumbScene.remove(mesh);
  thumbCache.set(key, url);
  return url;
}

function fillFurnitureMenu() {
  const cats = $("furnCats");
  cats.innerHTML = "";
  FURNITURE_CATEGORIES.forEach((c) => {
    const b = document.createElement("button");
    b.className = "cat" + (c.id === furnCat ? " on" : "");
    b.textContent = c.name;
    b.addEventListener("click", () => { furnCat = c.id; SFX.tap(); fillFurnitureMenu(); });
    cats.appendChild(b);
  });
  const items = $("furnItems");
  items.innerHTML = "";
  FURNITURE.filter((f) => f.cat === furnCat).forEach((f) => {
    const b = document.createElement("button");
    b.className = "item" + (placingId === f.id ? " on" : "");
    const chip = f.planet ? "<i class='pchip' style='background:#" + f.color.toString(16).padStart(6, "0") + "'></i>" : "";
    b.innerHTML = "<img alt='' src='" + furnitureThumb(f) + "'><span>" + f.name + "</span>" + chip;
    b.addEventListener("click", () => {
      placingId = f.id;
      selected = null;
      updateTools();
      $("furnSheet").classList.remove("on");
      $("furnBtn").classList.remove("on");
      $("hud").classList.remove("furn-open");
      $("hint").textContent = "Tap a floor to put down the " + f.name + ".";
      $("hint").classList.add("on");
      SFX.tap();
    });
    items.appendChild(b);
  });
}

function fillRooms() {
  const bar = $("roomBar");
  if (!bar) return;
  bar.innerHTML = "";
  const all = document.createElement("button");
  all.className = "roombtn" + (!focusRoomId ? " on" : "");
  all.textContent = "Whole house";
  all.addEventListener("click", () => { SFX.tap(); resetCamera(); });
  bar.appendChild(all);
  currentHouse().rooms.forEach((room) => {
    const b = document.createElement("button");
    const id = room.id + ":" + room.floor;
    b.className = "roombtn" + (focusRoomId === id ? " on" : "");
    b.textContent = room.name;
    b.addEventListener("click", () => { SFX.tap(); focusRoom(room); });
    bar.appendChild(b);
  });
}

function fillHouses() {
  const box = $("housePicker");
  box.innerHTML = "";
  HOUSES.forEach((h) => {
    const locked = !save.unlocked.includes(h.id);
    const b = document.createElement("button");
    b.className = "housebtn" + (save.currentHouse === h.id ? " on" : "") + (locked ? " lock" : "");
    b.innerHTML = (locked ? "🔒 " : "🏠 ") + h.name + "<br><span style='font-weight:600;font-size:14px'>" + (locked ? ("Need " + h.unlockPoints + " points") : h.sizeLabel) + "</span>";
    b.addEventListener("click", () => {
      if (locked) { SFX.tap(); $("hint").textContent = "Do chores to earn points and unlock " + h.name + "!"; $("hint").classList.add("on"); return; }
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

const globeCache = new Map();

function planetGlobe(planet) {
  if (globeCache.has(planet.id)) return globeCache.get(planet.id);
  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 240;
  const ctx = canvas.getContext("2d");
  const cx = 120, cy = 118, rad = 92;
  const glow = ctx.createRadialGradient(cx - 28, cy - 32, 12, cx, cy, rad);
  if (planet.id === "sky") {
    glow.addColorStop(0, "#d8f1ff");
    glow.addColorStop(0.45, "#6eb8ff");
    glow.addColorStop(1, "#ff8fc4");
  } else if (planet.id === "land") {
    glow.addColorStop(0, "#fff3a8");
    glow.addColorStop(0.4, "#8adf55");
    glow.addColorStop(1, "#3f9a32");
  } else {
    glow.addColorStop(0, "#9ad8ff");
    glow.addColorStop(0.4, "#2f86c4");
    glow.addColorStop(1, "#0d4a86");
  }
  ctx.beginPath();
  ctx.arc(cx, cy, rad, 0, Math.PI * 2);
  ctx.fillStyle = glow;
  ctx.fill();
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, rad - 1, 0, Math.PI * 2);
  ctx.clip();
  if (planet.id === "sky") {
    ctx.fillStyle = "rgba(255,182,220,.95)";
    [[78, 92, 28], [108, 78, 22], [150, 100, 26], [96, 150, 20], [158, 148, 18]].forEach(([x, y, r]) => {
      ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.fillStyle = "#8ec8ff";
    ctx.beginPath(); ctx.ellipse(120, 168, 46, 16, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ffb6dc";
    ctx.beginPath(); ctx.arc(120, 150, 10, 0, Math.PI * 2); ctx.fill();
  } else if (planet.id === "land") {
    ctx.fillStyle = "#ffe566";
    ctx.beginPath(); ctx.arc(168, 62, 22, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#5cbc3c";
    ctx.beginPath(); ctx.ellipse(90, 150, 50, 28, -0.3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = "#ff9a3c";
    [[70, 128], [96, 142], [124, 132], [150, 150]].forEach(([x, y]) => {
      ctx.beginPath(); ctx.arc(x, y, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ffe066";
      ctx.beginPath(); ctx.arc(x, y, 3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#ff9a3c";
    });
  } else {
    ctx.fillStyle = "rgba(78,176,230,.55)";
    ctx.beginPath(); ctx.ellipse(120, 150, 80, 28, 0, 0, Math.PI * 2); ctx.fill();
    [["#e23b3b", 78, 150], ["#ff7a2e", 112, 162], ["#9b4dff", 150, 148], ["#ff5a3c", 168, 168]].forEach(([col, x, y]) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x, y + 18);
      ctx.quadraticCurveTo(x - 8, y, x + 4, y - 16);
      ctx.stroke();
    });
  }
  ctx.restore();
  ctx.beginPath();
  ctx.arc(cx - 30, cy - 34, 16, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(255,255,255,.45)";
  ctx.fill();
  const url = canvas.toDataURL("image/png");
  globeCache.set(planet.id, url);
  return url;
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
    b.innerHTML = "<img class='globe' alt='' src='" + planetGlobe(p) + "'><div class='nm'>" + p.name + "</div><div class='ds'>" + p.blurb + "</div><div class='swatches'>" + sw.map((c) => "<i style='background:" + c + "'></i>").join("") + "</div>";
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
  previewCam.position.set(0.2, 1.2, 3.7);
  previewControls = new OrbitControls(previewCam, canvas);
  previewControls.enablePan = false;
  previewControls.minDistance = 2.2;
  previewControls.maxDistance = 5;
  previewControls.target.set(0, 0.9, 0);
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
  $("hint").textContent = "Tap chores around the house to earn points.";
  $("hint").classList.add("on");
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
    $("hud").classList.toggle("furn-open", open);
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
    $("hud").classList.remove("furn-open");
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

  let lastT = 0;
  function loop() {
    requestAnimationFrame(loop);
    const t = clock.getElapsedTime();
    const dt = Math.min(0.05, Math.max(0.001, t - lastT));
    lastT = t;
    if (mode === "hud") {
      controls.update();
      tickPlanet(planetGroup, t);
      tickAvatar(avatarMesh, t);
      tickDoors(houseGroup, dt);
      tickChores(choreGroup, t);
      tickChoreRespawn(performance.now());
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
    enterCreator, enterPlanets, enterPlay, rebuildWorld, toggleDoor,
    doorOpen() { return !!(houseGroup && houseGroup.userData.doorOpen); },
    doorAngle() { return houseGroup ? (houseGroup.userData.doorAngle || 0) : 0; },
    doorPose() {
      if (!houseGroup || !houseGroup.userData.doors) return null;
      const hinge = houseGroup.userData.doors[0];
      const leaf = hinge.children[0];
      const v = new THREE.Vector3();
      if (leaf) leaf.getWorldPosition(v);
      return { hingeY: hinge.rotation.y, leaf: v.toArray(), angle: houseGroup.userData.doorAngle };
    },
    doorScreen() {
      if (!houseGroup || !houseGroup.userData.doors) return null;
      const v = new THREE.Vector3();
      houseGroup.userData.doors[0].getWorldPosition(v);
      v.y += 0.8;
      v.project(camera);
      return { x: (v.x * 0.5 + 0.5) * window.innerWidth, y: (-v.y * 0.5 + 0.5) * window.innerHeight };
    },
    placeById(id, x, z, floor) {
      const def = furnitureById(id);
      const spec = currentHouse();
      const fl = floor || 0;
      const c = clampToHouse(x || 0, z || 0, fl, def);
      const item = { uid: "t" + (uid++), type: id, x: c.x, y: c.y, z: c.z, rot: 0, color: def.color };
      layoutOf(spec.id).push(item);
      spawnFurniture(item, false);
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
