import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { AVATAR, avatarColor } from "./data.js";

const geoCache = new Map();
const matCache = new Map();

function gkey(parts) { return parts.join("|"); }

export function mat(color, opts = {}) {
  const key = gkey([color, opts.rough ?? 0.62, opts.metal ?? 0.04, opts.emissive ?? 0, opts.ei ?? 0, opts.opacity ?? 1, opts.transparent ? 1 : 0]);
  if (!matCache.has(key)) {
    matCache.set(key, new THREE.MeshStandardMaterial({
      color,
      roughness: opts.rough ?? 0.62,
      metalness: opts.metal ?? 0.04,
      emissive: opts.emissive ?? 0x000000,
      emissiveIntensity: opts.ei ?? 0,
      transparent: !!opts.transparent,
      opacity: opts.opacity ?? 1,
      side: opts.side ?? THREE.FrontSide
    }));
  }
  return matCache.get(key);
}

function uniqueMat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.rough ?? 0.55,
    metalness: opts.metal ?? 0.05,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.ei ?? 0,
    transparent: !!opts.transparent,
    opacity: opts.opacity ?? 1
  });
}

export function rbox(w, h, d, r, color, opts) {
  const rad = Math.min(r, w / 2 - 0.001, h / 2 - 0.001, d / 2 - 0.001);
  const key = gkey(["rb", w, h, d, rad]);
  if (!geoCache.has(key)) geoCache.set(key, new RoundedBoxGeometry(w, h, d, 3, Math.max(0.01, rad)));
  const m = new THREE.Mesh(geoCache.get(key), opts && opts.unique ? uniqueMat(color, opts) : mat(color, opts));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function box(w, h, d, color, opts) {
  const key = gkey(["bx", w, h, d]);
  if (!geoCache.has(key)) geoCache.set(key, new THREE.BoxGeometry(w, h, d));
  const m = new THREE.Mesh(geoCache.get(key), opts && opts.unique ? uniqueMat(color, opts) : mat(color, opts));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function sph(r, color, opts) {
  const key = gkey(["sp", r, opts && opts.ws ? opts.ws : 18]);
  if (!geoCache.has(key)) geoCache.set(key, new THREE.SphereGeometry(r, opts && opts.ws ? opts.ws : 18, opts && opts.hs ? opts.hs : 14));
  const m = new THREE.Mesh(geoCache.get(key), opts && opts.unique ? uniqueMat(color, opts) : mat(color, opts));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function cyl(rt, rb, h, color, opts) {
  const seg = (opts && opts.seg) || 16;
  const key = gkey(["cy", rt, rb, h, seg]);
  if (!geoCache.has(key)) geoCache.set(key, new THREE.CylinderGeometry(rt, rb, h, seg));
  const m = new THREE.Mesh(geoCache.get(key), opts && opts.unique ? uniqueMat(color, opts) : mat(color, opts));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function cone(r, h, color, opts) {
  const key = gkey(["cn", r, h]);
  if (!geoCache.has(key)) geoCache.set(key, new THREE.ConeGeometry(r, h, 16));
  const m = new THREE.Mesh(geoCache.get(key), opts && opts.unique ? uniqueMat(color, opts) : mat(color, opts));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

export function torus(r, t, color, opts) {
  const key = gkey(["to", r, t]);
  if (!geoCache.has(key)) geoCache.set(key, new THREE.TorusGeometry(r, t, 10, 20));
  const m = new THREE.Mesh(geoCache.get(key), opts && opts.unique ? uniqueMat(color, opts) : mat(color, opts));
  m.castShadow = true;
  m.receiveShadow = true;
  return m;
}

function add(g, mesh, x, y, z, rx, ry, rz) {
  mesh.position.set(x || 0, y || 0, z || 0);
  if (rx) mesh.rotation.x = rx;
  if (ry) mesh.rotation.y = ry;
  if (rz) mesh.rotation.z = rz;
  g.add(mesh);
  return mesh;
}

function tintable(mesh) {
  mesh.userData.tint = true;
  return mesh;
}

function wood(g, w, h, d, x, y, z, color = 0xc9844a) {
  return add(g, rbox(w, h, d, 0.04, color), x, y, z);
}

/* ---------------- Furniture ---------------- */

const FURN = {
  bed(color) {
    const g = new THREE.Group();
    wood(g, 1.7, 0.12, 1.15, 0, 0.18, 0, 0xd7a066);
    add(g, rbox(1.58, 0.16, 1.02, 0.06, 0xfff6ea), 0, 0.32, 0);
    tintable(add(g, rbox(1.5, 0.1, 0.95, 0.05, color, { unique: true }), 0, 0.42, 0.02));
    add(g, rbox(0.42, 0.12, 0.32, 0.05, 0xfff8f0), -0.48, 0.5, -0.28);
    add(g, rbox(0.42, 0.12, 0.32, 0.05, 0xfff8f0), 0.0, 0.5, -0.28);
    add(g, rbox(1.7, 0.72, 0.1, 0.05, 0xe8b070), 0, 0.62, -0.52);
    add(g, sph(0.08, 0xffd36a), -0.7, 0.98, -0.52);
    add(g, sph(0.08, 0xffd36a), 0.7, 0.98, -0.52);
    [[-0.75, -0.48], [0.75, -0.48], [-0.75, 0.48], [0.75, 0.48]].forEach(([x, z]) => add(g, cyl(0.05, 0.06, 0.18, 0xb07840), x, 0.09, z));
    return g;
  },
  bunk(color) {
    const g = new THREE.Group();
    const post = (x, z) => add(g, rbox(0.08, 1.7, 0.08, 0.02, 0xd7a066), x, 0.85, z);
    post(-0.72, -0.46); post(0.72, -0.46); post(-0.72, 0.46); post(0.72, 0.46);
    [0.38, 1.12].forEach((y, i) => {
      add(g, rbox(1.5, 0.1, 0.98, 0.04, 0xfff6ea), 0, y, 0);
      tintable(add(g, rbox(1.42, 0.08, 0.9, 0.04, i ? color : 0xffc0d8, { unique: true }), 0, y + 0.08, 0));
      add(g, rbox(0.36, 0.1, 0.26, 0.04, 0xfff8f0), -0.45, y + 0.16, -0.28);
    });
    for (let i = 0; i < 4; i++) add(g, rbox(0.08, 0.08, 0.7, 0.02, 0xc9844a), 0.72, 0.5 + i * 0.28, 0.1);
    return g;
  },
  nightstand(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(0.55, 0.48, 0.45, 0.05, color, { unique: true }), 0, 0.3, 0));
    add(g, rbox(0.42, 0.04, 0.02, 0.01, 0xfff4d8), 0, 0.34, 0.23);
    add(g, sph(0.035, 0xffd36a), 0, 0.34, 0.25);
    add(g, rbox(0.58, 0.05, 0.48, 0.02, 0xfff1dc), 0, 0.56, 0);
    return g;
  },
  wardrobe(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.05, 1.7, 0.55, 0.06, color, { unique: true }), 0, 0.85, 0));
    add(g, rbox(0.46, 1.5, 0.04, 0.02, 0xfff6ea), -0.24, 0.88, 0.27);
    add(g, rbox(0.46, 1.5, 0.04, 0.02, 0xfff6ea), 0.24, 0.88, 0.27);
    add(g, sph(0.04, 0xffd36a), -0.06, 0.88, 0.3);
    add(g, sph(0.04, 0xffd36a), 0.06, 0.88, 0.3);
    add(g, rbox(1.12, 0.08, 0.6, 0.03, 0xffe0b8), 0, 1.72, 0);
    return g;
  },
  crib(color) {
    const g = new THREE.Group();
    add(g, rbox(1.15, 0.08, 0.7, 0.03, 0xfff4e0), 0, 0.28, 0);
    tintable(add(g, rbox(1.05, 0.08, 0.6, 0.03, color, { unique: true }), 0, 0.36, 0));
    const rail = (x, z, w, d) => add(g, rbox(w, 0.5, d, 0.02, 0xfff8ee), x, 0.58, z);
    rail(0, -0.33, 1.15, 0.05); rail(0, 0.33, 1.15, 0.05);
    rail(-0.55, 0, 0.05, 0.7); rail(0.55, 0, 0.05, 0.7);
    [[-0.52, -0.3], [0.52, -0.3], [-0.52, 0.3], [0.52, 0.3]].forEach(([x, z]) => add(g, cyl(0.035, 0.04, 0.28, 0xf0d0a0), x, 0.14, z));
    return g;
  },
  sofa(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.85, 0.32, 0.85, 0.1, color, { unique: true }), 0, 0.32, 0));
    tintable(add(g, rbox(1.85, 0.55, 0.22, 0.08, color, { unique: true }), 0, 0.62, -0.32));
    tintable(add(g, rbox(0.22, 0.42, 0.85, 0.08, color, { unique: true }), -0.82, 0.48, 0));
    tintable(add(g, rbox(0.22, 0.42, 0.85, 0.08, color, { unique: true }), 0.82, 0.48, 0));
    add(g, rbox(0.7, 0.12, 0.55, 0.05, 0xfff4ea), -0.4, 0.52, 0.05);
    add(g, rbox(0.7, 0.12, 0.55, 0.05, 0xfff4ea), 0.4, 0.52, 0.05);
    add(g, rbox(0.28, 0.28, 0.12, 0.05, 0xffd36a), -0.5, 0.62, -0.18);
    add(g, rbox(0.28, 0.28, 0.12, 0.05, 0xff9ec8), 0.5, 0.62, -0.18);
    [[-0.75, -0.3], [0.75, -0.3], [-0.75, 0.3], [0.75, 0.3]].forEach(([x, z]) => add(g, cyl(0.05, 0.05, 0.16, 0xc9844a), x, 0.08, z));
    return g;
  },
  armchair(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(0.9, 0.28, 0.85, 0.1, color, { unique: true }), 0, 0.32, 0));
    tintable(add(g, rbox(0.9, 0.58, 0.2, 0.08, color, { unique: true }), 0, 0.64, -0.32));
    tintable(add(g, rbox(0.16, 0.38, 0.8, 0.06, color, { unique: true }), -0.38, 0.48, 0));
    tintable(add(g, rbox(0.16, 0.38, 0.8, 0.06, color, { unique: true }), 0.38, 0.48, 0));
    add(g, rbox(0.55, 0.1, 0.5, 0.04, 0xfff6ea), 0, 0.5, 0.04);
    [[-0.32, -0.28], [0.32, -0.28], [-0.32, 0.28], [0.32, 0.28]].forEach(([x, z]) => add(g, cyl(0.045, 0.045, 0.16, 0xc9844a), x, 0.08, z));
    return g;
  },
  coffee(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.15, 0.08, 0.7, 0.04, color, { unique: true }), 0, 0.4, 0));
    [[-0.45, -0.25], [0.45, -0.25], [-0.45, 0.25], [0.45, 0.25]].forEach(([x, z]) => add(g, cyl(0.04, 0.045, 0.36, 0xb07840), x, 0.18, z));
    add(g, cyl(0.08, 0.1, 0.08, 0xfff4ea), 0.2, 0.48, 0);
    add(g, sph(0.07, 0xff8fb8), -0.15, 0.5, 0.05);
    return g;
  },
  dining(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.5, 0.08, 0.95, 0.04, color, { unique: true }), 0, 0.7, 0));
    [[-0.6, -0.35], [0.6, -0.35], [-0.6, 0.35], [0.6, 0.35]].forEach(([x, z]) => add(g, cyl(0.05, 0.055, 0.66, 0xb07840), x, 0.33, z));
    add(g, cyl(0.12, 0.12, 0.04, 0xfff8f0), 0, 0.76, 0);
    add(g, sph(0.08, 0xff6b7a), 0.25, 0.8, 0.1);
    add(g, sph(0.08, 0x7dcc5a), -0.22, 0.8, -0.08);
    return g;
  },
  chair(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(0.48, 0.08, 0.48, 0.04, color, { unique: true }), 0, 0.42, 0));
    tintable(add(g, rbox(0.48, 0.5, 0.08, 0.03, color, { unique: true }), 0, 0.7, -0.2));
    [[-0.18, -0.18], [0.18, -0.18], [-0.18, 0.18], [0.18, 0.18]].forEach(([x, z]) => add(g, cyl(0.03, 0.035, 0.38, 0xb07840), x, 0.19, z));
    return g;
  },
  bookshelf(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.05, 1.55, 0.38, 0.04, color, { unique: true }), 0, 0.78, 0));
    [0.28, 0.68, 1.08].forEach((y) => add(g, rbox(0.95, 0.04, 0.34, 0.01, 0xfff1dc), 0, y, 0.01));
    const books = [0xff7aa8, 0x7ad7ff, 0xffe066, 0x7dcc5a, 0xc9a0ff, 0xffb347];
    [0.42, 0.82, 1.22].forEach((y, row) => {
      for (let i = 0; i < 5; i++) add(g, rbox(0.12, 0.28, 0.22, 0.015, books[(i + row) % books.length]), -0.36 + i * 0.18, y, 0.04);
    });
    return g;
  },
  tvstand(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.25, 0.42, 0.42, 0.05, color, { unique: true }), 0, 0.28, 0));
    add(g, rbox(1.05, 0.62, 0.08, 0.03, 0x2a3148), 0, 0.82, 0.02);
    add(g, rbox(0.95, 0.52, 0.02, 0.01, 0x7ad7ff, { emissive: 0x3aa0c8, ei: 0.35 }), 0, 0.82, 0.07);
    add(g, rbox(0.28, 0.06, 0.12, 0.02, 0x3a2a5d), 0, 0.52, 0.05);
    return g;
  },
  fridge(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(0.7, 1.55, 0.65, 0.06, color, { unique: true }), 0, 0.78, 0));
    add(g, rbox(0.62, 0.02, 0.02, 0.005, 0xc9d8e8), 0, 1.05, 0.33);
    add(g, rbox(0.06, 0.28, 0.04, 0.015, 0xffd36a), 0.26, 1.22, 0.34);
    add(g, rbox(0.06, 0.22, 0.04, 0.015, 0xffd36a), 0.26, 0.7, 0.34);
    return g;
  },
  stove(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(0.75, 0.82, 0.65, 0.05, color, { unique: true }), 0, 0.41, 0));
    add(g, rbox(0.75, 0.06, 0.65, 0.02, 0x3a3148), 0, 0.85, 0);
    [[-0.18, -0.14], [0.18, -0.14], [-0.18, 0.14], [0.18, 0.14]].forEach(([x, z]) => add(g, cyl(0.1, 0.1, 0.03, 0x2a2438), x, 0.89, z));
    add(g, rbox(0.5, 0.32, 0.04, 0.02, 0x4a4060), 0, 0.42, 0.33);
    add(g, sph(0.035, 0xffd36a), -0.22, 0.72, 0.33);
    add(g, sph(0.035, 0xffd36a), 0.22, 0.72, 0.33);
    return g;
  },
  sink(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.15, 0.82, 0.6, 0.05, color, { unique: true }), 0, 0.41, 0));
    add(g, rbox(1.18, 0.06, 0.62, 0.02, 0xfff6ea), 0, 0.85, 0);
    add(g, rbox(0.42, 0.08, 0.32, 0.03, 0xd8e8f4), 0, 0.84, 0.02);
    add(g, cyl(0.025, 0.025, 0.22, 0xc0c8d4), 0, 1.0, -0.12);
    add(g, cyl(0.02, 0.02, 0.12, 0xc0c8d4), 0, 1.08, -0.04, Math.PI / 2);
    return g;
  },
  island(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.2, 0.8, 0.7, 0.05, color, { unique: true }), 0, 0.4, 0));
    add(g, rbox(1.28, 0.07, 0.78, 0.03, 0xfff6ea), 0, 0.84, 0);
    add(g, rbox(0.28, 0.08, 0.22, 0.03, 0xff9ec8), -0.3, 0.92, 0);
    add(g, cyl(0.08, 0.1, 0.12, 0xffe066), 0.28, 0.94, 0.05);
    return g;
  },
  stool(color) {
    const g = new THREE.Group();
    tintable(add(g, cyl(0.2, 0.2, 0.08, color, { unique: true }), 0, 0.58, 0));
    add(g, cyl(0.05, 0.07, 0.52, 0xc9844a), 0, 0.28, 0);
    add(g, cyl(0.16, 0.16, 0.04, 0xb07840), 0, 0.04, 0);
    return g;
  },
  tub(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.45, 0.5, 0.75, 0.12, color, { unique: true }), 0, 0.32, 0));
    add(g, rbox(1.22, 0.28, 0.55, 0.1, 0xb8ecff, { transparent: true, opacity: 0.85 }), 0, 0.38, 0);
    add(g, cyl(0.03, 0.03, 0.28, 0xd0d8e0), -0.55, 0.7, -0.22);
    add(g, sph(0.05, 0xffd36a), -0.55, 0.86, -0.22);
    [[-0.55, -0.25], [0.55, -0.25], [-0.55, 0.25], [0.55, 0.25]].forEach(([x, z]) => add(g, sph(0.07, 0xfff4ea), x, 0.08, z));
    return g;
  },
  toilet(color) {
    const g = new THREE.Group();
    add(g, rbox(0.42, 0.38, 0.5, 0.08, 0xf7fbff), 0, 0.28, 0.04);
    add(g, rbox(0.4, 0.42, 0.18, 0.05, 0xf7fbff), 0, 0.58, -0.2);
    tintable(add(g, rbox(0.38, 0.06, 0.42, 0.04, color, { unique: true }), 0, 0.5, 0.06));
    add(g, cyl(0.16, 0.18, 0.12, 0xeef4fa), 0, 0.08, 0.06);
    return g;
  },
  bathsink(color) {
    const g = new THREE.Group();
    add(g, cyl(0.08, 0.1, 0.7, 0xe8eef4), 0, 0.35, 0);
    tintable(add(g, rbox(0.7, 0.12, 0.48, 0.05, color, { unique: true }), 0, 0.76, 0));
    add(g, rbox(0.38, 0.06, 0.28, 0.03, 0xd0e8f8), 0, 0.8, 0.02);
    add(g, cyl(0.02, 0.02, 0.16, 0xc0c8d4), 0, 0.92, -0.12);
    add(g, rbox(0.7, 0.7, 0.04, 0.02, 0xd8f4ff, { transparent: true, opacity: 0.7 }), 0, 1.25, -0.22);
    return g;
  },
  washer(color) {
    const g = new THREE.Group();
    add(g, cyl(0.04, 0.05, 1.1, 0xd0c4b0), 0, 0.55, 0);
    add(g, rbox(0.42, 0.04, 0.08, 0.015, 0xd0c4b0), 0, 1.08, 0);
    tintable(add(g, rbox(0.28, 0.42, 0.04, 0.02, color, { unique: true }), -0.08, 0.82, 0.02));
    add(g, rbox(0.28, 0.42, 0.04, 0.02, 0xfff4ea), 0.1, 0.78, 0.02);
    return g;
  },
  lamp(color) {
    const g = new THREE.Group();
    add(g, cyl(0.16, 0.18, 0.06, 0xc9844a), 0, 0.03, 0);
    add(g, cyl(0.03, 0.03, 1.05, 0xd8c4a0), 0, 0.58, 0);
    tintable(add(g, cyl(0.22, 0.28, 0.32, color, { unique: true }), 0, 1.22, 0));
    add(g, sph(0.08, 0xfff4c8, { emissive: 0xffe08a, ei: 0.8 }), 0, 1.12, 0);
    return g;
  },
  tablelamp(color) {
    const g = new THREE.Group();
    add(g, cyl(0.1, 0.12, 0.05, 0xc9844a), 0, 0.03, 0);
    add(g, cyl(0.025, 0.025, 0.22, 0xd8c4a0), 0, 0.16, 0);
    tintable(add(g, cyl(0.14, 0.18, 0.2, color, { unique: true }), 0, 0.38, 0));
    add(g, sph(0.05, 0xfff4c8, { emissive: 0xffe08a, ei: 0.7 }), 0, 0.3, 0);
    return g;
  },
  rug(color) {
    const g = new THREE.Group();
    tintable(add(g, cyl(0.68, 0.68, 0.035, color, { unique: true, seg: 28 }), 0, 0.02, 0));
    add(g, cyl(0.42, 0.42, 0.038, 0xfff4ea), 0, 0.022, 0);
    return g;
  },
  ruglong(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(1.7, 0.035, 0.95, 0.04, color, { unique: true }), 0, 0.02, 0));
    add(g, rbox(1.4, 0.038, 0.68, 0.03, 0xfff6ea), 0, 0.022, 0);
    return g;
  },
  plant(color) {
    const g = new THREE.Group();
    add(g, cyl(0.16, 0.13, 0.28, 0xe8a070), 0, 0.14, 0);
    add(g, cyl(0.18, 0.18, 0.05, 0xd48858), 0, 0.28, 0);
    tintable(add(g, sph(0.22, color, { unique: true }), 0, 0.52, 0));
    add(g, sph(0.16, 0x4aaa55), 0.12, 0.62, 0.05);
    add(g, sph(0.14, 0x6ed070), -0.12, 0.6, -0.04);
    add(g, sph(0.12, 0x3d9a4a), 0.02, 0.74, 0);
    return g;
  },
  flowers(color) {
    const g = new THREE.Group();
    add(g, cyl(0.12, 0.1, 0.22, 0xf0c090), 0, 0.11, 0);
    add(g, cyl(0.02, 0.02, 0.28, 0x4aaa55), 0, 0.36, 0);
    tintable(add(g, sph(0.1, color, { unique: true }), 0, 0.54, 0));
    add(g, sph(0.08, 0xffe066), 0.1, 0.48, 0.04);
    add(g, sph(0.08, 0xff9ec8), -0.1, 0.5, -0.03);
    return g;
  },
  teddy(color) {
    const g = new THREE.Group();
    tintable(add(g, sph(0.16, color, { unique: true }), 0, 0.2, 0));
    add(g, sph(0.13, color), 0, 0.42, 0.02);
    add(g, sph(0.055, color), -0.1, 0.52, 0);
    add(g, sph(0.055, color), 0.1, 0.52, 0);
    add(g, sph(0.07, color), -0.16, 0.22, 0.04);
    add(g, sph(0.07, color), 0.16, 0.22, 0.04);
    add(g, sph(0.03, 0x2a211c), -0.04, 0.44, 0.12);
    add(g, sph(0.03, 0x2a211c), 0.04, 0.44, 0.12);
    add(g, sph(0.025, 0xff8fb8), 0, 0.38, 0.13);
    return g;
  },
  toybox(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(0.85, 0.42, 0.55, 0.05, color, { unique: true }), 0, 0.24, 0));
    add(g, rbox(0.88, 0.08, 0.58, 0.03, 0xffe08a), 0, 0.48, 0);
    add(g, sph(0.08, 0xff7aa8), -0.2, 0.58, 0.05);
    add(g, rbox(0.12, 0.12, 0.12, 0.02, 0x7ad7ff), 0.05, 0.58, -0.05);
    add(g, sph(0.07, 0x7dcc5a), 0.22, 0.56, 0.08);
    return g;
  },
  horse(color) {
    const g = new THREE.Group();
    add(g, torus(0.38, 0.035, 0xc9844a), 0, 0.12, 0, Math.PI / 2);
    tintable(add(g, rbox(0.7, 0.22, 0.22, 0.08, color, { unique: true }), 0, 0.48, 0));
    add(g, sph(0.14, color), 0.32, 0.62, 0);
    add(g, rbox(0.08, 0.22, 0.08, 0.03, color), 0.38, 0.78, 0);
    add(g, rbox(0.28, 0.06, 0.18, 0.02, 0xff7aa8), 0, 0.62, 0);
    add(g, cyl(0.04, 0.04, 0.28, color), -0.22, 0.32, 0.08);
    add(g, cyl(0.04, 0.04, 0.28, color), 0.18, 0.32, 0.08);
    add(g, sph(0.025, 0x2a211c), 0.4, 0.66, 0.08);
    return g;
  },
  blocks(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(0.22, 0.22, 0.22, 0.03, color, { unique: true }), -0.12, 0.11, 0));
    add(g, rbox(0.22, 0.22, 0.22, 0.03, 0xff8fb8), 0.12, 0.11, 0.04);
    add(g, rbox(0.22, 0.22, 0.22, 0.03, 0xffe066), 0, 0.33, 0);
    add(g, rbox(0.18, 0.18, 0.18, 0.03, 0x7dcc5a), 0.02, 0.53, 0.02);
    return g;
  },
  dollbed(color) {
    const g = new THREE.Group();
    add(g, rbox(0.7, 0.08, 0.45, 0.03, 0xfff4e8), 0, 0.22, 0);
    tintable(add(g, rbox(0.62, 0.08, 0.38, 0.03, color, { unique: true }), 0, 0.3, 0));
    add(g, rbox(0.7, 0.28, 0.06, 0.03, 0xffe0f0), 0, 0.38, -0.2);
    add(g, sph(0.08, 0xfff0e0), 0, 0.4, 0.02);
    [[-0.3, -0.18], [0.3, -0.18], [-0.3, 0.18], [0.3, 0.18]].forEach(([x, z]) => add(g, cyl(0.025, 0.03, 0.18, 0xe8c090), x, 0.09, z));
    return g;
  },
  cloudbed(color) {
    const g = new THREE.Group();
    add(g, sph(0.42, 0x8ec8ff), -0.4, 0.28, 0);
    add(g, sph(0.5, 0xffb6dc), 0.15, 0.32, 0.05);
    add(g, sph(0.38, 0x7ebfff), 0.5, 0.26, -0.05);
    tintable(add(g, rbox(1.35, 0.12, 0.85, 0.06, color, { unique: true }), 0, 0.42, 0));
    add(g, rbox(0.4, 0.12, 0.3, 0.05, 0xffe0f2), -0.35, 0.52, -0.18);
    return g;
  },
  starlamp(color) {
    const g = new THREE.Group();
    add(g, cyl(0.14, 0.16, 0.06, 0x6eb8ff), 0, 0.03, 0);
    add(g, cyl(0.03, 0.03, 0.7, 0x8ec8ff), 0, 0.4, 0);
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.22, 0), uniqueMat(color, { emissive: 0xff8fc4, ei: 0.55 }));
    star.userData.tint = true;
    star.castShadow = true;
    add(g, star, 0, 0.95, 0);
    return g;
  },
  rainbowrug(color) {
    const g = new THREE.Group();
    const cols = [0xff8fc4, 0x6eb8ff, 0xffb6dc, 0x8ec8ff, 0xff7ab8, 0x4aa8ff];
    cols.forEach((c, i) => add(g, cyl(0.75 - i * 0.1, 0.75 - i * 0.1, 0.03, c, { seg: 28 }), 0, 0.018 + i * 0.002, 0));
    tintable(add(g, cyl(0.12, 0.12, 0.04, color, { unique: true }), 0, 0.04, 0));
    return g;
  },
  mushroom(color) {
    const g = new THREE.Group();
    add(g, cyl(0.1, 0.14, 0.32, 0xffe7a0), 0, 0.16, 0);
    tintable(add(g, sph(0.28, color, { unique: true }), 0, 0.4, 0));
    add(g, sph(0.05, 0xffe066), 0.1, 0.5, 0.08);
    add(g, sph(0.04, 0xffe066), -0.12, 0.48, -0.04);
    return g;
  },
  logbench(color) {
    const g = new THREE.Group();
    tintable(add(g, cyl(0.16, 0.16, 1.25, color, { unique: true }), 0, 0.28, 0, 0, 0, Math.PI / 2));
    add(g, cyl(0.1, 0.12, 0.28, 0xe0892e), -0.4, 0.14, 0);
    add(g, cyl(0.1, 0.12, 0.28, 0xe0892e), 0.4, 0.14, 0);
    add(g, sph(0.08, 0x6fcf45), 0.2, 0.46, 0.05);
    add(g, sph(0.06, 0xffe066), -0.15, 0.46, 0.04);
    return g;
  },
  flowerbed(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(0.95, 0.28, 0.45, 0.05, 0xff9a3c, { unique: true }), 0, 0.14, 0));
    add(g, rbox(0.88, 0.08, 0.38, 0.03, color), 0, 0.3, 0);
    [[-0.28, 0xffe066], [0, 0xff9a3c], [0.28, 0xffc14a]].forEach(([x, c]) => {
      add(g, cyl(0.015, 0.015, 0.18, 0x4caf3a), x, 0.4, 0);
      add(g, sph(0.07, c), x, 0.52, 0);
    });
    return g;
  },
  shellchair(color) {
    const g = new THREE.Group();
    tintable(add(g, sph(0.38, color, { unique: true }), 0, 0.42, 0));
    add(g, sph(0.28, 0xff9a6a), 0, 0.38, 0.12);
    add(g, cyl(0.08, 0.12, 0.22, 0xff7a2e), 0, 0.12, 0);
    return g;
  },
  corallamp(color) {
    const g = new THREE.Group();
    add(g, cyl(0.14, 0.16, 0.08, 0x9b4dff), 0, 0.04, 0);
    tintable(add(g, cyl(0.06, 0.1, 0.7, color, { unique: true }), 0, 0.42, 0));
    add(g, sph(0.1, 0xff7a2e), 0.12, 0.7, 0);
    add(g, sph(0.08, 0x9b4dff), -0.1, 0.62, 0.04);
    add(g, sph(0.12, 0xffb347, { emissive: 0xff7a2e, ei: 0.6 }), 0, 0.95, 0);
    return g;
  },
  treasure(color) {
    const g = new THREE.Group();
    tintable(add(g, rbox(0.75, 0.32, 0.5, 0.04, color, { unique: true }), 0, 0.18, 0));
    add(g, rbox(0.75, 0.16, 0.5, 0.05, 0xe23b3b), 0, 0.42, -0.02);
    add(g, rbox(0.12, 0.1, 0.06, 0.02, 0xffe066), 0, 0.32, 0.26);
    add(g, sph(0.06, 0x9b4dff, { emissive: 0x7b4ad4, ei: 0.4 }), -0.12, 0.4, 0);
    add(g, sph(0.05, 0xff7a2e), 0.1, 0.4, 0.05);
    return g;
  },
  bubbletank(color) {
    const g = new THREE.Group();
    add(g, rbox(0.7, 0.08, 0.4, 0.03, 0x9b4dff), 0, 0.04, 0);
    tintable(add(g, rbox(0.62, 0.78, 0.32, 0.04, color, { unique: true, transparent: true, opacity: 0.45 }), 0, 0.48, 0));
    add(g, sph(0.06, 0xd8f4ff, { transparent: true, opacity: 0.7 }), -0.1, 0.4, 0.05);
    add(g, sph(0.04, 0x9ad8ff, { transparent: true, opacity: 0.7 }), 0.12, 0.58, -0.02);
    add(g, sph(0.05, 0xff7a2e), 0.05, 0.28, 0);
    add(g, sph(0.045, 0xe23b3b), -0.12, 0.24, 0.02);
    return g;
  }
};

