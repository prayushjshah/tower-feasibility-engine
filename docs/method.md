# Parametric Commercial-Building Generator
### Reverse-engineered from *a completed G+29 feasibility study* (ONÈO Urbantech, 13 Aug 2026)

Source: the reference study, 38 slides. All drawings are raster images, so every dimension below was read off the plans and cross-checked against the area tables in the reference study's text layer.

**Evidence tags used throughout**

| Tag | Meaning |
|---|---|
| **[O]** | Observed: stated or measurable in the reference study |
| **[I]** | Inferred: a likely assumption behind a design move |
| **[R]** | Rule: can be encoded in the generator |
| **[U]** | Unknown: can't be established from the reference study; the note says what's needed |

---

## 1. Executive summary

The reference scheme is a **G+29 office tower on a 3-floor showroom podium over 4 basements**, on a 6,753 m² corner plot at FSI 5.40. When you strip away its appearance, the proposal is the output of a short, clear chain of decisions:

1. **Margins set the envelope.** 12 m on all sides because the building exceeds 70 m [O].
2. **The ground plane is a one-way loop.** You enter from the 30 m road, drop off at the core, and exit to the ring-road service road. A 12 m / 6 m / 3 m drive ring fills the margins, and the common plot (10.56%) takes the leftover corner furthest from both roads [O/I].
3. **A fixed core stack is placed at the back of the plate**, away from the prime frontage. It holds 10 lifts, 2 stairs and large duct rooms, and it never changes from basement 4 to level 29 [O].
4. **The plate is built from a single module.** Units are 5.0 m wide, with depths of 14.0 m, then 11.9 m, then 9.45 m, arranged around a 2.7 m passage [O].
5. **The height is fixed first, and plate depth is then tuned so total FSI lands on the permitted figure.** The tower steps in three 9-floor tiers. Each step removes office depth but keeps the core, corridor, module and plate length fixed [O measured, I intent].
6. **Refuge floors** go on the floor nearest 24 m, then the floor nearest each +15 m step. Total refuge area must be at least 4% of FSI. There's a 2.1 m skip floor at mid-height. **Car parking** is required at 55% of FSI area ÷ 32 m² per car. Up to 40% of it can be two-wheelers, at 2.5 two-wheelers per car. 10% sits at grade and the rest below ground in stackers, across a basement that sits 3 m off the plot boundary [O + confirmed rules].

That gives the generator its central idea: **treat the building as a fixed vertical spine (core + shafts) with a variable-depth "leasable skin" of fixed-width modules, stacked in tiers, calibrated to exhaust FSI within the envelope.** Everything else (drive loop, ramp, common plot, parking, refuge) is a site-plan solver that runs before the tower solver and constrains it.

The biggest single lever in the reference is that **~491 m² of "services & ducts" per floor (25–33% of the gross plate) sits outside FSI.** Ducts are never counted in FSI **[confirmed]**, so the generator should size shafts properly rather than squeeze them. The FSI-exempt set (ducts, refuge, terrace, skip floor) is a default rule-set entry, so other jurisdictions can override it.

**Confirmed rules (from the project team, 30 Sep 2026)** — these replace the earlier inferences:

| Rule | Value | Check against reference |
|---|---|---|
| Plot area | 6,753.00 m² | – |
| Ducts / services | never counted in FSI | ✓ matches the area-statement identity |
| Building height | 112.60 m (per section) | Σ floor heights + skip = 111.90 m; the 0.70 m difference is carried as `h_allowance` |
| Refuge area | Σ refuge ≥ 4% of FSI area, whole building (no floor-by-floor check) | 1,514.48 ≥ 1,460.37 ✓ (4.15%) |
| Refuge placement | first ≈ 24 m, then ideally every 15 m | floors 6, 10, 14, 18, 22, 26 reproduced exactly (see §6.8) |
| Car parking required | ⌈0.55 × FSI area / 32⌉ | ⌈627.5⌉ = **628** required; 721 provided (+93) ✓ |
| Two-wheeler substitution | up to 40% of required car parks may be two-wheelers, at 2.5 two-wheelers = 1 car | min real cars = 628 − 251 = **377**; 721 provided ✓ |
| Ground-floor share | 10% of required car-equivalents at grade (same 40% substitution cap) | 63 required; 45 cars + min(76/2.5, 0.4 × 63) = 45 + 25.2 = **70.2 ✓** |
| Basement 04 height | 3.90 m | basement depth = 5.4 + 4.5 + 4.5 + 3.9 = **18.30 m** |
| FSI tolerance | ±0.10 FSI accepted (5.30–5.50 → 35,790.9–37,141.5 m²) | 5.406 ✓, so the 43.04 m² overage is within tolerance |
| Orientation | respond to the relative context (roads, neighbours, frontage), not true north | – |

---

## 2. What the reference study actually contains

| Slides | Content | Type |
|---|---|---|
| 1–3 | Cover, contents, "scheme in eight numbers" | text |
| 5, 7, 8 | Brief, envelope parameters, programme stack | text |
| 6 | the town-planning scheme plot sketch (the reference plot), road context | raster |
| 10–18 | Ground, podium (01–02), 3 typical-tier plans, 3 refuge-floor plans, skip floor | raster |
| 19–21 | Basements 01–02, 03, 04 | raster |
| 22 | Long section with tier heights | raster |
| 24–29 | Floor-wise area statement, construction/parking table, efficiency, programme split | text tables |
| 31–37 | Renders (tower, arrival porte-cochère) | raster |

### 2.1 Headline data [O]

