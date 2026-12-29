import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { R, Track, type Sample } from "./track";

export const SECTIONS = [
  "hero", "profile", "enerminds", "lumarsoft", "epredios", "projects", "stack", "studies", "contact",
] as const;

type Theme = { bg: string; fg: string; rail: string; post: string };
/** Must match the static colours in globals.css. */
const THEMES: Theme[] = [
  { bg: "#9fd4f6", fg: "#10131a", rail: "#ffffff", post: "#2456e6" },
  { bg: "#d5ecfb", fg: "#10131a", rail: "#2456e6", post: "#10131a" },
  { bg: "#1b3fb5", fg: "#ffffff", rail: "#ffffff", post: "#9fd4f6" },
  { bg: "#ff7d1f", fg: "#10131a", rail: "#17191f", post: "#ffffff" },
  { bg: "#0b5a53", fg: "#ffffff", rail: "#ffffff", post: "#ffc21a" },
  { bg: "#ffb7d3", fg: "#10131a", rail: "#e23b4e", post: "#ffffff" },
  { bg: "#c5b6ff", fg: "#10131a", rail: "#3b21a8", post: "#ffffff" },
  { bg: "#9fd4f6", fg: "#10131a", rail: "#ffffff", post: "#2456e6" },
  { bg: "#10131a", fg: "#ffffff", rail: "#ffffff", post: "#2456e6" },
];
const SUN = "#ffc21a";
const INK = "#10131a";

type Pose = {
  off: THREE.Vector3;
  look: THREE.Vector3;
  /** 1 follows the marble, 0 stays on `anchor`. */
  follow: number;
  anchor: THREE.Vector3;
  fov: number;
  fog: [number, number];
  /** How far the picture moves right on wide screens, as a share of the width. */
  shift: number;
};

const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (a: number, b: number, x: number) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};
const v3 = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

export type Frame = {
  /** Section index plus progress inside it. */
  c: number;
  bg: string;
  fg: string;
  /** Marble centre in CSS pixels. */
  ball: { x: number; y: number };
};

