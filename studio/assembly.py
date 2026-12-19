"""Build the interlocking sculpture used on the app map and share card. — GPT-6.3 Astra"""
import bpy
import sys
import hashlib
import json
from pathlib import Path
from mathutils import Vector

root = Path(__file__).resolve().parent
preview = "--proof" in sys.argv
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.name = "AGENTIC SYSTEM"
scene.render.engine = "CYCLES"
scene.cycles.samples = 8 if preview else 48
scene.cycles.max_bounces = 5
scene.cycles.use_denoising = True
scene.cycles.seed = 379
scene.cycles.use_adaptive_sampling = True
scene.render.resolution_x = scene.render.resolution_y = 550 if preview else 1240
scene.render.resolution_percentage = 100
scene.render.film_transparent = True
# Exclude local paths and machine-specific render metadata from the public PNG. — GPT-6.3 Astra
for field in dir(scene.render):
    if field.startswith("use_stamp"):
        setattr(scene.render, field, False)
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGBA"
scene.view_settings.view_transform = "Standard"
scene.view_settings.exposure = -0.42
scene.world = bpy.data.worlds.new("White studio")
world = scene.world.node_tree.nodes.get("Background")
world.inputs[0].default_value = (0.70, 0.73, 0.82, 1)
world.inputs[1].default_value = 0.47
scene.unit_settings.system = "METRIC"
scene.unit_settings.scale_length = 0.1


def finish(name, color, metal, rough, grain=0.0):
    m = bpy.data.materials.new(name)
    m.diffuse_color = (*color, 1)
    tree = m.node_tree
    bs = tree.nodes.get("Principled BSDF")
    bs.inputs["Base Color"].default_value = (*color, 1)
    bs.inputs["Metallic"].default_value = metal
    bs.inputs["Roughness"].default_value = rough
    if grain:
        n = tree.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = 170
        n.inputs["Detail"].default_value = 2
        n.location = (-600, -220)
        bump = tree.nodes.new("ShaderNodeBump")
        bump.inputs["Strength"].default_value = grain
        bump.inputs["Distance"].default_value = 0.028
        bump.location = (-260, -180)
        tree.links.new(n.outputs["Fac"], bump.inputs["Height"])
        tree.links.new(bump.outputs["Normal"], bs.inputs["Normal"])
    return m


# Pigments and the site controls come from the same sampled sRGB swatches. — GPT-6.3 Astra
palette = json.loads((root.parent / "src/palette.json").read_text())


def pigment(name, tint=1):
    def linear(v):
        v = int(v, 16) / 255
        return (v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4) * tint

    return tuple(linear(palette[name][i : i + 2]) for i in (1, 3, 5))


def painted(name, key):
    base = pigment(key)
    m = finish(name, base, 0, 0.94, 0.18)
    tree = m.node_tree
    bs = tree.nodes.get("Principled BSDF")
    bs.inputs["Specular IOR Level"].default_value = 0.1

    def texture(scale, detail, x, y):
        n = tree.nodes.new("ShaderNodeTexNoise")
        n.inputs["Scale"].default_value = scale
        n.inputs["Detail"].default_value = detail
        n.inputs["Roughness"].default_value = 0.68
        n.location = (x, y)
        return n.outputs["Fac"]

    mix = tree.nodes.new("ShaderNodeMixRGB")
    mix.location = (-860, 430)
    mix.inputs[0].default_value = 0.3
    tree.links.new(texture(2.7, 7, -1160, 460), mix.inputs[1])
    tree.links.new(texture(114, 2, -1160, 120), mix.inputs[2])
    dye = tree.nodes.new("ShaderNodeValToRGB")
    dye.location = (-590, 500)
    ramp = dye.color_ramp
    ramp.interpolation = "B_SPLINE"
    ramp.elements[0].position = 0.29
    ramp.elements[0].color = (*pigment(key, 0.64), 1)
    ramp.elements[1].position = 0.73
    ramp.elements[1].color = (*(v * 0.86 + 0.14 for v in base), 1)
    ramp.elements.new(0.5).color = (*base, 1)
    tree.links.new(mix.outputs[0], dye.inputs[0])
    tree.links.new(dye.outputs[0], bs.inputs["Base Color"])
    tree.links.new(dye.outputs[0], bs.inputs["Emission Color"])
    bs.inputs["Emission Strength"].default_value = 0.25
    return m


