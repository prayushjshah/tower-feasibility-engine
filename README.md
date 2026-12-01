# Tower Feasibility Engine

Generative feasibility for commercial towers. Load a plot, set the planning rules, and the engine generates a compliant podium-and-tower scheme. Its output:

<!-- demo-gif:start -->
<p align="center">
  <img src="docs/demo.gif" alt="Tower Feasibility Engine: loading a DXF plot, changing margins and FSI regenerates the podium-and-tower BIM model and KPIs, ending on the section and floor-wise area schedule" width="100%">
</p>
<!-- demo-gif:end -->

- a floor-wise area statement,
- refuge floors,
- parking,
- a detailed BIM model, which you can cut into plans and sections and export as IFC4 for Revit or ArchiCAD.

Everything runs in the browser. There is no server and no upload.

**ON·O Urbantech, Ahmedabad.** The engine was reverse-engineered from a completed G+29 feasibility study. Client and plot names are withheld throughout.

| | |
|---|---|
| Live site (Netlify, team-protected) | https://tower-feasibility-engine.netlify.app |
| GitHub Pages | `https://<user>.github.io/tower-feasibility-engine/` once Pages is enabled (see below) |
| Current release | `v1.0.0` |

## What it does

| Area | Detail |
|---|---|
| Rules engine | FSI with ±0.10 tolerance; margins by road role; common plot; refuge at 4% of FSI, first near 24 m, then about every 15 m; parking at 55% of FSI ÷ 32 m², 10% at grade, up to 40% as two-wheelers at 2.5 : 1 |
| FSI solver | Fixes the floor count, then solves unit depth tier by tier until the scheme lands on the permitted FSI |
| Validation | Every hard and soft rule is checked on each change, with the measured value stated |
| Explorer | Latin-hypercube sweep of hundreds of variants, Pareto front on any two metrics, linear fit, parameter ranges on the front |
| BIM model | Walls, slabs with shaft openings, columns, dog-leg stairs, lifts, curtain walls (mullions, glass, spandrels), doors in real openings, spaces for units, passages, shafts and parking bays, ramps, site |
| Cuts | Plan cut at any storey, section cut across or along the frontage, both also live in 3D |
| IFC export | IFC4 Reference View: storeys, materials, property sets. The reference model has 0 schema errors and 8,739 of 8,739 valid geometries (IfcOpenShell) |
| DXF import | Picks the closed boundary polyline; plot edges are tagged as prime road, secondary road or neighbour |

Calibration against the reference study:

| Measure | Study | Engine |
|---|---|---|
| Floors | G+29 | G+29 |
| Height | 112.60 m | 112.60 m |
| FSI | 5.406 | 5.390 |
| Refuge floors | 6, 10, 14, 18, 22, 26 | same |
| Car parks required | 628 | 626 |

## Repository layout

```
src/
  engine.js        generator, BIM element model and IFC4 writer (no DOM; also runs in Node)
  app.html         the live tool (page body, the format the Claude artifact viewer uses)
  landing.html     investor landing page
docs/
  method.md        the full specification: observations, inferred rules, algorithm, UX, roadmap
tools/
  build_site.py    builds ./site from src/ and docs/
  validate_ifc.py  schema + geometry validation of an IFC file (IfcOpenShell)
  set_author.sh    one-time: replace the placeholder commit author before the first push
tests/
  engine.test.mjs  golden tests: reference calibration, six plot shapes, determinism, IFC structure
site/              GENERATED and committed: what GitHub Pages and Netlify serve
.github/workflows/
  ci.yml           tests, build, IFC validation on main, develop and pull requests
  pages.yml        deploys ./site to GitHub Pages on every push to main
netlify.toml       Netlify config (publishes ./site, no build step)
```

`site/` is committed on purpose. The product works straight from the repository with no build server.

## Run it locally

```bash
npm run serve
```

Then open http://localhost:8080. Any static server pointed at `site/` works.

## Develop

Prerequisites: Node 18+ and Python 3.10+.

```bash
pip install -r requirements.txt
```

1. Edit `src/engine.js`, `src/app.html`, `src/landing.html` or `docs/method.md`.
2. Rebuild the site:

   ```bash
   npm run build
   ```

3. Run the tests. They also fail if `site/engine.js` is out of date:

   ```bash
   npm test
   ```

4. Optional: validate the sample IFC.

   ```bash
   npm run validate:ifc
   ```

Commit the source change and the rebuilt `site/` together.

## Branching

| Branch | Purpose |
|---|---|
| `main` | Production. Always deployable; every push publishes to GitHub Pages. Releases are tagged `vX.Y.Z` here. |
| `develop` | Integration. Feature branches merge here first; CI runs on every push. |
| `feature/<name>` | One change each, branched from `develop`, merged back by pull request. |
| `hotfix/<name>` | Urgent fix branched from `main`, merged into both `main` and `develop`. |

To release, merge `develop` into `main`, tag it, and push:

```bash
git checkout main
git merge --no-ff develop
git tag v1.1.0
git push origin main --tags
```

## First push to GitHub

1. Replace the placeholder author on all commits. Your noreply address is at github.com/settings/emails.

   ```bash
   sh tools/set_author.sh "Prayush Shah" "<id>+<username>@users.noreply.github.com"
   ```

2. Create an empty repository on GitHub (no README), then push:

   ```bash
   git remote add origin https://github.com/<username>/tower-feasibility-engine.git
   git push -u origin main develop --tags
   ```

3. In the repository go to Settings › Pages › Build and deployment, and set Source to **GitHub Actions**. The next push to `main`, or a manual run of "Deploy site to GitHub Pages", publishes the site.

For Netlify, import the repository in Netlify. `netlify.toml` already points it at `site/`.

## Licence

No licence is granted: all rights reserved, ON·O Urbantech. Add a `LICENSE` file before making the repository public if you want others to reuse the code.
