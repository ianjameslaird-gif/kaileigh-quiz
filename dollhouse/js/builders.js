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
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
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
    wood(g, 1.72, 0.14, 1.16, 0, 0.2, 0, 0xd7a066);
    add(g, rbox(1.58, 0.16, 1.02, 0.06, 0xfff6ea), 0, 0.34, 0);
    tintable(add(g, rbox(1.52, 0.12, 0.96, 0.06, color, { unique: true }), 0, 0.46, 0.04));
    add(g, rbox(1.52, 0.05, 0.28, 0.03, 0xfff4ea), 0, 0.52, 0.32);
    add(g, rbox(0.46, 0.14, 0.32, 0.06, 0xfff8f0), -0.42, 0.54, -0.28);
    add(g, rbox(0.46, 0.14, 0.32, 0.06, 0xfff8f0), 0.12, 0.54, -0.28);
    add(g, rbox(1.72, 0.78, 0.12, 0.05, 0xe8b070), 0, 0.66, -0.54);
    add(g, rbox(1.5, 0.42, 0.06, 0.04, 0xfff1dc), 0, 0.7, -0.48);
    add(g, sph(0.08, 0xffd36a), -0.72, 1.08, -0.54);
    add(g, sph(0.08, 0xffd36a), 0.72, 1.08, -0.54);
    add(g, rbox(1.72, 0.28, 0.1, 0.04, 0xe8b070), 0, 0.4, 0.54);
    [[-0.76, -0.48], [0.76, -0.48], [-0.76, 0.48], [0.76, 0.48]].forEach(([x, z]) => add(g, cyl(0.055, 0.065, 0.2, 0xb07840), x, 0.1, z));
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
    tintable(add(g, rbox(1.88, 0.28, 0.88, 0.12, color, { unique: true }), 0, 0.3, 0));
    tintable(add(g, rbox(1.88, 0.62, 0.24, 0.1, color, { unique: true }), 0, 0.66, -0.32));
    add(g, rbox(0.78, 0.42, 0.1, 0.06, 0xfff6ea), -0.42, 0.7, -0.2);
    add(g, rbox(0.78, 0.42, 0.1, 0.06, 0xfff6ea), 0.42, 0.7, -0.2);
    tintable(add(g, rbox(0.24, 0.46, 0.88, 0.1, color, { unique: true }), -0.84, 0.5, 0));
    tintable(add(g, rbox(0.24, 0.46, 0.88, 0.1, color, { unique: true }), 0.84, 0.5, 0));
    add(g, rbox(0.72, 0.12, 0.58, 0.06, 0xfff4ea), -0.4, 0.5, 0.06);
    add(g, rbox(0.72, 0.12, 0.58, 0.06, 0xfff4ea), 0.4, 0.5, 0.06);
    add(g, rbox(0.3, 0.3, 0.12, 0.06, 0xffd36a), -0.52, 0.64, -0.16);
    add(g, rbox(0.3, 0.3, 0.12, 0.06, 0xff9ec8), 0.52, 0.64, -0.16);
    add(g, sph(0.07, 0xfff4ea), -0.84, 0.76, 0.28);
    add(g, sph(0.07, 0xfff4ea), 0.84, 0.76, 0.28);
    [[-0.76, -0.3], [0.76, -0.3], [-0.76, 0.3], [0.76, 0.3]].forEach(([x, z]) => add(g, cyl(0.05, 0.055, 0.16, 0xc9844a), x, 0.08, z));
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
    tintable(add(g, rbox(1.08, 1.58, 0.4, 0.04, color, { unique: true }), 0, 0.8, 0));
    add(g, rbox(1.14, 0.07, 0.44, 0.02, 0xffe0b8), 0, 1.6, 0);
    [0.28, 0.68, 1.08].forEach((y) => add(g, rbox(0.96, 0.04, 0.34, 0.01, 0xfff1dc), 0, y, 0.02));
    const books = [0xff7aa8, 0x7ad7ff, 0xffe066, 0x7dcc5a, 0xc9a0ff, 0xffb347];
    [0.44, 0.84, 1.24].forEach((y, row) => {
      for (let i = 0; i < 5; i++) {
        const h = 0.24 + ((i + row) % 3) * 0.04;
        add(g, rbox(0.11, h, 0.22, 0.015, books[(i + row) % books.length]), -0.36 + i * 0.18, y, 0.05);
      }
    });
    add(g, sph(0.07, 0xff8fb8), 0.32, 1.42, 0.08);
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
    tintable(add(g, rbox(0.72, 1.55, 0.66, 0.07, color, { unique: true }), 0, 0.78, 0));
    add(g, rbox(0.64, 0.7, 0.03, 0.02, 0xfffaf4), 0, 1.12, 0.33);
    add(g, rbox(0.64, 0.62, 0.03, 0.02, 0xfffaf4), 0, 0.42, 0.33);
    add(g, rbox(0.66, 0.03, 0.03, 0.008, 0xd5e4f0), 0, 0.78, 0.34);
    add(g, rbox(0.05, 0.28, 0.05, 0.015, 0xffd36a), 0.26, 1.16, 0.36);
    add(g, rbox(0.05, 0.22, 0.05, 0.015, 0xffd36a), 0.26, 0.46, 0.36);
    add(g, rbox(0.16, 0.1, 0.02, 0.01, 0xff8fb8), -0.16, 1.28, 0.35);
    add(g, sph(0.035, 0x7ad7ff), 0.12, 1.22, 0.35);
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
    tintable(add(g, rbox(1.48, 0.46, 0.78, 0.16, color, { unique: true }), 0, 0.32, 0));
    add(g, rbox(1.22, 0.08, 0.54, 0.08, 0xe8f7ff), 0, 0.5, 0);
    add(g, rbox(1.16, 0.16, 0.48, 0.08, 0x9adfff, { transparent: true, opacity: 0.72 }), 0, 0.42, 0);
    add(g, cyl(0.028, 0.028, 0.32, 0xe8eef4), -0.58, 0.72, -0.22);
    add(g, cyl(0.02, 0.02, 0.16, 0xe8eef4), -0.5, 0.86, -0.16, Math.PI / 2);
    add(g, sph(0.045, 0xffd36a), -0.58, 0.9, -0.22);
    add(g, rbox(0.28, 0.04, 0.16, 0.02, 0xfff4ea), 0.42, 0.56, 0.22);
    [[-0.55, -0.26], [0.55, -0.26], [-0.55, 0.26], [0.55, 0.26]].forEach(([x, z]) => add(g, sph(0.075, 0xfff4ea), x, 0.08, z));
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
    add(g, cyl(0.18, 0.2, 0.07, 0xc9844a), 0, 0.035, 0);
    add(g, cyl(0.12, 0.14, 0.05, 0xffe0b0), 0, 0.09, 0);
    add(g, cyl(0.028, 0.032, 1.02, 0xf0dcc0), 0, 0.6, 0);
    tintable(add(g, cyl(0.16, 0.3, 0.34, color, { unique: true }), 0, 1.24, 0));
    add(g, cyl(0.17, 0.17, 0.03, 0xfff6d8), 0, 1.08, 0);
    add(g, sph(0.07, 0xfff6d0, { emissive: 0xffe08a, ei: 0.9 }), 0, 1.14, 0);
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
    add(g, sph(0.4, 0x7ebfff), -0.48, 0.26, 0.02);
    add(g, sph(0.48, 0xffb6dc), -0.05, 0.3, 0.06);
    add(g, sph(0.36, 0x8ec8ff), 0.42, 0.24, -0.04);
    add(g, sph(0.28, 0xffd0ea), 0.18, 0.38, -0.16);
    tintable(add(g, rbox(1.38, 0.12, 0.86, 0.07, color, { unique: true }), 0, 0.46, 0));
    add(g, rbox(1.2, 0.06, 0.7, 0.04, 0xfff4fb), 0, 0.54, 0.02);
    add(g, rbox(0.42, 0.12, 0.3, 0.05, 0xffe0f2), -0.34, 0.6, -0.16);
    add(g, sph(0.08, 0x6eb8ff), 0.4, 0.62, -0.18);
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
    tintable(add(g, rbox(0.98, 0.26, 0.46, 0.05, 0xff9a3c, { unique: true }), 0, 0.14, 0));
    add(g, rbox(0.88, 0.08, 0.36, 0.03, color), 0, 0.3, 0);
    [[-0.3, 0xffe066, 0xfff3b0], [0, 0xff9a3c, 0xffe066], [0.3, 0xffc14a, 0xfff6c8]].forEach(([x, petal, center]) => {
      add(g, cyl(0.016, 0.018, 0.2, 0x4caf3a), x, 0.42, 0);
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        add(g, sph(0.045, petal), x + Math.cos(a) * 0.05, 0.54, Math.sin(a) * 0.05);
      }
      add(g, sph(0.03, center), x, 0.55, 0);
    });
    return g;
  },
  shellchair(color) {
    const g = new THREE.Group();
    tintable(add(g, sph(0.4, color, { unique: true }), 0, 0.46, -0.04));
    add(g, sph(0.3, 0xffb08a), 0, 0.4, 0.1);
    for (let i = -2; i <= 2; i++) add(g, rbox(0.05, 0.42, 0.04, 0.015, 0xff8fc4), i * 0.1, 0.62, -0.28);
    add(g, cyl(0.1, 0.14, 0.2, 0xff7a2e), 0, 0.12, 0);
    add(g, sph(0.08, 0xffe066), 0.16, 0.5, 0.16);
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

const texCache = new Map();

function canvasTex(key, draw, repeatX, repeatY) {
  if (texCache.has(key)) return texCache.get(key);
  const c = document.createElement("canvas");
  c.width = 128;
  c.height = 128;
  draw(c.getContext("2d"));
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX || 1, repeatY || 1);
  texCache.set(key, tex);
  return tex;
}

