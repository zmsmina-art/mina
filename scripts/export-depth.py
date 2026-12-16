"""Bake single-channel inverse-depth fields for the portfolio's WebGL meshes.

Usage: python scripts/export-depth.py /path/to/model.onnx /path/to/masters
Inputs: calling.png, pastures.png and city.png (1672 x 941 lossless originals).
Depth Anything V2 Small, ONNX export from
https://huggingface.co/onnx-community/depth-anything-v2-small/resolve/main/onnx/model.onnx
SHA-256 afb6a5c28f3b6bf1618c6e43f02073ef9dfdc70e937502d51603e57b0a1df10c
Optional offline dependencies: numpy 1.26.4, pillow 11.3.0, onnxruntime 1.19.2.
Only the grayscale geometry data goes to the browser.
"""
import argparse
from pathlib import Path

import numpy as np
import onnxruntime as ort
from PIL import Image, ImageFilter


def smoothstep(lo, hi, value):
    x = np.clip((value - lo) / (hi - lo), 0, 1)
    return x * x * (3 - 2 * x)


def depth_field(model, file):
    with Image.open(file) as image:
        if image.size != (1672, 941):
            raise ValueError(f"Check the framing of {file}")
        # Patch size 14, matched to the full print extent with no cropping.
        rgb = np.asarray(image.convert("RGB").resize((924, 518), Image.Resampling.BICUBIC),
                         dtype=np.float32) / 255
    values = (rgb - [.485, .456, .406]) / [.229, .224, .225]
    feed = {"pixel_values": values.transpose(2, 0, 1)[None].astype(np.float32)}
    depth = model.run(None, feed)[0].squeeze()
    far, near = np.percentile(depth, (.1, 99.9))
    depth = np.clip((depth - far) / (near - far), 0, 1)

    # The flat gold suns and printed birds belong to the sky. Keep the mast,
    # sail, olive tree, shepherd and towers in front of them in world space.
    y, x = np.ogrid[0:941:518j, 0:1672:924j]
    if file.stem == "calling":
        depth[(x > 1470) & (y < 400)] = 0
        sky = 1 - smoothstep(455, 510, y)
        depth *= 1 - sky * (1 - smoothstep(.24, .31, depth))
        depth = depth ** .81
    elif file.stem == "pastures":
        sky = 1 - smoothstep(465, 510, y)
        depth *= 1 - sky * (1 - smoothstep(.21, .29, depth))
        depth = depth ** .78
    else:
        depth[(x < 1540) & (y < 275)] = 0
        depth[(x < 1130) & (y < 330)] = 0
        depth[(x > 1290) & (x < 1500) & (y < 315)] = 0
        sun = (x - 1295) ** 2 + (y - 332) ** 2 < 165 ** 2
        gold = rgb[:, :, 0] - rgb[:, :, 2] > .22
        depth[sun & gold] = 0
        # Expand the narrow distance range between the towers and the road.
        depth = np.sqrt(depth)

    # Extend occluding surfaces into the background slightly, then ease the
    # depth gradient across the mesh to avoid tearing along the engraved edges.
    field = Image.fromarray(np.rint(depth * 255).astype(np.uint8))
    return field.filter(ImageFilter.MaxFilter(7)).filter(ImageFilter.GaussianBlur(4))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("model", type=Path)
    parser.add_argument("masters", type=Path)
    args = parser.parse_args()
    session = ort.InferenceSession(str(args.model), providers=["CPUExecutionProvider"])
    destination = Path(__file__).resolve().parents[1] / "public/folio/depth"
    destination.mkdir(exist_ok=True, parents=True)
    for scene in ("calling", "pastures", "city"):
        field = depth_field(session, args.masters / f"{scene}.png")
        field.save(destination / f"{scene}.png", optimize=True)