clay = painted("Burnt coral", "clay")
violet = painted("Deep violet", "violet")
blue = painted("Powder blue", "blue")
aqua = painted("Aquamarine", "aqua")
lemon = painted("Lemon", "lemon")
black = finish("Aperture", (0.004, 0.003, 0.009), 0.03, 0.90, 0.08)


def block(name, centre, size, material, bevel=0.022):
    bpy.ops.mesh.primitive_cube_add(size=1, location=centre)
    ob = bpy.context.object
    ob.name = name
    ob.dimensions = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    ob.data.materials.append(material)
    if bevel:
        b = ob.modifiers.new("Edge highlights", "BEVEL")
        b.width = bevel
        b.segments = 4
        b.harden_normals = True
        ob.modifiers.new("Face normals", "WEIGHTED_NORMAL")
    return ob


# Unconnected slabs appear to clamp together across a sliver of white. — GPT-6.3 Astra
block("Lower return", (-0.28, -0.05, -1.565), (3.1, 2.98, 0.71), clay)
block("Return flange", (1.47, 0.15, -1.56), (0.422, 2.5, 0.70), black)
block("Lower contact", (-0.31, -0.705, -0.935), (0.77, 1.095, 0.335), lemon)
block("Keel", (1.029, -0.27, -0.437), (1.04, 2.65, 1.27), black)
block("Transverse", (-0.861, -0.233, -0.211), (2.36, 2.72, 0.67), blue)
block("Connector", (0.337, -0.30, -0.211), (0.075, 2.58, 0.63), aqua)
block("Top yoke", (-1.254, 0.08, 0.790), (0.735, 2.72, 0.76), lemon)
block("Side plate", (1.068, 0.23, 0.70), (0.81, 2.02, 0.60), aqua)
block("Crown", (-0.072, 0.09, 1.612), (3.68, 2.883, 0.575), violet)
block("Black inset", (-0.072, 0.2, 1.910), (1.55, 1.55, 0.063), black, 0.009)
block("Power centre", (-0.072, 0.2, 1.945), (0.79, 0.79, 0.036), lemon, 0.004)


def aim(o, point=(0, 0, 0)):
    o.rotation_euler = (Vector(point) - o.location).to_track_quat("-Z", "Y").to_euler()


def light(name, pos, power, w, h, tint=(1, 1, 1)):
    lamp = bpy.data.lights.new(name, "AREA")
    lamp.energy = power
    lamp.shape = "RECTANGLE"
    lamp.color = tint
    lamp.size = w
    lamp.size_y = h
    o = bpy.data.objects.new(name, lamp)
    scene.collection.objects.link(o)
    o.location = pos
    aim(o)


light("Softbox", (-4, -4, 7), 502, 4, 5)
light("Edge", (4, 3, 4), 270, 2, 5, (0.93, 0.96, 1))
light("Strip", (-4, -6, 0.5), 78, 1, 5)
light("Floor bounce", (4, -2, -4), 51, 4, 2)
bpy.ops.object.camera_add(location=(4.72, -14.5, 3.28))
cam = bpy.context.object
cam.name = "Orthographic"
cam.data.type = "ORTHO"
cam.data.ortho_scale = 5.11
aim(cam, (-0.13, 0, 0.04))
scene.camera = cam
if __name__ == "__main__":
    scene.render.filepath = str(root / "assembly.png")
    if preview:
        scene.render.filepath = sys.argv[-1]
    else:
        bpy.context.preferences.filepaths.save_version = 0
        scene.render.filepath = "//assembly.png"
        bpy.ops.wm.save_as_mainfile(filepath=str(root / "assembly.blend"), compress=True)
    bpy.ops.render.render(write_still=True)
    if not preview:
        # Invalidate the exported scene if its source, colours or image have changed. — GPT-6.3 Astra
        h = hashlib.sha256()
        for file in (Path(__file__), root.parent / "src/palette.json", root / "assembly.png"):
            h.update(file.read_bytes())
        (root / "assembly.sha256").write_text(h.hexdigest() + "\n")
