"""Photograph the original fitted Wand on transparent film for the app map.

Run via scripts/artwork.ts with a checkout of the pinned public Wand project.
The reference renderer owns the geometry, pose, camera and studio lighting.
"""
import hashlib
from pathlib import Path
import runpy
import sys

import bpy

base, output = map(Path, sys.argv[sys.argv.index("--") + 1:])
renderer = base / "magic-wand/scripts/render_icon.py"
assembly = base / "magic-wand/hardware/xiao-wand-dashboard/assembly.bin"
for file, expected in (
    (renderer, "fc2d8bc19c30fa1bee1c2e89ade6fea875cbbcd4334644e66775b1815e164007"),
    (assembly, "0083402d7f6e7cf873c7c3c4071747b328cde4d674c9c9ae4a59ffaf501562e0"),
):
    if hashlib.sha256(file.read_bytes()).hexdigest() != expected:
        raise ValueError("Check the public Magic Wand sources before updating the icon")

source = runpy.run_path(str(renderer))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 24
scene.cycles.use_denoising = True
scene.cycles.seed = 6
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Medium High Contrast"
scene.world = bpy.data.worlds.new("Studio")
scene.world.color = (0.34, 0.34, 0.34)
source["fitted_wand"]()
source["studio"]()
# Ethan wanted the device itself, without the blue gradient behind it.
for obj in list(scene.objects):
    if obj.type == "MESH" and obj.name != "Wand" or obj.name in {"Sky", "Twilight", "Pool"}:
        bpy.data.objects.remove(obj, do_unlink=True)
if "Wand" not in scene.objects:
    raise ValueError("Missing assembled Wand")
scene.render.resolution_x = scene.render.resolution_y = 448
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.render.filepath = str(output.resolve())
bpy.ops.render.render(write_still=True)