export function buildFurniture(id, color) {
  const fn = FURN[id] || FURN.chair;
  const g = fn(color);
  g.scale.setScalar(1.22);
  g.userData.kind = "furniture";
  g.userData.fid = id;
  g.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.userData.pickRoot = g;
    }
  });
  return g;
}

export function recolorFurniture(group, color) {
  group.traverse((o) => {
    if (o.isMesh && o.userData.tint && o.material) {
      o.material = o.material.clone();
      o.material.color.setHex(color);
    }
  });
}

/* ---------------- Houses ---------------- */

function wallMat(color) { return mat(color, { rough: 0.78 }); }

function addWindow(parent, x, y, z, rotY, pal) {
  const w = new THREE.Group();
  add(w, rbox(0.86, 0.86, 0.07, 0.06, pal.trim), 0, 0, 0);
  add(w, rbox(0.68, 0.68, 0.04, 0.04, pal.window, { emissive: 0x88ccee, ei: 0.22 }), 0, 0, 0.025);
  add(w, rbox(0.05, 0.68, 0.05, 0.01, pal.trim), 0, 0, 0.04);
  add(w, rbox(0.68, 0.05, 0.05, 0.01, pal.trim), 0, 0, 0.04);
  add(w, rbox(0.92, 0.08, 0.1, 0.03, pal.accent), 0, -0.48, 0.02);
  w.position.set(x, y, z);
  w.rotation.y = rotY || 0;
  parent.add(w);
}

