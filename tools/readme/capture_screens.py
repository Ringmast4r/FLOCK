"""Films the map itself for the README: docs/media/demo.webp, 1200 x 720, ten pictures for every second of the page's clock.
Also keeps three stills for the tiles: data/screen-country.webp, data/screen-city.webp, data/screen-network.webp.

  py -3.13 -B capture_screens.py --standins FOLDER

The page is this repository's own index.html, and the cameras are the repository's own tiles (data/tiles). Nothing comes from the
network while it is filmed:

  - Leaflet 1.9.4 and Leaflet.markercluster 1.5.3, which the page loads from unpkg.com, come from FOLDER. Put the five files
    there first, named as this script prints them when one is missing.
  - The street map behind the cameras, which the live page loads from openstreetmap.org, is replaced by a plain map of land
    and sea drawn here from data/land-2048.png. So the film shows no streets and no place names. The live page does.
  - The search box asks nominatim.openstreetmap.org. It is not used here, and the request would be refused.

What happens in the film: the page opens on its own first view; the map flies to San Francisco; one click on a camera that
has sharing data; the page draws that camera's lines; the map pulls back to show the bay and where the lines go. The page's clock is moved
on a tenth of a second for each picture (Playwright's clock), so the film is smooth however busy the computer is.
"""
import argparse
import io
import math
import sys
import time

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

from render_hero import HERE, MEDIA

ROOT = HERE.parents[1]
ORIGIN = "https://flock.invalid"
W, H, STEP = 1200, 720, 100
STANDINS = {
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css": "leaflet_1.9.4_dist_leaflet.css",
    "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js": "leaflet_1.9.4_dist_leaflet.js",
    "https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css": "leaflet.markercluster_1.5.3_dist_MarkerCluster.css",
    "https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css": "leaflet.markercluster_1.5.3_dist_MarkerCluster.Default.css",
    "https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js": "leaflet.markercluster_1.5.3_dist_leaflet.markercluster.js",
}
KINDS = {".html": "text/html", ".json": "application/json", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".geojson": "application/json"}
CITY = (37.7690, -122.4380)                                    # San Francisco
AROUND = (37.60, -122.02)                                      # the bay around it, with room for the page's panel on the right


