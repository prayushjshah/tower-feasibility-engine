// Golden tests for the engine: run with `npm test` (Node 18+, no dependencies).
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const read = rel => fs.readFileSync(new URL(rel, import.meta.url), "utf8");
const ctx = {};
vm.runInNewContext(read("../src/engine.js"), ctx);
const E = ctx.Engine;
// engine objects come from a separate vm realm, so compare them as JSON rather than by prototype
const hardFails = S => JSON.stringify(S.checks.filter(c => c.hard && c.status === "fail").map(c => c.label));

test("reference scheme reproduces the consultant's study from the rules alone", () => {
  const site = E.referenceSite(), S = E.build(site, {...E.DEFAULTS});
  assert.equal(Math.round(S.A), 6753, "plot area");
  assert.equal(S.fl.length - 1, 29, "G+29");
  assert.ok(Math.abs(S.H - 112.6) < 1e-6, `height ${S.H}`);
  const fsi = S.FSI / S.A;
  assert.ok(fsi >= 5.3 && fsi <= 5.5, `FSI ${fsi} within 5.40 ± 0.10`);
  assert.equal(JSON.stringify(S.ref.map(i => S.rows[i].label)), JSON.stringify(["06", "10", "14", "18", "22", "26"]), "refuge floors");
  assert.ok(S.refuge >= 0.04 * S.FSI, "refuge at least 4% of FSI");
  assert.equal(S.park.req, Math.ceil(0.55 * S.FSI / 32), "car parks required = 55% of FSI / 32");
  assert.equal(hardFails(S), "[]", "no hard rule fails");
});

test("every hard rule passes on differently shaped plots", () => {
  const roles = pts => {
    const L = pts.map((a, i) => E.dist(a, pts[(i + 1) % pts.length]));
    const r = pts.map(() => "neighbour"), pi = L.indexOf(Math.max(...L));
    r[pi] = "prime";
    const prev = (pi - 1 + pts.length) % pts.length, next = (pi + 1) % pts.length;
    r[L[prev] >= L[next] ? prev : next] = "secondary";
    return r;
  };
  const plots = [
    [[0, 0], [78, 0], [86, 48], [62, 76], [0, 68]],
    [[0, 0], [95, 0], [100, 55], [70, 82], [0, 74]],
    [[0, 0], [100, 0], [104, 70], [0, 78]],
    [[0, 0], [110, 0], [110, 64], [0, 72]],
    [[0, 0], [96, 0], [104, 62], [60, 92], [0, 80]],
    [[0, 0], [62, 0], [62, 118], [0, 118]],
  ];
  for (const pts of plots) {
    const S = E.build({pts, roles: roles(pts), names: {}}, {...E.DEFAULTS});
    assert.ok(!S.fail, S.fail);
    assert.equal(hardFails(S), "[]", `plot ${JSON.stringify(pts)}`);
  }
});

test("generation is deterministic", () => {
  const a = E.build(E.referenceSite(), {...E.DEFAULTS}), b = E.build(E.referenceSite(), {...E.DEFAULTS});
  assert.equal(JSON.stringify(a.rows), JSON.stringify(b.rows));
  const meta = {seed: 7, org: "o", author: "a", time: 1791500000, project: "p", siteName: "s", building: "b", fileName: "f.ifc", schemeProps: {FSI: 5.4}};
  assert.equal(E.writeIFC(E.buildBIM(a, E.referenceSite()), meta), E.writeIFC(E.buildBIM(b, E.referenceSite()), meta));
});

test("BIM model and IFC4 file are well formed", () => {
  const site = E.referenceSite(), S = E.build(site, {...E.DEFAULTS}), M = E.buildBIM(S, site);
  assert.ok(M.elements.length > 5000, `${M.elements.length} elements`);
  for (const cls of ["IfcWall", "IfcSlab", "IfcColumn", "IfcDoor", "IfcStairFlight", "IfcCurtainWall", "IfcSpace", "IfcTransportElement"])
    assert.ok(M.counts[cls] > 0, `has ${cls}`);
  assert.ok(M.parking.cars >= M.parking.carsRequired && M.parking.tw >= M.parking.twRequired, "basement bays cover the requirement");
  const ifc = E.writeIFC(M, {seed: 1, org: "o", author: "a", time: 1791500000, project: "p", siteName: "s", building: "b", fileName: "t.ifc", schemeProps: {FSI: 5.4}});
  assert.match(ifc, /^ISO-10303-21;/);
  assert.match(ifc, /FILE_SCHEMA\(\('IFC4'\)\);/);
  assert.ok(/END-ISO-10303-21;\s*$/.test(ifc));
  assert.equal((ifc.match(/=IFCBUILDINGSTOREY\(/g) || []).length, M.storeys.length);
  assert.ok(!/[^\x00-\x7f]/.test(ifc), "IFC is pure ASCII");
});

test("the built site carries the current engine", () => {
  assert.equal(read("../site/engine.js"), read("../src/engine.js"), "run `npm run build` after editing src/engine.js");
});