function gableEnd(depth, rise, color) {
  const shape = new THREE.Shape();
  shape.moveTo(-depth / 2, 0);
  shape.lineTo(depth / 2, 0);
  shape.lineTo(0, rise);
  shape.closePath();
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.12, bevelEnabled: false });
  const mesh = new THREE.Mesh(geo, mat(color, { rough: 0.76 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  return mesh;
}

function pitchedRoof(width, depth, rise, color, dark, wallColor) {
  const roof = new THREE.Group();
  const half = depth / 2;
  const slope = Math.hypot(half, rise);
  const angle = Math.atan2(rise, half);
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, 0.12, slope + 0.08), mat(color, { rough: 0.68 }));
  back.position.set(0, rise / 2, -half / 2);
  back.rotation.x = -angle;
  back.castShadow = true;
  back.receiveShadow = true;
  roof.add(back);
  const front = back.clone();
  front.position.z = half / 2;
  front.rotation.x = angle;
  roof.add(front);
  const ridge = rbox(width + 0.1, 0.14, 0.18, 0.04, dark);
  ridge.position.set(0, rise + 0.03, 0);
  roof.add(ridge);
  const fasciaF = rbox(width + 0.06, 0.12, 0.12, 0.03, dark);
  fasciaF.position.set(0, 0.02, half);
  roof.add(fasciaF);
  const fasciaB = fasciaF.clone();
  fasciaB.position.z = -half;
  roof.add(fasciaB);
  [-1, 1].forEach((side) => {
    const gable = gableEnd(depth - 0.08, rise - 0.04, wallColor || color);
    gable.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    gable.position.set(side * (width / 2 - 0.08), 0.02, 0);
    roof.add(gable);
  });
  return roof;
}