class Land:
    """The stand-in for the street map: land and sea, in the colours OpenStreetMap uses for them."""

    def __init__(self):
        self.mask = np.asarray(Image.open(HERE / "data" / "land-2048.png").convert("L"), np.float32) / 255
        self.made = {}

    def tile(self, z, x, y):
        if (z, x, y) not in self.made:
            n, at = 2 ** z, (np.arange(256) + 0.5) / 256
            lon = (x + at) / n * 360 - 180
            lat = np.degrees(np.arctan(np.sinh(math.pi * (1 - 2 * (y + at) / n))))
            h, w = self.mask.shape
            r, c = np.clip((90 - lat) / 180 * h - 0.5, 0, h - 1.001), np.clip((lon + 180) / 360 * w - 0.5, 0, w - 1.001)
            r0, c0 = r.astype(int), c.astype(int)
            fr, fc = (r - r0)[:, None], (c - c0)[None, :]
            m = self.mask                                           # between the mask's points: a smooth coast, not steps
            land = ((m[r0][:, c0] * (1 - fc) + m[r0][:, c0 + 1] * fc) * (1 - fr) + (m[r0 + 1][:, c0] * (1 - fc) + m[r0 + 1][:, c0 + 1] * fc) * fr) > 0.5
            rgb = np.where(land[..., None], np.array((242, 239, 233), np.uint8), np.array((170, 211, 223), np.uint8))
            out = io.BytesIO()
            Image.fromarray(rgb).save(out, "PNG")
            self.made[(z, x, y)] = out.getvalue()
        return self.made[(z, x, y)]


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--standins", required=True)
    a = ap.parse_args()
    standins = {url: (__import__("pathlib").Path(a.standins) / name) for url, name in STANDINS.items()}
    if missing := [f"{p.name}  <-  {url}" for url, p in standins.items() if not p.is_file()]:
        sys.exit("missing in the stand-in folder:\n  " + "\n  ".join(missing))
    land = Land()

    def serve(route):
        url = route.request.url.split("?")[0]
        if url in standins:
            return route.fulfill(status=200, body=standins[url].read_bytes(), headers={"content-type": KINDS[standins[url].suffix]})
        if ".tile.openstreetmap.org/" in url:
            z, x, y = (int(v) for v in url.rsplit(".", 1)[0].split("/")[-3:])
            return route.fulfill(status=200, body=land.tile(z, x, y), headers={"content-type": "image/png"})
        if url.startswith(ORIGIN + "/"):
            f = (ROOT / (url[len(ORIGIN) + 1:] or "index.html")).resolve()
            if ROOT in f.parents and f.is_file() and HERE not in f.parents:
                return route.fulfill(status=200, body=f.read_bytes(), headers={"content-type": KINDS.get(f.suffix, "application/octet-stream")})
            return route.fulfill(status=404, body="")
        route.abort()                                           # everything else: refused

    frames = []
    with sync_playwright() as p:
        browser = p.chromium.launch(args=["--use-angle=d3d11", "--ignore-gpu-blocklist", "--enable-gpu-rasterization"])
        page = browser.new_page(viewport={"width": W, "height": H})
        page.set_default_timeout(600_000)
        page.route("**/*", serve)
        page.clock.install()
        page.goto(f"{ORIGIN}/index.html")
        # the first view: wait until the page has loaded its tiles and put every camera on the map
        page.wait_for_function("typeof state !== 'undefined' && !!state.tileIndex && /^[\\d,]+$/.test(document.getElementById('cameraCount').textContent)")
        page.wait_for_function("state.loadedTiles.size > 0 && document.getElementById('loadingStatus').style.display === 'none'")
        page.wait_for_timeout(4000)                             # the page adds the purple and the blue cameras a moment after the red
        print("first view:", page.evaluate("state.loadedTiles.size"), "tiles,", page.evaluate("Object.keys(state.allMarkers).length"), "cameras on the map", flush=True)
        page.clock.pause_at(page.evaluate("Date.now()") + 1000)

        def film(n, what):
            began = time.time()
            for _ in range(n):
                page.clock.fast_forward(STEP)                    # one jump: the page draws once for each picture, not six times
                frames.append(Image.open(io.BytesIO(page.screenshot())).convert("RGB"))
            print(f"{what}: {n} pictures in {time.time() - began:.0f} s", flush=True)

        def settled(what):
            """Waits for the page, by asking it. (wait_for_function would wait for a clock that is stopped.)"""
            for _ in range(600):
                if page.evaluate(what):
                    return
                time.sleep(0.25)
            sys.exit("the page never got there: " + what)

        def keep(name):
            frames[-1].save(HERE / "data" / f"screen-{name}.webp", quality=90, method=6)

        film(12, 'the first view')
        keep("country")
        # "void": a Leaflet call answers with the map itself, and sending 72,000 cameras back here takes minutes
        page.evaluate(f"void state.map.flyTo([{CITY[0]}, {CITY[1]}], 13, {{ duration: 4 }})")
        film(40, 'the flight to the city')
        settled("state.map.getZoom() === 13 && document.getElementById('loadingStatus').style.display === 'none'")
        film(10, 'the city')
        keep("city")
        # one camera that has sharing data, the nearest to the middle of the picture
        spot = page.evaluate("""() => {
            const mid = state.map.getSize().divideBy(2); let best = null;
            for (const { marker, props } of Object.values(state.allMarkers)) {
                if (!(parseInt(props.pe_sharing_count) > 0) || !state.map.getBounds().contains(marker.getLatLng())) continue;
                const at = state.map.latLngToContainerPoint(marker.getLatLng()), far = at.distanceTo(mid);
                if (at.x > 420 && at.x < 1100 && at.y > 120 && at.y < 600 && (!best || far < best.far)) best = { x: at.x, y: at.y, far, who: props.operator || '' };
            }
            return best; }""")
        if not spot:
            sys.exit("no camera with sharing data in the picture")
        print("the click:", spot, flush=True)
        page.mouse.move(spot["x"] - 60, spot["y"] + 40)
        film(2, 'the pointer comes')
        page.mouse.move(spot["x"], spot["y"])
        film(3, 'the pointer arrives')
        page.mouse.click(spot["x"], spot["y"])
        film(12, 'after the click')
        if not page.evaluate("state.networkViewActive === true"):
            sys.exit("the click did not open a camera's network")
        page.evaluate(f"void (state.map.closePopup(), state.map.flyTo([{AROUND[0]}, {AROUND[1]}], 10, {{ duration: 3 }}))")
        film(30, 'pulling back')
        settled("document.getElementById('loadingStatus').style.display === 'none'")
        film(20, 'the network')
        keep("network")
        print("the network:", page.evaluate("document.getElementById('networkTitle').textContent.trim()"), flush=True)
        browser.close()

    MEDIA.mkdir(parents=True, exist_ok=True)
    file, quality = MEDIA / "demo.webp", 78
    while True:
        frames[0].save(file, save_all=True, append_images=frames[1:], duration=STEP, loop=0, quality=quality, method=4)
        print(f"{file.name}: {len(frames)} pictures, {len(frames) * STEP / 1000:.0f} seconds, {file.stat().st_size // 1024} KB at quality {quality}", flush=True)
        if file.stat().st_size <= 4_500_000 or quality <= 48:
            break
        quality -= 10


if __name__ == "__main__":
    main()
