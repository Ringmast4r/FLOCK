"""Counts what the map shows, so that no number in the README or in its pictures is typed by hand.

  py -3.13 -B facts.py        prints the counts and writes data/facts.json and data/facts-run.txt

It reads the same files the map reads: data/tiles/index.json and the tiles it lists, camera_networks.json and
police_precincts_usa.geojson. A camera is called Flock, ALPR or other by the same rule as index.html (getCameraType):
"Flock" if the maker or brand says so, else "ALPR" if surveillance:type is ALPR, else "other".
Standard library only.
"""
import collections
import io
import json
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[1]
DATA = HERE / "data"


def kind(p):
    maker = (p.get("manufacturer") or p.get("brand") or "").lower()
    if "flock" in maker:
        return "flock"
    return "alpr" if (p.get("surveillance:type") or "").upper() == "ALPR" else "other"


def main():
    index = json.loads((ROOT / "data" / "tiles" / "index.json").read_text(encoding="utf-8"))
    kinds, makers, operators, zones, shapes = (collections.Counter() for _ in range(5))
    cameras = tile_bytes = shared_in_tiles = with_figures = 0
    pages = set()
    west = east = 0
    for tile in index["tiles"].values():
        file = ROOT / tile["path"]
        tile_bytes += file.stat().st_size
        t = json.loads(file.read_text(encoding="utf-8"))
        shared_in_tiles += len(t.get("networks", []))
        for f in t["features"]:
            p = f["properties"]
            cameras += 1
            if "pe_sharing_count" in p:                         # figures from the agency's own transparency page
                with_figures += 1
                if p.get("pe_portal_url"):
                    pages.add(p["pe_portal_url"])
            kinds[kind(p)] += 1
            if p.get("manufacturer") or p.get("brand"):
                makers[p.get("manufacturer") or p.get("brand")] += 1
            if p.get("operator"):
                operators[p["operator"]] += 1
            if p.get("surveillance:zone"):
                zones[p["surveillance:zone"]] += 1
            if p.get("camera:type"):
                shapes[p["camera:type"]] += 1
            if f["geometry"]["coordinates"][0] < -30:
                west += 1
            else:
                east += 1
    networks = json.loads((ROOT / "camera_networks.json").read_text(encoding="utf-8"))
    links = sum(len(n["connections"]) for n in networks)
    agencies = {n["from_name"] for n in networks} | {c["to_name"] for n in networks for c in n["connections"]}
    precincts = json.loads((ROOT / "police_precincts_usa.geojson").read_text(encoding="utf-8"))["features"]
    cities = sorted({f["properties"].get("city") or f["properties"].get("source_file") for f in precincts})

    facts = {
        "cameras": cameras, "index_says": index["total_cameras"], "tiles": len(index["tiles"]), "tile_zoom": index["zoom"],
        "tile_megabytes": round(tile_bytes / 1e6, 1),
        "flock": kinds["flock"], "alpr": kinds["alpr"], "other": kinds["other"],
        "west_of_30w": west, "east_of_30w": east,
        "sharing_records": len(networks), "sharing_sources": len({n["from_name"] for n in networks}), "sharing_links": links, "agencies_named": len(agencies),
        "most_shared": max(n["sharing_count"] for n in networks),
        "with_agency_figures": with_figures, "agency_pages": len(pages),
        "precinct_shapes": len(precincts), "precinct_cities": len(cities),
        "makers": makers.most_common(10), "makers_named": sum(makers.values()), "operators": operators.most_common(10),
        "zones": zones.most_common(8), "shapes": shapes.most_common(6),
    }
    DATA.mkdir(exist_ok=True)
    (DATA / "facts.json").write_text(json.dumps(facts, ensure_ascii=False, indent=1) + "\n", encoding="utf-8", newline="\n")

    out = io.StringIO()
    say = lambda *a: print(*a, file=out)
    say(f"{cameras:>8,}  cameras in {facts['tiles']} tiles ({facts['tile_megabytes']} MB); the index says {facts['index_says']:,}")
    say(f"{kinds['flock']:>8,}  Flock            red on the map")
    say(f"{kinds['alpr']:>8,}  other ALPR       purple")
    say(f"{kinds['other']:>8,}  other cameras    blue")
    say()
    say(f"{len(networks):>8,}  cameras with sharing data, of {facts['sharing_sources']} agencies")
    say(f"{links:>8,}  links from those cameras to {len(agencies):,} named agencies")
    say(f"{len(precincts):>8,}  police district shapes, from {len(cities)} city files")
    say()
    say("  maker or brand, where one is given")
    for name, n in facts["makers"][:8]:
        say(f"    {name:<28}{n:>8,}")
    text = out.getvalue()
    (DATA / "facts-run.txt").write_text(text, encoding="utf-8", newline="\n")
    sys.stdout.reconfigure(encoding="utf-8")
    print(text, end="")


if __name__ == "__main__":
    main()