function addFloorSlab(house, spec, floor, pal) {
  const y = floor * spec.floorH;
  const slab = rbox(spec.width, 0.1, spec.depth, 0.03, floor % 2 ? pal.floorB : pal.floorA);
  slab.position.set(0, y + 0.05, 0);
  slab.receiveShadow = true;
  slab.userData.floor = floor;
  slab.userData.kind = "floor";
  house.add(slab);
  const pick = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.width - spec.wall * 2, spec.depth - spec.wall * 2),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
  );
  pick.rotation.x = -Math.PI / 2;
  pick.position.set(0, y + 0.11, 0);
  pick.userData.floor = floor;
  pick.userData.kind = "floor";
  house.add(pick);
}

function addBackAndSides(house, spec, pal) {
  const h = spec.floors * spec.floorH;
  const t = spec.wall;
  const back = new THREE.Mesh(new THREE.BoxGeometry(spec.width, h, t), wallMat(pal.wall));
  back.position.set(0, h / 2, -spec.depth / 2 + t / 2);
  back.castShadow = true; back.receiveShadow = true;
  house.add(back);
  const left = new THREE.Mesh(new THREE.BoxGeometry(t, h, spec.depth), wallMat(pal.wallSide));
  left.position.set(-spec.width / 2 + t / 2, h / 2, 0);
  left.castShadow = true; left.receiveShadow = true;
  house.add(left);
  const right = left.clone();
  right.position.x = spec.width / 2 - t / 2;
  house.add(right);

  const papers = [0xffe4f0, 0xe4f6ff, 0xf3ffe8, 0xfff3d6, 0xf0e8ff, 0xffece0];
  spec.rooms.forEach((room, i) => {
    const paper = new THREE.Mesh(
      new THREE.PlaneGeometry(Math.max(0.4, room.x1 - room.x0 - 0.2), spec.floorH - 0.28),
      mat(papers[i % papers.length], { rough: 0.9 })
    );
    paper.position.set((room.x0 + room.x1) / 2, room.floor * spec.floorH + spec.floorH * 0.52, -spec.depth / 2 + t + 0.01);
    house.add(paper);
  });

  for (let f = 0; f < spec.floors; f++) {
    const wy = f * spec.floorH + spec.floorH * 0.58;
    addWindow(house, -spec.width * 0.22, wy, -spec.depth / 2 + t + 0.03, 0, pal);
    addWindow(house, spec.width * 0.22, wy, -spec.depth / 2 + t + 0.03, 0, pal);
    addWindow(house, -spec.width / 2 + t + 0.03, wy, 0, Math.PI / 2, pal);
    addWindow(house, spec.width / 2 - t - 0.03, wy, 0, -Math.PI / 2, pal);
    const rail = rbox(spec.width - 0.1, 0.08, 0.08, 0.02, pal.trim);
    rail.position.set(0, f * spec.floorH + 0.16, spec.depth / 2 - 0.02);
    house.add(rail);
  }
}