function wallPaper(kind, bg, fg) {
  return canvasTex("wp" + kind + bg + fg, (ctx) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = fg;
    if (kind === "stripe") {
      for (let x = 0; x < 128; x += 16) ctx.fillRect(x, 0, 7, 128);
    } else if (kind === "dot") {
      for (let y = 8; y < 128; y += 22) {
        for (let x = 8; x < 128; x += 22) {
          ctx.beginPath();
          ctx.arc(x + ((y / 22) % 2) * 8, y, 4.2, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    } else if (kind === "heart") {
      for (let y = 16; y < 128; y += 32) {
        for (let x = 16; x < 128; x += 32) {
          ctx.beginPath();
          ctx.arc(x - 4, y, 5, 0, Math.PI * 2);
          ctx.arc(x + 4, y, 5, 0, Math.PI * 2);
          ctx.fill();
          ctx.beginPath();
          ctx.moveTo(x - 9, y + 2);
          ctx.lineTo(x, y + 12);
          ctx.lineTo(x + 9, y + 2);
          ctx.fill();
        }
      }
    } else {
      for (let y = 0; y < 128; y += 16) {
        for (let x = 0; x < 128; x += 16) {
          if (((x + y) / 16) % 2 === 0) ctx.fillRect(x, y, 16, 16);
        }
      }
    }
  }, 2.2, 1.6);
}

function floorTex(kind, a, b) {
  return canvasTex("fl" + kind + a + b, (ctx) => {
    ctx.fillStyle = a;
    ctx.fillRect(0, 0, 128, 128);
    ctx.fillStyle = b;
    if (kind === "tile") {
      for (let y = 0; y < 128; y += 32) {
        for (let x = 0; x < 128; x += 32) {
          ctx.strokeStyle = b;
          ctx.lineWidth = 3;
          ctx.strokeRect(x + 1, y + 1, 30, 30);
        }
      }
    } else {
      for (let y = 0; y < 128; y += 16) {
        ctx.fillRect(0, y, 128, 2);
        const shift = (y / 16) % 2 ? 20 : 0;
        for (let x = shift; x < 128; x += 40) ctx.fillRect(x, y, 2, 16);
      }
    }
  }, 3, 2);
}

function mapped(w, h, tex, rough) {
  const m = new THREE.Mesh(
    new THREE.PlaneGeometry(w, h),
    new THREE.MeshStandardMaterial({ map: tex, roughness: rough ?? 0.86 })
  );
  m.receiveShadow = true;
  m.userData.ownedGeo = true;
  return m;
}

function wallMat(color) { return mat(color, { rough: 0.78 }); }

const ROOM_LOOK = {
  living: { paper: "dot", bg: "#ffe4f1", fg: "#ffb7d4", floor: "wood", fa: "#f0c48a", fb: "#d7a066" },
  kitchen: { paper: "tile", bg: "#e7f7ff", fg: "#c5e7f6", floor: "tile", fa: "#f7efe4", fb: "#e2d2c0" },
  bedroom: { paper: "heart", bg: "#f3e8ff", fg: "#d7b6ff", floor: "wood", fa: "#f3d2a4", fb: "#e0b57a" },
  bath: { paper: "tile", bg: "#e5fbff", fg: "#b7e6f2", floor: "tile", fa: "#eef8fb", fb: "#cfe6ee" },
  dining: { paper: "stripe", bg: "#fff4d8", fg: "#ffe0a0", floor: "wood", fa: "#e8c090", fb: "#d0a46c" },
  play: { paper: "dot", bg: "#e9ffe8", fg: "#b6e8b0", floor: "wood", fa: "#f6d7a0", fb: "#e2b56e" },
  ballroom: { paper: "stripe", bg: "#f7efff", fg: "#e2ccff", floor: "wood", fa: "#f0d2a2", fb: "#d8b078" },
  library: { paper: "stripe", bg: "#fff1dc", fg: "#f0d2a4", floor: "wood", fa: "#e2b888", fb: "#c99660" },
  nursery: { paper: "heart", bg: "#ffeaf4", fg: "#ffc2dc", floor: "wood", fa: "#f6ddb4", fb: "#e4c08a" },
  atelier: { paper: "dot", bg: "#fff8e4", fg: "#ffe08a", floor: "wood", fa: "#efd0a0", fb: "#d8b078" },
  loft: { paper: "dot", bg: "#eef3ff", fg: "#c5d4ff", floor: "wood", fa: "#e8c898", fb: "#d0aa70" }
};

function addWindow(parent, x, y, z, rotY, pal, flower) {
  const w = new THREE.Group();
  add(w, rbox(0.78, 0.92, 0.08, 0.05, pal.trim), 0, 0, 0);
  add(w, rbox(0.6, 0.72, 0.03, 0.03, pal.window, { emissive: 0xd8f4ff, ei: 0.18 }), 0, 0.02, 0.03);
  add(w, rbox(0.045, 0.72, 0.04, 0.01, pal.trim), 0, 0.02, 0.045);
  add(w, rbox(0.6, 0.045, 0.04, 0.01, pal.trim), 0, 0.02, 0.045);
  add(w, rbox(0.16, 0.78, 0.04, 0.02, pal.door), -0.46, 0, 0.01);
  add(w, rbox(0.16, 0.78, 0.04, 0.02, pal.door), 0.46, 0, 0.01);
  add(w, rbox(0.92, 0.07, 0.16, 0.02, pal.accent), 0, -0.5, 0.04);
  if (flower) {
    add(w, rbox(0.7, 0.12, 0.16, 0.03, 0xe39a62), 0, -0.58, 0.1);
    add(w, sph(0.06, 0xff8fb8), -0.16, -0.48, 0.12);
    add(w, sph(0.055, 0xffe066), 0, -0.46, 0.14);
    add(w, sph(0.05, 0xff9a6a), 0.16, -0.48, 0.12);
  }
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
  const geo = new THREE.ExtrudeGeometry(shape, { depth: 0.14, bevelEnabled: false });
  const mesh = new THREE.Mesh(geo, mat(color, { rough: 0.76 }));
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.ownedGeo = true;
  return mesh;
}

function pitchedRoof(width, depth, rise, color, dark, wallColor) {
  const roof = new THREE.Group();
  const half = depth / 2;
  const slope = Math.hypot(half, rise);
  const angle = Math.atan2(rise, half);
  const back = new THREE.Mesh(new THREE.BoxGeometry(width, 0.14, slope + 0.1), mat(color, { rough: 0.62 }));
  back.position.set(0, rise / 2, -half / 2);
  back.rotation.x = -angle;
  back.castShadow = true;
  back.receiveShadow = true;
  roof.add(back);
  const front = back.clone();
  front.position.z = half / 2;
  front.rotation.x = angle;
  roof.add(front);
  const ridge = rbox(width + 0.12, 0.16, 0.2, 0.04, dark);
  ridge.position.set(0, rise + 0.04, 0);
  roof.add(ridge);
  const fasciaF = rbox(width + 0.08, 0.12, 0.14, 0.03, dark);
  fasciaF.position.set(0, 0.02, half);
  roof.add(fasciaF);
  const fasciaB = fasciaF.clone();
  fasciaB.position.z = -half;
  roof.add(fasciaB);
  [-1, 1].forEach((side) => {
    const gable = gableEnd(depth - 0.06, rise - 0.02, wallColor || color);
    gable.rotation.y = side < 0 ? Math.PI / 2 : -Math.PI / 2;
    gable.position.set(side * (width / 2 - 0.1), 0.02, 0);
    roof.add(gable);
  });
  return roof;
}

function addFloorSlab(house, spec, floor, pal) {
  const y = floor * spec.floorH;
  const slab = rbox(spec.width - 0.04, 0.1, spec.depth - 0.04, 0.02, pal.floorA);
  slab.position.set(0, y + 0.05, 0);
  slab.receiveShadow = true;
  slab.userData.floor = floor;
  slab.userData.kind = "floor";
  house.add(slab);
  spec.rooms.filter((r) => r.floor === floor).forEach((room) => {
    const look = ROOM_LOOK[room.id] || ROOM_LOOK.living;
    const fw = Math.max(0.4, room.x1 - room.x0 - 0.08);
    const fd = Math.max(0.4, room.z1 - room.z0 - 0.08);
    const rug = mapped(fw, fd, floorTex(look.floor, look.fa, look.fb), 0.8);
    rug.rotation.x = -Math.PI / 2;
    rug.position.set((room.x0 + room.x1) / 2, y + 0.105, (room.z0 + room.z1) / 2);
    house.add(rug);
  });
  const pick = new THREE.Mesh(
    new THREE.PlaneGeometry(spec.width - spec.wall * 2, spec.depth - spec.wall * 2),
    new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
  );
  pick.rotation.x = -Math.PI / 2;
  pick.position.set(0, y + 0.12, 0);
  pick.userData.floor = floor;
  pick.userData.kind = "floor";
  pick.userData.ownedGeo = true;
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

  spec.rooms.forEach((room) => {
    const look = ROOM_LOOK[room.id] || ROOM_LOOK.living;
    const paper = mapped(
      Math.max(0.4, room.x1 - room.x0 - 0.18),
      spec.floorH - 0.34,
      wallPaper(look.paper, look.bg, look.fg),
      0.9
    );
    paper.position.set((room.x0 + room.x1) / 2, room.floor * spec.floorH + spec.floorH * 0.54, -spec.depth / 2 + t + 0.012);
    house.add(paper);

    const touchesLeft = Math.abs(room.x0 + spec.width / 2) < 0.05;
    const touchesRight = Math.abs(room.x1 - spec.width / 2) < 0.05;
    if (touchesLeft || touchesRight) {
      const side = mapped(Math.max(0.4, room.z1 - room.z0 - 0.3), spec.floorH - 0.34, wallPaper(look.paper, look.bg, look.fg), 0.9);
      side.rotation.y = touchesLeft ? Math.PI / 2 : -Math.PI / 2;
      side.position.set(
        touchesLeft ? -spec.width / 2 + t + 0.012 : spec.width / 2 - t - 0.012,
        room.floor * spec.floorH + spec.floorH * 0.54,
        (room.z0 + room.z1) / 2
      );
      house.add(side);
    }

    const wy = room.floor * spec.floorH + spec.floorH * 0.58;
    addWindow(house, (room.x0 + room.x1) / 2, wy, -spec.depth / 2 + t + 0.05, 0, pal, spec.style === "cottage");
    if (touchesLeft) addWindow(house, -spec.width / 2 + t + 0.05, wy, (room.z0 + room.z1) / 2, Math.PI / 2, pal, false);
    if (touchesRight) addWindow(house, spec.width / 2 - t - 0.05, wy, (room.z0 + room.z1) / 2, -Math.PI / 2, pal, false);

    const skirt = rbox(Math.max(0.3, room.x1 - room.x0 - 0.16), 0.1, 0.05, 0.015, pal.trim);
    skirt.position.set((room.x0 + room.x1) / 2, room.floor * spec.floorH + 0.16, -spec.depth / 2 + t + 0.03);
    house.add(skirt);
  });

  for (let f = 0; f < spec.floors; f++) {
    const rail = rbox(spec.width - 0.08, 0.07, 0.07, 0.02, pal.trim);
    rail.position.set(0, f * spec.floorH + 0.18, spec.depth / 2 - 0.02);
    house.add(rail);
    [-1, 1].forEach((side) => {
      const post = rbox(0.12, spec.floorH - 0.08, 0.12, 0.03, pal.trim);
      post.position.set(side * (spec.width / 2 - 0.08), f * spec.floorH + spec.floorH / 2, spec.depth / 2 - 0.04);
      house.add(post);
    });
  }
}

function addDividers(house, spec, pal) {
  spec.dividers.forEach((d) => {
    const y0 = d.floor * spec.floorH;
    const h = spec.floorH - 0.1;
    const t = spec.wall * 0.8;
    const zMin = -spec.depth / 2 + spec.wall;
    const zMax = spec.depth / 2 - 0.06;
    const door0 = d.doorZ - d.doorW / 2;
    const door1 = d.doorZ + d.doorW / 2;
    [[zMin, door0], [door1, zMax]].forEach(([a, b]) => {
      const len = b - a;
      if (len < 0.08) return;
      const wall = new THREE.Mesh(new THREE.BoxGeometry(t, h, len), wallMat(pal.wall));
      wall.position.set(d.x, y0 + h / 2 + 0.1, (a + b) / 2);
      wall.castShadow = true; wall.receiveShadow = true;
      house.add(wall);
      const base = rbox(t + 0.02, 0.08, len, 0.015, pal.trim);
      base.position.set(d.x, y0 + 0.14, (a + b) / 2);
      house.add(base);
    });
    const lintel = rbox(t + 0.04, 0.12, d.doorW + 0.08, 0.02, pal.trim);
    lintel.position.set(d.x, y0 + h + 0.02, d.doorZ);
    house.add(lintel);
    [-1, 1].forEach((s) => {
      const jamb = rbox(t + 0.03, h - 0.12, 0.07, 0.015, pal.trim);
      jamb.position.set(d.x, y0 + (h - 0.12) / 2 + 0.1, d.doorZ + s * (d.doorW / 2));
      house.add(jamb);
    });
  });
}

function addSteps(house, x, z, count, pal) {
  for (let i = 0; i < count; i++) {
    const step = rbox(1.3 - i * 0.04, 0.1, 0.28, 0.02, pal.floorA);
    step.position.set(x, 0.06 + i * 0.1, z + i * 0.22);
    house.add(step);
  }
}

function addRoofCottage(house, spec, pal) {
  const y = spec.floors * spec.floorH;
  const roof = pitchedRoof(spec.width + 0.85, spec.depth + 0.7, 1.85, pal.roof, pal.roofDark, pal.wall);
  roof.position.y = y + 0.02;
  const chim = rbox(0.42, 1.15, 0.42, 0.05, 0xf0b09a);
  chim.position.set(spec.width * 0.26, 1.2, -spec.depth * 0.18);
  roof.add(chim);
  add(roof, rbox(0.52, 0.1, 0.52, 0.03, pal.trim), spec.width * 0.26, 1.8, -spec.depth * 0.18);
  add(roof, cyl(0.08, 0.1, 0.16, 0xfff4ea), spec.width * 0.26, 1.92, -spec.depth * 0.18);
  const dormer = rbox(1.05, 0.7, 0.7, 0.05, pal.wall);
  dormer.position.set(-spec.width * 0.16, 0.85, spec.depth * 0.18);
  roof.add(dormer);
  const dormerRoof = pitchedRoof(1.2, 0.85, 0.42, pal.roofDark, pal.trim, pal.wall);
  dormerRoof.position.set(-spec.width * 0.16, 1.18, spec.depth * 0.18);
  roof.add(dormerRoof);
  addWindow(roof, -spec.width * 0.16, 0.86, spec.depth * 0.18 + 0.38, 0, pal, true);
  house.add(roof);

  const porch = rbox(2.4, 0.1, 1.05, 0.04, pal.floorA);
  porch.position.set(0, 0.08, spec.depth / 2 + 0.48);
  house.add(porch);
  const porchRoof = rbox(2.7, 0.1, 1.2, 0.03, pal.roof);
  porchRoof.position.set(0, 1.55, spec.depth / 2 + 0.5);
  porchRoof.rotation.x = -0.16;
  house.add(porchRoof);
  [-1.45, 1.45].forEach((x) => {
    const col = cyl(0.08, 0.09, 1.42, 0xfff6ee);
    col.position.set(x, 0.78, spec.depth / 2 + 0.86);
    house.add(col);
  });
  addSteps(house, 0, spec.depth / 2 + 0.95, 2, pal);
  const heart = sph(0.16, pal.trim);
  heart.scale.set(1.1, 0.9, 0.4);
  heart.position.set(0, y + 1.15, spec.depth / 2 + 0.15);
  house.add(heart);
}

function addRoofTown(house, spec, pal) {
  const y = spec.floors * spec.floorH;
  const roof = pitchedRoof(spec.width * 0.72, spec.depth + 0.45, 1.45, pal.roof, pal.roofDark, pal.wall);
  roof.position.set(0.7, y + 0.02, 0);
  house.add(roof);

  const wingW = spec.width * 0.38;
  const wing = rbox(wingW, spec.floorH + 0.3, spec.depth * 0.72, 0.04, pal.wall);
  wing.position.set(-spec.width / 2 - wingW / 2 + 0.15, (spec.floorH + 0.3) / 2, -0.2);
  house.add(wing);
  const wingRoof = pitchedRoof(wingW + 0.3, spec.depth * 0.78, 0.85, pal.roofDark, pal.trim, pal.wall);
  wingRoof.position.set(-spec.width / 2 - wingW / 2 + 0.15, spec.floorH + 0.32, -0.2);
  house.add(wingRoof);
  addWindow(house, -spec.width / 2 - wingW / 2 + 0.15, spec.floorH * 0.55, spec.depth * 0.16, 0, pal, true);

  const porch = rbox(spec.width * 0.7, 0.1, 1.15, 0.04, pal.floorA);
  porch.position.set(0.6, 0.08, spec.depth / 2 + 0.52);
  house.add(porch);
  const canopy = pitchedRoof(2.3, 1.15, 0.38, pal.roof, pal.roofDark, pal.wall);
  canopy.position.set(0.55, 1.78, spec.depth / 2 + 0.42);
  house.add(canopy);
  [-0.35, 1.45].forEach((x) => {
    const col = cyl(0.08, 0.09, 1.62, 0xfff8ee);
    col.position.set(x, 0.88, spec.depth / 2 + 0.82);
    house.add(col);
  });
  const rail = rbox(spec.width * 0.62, 0.08, 0.08, 0.02, pal.trim);
  rail.position.set(0.6, 0.55, spec.depth / 2 + 1.02);
  house.add(rail);

  const balc = rbox(2.4, 0.08, 0.7, 0.03, pal.floorB);
  balc.position.set(1.5, spec.floorH + 0.08, spec.depth / 2 + 0.28);
  house.add(balc);
  const balcRail = rbox(2.4, 0.08, 0.08, 0.02, pal.trim);
  balcRail.position.set(1.5, spec.floorH + 0.48, spec.depth / 2 + 0.58);
  house.add(balcRail);
  [-0.9, 0, 0.9].forEach((dx) => {
    const p = cyl(0.035, 0.035, 0.36, pal.trim);
    p.position.set(1.5 + dx, spec.floorH + 0.28, spec.depth / 2 + 0.58);
    house.add(p);
  });
  addSteps(house, 0.4, spec.depth / 2 + 1.05, 3, pal);
}

function addTower(house, x, z, height, pal) {
  const tower = cyl(0.72, 0.82, height, pal.wall, { seg: 18 });
  tower.position.set(x, height / 2, z);
  tower.castShadow = true;
  house.add(tower);
  const band = cyl(0.86, 0.86, 0.12, pal.trim, { seg: 18 });
  band.position.set(x, height * 0.62, z);
  house.add(band);
  const cap = cone(1.02, 1.45, pal.roof);
  cap.position.set(x, height + 0.7, z);
  house.add(cap);
  add(house, sph(0.12, pal.accent), x, height + 1.48, z);
  addWindow(house, x, height * 0.38, z + 0.78, 0, pal, false);
  addWindow(house, x, height * 0.72, z + 0.78, 0, pal, false);
}

function addRoofManor(house, spec, pal) {
  const y = spec.floors * spec.floorH;
  const roof = pitchedRoof(spec.width + 0.4, spec.depth + 0.45, 1.35, pal.roof, pal.roofDark, pal.wall);
  roof.position.y = y + 0.02;
  house.add(roof);

  const midH = y + 1.7;
  addTower(house, 0, -spec.depth * 0.08, midH, pal);
  addTower(house, -spec.width / 2 + 0.15, spec.depth / 2 - 0.55, y + 0.85, pal);
  addTower(house, spec.width / 2 - 0.15, spec.depth / 2 - 0.55, y + 0.85, pal);

  const balc = rbox(spec.width * 0.42, 0.1, 0.85, 0.03, pal.floorA);
  balc.position.set(0, spec.floorH * 2 + 0.06, spec.depth / 2 + 0.28);
  house.add(balc);
  const rail = rbox(spec.width * 0.42, 0.08, 0.08, 0.02, pal.accent);
  rail.position.set(0, spec.floorH * 2 + 0.5, spec.depth / 2 + 0.66);
  house.add(rail);
  for (let i = -3; i <= 3; i++) {
    const p = cyl(0.03, 0.03, 0.38, pal.accent);
    p.position.set(i * 0.38, spec.floorH * 2 + 0.28, spec.depth / 2 + 0.66);
    house.add(p);
  }

  for (let i = 0; i < 4; i++) {
    const step = rbox(2.6 - i * 0.12, 0.12, 0.32, 0.02, 0xf4e4c8);
    step.position.set(0, 0.06 + i * 0.11, spec.depth / 2 + 0.28 + i * 0.26);
    house.add(step);
  }
  const runner = rbox(0.7, 0.03, 1.3, 0.01, 0xc45a8a);
  runner.position.set(0, 0.28, spec.depth / 2 + 0.7);
  house.add(runner);
}

function markDoor(mesh, hinge) {
  mesh.userData.door = true;
  mesh.userData.doorHinge = hinge;
  mesh.castShadow = true;
  if (mesh.material) {
    mesh.material = mesh.material.clone();
    mesh.material.side = THREE.DoubleSide;
  }
  return mesh;
}

function doorLeaf(w, h, pal, style) {
  const leaf = new THREE.Group();
  const panel = markDoor(rbox(w, h, 0.08, 0.05, style === "cottage" ? 0xfff4ea : pal.door), null);
  panel.position.set(0, h / 2, 0);
  leaf.add(panel);
  const inset = markDoor(rbox(w * 0.62, h * 0.28, 0.03, 0.03, style === "cottage" ? pal.door : pal.trim), null);
  inset.position.set(0, h * 0.68, 0.05);
  leaf.add(inset);
  if (style === "cottage") {
    const glass = markDoor(sph(0.12, pal.window, { emissive: 0xd8f4ff, ei: 0.2 }), null);
    glass.scale.set(1.1, 0.9, 0.35);
    glass.position.set(0, h * 0.7, 0.07);
    leaf.add(glass);
  } else if (style === "townhouse") {
    const glass = markDoor(rbox(w * 0.42, h * 0.22, 0.03, 0.04, pal.window, { emissive: 0xd8f4ff, ei: 0.18 }), null);
    glass.position.set(0, h * 0.7, 0.06);
    leaf.add(glass);
  } else {
    const glass = markDoor(rbox(w * 0.38, h * 0.34, 0.03, 0.03, pal.window, { emissive: 0xd8f4ff, ei: 0.2 }), null);
    glass.position.set(0, h * 0.66, 0.06);
    leaf.add(glass);
    const star = markDoor(sph(0.05, pal.accent), null);
    star.position.set(0, h * 0.66, 0.09);
    leaf.add(star);
  }
  const knob = markDoor(sph(0.045, 0xffd36a), null);
  knob.position.set(w * 0.32, h * 0.48, 0.07);
  leaf.add(knob);
  return leaf;
}

function addFrontDoor(house, spec, pal) {
  const style = spec.style;
  const z = spec.depth / 2 + 0.03;
  const x = style === "townhouse" ? 0.55 : 0;
  const doorW = style === "manor" ? 0.72 : style === "townhouse" ? 0.95 : 0.88;
  const doorH = style === "manor" ? 1.85 : 1.62;
  const frameW = style === "manor" ? doorW * 2 + 0.28 : doorW + 0.22;

  const frameL = rbox(0.1, doorH + 0.12, 0.12, 0.03, pal.trim);
  frameL.position.set(x - frameW / 2, doorH / 2 + 0.08, z);
  house.add(frameL);
  const frameR = frameL.clone();
  frameR.position.x = x + frameW / 2;
  house.add(frameR);
  const lintel = rbox(frameW + 0.12, 0.12, 0.14, 0.03, pal.trim);
  lintel.position.set(x, doorH + 0.16, z);
  house.add(lintel);
  const stoop = rbox(frameW + 0.3, 0.08, 0.42, 0.02, pal.floorA);
  stoop.position.set(x, 0.1, z + 0.18);
  house.add(stoop);

  const hinges = [];
  if (style === "manor") {
    [-1, 1].forEach((side) => {
      const hinge = new THREE.Group();
      hinge.position.set(x + side * (doorW + 0.02), 0.1, z + 0.02);
      const leaf = doorLeaf(doorW, doorH, pal, style);
      leaf.position.x = side < 0 ? doorW / 2 : -doorW / 2;
      if (side > 0) leaf.scale.x = -1;
      hinge.add(leaf);
      hinge.userData.kind = "door";
      hinge.userData.openSign = side < 0 ? -1 : 1;
      house.add(hinge);
      hinges.push(hinge);
      leaf.traverse((o) => { if (o.isMesh) o.userData.doorHinge = hinge; });
    });
  } else {
    const hinge = new THREE.Group();
    hinge.position.set(x + doorW / 2, 0.1, z + 0.06);
    const leaf = doorLeaf(doorW, doorH, pal, style);
    leaf.position.x = -doorW / 2;
    hinge.add(leaf);
    hinge.userData.kind = "door";
    hinge.userData.openSign = 1;
    house.add(hinge);
    hinges.push(hinge);
    leaf.traverse((o) => { if (o.isMesh) o.userData.doorHinge = hinge; });
  }

  const hit = new THREE.Mesh(
    new THREE.BoxGeometry(frameW + 0.45, doorH + 0.35, 0.55),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.set(x, doorH / 2 + 0.1, z + 0.12);
  hit.userData.door = true;
  hit.userData.kind = "door";
  hit.userData.ownedGeo = true;
  house.add(hit);

  house.userData.doors = hinges;
  house.userData.doorOpen = false;
  house.userData.doorAngle = 0;
}

export function tickDoors(house, dt) {
  if (!house || !house.userData.doors) return;
  const target = house.userData.doorOpen ? 1.35 : 0;
  const cur = house.userData.doorAngle || 0;
  const next = cur + (target - cur) * Math.min(1, dt * 8);
  house.userData.doorAngle = next;
  house.userData.doors.forEach((hinge) => {
    hinge.rotation.y = next * (hinge.userData.openSign || -1);
  });
}

export function buildHouse(spec) {
  const house = new THREE.Group();
  house.userData.kind = "house";
  house.userData.houseId = spec.id;
  const pal = spec.palette;
  const base = rbox(spec.width + 0.28, 0.16, spec.depth + 0.28, 0.04, pal.trim);
  base.position.y = -0.02;
  house.add(base);
  for (let f = 0; f < spec.floors; f++) addFloorSlab(house, spec, f, pal);
  addBackAndSides(house, spec, pal);
  addDividers(house, spec, pal);
  const ceil = rbox(spec.width - 0.04, 0.08, spec.depth - 0.04, 0.02, 0xfff8f2);
  ceil.position.y = spec.floors * spec.floorH + 0.02;
  house.add(ceil);
  if (spec.style === "cottage") addRoofCottage(house, spec, pal);
  else if (spec.style === "townhouse") addRoofTown(house, spec, pal);
  else addRoofManor(house, spec, pal);
  addFrontDoor(house, spec, pal);

  const glow = new THREE.PointLight(0xfff6ea, 1.15, 14, 1.4);
  glow.position.set(0, spec.floors * spec.floorH * 0.55, 0.4);
  house.add(glow);

  house.traverse((o) => {
    if (o.isMesh) o.userData.house = true;
  });
  return house;
}

/* ---------------- Planets ---------------- */

function cloud(scale = 1, a = 0xffffff, b = 0xf4fbff) {
  const g = new THREE.Group();
  [[0, 0, 0, 0.42], [0.38, -0.04, 0.04, 0.34], [-0.36, -0.02, 0.02, 0.32], [0.08, 0.22, -0.02, 0.28], [-0.12, 0.16, 0.08, 0.24], [0.22, 0.12, -0.08, 0.22]].forEach(([x, y, z, r]) => {
    const puff = sph(r * scale, (x + y) > 0 ? a : b, { rough: 0.94 });
    puff.castShadow = false;
    add(g, puff, x * scale, y * scale, z * scale);
  });
  g.userData.bob = true;
  return g;
}

function tree(h = 1.6, leaf = 0x4caf50, leafB = 0x66c266, leafC = 0x3d9a48, fruit = 0) {
  const g = new THREE.Group();
  add(g, cyl(0.1, 0.15, h * 0.46, 0xc46a28), 0, h * 0.23, 0);
  add(g, sph(h * 0.34, leaf), 0, h * 0.64, 0);
  add(g, sph(h * 0.24, leafB), 0.2, h * 0.74, 0.06);
  add(g, sph(h * 0.22, leafC), -0.18, h * 0.7, -0.05);
  add(g, sph(h * 0.16, leafB), 0.02, h * 0.88, 0.02);
  if (fruit) {
    add(g, sph(0.08, fruit), 0.14, h * 0.58, 0.2);
    add(g, sph(0.07, fruit), -0.16, h * 0.66, 0.12);
    add(g, sph(0.06, fruit), 0.02, h * 0.78, 0.16);
  }
  return g;
}

function flower(petal, center = 0xffe066, kind = 0) {
  const g = new THREE.Group();
  const stem = cyl(0.018, 0.022, 0.28, 0x3f9a38);
  stem.castShadow = false;
  add(g, stem, 0, 0.14, 0);
  const leaf = sph(0.05, 0x5cbc45);
  leaf.scale.set(1.4, 0.35, 0.7);
  leaf.castShadow = false;
  add(g, leaf, 0.06, 0.12, 0);
  if (kind === 1) {
    const cup = sph(0.08, petal);
    cup.scale.set(0.8, 1.15, 0.8);
    cup.castShadow = false;
    add(g, cup, 0, 0.32, 0);
  } else {
    const petals = kind === 2 ? 8 : 6;
    for (let i = 0; i < petals; i++) {
      const a = (i / petals) * Math.PI * 2;
      const p = sph(kind === 2 ? 0.045 : 0.055, petal);
      p.scale.set(1, 0.45, 1.35);
      p.castShadow = false;
      add(g, p, Math.cos(a) * 0.07, 0.3, Math.sin(a) * 0.07);
    }
    const c = sph(0.04, center);
    c.castShadow = false;
    add(g, c, 0, 0.31, 0);
  }
  return g;
}

function skyDome(top, horizon) {
  const canvas = document.createElement("canvas");
  canvas.width = 8;
  canvas.height = 256;
  const ctx = canvas.getContext("2d");
  const grad = ctx.createLinearGradient(0, 0, 0, 256);
  grad.addColorStop(0, top);
  grad.addColorStop(0.42, top);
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
  add(g, cyl(0.06, 0.12, h * 0.42, color), 0, h * 0.21, 0);
  const arms = [
    [0.18, 0.48, 0.06, 0.7, 0.2, 0.5],
    [-0.16, 0.44, -0.08, -0.75, -0.15, 0.46],
    [0.05, 0.62, -0.16, 0.2, -0.7, 0.4],
    [-0.04, 0.58, 0.16, -0.2, 0.65, 0.38],
    [0.12, 0.72, 0.1, 0.45, 0.35, 0.28]
  ];
  arms.forEach(([x, y, z, rz, rx, len]) => {
    const br = cyl(0.028, 0.048, h * len, color);
    br.position.set(x, y * h, z);
    br.rotation.z = rz;
    br.rotation.x = rx;
    g.add(br);
    add(g, sph(0.05, color), x * 1.85, (y + 0.18) * h, z * 1.85);
  });
  add(g, sph(0.07, color), 0, h * 0.5, 0);
  return g;
}

function fanCoral(color, h = 0.9) {
  const g = new THREE.Group();
  add(g, cyl(0.04, 0.07, h * 0.22, color), 0, h * 0.11, 0);
  for (let i = -4; i <= 4; i++) {
    const blade = rbox(0.055, h * (0.78 - Math.abs(i) * 0.055), 0.035, 0.015, color);
    blade.position.set(i * 0.08, h * 0.5, 0);
    blade.rotation.z = i * 0.11;
    g.add(blade);
  }
  return g;
}

function shell(color) {
  const g = new THREE.Group();
  const body = sph(0.16, color);
  body.scale.set(1.15, 0.45, 0.9);
  add(g, body, 0, 0.08, 0);
  add(g, sph(0.05, 0xfff4ea), 0.02, 0.1, 0.08);
  return g;
}

function keepOut(house) {
  const w = house ? house.width : 8;
  const d = house ? house.depth : 5;
  const front = house && house.style === "manor" ? 2.3 : house && house.style === "townhouse" ? 2.1 : 1.7;
  return { x: w / 2 + 1.7, zF: d / 2 + front, zB: d / 2 + 1.6 };
}

function clearSpot(x, z, ko) {
  if (Math.abs(x) >= ko.x || z >= ko.zF || z <= -ko.zB) return [x, z];
  const left = ko.x - x;
  const right = x + ko.x;
  const front = ko.zF - z;
  const back = z + ko.zB;
  const m = Math.min(left, right, front, back);
  if (m === front) return [x, ko.zF + 0.35];
  if (m === back) return [x, -ko.zB - 0.35];
  if (m === left) return [-ko.x - 0.35, z];
  return [ko.x + 0.35, z];
}

export function buildPlanet(planet, house) {
  const world = new THREE.Group();
  world.userData.kind = "planet";
  world.userData.planetId = planet.id;
  const anim = [];
  const ko = keepOut(house);

  world.add(skyDome(planet.skyTop || "#9ad8ff", planet.skyHorizon || "#ffe9f5"));

  if (planet.id === "sky") {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 40), mat(0xffc2e0, { rough: 1 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -3.6;
    world.add(ground);
    const haze = new THREE.Mesh(new THREE.CircleGeometry(20, 36), mat(0x7ebfff, { rough: 1, transparent: true, opacity: 0.5 }));
    haze.rotation.x = -Math.PI / 2;
    haze.position.y = -3.3;
    world.add(haze);
    const pad = new THREE.Group();
    add(pad, cyl(2.5, 3.7, 1.15, 0x5aa8f0, { seg: 20 }), 0, -0.78, 0);
    add(pad, cyl(3.9, 3.6, 0.28, 0xff9ed0, { seg: 28 }), 0, -0.08, 0);
    [[-2.7, -1.15, 0.5, 0.95, 0xffb6dc], [2.8, -1.2, -0.2, 0.88, 0x8ec8ff], [0.2, -1.28, -2.6, 0.92, 0xffc6e4], [-1.5, -1.35, 2.3, 0.72, 0x7ebfff]].forEach(([x, y, z, r, col]) => {
      const puff = sph(r, col, { rough: 0.95 });
      puff.castShadow = false;
      add(pad, puff, x, y, z);
    });
    world.add(pad);

    const clouds = [
      [-10, 3.2, -7, 1.8], [9.2, 3.6, -6, 1.6], [-8, 2.2, 7.4, 1.5], [10, 2.6, 6, 1.7],
      [0.4, 5.4, -11, 2.0], [-12, 1.8, 1.2, 1.45], [12, 2.0, 0.4, 1.5], [-6, 4.2, 8.4, 1.45],
      [7, 3.0, -9, 1.4], [-3, 6.0, -6.5, 1.25], [4.6, 5.6, -8, 1.3], [-11, 4.4, -2, 1.35],
      [11.5, 4.2, 3.2, 1.25], [-4.5, 2.4, -10, 1.2], [5.5, 1.8, 9.2, 1.35], [0, 6.4, 4, 1.15],
      [-8.5, 5.2, 3.5, 1.2], [8.8, 5.0, -2.4, 1.15]
    ];
    clouds.forEach(([x, y, z, s], i) => {
      const pink = i % 2 === 0;
      const c = cloud(s, pink ? 0xffb6dc : 0x7ec4ff, pink ? 0xffd6ee : 0xc5e6ff);
      c.position.set(x, y, z);
      c.userData.phase = i * 0.4;
      world.add(c);
      anim.push(c);
    });

    [[-8.2, -1.5, 4.6], [8.6, -1.7, 4.2], [-6.4, -1.3, -8.2], [7.2, -1.4, -8], [-11, -1.8, -3], [11.2, -1.6, 2.4], [-3.5, -2.0, 8.5], [4.2, -1.9, 8.8]].forEach(([x, y, z], i) => {
      const pink = i % 2 === 0;
      const isl = new THREE.Group();
      add(isl, cyl(1.35, 1.7, 0.55, pink ? 0xff8fc4 : 0x4aa0ee, { seg: 12 }), 0, 0, 0);
      add(isl, cyl(1.42, 1.25, 0.22, pink ? 0xffc2e4 : 0x9ad4ff, { seg: 12 }), 0, 0.34, 0);
      const t = tree(1.25, pink ? 0xff8fc4 : 0x6eb8ff, pink ? 0xffd0ea : 0xb7e2ff, pink ? 0xff7ab8 : 0x4a98e8);
      t.position.set(0.05, 0.42, 0);
      isl.add(t);
      const puff = cloud(0.55, pink ? 0xffd0ea : 0xd4eeff, 0xffffff);
      puff.position.set(-0.7, -0.35, 0.2);
      isl.add(puff);
      isl.position.set(x, y, z);
      isl.userData.bob = true;
      isl.userData.phase = i;
      world.add(isl);
      anim.push(isl);
    });
    const sun = sph(1.35, 0xffb6dc, { emissive: 0xff8fc4, ei: 0.45, rough: 0.4 });
    sun.castShadow = false;
    sun.position.set(12, 10, -14);
    world.add(sun);
  } else if (planet.id === "land") {
    const ground = new THREE.Mesh(new THREE.CircleGeometry(32, 42), mat(0x62c43e, { rough: 0.95 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.y = -0.22;
    ground.receiveShadow = true;
    world.add(ground);
    [[-9, -0.08, -7, 3.4, 0x54b434], [10, -0.12, -6, 3.9, 0x78d24c], [-11, -0.16, 6, 3.0, 0x5cbc3c], [9.2, -0.14, 7, 3.2, 0x86d85a], [0, -0.2, -12, 4.4, 0x4eae30], [-4, -0.18, 11, 2.6, 0x6dcc46]].forEach(([x, y, z, r, col]) => {
      const hill = sph(r, col, { rough: 0.95, ws: 16, hs: 12 });
      hill.scale.y = 0.36;
      hill.position.set(x, y, z);
      hill.receiveShadow = true;
      world.add(hill);
    });
    const pad = cyl(Math.max(4.4, (house ? house.width : 7) * 0.55), Math.max(4.7, (house ? house.width : 7) * 0.58), 0.18, 0x8adf55, { seg: 28 });
    pad.position.y = -0.08;
    pad.receiveShadow = true;
    world.add(pad);

    const treeSpots = [[-7.2, 3.6], [7.4, 3.2], [-6.6, -6.2], [6.8, -6.4], [-9.2, 0.4], [9.4, -0.6], [3.4, 8.2], [-3.6, 8.4], [-8.4, 6.2], [8.6, 6.0], [0.2, -9.2], [-10, -4], [10.2, 3.4]];
    treeSpots.forEach(([x, z], i) => {
      const [px, pz] = clearSpot(x, z, ko);
      const t = tree(1.55 + (i % 3) * 0.28, i % 2 ? 0x3f9a32 : 0x4caf3a, 0x7dcc4a, 0x348c2c, i % 2 ? 0xff9a3c : 0xffe066);
      t.position.set(px, 0, pz);
      world.add(t);
    });

    const petals = [0xff9a3c, 0xffe066, 0xff7a28, 0xffc14a, 0xffb347, 0xfff1a0];
    for (let i = 0; i < 140; i++) {
      const a = (i / 140) * Math.PI * 2 + (i % 7) * 0.05;
      const r = 5.2 + (i % 12) * 0.62;
      let x = Math.cos(a) * r;
      let z = Math.sin(a) * r;
      [x, z] = clearSpot(x, z, ko);
      const fl = flower(petals[i % petals.length], i % 2 ? 0xffe066 : 0xfff6c8, i % 3);
      fl.position.set(x, 0, z);
      fl.scale.setScalar(0.95 + (i % 3) * 0.12);
      world.add(fl);
    }
    [[-8, 5.2], [8.2, 4.8], [-5, -7.4], [5.6, -7.6], [0.2, 9.2], [-9.4, -1.5], [9.6, 1.2]].forEach(([x, z], i) => {
      const [px, pz] = clearSpot(x, z, ko);
      for (let k = 0; k < 7; k++) {
        const fl = flower(petals[(i + k) % petals.length], 0xffe066, k % 3);
        fl.position.set(px + Math.cos(k * 0.9) * 0.5, 0.02, pz + Math.sin(k * 0.9) * 0.5);
        world.add(fl);
      }
    });
    const sun = sph(1.55, 0xffe066, { emissive: 0xffc14a, ei: 0.5, rough: 0.4 });
    sun.castShadow = false;
    sun.position.set(11, 11, -13);
    world.add(sun);
    [[-10, 3.6, -5, 1.15], [9, 4.2, -6.4, 1.35], [2.2, 4.8, -11, 1.05], [-3, 3.8, 10, 1.1]].forEach(([x, y, z, s], i) => {
      const c = cloud(s, 0xfff6d0, 0xffe7a8);
      c.position.set(x, y, z);
      c.userData.phase = i;
      world.add(c);
      anim.push(c);
    });
  } else {
    const deep = new THREE.Mesh(new THREE.CircleGeometry(32, 42), mat(0x0f4f8c, { rough: 0.85 }));
    deep.rotation.x = -Math.PI / 2;
    deep.position.y = -0.3;
    deep.receiveShadow = true;
    world.add(deep);
    const mid = new THREE.Mesh(new THREE.CircleGeometry(20, 40), mat(0x2478b8, { rough: 0.8 }));
    mid.rotation.x = -Math.PI / 2;
    mid.position.y = -0.25;
    world.add(mid);
    const near = new THREE.Mesh(new THREE.CircleGeometry(12, 36), mat(0x3e9ad4, { rough: 0.75 }));
    near.rotation.x = -Math.PI / 2;
    near.position.y = -0.21;
    world.add(near);
    const bright = new THREE.Mesh(new THREE.CircleGeometry(7.2, 32), mat(0x6ec0ea, { rough: 0.7 }));
    bright.rotation.x = -Math.PI / 2;
    bright.position.y = -0.17;
    world.add(bright);
    const pad = cyl(4.4, 4.7, 0.2, 0x8fd4f4, { seg: 28 });
    pad.position.y = -0.08;
    world.add(pad);

    const cols = [0xe23b3b, 0xff7a2e, 0x9b4dff, 0xff5a3c, 0xc44dff, 0xff9a4a];
    for (let i = 0; i < 28; i++) {
      const a = (i / 28) * Math.PI * 2 + 0.15;
      const r = 6.4 + (i % 5) * 0.85;
      let x = Math.cos(a) * r;
      let z = Math.sin(a) * r;
      [x, z] = clearSpot(x, z, ko);
      const c = i % 3 === 0 ? fanCoral(cols[i % cols.length], 1.2 + (i % 3) * 0.16) : coral(cols[i % cols.length], 1.15 + (i % 4) * 0.22);
      c.position.set(x, 0, z);
      c.rotation.y = a;
      world.add(c);
    }
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 + 0.4;
      let x = Math.cos(a) * 8.4;
      let z = Math.sin(a) * 8.2;
      [x, z] = clearSpot(x, z, ko);
      const sh = shell([0xffd0b0, 0xffb6dc, 0xffe0c8, 0xf0c0ff][i % 4]);
      sh.position.set(x, 0.02, z);
      sh.rotation.y = a;
      world.add(sh);
    }
    for (let i = 0; i < 16; i++) {
      const weed = new THREE.Group();
      const h = 1.25 + (i % 3) * 0.3;
      const weedCol = [0x9b4dff, 0xff7a2e, 0xe23b3b, 0xc44dff][i % 4];
      for (let s = 0; s < 6; s++) {
        const blade = sph(0.08, weedCol);
        blade.scale.set(0.42, 1.2, 0.32);
        blade.castShadow = false;
        blade.position.set(Math.sin(s * 0.7) * 0.08, 0.16 + s * (h / 6), 0);
        weed.add(blade);
      }
      const a = (i / 16) * Math.PI * 2;
      let x = Math.cos(a) * 9.2;
      let z = Math.sin(a) * 8.8;
      [x, z] = clearSpot(x, z, ko);
      weed.position.set(x, 0, z);
      weed.userData.sway = true;
      weed.userData.phase = i;
      world.add(weed);
      anim.push(weed);
    }
    const bubbleCols = [0xe8f7ff, 0xb7e4ff, 0x8fd0ff];
    for (let i = 0; i < 18; i++) {
      const b = sph(0.07 + (i % 3) * 0.03, bubbleCols[i % 3], { transparent: true, opacity: 0.55, rough: 0.15 });
      b.castShadow = false;
      const a = (i / 18) * Math.PI * 2;
      let x = Math.cos(a) * (ko.x + 1.3 + (i % 3) * 0.4);
      let z = Math.sin(a) * (Math.max(ko.zF, ko.zB) + 1.1);
      b.position.set(x, 0.5 + (i % 5) * 0.45, z);
      b.userData.bubble = true;
      b.userData.phase = i * 0.35;
      world.add(b);
      anim.push(b);
    }
    for (let i = 0; i < 8; i++) {
      const fishCol = [0xff7a2e, 0xe23b3b, 0x9b4dff, 0xff9a4a][i % 4];
      const fish = new THREE.Group();
      const body = sph(0.16, fishCol);
      body.scale.set(1.25, 0.8, 0.7);
      add(fish, body, 0, 0, 0);
      add(fish, cone(0.1, 0.18, fishCol), -0.24, 0, 0, 0, 0, Math.PI / 2);
      add(fish, sph(0.035, 0xffffff), 0.1, 0.04, 0.08);
      add(fish, sph(0.018, 0x2a211c), 0.12, 0.04, 0.1);
      fish.userData.fish = true;
      fish.userData.phase = (i / 8) * Math.PI * 2;
      fish.userData.rx = ko.x + 2.1;
      fish.userData.rz = Math.max(ko.zF, ko.zB) + 1.8;
      fish.userData.fy = 1.15 + (i % 3) * 0.35;
      fish.position.set(Math.cos(fish.userData.phase) * fish.userData.rx, fish.userData.fy, Math.sin(fish.userData.phase) * fish.userData.rz);
      world.add(fish);
      anim.push(fish);
    }
    const rock = sph(1.5, 0x7b4ad4, { rough: 0.9 });
    rock.scale.set(1.5, 0.55, 1.05);
    rock.position.set(-9.2, 0, -7.2);
    world.add(rock);
    const rock2 = sph(1.2, 0xff7a2e, { rough: 0.88 });
    rock2.scale.set(1.25, 0.48, 0.95);
    rock2.position.set(9.4, 0, -6.8);
    world.add(rock2);
    const rock3 = sph(1.0, 0xe23b3b, { rough: 0.9 });
    rock3.scale.set(1.2, 0.4, 0.8);
    rock3.position.set(8.6, 0, 7.4);
    world.add(rock3);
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
      const a = t * 0.28 + p;
      o.position.x = Math.cos(a) * o.userData.rx;
      o.position.z = Math.sin(a) * o.userData.rz;
      o.position.y = o.userData.fy + Math.sin(t * 1.4 + p) * 0.12;
      o.rotation.y = -a;
    }
  });
}

/* ---------------- Avatar ---------------- */

function smileMesh(kind) {
  const curve = new THREE.QuadraticBezierCurve3(
    new THREE.Vector3(-0.075, kind === "shy" ? 0.004 : 0.012, 0),
    new THREE.Vector3(0, kind === "shy" ? -0.02 : -0.038, 0.012),
    new THREE.Vector3(0.075, kind === "shy" ? 0.004 : 0.012, 0)
  );
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 14, 0.012, 8, false), uniqueMat(0xd45a72, { rough: 0.45 }));
  mesh.castShadow = false;
  return mesh;
}

function limb(color, rTop, rBot, h) {
  const m = cyl(rTop, rBot, h, color, { unique: true, seg: 12 });
  return m;
}

export function buildAvatar(cfg) {
  const skin = avatarColor(AVATAR.skins, cfg.skin, 0xffd0b5);
  const hair = avatarColor(AVATAR.hairColors, cfg.hairColor, 0x6b3e24);
  const outfit = avatarColor(AVATAR.outfitColors, cfg.outfitColor, 0xff7aa8);
  const shoe = avatarColor(AVATAR.shoeColors, cfg.shoeColor, 0xff8fb8);
  const g = new THREE.Group();
  g.userData.kind = "avatar";

  const hips = sph(0.2, outfit, { unique: true });
  hips.scale.set(1.15, 0.7, 0.9);
  hips.position.y = 0.5;
  g.add(hips);

  const torso = rbox(0.4, 0.38, 0.26, 0.1, outfit, { unique: true });
  torso.position.y = 0.74;
  g.add(torso);
  add(g, rbox(0.2, 0.07, 0.06, 0.03, 0xfff6ea), 0, 0.9, 0.12);

  if (cfg.outfit === "dress" || cfg.outfit === "tutu") {
    const skirt = cyl(0.18, cfg.outfit === "tutu" ? 0.42 : 0.34, cfg.outfit === "tutu" ? 0.22 : 0.36, outfit, { unique: true, seg: 20 });
    skirt.position.y = cfg.outfit === "tutu" ? 0.4 : 0.34;
    g.add(skirt);
    add(g, cyl(0.34, 0.35, 0.035, 0xfff4ea, { seg: 20 }), 0, cfg.outfit === "tutu" ? 0.3 : 0.17, 0);
    add(g, rbox(0.16, 0.05, 0.04, 0.015, 0xfff4ea), 0, 0.9, 0.13);
  }
  if (cfg.outfit === "overalls") {
    add(g, rbox(0.42, 0.46, 0.28, 0.08, outfit, { unique: true }), 0, 0.62, 0);
    add(g, rbox(0.08, 0.28, 0.045, 0.02, outfit), -0.1, 0.92, 0.12);
    add(g, rbox(0.08, 0.28, 0.045, 0.02, outfit), 0.1, 0.92, 0.12);
    add(g, rbox(0.16, 0.12, 0.04, 0.02, 0xffe08a), 0, 0.68, 0.15);
    add(g, sph(0.025, 0xffd36a), -0.1, 0.8, 0.15);
    add(g, sph(0.025, 0xffd36a), 0.1, 0.8, 0.15);
  }
  if (cfg.outfit === "hoodie") {
    add(g, rbox(0.44, 0.42, 0.3, 0.1, outfit, { unique: true }), 0, 0.74, 0);
    const hood = sph(0.2, outfit, { unique: true });
    hood.scale.set(1.05, 0.8, 0.9);
    hood.position.set(0, 1.02, -0.12);
    g.add(hood);
    add(g, rbox(0.16, 0.12, 0.05, 0.03, 0xfff4ea), 0, 0.7, 0.15);
    add(g, cyl(0.018, 0.018, 0.14, 0xfff4ea), -0.035, 0.84, 0.15);
    add(g, cyl(0.018, 0.018, 0.14, 0xfff4ea), 0.035, 0.84, 0.15);
  }
  if (cfg.outfit === "raincoat") {
    add(g, rbox(0.46, 0.62, 0.32, 0.1, outfit, { unique: true }), 0, 0.7, 0);
    const hood = sph(0.2, outfit, { unique: true });
    hood.position.set(0, 1.08, -0.06);
    g.add(hood);
    add(g, sph(0.03, 0xfff4ea), 0, 0.78, 0.16);
    add(g, sph(0.03, 0xfff4ea), 0, 0.64, 0.16);
  }
  if (cfg.outfit === "pajamas") {
    add(g, rbox(0.42, 0.4, 0.28, 0.1, outfit, { unique: true }), 0, 0.74, 0);
    add(g, rbox(0.18, 0.06, 0.04, 0.02, 0xfff4ea), 0, 0.86, 0.14);
    add(g, sph(0.028, 0xffd36a), 0, 0.76, 0.15);
  }

  const neck = cyl(0.07, 0.08, 0.1, skin, { unique: true });
  neck.position.y = 1.0;
  g.add(neck);

  const head = sph(0.3, skin, { unique: true, ws: 24, hs: 18 });
  head.scale.set(1.02, 1.04, 0.96);
  head.position.y = 1.32;
  head.name = "head";
  g.add(head);

  const blushL = sph(0.055, 0xff9aaa, { unique: true, transparent: true, opacity: 0.7 });
  blushL.scale.set(1.25, 0.7, 0.35);
  blushL.position.set(-0.15, 1.26, 0.24);
  g.add(blushL);
  const blushR = blushL.clone();
  blushR.material = blushL.material;
  blushR.position.x = 0.15;
  g.add(blushR);

  const eyeY = cfg.face === "sleepy" ? 1.32 : 1.35;
  const eyeH = cfg.face === "sleepy" ? 0.028 : cfg.face === "wow" ? 0.075 : 0.062;
  const eyeL = sph(0.058, 0xffffff, { unique: true });
  eyeL.scale.set(1, eyeH / 0.058, 0.5);
  eyeL.position.set(-0.095, eyeY, 0.26);
  eyeL.name = "eyeL";
  g.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.material = eyeL.material;
  eyeR.position.x = 0.095;
  eyeR.name = "eyeR";
  g.add(eyeR);
  const pupilL = sph(0.032, 0x3a2a28, { unique: true });
  pupilL.position.set(-0.095, eyeY - 0.004, 0.29);
  g.add(pupilL);
  const pupilR = pupilL.clone();
  pupilR.material = pupilL.material;
  pupilR.position.x = 0.095;
  g.add(pupilR);
  add(g, sph(0.012, 0xffffff, { unique: true }), -0.084, eyeY + 0.016, 0.31);
  add(g, sph(0.012, 0xffffff, { unique: true }), 0.106, eyeY + 0.016, 0.31);

  if (cfg.face === "happy" || cfg.face === "shy") {
    const smile = smileMesh(cfg.face);
    smile.position.set(0, 1.2, 0.28);
    g.add(smile);
  } else if (cfg.face === "wow") {
    add(g, sph(0.04, 0xd45a72, { unique: true }), 0, 1.19, 0.28);
  } else {
    add(g, rbox(0.08, 0.016, 0.02, 0.006, 0xd45a72, { unique: true }), 0, 1.2, 0.28);
  }

  addHair(g, cfg.hairStyle, hair);
  addLimbs(g, skin, outfit, cfg, shoe);
  addAccessory(g, cfg.accessory);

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
  const cap = sph(0.315, hair, { unique: true, ws: 20, hs: 16 });
  cap.scale.set(1.05, 0.78, 1.02);
  cap.position.set(0, 1.42, -0.03);
  g.add(cap);
  add(g, sph(0.12, hair, { unique: true }), -0.12, 1.46, 0.16);
  add(g, sph(0.12, hair, { unique: true }), 0.12, 1.46, 0.16);
  add(g, sph(0.1, hair, { unique: true }), 0, 1.5, 0.18);
  add(g, sph(0.16, hair, { unique: true }), 0, 1.34, -0.18);

  if (style === "bob") {
    const bob = sph(0.32, hair, { unique: true });
    bob.scale.set(1.08, 0.72, 1.02);
    bob.position.set(0, 1.22, -0.02);
    g.add(bob);
    add(g, sph(0.12, hair, { unique: true }), -0.24, 1.2, 0.02);
    add(g, sph(0.12, hair, { unique: true }), 0.24, 1.2, 0.02);
  } else if (style === "long") {
    add(g, rbox(0.5, 0.85, 0.2, 0.1, hair, { unique: true }), 0, 0.98, -0.14);
    add(g, rbox(0.14, 0.7, 0.16, 0.06, hair, { unique: true }), -0.24, 1.05, 0.0);
    add(g, rbox(0.14, 0.7, 0.16, 0.06, hair, { unique: true }), 0.24, 1.05, 0.0);
    add(g, sph(0.12, hair, { unique: true }), -0.22, 0.7, -0.02);
    add(g, sph(0.12, hair, { unique: true }), 0.22, 0.7, -0.02);
  } else if (style === "pigtails") {
    [[-1, 1], [1, 1]].forEach(([side]) => {
      add(g, sph(0.12, hair, { unique: true }), side * 0.32, 1.36, -0.02);
      add(g, sph(0.11, hair, { unique: true }), side * 0.36, 1.18, -0.01);
      add(g, sph(0.1, hair, { unique: true }), side * 0.37, 1.02, 0);
      add(g, sph(0.08, hair, { unique: true }), side * 0.36, 0.88, 0.01);
      add(g, sph(0.045, 0xff7aa8, { unique: true }), side * 0.3, 1.42, 0.05);
    });
  } else if (style === "ponytail") {
    add(g, sph(0.12, hair, { unique: true }), 0, 1.42, -0.26);
    add(g, sph(0.11, hair, { unique: true }), 0.02, 1.24, -0.34);
    add(g, sph(0.1, hair, { unique: true }), 0.03, 1.06, -0.36);
    add(g, sph(0.085, hair, { unique: true }), 0.02, 0.9, -0.34);
    add(g, sph(0.05, 0xffd36a, { unique: true }), 0, 1.46, -0.2);
  } else if (style === "bun") {
    add(g, sph(0.15, hair, { unique: true }), 0, 1.64, -0.02);
    add(g, sph(0.09, hair, { unique: true }), 0.08, 1.6, -0.08);
    add(g, sph(0.08, hair, { unique: true }), -0.07, 1.58, -0.06);
  } else if (style === "curly") {
    [[-0.2, 1.5, 0.08], [0.2, 1.5, 0.08], [-0.26, 1.32, -0.04], [0.26, 1.32, -0.04], [0, 1.58, -0.12], [-0.14, 1.2, -0.18], [0.14, 1.2, -0.18], [-0.22, 1.16, 0.1], [0.22, 1.16, 0.1], [0, 1.28, -0.26], [-0.1, 1.46, -0.22], [0.12, 1.44, -0.22]].forEach(([x, y, z]) => {
      add(g, sph(0.115, hair, { unique: true }), x, y, z);
    });
  }
}

function addLimbs(g, skin, outfit, cfg, shoe) {
  const longSleeve = cfg.outfit === "pajamas" || cfg.outfit === "hoodie" || cfg.outfit === "raincoat" || cfg.outfit === "dress" || cfg.outfit === "tutu";
  const sleeve = longSleeve ? outfit : skin;
  [-1, 1].forEach((side) => {
    const arm = new THREE.Group();
    arm.position.set(side * 0.17, 0.86, 0.01);
    const shoulder = sph(0.078, sleeve, { unique: true });
    shoulder.position.set(side * 0.02, 0.01, 0);
    arm.add(shoulder);
    const upper = limb(sleeve, 0.052, 0.058, 0.2);
    upper.position.set(side * 0.045, -0.12, 0.01);
    upper.rotation.z = side * -0.28;
    arm.add(upper);
    const elbow = sph(0.05, sleeve, { unique: true });
    elbow.position.set(side * 0.08, -0.23, 0.015);
    arm.add(elbow);
    const cuffColor = longSleeve ? outfit : skin;
    const fore = limb(cuffColor, 0.044, 0.048, 0.16);
    fore.position.set(side * 0.1, -0.34, 0.02);
    fore.rotation.z = side * -0.16;
    arm.add(fore);
    const hand = sph(0.052, skin, { unique: true });
    hand.scale.set(0.95, 1.08, 0.78);
    hand.position.set(side * 0.115, -0.45, 0.03);
    arm.add(hand);
    const thumb = sph(0.024, skin, { unique: true });
    thumb.position.set(side * 0.08, -0.43, 0.065);
    arm.add(thumb);
    g.add(arm);

    const pants = cfg.outfit === "dress" || cfg.outfit === "tutu" ? skin : outfit;
    const leg = new THREE.Group();
    leg.position.set(side * 0.1, 0.42, 0);
    const thigh = limb(pants, 0.07, 0.075, 0.22);
    thigh.position.y = -0.1;
    leg.add(thigh);
    const knee = sph(0.06, pants, { unique: true });
    knee.position.y = -0.22;
    leg.add(knee);
    const shin = limb(cfg.outfit === "pajamas" || cfg.outfit === "overalls" ? pants : skin, 0.055, 0.06, 0.16);
    shin.position.y = -0.32;
    leg.add(shin);
    addShoe(leg, cfg.shoes, shoe);
    g.add(leg);
  });
}

function addShoe(leg, style, color) {
  if (style === "boots") {
    add(leg, rbox(0.15, 0.2, 0.24, 0.045, color, { unique: true }), 0, -0.4, 0.04);
    add(leg, rbox(0.15, 0.05, 0.1, 0.02, 0xfff7f0), 0, -0.32, 0.08);
  } else if (style === "sandals") {
    add(leg, rbox(0.14, 0.045, 0.22, 0.02, color, { unique: true }), 0, -0.42, 0.04);
    add(leg, rbox(0.14, 0.03, 0.035, 0.01, color), 0, -0.38, 0.05);
  } else if (style === "slippers") {
    add(leg, rbox(0.15, 0.08, 0.24, 0.05, color, { unique: true }), 0, -0.41, 0.05);
    add(leg, sph(0.04, 0xfff4ea), 0, -0.38, 0.12);
  } else {
    add(leg, rbox(0.15, 0.09, 0.24, 0.04, color, { unique: true }), 0, -0.41, 0.05);
    add(leg, rbox(0.15, 0.035, 0.1, 0.015, 0xfff7f0), 0, -0.37, 0.1);
  }
}

function addAccessory(g, id) {
  if (id === "bow") {
    add(g, sph(0.05, 0xff7aa8, { unique: true }), 0.2, 1.58, 0.08);
    add(g, rbox(0.16, 0.07, 0.045, 0.025, 0xff5a96), 0.2, 1.58, 0.1);
    add(g, sph(0.028, 0xffe066, { unique: true }), 0.2, 1.58, 0.13);
  } else if (id === "glasses") {
    const rimL = torus(0.06, 0.01, 0x3a2a5d, { unique: true });
    rimL.position.set(-0.095, 1.35, 0.29);
    g.add(rimL);
    const rimR = torus(0.06, 0.01, 0x3a2a5d, { unique: true });
    rimR.position.set(0.095, 1.35, 0.29);
    g.add(rimR);
    add(g, rbox(0.05, 0.012, 0.012, 0.004, 0x3a2a5d), 0, 1.35, 0.29);
  } else if (id === "headband") {
    const band = torus(0.26, 0.025, 0xffd36a, { unique: true });
    band.position.y = 1.46;
    band.rotation.x = Math.PI / 2.15;
    g.add(band);
  } else if (id === "backpack") {
    add(g, rbox(0.28, 0.32, 0.14, 0.05, 0x7b8cff, { unique: true }), 0, 0.78, -0.22);
    add(g, rbox(0.18, 0.1, 0.04, 0.02, 0xffe066), 0, 0.78, -0.3);
    add(g, rbox(0.06, 0.24, 0.035, 0.015, 0x5a6ad0), -0.12, 0.86, -0.12);
    add(g, rbox(0.06, 0.24, 0.035, 0.015, 0x5a6ad0), 0.12, 0.86, -0.12);
  } else if (id === "star") {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.07, 0), uniqueMat(0xffe066, { emissive: 0xffd36a, ei: 0.35 }));
    star.position.set(-0.18, 1.54, 0.1);
    g.add(star);
  }
}

