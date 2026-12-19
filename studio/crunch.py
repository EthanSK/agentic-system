"""Articulate the map's original Blender blocks for the optional FUTURE gag. — GPT-6.3 Astra"""
import json
import sys
from math import radians
from pathlib import Path

import bpy
from mathutils import Matrix, Vector
from bpy_extras.object_utils import world_to_camera_view

root = Path(__file__).resolve().parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(root))
from assembly import scene, cam

# The hinge sits inside the blue and graphite blocks. As the stack tips, the outer plates
# split into a pair of levers. Each end rolls towards the centre for a crunch. — GPT-6.3 Astra
layout = json.loads((root.parent / "src/crunch.json").read_text())
count = layout["columns"] * layout["rows"]
tip_frame = layout["tipFrame"]
bend_frames = count - 1 - tip_frame
if min(tip_frame, bend_frames) < 1:
    raise ValueError("The pose sheet needs room for both motions")
parts = {obj.name: obj for obj in scene.objects if obj.type == "MESH"}
bpy.context.view_layer.update()
rest_scale = cam.data.ortho_scale
rest = {key: obj.matrix_world.copy() for key, obj in parts.items()}
shoulders = {"Crown", "Power centre", "Black inset", "Top yoke", "Side plate"}
feet = {"Lower return", "Return flange", "Lower contact"}


def pose(index):
    tip = min(1, index / tip_frame)
    flex = max(0, (index - tip_frame) / bend_frames)
    cam.data.ortho_scale = rest_scale + 1.45 * tip + 3.15 * tip * (1 - tip)
    for name, obj in parts.items():
        upper = name in shoulders
        lower = name in feet
        # The two levers pivot about the hip at slightly different rates. — GPT-6.3 Astra
        angle = -86 * tip
        if upper:
            angle += 66 * flex
        elif lower:
            angle -= 48 * flex**1.35
        else:
            angle += 12 * flex
        stretch = 1 + (0.42 if upper or lower else 0.04) * tip
        thin = Matrix.Diagonal((1 - 0.71 * tip, 1 - 0.32 * tip, 1, 1))
        turn = Matrix.Rotation(radians(angle), 4, "Y")
        joint = Vector((0, 0, 0.16 if upper else -0.16 if lower else 0))
        offset = Vector((-0.10 * tip - 0.28 * flex, 0, -1.34 * tip**3 - 0.20 * flex))
        pos = rest[name].translation
        anchor = joint + turn @ (thin @ Vector((pos.x, pos.y, stretch * pos.z)) - joint)
        if name == "Lower contact":
            anchor += Vector((0.10 * flex, 0, 0.18 * flex))
        obj.matrix_world = Matrix.Translation(offset + anchor) @ turn @ thin


# Check projected corners for every pose, including the in-between frames. — GPT-6.3 Astra
for frame in range(count):
    pose(frame)
    bpy.context.view_layer.update()
    points = [
        world_to_camera_view(scene, cam, obj.matrix_world @ Vector(p))
        for obj in parts.values()
        for p in obj.bound_box
    ]
    gap = min(min(p.x, 1 - p.x, p.y, 1 - p.y) for p in points)
    if gap < 0.012:
        raise ValueError(f"Pose {frame} too close to edge: {gap:.3f}")
scene.render.resolution_x = scene.render.resolution_y = 448
scene.cycles.samples = 10
scene.cycles.max_bounces = 3
folder = Path(sys.argv[sys.argv.index("--") + 1])
for index in range(count) if "--proof" not in sys.argv else (0, (tip_frame + 1) // 2, tip_frame, tip_frame + bend_frames // 2, count - 1):
    pose(index)
    scene.render.filepath = str(folder / f"{index}.png")
    bpy.ops.render.render(write_still=True)

if "--proof" not in sys.argv:
    from turntable import export
    export(folder, parts, cam, scene, pose, count)