function addDividers(house, spec, pal) {
  spec.dividers.forEach((d) => {
    const y0 = d.floor * spec.floorH;
    const h = spec.floorH - 0.08;
    const t = spec.wall * 0.85;
    const zMin = -spec.depth / 2 + spec.wall;
    const zMax = spec.depth / 2 - 0.04;
    const door0 = d.doorZ - d.doorW / 2;
    const door1 = d.doorZ + d.doorW / 2;
    const segs = [
      [zMin, door0],
      [door1, zMax]
    ];
    segs.forEach(([a, b]) => {
      const len = b - a;
      if (len < 0.08) return;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(t, h, len), wallMat(pal.wall));
      wall.position.set(d.x, y0 + h / 2 + 0.08, (a + b) / 2);
      wall.castShadow = true; wall.receiveShadow = true;
      house.add(wall);
    });
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(t, 0.28, d.doorW), wallMat(pal.trim));
    lintel.position.set(d.x, y0 + h - 0.06, d.doorZ);
    house.add(lintel);
  });
}

function addRoofCottage(house, spec, pal) {
  const y = spec.floors * spec.floorH;
  const roof = pitchedRoof(spec.width + 0.55, spec.depth + 0.5, 1.55, pal.roof, pal.roofDark, pal.wall);
  roof.position.y = y + 0.04;
  const chim = rbox(0.4, 0.95, 0.4, 0.05, 0xe8a090);
  chim.position.set(spec.width * 0.28, y + 1.15, -spec.depth * 0.16);
  roof.add(chim);
  add(roof, rbox(0.48, 0.1, 0.48, 0.03, pal.trim), spec.width * 0.28, y + 1.64, -spec.depth * 0.16);
  house.add(roof);
}

function addRoofTown(house, spec, pal) {
  const y = spec.floors * spec.floorH;
  const roof = pitchedRoof(spec.width + 0.6, spec.depth + 0.55, 1.5, pal.roof, pal.roofDark, pal.wall);
  roof.position.y = y + 0.04;
  house.add(roof);
  const porch = rbox(spec.width * 0.55, 0.1, 0.95, 0.04, pal.floorA);
  porch.position.set(0, 0.12, spec.depth / 2 + 0.42);
  house.add(porch);
  const porchRoof = rbox(spec.width * 0.62, 0.1, 1.1, 0.03, pal.roof);
  porchRoof.position.set(0, 1.68, spec.depth / 2 + 0.42);
  porchRoof.rotation.x = -0.12;
  house.add(porchRoof);
  [-1.4, 1.4].forEach((x) => {
    const col = cyl(0.09, 0.1, 1.55, pal.trim);
    col.position.set(x, 0.88, spec.depth / 2 + 0.72);
    house.add(col);
  });
}

function addRoofManor(house, spec, pal) {
  const y = spec.floors * spec.floorH;
  const roof = pitchedRoof(spec.width + 0.75, spec.depth + 0.6, 1.65, pal.roof, pal.accent, pal.wall);
  roof.position.y = y + 0.04;
  house.add(roof);
  [-spec.width * 0.46, spec.width * 0.46].forEach((x) => {
    const tower = cyl(0.62, 0.7, y + 0.7, pal.wall, { seg: 20 });
    tower.position.set(x, (y + 0.7) / 2, spec.depth * 0.28);
    tower.castShadow = true;
    house.add(tower);
    const cap = cone(0.82, 1.15, pal.roof);
    cap.position.set(x, y + 1.2, spec.depth * 0.28);
    house.add(cap);
    add(house, sph(0.12, pal.accent), x, y + 1.82, spec.depth * 0.28);
    addWindow(house, x, spec.floorH * 1.5, spec.depth * 0.28 + 0.66, 0, pal);
    addWindow(house, x, spec.floorH * 0.55, spec.depth * 0.28 + 0.66, 0, pal);
  });
}

export function buildHouse(spec) {
  const house = new THREE.Group();
  house.userData.kind = "house";
  house.userData.houseId = spec.id;
  const pal = spec.palette;
  const base = rbox(spec.width + 0.35, 0.18, spec.depth + 0.35, 0.05, pal.trim);
  base.position.y = -0.02;
  house.add(base);
  for (let f = 0; f < spec.floors; f++) addFloorSlab(house, spec, f, pal);
  addBackAndSides(house, spec, pal);
  addDividers(house, spec, pal);
  const ceil = rbox(spec.width, 0.1, spec.depth, 0.03, pal.wall);
  ceil.position.y = spec.floors * spec.floorH + 0.02;
  house.add(ceil);
  if (spec.style === "cottage") addRoofCottage(house, spec, pal);
  else if (spec.style === "townhouse") addRoofTown(house, spec, pal);
  else addRoofManor(house, spec, pal);

  const trimBand = rbox(spec.width + 0.04, 0.08, 0.08, 0.02, pal.trim);
  trimBand.position.set(0, spec.floorH, spec.depth / 2 - 0.02);
  house.add(trimBand);

  house.traverse((o) => {
    if (o.isMesh) {
      o.userData.house = true;
    }
  });
  return house;
}

/* ---------------- Planets ---------------- */

function cloud(scale = 1, a = 0xffffff, b = 0xf4fbff) {
  const g = new THREE.Group();
  add(g, sph(0.42 * scale, a, { rough: 0.92 }), 0, 0, 0);
  add(g, sph(0.34 * scale, b, { rough: 0.92 }), 0.38 * scale, -0.04 * scale, 0.04);
  add(g, sph(0.32 * scale, a, { rough: 0.92 }), -0.36 * scale, -0.02 * scale, 0.02);
  add(g, sph(0.28 * scale, b, { rough: 0.92 }), 0.08 * scale, 0.22 * scale, -0.02);
  add(g, sph(0.24 * scale, a, { rough: 0.92 }), -0.12 * scale, 0.16 * scale, 0.08);
  add(g, sph(0.22 * scale, b, { rough: 0.92 }), 0.22 * scale, 0.12 * scale, -0.08);
  g.userData.bob = true;
  return g;
}

function tree(h = 1.6, leaf = 0x4caf50, leafB = 0x66c266, leafC = 0x3d9a48, fruit = 0) {
  const g = new THREE.Group();
  add(g, cyl(0.1, 0.14, h * 0.45, 0xc46a28), 0, h * 0.22, 0);
  add(g, sph(h * 0.32, leaf), 0, h * 0.62, 0);
  add(g, sph(h * 0.24, leafB), 0.18, h * 0.72, 0.05);
  add(g, sph(h * 0.22, leafC), -0.16, h * 0.7, -0.04);
  if (fruit) {
    add(g, sph(0.08, fruit), 0.12, h * 0.58, 0.18);
    add(g, sph(0.07, fruit), -0.14, h * 0.66, 0.1);
  }
  return g;
}

function flower(petal, center = 0xffe066) {
  const g = new THREE.Group();
  add(g, cyl(0.018, 0.022, 0.22, 0x4caf3a), 0, 0.11, 0);
  for (let i = 0; i < 5; i++) {
    const a = (i / 5) * Math.PI * 2;
    add(g, sph(0.055, petal), Math.cos(a) * 0.06, 0.24, Math.sin(a) * 0.06);
  }
  add(g, sph(0.04, center), 0, 0.25, 0);
  return g;
}

