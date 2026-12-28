#!/usr/bin/env python3
# Copyright 2027 Sunday Protocol Games
# SPDX-License-Identifier: Apache-2.0
"""Makes content/art/sprites.js out of the paintings in art/drawings: python3 tools/shrink.py

A 16-bit console had three bits each for red, green and blue, and a sprite could have 15 colors. So each painting is
cut out of its magenta, made very small, given its own 15 best colors, and each of those is moved to the nearest of
the 512. A picture is written down as text, as src/draw/sprites.js explains. Only the makers need this. It needs
Pillow, NumPy and SciPy."""
from pathlib import Path

import numpy as np
from PIL import Image
from scipy import ndimage

ROOT = Path(__file__).resolve().parent.parent
FROM = ROOT / "art" / "drawings"
LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz"


def grid(across, down):
    return [(x / across, y / down, (x + 1) / across, (y + 1) / down) for y in range(down) for x in range(across)]


VAN = 62 / 360  # one size for all five vans, whatever they show of their flanks
# sheet: (where on it, [(name, how wide it gets, or how much smaller), ...], colors, keep only what touches the thing)
SHEETS = {
    "van-behind": ([(0.02, 0, 0.37, 0.5), (0.38, 0, 0.67, 0.5), (0.69, 0, 1, 0.5), (0.17, 0.5, 0.48, 1), (0.52, 0.5, 0.86, 1)],
                   [(f"van{lean}", VAN) for lean in (-2, -1, 0, 1, 2)], 15, True),
    "traffic": (grid(4, 2), [("sedan", 62), ("mattress", 62), ("wagon", 62), ("hatchback", 58), ("bus", 74), ("truck", 70), ("pickup", 62), ("beetle", 52)], 15, True),
    "parade": (grid(3, 2), [("duck", 92), ("cake", 92), ("pencil", 84), ("tubas", 90), ("clowns", 60), ("mayor", 74)], 15, True),
    "early": (grid(3, 1), [("early-1", 78), ("early0", 66), ("early1", 78)], 15, False),
    "town": (grid(4, 2), [("house", 172), ("house2", 164), ("house3", 172), ("postoffice", 236), ("shop", 150), ("shop2", 146), ("shop3", 156), ("townhall", 190)], 15, True),
    "green": (grid(4, 2), [("tree", 92), ("pine", 76), ("autumn", 96), ("bush", 56), ("mailbox", 30), ("lamp", 26), ("sale", 80), ("rack", 62)], 15, True),
    "roadside": (grid(4, 2), [("diner", 176), ("station", 164), ("snail", 116), ("motel", 188), ("barrier", 52), ("digger", 110), ("barn", 176), ("gazebo", 150)], 15, True),
    "snail-faces": (grid(3, 2), [(f"face-{mood}", 52) for mood in ("smile", "left", "right", "talk", "oops", "proud")], 15, True),
    "clerk": (grid(2, 2), [(f"clerk-{mood}", 168) for mood in ("bored", "count", "doubt", "moved")], 15, True),
    "title-van": ([(0, 0, 1, 1)], [("title-van", 176)], 40, False),
}  # fmt: skip


def cut(picture):
    """The painting without its magenta, as numbers from 0 to 1: red, green, blue and how solid it is."""
    colors = np.asarray(picture.convert("RGB")).astype(float) / 255
    red, green, blue = colors[..., 0], colors[..., 1], colors[..., 2]
    pink = np.clip(np.minimum(red, blue) - green, 0, 1)
    behind = (pink > 0.55) & (np.abs(red - blue) < 0.3)
    solid = ~behind
    # The edge of the painting has a little magenta in it, so one ring of dots goes.
    solid = ndimage.binary_erosion(solid, iterations=1)
    return colors, solid


def find_things(solid, places):
    """For each place on the sheet, the largest thing whose middle is there, with what floats right above it (steam),
    but without what floats beside it (a sheet of paper, a spark). A thing may reach out of its place."""
    joined = ndimage.binary_dilation(solid, iterations=2)
    names, count = ndimage.label(joined)
    sizes = ndimage.sum(joined, names, range(1, count + 1))
    boxes = ndimage.find_objects(names)
    middles = [((box[1].start + box[1].stop) / 2, (box[0].start + box[0].stop) / 2) for box in boxes]
    tall, broad = solid.shape
    mains = []
    for left, top, right, bottom in places:
        inside = [i for i, (x, y) in enumerate(middles) if left * broad <= x < right * broad and top * tall <= y < bottom * tall]
        mains.append(max(inside, key=lambda i: sizes[i]))
    for main in mains:
        across, down = boxes[main][1], boxes[main][0]
        keep = names == main + 1
        for i, (x, y) in enumerate(middles):
            if i not in mains and sizes[i] > 400 and across.start < x < across.stop and down.start - 60 < y < down.stop:
                keep |= names == i + 1
        yield solid & keep