function choreSpot(house, i) {
  const w = house ? house.width : 6;
  const d = house ? house.depth : 4;
  const spots = [
    [-w * 0.42, d / 2 + 1.55],
    [w * 0.38, d / 2 + 1.7],
    [-w / 2 - 1.15, d / 2 + 0.85],
    [w / 2 + 1.2, d / 2 + 0.95],
    [0.15, d / 2 + 2.35],
    [-w * 0.08, d / 2 + 2.85]
  ];
  return spots[i % spots.length];
}

function petMesh(kind) {
  const g = new THREE.Group();
  if (kind === "sky") {
    add(g, sph(0.28, 0xfff7fc), 0, 0.3, 0);
    add(g, sph(0.22, 0xfff7fc), 0.18, 0.48, 0.06);
    add(g, sph(0.08, 0xffb6dc), 0.1, 0.78, 0.02);
    add(g, sph(0.08, 0xffb6dc), 0.26, 0.8, 0.02);
    add(g, rbox(0.07, 0.28, 0.05, 0.03, 0xfff7fc), 0.1, 0.68, 0.02);
    add(g, rbox(0.07, 0.3, 0.05, 0.03, 0xfff7fc), 0.26, 0.7, 0.02);
    add(g, sph(0.035, 0x2a211c), 0.26, 0.5, 0.2);
    add(g, sph(0.03, 0xff8fb8), 0.32, 0.42, 0.16);
    add(g, sph(0.1, 0xfff7fc), -0.2, 0.28, -0.06);
  } else if (kind === "ocean") {
    const body = sph(0.3, 0xd8eefc);
    body.scale.set(1.25, 0.78, 0.9);
    body.position.set(0, 0.24, 0);
    g.add(body);
    add(g, sph(0.2, 0xeaf6ff), 0.28, 0.34, 0.04);
    add(g, sph(0.035, 0x2a211c), 0.38, 0.38, 0.16);
    add(g, sph(0.03, 0xff8fb8), 0.42, 0.3, 0.12);
    const flipL = sph(0.12, 0xb9dcf5);
    flipL.scale.set(1.3, 0.35, 0.7);
    flipL.position.set(-0.08, 0.12, 0.22);
    g.add(flipL);
    const flipR = flipL.clone();
    flipR.position.z = -0.18;
    g.add(flipR);
    add(g, sph(0.08, 0xb9dcf5), -0.32, 0.2, 0);
  } else {
    add(g, sph(0.26, 0xf0c48a), 0, 0.28, 0);
    add(g, sph(0.2, 0xf6d2a4), 0.2, 0.44, 0.05);
    add(g, sph(0.08, 0xe0a060), 0.1, 0.58, 0.02);
    add(g, sph(0.09, 0xe0a060), 0.3, 0.56, 0.0);
    add(g, sph(0.035, 0x2a211c), 0.3, 0.46, 0.18);
    add(g, sph(0.03, 0xff8fb8), 0.36, 0.38, 0.14);
    add(g, sph(0.07, 0xf0c48a), 0.34, 0.36, 0.16);
    add(g, sph(0.09, 0xf0c48a), -0.2, 0.26, -0.08);
    add(g, sph(0.06, 0xe0a060), -0.28, 0.34, -0.1);
  }
  g.userData.pet = true;
  return g;
}