function skyDome(top, horizon) {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top);
  grad.addColorStop(0.48, top);
  grad.addColorStop(1, horizon);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 8, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.SphereGeometry(68, 28, 18),
    new THREE.MeshBasicMaterial({ map: tex, side: THREE.BackSide, fog: false, depthWrite: false })
  );
  mesh.userData.ownedGeo = true;
  return mesh;
}

function coral(color, h = 0.8) {
  const g = new THREE.Group();
  add(g, cyl(0.07, 0.13, h * 0.52, color), 0, h * 0.26, 0);
  const arms = [
    [0.16, 0.5, 0.08, 0.55, 0.25, 0.42],
    [-0.15, 0.46, -0.06, -0.6, -0.2, 0.38],
    [0.04, 0.62, -0.14, 0.15, -0.55, 0.34],
    [-0.06, 0.58, 0.14, -0.25, 0.5, 0.32]
  ];
  arms.forEach(([x, y, z, rz, rx, len]) => {
    const br = cyl(0.03, 0.05, h * len, color);
    br.position.set(x, y * h, z);
    br.rotation.z = rz;
    br.rotation.x = rx;
    g.add(br);
    add(g, sph(0.055, color), x * 1.7, (y + 0.16) * h, z * 1.7);
  });
  add(g, sph(0.07, color), 0, h * 0.58, 0);
  return g;
}

function fanCoral(color, h = 0.9) {
  const g = new THREE.Group();
  add(g, cyl(0.04, 0.07, h * 0.28, color), 0, h * 0.14, 0);
  for (let i = -3; i <= 3; i++) {
    const blade = rbox(0.07, h * (0.72 - Math.abs(i) * 0.06), 0.05, 0.02, color);
    blade.position.set(i * 0.09, h * 0.52, 0);
    blade.rotation.z = i * 0.12;
    g.add(blade);
  }
  return g;
}

export function buildPlanet(planet) {
  const world = new THREE.Group();
  world.userData.kind = "planet";
  world.userData.planetId = planet.id;
  const anim = [];

  world.add(skyDome(planet.skyTop || "#9ad8ff", planet.skyHorizon || "#ffe9f5"));

  if (planet.id === "sky") {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(28, 40), mat(0xffc2e0, { rough: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -3.4;
    world.add(ground);
    const haze = new THREE.Mesh(new THREE.CircleGeometry(18, 36), mat(0x8ec8ff, { rough: 1, transparent: true, opacity: 0.55 }));
    haze.rotation.x = -Math.PI / 2;
    haze.position.y = -3.15;
    world.add(haze);
    const pad = new THREE.Group();
    add(pad, cyl(2.4, 3.6, 1.15, 0x6eb8ff, { seg: 18 }), 0, -0.78, 0);
    add(pad, cyl(3.85, 3.55, 0.28, 0xff9ed0, { seg: 28 }), 0, -0.08, 0);
    add(pad, sph(0.95, 0xffb6dc, { rough: 0.95 }), -2.6, -1.15, 0.4);
    add(pad, sph(0.85, 0x8ec8ff, { rough: 0.95 }), 2.7, -1.2, -0.2);
    add(pad, sph(0.9, 0xffc6e4, { rough: 0.95 }), 0.3, -1.25, -2.5);
    add(pad, sph(0.7, 0x7ebfff, { rough: 0.95 }), -1.4, -1.35, 2.2);
    world.add(pad);
    [[-9, 2.8, -6.5, 1.7], [8.4, 3.4, -5.5, 1.5], [-7.4, 2.0, 7.0, 1.35], [9.2, 2.8, 5.6, 1.55], [0, 5.0, -10, 1.9], [-11, 1.6, 1.4, 1.4], [11.2, 1.8, 0.6, 1.35], [-5.2, 3.8, 8.0, 1.4], [6.4, 2.6, -8.6, 1.3], [-2.4, 5.6, -6.2, 1.2], [4.2, 5.2, -7.4, 1.15]].forEach(([x, y, z, s], i) => {
      const pink = i % 2 === 0;
      const c = cloud(s, pink ? 0xffb6dc : 0x8ec8ff, pink ? 0xffd0ea : 0xb8e0ff);
      c.position.set(x, y, z);
      c.userData.phase = i;
      world.add(c);
      anim.push(c);
    });
    [[-7, -1.6, 4, 0], [7.5, -1.8, 3.5, 1], [-5, -1.4, -7, 1], [6, -1.5, -7.5, 0]].forEach(([x, y, z, pink]) => {
      const isl = new THREE.Group();
      add(isl, cyl(1.3, 1.6, 0.5, pink ? 0xff8fc4 : 0x5aa8f0, { seg: 12 }), 0, 0, 0);
      add(isl, cyl(1.35, 1.2, 0.22, pink ? 0xffb6dc : 0x8ec8ff, { seg: 12 }), 0, 0.32, 0);
      const t = tree(1.2, pink ? 0xff8fc4 : 0x6eb8ff, pink ? 0xffc6e4 : 0x9ad0ff, pink ? 0xff7ab8 : 0x4a98e8);
      t.position.set(0.1, 0.4, 0);
      isl.add(t);
      isl.position.set(x, y, z);
      isl.userData.bob = true;
      world.add(isl);
      anim.push(isl);
    });
    const sun = sph(1.3, 0xffb6dc, { emissive: 0xff8fc4, ei: 0.55, rough: 0.4 });
    sun.position.set(12, 10, -14);
    world.add(sun);
  } else if (planet.id === "land") {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 42), mat(0x6fcf45, { rough: 0.95 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.22;
    ground.receiveShadow = true;
    world.add(ground);
    [[-8, -0.1, -6, 3.2, 0x5fbf3c], [9, -0.15, -5, 3.8, 0x7ad44e], [-10, -0.2, 5, 2.8, 0x62c440], [8, -0.18, 6, 3, 0x86d85a], [0, -0.25, -11, 4.2, 0x58b838]].forEach(([x, y, z, r, col]) => {
      const hill = sph(r, col, { rough: 0.95, ws: 16, hs: 12 });
      hill.scale.y = 0.38;
      hill.position.set(x, y, z);
      hill.receiveShadow = true;
      world.add(hill);
    });
    const pad = cyl(4.2, 4.5, 0.22, 0x8adf55, { seg: 28 });
    pad.position.y = -0.08;
    pad.receiveShadow = true;
    world.add(pad);
    [[-6, 0, 3], [6.2, 0, 2.4], [-5.5, 0, -5], [5.8, 0, -5.2], [-8, 0, 0], [8.2, 0, -1], [3, 0, 7], [-3.2, 0, 7.2]].forEach(([x, y, z], i) => {
      const t = tree(1.5 + (i % 3) * 0.25, 0x4caf3a, 0x7dcc4a, 0x3d9a32, i % 2 ? 0xff9a3c : 0xffe066);
      t.position.set(x, 0, z);
      world.add(t);
    });
    const petals = [0xff9a3c, 0xffe066, 0xff7a28, 0xffc14a, 0xffb347];
    for (let i = 0; i < 96; i++) {
      const a = (i / 96) * Math.PI * 2 + (i % 5) * 0.07;
      const r = 4.7 + (i % 10) * 0.68;
      const fl = flower(petals[i % petals.length], i % 2 ? 0xffe066 : 0xfff3b0);
      fl.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      fl.scale.setScalar(0.9 + (i % 3) * 0.12);
      world.add(fl);
    }
    [[-7.2, 4.6], [7.4, 4.2], [-4.4, -6.4], [5.2, -6.8], [0.4, 8.2]].forEach(([x, z], i) => {
      for (let k = 0; k < 6; k++) {
        const fl = flower(petals[(i + k) % petals.length], 0xffe066);
        fl.position.set(x + Math.cos(k) * 0.45, 0.15, z + Math.sin(k) * 0.45);
        world.add(fl);
      }
    });
    const sun = sph(1.5, 0xffe066, { emissive: 0xffc14a, ei: 0.62, rough: 0.4 });
    sun.position.set(11, 11, -13);
    world.add(sun);
    [[-9, 3.4, -4, 1.1], [8, 4, -6, 1.3], [2, 4.6, -10, 1]].forEach(([x, y, z, s], i) => {
      const c = cloud(s, 0xfff4c8, 0xffe7a0);
      c.position.set(x, y, z);
      c.userData.phase = i;
      world.add(c);
      anim.push(c);
    });
  } else {
    const deep = new THREE.Mesh(new THREE.CircleGeometry(30, 42), mat(0x145a9a, { rough: 0.85 }));
    deep.rotation.x = -Math.PI / 2;
    deep.position.y = -0.28;
    deep.receiveShadow = true;
    world.add(deep);
    const mid = new THREE.Mesh(new THREE.CircleGeometry(18, 40), mat(0x2a86c8, { rough: 0.8 }));
    mid.rotation.x = -Math.PI / 2;
    mid.position.y = -0.24;
    world.add(mid);
    const near = new THREE.Mesh(new THREE.CircleGeometry(9, 36), mat(0x4eb0e6, { rough: 0.75 }));
    near.rotation.x = -Math.PI / 2;
    near.position.y = -0.2;
    world.add(near);
    const pad = cyl(4.3, 4.6, 0.24, 0x7ec8f0, { seg: 28 });
    pad.position.y = -0.08;
    world.add(pad);
    const cols = [0xe23b3b, 0xff7a2e, 0x9b4dff, 0xff5a3c, 0xc44dff];
    for (let i = 0; i < 18; i++) {
      const a = (i / 18) * Math.PI * 2 + 0.2;
      const r = 5.5 + (i % 5) * 0.78;
      const c = i % 3 === 0 ? fanCoral(cols[i % cols.length], 1.15 + (i % 3) * 0.18) : coral(cols[i % cols.length], 1.05 + (i % 4) * 0.24);
      c.position.set(Math.cos(a) * r, 0, Math.sin(a) * r);
      c.rotation.y = a;
      world.add(c);
    }
    for (let i = 0; i < 12; i++) {
      const weed = new THREE.Group();
      const h = 1.2 + (i % 3) * 0.28;
      const weedCol = [0x9b4dff, 0xff7a2e, 0xe23b3b][i % 3];
      for (let s = 0; s < 5; s++) {
        const blade = sph(0.09, weedCol);
        blade.scale.set(0.45, 1.15, 0.35);
        blade.position.set(Math.sin(s * 0.7) * 0.08, 0.18 + s * (h / 5), 0);
        weed.add(blade);
      }
      weed.position.set(-8.2 + (i % 6) * 3.1, 0, 6.2 + (i % 2) * 1.3);
      weed.userData.sway = true;
      weed.userData.phase = i;
      world.add(weed);
      anim.push(weed);
    }
    const bubbleCols = [0xd8f4ff, 0x9ad8ff, 0x6eb8ff];
    for (let i = 0; i < 16; i++) {
      const b = sph(0.08 + (i % 3) * 0.03, bubbleCols[i % 3], { transparent: true, opacity: 0.55, rough: 0.2 });
      b.position.set(-6 + (i % 7) * 2, 0.6 + (i % 4) * 0.5, -4 + (i % 5));
      b.userData.bubble = true;
      b.userData.phase = i * 0.4;
      world.add(b);
      anim.push(b);
    }
    for (let i = 0; i < 7; i++) {
      const fishCol = [0xff7a2e, 0xe23b3b, 0x9b4dff][i % 3];
      const fish = new THREE.Group();
      add(fish, sph(0.16, fishCol), 0, 0, 0);
      add(fish, cone(0.1, 0.16, fishCol), -0.2, 0, 0, 0, 0, Math.PI / 2);
      fish.position.set(-4.5 + i * 1.5, 1.4 + (i % 3) * 0.4, 5.5);
      fish.userData.fish = true;
      fish.userData.phase = i;
      world.add(fish);
      anim.push(fish);
    }
    const rock = sph(1.4, 0x7b4ad4, { rough: 0.9 });
    rock.scale.set(1.4, 0.6, 1);
    rock.position.set(-7, 0, -6);
    world.add(rock);
    const rock2 = sph(1.1, 0xff7a2e, { rough: 0.88 });
    rock2.scale.set(1.2, 0.5, 0.9);
    rock2.position.set(7.2, 0, -5.4);
    world.add(rock2);
  }

  world.userData.anim = anim;
  return world;
}

export function tickPlanet(world, t) {
  if (!world || !world.userData.anim) return;
  world.userData.anim.forEach((o) => {
    const p = o.userData.phase || 0;
    if (o.userData.bob) o.position.y += Math.sin(t * 0.8 + p) * 0.002;
    if (o.userData.sway) o.rotation.z = Math.sin(t * 1.2 + p) * 0.12;
    if (o.userData.bubble) {
      o.position.y += 0.008;
      if (o.position.y > 6) o.position.y = 0.4;
    }
    if (o.userData.fish) {
      o.position.x += Math.sin(t * 0.6 + p) * 0.01;
      o.rotation.y = Math.sin(t * 0.6 + p) > 0 ? 0 : Math.PI;
    }
  });
}

/* ---------------- Avatar ---------------- */

function skinMat(hex) { return uniqueMat(hex, { rough: 0.55 }); }

function smileMesh() {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.07, 0.015, 0),
    new THREE.Vector3(0, -0.035, 0.01),
    new THREE.Vector3(0.07, 0.015, 0)
  );
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 12, 0.012, 8, false), uniqueMat(0xd45a72, { rough: 0.45 }));
  mesh.castShadow = false;
  return mesh;
}

