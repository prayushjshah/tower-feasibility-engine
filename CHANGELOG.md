# Changelog

## v1.0.0 (2026-11-30)

First release.

- Deterministic generator for the podium-and-tower typology, calibrated on a completed G+29 feasibility study. It reproduces the study's floor count, height and refuge floors, and lands within the FSI tolerance.
- Rules confirmed by the project team:
  - FSI ±0.10
  - ducts and shafts outside FSI
  - refuge at 4% of FSI, first near 24 m, then about every 15 m
  - parking at 55% of FSI ÷ 32 m², 10% at grade, up to 40% as two-wheelers at 2.5 : 1
- Common plot placement tries every corner and strip shape, so it stays clear of the podium and ramp.
- BIM element model and IFC4 writer, validated with IfcOpenShell: 0 schema errors and every geometry valid.
- Browser app: site plan, 3D model with plan and section cuts, section and area schedule, variant explorer with Pareto front, DXF import, IFC export.
- Investor landing page and methodology page.
- Golden tests and CI. Deployment to GitHub Pages and Netlify.
