/* Tower Feasibility Engine: deterministic generator, BIM element model and IFC4 writer. No DOM access. */
(function (root) {
"use strict";

// ---------------------------------------------------------------- geometry helpers
const polyArea = P => { let a = 0; for (let i = 0; i < P.length; i++) { const p = P[i], q = P[(i + 1) % P.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const rectPts = r => [[r.x, r.y], [r.x + r.W, r.y], [r.x + r.W, r.y + r.D], [r.x, r.y + r.D]];
const fmt = (v, d = 0) => Number.isFinite(v) ? v.toLocaleString("en-US", {minimumFractionDigits: d, maximumFractionDigits: d}) : "\u2013";
const pct = (v, d = 1) => Number.isFinite(v) ? (v * 100).toFixed(d) + "%" : "\u2013";

function clipHP(poly, a, n, m) {              // keep (p - a)\u00b7n >= m
  const out = [], f = p => (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1] - m;
  for (let i = 0; i < poly.length; i++) {
    const P = poly[i], Q = poly[(i + 1) % poly.length], fp = f(P), fq = f(Q);
    if (fp >= 0) out.push(P);
    if ((fp >= 0) !== (fq >= 0)) { const t = fp / (fp - fq); out.push([P[0] + t * (Q[0] - P[0]), P[1] + t * (Q[1] - P[1])]); }
  }
  return out;
}
const edgeNormal = (a, b) => { const L = dist(a, b) || 1; return [-(b[1] - a[1]) / L, (b[0] - a[0]) / L]; }; // left normal = inward for CCW
function inset(poly, margins) {               // per-edge inset by half-plane clipping (exact for convex plots)
  let r = poly;
  for (let i = 0; i < poly.length && r.length >= 3; i++) {
    const a = poly[i], b = poly[(i + 1) % poly.length];
    r = clipHP(r, a, edgeNormal(a, b), margins[i]);
  }
  return r.length >= 3 ? r : [];
}
function clipConvex(subject, clip) {          // subject \u2229 convex CCW clip
  let r = subject;
  for (let i = 0; i < clip.length && r.length >= 3; i++) {
    const a = clip[i], b = clip[(i + 1) % clip.length];
    r = clipHP(r, a, edgeNormal(a, b), 0);
  }
  return r.length >= 3 ? r : [];
}
function insideConvex(q, P, tol = 1e-6) {
  for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], n = edgeNormal(a, b); if ((q[0] - a[0]) * n[0] + (q[1] - a[1]) * n[1] < -tol) return false; }
  return true;
}
function isConvex(P) {
  let s = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], c = P[(i + 2) % P.length];
    const z = (b[0] - a[0]) * (c[1] - b[1]) - (b[1] - a[1]) * (c[0] - b[0]);
    if (Math.abs(z) < 1e-6) continue;
    if (!s) s = Math.sign(z); else if (Math.sign(z) !== s) return false;
  }
  return true;
}
function chord(P, y) {
  let lo = Infinity, hi = -Infinity;
  for (let i = 0; i < P.length; i++) {
    const p = P[i], q = P[(i + 1) % P.length];
    if ((p[1] - y) * (q[1] - y) <= 0) {
      if (Math.abs(q[1] - p[1]) < 1e-9) { lo = Math.min(lo, p[0], q[0]); hi = Math.max(hi, p[0], q[0]); }
      else { const x = p[0] + (y - p[1]) * (q[0] - p[0]) / (q[1] - p[1]); lo = Math.min(lo, x); hi = Math.max(hi, x); }
    }
  }
  return lo <= hi ? [lo, hi] : null;
}
function bandRange(P, y0, y1) {
  const ys = [y0 + 1e-7, y1 - 1e-7, ...P.map(p => p[1]).filter(y => y > y0 && y < y1)];
  let lo = -Infinity, hi = Infinity;
  for (const y of ys) { const c = chord(P, y); if (!c) return null; lo = Math.max(lo, c[0]); hi = Math.min(hi, c[1]); }
  return [lo, hi];
}
function placeRect(P, W, D, bias) {           // front-anchored: lowest feasible y, then bias along the frontage
  const ys = P.map(p => p[1]), ymin = Math.min(...ys), ymax = Math.max(...ys);
  for (let y = ymin; y + D <= ymax + 1e-9; y += 0.25) {
    const r = bandRange(P, y, y + D);
    if (r && r[1] - r[0] >= W - 1e-9) return {x: r[0] + (r[1] - r[0] - W) * bias, y, W, D};
  }
  return null;
}
function frame(pts, i) {
  const a = pts[i], b = pts[(i + 1) % pts.length], L = dist(a, b), u = [(b[0] - a[0]) / L, (b[1] - a[1]) / L], n = [-u[1], u[0]];
  return {
    toL: p => [(p[0] - a[0]) * u[0] + (p[1] - a[1]) * u[1], (p[0] - a[0]) * n[0] + (p[1] - a[1]) * n[1]],
    toW: q => [a[0] + q[0] * u[0] + q[1] * n[0], a[1] + q[0] * u[1] + q[1] * n[1]],
    u, n,
  };
}
function segDist(p, a, b) {
  const dx = b[0] - a[0], dy = b[1] - a[1], L2 = dx * dx + dy * dy || 1;
  const t = Math.max(0, Math.min(1, ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L2));
  return dist(p, [a[0] + t * dx, a[1] + t * dy]);
}
function mulberry32(s) { return () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

// ---------------------------------------------------------------- reference plot
// Traced from the feasibility ground-floor plan (86.5 \u00d7 82.6 m sheet extents), scaled to the confirmed 6,753.00 m\u00b2.
function referenceSite() {
  let pts = [[0, 7.4], [72.8, 0], [79.7, 0.8], [83.7, 2.8], [86.3, 10.9], [86.3, 82.5], [1.9, 82.5]];
  const k = Math.sqrt(6753 / Math.abs(polyArea(pts)));
  pts = pts.map(p => [p[0] * k, p[1] * k]);
  return {
    pts, ref: true,
    roles: ["secondary", "secondary", "secondary", "secondary", "prime", "neighbour", "neighbour"],
    names: {prime: "Ring road service road \u00b7 72 m RoW", secondary: "30.00 m road", neighbour: "Neighbouring plot"},
  };
}
const REF = {fsi: 36509.24, H: 112.6, floors: "G+29", carpet: 28324.72, eff: 0.776, cars: 721, tw: 1338, req: 628, bsmt: 4, depth: 18.3, refuge: 1514.48, cons: 71497.32, cov: 0.316};

const DEFAULTS = {
  fsi: 5.4, tol: 0.1, mPrime: 12, mSec: 12, mNb: 12, hMax: 0, copRatio: 0.10, refPct: 0.04, refFirst: 24, refSpacing: 15,
  parkRatio: 0.55, carArea: 32, groundShare: 0.10, twMax: 0.40, twPerCar: 2.5, twShare: 0.40, ground2W: 76, bsmtOff: 3, carSys: "stack",
  podN: 3, floors: 27, auto: false, tiers: 3, sigma: 0.15, dMax: 14, dMin: 6, podExt: 4, bias: 0.5,
  sides: 3, moduleW: 5.0, corr: 2.7, exempt: 490, aLift: 3200,
  ftfG: 4.5, ftfP: 4.05, ftfO: 3.6, skip: 19, hAllow: 0.7, rampSlope: 7,
};

// ---------------------------------------------------------------- generator
const CAR_AREA = {stack: 19, single: 30}, TW_AREA = 4.8, B1_H = 5.4, STACK_H = 4.5, TW_H = 3.9, STAIR_L = 7.0, LIFT_SLOT = 2.9;

function build(site, p) {
  const pts = site.pts, A = Math.abs(polyArea(pts));
  let pi = site.roles.indexOf("prime");
  if (pi < 0) pi = 0;
  const fr = frame(pts, pi), L = pts.map(fr.toL);
  const mg = site.roles.map(r => r === "prime" ? p.mPrime : r === "secondary" ? p.mSec : p.mNb);
  const env = inset(L, mg), bs = inset(L, L.map(() => p.bsmtOff));
  const S = {A, fr, L, env, bs, convex: isConvex(L), p};
  if (env.length < 3 || Math.abs(polyArea(env)) < 50) { S.fail = "The margins leave no buildable envelope on this plot."; return S; }

  // Core spine: lifts from floor area, a 7 m dog-leg stair zone, shafts (FSI-exempt) and the lift foyer (counted).
  const cap = p.fsi * A, bandHi = (p.fsi + p.tol) * A, bandLo = (p.fsi - p.tol) * A;
  const nL = Math.max(2, Math.ceil(0.86 * cap / p.aLift)), bank = Math.ceil(nL / 2) * LIFT_SLOT, cB = bank + STAIR_L, foyer = 3 * bank;
  const cA = Math.max(10.5, (p.exempt + foyer) / cB), ex = cA * cB - foyer;
  const sd = p.sides == 4 ? {F: 1, B: 1, L: 1, R: 1} : p.sides == 3 ? {F: 1, B: 0, L: 1, R: 1} : {F: 1, B: 1, L: 0, R: 0};
  const c = p.corr, wi = cB + c * (sd.L + sd.R), hi = cA + c * (sd.F + sd.B), passage = wi * hi - cA * cB;

  // Vertical stack.
  const fl = []; let z = 0, skipZ = null;
  for (let i = 0; i < p.podN; i++) { const f = i === 0 ? p.ftfG : p.ftfP; fl.push({no: i, kind: i === 0 ? "ground" : "podium", ftf: f, z}); z += f; }
  const N = p.floors, nT = Math.max(1, Math.min(p.tiers, N)), base = Math.floor(N / nT), rem = N % nT;
  for (let k = 0, t = 0, cnt = 0; k < N; k++) {
    if (cnt >= base + (t < rem ? 1 : 0)) { t++; cnt = 0; }
    const no = p.podN + k;
    fl.push({no, kind: "tower", tier: t, ftf: p.ftfO, z}); cnt++; z += p.ftfO;
    if (p.skip > 0 && no === p.skip && k < N - 1) { skipZ = z; z += 2.1; }
  }
  const H = z + p.hAllow, topZ = fl[fl.length - 1].z;

  // Refuge: nearest floor to the first height, then nearest to each +spacing step.
  const ref = [];
  if (p.refPct > 0 && topZ >= p.refFirst - p.ftfO / 2) {
    const near = (from, target) => { let b = -1, bd = Infinity; for (let i = from; i < fl.length; i++) { const d = Math.abs(fl[i].z - target); if (d < bd - 1e-9) { bd = d; b = i; } } return b; };
    const f1 = near(1, p.refFirst); if (f1 >= 0) ref.push(f1);
    while (ref.length && topZ - fl[ref[ref.length - 1]].z >= p.refSpacing) {
      const last = ref[ref.length - 1], j = near(last + 1, fl[last].z + p.refSpacing);
      if (j < 0) break; ref.push(j);
    }
  }

  const tierDims = d1 => [...Array(nT)].map((_, t) => { const d = d1 * Math.pow(1 - p.sigma, t); return {d, W: wi + d * (sd.L + sd.R), D: hi + d * (sd.F + sd.B)}; });
  function fsiAt(d1, e) {
    const dims = tierDims(d1), Wp = dims[0].W + 2 * e, Dp = dims[0].D + e;
    const gross = fl.map(f => f.kind === "tower" ? dims[f.tier].W * dims[f.tier].D - ex : Wp * Dp - (f.kind === "ground" ? 0.5 : 0.67) * ex);
    const refA = fl.map(() => 0);
    ref.forEach((ri, k) => { const from = k === 0 ? 0 : ri, to = k < ref.length - 1 ? ref[k + 1] : fl.length; let s = 0; for (let i = from; i < to; i++) s += gross[i]; refA[ri] = p.refPct * s; });
    const total = gross.reduce((a, b) => a + b, 0) - refA.reduce((a, b) => a + b, 0);
    return {dims, Wp, Dp, gross, refA, total};
  }
  // FSI calibration: bisection on the first-tier unit depth, then snap to the nearest 0.05 m inside the band.
  function calibrate(e) {
    const f = d => fsiAt(d, e).total;
    let lo = 0.5, hi2 = 30, note = null;
    if (f(lo) > bandHi) note = "over";
    else if (f(hi2) < bandLo) note = "under";
    for (let i = 0; i < 50; i++) { const m = (lo + hi2) / 2; if (f(m) <= cap) lo = m; else hi2 = m; }
    const a = Math.max(0.5, Math.floor(lo / 0.05) * 0.05), b = a + 0.05;
    const score = d => { const v = f(d); return v <= bandHi && v >= bandLo ? Math.abs(v - cap) : 1e12 + Math.abs(v - cap); };
    const d1 = score(b) < score(a) ? b : a;
    return {d1, r: fsiAt(d1, e), note};
  }
  let e = p.podExt, cal, pod = null;
  for (;;) {
    cal = calibrate(e);
    pod = placeRect(env, cal.r.Wp, cal.r.Dp, p.bias);
    if (pod || e <= 0) break;
    e = Math.max(0, e - 0.5);
  }
  const r = cal.r, fits = !!pod;
  if (!pod) {
    const ys = env.map(q => q[1]), cx = env.reduce((s, q) => s + q[0], 0) / env.length;
    pod = {x: cx - r.Wp / 2, y: Math.min(...ys), W: r.Wp, D: r.Dp};
  }
  const d1 = cal.d1, x0 = pod.x + e, y0 = pod.y;
  const ix = x0 + d1 * sd.L, iy = y0 + d1 * sd.F;
  const core = {x: ix + c * sd.L, y: iy + c * sd.F, W: cB, D: cA};
  const inner = {x: ix, y: iy, W: wi, D: hi};
  const tiers = r.dims.map(t => ({...t, x: ix - t.d * sd.L, y: iy - t.d * sd.F}));

  // Schedule rows (same columns as the reference area statement).
  const rows = fl.map((f, i) => {
    const tw = f.kind === "tower", T = tw ? tiers[f.tier] : null;
    const plate = tw ? T.W * T.D : r.Wp * r.Dp, ducts = tw ? ex : (f.kind === "ground" ? 0.5 : 0.67) * ex;
    const fsi = r.gross[i] - r.refA[i], lobby = passage + foyer, walls = 0.042 * r.gross[i];
    let terrace = 0;
    if (tw && i > 0) { const prev = fl[i - 1]; const prevPlate = prev.kind === "tower" ? tiers[prev.tier].W * tiers[prev.tier].D : r.Wp * r.Dp; if (prevPlate > plate + 0.01) terrace = prevPlate - plate; }
    const units = tw ? unitCount(T, sd, p.moduleW) : 0;
    return {label: f.no === 0 ? "G" : String(f.no).padStart(2, "0"), kind: f.kind, tier: f.tier, z: f.z, ftf: f.ftf, plate, fsi, carpet: Math.max(0, fsi - lobby - walls), lobby, walls, ducts, terrace, refuge: r.refA[i], units};
  });
  const sum = k => rows.reduce((a, x) => a + x[k], 0);
  const FSI = r.total, carpet = sum("carpet"), plates = sum("plate"), refuge = sum("refuge");

  const podPts = rectPts(pod);
  const overlapArea = (poly, rp) => { if (!poly.length) return 0; const g = clipConvex(poly, rp); return g.length ? Math.abs(polyArea(g)) : 0; };

  // Parking: 55% of FSI / 32 m\u00b2 in car-equivalents; up to 40% as two-wheelers at 2.5 : 1; 10% at grade.
  const req = Math.ceil(p.parkRatio * FSI / p.carArea), twCap = Math.floor(p.twMax * req), minCars = req - twCap, gReq = Math.ceil(p.groundShare * req);
  const edgeLen = role => site.roles.reduce((s, ro, i) => ro === role ? s + dist(pts[i], pts[(i + 1) % pts.length]) : s, 0);
  const gCars = Math.floor(Math.max(0, edgeLen("prime") - 2 * p.mNb) / 2.5) + Math.floor(Math.max(0, edgeLen("secondary") - 2 * p.mNb - 7) / 2.5);
  const gTwCredit = Math.min(p.ground2W / p.twPerCar, p.twMax * gReq), gECS = gCars + gTwCredit;
  const bNeed = Math.max(0, req - gECS);
  const twECSb = Math.min(bNeed, Math.max(0, Math.min(p.twShare, p.twMax) * req - gTwCredit));
  const carsB = Math.ceil(bNeed - twECSb), twB = Math.ceil(twECSb * p.twPerCar);
  const Ab = S.bs.length ? Math.abs(polyArea(S.bs)) : 0;
  const needArea = carsB * CAR_AREA[p.carSys] + twB * TW_AREA;
  const nB = needArea > 0 && Ab > 0 ? Math.ceil(needArea / Ab) : 0;
  const bHeights = [...Array(nB)].map((_, i) => i === 0 ? B1_H : (i === nB - 1 && twB * TW_AREA > 0.5 * Ab ? TW_H : STACK_H));
  const bDepth = bHeights.reduce((a, b) => a + b, 0);
  const provECS = gCars + carsB + Math.min((p.ground2W + twB) / p.twPerCar, twCap);

  // Ramp behind the podium, starting on the secondary-road side.
  const secMid = site.roles.map((ro, i) => ro === "secondary" ? [(L[i][0] + L[(i + 1) % L.length][0]) / 2] : null).filter(Boolean);
  const secX = secMid.length ? secMid.reduce((s, q) => s + q[0], 0) / secMid.length : -Infinity;
  const Lr = B1_H * p.rampSlope, fromLeft = secX < pod.x + pod.W / 2;
  const ramp = nB > 0 ? {x: fromLeft ? pod.x : pod.x + pod.W - Lr, y: pod.y + pod.D, W: Lr, D: 7, fromLeft} : null;
  const rampIn = ramp ? rectPts(ramp).every(q => insideConvex(q, env)) : true;

  // Common plot: a square-ish block in a plot corner, sized to the required share. Corners are tried
  // from the one furthest from the roads; the first that stays clear of the podium and ramp wins.
  const roadIdx = site.roles.map((ro, i) => ro !== "neighbour" ? i : -1).filter(i => i >= 0);
  const cen = L.reduce((s, q) => [s[0] + q[0] / L.length, s[1] + q[1] / L.length], [0, 0]);
  const copTarget = p.copRatio * A, built = [podPts].concat(ramp ? [rectPts(ramp)] : []);
  const copAt = (V, ar) => {
    const sx = Math.sign(cen[0] - V[0]) || 1, sy = Math.sign(cen[1] - V[1]) || 1;
    const sq = s => clipConvex([V, [V[0] + sx * s * ar, V[1]], [V[0] + sx * s * ar, V[1] + sy * s / ar], [V[0], V[1] + sy * s / ar]], L);
    let lo = 0, hi3 = 200;
    for (let i = 0; i < 40; i++) { const m = (lo + hi3) / 2; const g = sq(m); if ((g.length ? Math.abs(polyArea(g)) : 0) >= copTarget) hi3 = m; else lo = m; }
    const poly = sq(hi3);
    return {poly, clash: built.reduce((s, b) => s + overlapArea(poly, b), 0)};
  };
  const corners = L.map((v, i) => ({v, d: roadIdx.length ? Math.min(...roadIdx.map(j => segDist(v, L[j], L[(j + 1) % L.length]))) : 0}))
    .sort((a, b) => b.d - a.d);
  let copBest = null;
  // square first, then progressively longer strips along either edge of the corner
  const shapes = [1, Math.SQRT2, 1 / Math.SQRT2, 2, 0.5, Math.sqrt(8), 1 / Math.sqrt(8)];
  if (p.copRatio > 0) search: for (const ar of shapes) for (const k of corners) {
    const t = copAt(k.v, ar);
    if (!copBest || t.clash < copBest.clash - 0.5) copBest = t;
    if (t.clash < 1) break search;
  }
  const cop = copBest ? copBest.poly : [];
  const copA = cop.length ? Math.abs(polyArea(cop)) : 0;

  const cons = plates + nB * Ab;
  const facade = rows.reduce((s, x, i) => { const f = fl[i]; const T = f.kind === "tower" ? tiers[f.tier] : {W: r.Wp, D: r.Dp}; return s + 2 * (T.W + T.D) * f.ftf; }, 0);

  Object.assign(S, {cap, bandHi, bandLo, nL, core, inner, tiers, pod, e, fits, d1, calNote: cal.note, rows, fl, ref, H, skipZ, FSI, carpet, plates, refuge, cop, copA,
    copOverlap: overlapArea(cop, podPts) + (ramp ? overlapArea(cop, rectPts(ramp)) : 0), ramp, rampIn, sd, ex, foyer, passage,
    park: {req, twCap, minCars, gReq, gCars, gTwCredit, gECS, carsB, twB, nB, bHeights, bDepth, Ab, provECS, realCars: gCars + carsB},
    cons, facade, units: rows.reduce((s, x) => s + x.units, 0)});
  S.checks = validate(S, p);
  return S;
}
function unitCount(T, sd, mw) {
  const side = Math.max(0, T.D - T.d * (sd.F + sd.B));
  return (sd.F + sd.B) * Math.max(1, Math.floor(T.W / mw)) + (sd.L + sd.R) * (side > 0 ? Math.max(1, Math.floor(side / mw)) : 0);
}
function generate(site, p) {
  if (!p.auto) return build(site, p);
  let last = null;
  for (let n = 3; n <= 80; n++) {
    const s = build(site, {...p, floors: n});
    last = s;
    if (!s.fail && s.fits && s.d1 <= p.dMax && s.FSI >= s.bandLo && s.FSI <= s.bandHi) return s;
  }
  return last;
}
function validate(S, p) {
  const out = [], add = (status, label, d, hard = true) => out.push({status, label, d, hard});
  const dev = (S.FSI - S.cap) / S.A;
  add(S.FSI >= S.bandLo && S.FSI <= S.bandHi ? "pass" : "fail", `FSI within ${fmt(p.fsi, 2)} \u00b1 ${fmt(p.tol, 2)}`, `${fmt(S.FSI / S.A, 3)} achieved (${dev >= 0 ? "+" : ""}${fmt(dev * S.A, 0)} m\u00b2)${S.calNote === "over" ? ". Too many floors: even the thinnest plate exceeds the band." : S.calNote === "under" ? ". Too few floors: the deepest plate cannot reach the band." : ""}`);
  add(S.fits ? "pass" : "fail", "Tower and podium inside the envelope", S.fits ? `Placed ${fmt(S.pod.W, 1)} \u00d7 ${fmt(S.pod.D, 1)} m podium` : "The calibrated plate is larger than the envelope. Add floors or reduce margins.");
  if (S.fits && S.e < p.podExt) add("warn", "Podium extension reduced", `${fmt(S.e, 1)} m used instead of ${fmt(p.podExt, 1)} m to fit the envelope`, false);
  add(S.d1 <= p.dMax ? "pass" : "warn", `Unit depth \u2264 ${fmt(p.dMax, 1)} m`, `First tier ${fmt(S.d1, 2)} m deep`, false);
  add(S.tiers[S.tiers.length - 1].d >= p.dMin ? "pass" : "fail", `Unit depth \u2265 ${fmt(p.dMin, 1)} m`, `Top tier ${fmt(S.tiers[S.tiers.length - 1].d, 2)} m deep`);
  const copOk = S.copA >= p.copRatio * S.A - 0.5 && S.copOverlap < 1;
  add(copOk ? "pass" : "fail", `Common plot \u2265 ${pct(p.copRatio, 1)}`, `${fmt(S.copA, 0)} m\u00b2 (${pct(S.copA / S.A, 2)})${S.copOverlap >= 1 ? `, overlaps built area by ${fmt(S.copOverlap, 0)} m\u00b2` : ""}`);
  add(S.refuge >= p.refPct * S.FSI - 0.5 ? "pass" : "fail", `Refuge \u2265 ${pct(p.refPct, 1)} of FSI`, `${fmt(S.refuge, 0)} m\u00b2 on floors ${S.ref.map(i => S.rows[i].label).join(", ") || "none"}`);
  const P = S.park;
  add(P.provECS >= P.req ? "pass" : "fail", "Car parks provided \u2265 required", `${fmt(P.provECS, 1)} car-equivalents against ${fmt(P.req)}`);
  add(P.realCars >= P.minCars ? "pass" : "fail", `Real cars \u2265 ${pct(1 - p.twMax, 0)} of requirement`, `${fmt(P.realCars)} cars against ${fmt(P.minCars)} minimum`);
  add(P.gECS >= P.gReq ? "pass" : "fail", `At grade \u2265 ${pct(p.groundShare, 0)} of requirement`, `${fmt(P.gCars)} bays + ${fmt(P.gTwCredit, 1)} two-wheeler credit against ${fmt(P.gReq)}`);
  if (S.ramp) add(S.rampIn ? "pass" : "warn", "Ramp inside the envelope", S.rampIn ? `${fmt(S.ramp.W, 1)} m run at 1 in ${fmt(p.rampSlope, 1)}` : "The ramp runs into the margin. Check fire-drive clearance.", false);
  if (p.hMax > 0) add(S.H <= p.hMax ? "pass" : "fail", `Height \u2264 ${fmt(p.hMax)} m`, `${fmt(S.H, 2)} m`);
  if (!S.convex) add("info", "Concave plot", "The starter insets margins by half-planes, which is exact only for convex plots.", false);
  return out;
}

// ---------------------------------------------------------------- BIM element model
// Every element is one or more extruded solids: a planar profile (world metres), a placement
// basis (origin, extrusion axis, reference x-axis) and a depth. The 3D viewer and the IFC
// writer both read this list, so what you see is exactly what is exported.
const STYLES = {
  concrete: {rgb: [0.74, 0.74, 0.72], tr: 0, mat: "Concrete C40"},
  block: {rgb: [0.88, 0.86, 0.82], tr: 0, mat: "AAC blockwork"},
  glass: {rgb: [0.58, 0.74, 0.84], tr: 0.55, mat: "Glass DGU"},
  glassRail: {rgb: [0.62, 0.78, 0.88], tr: 0.5, mat: "Glass laminated"},
  alu: {rgb: [0.3, 0.33, 0.36], tr: 0, mat: "Aluminium"},
  spandrel: {rgb: [0.24, 0.28, 0.32], tr: 0, mat: "Aluminium composite"},
  louvre: {rgb: [0.42, 0.45, 0.48], tr: 0, mat: "Aluminium"},
  steel: {rgb: [0.28, 0.28, 0.3], tr: 0, mat: "Steel"},
  timber: {rgb: [0.62, 0.47, 0.33], tr: 0, mat: "Timber"},
  lift: {rgb: [0.46, 0.47, 0.52], tr: 0.25, mat: "Steel"},
  stair: {rgb: [0.66, 0.66, 0.64], tr: 0, mat: "Concrete C40"},
  office: {rgb: [0.96, 0.89, 0.62], tr: 0.7, mat: null},
  showroom: {rgb: [0.93, 0.7, 0.66], tr: 0.7, mat: null},
  passage: {rgb: [0.7, 0.83, 0.95], tr: 0.7, mat: null},
  refuge: {rgb: [0.73, 0.65, 0.86], tr: 0.6, mat: null},
  shaft: {rgb: [0.92, 0.76, 0.4], tr: 0.7, mat: null},
  services: {rgb: [0.8, 0.8, 0.84], tr: 0.75, mat: null},
  parking: {rgb: [0.8, 0.8, 0.8], tr: 0.6, mat: null},
  parking2w: {rgb: [0.72, 0.8, 0.92], tr: 0.6, mat: null},
  landscape: {rgb: [0.55, 0.72, 0.45], tr: 0, mat: "Soil and planting"},
  hardscape: {rgb: [0.82, 0.8, 0.76], tr: 0, mat: "Paving"},
  opening: {rgb: [1, 0, 1], tr: 0.9, mat: null},
};
const orient = (poly, ccw = true) => ((polyArea(poly) > 0) === ccw ? poly : poly.slice().reverse());
const R4 = (x0, y0, x1, y1) => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const RR = r => R4(r.x, r.y, r.x + r.W, r.y + r.D);
const rectOverlap = (a, b, pad = 0) => a.x < b.x + b.W + pad && b.x < a.x + a.W + pad && a.y < b.y + b.D + pad && b.y < a.y + a.D + pad;

function buildBIM(S, site) {
  if (!S || S.fail) return null;
  const p = S.p, fr = S.fr, U = fr.u, Nn = fr.n, W = q => fr.toW(q);
  const els = []; let idc = 0;
  const add = o => { o.id = ++idc; els.push(o); return o; };
  const V = (loc, z0, h, holes) => ({prof: orient(loc.map(W)), holes: holes && holes.length ? holes.map(hl => orient(hl.map(W), false)) : null, o: [0, 0, z0], ax: [0, 0, 1], rx: [1, 0, 0], h});
  const dirW = v => [v[0] * U[0] + v[1] * Nn[0], v[0] * U[1] + v[1] * Nn[1], 0];
  const segRect = (a, b, t) => { const dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, nx = -dy / L * t / 2, ny = dx / L * t / 2; return [[a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny], [a[0] + nx, a[1] + ny]]; };
  const mw = p.moduleW, P = S.park;

  // ---- storeys
  const st = []; let acc = 0; const bEl = [];
  for (let k = 0; k < P.nB; k++) { acc += P.bHeights[k]; bEl.push(-acc); }
  for (let k = P.nB - 1; k >= 0; k--) st.push({name: "B" + (k + 1), elev: bEl[k], ftf: P.bHeights[k], kind: "basement", b: k, t: 0.3});
  S.fl.forEach((f, i) => {
    st.push({name: f.no === 0 ? "Ground" : "Level " + String(f.no).padStart(2, "0"), elev: f.z, ftf: f.ftf, kind: f.kind, fi: i, t: f.kind === "tower" ? 0.2 : 0.25});
    if (S.skipZ !== null && p.skip === f.no) st.push({name: `Services ${String(f.no).padStart(2, "0")}-${String(f.no + 1).padStart(2, "0")}`, elev: S.skipZ, ftf: 2.1, kind: "skip", fi: i, t: 0.2});
  });
  const lastF = S.fl[S.fl.length - 1], roofZ = lastF.z + lastF.ftf;
  st.push({name: "Roof", elev: roofZ, ftf: 4.0, kind: "roof", fi: S.fl.length - 1, t: 0.2});
  st.forEach((s, i) => { s.hv = i < st.length - 1 ? st[i + 1].elev - st[i + 1].t - s.elev : s.ftf; });
  const plateOf = s => s.kind === "basement" ? null : (s.kind === "ground" || s.kind === "podium") ? S.pod : S.tiers[S.fl[s.fi].tier];
  const floorPlate = fi => S.fl[fi].kind === "tower" ? S.tiers[S.fl[fi].tier] : S.pod;
  const areaR = r => r.W * r.D;

  // ---- core layout (local)
  const C = S.core, X0 = C.x, Y0 = C.y, Wc = C.W, Dc = C.D;
  const stX0 = X0 + Wc - STAIR_L, m = Math.ceil(S.nL / 2), mB = S.nL - m;
  const lx0 = X0 + 0.3, lx1 = stX0 - 0.1, slot = (lx1 - lx0) / m, fy = Y0 + Dc / 2;
  const rowA = [fy - 4.1, fy - 1.5], rowB = [fy + 1.5, fy + 4.1];
  const shafts = [];
  for (let j = 0; j < m; j++) shafts.push(R4(lx0 + j * slot, rowA[0], lx0 + (j + 1) * slot, rowA[1]));
  for (let j = 0; j < mB; j++) shafts.push(R4(lx0 + j * slot, rowB[0], lx0 + (j + 1) * slot, rowB[1]));
  const ducts = [];
  if (rowA[0] - 0.2 - (Y0 + 0.3) > 0.4) ducts.push(R4(lx0, Y0 + 0.3, lx1, rowA[0] - 0.2));
  if (Y0 + Dc - 0.3 - (rowB[1] + 0.2) > 0.4) ducts.push(R4(lx0, rowB[1] + 0.2, lx1, Y0 + Dc - 0.3));
  const tall = Dc > 10.8, stairTop = tall ? Y0 + 10.5 : Y0 + Dc;
  if (tall && Y0 + Dc - 0.3 - (Y0 + 10.6) > 0.4) ducts.push(R4(stX0 + 0.1, Y0 + 10.6, X0 + Wc - 0.3, Y0 + Dc - 0.3));
  const stairs = [0, 1].map(k => {
    const sy0 = Y0 + k * 5.25 + (k ? 0.1 : 0.3), sy1 = k ? stairTop - (tall ? 0.1 : 0.3) : Y0 + 5.15;
    const sx0 = stX0 + 0.1, sx1 = X0 + Wc - 0.3, xa = sx1 - 1.2;
    return {sx0, sx1, sy0, sy1, xa, hole: R4(sx0, sy0, xa, sy1)};
  });
  const coreHoles = [...shafts, ...ducts, ...stairs.map(s => s.hole)];
  const coreRect = {x: X0, y: Y0, W: Wc, D: Dc};

  // Door in a host wall: an opening element that voids the wall, and a door that fills it.
  function door(si, host, a, b, t, width, height, z0, name, op, style = "timber", layer = "interior") {
    const L = dist(a, b), e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    const c0 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const p0 = [c0[0] - e[0] * width / 2, c0[1] - e[1] * width / 2], p1 = [c0[0] + e[0] * width / 2, c0[1] + e[1] * width / 2];
    const open = add({cls: "IfcOpeningElement", pdt: "OPENING", name: name + " opening", storey: si, style: "opening", layer: "openings", host: host.id, solids: [V(segRect(p0, p1, t + 0.2), z0, height)]});
    add({cls: "IfcDoor", name, storey: si, style, layer, fills: open.id, dw: width, dh: height, op, solids: [V(segRect(p0, p1, 0.06), z0, height)]});
  }
  // Wall along a\u2192b with doors at given centre offsets (metres from a).
  function wallWithDoors(si, a, b, t, z0, h, attrs, doors) {
    const w = add({cls: "IfcWall", storey: si, solids: [V(segRect(a, b, t), z0, h)], ...attrs});
    const L = dist(a, b), e = [(b[0] - a[0]) / L, (b[1] - a[1]) / L];
    (doors || []).forEach(d => {
      const c0 = [a[0] + e[0] * d.at, a[1] + e[1] * d.at];
      door(si, w, [c0[0] - e[0] * d.w / 2, c0[1] - e[1] * d.w / 2], [c0[0] + e[0] * d.w / 2, c0[1] + e[1] * d.w / 2], t, d.w, d.h || 2.1, z0, d.name, d.op || "SINGLE_SWING_LEFT", d.style, d.layer);
    });
    return w;
  }

  // ---- core walls, lift doors, stairs
  function coreFit(si, s) {
    const z0 = s.elev, h = s.hv, sh = {layer: "core", style: "concrete"};
    const tag = s.name;
    add({cls: "IfcWall", pdt: "SHEAR", name: `${tag} core wall S`, storey: si, solids: [V(R4(X0, Y0, X0 + Wc, Y0 + 0.3), z0, h)], ...sh, pset: "shear"});
    add({cls: "IfcWall", pdt: "SHEAR", name: `${tag} core wall N`, storey: si, solids: [V(R4(X0, Y0 + Dc - 0.3, X0 + Wc, Y0 + Dc), z0, h)], ...sh, pset: "shear"});
    add({cls: "IfcWall", pdt: "SHEAR", name: `${tag} core wall W1`, storey: si, solids: [V(R4(X0, Y0 + 0.3, X0 + 0.3, rowA[1]), z0, h)], ...sh, pset: "shear"});
    add({cls: "IfcWall", pdt: "SHEAR", name: `${tag} core wall W2`, storey: si, solids: [V(R4(X0, rowB[0], X0 + 0.3, Y0 + Dc - 0.3), z0, h)], ...sh, pset: "shear"});
    const ex = X0 + Wc - 0.15;
    wallWithDoors(si, [ex, Y0 + 0.3], [ex, Y0 + Dc - 0.3], 0.3, z0, h, {pdt: "SHEAR", name: `${tag} core wall E`, ...sh, pset: "shear"},
      stairs.map((q, k) => ({at: (q.sy0 + q.sy1) / 2 - (Y0 + 0.3), w: 1.2, name: `${tag} stair ${k + 1} fire door`, op: "SINGLE_SWING_RIGHT", style: "steel", layer: "core"})));
    const inner = {layer: "core", style: "concrete", pset: "internal"};
    add({cls: "IfcWall", pdt: "SOLIDWALL", name: `${tag} stair enclosure`, storey: si, solids: [V(R4(stX0 - 0.1, Y0 + 0.3, stX0 + 0.1, Y0 + Dc - 0.3), z0, h)], ...inner});
    add({cls: "IfcWall", pdt: "SOLIDWALL", name: `${tag} stair separation`, storey: si, solids: [V(R4(stX0 + 0.1, Y0 + 5.15, X0 + Wc - 0.3, Y0 + 5.35), z0, h)], ...inner});
    if (tall) add({cls: "IfcWall", pdt: "SOLIDWALL", name: `${tag} stair head wall`, storey: si, solids: [V(R4(stX0 + 0.1, Y0 + 10.4, X0 + Wc - 0.3, Y0 + 10.6), z0, h)], ...inner});
    add({cls: "IfcWall", pdt: "SHEAR", name: `${tag} lift shaft wall A`, storey: si, solids: [V(R4(lx0, rowA[0] - 0.2, lx1, rowA[0]), z0, h)], ...inner});
    if (mB > 0) add({cls: "IfcWall", pdt: "SHEAR", name: `${tag} lift shaft wall B`, storey: si, solids: [V(R4(lx0, rowB[1], lx1, rowB[1] + 0.2), z0, h)], ...inner});
    for (let j = 1; j < m; j++) add({cls: "IfcWall", pdt: "SOLIDWALL", name: `${tag} lift divider A${j}`, storey: si, solids: [V(R4(lx0 + j * slot - 0.1, rowA[0], lx0 + j * slot + 0.1, rowA[1]), z0, h)], ...inner});
    for (let j = 1; j <= Math.min(mB, m - 1); j++) add({cls: "IfcWall", pdt: "SOLIDWALL", name: `${tag} lift divider B${j}`, storey: si, solids: [V(R4(lx0 + j * slot - 0.1, rowB[0], lx0 + j * slot + 0.1, rowB[1]), z0, h)], ...inner});
    if (mB < m && mB > 0) add({cls: "IfcWall", pdt: "SOLIDWALL", name: `${tag} lift bank end B`, storey: si, solids: [V(R4(lx0 + mB * slot, rowB[0], lx1, rowB[1]), z0, h)], ...inner});
    // lift landing doors in the shaft fronts
    const liftDoors = n => [...Array(n)].map((_, j) => ({at: (j + 0.5) * slot, w: 1.1, name: `${tag} lift ${j + 1} landing door`, op: "DOUBLE_DOOR_SLIDING", style: "steel", layer: "core"}));
    wallWithDoors(si, [lx0, rowA[1] + 0.075], [lx0 + m * slot, rowA[1] + 0.075], 0.15, z0, h, {pdt: "SOLIDWALL", name: `${tag} lift front A`, ...inner}, liftDoors(m));
    if (mB > 0) wallWithDoors(si, [lx0, rowB[0] - 0.075], [lx0 + mB * slot, rowB[0] - 0.075], 0.15, z0, h, {pdt: "SOLIDWALL", name: `${tag} lift front B`, ...inner},
      liftDoors(mB).map((d, j) => ({...d, name: `${tag} lift ${m + j + 1} landing door`})));
    // spaces inside the core
    add({cls: "IfcSpace", pdt: "INTERNAL", name: `${tag} lift lobby`, longName: "Lift lobby", storey: si, style: "passage", layer: "spaces", solids: [V(R4(X0 + 0.3, rowA[1] + 0.15, lx1, rowB[0] - 0.15), z0, h)], props: {Use: "Lift lobby"}});
    ducts.forEach((d, k) => add({cls: "IfcSpace", pdt: "INTERNAL", name: `${tag} shaft ${k + 1}`, longName: "Service shaft", storey: si, style: "shaft", layer: "spaces", solids: [V(d, z0, h)], props: {Use: "Service shaft"}}));
    // stairs: dog-leg, two flights and a half landing
    if (s.kind !== "roof") stairs.forEach((q, k) => {
      const ftf = s.ftf, n = Math.max(2, Math.ceil((ftf / 2) / 0.175)), r = ftf / 2 / n;
      const g = Math.min(0.3, (q.xa - (q.sx0 + 1.3)) / n), xl = q.xa - n * g, fw = Math.min(1.8, (q.sy1 - q.sy0 - 0.3) / 2);
      const prof = [[0, 0]];
      for (let j = 0; j < n; j++) prof.push([j * g, (j + 1) * r], [(j + 1) * g, (j + 1) * r]);
      prof.push([n * g, n * r - 0.28], [0, -0.28]);
      const pr = orient(prof);
      const parent = add({cls: "IfcStair", pdt: "HALF_TURN_STAIR", name: `${tag} stair ${k + 1}`, storey: si, style: "stair", layer: "core", solids: null});
      const o1 = W([q.xa, q.sy0]), r1 = dirW([-1, 0]);
      add({cls: "IfcStairFlight", name: `${tag} stair ${k + 1} flight 1`, storey: si, style: "stair", layer: "core", parent: parent.id, nR: n, nT: n - 1, rh: r, tl: g,
        solids: [{prof: pr, holes: null, o: [o1[0], o1[1], s.elev], ax: [r1[1], -r1[0], 0], rx: r1, h: fw}]});
      const o2 = W([xl, q.sy1]), r2 = dirW([1, 0]);
      add({cls: "IfcStairFlight", name: `${tag} stair ${k + 1} flight 2`, storey: si, style: "stair", layer: "core", parent: parent.id, nR: n, nT: n - 1, rh: r, tl: g,
        solids: [{prof: pr, holes: null, o: [o2[0], o2[1], s.elev + ftf / 2], ax: [r2[1], -r2[0], 0], rx: r2, h: fw}]});
      add({cls: "IfcSlab", pdt: "LANDING", name: `${tag} stair ${k + 1} half landing`, storey: si, style: "stair", layer: "core", parent: parent.id, solids: [V(R4(q.sx0, q.sy0, xl, q.sy1), s.elev + ftf / 2 - 0.2, 0.2)]});
    });
  }

  // ---- columns
  function columns(si, s, R, cs, withInner) {
    const pts = [], z0 = s.elev, h = s.hv, e = 0.6;
    const line = (x0, y0, x1, y1, stp) => { const L = Math.hypot(x1 - x0, y1 - y0); const n = Math.max(1, Math.round(L / stp)); for (let i = 0; i <= n; i++) pts.push([x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n]); };
    const a0 = R.x + e, a1 = R.x + R.W - e, b0 = R.y + e, b1 = R.y + R.D - e, stp = 2 * mw;
    line(a0, b0, a1, b0, stp); line(a0, b1, a1, b1, stp); line(a0, b0, a0, b1, stp); line(a1, b0, a1, b1, stp);
    if (withInner) {
      const I = S.inner, sd = S.sd;
      if (sd.F) line(I.x, I.y - 0.45, I.x + I.W, I.y - 0.45, stp);
      if (sd.B) line(I.x, I.y + I.D + 0.45, I.x + I.W, I.y + I.D + 0.45, stp);
      if (sd.L) line(I.x - 0.45, I.y, I.x - 0.45, I.y + I.D, stp);
      if (sd.R) line(I.x + I.W + 0.45, I.y, I.x + I.W + 0.45, I.y + I.D, stp);
    }
    const seen = new Set();
    pts.forEach(q => {
      const key = q.map(v => Math.round(v * 5)).join(",");
      if (seen.has(key)) return; seen.add(key);
      if (rectOverlap({x: q[0] - cs / 2, y: q[1] - cs / 2, W: cs, D: cs}, coreRect, 0.2)) return;
      add({cls: "IfcColumn", pdt: "COLUMN", name: `${s.name} column ${seen.size}`, storey: si, style: "concrete", layer: "structure", pset: "column", solids: [V(R4(q[0] - cs / 2, q[1] - cs / 2, q[0] + cs / 2, q[1] + cs / 2), z0, h)]});
    });
  }

  // ---- units, partitions, corridor walls, doors and spaces for one occupied floor
  function fitOut(si, s, R, use, refugeArea) {
    const I = S.inner, sd = S.sd, c = p.corr, z0 = s.elev, h = s.hv, th = 0.15, tag = s.name.replace("Level ", "L");
    const dF = I.y - R.y, dB = R.y + R.D - (I.y + I.D), dL = I.x - R.x, dR = R.x + R.W - (I.x + I.W);
    const has = {F: dF >= 3, B: dB >= 3, L: dL >= 3, R: dR >= 3};
    const corr = {F: !!sd.F && c > 0, B: !!sd.B && c > 0, L: !!sd.L && c > 0, R: !!sd.R && c > 0};
    const strips = [];
    if (has.F) strips.push({side: "F", ax: "x", a0: R.x, a1: R.x + R.W, b0: R.y, b1: I.y, inner: I.y, cr: [I.x, I.x + I.W]});
    if (has.B) strips.push({side: "B", ax: "x", a0: R.x, a1: R.x + R.W, b0: I.y + I.D, b1: R.y + R.D, inner: I.y + I.D, cr: [I.x, I.x + I.W]});
    const yLo = has.F ? I.y : R.y, yHi = has.B ? I.y + I.D : R.y + R.D;
    if (has.L) strips.push({side: "L", ax: "y", a0: yLo, a1: yHi, b0: R.x, b1: I.x, inner: I.x, cr: [I.y, I.y + I.D]});
    if (has.R) strips.push({side: "R", ax: "y", a0: yLo, a1: yHi, b0: I.x + I.W, b1: R.x + R.W, inner: I.x + I.W, cr: [I.y, I.y + I.D]});
    const units = [];
    strips.forEach(sp => {
      const n = Math.max(1, Math.floor((sp.a1 - sp.a0) / mw));
      let seg = [...Array(n)].map((_, k) => [sp.a0 + k * mw, k === n - 1 ? sp.a1 : sp.a0 + (k + 1) * mw]);
      const ov = u => Math.max(0, Math.min(u[1], sp.cr[1]) - Math.max(u[0], sp.cr[0]));
      if (corr[sp.side]) {
        for (let guard = 0; guard < 50 && seg.length > 1; guard++) {
          const i = seg.findIndex(u => ov(u) < 1.2);
          if (i < 0) break;
          const j = i === 0 ? 1 : i === seg.length - 1 ? i - 1 : (ov(seg[i - 1]) >= ov(seg[i + 1]) ? i - 1 : i + 1);
          const lo = Math.min(i, j); seg.splice(lo, 2, [seg[lo][0], seg[lo + 1][1]]);
        }
      }
      sp.units = seg.map(u => ({sp, u, rect: sp.ax === "x" ? R4(u[0], sp.b0, u[1], sp.b1) : R4(sp.b0, u[0], sp.b1, u[1]), area: (u[1] - u[0]) * (sp.b1 - sp.b0), door: corr[sp.side] && ov(u) >= 1.2 ? (Math.max(u[0], sp.cr[0]) + Math.min(u[1], sp.cr[1])) / 2 : null}));
      units.push(...sp.units);
      // partitions between units
      seg.slice(0, -1).forEach((u, k) => {
        const x = u[1];
        const pts = sp.ax === "x" ? [[x, sp.b0], [x, sp.b1]] : [[sp.b0, x], [sp.b1, x]];
        add({cls: "IfcWall", pdt: "PARTITIONING", name: `${tag} partition ${sp.side}${k + 1}`, storey: si, style: "block", layer: "interior", pset: "partition", solids: [V(segRect(pts[0], pts[1], th), z0, h)]});
      });
    });
    // corner partitions between front/back strips and side strips
    const corner = (cond, a, b, nm) => cond && add({cls: "IfcWall", pdt: "PARTITIONING", name: `${tag} partition ${nm}`, storey: si, style: "block", layer: "interior", pset: "partition", solids: [V(segRect(a, b, th), z0, h)]});
    corner(has.F && has.L, [R.x, I.y], [I.x, I.y], "FL"); corner(has.F && has.R, [I.x + I.W, I.y], [R.x + R.W, I.y], "FR");
    corner(has.B && has.L, [R.x, I.y + I.D], [I.x, I.y + I.D], "BL"); corner(has.B && has.R, [I.x + I.W, I.y + I.D], [R.x + R.W, I.y + I.D], "BR");
    // refuge allocation: side strips first
    let need = refugeArea || 0; const refugeRanges = [];
    ["L", "R", "B", "F"].forEach(sn => strips.filter(sp => sp.side === sn).forEach(sp => sp.units.forEach(un => {
      if (need > 0) { un.refuge = true; need -= un.area; refugeRanges.push({side: sp.side, from: un.u[0], to: un.u[1]}); }
    })));
    // corridor walls with unit doors
    strips.forEach(sp => {
      if (!corr[sp.side]) return;
      const a = sp.ax === "x" ? [sp.cr[0], sp.inner] : [sp.inner, sp.cr[0]], b = sp.ax === "x" ? [sp.cr[1], sp.inner] : [sp.inner, sp.cr[1]];
      wallWithDoors(si, a, b, th, z0, h, {pdt: "PARTITIONING", name: `${tag} corridor wall ${sp.side}`, style: "block", layer: "interior", pset: "partition"},
        sp.units.filter(un => un.door !== null).map((un, k) => ({at: un.door - sp.cr[0], w: use === "Showroom" ? 1.5 : 1.0, name: `${tag} ${sp.side}${k + 1} entrance door`, op: use === "Showroom" ? "DOUBLE_DOOR_SINGLE_SWING" : "SINGLE_SWING_LEFT"})));
    });
    // unit spaces
    let k = 0;
    strips.forEach(sp => sp.units.forEach(un => {
      k++;
      const kind = un.refuge ? "Refuge area" : use;
      add({cls: "IfcSpace", pdt: "SPACE", name: `${tag}-${sp.side}${String(k).padStart(2, "0")}`, longName: kind, storey: si, style: un.refuge ? "refuge" : use === "Showroom" ? "showroom" : "office", layer: "spaces",
        solids: [V(un.rect, z0, h)], props: {Use: kind, GrossArea: un.area, Floor: s.name}});
    }));
    // passage spaces
    const ps = [];
    if (sd.F) ps.push(["F", R4(I.x, I.y, I.x + I.W, I.y + c)]);
    if (sd.B) ps.push(["B", R4(I.x, I.y + I.D - c, I.x + I.W, I.y + I.D)]);
    if (sd.L) ps.push(["L", R4(I.x, I.y + c * sd.F, I.x + c, I.y + I.D - c * sd.B)]);
    if (sd.R) ps.push(["R", R4(I.x + I.W - c, I.y + c * sd.F, I.x + I.W, I.y + I.D - c * sd.B)]);
    ps.forEach(([sn, rc]) => add({cls: "IfcSpace", pdt: "INTERNAL", name: `${tag} passage ${sn}`, longName: "Passage", storey: si, style: "passage", layer: "spaces", solids: [V(rc, z0, h)], props: {Use: "Passage"}}));
    return refugeRanges;
  }

  // ---- curtain wall on the four faces of a plate
  function facade(si, s, R, mode, openRanges) {
    const faces = [
      {side: "F", a: [R.x, R.y], e: [1, 0], n: [0, -1], len: R.W, touch: Math.abs(R.y - C.y) < 0.05, ax: "x"},
      {side: "R", a: [R.x + R.W, R.y], e: [0, 1], n: [1, 0], len: R.D, touch: Math.abs(R.x + R.W - (C.x + C.W)) < 0.05, ax: "y"},
      {side: "B", a: [R.x + R.W, R.y + R.D], e: [-1, 0], n: [0, 1], len: R.W, touch: Math.abs(R.y + R.D - (C.y + C.D)) < 0.05, ax: "x"},
      {side: "L", a: [R.x, R.y + R.D], e: [0, -1], n: [-1, 0], len: R.D, touch: Math.abs(R.x - C.x) < 0.05, ax: "y"},
    ];
    const pw = mode === "podium" ? mw : mw / 2, sp = mode === "podium" ? 1.0 : 0.9, z0 = s.elev, H = s.ftf;
    faces.forEach(f => {
      const pt = (t, o) => [f.a[0] + f.e[0] * t + f.n[0] * o, f.a[1] + f.e[1] * t + f.n[1] * o];
      const box = (t0, t1, o0, o1) => [pt(t0, o0), pt(t1, o0), pt(t1, o1), pt(t0, o1)];
      const n = Math.max(1, Math.round(f.len / pw)), step = f.len / n;
      const coreSpan = f.ax === "x" ? [C.x, C.x + C.W] : [C.y, C.y + C.D];
      const kindOf = i => {
        const mid = pt((i + 0.5) * step, 0), coord = f.ax === "x" ? mid[0] : mid[1];
        if (f.touch && coord > coreSpan[0] && coord < coreSpan[1]) return "core";
        if (openRanges && openRanges.some(r => r.side === f.side && coord > r.from && coord < r.to)) return "open";
        return mode === "skip" ? "louvre" : "glass";
      };
      const kinds = [...Array(n)].map((_, i) => kindOf(i));
      if (kinds.every(k => k === "core")) return;
      const cw = add({cls: "IfcCurtainWall", pdt: "NOTDEFINED", name: `${s.name} curtain wall ${f.side}`, storey: si, style: "alu", layer: "facade", solids: null});
      for (let i = 0; i <= n; i++) {
        const l = kinds[i - 1], r = kinds[i];
        if ((l === undefined || l === "core" || l === "open") && (r === undefined || r === "core" || r === "open")) continue;
        add({cls: "IfcMember", pdt: "MULLION", name: `${s.name} ${f.side} mullion ${i + 1}`, storey: si, style: "alu", layer: "facade", parent: cw.id, solids: [V(box(i * step - 0.04, i * step + 0.04, 0, 0.18), z0, H)]});
      }
      kinds.forEach((k, i) => {
        if (k === "glass") add({cls: "IfcPlate", pdt: "CURTAIN_PANEL", name: `${s.name} ${f.side} vision panel ${i + 1}`, storey: si, style: "glass", layer: "facade", parent: cw.id, solids: [V(box(i * step + 0.04, (i + 1) * step - 0.04, 0.08, 0.11), z0, H - sp)]});
        if (k === "louvre") add({cls: "IfcPlate", pdt: "CURTAIN_PANEL", name: `${s.name} ${f.side} louvre ${i + 1}`, storey: si, style: "louvre", layer: "facade", parent: cw.id, solids: [V(box(i * step + 0.04, (i + 1) * step - 0.04, 0.06, 0.12), z0, H)]});
      });
      // spandrels over runs of glass, guard rails over open refuge runs
      const runs = kind => { const out = []; let st0 = -1; kinds.forEach((k, i) => { if (k === kind && st0 < 0) st0 = i; if ((k !== kind || i === n - 1) && st0 >= 0) { out.push([st0, k === kind ? i : i - 1]); st0 = -1; } }); return out; };
      runs("glass").forEach(([i0, i1], j) => add({cls: "IfcPlate", pdt: "CURTAIN_PANEL", name: `${s.name} ${f.side} spandrel ${j + 1}`, storey: si, style: "spandrel", layer: "facade", parent: cw.id, solids: [V(box(i0 * step + 0.04, (i1 + 1) * step - 0.04, 0.08, 0.13), z0 + H - sp, sp)]}));
      runs("open").forEach(([i0, i1], j) => add({cls: "IfcRailing", pdt: "GUARDRAIL", name: `${s.name} ${f.side} refuge guard ${j + 1}`, storey: si, style: "glassRail", layer: "facade", solids: [V(box(i0 * step, (i1 + 1) * step, 0.05, 0.1), z0, 1.2)]}));
    });
  }

  // ---- edge protection where a slab extends beyond the plate above it (terraces, podium roof)
  function edgeGuard(si, s, slabR, plateR, cls, style, height, thick) {
    const faces = [
      {d: plateR.y - slabR.y, seg: [[slabR.x, slabR.y + thick / 2], [slabR.x + slabR.W, slabR.y + thick / 2]], nm: "F"},
      {d: slabR.y + slabR.D - (plateR.y + plateR.D), seg: [[slabR.x, slabR.y + slabR.D - thick / 2], [slabR.x + slabR.W, slabR.y + slabR.D - thick / 2]], nm: "B"},
      {d: plateR.x - slabR.x, seg: [[slabR.x + thick / 2, slabR.y], [slabR.x + thick / 2, slabR.y + slabR.D]], nm: "L"},
      {d: slabR.x + slabR.W - (plateR.x + plateR.W), seg: [[slabR.x + slabR.W - thick / 2, slabR.y], [slabR.x + slabR.W - thick / 2, slabR.y + slabR.D]], nm: "R"},
    ];
    faces.forEach(f => {
      if (plateR !== slabR && f.d < 0.3) return;
      add({cls, pdt: cls === "IfcWall" ? "PARAPET" : "GUARDRAIL", name: `${s.name} ${cls === "IfcWall" ? "parapet" : "terrace balustrade"} ${f.nm}`, storey: si, style, layer: "facade", solids: [V(segRect(f.seg[0], f.seg[1], thick), s.elev, height)]});
    });
  }

  // ---- parking layout in the basements
  const bsIn = S.bs.length ? inset(S.bs, S.bs.map(() => 0.5)) : [];
  const bsCol = S.bs.length ? inset(S.bs, S.bs.map(() => 1.0)) : [];
  const bxs = S.bs.map(q => q[0]), bys = S.bs.map(q => q[1]);
  const bMinX = Math.min(...bxs), bMaxX = Math.max(...bxs), bMinY = Math.min(...bys), bMaxY = Math.max(...bys);
  const ramp = S.ramp, keepOut = [{r: coreRect, pad: 1.0}].concat(ramp ? [{r: ramp, pad: 0.6}] : []);
  const bayCells = [];
  if (bsIn.length) for (let y = bMinY + 0.6; y + 5 <= bMaxY; y += 16) {
    [y, y + 11].forEach(yr => {
      if (yr + 5 > bMaxY) return;
      for (let x = bMinX + 0.6; x + 2.5 <= bMaxX; x += 2.5) {
        const r = {x, y: yr, W: 2.5, D: 5};
        if (!rectPts(r).every(q => insideConvex(q, bsIn))) continue;
        if (keepOut.some(k => rectOverlap(r, k.r, k.pad))) continue;
        bayCells.push(r);
      }
    });
  }
  let carsLeft = P.carsB, twLeft = P.twB; const carPer = p.carSys === "stack" ? 2 : 1, twPer = 6;
  const baysPlaced = {car: 0, cars: 0, tw: 0, twSlots: 0, spare: 0};

  // ---- walk the storeys
  const bsLocal = S.bs;
  st.forEach((s, si) => {
    const isB = s.kind === "basement", lowest = si === 0;
    // slab
    let outer, holes = [];
    if (isB) outer = bsLocal;
    else if (s.kind === "ground") outer = P.nB > 0 ? bsLocal : RR(S.pod);
    else if (s.kind === "podium") outer = RR(S.pod);
    else if (s.kind === "tower") { const cur = floorPlate(s.fi), prev = floorPlate(s.fi - 1); outer = RR(areaR(prev) > areaR(cur) ? prev : cur); }
    else outer = RR(floorPlate(s.fi));
    if (!lowest) holes = s.kind === "roof" ? stairs.map(q => q.hole) : coreHoles.slice();
    if (ramp && (s.kind === "ground" || (isB && !lowest))) { const rh = clipConvex(RR(ramp), inset(outer, outer.map(() => 0.05))); if (rh.length) holes.push(rh); }
    add({cls: "IfcSlab", pdt: s.kind === "roof" ? "ROOF" : lowest && isB ? "BASESLAB" : "FLOOR", name: `${s.name} slab`, storey: si, style: "concrete", layer: "structure", pset: "slab", solids: [V(outer, s.elev - s.t, s.t, holes)]});

    if (s.kind === "roof") {
      const top = floorPlate(s.fi);
      edgeGuard(si, s, top, top, "IfcWall", "concrete", 1.2, 0.2);
      ["S", "N"].forEach((nm, k) => add({cls: "IfcWall", pdt: "SHEAR", name: `Roof overrun wall ${nm}`, storey: si, style: "concrete", layer: "core", pset: "shear", solids: [V(k ? R4(X0, Y0 + Dc - 0.3, X0 + Wc, Y0 + Dc) : R4(X0, Y0, X0 + Wc, Y0 + 0.3), s.elev, 4.0)]}));
      ["W", "E"].forEach((nm, k) => add({cls: "IfcWall", pdt: "SHEAR", name: `Roof overrun wall ${nm}`, storey: si, style: "concrete", layer: "core", pset: "shear", solids: [V(k ? R4(X0 + Wc - 0.3, Y0 + 0.3, X0 + Wc, Y0 + Dc - 0.3) : R4(X0, Y0 + 0.3, X0 + 0.3, Y0 + Dc - 0.3), s.elev, 4.0)]}));
      add({cls: "IfcSlab", pdt: "ROOF", name: "Roof overrun slab", storey: si, style: "concrete", layer: "core", pset: "slab", solids: [V(RR(coreRect), s.elev + 4.0, 0.2)]});
      return;
    }

    coreFit(si, s);

    if (isB) {
      // retaining walls along the basement outline
      bsLocal.forEach((a, i) => {
        const b = bsLocal[(i + 1) % bsLocal.length], n = edgeNormal(a, b);
        add({cls: "IfcWall", pdt: "SOLIDWALL", name: `${s.name} retaining wall ${i + 1}`, storey: si, style: "concrete", layer: "structure", pset: "retaining", solids: [V([a, b, [b[0] + n[0] * 0.4, b[1] + n[1] * 0.4], [a[0] + n[0] * 0.4, a[1] + n[1] * 0.4]], s.elev, s.hv)]});
      });
      // column grid on the parking module
      let cn = 0;
      for (let y = bMinY + 0.6 + 16; y < bMaxY; y += 16) for (let x = bMinX + 0.6; x <= bMaxX; x += 7.5) {
        const r = {x: x - 0.4, y: y - 0.4, W: 0.8, D: 0.8};
        if (!rectPts(r).every(q => insideConvex(q, bsCol)) || keepOut.some(k => rectOverlap(r, k.r, 0.3))) continue;
        add({cls: "IfcColumn", pdt: "COLUMN", name: `${s.name} column ${++cn}`, storey: si, style: "concrete", layer: "structure", pset: "column", solids: [V(RR(r), s.elev, s.hv)]});
      }
      // parking bays, B1 downwards: cars first, then two-wheelers
      let bn = 0;
      bayCells.forEach(r => {
        let kind, style, label;
        if (carsLeft > 0) { kind = carPer === 2 ? "Stacked car bay (2 cars)" : "Car bay"; style = "parking"; carsLeft -= carPer; baysPlaced.car++; baysPlaced.cars += carPer; }
        else if (twLeft > 0) { kind = `Two-wheeler bay (${twPer})`; style = "parking2w"; twLeft -= twPer; baysPlaced.twSlots++; baysPlaced.tw += twPer; }
        else { kind = "Spare bay"; style = "parking"; baysPlaced.spare++; }
        label = `${s.name}-P${String(++bn).padStart(3, "0")}`;
        add({cls: "IfcSpace", pdt: "PARKING", name: label, longName: kind, storey: si, style, layer: "parking", solids: [V(RR(r), s.elev, 2.4)], props: {Use: kind, Level: s.name}});
      });
      // ramp from the level above down to this level; direction alternates so the flights scissor
      if (ramp) {
        const k = s.b, top = k === 0 ? 0 : bEl[k - 1], drop = top - s.elev, fwd = (k % 2 === 0) === ramp.fromLeft;
        const Lr = ramp.W, prof = orient([[0, 0], [Lr, -drop], [Lr, -drop - 0.3], [0, -0.3]]);
        const start = fwd ? [ramp.x, ramp.y + ramp.D - 0.25] : [ramp.x + ramp.W, ramp.y + 0.25];
        const o = W(start), rd = dirW(fwd ? [1, 0] : [-1, 0]);
        const parent = add({cls: "IfcRamp", pdt: "STRAIGHT_RUN_RAMP", name: `Ramp ${k === 0 ? "G" : "B" + k} to ${s.name}`, storey: si, style: "concrete", layer: "vertical", solids: null});
        add({cls: "IfcRampFlight", pdt: "STRAIGHT", name: `Ramp flight ${k === 0 ? "G" : "B" + k}-${s.name}`, storey: si, style: "concrete", layer: "vertical", parent: parent.id, solids: [{prof, holes: null, o: [o[0], o[1], top], ax: [rd[1], -rd[0], 0], rx: rd, h: ramp.D - 0.5}]});
        const hW = drop + (k === 0 ? 1.0 : 0);
        add({cls: "IfcWall", pdt: "SOLIDWALL", name: `Ramp wall ${s.name} a`, storey: si, style: "concrete", layer: "vertical", pset: "retaining", solids: [V(R4(ramp.x, ramp.y, ramp.x + ramp.W, ramp.y + 0.25), s.elev, hW)]});
        add({cls: "IfcWall", pdt: "SOLIDWALL", name: `Ramp wall ${s.name} b`, storey: si, style: "concrete", layer: "vertical", pset: "retaining", solids: [V(R4(ramp.x, ramp.y + ramp.D - 0.25, ramp.x + ramp.W, ramp.y + ramp.D), s.elev, hW)]});
      }
      return;
    }

    const R = plateOf(s), fi = s.fi, row = S.rows[fi];
    if (s.kind === "skip") {
      columns(si, s, R, 0.5, true);
      add({cls: "IfcSpace", pdt: "INTERNAL", name: s.name + " services zone", longName: "Services level", storey: si, style: "services", layer: "spaces", solids: [V(RR(R), s.elev, s.hv)], props: {Use: "Services level"}});
      facade(si, s, R, "skip", null);
      return;
    }
    const tier = s.kind === "tower" ? S.fl[fi].tier : -1;
    columns(si, s, R, tier < 0 ? 0.8 : [0.7, 0.6, 0.5, 0.5][Math.min(3, tier)], true);
    const refR = fitOut(si, s, R, s.kind === "tower" ? "Office" : "Showroom", row.refuge);
    facade(si, s, R, s.kind === "tower" ? "tower" : "podium", refR);
    if (s.kind === "tower") { const prev = floorPlate(fi - 1); if (areaR(prev) > areaR(R) + 1) edgeGuard(si, s, prev, R, "IfcRailing", "glassRail", 1.1, 0.08); }
  });

  // ---- lifts: one element per car, full travel from the lowest level to the roof
  const zLow = st[0].elev;
  shafts.forEach((sh, j) => {
    const [a, , c2] = sh;
    add({cls: "IfcTransportElement", pdt: "ELEVATOR", name: `Lift ${j + 1}`, storey: 0, style: "lift", layer: "core", props: {Use: "Passenger lift", Travel: roofZ - zLow}, solids: [V(R4(a[0] + 0.25, a[1] + 0.2, c2[0] - 0.25, c2[1] - 0.2), zLow, roofZ + 3.6 - zLow)]});
  });

  // ---- site: hardscape around the podium, common plot planting
  const gi = st.findIndex(s => s.kind === "ground");
  let hole = RR(S.pod);
  if (ramp && ramp.x >= S.pod.x - 1e-6 && ramp.x + ramp.W <= S.pod.x + S.pod.W + 1e-6 && Math.abs(ramp.y - (S.pod.y + S.pod.D)) < 1e-6) {
    const px0 = S.pod.x, px1 = S.pod.x + S.pod.W, py0 = S.pod.y, py1 = S.pod.y + S.pod.D, rx0 = ramp.x, rx1 = ramp.x + ramp.W, ry1 = ramp.y + ramp.D;
    hole = [[px0, py0], [px1, py0], [px1, py1], [rx1, py1], [rx1, ry1], [rx0, ry1], [rx0, py1], [px0, py1]].filter((q, i, arr) => dist(q, arr[(i + 1) % arr.length]) > 1e-6);
  }
  const siteIn = inset(S.L, S.L.map(() => 0.05));
  add({cls: "IfcGeographicElement", pdt: "TERRAIN", name: "Hardscape and drive", storey: gi, style: "hardscape", layer: "site", solids: [V(siteIn, -0.05, 0.05, [hole])]});
  if (S.cop.length) add({cls: "IfcGeographicElement", pdt: "TERRAIN", name: "Common plot planting", storey: gi, style: "landscape", layer: "site", props: {Use: "Common plot", Area: S.copA}, solids: [V(S.cop, 0, 0.3)]});

  const counts = {};
  els.forEach(e => { counts[e.cls] = (counts[e.cls] || 0) + 1; });
  return {storeys: st, elements: els, counts, parking: {...baysPlaced, carsRequired: P.carsB, twRequired: P.twB}, origin: W([0, 0]), u: U, n: Nn};
}

// ---------------------------------------------------------------- IFC4 writer
const B64 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz_$";
function writeIFC(model, meta) {
  const out = []; let n = 0;
  const E = s => { out.push(`#${++n}=${s};`); return `#${n}`; };
  const R = v => { let s = (Math.abs(v) < 5e-5 ? 0 : v).toFixed(4).replace(/0+$/, ""); if (s === "-0.") s = "0."; return s; };
  const Q = s => "'" + String(s).replace(/[^\x20-\x7E]/g, "-").replace(/\\/g, "\\\\").replace(/'/g, "''") + "'";
  const rnd = mulberry32(meta.seed || 1);
  const G = () => { let s = B64[Math.floor(rnd() * 4)]; for (let i = 0; i < 21; i++) s += B64[Math.floor(rnd() * 64)]; return Q(s); };

  const org = E(`IFCORGANIZATION($,${Q(meta.org)},$,$,$)`);
  const person = E(`IFCPERSON($,${Q(meta.author)},$,$,$,$,$,$)`);
  const po = E(`IFCPERSONANDORGANIZATION(${person},${org},$)`);
  const app = E(`IFCAPPLICATION(${org},'1.0','Tower Feasibility Engine','TFE')`);
  const oh = E(`IFCOWNERHISTORY(${po},${app},$,.ADDED.,$,$,$,${Math.floor(meta.time)})`);
  const dirs = {}, D = v => { const k = v.map(R).join(","); return dirs[k] || (dirs[k] = E(`IFCDIRECTION((${k}))`)); };
  const pls = {};
  const P3 = o => E(`IFCCARTESIANPOINT((${o.map(R).join(",")}))`);
  const A3e = (o, ax, rx) => { const k = [...o, ...ax, ...rx].map(R).join(","); return pls[k] || (pls[k] = E(`IFCAXIS2PLACEMENT3D(${P3(o)},${D(ax)},${D(rx)})`)); };
  const origin = A3e([0, 0, 0], [0, 0, 1], [1, 0, 0]);
  const ctx = E(`IFCGEOMETRICREPRESENTATIONCONTEXT($,'Model',3,1.E-05,${origin},$)`);
  const body = E(`IFCGEOMETRICREPRESENTATIONSUBCONTEXT('Body','Model',*,*,*,*,${ctx},$,.MODEL_VIEW.,$)`);
  const un = [E(`IFCSIUNIT(*,.LENGTHUNIT.,$,.METRE.)`), E(`IFCSIUNIT(*,.AREAUNIT.,$,.SQUARE_METRE.)`), E(`IFCSIUNIT(*,.VOLUMEUNIT.,$,.CUBIC_METRE.)`), E(`IFCSIUNIT(*,.PLANEANGLEUNIT.,$,.RADIAN.)`)];
  const units = E(`IFCUNITASSIGNMENT((${un.join(",")}))`);
  const project = E(`IFCPROJECT(${G()},${oh},${Q(meta.project)},$,$,$,$,(${ctx}),${units})`);
  const sitePl = E(`IFCLOCALPLACEMENT($,${origin})`);
  const site = E(`IFCSITE(${G()},${oh},'Site',$,$,${sitePl},$,${Q(meta.siteName)},.ELEMENT.,$,$,0.,$,$)`);
  const bPl = E(`IFCLOCALPLACEMENT(${sitePl},${origin})`);
  const bld = E(`IFCBUILDING(${G()},${oh},${Q(meta.building)},$,$,${bPl},$,$,.ELEMENT.,0.,0.,$)`);
  E(`IFCRELAGGREGATES(${G()},${oh},$,$,${project},(${site}))`);
  E(`IFCRELAGGREGATES(${G()},${oh},$,$,${site},(${bld}))`);
  const stEnt = [], stPl = [];
  model.storeys.forEach(s => {
    const pl = E(`IFCLOCALPLACEMENT(${bPl},${A3e([0, 0, s.elev], [0, 0, 1], [1, 0, 0])})`);
    stEnt.push(E(`IFCBUILDINGSTOREY(${G()},${oh},${Q(s.name)},$,$,${pl},$,$,.ELEMENT.,${R(s.elev)})`));
    stPl.push(E(`IFCLOCALPLACEMENT(${pl},${origin})`));
  });
  E(`IFCRELAGGREGATES(${G()},${oh},$,$,${bld},(${stEnt.join(",")}))`);

  const styleEnt = {};
  Object.entries(STYLES).forEach(([k, v]) => {
    const col = E(`IFCCOLOURRGB($,${v.rgb.map(R).join(",")})`);
    const rend = E(`IFCSURFACESTYLERENDERING(${col},${R(v.tr)},$,$,$,$,$,$,.NOTDEFINED.)`);
    styleEnt[k] = E(`IFCSURFACESTYLE(${Q(k)},.BOTH.,(${rend}))`);
  });
  const zDir = D([0, 0, 1]);
  const polyline = poly => E(`IFCPOLYLINE((${[...poly, poly[0]].map(q => E(`IFCCARTESIANPOINT((${R(q[0])},${R(q[1])}))`)).join(",")}))`);
  const solidEnt = (sol, elev) => {
    const prof = sol.holes ? E(`IFCARBITRARYPROFILEDEFWITHVOIDS(.AREA.,$,${polyline(sol.prof)},(${sol.holes.map(polyline).join(",")}))`) : E(`IFCARBITRARYCLOSEDPROFILEDEF(.AREA.,$,${polyline(sol.prof)})`);
    return E(`IFCEXTRUDEDAREASOLID(${prof},${A3e([sol.o[0], sol.o[1], sol.o[2] - elev], sol.ax, sol.rx)},${zDir},${R(sol.h)})`);
  };

  const ent = {};
  model.elements.forEach(el => {
    const s = model.storeys[el.storey];
    let rep = "$";
    if (el.solids && el.solids.length) {
      const items = el.solids.map(sol => solidEnt(sol, s.elev));
      items.forEach(it => E(`IFCSTYLEDITEM(${it},(${styleEnt[el.style]}),$)`));
      const sr = E(`IFCSHAPEREPRESENTATION(${body},'Body','SweptSolid',(${items.join(",")}))`);
      rep = E(`IFCPRODUCTDEFINITIONSHAPE($,$,(${sr}))`);
    }
    const head = `${G()},${oh},${Q(el.name)},$,${el.longName ? Q(el.longName) : "$"},${stPl[el.storey]},${rep}`;
    let line;
    if (el.cls === "IfcSpace") line = `IFCSPACE(${head},${Q(el.longName || el.name)},.ELEMENT.,.${el.pdt || "SPACE"}.,$)`;
    else if (el.cls === "IfcDoor") line = `IFCDOOR(${head},$,${R(el.dh)},${R(el.dw)},.DOOR.,.${el.op || "SINGLE_SWING_LEFT"}.,$)`;
    else if (el.cls === "IfcStairFlight") line = `IFCSTAIRFLIGHT(${head},$,${el.nR},${el.nT},${R(el.rh)},${R(el.tl)},.STRAIGHT.)`;
    else line = `${el.cls.toUpperCase()}(${head},$,.${el.pdt || "NOTDEFINED"}.)`;
    ent[el.id] = E(line);
  });

  // spatial containment, decomposition, voids and fills
  const byStorey = model.storeys.map(() => []), spaces = model.storeys.map(() => []), kids = {};
  model.elements.forEach(el => {
    if (el.cls === "IfcOpeningElement") return;
    if (el.cls === "IfcSpace") { spaces[el.storey].push(ent[el.id]); return; }
    if (el.parent) { (kids[el.parent] = kids[el.parent] || []).push(ent[el.id]); return; }
    byStorey[el.storey].push(ent[el.id]);
  });
  byStorey.forEach((list, i) => list.length && E(`IFCRELCONTAINEDINSPATIALSTRUCTURE(${G()},${oh},$,$,(${list.join(",")}),${stEnt[i]})`));
  spaces.forEach((list, i) => list.length && E(`IFCRELAGGREGATES(${G()},${oh},$,$,${stEnt[i]},(${list.join(",")}))`));
  Object.entries(kids).forEach(([pid, list]) => E(`IFCRELAGGREGATES(${G()},${oh},$,$,${ent[pid]},(${list.join(",")}))`));
  model.elements.forEach(el => {
    if (el.cls === "IfcOpeningElement") E(`IFCRELVOIDSELEMENT(${G()},${oh},$,$,${ent[el.host]},${ent[el.id]})`);
    if (el.cls === "IfcDoor" && el.fills) E(`IFCRELFILLSELEMENT(${G()},${oh},$,$,${ent[el.fills]},${ent[el.id]})`);
  });

  // materials
  const byMat = {};
  model.elements.forEach(el => {
    const m = STYLES[el.style] && STYLES[el.style].mat;
    if (!m || !el.solids || el.cls === "IfcSpace" || el.cls === "IfcOpeningElement") return;
    (byMat[m] = byMat[m] || []).push(ent[el.id]);
  });
  Object.entries(byMat).forEach(([m, list]) => { const me = E(`IFCMATERIAL(${Q(m)},$,$)`); E(`IFCRELASSOCIATESMATERIAL(${G()},${oh},$,$,(${list.join(",")}),${me})`); });

  // property sets: shared ones for element families, one per space
  const val = v => typeof v === "number" ? (Number.isInteger(v) ? `IFCINTEGER(${v})` : `IFCREAL(${R(v)})`) : typeof v === "boolean" ? `IFCBOOLEAN(.${v ? "T" : "F"}.)` : `IFCLABEL(${Q(v)})`;
  const pset = (name, props, objs) => {
    if (!objs.length || !Object.keys(props).length) return;
    const ps = Object.entries(props).map(([k, v]) => E(`IFCPROPERTYSINGLEVALUE(${Q(k)},$,${val(v)},$)`));
    const set = E(`IFCPROPERTYSET(${G()},${oh},${Q(name)},$,(${ps.join(",")}))`);
    E(`IFCRELDEFINESBYPROPERTIES(${G()},${oh},$,$,(${objs.join(",")}),${set})`);
  };
  const fam = k => model.elements.filter(e => e.pset === k).map(e => ent[e.id]);
  pset("Pset_WallCommon", {LoadBearing: true, IsExternal: false, Reference: "Core shear wall"}, fam("shear"));
  pset("Pset_WallCommon", {LoadBearing: false, IsExternal: false, Reference: "Core internal wall"}, fam("internal"));
  pset("Pset_WallCommon", {LoadBearing: false, IsExternal: false, Reference: "Blockwork partition"}, fam("partition"));
  pset("Pset_WallCommon", {LoadBearing: true, IsExternal: true, Reference: "Retaining wall"}, fam("retaining"));
  pset("Pset_ColumnCommon", {LoadBearing: true, Reference: "RC column"}, fam("column"));
  pset("Pset_SlabCommon", {LoadBearing: true, Reference: "RC flat slab"}, fam("slab"));
  model.elements.forEach(el => { if (el.props) pset("ONO_Feasibility", el.props, [ent[el.id]]); });
  pset("ONO_Scheme", meta.schemeProps || {}, [bld]);

  const ts = new Date(meta.time * 1000).toISOString().slice(0, 19);
  return [
    "ISO-10303-21;", "HEADER;",
    "FILE_DESCRIPTION(('ViewDefinition [ReferenceView_V1.2]'),'2;1');",
    `FILE_NAME(${Q(meta.fileName)},'${ts}',(${Q(meta.author)}),(${Q(meta.org)}),'Tower Feasibility Engine','Tower Feasibility Engine','');`,
    "FILE_SCHEMA(('IFC4'));", "ENDSEC;", "DATA;", ...out, "ENDSEC;", "END-ISO-10303-21;", "",
  ].join("\n");
}

root.Engine = {polyArea, dist, rectPts, clipHP, edgeNormal, inset, clipConvex, insideConvex, isConvex, placeRect, frame, segDist, mulberry32, hashStr, fmt, pct,
  referenceSite, REF, DEFAULTS, build, generate, validate, unitCount, buildBIM, writeIFC, STYLES, STAIR_L};
})(typeof window !== "undefined" ? window : globalThis);