def shrink(colors, solid, wide, high, most):
    """Averages the painting's dots into large ones, and gives them their colors."""
    weight = Image.fromarray(solid.astype(np.float32)).resize((wide, high), Image.BOX)
    weight = np.asarray(weight)
    parts = [np.asarray(Image.fromarray((colors[..., part] * solid).astype(np.float32)).resize((wide, high), Image.BOX)) for part in range(3)]
    small = np.stack(parts, -1) / np.maximum(weight, 1e-6)[..., None]
    shown = weight > 0.5
    # Small pictures look washed out, so the colors get a little stronger.
    gray = small.mean(-1, keepdims=True)
    small = np.clip(gray + (small - gray) * 1.12, 0, 1)
    dots = Image.fromarray((small[shown][None] * 255).astype(np.uint8), "RGB")
    few = dots.quantize(most, method=Image.Quantize.MEDIANCUT, kmeans=4, dither=Image.Dither.NONE).convert("RGB")
    levels = np.round(np.asarray(few)[0].astype(float) / 255 * 7).astype(int)
    result = np.full((high, wide), "", dtype=object)
    result[shown] = ["".join(map(str, one)) for one in levels]
    return result


def shrink_to_fit(colors, solid, wide, most):
    rows, columns = np.where(solid)
    box = np.s_[rows.min() : rows.max() + 1, columns.min() : columns.max() + 1]
    return shrink(colors[box], solid[box], wide, round((np.ptp(rows) + 1) * wide / (np.ptp(columns) + 1)), most)


def inside(solid, place):
    """Everything outside of `place` is 0."""
    left, top, right, bottom = place
    tall, broad = solid.shape
    mask = np.zeros_like(solid)
    mask[int(top * tall) : int(bottom * tall), int(left * broad) : int(right * broad)] = True
    return mask


def write(result):
    high, wide = result.shape
    names = sorted({name for name in result.ravel() if name})
    assert len(names) <= len(LETTERS), len(names)
    letters = {name: LETTERS[index] for index, name in enumerate(names)} | {"": "."}
    flat = [letters[name] for name in result.ravel()]
    text, at = [], 0
    while at < len(flat):
        end = at
        while end < len(flat) and flat[end] == flat[at]:
            end += 1
        text.append(flat[at] + (str(end - at) if end - at > 1 else ""))
        at = end
    return f"[{wide}, {high}, '{' '.join(names)}', '{''.join(text)}']"


def main():
    made = {}
    for sheet, (places, things, most, only_touching) in SHEETS.items():
        colors, solid = cut(Image.open(FROM / f"{sheet}.png"))
        things_there = find_things(solid, places) if only_touching else (solid * 1.0 * inside(solid, place) > 0 for place in places)
        for here, (name, size) in zip(things_there, things):
            rows, columns = np.where(here)
            box = np.s_[rows.min() : rows.max() + 1, columns.min() : columns.max() + 1]
            here, paint = here[box], colors[box]
            wide = round(here.shape[1] * size) if size < 1 else size
            high = round(here.shape[0] * wide / here.shape[1])
            made[name] = write(shrink(paint, here, wide, high, most))
    # The title comes in two parts, because the second one is stamped on the first. The stamp's upper edge divides them.
    colors, solid = cut(Image.open(FROM / "logo-b.png"))
    rows, columns = np.indices(solid.shape)
    edge = 568 + (columns - 77) * (396 - 568) / (1451 - 77)
    for name, part, wide in (("title-extension", solid & (rows < edge), 196), ("title-granted", solid & (rows >= edge), 188)):
        made[name] = write(shrink_to_fit(colors, part, wide, 24))
    room = Image.open(FROM / "post-office.png").convert("RGB").resize((336, 224), Image.BOX).crop((16, 0, 336, 224))
    room = np.asarray(room).astype(float) / 255
    made["room"] = write(shrink(room, np.ones(room.shape[:2], bool), 320, 224, 48))

    lines = "\n".join(f"  '{name}': {text}," for name, text in made.items())
    (ROOT / "content/art/sprites.js").write_text(
        "// Copyright 2027 Sunday Protocol Games\n\n"
        "// Every painted picture in the game, made by tools/shrink.py from art/drawings. Don't change it by hand.\n"
        "// A picture is its width, its height, its colors, and its dots: a letter is a color (A is the first), a point\n"
        "// is nothing, and a number says how many of them there are in a row.\n\n"
        f"export const SPRITES = {{\n{lines}\n}}; // prettier-ignore\n"
    )
    print(len(made), "pictures,", (ROOT / "content/art/sprites.js").stat().st_size // 1024, "kB")


main()