| Item | Value |
|---|---|
| Plot area | 6,753.00 m² **[confirmed]** (the T.P. sketch's 6,797.00 m² is not the design figure) |
| Zone | C-2 commercial |
| Frontages | 30.00 m road (W); the ring road 60 m + 12 m service road = 72 m RoW (S) |
| Permissible FSI | 5.40 → 36,466.20 m² |
| FSI used | 36,509.24 m² (5.406, +43.04 m², **within the confirmed ±0.1 FSI tolerance**) |
| Ground coverage | 2,134.92 m² = 31.6% |
| Common plot (COP) | 713.10 m² = 10.56% |
| Margins | 12.00 m all sides ("as required above 70 m") |
| Floors | G + 29, skip floor (2.10 m) between 19 and 20 |
| Height | **112.60 m [confirmed]** (the text's 109.80 m omits the skip floor and 0.70 m allowance) |
| Basements | 4, **18.30 m [confirmed, B4 = 3.90 m]** (the section's 18.90 m is superseded) |
| Total construction | 71,497.32 m² |
| Carpet | 28,324.72 m² (77.6% of FSI; 53.5% of gross plate) |
| Parking | 721 cars (676 basement stacked + 45 surface), 1,338 two-wheelers |

### 2.2 Floor typology and area decomposition [O]

The area table follows two identities exactly. I checked every row:

```
FSI_area     = carpet + lift_lobby + walls
floorplate   = FSI_area + services_ducts + terrace + refuge
```

| Band | Floors | Plate (m²) | FSI (m²) | Carpet | Lobby | Ducts | Carpet/FSI |
|---|---|---|---|---|---|---|---|
| Ground | G | 2,134.92 | 1,890.00 | 1,431.00 | 309.00 | 244.92 | 75.7% |
| Podium | 01–02 | 2,007.93 | 1,678.17 | 1,222.50 | 419.58 | 329.76 | 72.8% |
| Tier A | 03–11 | 1,928.47 | 1,437.00 | 1,163.81 | 212.28 | 491.47 | **81.0%** |
| Tier B | 12–20 | 1,705.17 | 1,213.31 | 962.25 | 197.96 | 491.86 | **79.3%** |
| Tier C | 21–29 | 1,484.04 | 991.62 | 748.51 | 197.83 | 492.42 | **75.5%** |

Refuge floors (06, 10 | 14, 18 | 22, 26) remove 342.87 / 249.62 / 164.75 m² from FSI and carpet. The first floor of each new tier (03, 12, 21) carries the terrace over the tier below.

Tier FSI totals, each with 7 standard floors and 2 refuge floors: **A 12,247.26 + B 10,420.55 + C 8,595.08 = 31,262.89**, which matches the statement exactly. Adding the podium's 5,246.35 gives 36,509.24.

### 2.3 Measured geometry [O, read from plans at the printed 0–20 m scale]

| Element | Dimension |
|---|---|
| Site extents on the plans | 86.5 × 82.6 m bounding, one skewed edge, one filleted corner |
| Ground: showroom bar on the prime face | 19.7 m deep × 53.8 m long |
| Ground: north drive / east drive / south drive | 12.0 / 6.0 (+ 24 bays in a 12 m strip) / 3.0 + 3.0 m |
| Ground: forecourt setback on the entry road | 17.8 m (45 surface bays + 28 2W + planters) |
| Ramp | 7.0 m wide, 35.5 m run to B1 (5.4 m drop → average 1:6.6 incl. landing) |
| Drop-off | 54'-10" × 25'-3" (16.7 × 7.7 m) against the core |
| Core ("lift & stair core") | 173.14 m², 10 lifts @ 2.6 × 2.3 m + 2 stairs + 2 ducts, internal foyer |
| Passage | 2.7 m wide, L-shaped, wrapping the core |
| Typical plate, Tier A | 44.6 × 51.1 m overall, 34.1 m north wing, 19.8 m south wing |
| Tier B | 44.6 × 51.1 m, 31.4 m north wing, 17.1 m south wing |
| Tier C | 42.5 × 51.1 m, 27.2 m north wing, 15.0 m south wing |
| Office module width | **16'-5" = 5.00 m** in every tier and in the showrooms |
| Office module depth | **46'-1" = 14.0 m → 39'-2" = 11.9 m → 31'-0" = 9.45 m** |
| Showroom module | 54'-11" × 16'-5" = 16.7 × 5.0 m |
| Basement slab | 4,627.26 m² (68.5% of plot), 3.0 m off the boundary, 71.7 × 68.4 m |
| Basement aisles | 6.2–7.7 m, typically 6.3 m |
| Floor-to-floor | G 4.50, podium 4.05, office 3.60, skip 2.10, B1 5.40, B2–B3 4.50, B4 3.90 |

---

## 3. Reverse-engineered design decisions

Each decision gets four lines: observed fact, likely assumption, encodable rule, and what's unknown.

### 3.1 Site geometry
- **[O]** Irregular quadrilateral corner plot with a filleted corner at the road junction (≈9.75 m tangents on the T.P. sketch).
- **[O, confirmed]** The building is aligned to its relative context (the roads and plot edges), not to true north. The plans rotate the plot so its edges read orthogonally.
- **[R]** `building_axis = direction(prime_road_edge)`, falling back to the longest road edge. The orthogonal site frame is derived from that edge. Every placement rule (entry, core, COP, frontage) is expressed in terms of edge roles (prime road, secondary road, neighbour), never compass directions.

### 3.2 Setbacks and buildable envelope
- **[O]** 12 m on all four sides, justified by height > 70 m.
- **[I]** The margin is a step function of height and is applied uniformly, including on the non-road edges.
- **[R]** `margin_e = f_margin(H_building, road_width_e, edge_type_e)`, with `envelope = inset(site, margin_e per edge)`. Because H depends on the margin and the margin on H, the generator must iterate: pick a height band → margins → envelope → check that the resulting H stays inside the band.
- **[U]** The full margin table (heights below 70 m, road-width-dependent front margins). Needs the applicable GDCR table as a user-supplied rule set.

### 3.3 Access and entry
- **[O]** A single ENTRY from the 30 m road at the corner furthest from the junction, and an EXIT onto the service road. There's no direct access onto the 60 m ring road carriageway.
- **[I]** Access avoids the junction and the high-speed arterial and uses the service road. One-way flow keeps the drop-off, ramp and fire loop from conflicting.
- **[R]**
  - Entry point = the point on an eligible road edge that maximises distance from the junction, subject to `d ≥ d_junction_min`.
  - The exit goes on a *different* eligible edge when one exists.
  - Arterials over a threshold width only count as access if they have a service road.
- **[U]** The junction clearance distance and the local rules on access from service roads.

### 3.4 Drive loop, fire access and the common plot
- **[O]** Drive widths inside the margin ring are 12 m (rear), 6 m (prime road side, plus a parking strip), 3 m + 3 m (entry road side). The COP (713.10 m²) is a quarter-rounded block in the corner opposite both roads.
- **[I]** The margin ring doubles as the fire-tender loop and circulation. The COP takes the corner no vehicle needs, the "dead corner" of the loop.
- **[R]**
  - `margin_ring = site − envelope`
  - `fire_loop = centreline ring at offset (margin/2)` with a minimum width.
  - `COP = largest_rect_or_fillet(site_corner with min traffic-exposure) ≥ cop_ratio × A_site`
- **[U]** Whether a 3 m drive meets fire-tender requirements (it's narrower than the 6 m on the other side). The COP's minimum dimension and shape rules.

### 3.5 Parking strategy
- **[O]** Almost all parking is in the basement. B1–B3 use stackers (2 cars per bay), B4 is two-wheelers only, and there are 45 surface bays + 76 2W in the margins.
  - Basement footprint = site inset by 3 m.
  - Density: ≈19.0 m² gross per car with stackers, ≈4.8 m² per 2W.
  - 721 cars ≈ 1.97 per 100 m² FSI.
- **[Confirmed rule]** Required car parks = ⌈0.55 × FSI area / 32⌉.
  - Up to 40% of them may be met by two-wheelers, at 2.5 two-wheelers per car park.
  - 10% of the requirement sits at grade.
- **Reference:** 628 required.
  - Minimum real cars: 377. Maximum two-wheeler credit: 251 car-equivalents (628 two-wheelers).
  - Provided: 721 cars + 1,338 two-wheelers. That's +344 real cars over the minimum; the two-wheeler credit is capped at 251. ✓
  - Ground: 45 cars + 76 two-wheelers. Credit is min(30.4, 25.2) = 25.2, so the ground has 70.2 against 63 required ✓.
  - The reference over-provides heavily in the basements.
- **[I]** The basement count was chosen as the smallest number of levels that meets demand, with stackers used "where the count demands it" (brief, slide 5).
- **[R]**
  - `demand_total = ceil(0.55 · FSI / 32)` car-equivalents (ECS)
  - `ecs(cars, tw, req) = cars + min(tw / 2.5, 0.40 · req)`
  - `min_cars = req − floor(0.40 · req)`
  - `demand_ground = ceil(0.10 · demand_total)`, checked with the same `ecs()` on the ground zone
  - `demand_bsmt = demand_total − ecs_ground_provided`
  - The car / two-wheeler split is an **optimisation variable**. 2.5 two-wheelers take about 12 m², against about 19 m² for a stacked car or 32 m² for a single car. So substituting up to the 40% cap is the area-efficient default, and the optimiser can trade it against market preference for cars.
  - `n_basements = min k : Σ capacity(level_i, system_i) ≥ demand_bsmt`
  - Stack levels get 4.5 m floor-to-floor, 2W levels 3.9 m, and the ramp-entry level 5.4 m.

### 3.6 Footprint, podium and tower
- **[O]** The podium fills most of the envelope's usable part (coverage 31.6%). The tower shares the core and the long prime-face bar with the podium.
- **[I]** The podium footprint is limited by the drive loop and ramp, not by a coverage cap.
- **[R]** `podium = envelope − ramp_zone − drop_off_zone − loop_clearances`. The tower sits within the podium, with terraces where it steps.
- **[U]** Any max-coverage rule, and podium-specific margins.

### 3.7 FAR/FSI → floors → plate
- **[O]** The three tiers are exactly 9 floors each, and total FSI overshoots by 43 m² (≈0.6 of one module). That's accepted, because ±0.1 FSI (±675 m² here) is allowed [confirmed].
- **[I]** The designers fixed G+29 (a height band chosen to stay near 110 m) and then **shaved module depth tier by tier** until FSI landed on the cap. The overshoot is residual rounding, since module depths snap to feet-and-inches.
- **[R]** See §6.3. This is the core calibration equation.
- **[U]** Why 29 floors specifically. It could be an airport-height NOC, a fire-rules band, market positioning or the client brief.

### 3.8 Core and circulation
- **[O]**
  - The core is 173.14 m² plus lobby. It's placed towards the plate's rear and inner corner, with 10 lifts in two facing banks and 2 stairs side by side.
  - A 2.7 m passage runs along the core and down the length of the prime bar.
  - The ground floor adds a podium-only lift and stair.
- **[I]** Lift count is sized to the tower's total floor area: ≈3,130 m² FSI per lift, ≈245 occupants per lift at 10 m² per person.
- **[R]** `n_lifts = ceil(A_tower_FSI / a_per_lift)`. The core dimensions follow from the lift bank and stair modules. The core never changes between tiers, and every stepped plate must contain it.

### 3.9 Structural grid and modules
- **[O]** A universal 5.0 m unit width. The column grid itself isn't drawn.
- **[I]** 5.0 m is the leasing module, and the columns probably fall at 10 m (2 modules) or at party walls. The depth steps of 14.0 → 11.9 → 9.45 m are ≈15% and ≈21% reductions.
- **[R]** `unit_width = module_w` (default 5.0). The column grid is `k × module_w` with k ∈ {1, 2}. Tier depths come from a constrained discrete set.
- **[U]** Column sizes, transfer structure at tier steps, and the slab system. Needs a structural input or assumptions.

### 3.10 Retail and commercial planning
- **[O]** 15–16 showrooms per podium floor, 5.0 m frontage × 16.7 m depth, lining both road faces. Offices face the ring road with their long façade.
- **[I]** Frontage is the scarcest resource, so units are narrow and deep on roads. The core is pushed away from the prime road.
- **[R]**
  - `units_on_edge = floor(usable_frontage / module_w)`
  - The core is placed to maximise `Σ (frontage length × edge_value)` for the leasable perimeter.

### 3.11 Refuge, skip floor, life-safety
- **[O]** Refuge on floors 6, 10, 14, 18, 22 and 26, at levels 23.4 / 37.8 / 52.2 / 66.6 / 83.1 / 97.5 m. The skip floor is a 2.1 m services level with no FSI.
- **[Confirmed rule]** Total refuge ≥ 4% of FSI area, cumulatively. The first refuge is at ≈24 m, then ideally every 15 m.
- **[R]** Placement is by *nearest-target* search, not a fixed floor period:
  - The first refuge goes on the floor whose level is nearest 24 m.
  - Each next refuge goes on the floor nearest (previous level + 15 m).
  - Stop when the top floor is < 15 m above the last refuge.
  - This reproduces all six reference floors. Floor 22 is chosen over 21 because the skip floor pushes the levels up, so the 18→22 spacing is 16.5 m. That's why the rule is "ideally", not a hard maximum.
  - Area: `refuge_i = 0.04 × FSI(floors served by refuge i)`, with the check `Σ refuge ≥ 0.04 × FSI_total`. The reference has 342.87 / 249.62 / 164.75 per tier, which falls with plate size.
- **[U]** Why the skip floor sits between 19 and 20.

### 3.12 Orientation and context
- **[Confirmed]** The building responds to its relative context, not to global alignment. The prime road gets the long leasable façade, the secondary road gets the entry and forecourt, and the neighbour edges get the drive loop, ramp and common plot.
- **[R]** Each site edge gets a role and a value: `prime_road > secondary_road > service_road > neighbour`. Core, entry, COP and frontage rules read those roles.
- True north is an **optional** input. When it's given, solar and daylight metrics are added to the score, but they never drive placement.

### 3.13 Massing
- **[O]** Three stepped tiers of 9 floors, with terraces on the setback faces, and refuge recesses that read as dark notches in the renders. There's a porte-cochère at the drop-off.
- **[R]**
  - `tier_breaks = equal partition of office floors into n_tiers`
  - Each tier's depth is smaller than or equal to the one below.
  - The step is applied to the non-core-side faces.

### 3.14 Efficiency metrics (derived) [O]
- Carpet/FSI falls from 81.0% (A) to 75.5% (C). **A fixed core on a shrinking plate is a measurable efficiency penalty of about 5.5 points.**
- Ducts rise from 25.5% to 33.2% of the gross plate, because the shafts are fixed.
- Construction/FSI = 1.96. Basements are 25.9% of construction.

---

## 4. Inferred design principles

1. **Envelope first, then flow, then form.** The site solver (margins, loop, ramp, COP) runs before any tower geometry.
2. **The spine is invariant.** Core, shafts and passage are identical in every floor and tier. Only the leasable skin varies.
3. **Leasable area is built from modules**, a fixed width with a variable depth. Plate area is therefore a function of depth.
4. **Height is chosen first, FSI is exhausted by plate calibration**, and stepping is the calibration device.
5. **Frontage is valued.** Long faces go to the prime road, the core goes to the back, and the COP takes the least valuable corner.
6. **Vehicles stay out of sight.** Everything goes below ground except a thin forecourt, and the ramp mouth sits next to the entry so basement traffic never crosses the drop-off.
7. **Life-safety repeats on a fixed rhythm**, as a floor period, not by bespoke placement.
8. **Area categories drive feasibility.** The design deliberately moves area into non-FSI categories (ducts, refuge, terraces, skip floor) to raise gross construction per FSI.

---

## 5. Parameter taxonomy

Column key:
- **Ctl:** U = user-controlled, A = auto-calculated, D = derived, H = hard constraint, S = soft constraint, O = optimisation variable
- **Ref:** the value calibrated from the reference

### A. Site inputs

| Param | Ctl | Ref | Notes |
|---|---|---|---|
| `site_polygon` | U (DXF) | 6,753 m² | must be closed and valid |
| `road_edges[]` {edge_id, width, type} | U/A | 30 m; 60+12 m | auto-detected, user-confirmed |
| `junction_points` | A | 1 (filleted) | intersections of road edges |
| `edge_roles` | A→U confirm | prime = ring-road service road; secondary = 30 m road | drives all placement |
| `north_vector` | U (optional) | not used | only for optional solar scoring |
| `neighbour_edges[]` | A | 2 | edges that aren't road |
| `easements[]`, `no_build_zones[]` | U | none | subtracted from the envelope |
| `topography` | U | flat | optional, affects basement depth |

### B. Regulatory parameters (a rule-set file per jurisdiction)

| Param | Ctl | Ref | Range |
|---|---|---|---|
| `fsi_max` | U/H | 5.40 | 0.5–10 |
| `fsi_tol` | U/H | **±0.10** [confirmed] | 0–0.2 |
| `ground_coverage_max` | U/H | ≥31.6% | 20–70% |
| `margin_table(H, road_w, edge_type)` | U/H | 12 m for H > 70 | table |
| `h_max`, `floors_max` | U/H | ≈110 m? | – |
| `cop_ratio_min` | U/H | 10% [I] | 0–15% |
| `fire_drive_min_w` | U/H | 6 m? [U] | 3–9 m |
| `parking_area_ratio`, `area_per_car` | U/H | **0.55, 32 m²** [confirmed] | – |
| `ground_parking_share` | U/H | **10%** [confirmed] | 0–30% |
| `tw_substitution_max`, `tw_per_car` | U/H | **40%, 2.5** [confirmed] | 0–50%, 2–4 |
| `tw_share` | O | reference ≈ 40% (capped) | 0 – `tw_substitution_max` |
| `fsi_exempt_categories` | U/H | **ducts [confirmed]**, refuge, terrace, skip | – |
| `refuge_first_h`, `refuge_spacing`, `refuge_area_ratio` | U/H | **24 m, 15 m (ideal), 4% of FSI** [confirmed] | – |
| `h_allowance` | U | 0.70 m | plinth + top; makes H = 112.60 |
| `basement_offset_min` | U/H | 3.0 m | 0–6 m |

### C. Building parameters

| Param | Ctl | Ref | Range |
|---|---|---|---|
| `n_floors_podium` | U/O | 3 (G+2) | 1–5 |
| `n_floors_tower` | O | 27 | 5–60 |
| `ftf_ground` / `ftf_podium` / `ftf_office` | U | 4.5 / 4.05 / 3.6 | 4–6 / 3.8–5 / 3.3–4.2 |
| `module_w` | U | 5.0 m | 3.6–9.0 |
| `depth_tiers[]` | O | 14.0, 11.9, 9.45 | 8–16 m each, non-increasing |
| `n_tiers` | U/O | 3 | 1–4 |
| `corridor_w` | U/H | 2.7 m | 1.8–3.0 |
| `core_type` | U | central-rear, double lift bank | enum |
| `n_lifts` | D | 10 | from area / people |
| `core_pos` | O | rear, inner corner | continuous (u, v) on plate |
| `structural_bay` | U | 5.0 / 10.0 m [I] | 7.5–12 |
| `drop_off_size` | U | 16.7 × 7.7 m | – |
| `ramp_w`, `ramp_slope_max` | U/H | 7.0 m, ~1:8 [I] | 3.5–7.5; 1:6–1:10 |
| `parking_system[level]` | U/O | stack, stack, stack+2W, 2W | enum |
| `skip_floor_at` | U | between 19 and 20 | – |

### D. Design-intent parameters (weights or targets, not geometry)

`w_rentable, w_parking, w_compactness, w_daylight, w_frontage, w_public_realm, w_regularity, efficiency_target (carpet/FSI ≥ 0.75), max_depth_for_daylight (≤ 14 m)`, all set by the user as sliders from 0 to 1. They affect **scoring and optimisation only**, never generation directly. That keeps the generator deterministic.

**Principle:** U = what a designer decides, H = what law decides, A/D = what geometry decides, O = what the search engine varies, S = what goes into the score.

---

## 6. Mathematical relationships

### 6.1 Envelope
```
E        = inset(S, m_e for each edge e)              # per-edge polygon offset
A_E      = area(E)
A_cov    = min(A_E, gc_max · A_S) − A_ramp − A_dropoff
```
Reference: E is about (86.5 − 24) × (82.6 − 24) ≈ 3,660 m² bounding. The podium used 2,135 m² of it (58%), and the rest went to the ramp, drop-off, two-wheelers and loop.

### 6.2 Plate area from modules
For a plate with a leasable perimeter length `L_lease` (the sum of the passage-side runs) and module depth `d`:
```
A_plate(d) ≈ A_core + A_ducts + A_passage + L_lease · d + A_corner_units(d)
n_units    = Σ_runs floor(run_length / module_w)
```
Reference check, Tier A → C: depth changes by −4.55 m and FSI by −445.4 m², so the effective leasable run is ∂A/∂d ≈ 98 m. Measured runs are 51.1 (bar) + ≈19 (north) + ≈25 (south) ≈ 95 m. ✓

### 6.3 FSI calibration equation (the key rule)
```
FSI_total = FSI_ground + Σ_podium FSI_p + Σ_tiers [ (n_t − r_t) · F_t(d_t) + r_t · (F_t(d_t) − Refuge_t) ]
target      FSI_total → fsi_max · A_S
subject to  (fsi_max − fsi_tol) · A_S ≤ FSI_total ≤ (fsi_max + fsi_tol) · A_S      # reference: 35,790.9 ≤ 36,509.24 ≤ 37,141.5 ✓
```
The tolerance band means depth snapping (to 0.05 m or imperial) can round to the *nearest* step instead of always rounding down. It also lets module counts land on whole units rather than being trimmed to hit the cap exactly.
where `F_t(d) = A_plate(d) − A_ducts − A_terrace` and `r_t` is the number of refuge floors in tier t.

The reference solution fixes N = 27 office floors, n_tiers = 3 with 9 floors each, and module_w = 5.0. It then solves for (d_A, d_B, d_C), non-increasing and snapped to a 0.05 m (or imperial) grid, so that FSI_total → cap.

In general this is **one equation with n_tiers unknowns**. Close it with a step rule, either:
- geometric: `d_{t+1} = d_t · (1 − σ)`, or
- constant: `d_{t+1} = d_t − Δ`,

then solve the 1-D root for d₁ by bisection. The reference is close to geometric with σ ≈ 0.15 then 0.21.

### 6.4 Floors ↔ plate trade-off
```
N_office ≈ (fsi_max·A_S − FSI_podium) / F̄      with F̄ = mean tier FSI per floor
H        = ftf_G + (n_pod − 1)·ftf_pod + N_office·ftf_off + Σ skip + h_allowance
```
Reference: (36,466 − 5,246) / 1,158 ≈ 27.0 ✓ and H = 4.5 + 8.1 + 97.2 + 2.1 + 0.7 = **112.6 m** ✓ (confirmed height).

### 6.5 Efficiency
```
eff_carpet   = carpet / FSI  ≈ 1 − (A_lobby + A_walls) / F(d)
```
`A_lobby` is roughly fixed, about 200 m², so efficiency is hyperbolic in plate size. Reference: 81.0 / 79.3 / 75.5%.
```
eff_gross    = carpet / plate          (reference 60.3% typical)
FSI_leverage = construction / FSI      (reference 1.96)
```

### 6.6 Lifts
```
P      = carpet_office / area_per_person        (10 m²/p → 2,445)
n_lift = ceil( max(A_tower_FSI / a_lift, P / p_lift) )    (reference a_lift ≈ 3,100 m², p_lift ≈ 245)
```

### 6.7 Parking
```
N_req          = ceil(0.55 · FSI_total / 32)                 # reference: ceil(627.5) = 628
ECS(c, t, R)   = c + min(t / 2.5, 0.40 · R)                  # car-equivalents; two-wheeler credit capped at 40%
N_cars_min     = N_req − floor(0.40 · N_req)                 # reference: 377
N_ground_req   = ceil(0.10 · N_req)                          # reference: 63; provided ECS 45 + 25.2 = 70.2 ✓
N_bsmt_req     = N_req − ECS_ground_provided
cap_level(sys) = floor(A_bsmt_usable / a_car(sys))   a_car: single ≈ 28–32 m², stack ≈ 19 m², 2W ≈ 4.8 m²
n_bsmt         = min k : Σ cap ≥ N_bsmt_req
depth_bsmt     = Σ ftf(sys_i)                        stack 4.5, 2W 3.9, ramp-entry level +0.9
ramp_len       ≥ ftf_B1 / slope_max + transitions
```
Reference: a 35.5 m ramp for a 5.4 m drop.

### 6.8 Refuge
```
f_1      = argmin_f | z(f) − 24.0 |                       → floor 06 (z = 23.4 m)
f_{i+1}  = argmin_{f > f_i} | z(f) − (z(f_i) + 15.0) |     → 10, 14, 18, 22, 26
stop when z(top) − z(f_i) < 15.0
A_ref_i  = 0.04 · Σ FSI(floors served by f_i)              # served = f_i up to f_{i+1} − 1 (or the top)
check      Σ A_ref ≥ 0.04 · FSI_total                      → 1,514.48 ≥ 1,460.37 ✓
```
Refuge area is excluded from FSI, so there's a feedback loop: adding refuge lowers FSI, and the calibration in §6.3 then deepens the plates slightly. Solve it inside the same bisection.

---

## 7. Deterministic generation algorithm

```
DXF → [1 Parse] → [2 Site model] → [3 Rules] → [4 Envelope] → [5 Access & loop]
    → [6 Reserve zones: ramp, drop-off, COP] → [7 Podium footprint] → [8 Core]
    → [9 Grid & modules] → [10 Tier plates] → [11 FSI calibration] → [12 Vertical stack]
    → [13 Basements & parking] → [14 Massing] → [15 Validate] → [16 Score] → Scheme
```

| # | Stage | Inputs | Outputs | Deterministic rule / geometric operation | Fails when | Optimisable |
|---|---|---|---|---|---|---|
| 1 | Parse | DXF | entities, layers | ezdxf read; normalise units | no closed boundary | – |
| 2 | Site model | entities | `S`, road edges, north | §9 heuristics; orient to longest road edge | ambiguous boundary | – |
| 3 | Rules | rule set, H band | margins, caps | table lookup keyed by H band | no matching band | H band |
| 4 | Envelope | S, margins | `E` | per-edge inset (mitred), minus easements | `E` empty or width < min plate | – |
| 5 | Access & loop | road edges, S, E | entry, exit, loop polygon | entry = argmax distance from junction on eligible edge; loop = S − E, widths per edge | no eligible edge; loop < fire min | entry edge choice |
| 6 | Reserve zones | E, entry | ramp, drop-off, COP | ramp adjacent to entry along the margin/envelope edge; COP = corner with least access value | COP < ratio | COP corner, ramp side |
| 7 | Podium | E − zones | podium polygon | largest orthogonal polygon in the remainder, snapped to the grid | coverage > max | podium depth |
| 8 | Core | podium, n_lift | core rect + passage | place at the rear of the plate (away from the highest-value edge); size from lift bank + stairs | core doesn't fit in the podium | core_pos |
| 9 | Grid | plate axes | grid lines | origin at a core face; spacing = module_w | – | module_w |
| 10 | Tier plates | core, depth d_t | plate polygon, units | leasable runs = passage offset by d_t, clipped to E; units = split every module_w | plate outside E_t | d_t |
| 11 | FSI calibration | tiers, cap | d₁…d_n | bisection on d₁ with a step rule toward the FSI target; snap to the nearest depth step inside ±0.1 FSI | band unreachable at d_max → add floors or fail | n_floors, n_tiers, σ |
| 12 | Vertical stack | floors | levels, refuge, skip | refuge by period; skip at user floor | H > h_max → re-enter step 3 at a lower band | – |
| 13 | Basements | S, demand | levels, bays | basement = S inset b_off; ramp continues; bay rows packed along aisles | demand unmet at k_max | systems per level |
| 14 | Massing | plates, heights | 3D solids | extrude each plate; terraces = difference to the level above | – | – |
| 15 | Validate | scheme | violations[] | §13 checks | any hard violation → mark infeasible | – |
| 16 | Score | scheme, weights | metrics, scores | §11 metrics | – | – |

**Determinism guarantee:** the same (site, rules, parameter vector) always produces the same geometry. There's no randomness inside the generator. All stochasticity lives in the optimiser, which only chooses parameter vectors.

---

## 8. Pseudocode (core engine)

```python
from shapely.geometry import Polygon, LineString
from shapely.ops import unary_union

def generate(site: SiteModel, rules: RuleSet, p: Params) -> Scheme:
    # --- height band fixed point: margins depend on H, H depends on floors
    band = rules.band_for_height(estimate_height(p))
    for _ in range(3):
        margins = {e.id: rules.margin(band, e.road_width, e.kind) for e in site.edges}
        E = inset_per_edge(site.polygon, margins)                  # §11.1
        if E.is_empty: return Scheme.infeasible("envelope empty")
        new_band = rules.band_for_height(estimate_height(p))
        if new_band == band: break
        band = new_band

    access  = place_access(site, E, rules, p)                      # entry/exit/loop
    zones   = reserve_zones(site, E, access, p)                    # ramp, drop-off, COP
    podium  = max_orthogonal_polygon(E.difference(zones.union()), axis=site.axis,
                                     snap=p.module_w)
    core    = place_core(podium, n_lifts_estimate(p, rules), p.core_pos, site.frontage_value)

    # --- FSI calibration: solve d1, derive d2..dn by step rule
    fsi_target = rules.fsi_max * site.area
    fsi_hi     = (rules.fsi_max + rules.fsi_tol) * site.area        # ±0.1 FSI accepted
    fsi_lo     = (rules.fsi_max - rules.fsi_tol) * site.area
    fsi_pod = sum(podium_floor_fsi(podium, core, i, p) for i in range(p.n_podium))
    def total_fsi(d1):
        depths = step_depths(d1, p.n_tiers, p.step_rule, p.sigma)
        plates = [tier_plate(core, d, E_at_height(E, tier_h(t, p)), p) for t, d in enumerate(depths)]
        return fsi_pod + sum(tier_fsi(pl, floors_in_tier(t, p), rules) for t, pl in enumerate(plates)), plates

    lo, hi = p.d_min, p.d_max
    if total_fsi(lo)[0] > fsi_hi: return Scheme.infeasible("too many floors for FSI")
    if total_fsi(hi)[0] < fsi_lo: note("FSI under-utilised at max depth")
    for _ in range(40):                                            # bisection toward the target
        mid = (lo + hi) / 2
        (lo, hi) = (mid, hi) if total_fsi(mid)[0] <= fsi_target else (lo, mid)
    d1 = min((snap_down(lo, p.depth_snap), snap_up(lo, p.depth_snap)),
             key=lambda d: abs(total_fsi(d)[0] - fsi_target)
                           if total_fsi(d)[0] <= fsi_hi else float("inf"))
    fsi, plates = total_fsi(d1)                                    # nearest snap inside the band

    levels   = stack_levels(podium, plates, p, rules)              # refuge, skip, heights
    demand   = rules.parking_demand(levels)
    basement = pack_basements(site.polygon.buffer(-rules.bsmt_offset), zones.ramp, core,
                              demand, p.parking_systems)
    scheme   = Scheme(site, E, access, zones, podium, core, levels, basement)
    scheme.violations = validate(scheme, rules)
    scheme.metrics    = measure(scheme)
    return scheme

def tier_plate(core, depth, envelope_t, p):
    spine  = core.passage_centreline                               # L- or I-shaped polyline
    band   = spine.buffer(p.corridor_w/2 + depth, cap_style="flat", join_style="mitre")
    plate  = unary_union([band, core.polygon]).intersection(envelope_t)
    units  = split_leasable_runs(plate.difference(core.polygon), spine, p.module_w)
    return Plate(plate, units)
```

---

## 9. DXF-processing pipeline

1. **Load and normalise.** Use `ezdxf.readfile`. Read `$INSUNITS` (fall back to guessing from the bounding-box size). Explode blocks with `virtual_entities()`. Flatten arcs and bulges to polylines with a 0.05 m chord tolerance.
2. **Build a layer inventory.** Score each layer name against a keyword dictionary:
   - site / plot / boundary / FP / TP
   - road / ROW
   - bldg / existing
   - margin / setback
   - text / dim
3. **Find closed-loop candidates.** Polygonise every LINE, LWPOLYLINE and ARC with `shapely.ops.polygonize` after snapping endpoints (tolerance 0.01–0.1 m, adaptive).
4. **Pick the site boundary** by maximising
   `score = w1·layer_match + w2·area_plausibility + w3·contains_area_text + w4·is_largest_non_road_closed_loop − w5·self_intersection`.
   If a text entity matches `(\d[\d,]*\.?\d*)\s*(sq\.?\s*m|sqmt|m2)` inside the polygon, compare it to the polygon's area. A match within 2% confirms the boundary. (In the reference, 6,797 vs 6,753 would raise a flag.)
5. **Detect roads.**
   - Look for parallel line pairs outside the site: the offset distance gives the road width.
   - Read text such as `(\d+\.?\d*)\s*M(T)?\.?\s*ROAD` and attach it to the nearest pair.
   - Site edges within about 1 m of a road's inner line are tagged as frontage.
6. **Classify the other edges** as neighbour edges, or as existing buildings (closed loops inside or adjoining the site).
7. **Read dimensions.** `DIMENSION` entities give measured values that validate the geometry scale.
8. **Edge roles.** Rank the road edges by width to get prime, secondary and service roles, and let the user override. North is optional: read it from a `*north*` block if one exists, otherwise skip it.
9. **Confidence report.** Every inferred item carries a confidence value, and anything under 0.7 goes to a **user-confirmation step** in the UI: click an edge to set it as road or neighbour, or type a width.
10. **Messy files.** Handle these specifically:
    - duplicate or overlapping lines: dedupe after snapping
    - gaps: close them if under the tolerance, otherwise flag
    - multiple candidate loops: rank them and let the user pick
    - all geometry on layer 0: fall back to geometry-only scoring
    - xrefs or missing units: ask

---

## 10. Web-app UX architecture

**Layout:**
- **Left:** parameter panel with collapsible groups (Site · Rules · Podium · Tower · Core · Parking · Intent).
- **Centre:** tabs for 2D site plan · 3D massing · Floor stack · Basements.
- **Right:** live metrics dashboard.
- **Bottom drawer:** Explore (scatter / parallel coordinates / table).

**Sliders and controls** (each drives a *regeneration*, not a morph):

| Control | Type | Range | Default |
|---|---|---|---|
| FSI cap | number | 0.5–10 | from rules |
| Margins (per band) | table | – | from rules |
| Podium floors | int slider | 1–5 | 3 |
| Tower floors | int slider or "auto" | 5–60 | auto (solve) |
| Tiers | int | 1–4 | 3 |
| Step rule | geometric / constant | σ 0–30% | geometric 15% |
| Module width | slider | 3.6–9.0 m | 5.0 |
| Max office depth | slider | 8–16 m | 14.0 |
| Corridor width | slider | 1.8–3.0 | 2.7 |
| Core position | 2D pad (u, v) | 0–1 | rear |
| Lift area ratio | slider | 2,000–4,000 m²/lift | 3,100 |
| Floor heights | sliders | – | 4.5 / 4.05 / 3.6 |
| Parking system per level | segmented | single / stack / 2W | S, S, S+2W, 2W |
| Basement offset | slider | 0–6 m | 3.0 |
| COP ratio | slider | 0–15% | 10% |
| Refuge first height / spacing / area | sliders | 15–30 m / 10–20 m / 2–8% | 24 m / 15 m / 4% |
| Parking ratio / area per car / ground share | sliders | 0.3–0.8 / 25–40 m² / 0–30% | 0.55 / 32 / 10% |
| "Lock" toggle on every param | – | – | locked parameters are excluded from optimisation |

**Dependency graph** (which parameter changes trigger which stages to re-run):

```
site/DXF ─┬─► envelope ─► access/loop ─► zones(ramp, drop-off, COP) ─► podium ─► core ─┐
rules ────┘      ▲                                                                     ▼
floors/ftf ─► height band ─┘                                           grid(module_w) ─► tier plates ─► FSI calibration
                                                                                                          │
depths/σ/n_tiers ─────────────────────────────────────────────────────────────────────────────────────────┘
FSI result ─► vertical stack(refuge, skip) ─► parking demand ─► basements ─► massing ─► validate ─► score
intent weights ───────────────────────────────────────────────────────────────────────────────────────────► score only
```

Implement the graph as a **memoised DAG of pure functions**. Each node hashes its inputs, so moving the "parking system" slider re-runs only basements → validate → score in milliseconds. A site change invalidates everything. Moving the depth slider in "manual" mode bypasses calibration and shows the FSI over or under the cap, highlighted in red or amber.

---

## 11. Optimisation and heuristic framework

**Design space:** about 8–15 continuous and discrete variables, for example n_podium, n_tower, n_tiers, σ, module_w, d_max, core_u, core_v, ftf_office, parking systems, and COP corner. One evaluation costs about 20–200 ms in Python/Shapely.

| Method | Use it for | Why |
|---|---|---|
| **Grid search** | 2–3 discrete variables (tiers × podium floors × module) | exhaustive, explainable, cheap at small dimensions |
| **Latin hypercube (LHS) / Sobol** | the *default* first sweep, 500–5,000 samples | space-filling, gives unbiased data for plots and surrogates |
| Random search | a baseline | surprisingly competitive, but LHS dominates it |
| **NSGA-II / NSGA-III** (pymoo) | the multi-objective Pareto front | handles mixed variables, constraints, 2–5 objectives |
| CMA-ES | single weighted objective, continuous variables | fast convergence for "tune within a typology" |
| **Bayesian optimisation** (BoTorch / Optuna-TPE) | only if evaluation gets slow (daylight simulation) | sample-efficient; overkill for 50 ms evaluations |
| Constraint handling | all of the above | infeasible = domination by violation count (Deb's rule) — don't just discard them; keep them for "why infeasible" plots |

**Recommended pipeline:** LHS with 2,000 samples → filter feasible → NSGA-II seeded from the feasible LHS points (pop 100 × 50 gen) → archive every evaluated design.

**Objectives** (see §13 for their definitions):
- maximise carpet
- maximise carpet/FSI
- minimise envelope area per carpet
- maximise parking surplus
- maximise frontage units
- minimise max depth (a proxy for daylight)
- maximise open space

The system **never** presents a single "best". It presents:
1. the non-dominated set
2. a user-weighted ranking (weights are sliders, and re-ranking is instant with no re-evaluation)
3. clusters of distinct typologies

---

## 12. Scatter-plot and Pareto exploration

- **Scatter** with any metric on X or Y, plus colour, size, and shape = typology cluster. Pareto points are outlined, and the non-dominated frontier is drawn as a step line for the chosen X/Y (both maximise, or flipped as needed).
- **Click a point** to load that scheme in the 2D and 3D viewers. Shift-click two points to compare them side by side, with a diff of parameters and metrics.
- **Brushing:** a box-select on the scatter filters the parallel-coordinates plot and the table. The reverse also works: brushing axes in parallel coordinates highlights points.
- **Parallel coordinates:** parameters on the left, metrics on the right. You see directly which parameter ranges produce the high-performing band.
- **Correlation matrix:** Spearman correlations across the parameters and metrics.
- **Clustering:** k-means or HDBSCAN on *normalised geometry descriptors*, such as plate area per tier, H, core offset, number of tiers and aspect ratio. Clusters get labels like "slender 3-tier", "squat 1-tier", "podium-heavy" and become the point shape.
- **"High-performing region" instead of "optimum":** report the parameter ranges spanned by the top-k% under the user's weights. Also report the **robustness** of each Pareto point: re-evaluate it with ±5% jitter on its parameters and show the metric variance. A robust region is more useful to a developer than a sharp peak.

---

## 13. Scoring and validation

### 13.1 Metrics (all computed from the geometry)

| Metric | Formula | Reference value |
|---|---|---|
| FSI utilisation | FSI / cap | 100.1% |
| Carpet | Σ units | 28,325 m² |
| Carpet/FSI | – | 77.6% |
| Carpet/gross plate | – | 53.5% |
| Construction/FSI | – | 1.96 |
| Core efficiency | (core + lobby) / plate | ~20% typical |
| Parking surplus | ECS provided − ⌈0.55·FSI/32⌉ | 721 + 251 − 628 = +344 ECS (ground +7.2) |
| Refuge ratio | Σ refuge / FSI | 4.15% |
| Parking efficiency | bsmt area / car | 19.0 m² |
| Envelope/carpet | façade area / carpet | computed |
| Compactness | plate perimeter² / (4π·area) or volume/surface | computed |
| Max leasable depth | – | 14.0 m |
| Frontage units | units with ≥ 1 exterior face on road edges | 15–16 per podium floor |
| Open space | COP + landscape | 713 m² |
| Structural regularity | share of columns on the grid, count of transfer levels | 2 tier transfers |
| FSI deviation | (FSI − target) / A_S | +0.006 (band ±0.10) |
| Violations | count by severity | 0 |

### 13.2 Hard constraints (feasibility)

- FSI within fsi_max ± 0.10 (reference 5.406 ✓)
- coverage ≤ max
- tower ⊂ envelope_at_height
- basement ⊂ site inset b_off
- H ≤ h_max
- COP ≥ ratio, with min width
- fire loop width ≥ min on the required faces
- ramp slope ≤ max, ramp clear of the drop-off
- Σ refuge ≥ 4% of FSI; first refuge within ±½ floor of 24 m
- ECS provided ≥ ⌈0.55·FSI/32⌉, with the two-wheeler credit capped at 40% at 2.5 two-wheelers per car; real cars ≥ 60% of required; ground ECS ≥ 10% of required (reference: 70.2 ≥ 63 ✓)
- core contains stairs, with a travel distance to a stair ≤ limit (measured through the passage graph)
- all polygons `is_valid`, no self-intersections, no overlaps between program zones (`intersection.area < ε`)

### 13.3 Soft (scored, not blocking)

- leasable depth ≤ daylight target
- carpet/FSI ≥ target
- |FSI − target| as small as possible inside the band (score falls off linearly to zero at ±0.10)
- aspect ratio of units
- tier step ≥ a minimum terrace depth (so a step is buildable)
- number of odd-sized units
- façade length on the prime road

Validation returns a structured list, `{code, severity, element_id, measured, limit, geometry}`, so the UI can draw each violation on the plan.

---

## 14. Recommended technology stack

| Layer | Recommendation | Alternatives |
|---|---|---|
| Frontend | TypeScript + React + Vite; Zustand for state | Svelte |
| 2D viewer | SVG, or `react-konva` for plan graphics | deck.gl for very large DXFs |
| 3D viewer | Three.js via `@react-three/fiber` | Babylon.js |
| Charts | Plotly.js (scatter, parcoords, splom out of the box) | Observable Plot, ECharts |
| API | FastAPI (Python 3.12), Pydantic v2 models | – |
| DXF | `ezdxf` | ODA converter for DWG input |
| Geometry | `shapely` 2.x (GEOS), `numpy`; `pyclipper` for robust offsets | CGAL bindings for straight skeleton / medial axis |
| Optimisation | `pymoo` (NSGA-II/III), `scipy.stats.qmc` (LHS/Sobol), Optuna | DEAP |
| Surrogates / sensitivity | `scikit-learn`, `SALib` (Sobol/Morris), `shap` | XGBoost |
| Jobs | Arq / RQ with Redis for sweeps; SSE for progress | Celery |
| Storage | Postgres + PostGIS (schemes, geometry), Parquet for sweep results | SQLite for the MVP |
| Export | DXF (ezdxf), glTF (trimesh), CSV / XLSX area statement | IFC via IfcOpenShell (later) |

**Why a Python backend rather than an all-browser app:** the DXF and geometry libraries are far more robust in Python. Optimisation sweeps also need workers. Later, the pure generator could be compiled to WASM (Pyodide), or ported to TypeScript with `clipper2-js` + `turf` for instant client-side slider response.

---

## 15. Data structures and API

```python
class RoadEdge(BaseModel):  edge_id: int; width: float; kind: Literal["arterial","local","service"]; has_service_road: bool
class SiteModel(BaseModel): polygon: list[tuple[float,float]]; area: float; edges: list[Edge]; roads: list[RoadEdge]
                            north: tuple[float,float] | None; confidence: dict[str,float]
class RuleSet(BaseModel):   fsi_max: float; gc_max: float; margin_table: list[MarginRow]; h_max: float | None
                            cop_ratio: float; fire_drive_min: float; parking_norm: ParkingNorm
                            fsi_exempt: set[Literal["ducts","refuge","terrace","skip","lobby"]]
                            refuge: RefugeRule; bsmt_offset: float
class Params(BaseModel):    n_podium: int; n_tower: int | Literal["auto"]; n_tiers: int; step_rule: str; sigma: float
                            module_w: float; d_max: float; d_min: float; corridor_w: float; core_uv: tuple[float,float]
                            ftf: FloorHeights; parking_systems: list[str]; skip_after: int | None; locks: set[str]
class Level(BaseModel):     idx: int; kind: str; z: float; ftf: float; plate: Geo; units: list[Unit]
                            areas: dict[str,float]   # carpet, lobby, walls, ducts, terrace, refuge, fsi
class Scheme(BaseModel):    id: str; params_hash: str; feasible: bool; levels: list[Level]; basements: list[Level]
                            site_plan: SitePlan; metrics: dict[str,float]; violations: list[Violation]
```

| Endpoint | Purpose |
|---|---|
| `POST /sites` (DXF upload) | returns `SiteModel` + confidence report |
| `PATCH /sites/{id}` | user corrections (road tags, widths, north) |
| `POST /generate` {site_id, rules, params} | returns `Scheme` (synchronous, < 300 ms) |
| `POST /explore` {site_id, rules, ranges, method, n} | returns job_id; `GET /explore/{job}` streams progress |
| `GET /explore/{job}/results?cols=` | columnar metrics for plots |
| `GET /schemes/{id}/export?fmt=dxf\|gltf\|xlsx` | export |
| `POST /analyse/{job}` | sensitivity and surrogate results |

---

## 16. Implementation roadmap

| Phase | Weeks | Deliverable |
|---|---|---|
| 0 | 1 | **Golden test.** Hand-encode the reference plot and rules, and assert that the generator reproduces the tier FSIs within 1% (12,247 / 10,420 / 8,595) |
| 1 | 2–3 | DXF import + site confirmation UI + envelope + 2D viewer |
| 2 | 3–4 | Core + module plates + FSI calibration + vertical stack + area statement export |
| 3 | 2 | Site plan solver (access, loop, ramp, COP) + basement packer |
| 4 | 1–2 | Validation layer + metrics dashboard + 3D massing |
| 5 | 2 | LHS sweeps, job queue, scatter / parcoords / Pareto, click-to-load |
| 6 | 2 | NSGA-II, clustering, sensitivity (Sobol), surrogate |
| 7 | ongoing | Additional typologies (courtyard, twin tower, bar), rule sets for other jurisdictions, daylight |

---

## 17. Risks, ambiguities and assumptions

| # | Issue | Evidence | Needed |
|---|---|---|---|
| ✓ | Plot area 6,753 m²; ducts outside FSI; height 112.60 m; orientation by relative context; refuge 4% of whole-building FSI / 24 m / 15 m; parking 55% ÷ 32, 10% at grade, ≤ 40% as two-wheelers at 2.5 : 1; B4 = 3.90 m (depth 18.30 m); FSI tolerance ±0.1 (the reference's +43.04 m² is accepted) | – | **Resolved by the project team** |
| 8 | 3 m drives on one side of the fire loop | slide 10 | Fire-tender access rules |
| 9 | Refuge area basis | slides 13, 15, 18 | Rule text |
| 10 | Column grid not drawn | – | Structural input; 5 / 10 m assumed |
| 11 | Why G+29 | – | Brief or NOC constraints |
| 12 | Base vs premium (chargeable) FSI split | – | Needed for cost and yield scoring |

The 6,753 m² study plot and the reference study's stated margins are used as ground truth for calibration. Nothing is assumed to be optimal.

---

## 18. Concrete MVP specification

**Scope:** one typology, "podium + stepped core-spine tower + full basement". One rule set, entered by hand in a JSON form. Orthogonal plates on the site's principal axis.

**Inputs:**
- a DXF with a closed site boundary (the user confirms the boundary, road edges, road widths and north)
- a RuleSet JSON
- a parameter panel with 12 sliders: n_podium, n_tiers, σ, module_w, d_max, corridor_w, core_u, core_v, ftf_office, basement parking systems, COP ratio, refuge spacing

**Engine:**
- stages 1–16 above
- simplified basement packer: parallel 90° rows along the long axis, 6.0 m aisle, 2.5 × 5.0 m bay, stack multiplier 2
- simplified access: the entry on the widest eligible edge, farthest from the junction

**Outputs:**
- 2D site plan and a per-level plan (SVG)
- 3D extruded massing (Three.js)
- an area statement in the *same columns as the reference study*: floorplate, FSI, carpet, lobby, walls, ducts, terrace, refuge, height
- a parking table
- a violations list

**Explore:** LHS with 1,000 samples in a background job, a Plotly scatter with a Pareto outline, click-to-load, and CSV export.

**Acceptance:**
1. With the reference rules and parameters (module 5.0, depths 14.0/11.9/9.45 locked, 3 + 27 floors, 3 tiers), the tier FSIs are within 1% of the reference study and total FSI is within 0.5%. The generator must also:
   - reproduce refuge floors {6, 10, 14, 18, 22, 26}
   - give H = 112.60 m
   - report 628 ECS required and 377 minimum real cars, with the ground passing at 70.2 ≥ 63
   - give basement depth = 18.30 m
2. With calibration on, FSI stays within fsi_max ± 0.10 and lands at the nearest achievable depth step to the target.
3. The same inputs always give a byte-identical scheme JSON.
4. Slider-to-regeneration takes < 300 ms for a single scheme on a 7,000 m² site.
5. Three structurally different DXFs (square, long thin, triangular corner) produce valid schemes or explicit infeasibility reasons.

---

### Appendix A: what's specific and what's reusable

| Level | Items |
|---|---|
| **Project-specific** | G+29, 3 × 9 tiers, 14.0/11.9/9.45 depths, skip at 19/20, 721 cars, porte-cochère styling |
| **Site-specific** | Entry and exit edges, COP corner, ramp side, 17.8 m forecourt, filleted corner |
| **Typology-specific** (podium + office tower) | Fixed core spine, modular leasable skin, depth-stepping as the FSI calibration device, showroom podium, stacked basements, refuge periodicity |
| **Generally reusable** | Envelope → loop → reserve zones → footprint order; module-based area algebra; the area-category identities (§2.2); height-band fixed-point iteration; per-level parking-system selection; the validation and scoring framework |

### Appendix B: correlation, causation, optimisation and learned approximations (§8 of the brief)

- **Causation is known by construction.** The generator *is* the causal model. Parameter → geometry → metric is deterministic code, so "what does d_max do?" is answered exactly by re-running with d_max changed (a one-at-a-time or Sobol sweep), not by regression.
- **Correlation** in sweep data can mislead. Parameters that are coupled through calibration will appear correlated even with no direct link: when FSI is locked, n_floors and depth are anti-correlated *because the solver forces it*. Always state whether a plot is conditioned on calibration being on.
- **Sensitivity analysis.** Morris screening, with about 20 × (k + 1) runs, ranks parameters cheaply. Sobol indices, from about 1,000 × (k + 2) runs, split variance into main effects and interactions. Expected ranking for carpet: n_floors ≈ d_max > module_w > core position > σ.
- **Surrogates.** Gradient-boosted trees or a Gaussian process fitted to (params → metrics) are *learned approximations* for instant preview and for BO once evaluation gets expensive. They must never replace the generator for the final scheme. Display R² and hold-out error.
- **Fit lines.** Partial-dependence and SHAP plots show the fitted relationships per parameter. A linear or LOESS fit on the scatter is descriptive only.
- **Heuristic rules** are the §3 [R] items: expert shortcuts encoded as deterministic code. **Optimisation** is the search over the parameters those rules expose.
