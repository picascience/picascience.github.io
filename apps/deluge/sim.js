'use strict';
/* =========================================================
   DÉLUGE — moteur de fluide (modèle « virtual pipes »)
   + érosion / transport de sédiments + glace + feu.
   Pur JS, sans DOM : testable dans Node.
   ========================================================= */
(function (G) {

function makeRng(seed) {
  let s = (seed >>> 0) || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}
function makeNoise(rng) {
  const N = 256, P = new Float32Array(N * N);
  for (let i = 0; i < P.length; i++) P[i] = rng();
  return (x, y) => {
    const xi = Math.floor(x), yi = Math.floor(y);
    let fx = x - xi, fy = y - yi;
    fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const x0 = xi & 255, y0 = yi & 255, x1 = (x0 + 1) & 255, y1 = (y0 + 1) & 255;
    const a = P[y0 * N + x0], b = P[y0 * N + x1], c = P[y1 * N + x0], d = P[y1 * N + x1];
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy;
  };
}
function fbm(n, x, y, oct) {
  let a = 0, amp = 1, f = 1, s = 0;
  for (let o = 0; o < oct; o++) { a += n(x * f + o * 17.3, y * f - o * 9.1) * amp; s += amp; amp *= 0.5; f *= 2; }
  return a / s;
}
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

class World {
  constructor(W, H) {
    this.W = W; this.H = H; const N = W * H; this.N = N;
    const F = () => new Float32Array(N);
    this.T = F(); this.T0 = F(); this.Tmin = F();   // terrain, terrain initial, plancher d'érosion
    this.E = F();                                   // érodabilité
    this.Wa = F(); this.I = F(); this.S = F(); this.S2 = F(); // eau, glace, sédiments
    this.fL = F(); this.fR = F(); this.fU = F(); this.fD = F();
    this.VX = F(); this.VY = F();
    this.B = F();                                   // feu (napalm), secondes restantes
    this.M = F();                                   // vitesse de fonte de la glace
    this.baseMask = new Uint8Array(N);
    this.baseCells = [];
    this.sources = [];
    this.absorbed = 0; this.steam = 0; this.time = 0;
    this.tLo = 0; this.tHi = 1;
  }

  idx(x, y) { return (y | 0) * this.W + (x | 0); }
  inside(x, y) { return x >= 0 && y >= 0 && x < this.W && y < this.H; }

  /* ---------------- génération ---------------- */
  generate(cfg) {
    const { W, H, T, E } = this;
    const rng = makeRng(cfg.seed), n1 = makeNoise(rng), n2 = makeNoise(rng), n3 = makeNoise(rng);
    const bx = W / 2, by = H - 14;
    this.base = { x: bx, y: by, r: 8 };
    const slope = cfg.slope || 34, relief = cfg.relief || 9, funnel = cfg.funnel || 12;
    const H0 = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, fy = y / H;
      const ax = Math.abs(x - bx) / (W / 2);
      let h = (1 - fy) * slope + (fbm(n1, x / 34, y / 34, 4) - 0.5) * 2 * relief;
      h += funnel * ax * ax * (0.35 + 0.65 * fy);
      h += 5 * smooth(0.86, 1, ax) + 4 * smooth(0.92, 1, fy) * (ax > 0.25 ? 1 : 0);
      const d = Math.hypot(x - bx, (y - by) * 1.2);
      h -= 6 * Math.exp(-(d / 18) * (d / 18));
      H0[i] = h;
      const rock = clamp((fbm(n2, x / 20, y / 20, 3) - 0.52) * 4 + (cfg.rock || 0), 0, 1);
      E[i] = (cfg.soil || 1) * (1 - 0.92 * rock);
    }
    T.set(H0);

    // --- styles spéciaux
    if (cfg.style === 'islands') {
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x, fy = y / H;
        const band = smooth(0.26, 0.36, fy) * (1 - smooth(0.6, 0.7, fy));
        const isl = smooth(0.55, 0.68, fbm(n3, x / 16, y / 16, 3));
        T[i] -= band * (3.2 - isl * 7);
        if (isl > 0.4 && band > 0.5) E[i] *= 1.4;
      }
    }
    if (cfg.style === 'canyon') {
      for (let i = 0; i < T.length; i++) { E[i] *= 0.35; T[i] += 6; }
    }

    // --- rivières : lit qui descend toujours
    const carve = (pts, width, depth, flat) => {
      let bed = 1e9;
      for (let k = 0; k < pts.length; k++) {
        const [px, py] = pts[k];
        const h0 = this.sample(H0, px, py) + (cfg.style === 'canyon' ? 6 : 0);
        bed = Math.min(bed - 0.035, h0 - depth);
        const R = Math.ceil(width * 4.2);
        for (let dy = -R; dy <= R; dy++) for (let dx = -R; dx <= R; dx++) {
          const x = Math.round(px + dx), y = Math.round(py + dy);
          if (!this.inside(x, y)) continue;
          const d = Math.hypot(x - px, y - py) / width;
          const prof = flat ? smooth(0.75, 1.35, d) : (1 - Math.exp(-d * d));
          const target = bed + depth * 1.15 * prof + (d > 1 ? (d - 1) * (d - 1) * 1.1 : 0);
          const i = y * W + x;
          if (target < T[i]) T[i] = target;
          if (flat && d < 1) E[i] = Math.max(E[i], 0.6 * (cfg.soil || 1));
        }
      }
    };
    const path = (sx, sy, ex, ey, wander, freq, seedOff) => {
      const pts = []; const len = Math.hypot(ex - sx, ey - sy); const n = Math.ceil(len / 0.8);
      const ph = rng() * 6.28;
      for (let k = 0; k <= n; k++) {
        const t = k / n;
        const env = Math.sin(Math.PI * Math.min(1, t * 1.15));
        let x = sx + (ex - sx) * t + env * (Math.sin(t * freq * 6.28 + ph) * wander + (fbm(n3, t * 4 + seedOff, seedOff, 2) - 0.5) * wander * 0.8);
        let y = sy + (ey - sy) * t;
        x = clamp(x, 6, W - 7);
        pts.push([x, y]);
      }
      return pts;
    };
    this.sources = [];
    const wander = (cfg.meander || 0.12) * W;
    for (const s of cfg.sources) {
      const sx = s.x * W, sy = s.y != null ? s.y * H : 5;
      const p = path(sx, sy, bx + (s.x - 0.5) * 8, by, wander * (s.w || 1), s.f || 1.2, s.x * 10);
      carve(p, cfg.width || 6.5, cfg.depth || 2.3, cfg.style === 'canyon');
      this.sources.push({ x: sx, y: sy, r: 2.5, share: s.share || 1 });
    }
    // affluents secondaires (delta)
    if (cfg.branches) for (let b = 0; b < cfg.branches; b++) {
      const sx = (0.15 + rng() * 0.7) * W, sy = (0.2 + rng() * 0.35) * H;
      carve(path(sx, sy, bx + (rng() - 0.5) * 20, by - 6, wander * 0.6, 1.5, b * 3.1), 2.2, 1.8, false);
    }

    // --- lac suspendu
    this.lake = null;
    if (cfg.style === 'lake') {
      const lx = W / 2, ly = H * 0.15, rx = W * 0.3, ry = H * 0.075;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const dd = Math.hypot((x - lx) / rx, (y - ly) / ry);
        if (dd < 1.25) T[y * W + x] -= 9 * smooth(1.25, 0.6, dd);
      }
      // niveau de débordement exact (recherche dichotomique + remplissage)
      const fill = (L, mark) => {
        const seen = new Uint8Array(W * H), st = [this.idx(lx, ly)]; let esc = false;
        while (st.length) {
          const i = st.pop(); if (seen[i] || T[i] >= L) continue; seen[i] = 1;
          const x = i % W, y = (i / W) | 0;
          if (y > ly + ry * 2.2) { esc = true; if (!mark) return { esc }; continue; }
          if (mark) this.Wa[i] = L - T[i];
          if (x > 0) st.push(i - 1); if (x < W - 1) st.push(i + 1); if (y > 0) st.push(i - W); if (y < H - 1) st.push(i + W);
        }
        return { esc, seen };
      };
      let lo = T[this.idx(lx, ly)], hi = lo + 40;
      for (let k = 0; k < 28; k++) { const m = (lo + hi) / 2; if (fill(m).esc) hi = m; else lo = m; }
      const L = lo - 0.05;
      fill(L, true);
      this.lake = { x: lx, y: ly, level: L };
      // barrage naturel : sol meuble autour du déversoir
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = y * W + x; if (this.Wa[i] > 0) continue;
        if (T[i] < L + 1.2 && y > ly && y < ly + ry * 2.6 && Math.hypot((x - lx) / rx, (y - ly) / ry) < 1.8) E[i] = 2.2;
      }
    }

    // --- base : point le plus bas
    let lo = 1e9;
    for (let y = by - 22; y < H; y++) for (let x = (bx - 22) | 0; x < bx + 22; x++) if (this.inside(x, y)) lo = Math.min(lo, T[y * W + x]);
    const floor = lo - 1.2;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const d = Math.hypot(x - bx, y - by), i = y * W + x;
      if (d < 24) T[i] = Math.min(T[i], floor + Math.max(0, d - 8) * 0.35 + Math.max(0, d - 12) * Math.max(0, d - 12) * 0.12);
      if (d <= this.base.r) { this.baseMask[i] = 1; this.baseCells.push(i); E[i] = 0; }
    }

    // bords légèrement relevés (falaises)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const e = Math.min(x, y, W - 1 - x, H - 1 - y);
      if (e < 2) T[y * W + x] += (2 - e) * 1.5;
    }

    for (let i = 0; i < T.length; i++) { T[i] = Math.max(0.2, T[i]); this.Tmin[i] = Math.max(0, T[i] - (cfg.maxErode || 7)); }
    this.T0.set(T);
    let a = 1e9, b = -1e9;
    for (let i = 0; i < T.length; i++) { if (T[i] < a) a = T[i]; if (T[i] > b) b = T[i]; }
    this.tLo = a; this.tHi = b;
    this.M.fill(0.05);
  }

  sample(A, x, y) {
    const W = this.W, H = this.H;
    x = clamp(x, 0, W - 1.001); y = clamp(y, 0, H - 1.001);
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, i = yi * W + xi;
    const x1 = xi < W - 1 ? 1 : 0, y1 = yi < H - 1 ? W : 0;
    return (A[i] * (1 - fx) + A[i + x1] * fx) * (1 - fy) + (A[i + y1] * (1 - fx) + A[i + y1 + x1] * fx) * fy;
  }

  /* ---------------- simulation ---------------- */
  emit(rate, dt) {
    let tot = 0; for (const s of this.sources) tot += s.share;
    for (const s of this.sources) {
      const v = rate * dt * s.share / tot, r = s.r, cells = [];
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (dx * dx + dy * dy > r * r) continue;
        const x = Math.round(s.x + dx), y = Math.round(s.y + dy);
        if (this.inside(x, y)) cells.push(y * this.W + x);
      }
      for (const i of cells) this.Wa[i] += v / cells.length;
    }
  }

  step(dt) {
    const { W, H, T, I, Wa, fL, fR, fU, fD, VX, VY, S, E, B, M } = this;
    const g = 9.81 * dt, damp = 0.992;
    // 1. flux
    for (let y = 0; y < H; y++) {
      let i = y * W;
      for (let x = 0; x < W; x++, i++) {
        const w = Wa[i];
        const h = T[i] + I[i] + w;
        let l = 0, r = 0, u = 0, d = 0;
        if (x > 0) { l = fL[i] * damp + g * (h - T[i - 1] - I[i - 1] - Wa[i - 1]); if (l < 0) l = 0; }
        if (x < W - 1) { r = fR[i] * damp + g * (h - T[i + 1] - I[i + 1] - Wa[i + 1]); if (r < 0) r = 0; }
        if (y > 0) { u = fU[i] * damp + g * (h - T[i - W] - I[i - W] - Wa[i - W]); if (u < 0) u = 0; }
        if (y < H - 1) { d = fD[i] * damp + g * (h - T[i + W] - I[i + W] - Wa[i + W]); if (d < 0) d = 0; }
        const s = (l + r + u + d) * dt;
        if (s > w) { const k = s > 0 ? w / s : 0; l *= k; r *= k; u *= k; d *= k; }
        fL[i] = l; fR[i] = r; fU[i] = u; fD[i] = d;
      }
    }
    // 2. hauteurs d'eau + vitesses
    const evap = (this.evapRate || 0.0025) * dt;
    let steam = 0;
    for (let y = 0; y < H; y++) {
      let i = y * W;
      for (let x = 0; x < W; x++, i++) {
        const inR = x > 0 ? fR[i - 1] : 0, inL = x < W - 1 ? fL[i + 1] : 0;
        const inD = y > 0 ? fD[i - W] : 0, inU = y < H - 1 ? fU[i + W] : 0;
        const w0 = Wa[i];
        let w = w0 + dt * (inR + inL + inD + inU - fL[i] - fR[i] - fU[i] - fD[i]);
        if (w < 0) w = 0;
        const dm = Math.max(0.06, (w0 + w) * 0.5);
        VX[i] = (inR - fL[i] + fR[i] - inL) * 0.5 / dm;
        VY[i] = (inD - fU[i] + fD[i] - inU) * 0.5 / dm;
        if (w > 0) { w -= evap; if (w < 0) w = 0; }
        if (I[i] > 0) { const m = Math.min(I[i], M[i] * dt); I[i] -= m; w += m; }
        if (B[i] > 0) { B[i] -= dt; const e = Math.min(w, 0.9 * dt); w -= e; steam += e; const mi = Math.min(I[i], 1.2 * dt); I[i] -= mi; }
        Wa[i] = w;
      }
    }
    this.steam += steam;
    // 3. érosion / dépôt
    const Tm = this.Tmin;
    for (let i = 0; i < W * H; i++) {
      const w = Wa[i];
      if (w < 0.004) { if (S[i] > 0) { T[i] += S[i]; S[i] = 0; } continue; }
      let sp = Math.hypot(VX[i], VY[i]); if (sp > 10) sp = 10;
      const cap = 0.06 * sp * Math.min(w, 0.8);
      if (S[i] < cap) {
        let a = 0.35 * E[i] * (cap - S[i]) * dt;
        if (T[i] - a < Tm[i]) a = Math.max(0, T[i] - Tm[i]);
        T[i] -= a; S[i] += a;
      } else {
        const a = 0.5 * (S[i] - cap) * dt; T[i] += a; S[i] -= a;
      }
    }
    // 4. transport (semi-lagrangien)
    const S2 = this.S2;
    for (let y = 0; y < H; y++) {
      let i = y * W;
      for (let x = 0; x < W; x++, i++) {
        if (Wa[i] < 0.004) { S2[i] = 0; continue; }
        let vx = VX[i], vy = VY[i];
        if (vx > 8) vx = 8; else if (vx < -8) vx = -8;
        if (vy > 8) vy = 8; else if (vy < -8) vy = -8;
        S2[i] = this.sample(S, x - vx * dt, y - vy * dt);
      }
    }
    S.set(S2);
    // 5. base
    let ab = 0;
    for (const i of this.baseCells) { ab += Wa[i]; Wa[i] = 0; S[i] = 0; }
    this.absorbed += ab;
    this.time += dt;
  }

  /* ---------------- actions des tours ---------------- */
  forDisk(cx, cy, r, fn) {
    const x0 = Math.max(0, Math.floor(cx - r)), x1 = Math.min(this.W - 1, Math.ceil(cx + r));
    const y0 = Math.max(0, Math.floor(cy - r)), y1 = Math.min(this.H - 1, Math.ceil(cy + r));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d = Math.hypot(x - cx, y - cy);
      if (d <= r) fn(y * this.W + x, d / r, x, y);
    }
  }
  evaporate(cx, cy, r, amount) {
    let got = 0;
    this.forDisk(cx, cy, r, (i, t) => {
      const k = amount * (1 - t * t * 0.7);
      const e = Math.min(this.Wa[i], k); this.Wa[i] -= e; got += e;
      const m = Math.min(this.I[i], k * 0.7); this.I[i] -= m;
    });
    return got;
  }
  ignite(cx, cy, r, secs) {
    this.forDisk(cx, cy, r, i => { if (!this.baseMask[i]) this.B[i] = Math.max(this.B[i], secs); });
  }
  freeze(cx, cy, r, amount, melt) {
    let got = 0;
    this.forDisk(cx, cy, r, (i, t) => {
      if (this.baseMask[i]) return;
      const k = amount * (1 - t * 0.5);
      const f = Math.min(this.Wa[i], k); this.Wa[i] -= f; this.I[i] += f; got += f;
      if (this.I[i] > 0) this.M[i] = melt;
      this.fL[i] = this.fR[i] = this.fU[i] = this.fD[i] = 0;
    });
    return got;
  }
  // mur de glace perpendiculaire au courant ; crée aussi un peu de glace « ex nihilo »
  iceWall(cx, cy, len, amount, melt) {
    const i0 = this.idx(cx, cy);
    let vx = this.VX[i0], vy = this.VY[i0]; const m = Math.hypot(vx, vy);
    if (m < 0.05) { vx = 0; vy = 1; } else { vx /= m; vy /= m; }
    const px = -vy, py = vx, pts = [];
    for (let k = -len / 2; k <= len / 2; k += 0.5) {
      const x = cx + px * k, y = cy + py * k;
      this.forDisk(x, y, 1.3, i => {
        if (this.baseMask[i]) return;
        const f = Math.min(this.Wa[i], amount); this.Wa[i] -= f;
        this.I[i] = Math.max(this.I[i], amount * 0.9 + f); this.M[i] = melt;
        this.fL[i] = this.fR[i] = this.fU[i] = this.fD[i] = 0;
      });
      pts.push([x, y]);
    }
    return pts;
  }
  // éclair : parcours en largeur le long de l'eau
  chain(cx, cy, n, amount) {
    const { W, H, Wa } = this;
    let start = -1, best = 1e9;
    this.forDisk(cx, cy, 4, (i, t) => { if (Wa[i] > 0.03 && t < best) { best = t; start = i; } });
    if (start < 0) return { got: 0, segs: [] };
    const par = new Map(); par.set(start, -1);
    const q = [start]; let head = 0, got = 0; const segs = [];
    while (head < q.length && head < n) {
      const i = q[head++];
      const e = Math.min(Wa[i], amount); Wa[i] -= e; got += e;
      const p = par.get(i);
      if (p >= 0) segs.push([p % W, (p / W) | 0, i % W, (i / W) | 0]);
      const x = i % W, y = (i / W) | 0;
      const nb = [];
      if (x > 1) nb.push(i - 2); if (x < W - 2) nb.push(i + 2); if (y > 1) nb.push(i - 2 * W); if (y < H - 2) nb.push(i + 2 * W);
      // ordre pseudo-aléatoire pour des éclairs ramifiés
      for (let k = nb.length - 1; k > 0; k--) { const j = (i * 7 + k * 13) % (k + 1); [nb[k], nb[j]] = [nb[j], nb[k]]; }
      for (const j of nb) if (!par.has(j) && Wa[j] > 0.02) { par.set(j, i); q.push(j); }
    }
    // l'éclair touche aussi les cases intermédiaires
    for (const [x0, y0, x1, y1] of segs) { const j = this.idx((x0 + x1) / 2, (y0 + y1) / 2); const e = Math.min(Wa[j], amount * 0.6); Wa[j] -= e; got += e; }
    return { got, segs };
  }
  push(cx, cy, dx, dy, range, cosA, strength, dt) {
    const { fL, fR, fU, fD, Wa } = this;
    const k = strength * dt;
    this.forDisk(cx, cy, range, (i, t, x, y) => {
      const w = Wa[i]; if (w < 0.01) return;
      const ux = x - cx, uy = y - cy, m = Math.hypot(ux, uy) || 1;
      if ((ux * dx + uy * dy) / m < cosA) return;
      const s = k * Math.min(w, 1.5) * (1 - t * 0.6);
      if (dx > 0) fR[i] += s * dx; else fL[i] -= s * dx;
      if (dy > 0) fD[i] += s * dy; else fU[i] -= s * dy;
    });
  }
  drain(cx, cy, r, rate, dt) {
    let want = rate * dt, got = 0; const cells = [];
    this.forDisk(cx, cy, r, i => { if (this.Wa[i] > 0.005) cells.push(i); });
    if (!cells.length) return 0;
    let tot = 0; for (const i of cells) tot += this.Wa[i];
    const f = Math.min(1, want / tot);
    for (const i of cells) { const e = this.Wa[i] * f; this.Wa[i] -= e; got += e; }
    return got;
  }
  raise(cx, cy, r, amt) {
    this.forDisk(cx, cy, r, (i, t) => {
      if (this.baseMask[i]) return;
      const a = amt * (1 - t * t);
      this.T[i] += a; this.Tmin[i] = Math.min(this.Tmin[i], this.T[i] - 7);
      const e = Math.min(this.Wa[i], a); this.Wa[i] -= e; // l'eau est chassée
      this.E[i] = Math.max(this.E[i], 0.8);
    });
  }
  totalWater() { let s = 0; const A = this.Wa; for (let i = 0; i < A.length; i++) s += A[i]; return s; }

  /* ---------------- rendu pixel ---------------- */
  render(buf, t) {
    const { W, H, T, T0, Wa, I, S, VX, VY, B, E } = this;
    const lo = this.tLo, span = Math.max(1, this.tHi - this.tLo);
    for (let y = 0; y < H; y++) {
      let i = y * W;
      for (let x = 0; x < W; x++, i++) {
        const h = T[i];
        const hn = clamp((h - lo) / span, 0, 1);
        // terre : mousse -> herbe -> olive -> ocre
        let r, g, b;
        if (hn < 0.33) { const k = hn / 0.33; r = 46 + 40 * k; g = 78 + 52 * k; b = 52 + 6 * k; }
        else if (hn < 0.66) { const k = (hn - 0.33) / 0.33; r = 86 + 70 * k; g = 130 + 18 * k; b = 58 + 22 * k; }
        else { const k = (hn - 0.66) / 0.34; r = 156 + 50 * k; g = 148 + 36 * k; b = 80 + 64 * k; }
        // roche
        const rk = 1 - clamp(E[i] / 0.9, 0, 1);
        if (rk > 0.05) { const gr = 96 + hn * 90; r += (gr - r) * rk * 0.85; g += (gr + 2 - g) * rk * 0.85; b += (gr + 14 - b) * rk * 0.85; }
        // cicatrices d'érosion (argile)
        const ero = T0[i] - h;
        if (ero > 0.25) { const k = Math.min(0.75, (ero - 0.25) * 0.35); r += (168 - r) * k; g += (104 - g) * k; b += (66 - b) * k; }
        else if (ero < -0.3) { const k = Math.min(0.6, (-ero - 0.3) * 0.3); r += (196 - r) * k; g += (170 - g) * k; b += (120 - b) * k; }
        // ombrage
        const a = x > 0 && y > 0 ? T[i - W - 1] : h, c = x < W - 1 && y < H - 1 ? T[i + W + 1] : h;
        let sh = 1 + clamp((a - c) * 0.09, -0.38, 0.32);
        // lignes de niveau
        if (x < W - 1 && y < H - 1) {
          const q = Math.floor(h / 2.2);
          if (q !== Math.floor(T[i + 1] / 2.2) || q !== Math.floor(T[i + W] / 2.2)) sh *= 0.9;
        }
        r *= sh; g *= sh; b *= sh;
        // eau
        const w = Wa[i];
        if (w > 0.015) {
          const dk = Math.min(1, w / 2.6);
          let wr = 40 + (10 - 40) * dk, wg = 190 + (46 - 190) * dk, wb = 240 + (140 - 240) * dk;
          const mud = Math.min(0.42, S[i] / (w * 0.08 + 0.03));
          wr += (150 - wr) * mud; wg += (112 - wg) * mud; wb += (58 - wb) * mud;
          const sp = Math.hypot(VX[i], VY[i]);
          const cau = Math.sin(x * 0.55 + y * 0.18 + t * 2.2 + Math.sin(y * 0.33 - t * 0.7) * 2.2) + Math.sin(y * 0.47 - x * 0.21 - t * 1.7 + Math.sin(x * 0.29 + t * 0.5) * 2);
          let lit = cau > 1.55 ? 0.16 : cau > 1.25 ? 0.07 : 0;
          if (sp > 6) { const hsh = ((x * 73856093) ^ (y * 19349663) ^ ((t * 9) | 0) * 83492791) >>> 0; lit += Math.min(0.55, (sp - 6) * 0.1) * ((hsh & 7) > 2 ? 1 : 0.4); }
          wr += (255 - wr) * lit; wg += (255 - wg) * lit; wb += (255 - wb) * lit;
          const al = Math.min(0.95, 0.68 + w * 0.9);
          r += (wr - r) * al; g += (wg - g) * al; b += (wb - b) * al;
        }
        // glace
        const ic = I[i];
        if (ic > 0.02) {
          const k = Math.min(0.95, 0.55 + ic * 0.6);
          const sp = (((x * 31 + y * 17) ^ ((t * 3) | 0)) & 15) === 0 ? 40 : 0;
          r += (206 + sp - r) * k; g += (238 - g) * k; b += (252 - b) * k;
        }
        // feu
        if (B[i] > 0) { const f = 0.45 + 0.25 * Math.sin(t * 20 + x * 3 + y * 5); r += (255 - r) * f; g += (128 - g) * f; b += (36 - b) * f; }
        buf[i] = 0xff000000 | (clamp(b, 0, 255) << 16) | (clamp(g, 0, 255) << 8) | clamp(r, 0, 255);
      }
    }
  }
}

G.DelugeSim = { World, makeRng };
})(typeof window !== 'undefined' ? window : globalThis);