function choreMesh(id, planetId) {
  const g = new THREE.Group();
  if (id === "poop") {
    const base = planetId === "sky" ? 0xe8b4d4 : planetId === "ocean" ? 0xc9a27a : 0xc9844a;
    const mid = planetId === "sky" ? 0xf3cce4 : planetId === "ocean" ? 0xddb892 : 0xd9a066;
    const top = planetId === "sky" ? 0xffe0f2 : planetId === "ocean" ? 0xf0d2b0 : 0xe8b878;
    add(g, sph(0.18, base), 0, 0.14, 0);
    add(g, sph(0.14, mid), 0.02, 0.3, 0.01);
    add(g, sph(0.09, top), -0.01, 0.44, 0);
    add(g, sph(0.035, 0x2a211c), -0.05, 0.32, 0.12);
    add(g, sph(0.035, 0x2a211c), 0.07, 0.32, 0.12);
    add(g, sph(0.028, 0xff8fb8), -0.1, 0.26, 0.1);
    add(g, sph(0.028, 0xff8fb8), 0.12, 0.26, 0.1);
    add(g, sph(0.03, 0xff7aa8), 0.01, 0.24, 0.14);
  } else if (id === "mow") {
    for (let i = 0; i < 5; i++) {
      const blade = cone(0.05, 0.42 + (i % 3) * 0.08, 0x3f9a32);
      blade.position.set((i - 2) * 0.08, 0.22, (i % 2) * 0.06);
      g.add(blade);
    }
  } else if (id === "water") {
    add(g, cyl(0.08, 0.1, 0.16, 0x7ad7ff), 0, 0.1, 0);
    add(g, sph(0.07, 0xffe066), 0, 0.28, 0);
  } else if (id === "fruit") {
    add(g, sph(0.12, 0xff9a3c), 0, 0.12, 0);
    add(g, sph(0.1, 0xffe066), 0.16, 0.1, 0.04);
  } else if (id === "leaves") {
    add(g, sph(0.1, 0xff9a3c), 0, 0.06, 0);
    add(g, sph(0.08, 0xffe066), 0.12, 0.05, 0.06);
    add(g, sph(0.07, 0xe07a28), -0.1, 0.05, -0.04);
  } else if (id === "cloud") {
    add(g, sph(0.28, 0xffd0ea), 0, 0.28, 0);
    add(g, sph(0.2, 0xffffff), 0.22, 0.24, 0.04);
    add(g, sph(0.18, 0x8ec8ff), -0.2, 0.22, 0);
  } else if (id === "star") {
    const star = new THREE.Mesh(new THREE.OctahedronGeometry(0.18, 0), uniqueMat(0xffe066, { emissive: 0xffd36a, ei: 0.45 }));
    star.position.y = 0.35;
    g.add(star);
  } else if (id === "dust") {
    add(g, sph(0.16, 0xffb6dc), 0, 0.16, 0);
    add(g, sph(0.1, 0xffffff), 0.12, 0.22, 0.04);
  } else if (id === "bow") {
    add(g, sph(0.08, 0xff8fc4), -0.1, 0.16, 0);
    add(g, sph(0.08, 0xff8fc4), 0.1, 0.16, 0);
    add(g, sph(0.05, 0xffe066), 0, 0.16, 0.02);
  } else if (id === "weed") {
    for (let i = 0; i < 4; i++) {
      const blade = sph(0.08, i % 2 ? 0x9b4dff : 0xff7a2e);
      blade.scale.set(0.4, 1.4, 0.35);
      blade.position.set((i - 1.5) * 0.08, 0.28, 0);
      g.add(blade);
    }
  } else if (id === "shell") {
    add(g, sph(0.14, 0xffd0b0), 0, 0.08, 0);
    add(g, sph(0.1, 0xffb6dc), 0.16, 0.07, 0.04);
  } else if (id === "pearl") {
    add(g, sph(0.12, 0xfff6ea, { emissive: 0xffe8f4, ei: 0.25 }), 0, 0.14, 0);
  } else if (id === "bubbles") {
    add(g, sph(0.12, 0xd8f4ff, { transparent: true, opacity: 0.7 }), 0, 0.2, 0);
    add(g, sph(0.08, 0xb7e4ff, { transparent: true, opacity: 0.7 }), 0.14, 0.32, 0.02);
  } else {
    add(g, sph(0.14, planetId === "ocean" ? 0x9b4dff : 0xffe066), 0, 0.16, 0);
  }
  const ring = new THREE.Mesh(
    new THREE.TorusGeometry(0.28, 0.035, 8, 18),
    uniqueMat(0xfff1a8, { emissive: 0xffe066, ei: 0.35 })
  );
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.04;
  ring.userData.ownedGeo = true;
  g.add(ring);
  const hit = new THREE.Mesh(
    new THREE.SphereGeometry(0.55, 10, 8),
    new THREE.MeshBasicMaterial({ visible: false })
  );
  hit.position.y = 0.32;
  hit.userData.ownedGeo = true;
  g.add(hit);
  g.userData.choreId = id;
  g.traverse((o) => {
    if (o.isMesh) {
      o.userData.chore = true;
      o.userData.pickRoot = g;
      o.castShadow = id !== "bubbles";
    }
  });
  return g;
}