export function buildAvatar(cfg) {
  const skin = avatarColor(AVATAR.skins, cfg.skin, 0xffd0b5);
  const hair = avatarColor(AVATAR.hairColors, cfg.hairColor, 0x6b3e24);
  const outfit = avatarColor(AVATAR.outfitColors, cfg.outfitColor, 0xff7aa8);
  const shoe = avatarColor(AVATAR.shoeColors, cfg.shoeColor, 0xff8fb8);
  const g = new THREE.Group();
  g.userData.kind = "avatar";

  const hips = rbox(0.36, 0.2, 0.24, 0.08, outfit, { unique: true });
  hips.position.y = 0.5;
  g.add(hips);

  const torso = rbox(0.38, 0.4, 0.26, 0.1, outfit, { unique: true });
  torso.position.y = 0.78;
  g.add(torso);
  add(g, rbox(0.22, 0.08, 0.08, 0.03, 0xfff6ea), 0, 0.96, 0.12);

  if (cfg.outfit === "dress" || cfg.outfit === "tutu") {
    const skirt = cyl(0.16, cfg.outfit === "tutu" ? 0.4 : 0.32, cfg.outfit === "tutu" ? 0.26 : 0.4, outfit, { unique: true, seg: 20 });
    skirt.position.y = cfg.outfit === "tutu" ? 0.4 : 0.34;
    g.add(skirt);
    add(g, cyl(0.33, 0.34, 0.04, 0xfff4ea, { seg: 20 }), 0, cfg.outfit === "tutu" ? 0.28 : 0.16, 0);
  }
  if (cfg.outfit === "overalls") {
    add(g, rbox(0.4, 0.52, 0.28, 0.08, 0x5aa8ff, { unique: true }), 0, 0.66, 0);
    add(g, rbox(0.09, 0.3, 0.05, 0.02, 0x5aa8ff), -0.11, 0.98, 0.12);
    add(g, rbox(0.09, 0.3, 0.05, 0.02, 0x5aa8ff), 0.11, 0.98, 0.12);
    add(g, rbox(0.16, 0.12, 0.04, 0.02, 0xffe08a), 0, 0.72, 0.15);
  }
  if (cfg.outfit === "hoodie") {
    add(g, sph(0.2, outfit, { unique: true }), 0, 1.08, -0.1);
    add(g, rbox(0.16, 0.14, 0.06, 0.03, 0xfff4ea), 0, 0.74, 0.14);
    add(g, cyl(0.03, 0.03, 0.16, 0xfff4ea), -0.04, 0.86, 0.14);
    add(g, cyl(0.03, 0.03, 0.16, 0xfff4ea), 0.04, 0.86, 0.14);
  }
  if (cfg.outfit === "raincoat") {
    add(g, rbox(0.44, 0.64, 0.3, 0.1, outfit, { unique: true }), 0, 0.74, 0);
    add(g, sph(0.21, outfit), 0, 1.12, -0.05);
  }
  if (cfg.outfit === "pajamas") {
    add(g, rbox(0.2, 0.08, 0.06, 0.03, 0xfff4ea), 0, 0.88, 0.14);
    add(g, sph(0.03, 0xffd36a), 0, 0.8, 0.15);
  }

  const neck = cyl(0.07, 0.08, 0.1, skin, { unique: true });
  neck.position.y = 1.06;
  g.add(neck);

  const head = sph(0.26, skin, { unique: true, ws: 24, hs: 18 });
  head.scale.set(1, 1.05, 0.96);
  head.position.y = 1.34;
  head.name = "head";
  g.add(head);

  const blushL = sph(0.05, 0xff9aaa, { unique: true, transparent: true, opacity: 0.65 });
  blushL.scale.set(1.2, 0.7, 0.4);
  blushL.position.set(-0.13, 1.28, 0.2);
  g.add(blushL);
  const blushR = blushL.clone();
  blushR.position.x = 0.13;
  g.add(blushR);

  const eyeY = cfg.face === "sleepy" ? 1.34 : 1.36;
  const eyeH = cfg.face === "sleepy" ? 0.03 : cfg.face === "wow" ? 0.07 : 0.058;
  const eyeL = sph(0.055, 0xffffff, { unique: true });
  eyeL.scale.set(1, eyeH / 0.055, 0.55);
  eyeL.position.set(-0.085, eyeY, 0.22);
  eyeL.name = "eyeL";
  g.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.085;
  eyeR.name = "eyeR";
  g.add(eyeR);
  const pupilL = sph(0.03, 0x3a2a28, { unique: true });
  pupilL.position.set(-0.085, eyeY, 0.25);
  g.add(pupilL);
  const pupilR = pupilL.clone();
  pupilR.position.x = 0.085;
  g.add(pupilR);
  add(g, sph(0.012, 0xffffff, { unique: true }), -0.075, eyeY + 0.015, 0.27);
  add(g, sph(0.012, 0xffffff, { unique: true }), 0.095, eyeY + 0.015, 0.27);

  if (cfg.face === "happy" || cfg.face === "shy") {
    const smile = smileMesh();
    smile.position.set(0, 1.24, 0.24);
    g.add(smile);
  } else if (cfg.face === "wow") {
    add(g, sph(0.038, 0xd45a72, { unique: true }), 0, 1.23, 0.24);
  } else {
    add(g, rbox(0.08, 0.016, 0.02, 0.006, 0xd45a72, { unique: true }), 0, 1.24, 0.24);
  }

  addHair(g, cfg.hairStyle, hair);
  addLimbs(g, skin, outfit, cfg);
  addShoes(g, cfg.shoes, shoe);
  addAccessory(g, cfg.accessory, hair, outfit);

  g.traverse((o) => {
    if (o.isMesh) {
      o.castShadow = true;
      o.receiveShadow = true;
      o.userData.pickRoot = g;
    }
  });
  g.userData.eyes = [eyeL, eyeR];
  return g;
}

