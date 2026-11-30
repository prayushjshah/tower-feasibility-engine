"""Validate an IFC file against the IFC schema and build every element's geometry.

    pip install ifcopenshell
    python tools/validate_ifc.py site/samples/reference_g29_tower.ifc

Exits non-zero if there is any schema or where-rule error, or any element whose geometry fails.
"""
import sys
import ifcopenshell, ifcopenshell.geom, ifcopenshell.validate

path = sys.argv[1] if len(sys.argv) > 1 else "site/samples/reference_g29_tower.ifc"
f = ifcopenshell.open(path)
print(f"{path}: schema {f.schema}, {len(list(f)):,} entities")

log = ifcopenshell.validate.json_logger()
ifcopenshell.validate.validate(f, log)
for e in log.statements[:10]:
    print("  schema:", str(e.get("message"))[:200])
print(f"schema and where-rule errors: {len(log.statements)}")

settings = ifcopenshell.geom.settings()
ok = bad = 0
for p in f.by_type("IfcProduct"):
    if not p.Representation:
        continue
    try:
        shape = ifcopenshell.geom.create_shape(settings, p)
        if len(shape.geometry.verts):
            ok += 1
        else:
            bad += 1
    except Exception as ex:
        bad += 1
        print(f"  geometry failed: {p.is_a()} {p.Name}: {ex}")
print(f"geometry: {ok:,} ok, {bad} failed")
sys.exit(1 if log.statements or bad else 0)