export function buildChores(planet, house) {
  const root = new THREE.Group();
  root.userData.kind = "chores";
  const list = (planet.id === "sky" || planet.id === "ocean" || planet.id === "land") ? planet.id : "land";
  const ids = {
    land: ["mow", "poop", "water", "fruit", "leaves"],
    sky: ["cloud", "poop", "star", "dust", "bow"],
    ocean: ["weed", "poop", "shell", "pearl", "bubbles"]
  }[list];
  ids.forEach((id, i) => {
    const mesh = choreMesh(id, list);
    const [x, z] = choreSpot(house, i);
    mesh.scale.setScalar(1.55);
    const y = list === "sky" && (id === "cloud" || id === "star" || id === "bow") ? 0.55 + (i % 2) * 0.28 : 0;
    mesh.position.set(x, y, z);
    mesh.userData.baseY = y;
    mesh.userData.choreId = id;
    mesh.userData.active = true;
    root.add(mesh);
  });
  const pet = petMesh(list);
  const [px, pz] = choreSpot(house, 5);
  pet.scale.setScalar(1.35);
  pet.position.set(px, 0, pz);
  pet.userData.baseY = 0;
  root.add(pet);
  root.userData.pet = pet;
  return root;
}

export function tickChores(root, t) {
  if (!root) return;
  root.children.forEach((o, i) => {
    if (!o.userData.active && o.userData.choreId) return;
    if (o.userData.choreId) o.position.y = (o.userData.baseY || 0) + Math.sin(t * 2 + i) * 0.04;
  });
  const pet = root.userData.pet;
  if (pet) {
    pet.position.y = Math.sin(t * 3) * 0.03;
    pet.rotation.y = Math.sin(t * 0.4) * 0.4;
  }
}

export function tickAvatar(avatar, t) {
  if (!avatar) return;
  avatar.position.y = (avatar.userData.baseY || 0) + Math.sin(t * 2.2) * 0.012;
  const eyes = avatar.userData.eyes;
  if (eyes) {
    const blink = Math.sin(t * 0.85) > 0.965 ? 0.12 : 1;
    eyes.forEach((e) => {
      if (e.userData.baseSY == null) e.userData.baseSY = e.scale.y;
      e.scale.y = e.userData.baseSY * blink;
    });
  }
}
