"""Renders the README's moving picture: docs/media/hero.webp, 1200 x 630, 120 frames, 4 seconds, no seam.

  py -3.13 -B render_hero.py --stills 0 0.25 0.5    look first: the stills go to the folder it prints
  py -3.13 -B render_hero.py --frames 120           the whole loop; takes a while, run it in the background. A stopped run goes on
                                                    where it was, so pass --fresh after changing the scene

The scene (hero.html, hero.js, three.js in vendor/) runs in headless Chromium through Playwright's request routing: no local server.
Every frame is three layers drawn larger and scaled down: the hat and the cameras, their mirror image under the floor, and rings and sparks.
This script puts them on the ground, adds the glow of everything bright, and lays the type (type.html) on top.

--cpu draws in software on two processor cores at the lowest priority, so whatever else the PC is doing does not notice.
Nothing is written into the repository but the finished picture: stills and frames go to the system's temporary folder.
"""
import argparse
import base64
import ctypes
import io
import mimetypes
import os
import shutil
import sys
import tempfile
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parent
MEDIA = HERE.parents[1] / "docs" / "media"
WORK = Path(tempfile.gettempdir()) / "flock-readme"
W, H = 1200, 630
ORIGIN = "https://hero.invalid"
LARGEST = 4_700_000                                        # bytes; GitHub pages with larger pictures open slowly
ACCENT = np.array((232, 96, 184), np.float32)              # E860B8: 731B56, the colour of this repository, with the lamp on
WARM = np.array((255, 236, 214), np.float32)


def quiet():
    """Lowest priority and the last two processors, for this process and the browser it starts (Windows)."""
    if sys.platform == "win32":
        k = ctypes.windll.kernel32
        k.GetCurrentProcess.restype = ctypes.c_void_p
        k.SetPriorityClass(ctypes.c_void_p(k.GetCurrentProcess()), 0x40)
        n = os.cpu_count()
        k.SetProcessAffinityMask(ctypes.c_void_p(k.GetCurrentProcess()), ctypes.c_size_t(0b11 << (n - 2)))
    else:
        os.nice(19)


def serve_from(page):
    def serve(route):
        f = (HERE / (route.request.url[len(ORIGIN):].split("?")[0].lstrip("/") or "hero.html")).resolve()
        if HERE not in f.parents or not f.is_file():
            return route.fulfill(status=404, body="")
        kind = "text/javascript" if f.suffix == ".js" else mimetypes.guess_type(f.name)[0] or "application/octet-stream"
        route.fulfill(status=200, body=f.read_bytes(), headers={"content-type": kind})
    page.route("**/*", lambda route: serve(route) if route.request.url.startswith(ORIGIN) else route.abort())


def type_layer(browser):
    page = browser.new_page(viewport={"width": W, "height": H}, device_scale_factor=2)
    serve_from(page)
    page.goto(f"{ORIGIN}/type.html")
    page.wait_for_function("document.body.dataset.ready === '1'")
    page.evaluate("document.fonts.ready")
    assert page.evaluate("document.fonts.check('700 40px \"Cinzel Decorative\"') && document.fonts.check('500 13px \"DM Mono\"')")
    png = page.screenshot(omit_background=True)
    page.close()
    a = np.asarray(Image.open(io.BytesIO(png)).convert("RGBA"), np.float32) / 255
    a = np.concatenate([a[..., :3] * a[..., 3:], a[..., 3:]], -1)
    return np.stack([np.asarray(Image.fromarray(a[..., k]).resize((W, H), Image.LANCZOS)) for k in range(4)], -1).clip(0, 1)


def ground(floor):
    """Night: a magenta glow behind the scene, a line of light where the floor ends, a soft beam from above, a pool on the floor."""
    y, x = np.mgrid[0:H, 0:W].astype(np.float32)
    base = np.zeros((H, W, 3), np.float32) + np.array((3, 4, 6), np.float32)
    sky = np.clip(1 - np.hypot((x - W / 2) / (W * 0.60), (y - floor * 0.62) / (H * 0.66)), 0, 1) ** 1.6
    base += sky[..., None] * ACCENT * 0.16
    horizon = floor - 96
    line = np.exp(-np.abs(y - horizon) / 26) * np.clip(1 - np.abs(x - W / 2) / (W * 0.62), 0, 1) ** 0.7
    base += line[..., None] * ACCENT * 0.13
    beam = np.clip(1 - np.abs(x - W / 2) / (W * 0.10 + W * 0.20 * np.clip(y / floor, 0, 1.2)), 0, 1) ** 1.6 * np.clip(1.15 - y / (floor * 1.25), 0, 1)
    base += beam[..., None] * WARM * 0.055
    below = np.clip((y - horizon) / 40, 0, 1)[..., None]                       # the floor: darker than the sky
    base = base * (1 - below) + (base * 0.30 + np.array((3, 4.5, 6.5), np.float32)) * below
    pool = np.exp(-(((x - W / 2) / (W * 0.34)) ** 2 + ((y - floor - 4) / (H * 0.080)) ** 2))
    base += pool[..., None] * (ACCENT * 0.09 + WARM * 0.045)
    edge = np.hypot((x - W / 2) / (W * 0.62), (y - H / 2) / (H * 0.80))
    return np.clip(base * np.clip(1.25 - edge * 0.55, 0.35, 1)[..., None], 0, 255) / 255


