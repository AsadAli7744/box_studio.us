"""Trace Box Studio logo PNG into a detailed SVG (vector paths, not a raster)."""

from pathlib import Path

import numpy as np
from PIL import Image

SRC = Path(
    r"C:\Users\DEV-MTJF\.cursor\projects\c-Users-DEV-MTJF-Desktop-projects-mtjfz-boxstudio\assets\image-b50c2129-53ca-432f-81b6-e069c89c507d.png"
)
OUT_SVG = Path(r"C:\Users\DEV-MTJF\Desktop\projects\mtjfz\boxstudio\src\components\logo-mark.svg")
OUT_PNG = Path(r"C:\Users\DEV-MTJF\Desktop\projects\mtjfz\boxstudio\public\images\logo-box-studio.png")


def rdp(points, epsilon):
    if len(points) < 3:
        return points
    pts = np.asarray(points, dtype=float)
    start, end = pts[0], pts[-1]
    line = end - start
    norm = float(np.linalg.norm(line))
    if norm < 1e-9:
        dists = np.linalg.norm(pts - start, axis=1)
    else:
        # 2D cross magnitude
        dists = np.abs((pts[:, 0] - start[0]) * line[1] - (pts[:, 1] - start[1]) * line[0]) / norm
    idx = int(np.argmax(dists))
    if dists[idx] > epsilon:
        left = rdp(points[: idx + 1], epsilon)
        right = rdp(points[idx:], epsilon)
        return left[:-1] + right
    return [points[0], points[-1]]


def trace_component(mask):
    """Trace exterior boundary of a connected component (4-connected edge walk)."""
    h, w = mask.shape
    # Find top-left ink pixel
    ys, xs = np.where(mask)
    if len(xs) == 0:
        return []
    # start at leftmost of topmost
    y0 = int(ys.min())
    x0 = int(xs[ys == y0].min())

    # Only walk edge pixels: ink with a non-ink 4-neighbor
    edge = mask.copy()
    # Dilate inverse for edge detection
    from numpy import pad

    m = mask.astype(np.uint8)
    up = np.vstack([np.zeros((1, w), np.uint8), m[:-1, :]])
    down = np.vstack([m[1:, :], np.zeros((1, w), np.uint8)])
    left = np.hstack([np.zeros((h, 1), np.uint8), m[:, :-1]])
    right = np.hstack([m[:, 1:], np.zeros((h, 1), np.uint8)])
    is_edge = mask & ((up + down + left + right) < 4)
    if not is_edge.any():
        return []

    # ordered contour via neighbor following on edge pixels
    dirs = [(1, 0), (1, 1), (0, 1), (-1, 1), (-1, 0), (-1, -1), (0, -1), (1, -1)]
    # find start on edge
    ey, ex = np.where(is_edge)
    order = np.lexsort((ex, ey))
    sx, sy = int(ex[order[0]]), int(ey[order[0]])

    contour = []
    x, y = sx, sy
    back = 4
    for _ in range(int(is_edge.sum()) * 8 + 10):
        contour.append((x, y))
        found = None
        for i in range(8):
            di = (back + 1 + i) % 8
            dx, dy = dirs[di]
            nx, ny = x + dx, y + dy
            if 0 <= nx < w and 0 <= ny < h and is_edge[ny, nx]:
                found = (nx, ny, (di + 4) % 8)
                break
        if found is None:
            break
        x, y, back = found
        if (x, y) == (sx, sy) and len(contour) > 20:
            break
    return contour


def labeled_components(mask):
    """Simple flood-fill connected components."""
    h, w = mask.shape
    labels = np.zeros((h, w), dtype=np.int32)
    comps = {}
    current = 0
    for y in range(h):
        for x in range(w):
            if not mask[y, x] or labels[y, x]:
                continue
            current += 1
            stack = [(x, y)]
            pixels = []
            labels[y, x] = current
            while stack:
                cx, cy = stack.pop()
                pixels.append((cx, cy))
                for dx, dy in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    nx, ny = cx + dx, cy + dy
                    if 0 <= nx < w and 0 <= ny < h and mask[ny, nx] and not labels[ny, nx]:
                        labels[ny, nx] = current
                        stack.append((nx, ny))
            comps[current] = pixels
    return labels, comps


def main():
    im = Image.open(SRC).convert("RGBA")
    # Transparent PNG for raster fallback
    arr = np.array(im)
    white = (arr[:, :, 0] > 245) & (arr[:, :, 1] > 245) & (arr[:, :, 2] > 245)
    arr[:, :, 3] = np.where(white, 0, 255)
    OUT_PNG.parent.mkdir(parents=True, exist_ok=True)
    Image.fromarray(arr).save(OUT_PNG)

    gray = np.array(im.convert("L"))
    mask = gray < 200
    ys, xs = np.where(mask)
    pad = 4
    y0, y1 = max(0, int(ys.min()) - pad), min(gray.shape[0], int(ys.max()) + pad + 1)
    x0, x1 = max(0, int(xs.min()) - pad), min(gray.shape[1], int(xs.max()) + pad + 1)
    crop = mask[y0:y1, x0:x1]
    h, w = crop.shape

    # Invert for hole components: background inside letters
    # Strategy: trace all black components (letters + counters as white islands inside bounding boxes)
    # Use evenodd with:
    # 1) each letter outer from black CC
    # Actually better: one path per black CC and one path per white CC that is fully inside crop and not touching border

    labels_ink, ink_comps = labeled_components(crop)
    inv = ~crop
    # white regions not touching border = holes
    labels_bg, bg_comps = labeled_components(inv)

    def touches_border(pixels):
        for x, y in pixels:
            if x == 0 or y == 0 or x == w - 1 or y == h - 1:
                return True
        return False

    paths = []

    def component_mask(pixels):
        m = np.zeros((h, w), dtype=bool)
        for x, y in pixels:
            m[y, x] = True
        return m

    for cid, pixels in ink_comps.items():
        if len(pixels) < 20:
            continue
        m = component_mask(pixels)
        c = trace_component(m)
        if len(c) < 10:
            continue
        simp = rdp(c, 0.85)
        if simp[0] != simp[-1]:
            simp.append(simp[0])
        d = "M" + " L".join(f"{x} {y}" for x, y in simp) + " Z"
        paths.append((len(pixels), True, d))

    for cid, pixels in bg_comps.items():
        if len(pixels) < 15 or touches_border(pixels):
            continue
        m = component_mask(pixels)
        c = trace_component(m)
        if len(c) < 8:
            continue
        simp = rdp(c, 0.7)
        if simp[0] != simp[-1]:
            simp.append(simp[0])
        d = "M" + " L".join(f"{x} {y}" for x, y in simp) + " Z"
        paths.append((len(pixels), False, d))

    # outers first then holes helps some renderers; evenodd doesn't care
    paths.sort(key=lambda t: (-int(t[1]), -t[0]))
    body = "\n".join(f'  <path d="{d}"/>' for _, __, d in paths)
    svg = (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {w} {h}" '
        f'fill="currentColor" fill-rule="evenodd">\n{body}\n</svg>\n'
    )
    OUT_SVG.parent.mkdir(parents=True, exist_ok=True)
    OUT_SVG.write_text(svg, encoding="utf-8")
    print("png", OUT_PNG)
    print("svg", OUT_SVG, "paths", len(paths), "viewBox", w, h)


if __name__ == "__main__":
    main()
