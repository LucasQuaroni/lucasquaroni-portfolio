import { BufferAttribute, BufferGeometry, Vector3 } from "three";

/** Radius of the marble. The rail is a channel that hugs it. */
export const R = 0.5;
const DS = 0.1;
const UP = new Vector3(0, 1, 0);

type Raw = { p: Vector3; n: Vector3; rail: boolean; loop: boolean };
export type Sample = { p: Vector3; n: Vector3; t: Vector3 };

/**
 * A turtle that lays the marble run piece by piece. Heading 0 is +x and
 * a half turn always comes towards the camera (+z), so every section sits
 * in front of and below the previous one.
 */
export class Track {
  pos: Vector3;
  heading = 0;
  raw: Raw[] = [];
  private len: number[] = [];

  constructor(start: Vector3) {
    this.pos = start.clone();
    this.push(UP.clone(), true, false);
  }

  get dir() {
    return new Vector3(Math.cos(this.heading), 0, Math.sin(this.heading));
  }
  get index() {
    return this.raw.length - 1;
  }

  private push(n: Vector3, rail: boolean, loop: boolean) {
    this.raw.push({ p: this.pos.clone(), n, rail, loop });
  }

  straight(length: number, drop: number, wave?: (t: number) => number) {
    const n = Math.round(length / DS);
    const from = this.pos.clone();
    const d = this.dir;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      this.pos.copy(from).addScaledVector(d, length * t);
      this.pos.y = from.y - drop * t + (wave ? wave(t) : 0);
      this.push(UP.clone(), true, false);
    }
    return this;
  }

  arc(radius: number, angle: number, drop: number, bank = 0.42) {
    const n = Math.round((radius * Math.abs(angle)) / DS);
    const step = (radius * Math.abs(angle)) / n;
    const s = Math.sign(angle);
    for (let i = 1; i <= n; i++) {
      this.heading += angle / n;
      this.pos.addScaledVector(this.dir, step);
      this.pos.y -= drop / n;
      const lean = new Vector3(-Math.sin(this.heading) * s, 0, Math.cos(this.heading) * s);
      this.push(UP.clone().addScaledVector(lean, bank).normalize(), true, false);
    }
    return this;
  }

  /** Vertical loop that drifts sideways so the exit clears the entry. */
  loop(radius: number, side: number) {
    const n = Math.round((2 * Math.PI * radius) / DS);
    const from = this.pos.clone();
    const d = this.dir;
    for (let i = 1; i <= n; i++) {
      const a = (i / n) * Math.PI * 2;
      this.pos.copy(from).addScaledVector(d, radius * Math.sin(a));
      this.pos.y = from.y + radius * (1 - Math.cos(a));
      this.pos.z += side * (i / n);
      const nrm = d.clone().multiplyScalar(-Math.sin(a)).addScaledVector(UP, Math.cos(a));
      this.push(nrm, true, true);
    }
    return this;
  }

  /** The marble leaves the rail and flies in a parabola. */
  hop(length: number, toY: number, height: number) {
    const from = this.pos.clone();
    const n = Math.max(8, Math.round((length + height * 2) / DS));
    const d = this.dir;
    for (let i = 1; i <= n; i++) {
      const t = i / n;
      this.pos.copy(from).addScaledVector(d, length * t);
      this.pos.y = from.y + (toY - from.y) * t + 4 * height * t * (1 - t);
      this.push(UP.clone(), false, false);
    }
    return this;
  }

  /** Softens the joints between pieces, then measures the run. */
  finish() {
    const k = 7;
    for (let pass = 0; pass < 3; pass++) {
      const src = this.raw.map((r) => ({ y: r.p.y, n: r.n.clone() }));
      for (let i = 1; i < this.raw.length - 1; i++) {
        const r = this.raw[i];
        if (!r.rail || r.loop) continue;
        let y = 0;
        let c = 0;
        const n = new Vector3();
        for (let j = Math.max(0, i - k); j <= Math.min(this.raw.length - 1, i + k); j++) {
          if (!this.raw[j].rail) continue;
          n.add(src[j].n);
          y += src[j].y;
          c++;
        }
        const full = i - k >= 0 && this.raw[i - k].rail && this.raw[i + k]?.rail;
        if (full) r.p.y = y / c;
        r.n.copy(n.normalize());
      }
    }
    this.len = [0];
    for (let i = 1; i < this.raw.length; i++) {
      this.len.push(this.len[i - 1] + this.raw[i].p.distanceTo(this.raw[i - 1].p));
    }
    return this;
  }

  get length() {
    return this.len[this.len.length - 1];
  }
  /** Distance along the run of a raw index saved while building. */
  at(index: number) {
    return this.len[index];
  }

  sample(s: number, out: Sample) {
    const L = this.len;
    const x = Math.min(Math.max(s, 0), this.length - 1e-4);
    let lo = 0;
    let hi = L.length - 1;
    while (hi - lo > 1) {
      const m = (lo + hi) >> 1;
      if (L[m] <= x) lo = m;
      else hi = m;
    }
    const f = (x - L[lo]) / Math.max(1e-6, L[hi] - L[lo]);
    const a = this.raw[lo];
    const b = this.raw[hi];
    out.p.lerpVectors(a.p, b.p, f);
    out.n.lerpVectors(a.n, b.n, f).normalize();
    out.t.subVectors(b.p, a.p).normalize();
    return out;
  }

  /** Channel mesh for the raw range [from, to], skipping the parts in the air. */
  geometry(from: number, to: number) {
    const ARC = 9;
    const HALF = 1.25;
    const inner = R + 0.05;
    const outer = R + 0.2;
    const ring: [number, number][] = [];
    for (let i = 0; i <= ARC; i++) {
      const a = -HALF + (2 * HALF * i) / ARC;
      ring.push([Math.sin(a) * inner, -Math.cos(a) * inner]);
    }
    for (let i = ARC; i >= 0; i--) {
      const a = -HALF + (2 * HALF * i) / ARC;
      ring.push([Math.sin(a) * outer, -Math.cos(a) * outer]);
    }
    const M = ring.length;
    const pos: number[] = [];
    const idx: number[] = [];
    const t = new Vector3();
    const b = new Vector3();
    const n = new Vector3();
    const v = new Vector3();
    let prev = -1;

    const cap = (base: number, flip: boolean) => {
      for (let j = 0; j < ARC; j++) {
        const q = [base + j, base + j + 1, base + M - 2 - j, base + M - 1 - j];
        if (flip) idx.push(q[0], q[2], q[1], q[0], q[3], q[2]);
        else idx.push(q[0], q[1], q[2], q[0], q[2], q[3]);
      }
    };

    for (let i = from; i <= to; i++) {
      const r = this.raw[i];
      if (!r.rail) {
        if (prev >= 0) cap(prev, true);
        prev = -1;
        continue;
      }
      const i0 = i > 0 && this.raw[i - 1].rail ? i - 1 : i;
      const i1 = i < this.raw.length - 1 && this.raw[i + 1].rail ? i + 1 : i;
      if (i0 === i1) continue;
      t.subVectors(this.raw[i1].p, this.raw[i0].p).normalize();
      n.copy(r.n).addScaledVector(t, -r.n.dot(t)).normalize();
      b.crossVectors(t, n);
      const base = pos.length / 3;
      for (const [x, y] of ring) {
        v.copy(r.p).addScaledVector(b, x).addScaledVector(n, y);
        pos.push(v.x, v.y, v.z);
      }
      if (prev < 0) cap(base, false);
      else
        for (let j = 0; j < M; j++) {
          const j1 = (j + 1) % M;
          idx.push(prev + j, base + j, prev + j1, base + j, base + j1, prev + j1);
        }
      prev = base;
    }
    if (prev >= 0) cap(prev, true);

    const g = new BufferGeometry();
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3));
    g.setIndex(idx);
    g.computeVertexNormals();
    return g;
  }
}