def over(under, layer, strength=1.0):
    """Lays a layer on a picture. The layer's colour is already weighted with its alpha."""
    return under * (1 - layer[..., 3:] * strength) + layer[..., :3] * strength


def blur(rgb, radius):
    small = Image.fromarray((np.clip(rgb, 0, 1) * 255).astype(np.uint8)).resize((W // 2, H // 2), Image.BILINEAR)
    return np.asarray(small.filter(ImageFilter.GaussianBlur(radius / 2)).resize((W, H), Image.BILINEAR), np.float32) / 255


class Scene:
    def __init__(self, p, cpu, scale):
        gl = ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"] if cpu else ["--use-angle=d3d11", "--ignore-gpu-blocklist"]
        self.browser = p.chromium.launch(args=gl)
        self.type = type_layer(self.browser)
        self.page = self.browser.new_page(viewport={"width": W, "height": H})
        self.page.set_default_timeout(600_000)
        serve_from(self.page)
        self.page.goto(f"{ORIGIN}/hero.html?w={round(W * scale)}&h={round(H * scale)}")
        self.page.wait_for_function("document.body.dataset.ready === '1' || !!document.body.dataset.error")
        if err := self.page.evaluate("document.body.dataset.error || ''"):
            raise SystemExit("the page says: " + err)
        print("drawing with", self.page.evaluate("glInfo()"), flush=True)
        self.floor = self.page.evaluate("floorY()") / scale
        self.ground = ground(self.floor)
        y = np.arange(H, dtype=np.float32)[:, None, None]
        self.fade = 0.34 * np.clip(1 - (y - self.floor) / (H * 0.27), 0, 1) ** 1.2

    def layer(self, phase, name):
        url = self.page.evaluate(f"renderFrame({phase}, '{name}')")
        im = Image.open(io.BytesIO(base64.b64decode(url.split(",", 1)[1]))).convert("RGBA")
        a = np.asarray(im, np.float32) / 255                                   # what comes back is already weighted with its alpha
        if im.size != (W, H):
            a = np.stack([np.asarray(Image.fromarray(a[..., k]).resize((W, H), Image.LANCZOS)) for k in range(4)], -1)
        return a.clip(0, 1)

    def frame(self, phase):
        mirror = self.layer(phase, "mirror")
        soft = Image.fromarray((mirror * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(2.2))
        img = over(self.ground, np.asarray(soft, np.float32) / 255, self.fade)
        img = over(img, self.layer(phase, "solid"))
        img = over(img, self.layer(phase, "fx"))
        bright = np.clip(img - 0.70, 0, 1) * np.array((1.6, 1.0, 1.4), np.float32)
        img = img + blur(bright, 6) * 0.65 + blur(bright, 26) * 0.95
        return Image.fromarray((over(img, self.type).clip(0, 1) * 255 + 0.5).astype(np.uint8))


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--stills", nargs="*", type=float, default=[])
    ap.add_argument("--frames", type=int, default=0)
    ap.add_argument("--scale", type=float, default=2.0, help="how much larger the layers are drawn before they are scaled down")
    ap.add_argument("--quality", type=int, default=80, help="where the packing starts; it goes down until the file is small enough")
    ap.add_argument("--cpu", action="store_true")
    ap.add_argument("--fresh", action="store_true", help="throw away the frames of an earlier run")
    a = ap.parse_args()
    if a.cpu:
        quiet()
    out = WORK / "frames"
    if a.fresh:
        shutil.rmtree(out, ignore_errors=True)
    out.mkdir(parents=True, exist_ok=True)
    print("working in", out, flush=True)
    with sync_playwright() as p:
        scene = Scene(p, a.cpu, a.scale)
        for phase in a.stills:
            t = time.time()
            scene.frame(phase).save(out / f"still-{phase:.3f}.png")
            print(f"still {phase} in {time.time() - t:.1f} s", flush=True)
        for i in range(a.frames):
            file = out / f"frame-{i:03d}.png"
            if not file.exists():
                scene.frame(i / a.frames).save(file)
                print(f"frame {i + 1} of {a.frames}", flush=True)
        scene.browser.close()
    if a.frames:
        files = [out / f"frame-{i:03d}.png" for i in range(a.frames)]
        frames = [Image.open(f).convert("RGB") for f in files]
        MEDIA.mkdir(parents=True, exist_ok=True)
        hero, quality = MEDIA / "hero.webp", a.quality
        while True:
            frames[0].save(hero, save_all=True, append_images=frames[1:], duration=round(4000 / a.frames), loop=0, quality=quality, method=4)
            print(f"{hero.name}: {hero.stat().st_size // 1024} KB at quality {quality}", flush=True)
            if hero.stat().st_size <= LARGEST or quality <= 50:
                break
            quality -= 5
        for f in files:
            f.unlink()
        print("DONE", flush=True)


if __name__ == "__main__":
    main()
