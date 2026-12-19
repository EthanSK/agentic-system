"""Bake the real Blender scene and export its 11 articulated surfaces for Three.js. — GPT-6.3 Astra"""
import json
from math import radians

import bpy
from mathutils import Matrix


def export(folder, parts, camera, scene, pose, count):
    objects = list(parts.values())
    # Serialize in camera space so the poster, draggable mesh and fallback frames line up.
    # Normalise to a unit viewport, looking from +Z with Y up. — GPT-6.3 Astra
    poses = []
    for frame in range(count):
        pose(frame)
        bpy.context.view_layer.update()
        view = camera.matrix_world.inverted()
        view[2][3] = 0
        to_view = Matrix.Scale(1 / camera.data.ortho_scale, 4) @ view
        poses.append([[round(v, 6) for col in (to_view @ o.matrix_world).col for v in col] for o in objects])
    pose(0)
    bpy.context.view_layer.update()
    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    # Apply bevels, then unwrap all pieces together so each surface has its own texels.
    bpy.ops.object.convert(target="MESH")
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=radians(63), island_margin=0.008, margin_method="FRACTION")
    bpy.ops.object.mode_set(mode="OBJECT")
    surfaces = []
    for obj in objects:
        mesh = obj.data
        mesh.calc_loop_triangles()
        uv = mesh.uv_layers.active.data
        vertices, indices = {}, []
        for triangle in mesh.loop_triangles:
            for i in triangle.loops:
                point = mesh.vertices[mesh.loops[i].vertex_index].co
                key = tuple(round(v, 6) for v in (*point, *uv[i].uv))
                indices.append(vertices.setdefault(key, len(vertices)))
        surfaces.append(dict(name=obj.name, points=[v for pt in vertices for v in pt], indices=indices))
    model = dict(parts=surfaces, poses=poses)
    (folder / "sculpture.json").write_text(json.dumps(model, separators=(",", ":")) + "\n")

    # Capture contact shadows and procedural pigment once. The browser draws only when
    # someone changes the pose or angle, with no runtime shader noise or lights. — GPT-6.3 Astra
    atlas = bpy.data.images.new("Paint and light", width=1536, height=1536, alpha=False, float_buffer=True)
    for material in {o.active_material for o in objects}:
        nodes = material.node_tree.nodes
        sink = nodes.new("ShaderNodeTexImage")
        sink.image = atlas
        nodes.active = sink
    scene.cycles.samples = 24
    scene.cycles.max_bounces = 4
    scene.render.image_settings.color_mode = "RGB"
    bpy.ops.object.bake(type="COMBINED", margin=5, use_clear=True)
    atlas.save_render(str(folder / "paint.png"), scene=scene)