function addHair(g, style, hair) {
  const cap = sph(0.275, hair, { unique: true, ws: 20, hs: 16 });
  cap.scale.set(1.04, 0.82, 1.02);
  cap.position.set(0, 1.42, -0.02);
  g.add(cap);
  add(g, sph(0.1, hair, { unique: true }), -0.1, 1.48, 0.16);
  add(g, sph(0.1, hair, { unique: true }), 0.1, 1.48, 0.16);
  add(g, sph(0.09, hair, { unique: true }), 0, 1.5, 0.18);
  if (style === "bob") {
    const bob = sph(0.28, hair, { unique: true });
    bob.scale.set(1.08, 0.78, 1.02);
    bob.position.set(0, 1.26, -0.02);
    g.add(bob);
  } else if (style === "long") {
    add(g, rbox(0.46, 0.78, 0.2, 0.09, hair, { unique: true }), 0, 1.02, -0.12);
    add(g, rbox(0.13, 0.62, 0.16, 0.06, hair), -0.22, 1.1, 0.02);
    add(g, rbox(0.13, 0.62, 0.16, 0.06, hair), 0.22, 1.1, 0.02);
  } else if (style === "pigtails") {
    add(g, sph(0.11, hair, { unique: true }), -0.3, 1.34, -0.02);
    add(g, sph(0.11, hair, { unique: true }), 0.3, 1.34, -0.02);
    add(g, sph(0.1, hair, { unique: true }), -0.32, 1.18, -0.02);
    add(g, sph(0.1, hair, { unique: true }), 0.32, 1.18, -0.02);
    add(g, sph(0.09, hair, { unique: true }), -0.33, 1.04, -0.01);
    add(g, sph(0.09, hair, { unique: true }), 0.33, 1.04, -0.01);
    add(g, sph(0.05, 0xff7aa8, { unique: true }), -0.28, 1.4, 0.04);
    add(g, sph(0.05, 0xff7aa8, { unique: true }), 0.28, 1.4, 0.04);
  } else if (style === "ponytail") {
    add(g, sph(0.11, hair, { unique: true }), 0, 1.4, -0.24);
    add(g, sph(0.1, hair, { unique: true }), 0, 1.22, -0.3);
    add(g, sph(0.09, hair, { unique: true }), 0, 1.04, -0.32);
    add(g, sph(0.08, hair, { unique: true }), 0, 0.88, -0.3);
  } else if (style === "bun") {
    add(g, sph(0.14, hair, { unique: true }), 0, 1.62, -0.04);
    add(g, sph(0.08, hair, { unique: true }), 0.08, 1.58, -0.08);
  } else if (style === "curly") {
    [[-0.18, 1.5, 0.08], [0.18, 1.5, 0.08], [-0.22, 1.34, -0.06], [0.22, 1.34, -0.06], [0, 1.56, -0.12], [-0.12, 1.22, -0.16], [0.12, 1.22, -0.16], [-0.2, 1.18, 0.08], [0.2, 1.18, 0.08]].forEach(([x, y, z]) => {
      add(g, sph(0.11, hair, { unique: true }), x, y, z);
    });
  }
}

function addLimbs(g, skin, outfit, cfg) {
  const sleeve = cfg.outfit === "pajamas" || cfg.outfit === "hoodie" || cfg.outfit === "raincoat" || cfg.outfit === "dress" || cfg.outfit === "tutu" ? outfit : skin;
  add(g, sph(0.08, sleeve, { unique: true }), -0.22, 0.92, 0);
  add(g, sph(0.08, sleeve, { unique: true }), 0.22, 0.92, 0);
  const armL = cyl(0.055, 0.06, 0.34, sleeve, { unique: true });
  armL.position.set(-0.28, 0.76, 0.02);
  armL.rotation.z = 0.28;
  g.add(armL);
  const armR = armL.clone();
  armR.position.x = 0.28;
  armR.rotation.z = -0.28;
  g.add(armR);
  add(g, sph(0.06, skin, { unique: true }), -0.34, 0.58, 0.03);
  add(g, sph(0.06, skin, { unique: true }), 0.34, 0.58, 0.03);

  const pants = cfg.outfit === "dress" || cfg.outfit === "tutu" ? skin : (cfg.outfit === "overalls" ? 0x5aa8ff : outfit);
  const legL = cyl(0.07, 0.075, 0.34, pants, { unique: true });
  legL.position.set(-0.1, 0.26, 0);
  g.add(legL);
  const legR = legL.clone();
  legR.position.x = 0.1;
  g.add(legR);
}

function addShoes(g, style, color) {
  const make = (x) => {
    if (style === "boots") {
      add(g, rbox(0.14, 0.18, 0.22, 0.04, color, { unique: true }), x, 0.1, 0.03);
    } else if (style === "sandals") {
      add(g, rbox(0.13, 0.05, 0.22, 0.03, color, { unique: true }), x, 0.04, 0.03);
      add(g, rbox(0.13, 0.03, 0.04, 0.01, color), x, 0.08, 0.04);
    } else if (style === "slippers") {
      add(g, rbox(0.14, 0.08, 0.24, 0.05, color, { unique: true }), x, 0.05, 0.04);
    } else {
      add(g, rbox(0.14, 0.09, 0.24, 0.04, color, { unique: true }), x, 0.055, 0.04);
      add(g, rbox(0.14, 0.04, 0.1, 0.02, 0xfff7f0), x, 0.1, 0.08);
    }
  };
  make(-0.1); make(0.1);
}

function addAccessory(g, id, hair, outfit) {
  if (id === "bow") {
    add(g, sph(0.055, 0xff7aa8, { unique: true }), 0.18, 1.56, 0.1);
    add(g, rbox(0.18, 0.08, 0.05, 0.03, 0xff5a96), 0.18, 1.56, 0.1);
    add(g, sph(0.03, 0xffe066, { unique: true }), 0.18, 1.56, 0.13);
  } else if (id === "glasses") {
    add(g, torus(0.055, 0.01, 0x3a2a5d, { unique: true }), -0.085, 1.36, 0.24);
    add(g, torus(0.055, 0.01, 0x3a2a5d, { unique: true }), 0.085, 1.36, 0.24);
    add(g, rbox(0.06, 0.012, 0.012, 0.004, 0x3a2a5d), 0, 1.36, 0.24);
  } else if (id === "headband") {
    const band = torus(0.23, 0.025, 0xffd36a, { unique: true });
    band.position.y = 1.42;
    band.rotation.x = Math.PI / 2;
    g.add(band);
  } else if (id === "backpack") {
    add(g, rbox(0.28, 0.32, 0.14, 0.05, 0x7b8cff, { unique: true }), 0, 0.84, -0.2);
    add(g, rbox(0.08, 0.22, 0.04, 0.02, 0x5a6ad0), -0.12, 0.9, -0.12);
    add(g, rbox(0.08, 0.22, 0.04, 0.02, 0x5a6ad0), 0.12, 0.9, -0.12);
  } else if (id === "star") {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), uniqueMat(0xffe066, { emissive: 0xffd36a, ei: 0.3 }));
    star.position.set(-0.16, 1.52, 0.1);
    g.add(star);
  }
}

export function tickAvatar(avatar, t) {
  if (!avatar) return;
  avatar.position.y = (avatar.userData.baseY || 0) + Math.sin(t * 2.2) * 0.015;
  const eyes = avatar.userData.eyes;
  if (eyes) {
    const blink = Math.sin(t * 0.85) > 0.965 ? 0.12 : 1;
    eyes.forEach((e) => {
      if (e.userData.baseSY == null) e.userData.baseSY = e.scale.y;
      e.scale.y = e.userData.baseSY * blink;
    });
  }
}