export function createScene(
  canvas: HTMLCanvasElement,
  opts: { font: string; steps: [string, string, string]; onFrame: (f: Frame) => void },
) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NoToneMapping;

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(THEMES[0].bg, 30, 80);
  scene.fog = fog;
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 0.5;
  const camera = new THREE.PerspectiveCamera(32, 1, 0.5, 400);

  const hemi = new THREE.HemisphereLight("#ffffff", "#8fa3c8", 0.85);
  const sun = new THREE.DirectionalLight("#fff6e0", 1.85);
  sun.castShadow = true;
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.04;
  scene.add(hemi, sun, sun.target);

  const disposables: { dispose(): void }[] = [renderer, pmrem];
  const mat = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => {
    const m = new THREE.MeshStandardMaterial({ color, roughness: 0.42, metalness: 0, ...o });
    disposables.push(m);
    return m;
  };
  const add = (g: THREE.BufferGeometry, m: THREE.Material, parent: THREE.Object3D = scene, cast = true) => {
    disposables.push(g);
    const mesh = new THREE.Mesh(g, m);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  };

  /** Flat label drawn with the site's display face. */
  const label = (text: string, w: number, h: number, fg: string, bg: string | null, size = 0.62) => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.round((512 * h) / w);
    const x = c.getContext("2d")!;
    if (bg) {
      x.fillStyle = bg;
      x.fillRect(0, 0, c.width, c.height);
    }
    let px = c.height * size;
    x.font = `900 ${px}px ${opts.font}`;
    const fit = (c.width * 0.86) / x.measureText(text).width;
    if (fit < 1) {
      px *= fit;
      x.font = `900 ${px}px ${opts.font}`;
    }
    x.fillStyle = fg;
    x.textAlign = "center";
    x.textBaseline = "middle";
    x.fillText(text, c.width / 2, c.height / 2 + px * 0.04);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: !bg });
    disposables.push(tex, m);
    return { geo: new THREE.PlaneGeometry(w, h), mat: m };
  };

  // ------------------------------------------------------------------ the run
  const run = new Track(v3(-12, 0, 0));
  const cuts: number[] = [0];
  const turn = (dir: 1 | -1, drop = 1.6) => {
    run.arc(3, (dir * Math.PI) / 2, drop / 2);
    cuts.push(run.index);
    run.arc(3, (dir * Math.PI) / 2, drop / 2);
  };

  run.straight(24, 0.7);
  turn(1, 4.4);

  // Profile: two turns around a column
  run.straight(3, 0.3);
  const helixTop = run.pos.clone();
  run.arc(2.2, Math.PI * 4, 4.6, 0.5).straight(17, 1.7);
  turn(-1);

  // Enerminds: the path of a request
  const gatesFrom = run.pos.clone();
  run.straight(24, 2.2);
  turn(1);

  // LumarSoft: loop
  run.straight(8, 1.3);
  const loopAt = run.pos.clone();
  run.loop(2.9, 1.9).straight(16, 1.4);
  turn(-1);

  // e-Predios: padel court
  run.straight(4, 0.4);
  const railEnd = run.pos.clone();
  const courtY = railEnd.y - 3.4;
  run.hop(4, courtY + R, 0.3).hop(9, courtY + R, 2.6).hop(6.5, courtY + R + 2.4, 1.6).straight(3, 0.3);
  turn(1);

  // Independent projects: four crests
  const crestsFrom = run.pos.clone();
  run.straight(26, 2, (t) => 0.75 * (1 - Math.cos(t * Math.PI * 8)));
  turn(-1);

  // Stack: dominoes
  const dominoFrom = run.pos.clone();
  run.straight(26, 0.8);
  turn(1, 1.4);

  // Education: three steps up
  run.straight(8, 0.8);
  const last = run.pos.clone();
  const steps = [
    { x: last.x - 3, y: last.y - 1.1 },
    { x: last.x - 6.6, y: last.y + 0.3 },
    { x: last.x - 10.2, y: last.y + 1.9 },
  ];
  run
    .hop(3, steps[0].y + R, 0.5)
    .hop(3.6, steps[1].y + R, 1.3)
    .hop(3.6, steps[2].y + R, 1.4);
  run.finish();
  cuts.push(run.index);

  // One rail mesh per section, each in its own colour
  for (let i = 0; i < cuts.length - 1; i++) {
    add(run.geometry(cuts[i], cuts[i + 1]), mat(THEMES[i].rail, { side: THREE.DoubleSide, roughness: 0.32 }));
  }

  // Posts, skipped wherever they would run into a lower piece
  for (let i = 0; i < cuts.length - 1; i++) {
    const m = mat(THEMES[i].post);
    for (let j = cuts[i] + 18; j < cuts[i + 1]; j += 88) {
      const r = run.raw[j];
      if (!r.rail || r.loop) continue;
      // Nothing in front of the name
      if (i === 0 && r.p.x < 9.8) continue;
      let blocked = false;
      for (let k = 0; k < run.raw.length; k += 3) {
        const q = run.raw[k].p;
        if (q.y < r.p.y - 0.8 && Math.hypot(q.x - r.p.x, q.z - r.p.z) < 1.3) {
          blocked = true;
          break;
        }
      }
      if (blocked) continue;
      const h = 46;
      const post = add(new THREE.CylinderGeometry(0.13, 0.13, h, 14), m);
      post.position.set(r.p.x, r.p.y - R - 0.16 - h / 2, r.p.z);
    }
  }

  // ------------------------------------------------------------------- pieces
  // Start gate
  {
    const g = new THREE.Group();
    const ring = add(new THREE.TorusGeometry(1.25, 0.2, 20, 60), mat(SUN), g);
    ring.rotation.y = Math.PI / 2;
    g.position.set(-10.6, -0.04, 0);
    scene.add(g);
  }

  // Column inside the helix
  {
    const col = add(new THREE.CylinderGeometry(1.15, 1.15, 60, 48), mat(SUN));
    col.position.set(helixTop.x, helixTop.y - 28.9, helixTop.z - 2.2);
    const top = add(new THREE.SphereGeometry(1.15, 48, 24), mat("#e23b4e"));
    top.position.set(col.position.x, helixTop.y + 1.1, col.position.z);
  }

  // Four services: each lights up when the request goes through
  const lamps: { s: number; m: THREE.MeshStandardMaterial }[] = [];
  const services = ["SECURITY", "API REST", "JPA", "ORACLE"];
  const sampleAtX = (from: number, to: number, x: number) => {
    let best = from;
    for (let i = from; i <= to; i++) if (Math.abs(run.raw[i].p.x - x) < Math.abs(run.raw[best].p.x - x)) best = i;
    return best;
  };
  {
    const shape = new THREE.Shape();
    const w = 1.55;
    const top = 2.0;
    const bottom = -1.5;
    const c = 0.45;
    shape.moveTo(-w + c, bottom);
    shape.lineTo(w - c, bottom);
    shape.quadraticCurveTo(w, bottom, w, bottom + c);
    shape.lineTo(w, top - c);
    shape.quadraticCurveTo(w, top, w - c, top);
    shape.lineTo(-w + c, top);
    shape.quadraticCurveTo(-w, top, -w, top - c);
    shape.lineTo(-w, bottom + c);
    shape.quadraticCurveTo(-w, bottom, -w + c, bottom);
    const hole = new THREE.Path();
    hole.absarc(0, 0, 0.98, 0, Math.PI * 2, true);
    shape.holes.push(hole);
    const depth = 3.1;
    const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.08, bevelThickness: 0.08, bevelSegments: 4, curveSegments: 40 });
    geo.translate(0, 0, -depth / 2);
    const body = [mat("#9fd4f6"), mat("#ffffff"), mat("#ffb7d3"), mat("#ff7d1f")];
    services.forEach((name, i) => {
      const x = gatesFrom.x + 4 + i * 5.6;
      const k = sampleAtX(cuts[2], cuts[3], x);
      const g = new THREE.Group();
      g.position.copy(run.raw[k].p);
      add(geo, body[i], g).rotation.y = Math.PI / 2;
      const l = label(name, 2.7, 0.75, INK, null, 0.8);
      const sign = add(l.geo, l.mat, g, false);
      sign.position.set(0, 1.12, w + 0.095);
      const lampMat = mat("#20242e", { emissive: new THREE.Color(SUN), emissiveIntensity: 0, roughness: 0.3 });
      for (let q = 0; q < 3; q++) {
        const lamp = add(new THREE.SphereGeometry(0.16, 20, 14), lampMat, g, false);
        lamp.position.set(-0.55 + q * 0.55, -0.7, w + 0.1);
      }
      lamps.push({ s: run.at(k), m: lampMat });
      scene.add(g);
    });
  }

  // Loop frame
  {
    const m = mat("#ffffff");
    for (const dx of [-3.7, 3.7]) {
      const post = add(new THREE.CylinderGeometry(0.16, 0.16, 50, 16), m);
      post.position.set(loopAt.x + dx, loopAt.y + 2.9 - 25, loopAt.z + 0.95);
      const cap = add(new THREE.SphereGeometry(0.34, 24, 16), mat(SUN));
      cap.position.set(loopAt.x + dx, loopAt.y + 2.9, loopAt.z + 0.95);
    }
  }

  // Padel court
  {
    const g = new THREE.Group();
    const L = 16;
    const W = 8;
    g.position.set(railEnd.x + 9, courtY, railEnd.z);
    const slab = add(new RoundedBoxGeometry(L + 0.8, 0.5, W + 0.8, 4, 0.16), mat("#2f6fe4", { roughness: 0.85 }), g);
    slab.position.y = -0.25;
    const line = mat("#ffffff", { roughness: 0.9 });
    const strip = (w: number, d: number, x: number, z: number) => {
      const s = add(new THREE.BoxGeometry(w, 0.02, d), line, g, false);
      s.position.set(x, 0.012, z);
    };
    strip(0.09, W, -5.4, 0);
    strip(0.09, W, 5.4, 0);
    strip(10.8, 0.09, 0, 0);
    const glass = new THREE.MeshStandardMaterial({ color: "#d8f3ff", transparent: true, opacity: 0.24, roughness: 0.05, metalness: 0.1, side: THREE.DoubleSide, depthWrite: false });
    disposables.push(glass);
    const frame = mat(INK);
    const wall = (w: number, x: number, z: number, ry: number, h = 2.2) => {
      const p = add(new THREE.BoxGeometry(w, h, 0.06), glass, g, false);
      p.position.set(x, h / 2, z);
      p.rotation.y = ry;
      const rail = add(new THREE.BoxGeometry(w + 0.12, 0.09, 0.12), frame, g);
      rail.position.set(x, h, z);
      rail.rotation.y = ry;
    };
    wall(W, -L / 2, 0, Math.PI / 2);
    wall(W, L / 2, 0, Math.PI / 2);
    wall(4, -L / 2 + 2, -W / 2, 0);
    wall(4, L / 2 - 2, -W / 2, 0);
    for (const x of [-L / 2, L / 2, -L / 2 + 4, L / 2 - 4]) {
      const p = add(new THREE.BoxGeometry(0.12, 2.2, 0.12), frame, g);
      p.position.set(x, 1.1, -W / 2);
    }
    for (const x of [-L / 2, L / 2]) {
      const p = add(new THREE.BoxGeometry(0.12, 2.2, 0.12), frame, g);
      p.position.set(x, 1.1, W / 2);
    }
    // Net
    const c = document.createElement("canvas");
    c.width = c.height = 32;
    const x = c.getContext("2d")!;
    x.strokeStyle = "#ffffff";
    x.lineWidth = 3;
    x.strokeRect(0, 0, 32, 32);
    const tex = new THREE.CanvasTexture(c);
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(36, 4);
    disposables.push(tex);
    const net = add(new THREE.PlaneGeometry(W, 0.9), mat("#ffffff", { map: tex, transparent: true, side: THREE.DoubleSide, alphaTest: 0.3 }), g, false);
    net.position.set(0, 0.45, 0);
    net.rotation.y = Math.PI / 2;
    const band = add(new THREE.BoxGeometry(0.07, 0.12, W), line, g);
    band.position.set(0, 0.92, 0);
    for (const z of [-W / 2, W / 2]) {
      const p = add(new THREE.CylinderGeometry(0.08, 0.08, 1.05, 14), frame, g);
      p.position.set(0, 0.52, z);
    }
    for (const [px, pz] of [[-6, -2.6], [6, -2.6], [-6, 2.6], [6, 2.6]]) {
      const p = add(new THREE.CylinderGeometry(0.2, 0.2, 40, 16), mat(SUN), g);
      p.position.set(px, -20.5, pz);
    }
    scene.add(g);
  }

  // One flag per independent project, on each crest
  const flags: { s: number; g: THREE.Group }[] = [];
  ["FORNAX", "VILLA", "SOLEMM", "WILSON"].forEach((name, i) => {
    const x = crestsFrom.x - 26 * ((i + 0.5) / 4);
    const k = sampleAtX(cuts[5], cuts[6], x);
    const base = run.raw[k].p;
    const g = new THREE.Group();
    g.position.set(base.x, base.y - 0.6, base.z - 1.05);
    const pole = add(new THREE.CylinderGeometry(0.06, 0.06, 4, 12), mat("#ffffff"), g);
    pole.position.y = 2;
    const tones = [["#2456e6", "#ffffff"], ["#ffc21a", INK], ["#ffffff", INK], [INK, "#ffffff"]][i];
    const cloth = new THREE.Group();
    cloth.position.set(0, 3.35, 0);
    const l = label(name, 2.5, 1.1, tones[1], tones[0], 0.5);
    l.mat.side = THREE.DoubleSide;
    add(l.geo, l.mat, cloth).position.x = 1.3;
    g.add(cloth);
    scene.add(g);
    flags.push({ s: run.at(k), g: cloth });
  });

  // Dominoes
  const dominoes: { s: number; g: THREE.Group }[] = [];
  {
    const names = ["JAVA", "SPRING", "ORACLE", "SQL", "NODE", "REACT", "NEXT", "ANGULAR", "PYTHON", "DOCKER", "AWS", "LLM"];
    const gap = 1.62;
    const x0 = dominoFrom.x + 3;
    const z = dominoFrom.z - 2.1;
    const y = dominoFrom.y - 1.1;
    const shelf = add(new RoundedBoxGeometry(names.length * gap + 3.4, 0.4, 2.5, 4, 0.15), mat("#3b21a8"));
    shelf.position.set(x0 + ((names.length - 1) * gap) / 2 + 1, y - 0.2, z);
    for (const q of [0.12, 0.5, 0.88]) {
      const p = add(new THREE.CylinderGeometry(0.2, 0.2, 40, 16), mat("#ffffff"));
      p.position.set(x0 + names.length * gap * q, y - 20.4, z);
    }
    const H = 2.7;
    const T = 0.36;
    const W = 1.9;
    const body = new RoundedBoxGeometry(T, H, W, 4, 0.1);
    const white = mat("#ffffff");
    const yellow = mat(SUN);
    names.forEach((name, i) => {
      const g = new THREE.Group();
      g.position.set(x0 + i * gap + T / 2, y, z);
      const b = add(body, i % 4 === 3 ? yellow : white, g);
      b.position.set(-T / 2, H / 2, 0);
      const l = label(name, H * 0.92, W * 0.6, INK, null, 0.75);
      const face = add(l.geo, l.mat, g, false);
      // Written along the piece so it reads once it has fallen
      face.position.set(-T - 0.006, H / 2, 0);
      face.rotation.set(0, -Math.PI / 2, Math.PI / 2, "YXZ");
      scene.add(g);
      dominoes.push({ s: run.at(sampleAtX(cuts[6], cuts[7], g.position.x)), g });
    });
  }

  // Three steps with the years
  steps.forEach((st, i) => {
    const h = 44;
    const g = new THREE.Group();
    g.position.set(st.x, st.y, last.z);
    const m = mat(["#2456e6", "#ffffff", SUN][i]);
    const b = add(new RoundedBoxGeometry(3.1, h, 3.1, 5, 0.2), m, g);
    b.position.y = -h / 2;
    const l = label(opts.steps[i], 2.6, 1.2, i === 0 ? "#ffffff" : INK, null, 0.85);
    const face = add(l.geo, l.mat, g, false);
    face.position.set(0, -1.05, 1.56);
    scene.add(g);
  });

  // ------------------------------------------------------------------- marble
  const marble = new THREE.Group();
  const ballMat = (() => {
    const c = document.createElement("canvas");
    c.width = 1024;
    c.height = 512;
    const x = c.getContext("2d")!;
    x.fillStyle = SUN;
    x.fillRect(0, 0, 1024, 512);
    x.fillStyle = "#ffffff";
    for (let i = 0; i < 2600; i++) {
      const t = (i / 2600) * Math.PI * 2;
      const a = 0.72;
      const b = 0.28;
      const px = a * Math.cos(t) + b * Math.cos(3 * t);
      const pz = a * Math.sin(t) - b * Math.sin(3 * t);
      const py = 2 * Math.sqrt(a * b) * Math.sin(2 * t);
      const lat = Math.asin(clamp(py, -1, 1));
      const u = ((Math.atan2(pz, px) / (Math.PI * 2) + 1) % 1) * 1024;
      const v = (0.5 - lat / Math.PI) * 512;
      const rx = 13 / Math.max(0.2, Math.cos(lat));
      for (const o of [-1024, 0, 1024]) {
        x.beginPath();
        x.ellipse(u + o, v, rx, 13, 0, 0, Math.PI * 2);
        x.fill();
      }
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 8;
    disposables.push(tex);
    return mat("#ffffff", { map: tex, roughness: 0.14 });
  })();
  const ball = add(new THREE.SphereGeometry(R, 64, 48), ballMat, marble);
  scene.add(marble);

  // Graduation cap
  const cap = new THREE.Group();
  {
    const cloth = mat("#1a1f2e", { roughness: 0.75 });
    const skull = add(new THREE.CylinderGeometry(0.4, 0.47, 0.34, 40, 1, true), cloth, cap);
    (skull.material as THREE.MeshStandardMaterial).side = THREE.DoubleSide;
    skull.position.y = 0.17;
    const board = add(new RoundedBoxGeometry(1.35, 0.07, 1.35, 3, 0.03), cloth, cap);
    board.position.y = 0.37;
    board.rotation.y = Math.PI / 4;
    const gold = mat("#e23b4e", { roughness: 0.6 });
    add(new THREE.CylinderGeometry(0.07, 0.07, 0.05, 18), gold, cap).position.y = 0.43;
    const cord = add(new THREE.CylinderGeometry(0.022, 0.022, 0.86, 8), gold, cap);
    cord.rotation.z = Math.PI / 2;
    cord.position.set(0.43, 0.425, 0);
    const drop = add(new THREE.CylinderGeometry(0.022, 0.022, 0.34, 8), gold, cap);
    drop.position.set(0.86, 0.26, 0);
    const tassel = add(new THREE.CylinderGeometry(0.045, 0.085, 0.24, 14), gold, cap);
    tassel.position.set(0.86, 0.0, 0);
    cap.visible = false;
    scene.add(cap);
  }

  // ------------------------------------------------------------------ cameras
  const at = (x: number, y: number, z: number) => v3(x, y, z);
  const zero = v3(0, 0, 0);
  const follow = (off: THREE.Vector3, look: THREE.Vector3, fov = 32, fogR: [number, number] = [16, 46], shift = 0.2): Pose =>
    ({ off, look, follow: 1, anchor: zero, fov, fog: fogR, shift });
  const poses: Pose[] = [
    { off: at(0, 1.6, 24), look: at(0, 0, 0), follow: 0, anchor: at(0, -1.2, 0), fov: 32, fog: [26, 60], shift: 0 },
    follow(at(4, 4.5, 17), at(0, -1.2, 0)),
    follow(at(-5, 3.2, 15), at(0.6, 0.2, 0)),
    follow(at(4.5, 1.2, 17), at(0, 0.8, 0)),
    { ...follow(at(-3.5, 7.4, 17), at(0.6, -0.3, 0)), follow: 0.72, anchor: at(railEnd.x + 9, courtY + 1.2, railEnd.z) },
    follow(at(3.5, 2.6, 16), at(0, 0.8, 0)),
    follow(at(-7, 6, 13), at(0.8, 0.2, -1)),
    { ...follow(at(1.5, 2.4, 15.5), at(0, -0.6, 0)), follow: 0.75, anchor: at(steps[1].x, steps[1].y + 1, last.z) },
    { off: at(27, 40, 88), look: at(0, 0, 0), follow: 0, anchor: at(3.5, -18.5, 24), fov: 32, fog: [120, 280], shift: 0.21 },
  ];

  // -------------------------------------------------------------------- state
  let w = 1;
  let h = 1;
  let wide = true;
  let target = 0;
  let shown = 0;
  let prevS = 0;
  let first = true;
  let gap = -1;
  const pointer = { x: 0, y: 0, sx: 0, sy: 0 };
  const smp: Sample = { p: v3(0, 0, 0), n: v3(0, 1, 0), t: v3(1, 0, 0) };
  const cBg = THEMES.map((t) => new THREE.Color(t.bg));
  const cFg = THEMES.map((t) => new THREE.Color(t.fg));
  const bg = new THREE.Color();
  const fg = new THREE.Color();
  const tp = v3(0, 0, 0);
  const pos = v3(0, 0, 0);
  const look = v3(0, 0, 0);
  const tmpA = v3(0, 0, 0);
  const tmpB = v3(0, 0, 0);
  const spin = new THREE.Quaternion();
  const axis = v3(0, 0, 1);

  /** Where on the run the marble is for a given section progress. */
  const distance = (c: number) => {
    const i = Math.min(Math.floor(c), SECTIONS.length - 1);
    if (i >= 8) return run.length;
    const p = i === 7 ? clamp((c - i) / 0.62) : c - i;
    const a = run.at(cuts[i]) + (i === 0 ? 1.4 : 0);
    return mix(a, run.at(cuts[i + 1]), p);
  };

  /** Sharpness drops a step whenever the device cannot keep up. */
  let quality = 1;
  let slow = 0;
  /** Frames still to draw even if nothing moves: the first ones and after a resize. */
  let pending = 60;
  canvas.addEventListener("webglcontextrestored", () => (pending = 60));
  const shadowSize = () => {
    const size = wide && quality > 0.7 ? 2048 : 1024;
    if (sun.shadow.mapSize.x === size) return;
    sun.shadow.mapSize.setScalar(size);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
  };
  const density = () => {
    const budget = Math.sqrt((wide ? 3.2e6 : 1.4e6) / (w * h));
    return Math.max(0.6, Math.min(window.devicePixelRatio, 2, budget) * quality);
  };

  const resize = () => {
    w = canvas.clientWidth || window.innerWidth;
    h = canvas.clientHeight || window.innerHeight;
    wide = w >= 900;
    renderer.setPixelRatio(density());
    renderer.setSize(w, h, false);
    shadowSize();
    camera.aspect = w / h;
    pending = 60;
  };
  resize();

  const update = (dt: number) => {
    slow = dt > 0.024 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 45 && quality > 0.55) {
      quality *= 0.82;
      slow = 0;
      renderer.setPixelRatio(density());
      renderer.setSize(w, h, false);
      shadowSize();
      pending = Math.max(pending, 2);
    }
    const still =
      Math.abs(target - shown) < 1e-5 &&
      Math.abs(pointer.x - pointer.sx) < 1e-3 &&
      Math.abs(pointer.y - pointer.sy) < 1e-3;
    if (still && pending <= 0) return;
    pending--;
    const k = first ? 1 : 1 - Math.exp(-dt * 5.5);
    shown += (target - shown) * k;
    const c = shown;
    const i = clamp(Math.floor(c - 0.5), 0, SECTIONS.length - 2);
    const f = c - 0.5 - i;
    const camT = smooth(0.24, 0.76, f);
    const colT = smooth(0.4, 0.6, f);

    // Marble
    const s = distance(c);
    run.sample(s, smp);
    marble.position.copy(smp.p);
    axis.crossVectors(smp.n, smp.t).normalize();
    spin.setFromAxisAngle(axis, (s - prevS) / R);
    ball.quaternion.premultiply(spin).normalize();
    prevS = s;
    const felt = smooth(3.9, 4.15, c) * (1 - smooth(4.9, 5.15, c));
    ballMat.roughness = mix(0.14, 0.95, felt);

    // Things the marble sets off
    for (const l of lamps) l.m.emissiveIntensity = 2.4 * smooth(l.s - 1.2, l.s + 0.6, s);
    for (const fl of flags) {
      const o = smooth(fl.s - 3, fl.s + 0.4, s);
      const pop = o * (1 + 0.35 * Math.sin(o * Math.PI));
      fl.g.scale.set(Math.max(0.001, pop), Math.max(0.001, Math.min(1.1, pop)), 1);
    }
    dominoes.forEach((d, j) => {
      const t = clamp((s - d.s + 0.4) / 2.4);
      const lastOne = j === dominoes.length - 1;
      d.g.rotation.z = -(t * t) * (lastOne ? Math.PI / 2 : 1.13);
    });
    const ct = clamp((c - 7.6) / 0.26);
    cap.visible = ct > 0;
    if (ct > 0) {
      const fall = ct < 0.7 ? 1 - (ct / 0.7) ** 2 : 0.05 * Math.sin(((ct - 0.7) / 0.3) * Math.PI);
      cap.position.copy(marble.position);
      cap.position.y += R * 0.62 + fall * 7;
      cap.rotation.set(fall * 0.8, 0.5 + fall * 5, -0.1 + fall * 0.5);
    }

    // Camera
    const a = poses[i];
    const b = poses[i + 1];
    tmpA.lerpVectors(a.anchor, marble.position, a.follow);
    tmpB.lerpVectors(b.anchor, marble.position, b.follow);
    // On narrow screens the opening shot rides along with the marble
    if (i === 0 && !wide) tmpA.copy(marble.position).setX(marble.position.x + mix(2.6, -2.6, clamp(c)));
    const hero = i === 0 ? 1 - camT : 0;
    tp.lerpVectors(tmpA, tmpB, camT);
    const far = wide ? 1 : clamp(1.05 / camera.aspect, 1, 1.75);
    pos.lerpVectors(a.off, b.off, camT).multiplyScalar(far).add(tp);
    look.lerpVectors(a.look, b.look, camT).add(tp);
    pointer.sx += (pointer.x - pointer.sx) * (1 - Math.exp(-dt * 3));
    pointer.sy += (pointer.y - pointer.sy) * (1 - Math.exp(-dt * 3));
    pos.x += pointer.sx * 0.9;
    pos.y -= pointer.sy * 0.5;
    camera.position.copy(pos);
    camera.lookAt(look);
    camera.fov = mix(a.fov, b.fov, camT);
    const shift = wide ? mix(a.shift, b.shift, camT) : 0;
    let lift = wide ? 0 : 0.06 * h * (1 - hero);
    if (hero > 0 && gap >= 0) {
      camera.clearViewOffset();
      camera.updateProjectionMatrix();
      camera.updateMatrixWorld();
      const ref = tmpB.set(wide ? 0 : marble.position.x, wide ? -0.35 : marble.position.y, 0).project(camera);
      lift += ((-ref.y * 0.5 + 0.5) * h - gap) * hero;
    }
    camera.setViewOffset(w, h, -shift * w, lift, w, h);
    camera.updateProjectionMatrix();

    // Light travels with the marble; it opens up for the final wide shot
    const wideShot = smooth(8.1, 8.6, c);
    const span = mix(i === 0 ? 15 : 13, 42, wideShot);
    sun.target.position.copy(tp);
    sun.position.copy(tp).add(tmpA.set(-9, 22, 13).multiplyScalar(mix(1, 3, wideShot)));
    const sc = sun.shadow.camera;
    if (Math.abs(sc.right - span) > 0.5) {
      sc.left = sc.bottom = -span;
      sc.right = sc.top = span;
      sc.near = 1;
      sc.far = mix(60, 180, wideShot);
      sc.updateProjectionMatrix();
    }

    // Colour
    bg.lerpColors(cBg[i], cBg[i + 1], colT);
    fg.lerpColors(cFg[i], cFg[i + 1], smooth(0.46, 0.54, f));
    fog.color.copy(bg);
    fog.near = mix(a.fog[0], b.fog[0], camT) * far;
    fog.far = mix(a.fog[1], b.fog[1], camT) * far;

    renderer.render(scene, camera);
    tmpA.copy(marble.position).project(camera);
    opts.onFrame({
      c,
      bg: `#${bg.getHexString()}`,
      fg: `#${fg.getHexString()}`,
      ball: { x: (tmpA.x * 0.5 + 0.5) * w, y: (-tmpA.y * 0.5 + 0.5) * h },
    });
    first = false;
  };

  return {
    resize,
    update,
    setTarget: (c: number) => {
      target = c;
    },
    /** Height in pixels of the gap between the two lines of the name. */
    setGap: (y: number) => {
      gap = y;
      pending = 60;
    },
    jump: (c: number) => {
      target = shown = c;
      pending = 60;
      prevS = distance(c);
    },
    setPointer: (x: number, y: number) => {
      pointer.x = x;
      pointer.y = y;
    },
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}
