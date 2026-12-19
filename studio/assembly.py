"""Build the interlocking sculpture used on the app map and share card. — GPT-6.3 Astra"""
import bpy
import sys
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
scene.view_settings.exposure = -0.35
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


red = finish("Vermilion enamel", (0.97, 0.017, 0.0002), 0.43, 0.36, 0.14)
blue = finish("Cobalt anodised", (0.004, 0.024, 0.94), 0.50, 0.29, 0.14)
alu = finish("Satin aluminium", (0.61, 0.63, 0.65), 0.965, 0.235, 0.22)
chrome = finish("Polished surfaces", (0.76, 0.77, 0.78), 0.99, 0.105, 0.035)
black = finish("Graphite", (0.002, 0.002, 0.003), 0.56, 0.345, 0.30)
acid = finish("Sulphur", (0.84, 1, 0.001), 0.07, 0.235, 0.04)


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


# Four interlocking masses with two deep reveals. The model has no printed motifs. — GPT-6.3 Astra
block("Spine", (0, 0.12, 0), (0.86, 1.40, 3.45), black)
block("Lower return", (-0.28, -0.05, -1.565), (2.75, 2.98, 0.71), blue)
block("Return flange", (1.316, 0.15, -1.56), (0.422, 2.5, 0.70), chrome)
block("Rear shoe", (0.94, 0.83, -1.04), (1.12, 1.30, 0.32), black)
block("Lower bridge", (-0.34, 0.4, -0.944), (2.33, 1.88, 0.50), black)
block("Lower contact", (-0.31, -0.705, -0.935), (0.77, 1.095, 0.55), acid)
block("Keel", (1.029, -0.27, -0.437), (1.04, 2.65, 1.56), black)
block("Transverse", (-0.716, -0.233, -0.211), (2.36, 2.94, 0.938), alu)
block("Connector", (0.482, -0.30, -0.211), (0.075, 2.58, 0.80), chrome)
block("Top yoke", (-1.254, 0.08, 0.790), (0.735, 2.72, 1.11), red)
block("Recess", (0.12, 0.60, 0.797), (1.25, 1.44, 1.00), black)
block("Polished end", (1.068, 0.23, 0.70), (0.81, 2.02, 0.74), chrome)
block("Upper bearing", (0.21, 0.58, 1.146), (1.48, 1.59, 0.603), black)
block("Crown", (-0.072, 0.09, 1.612), (3.118, 2.883, 0.734), red)
block("Black inset", (-0.072, 0.2, 1.990), (1.36, 1.36, 0.063), black, 0.009)
block("Power centre", (-0.072, 0.2, 2.025), (0.58, 0.58, 0.036), acid, 0.004)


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


light("Softbox", (-4, -4, 7), 770, 4, 5)
light("Edge", (4, 3, 4), 590, 2, 5, (0.93, 0.96, 1))
light("Strip", (-4, -6, 0.5), 185, 1, 5)
light("Floor bounce", (4, -2, -4), 98, 4, 2)
bpy.ops.object.camera_add(location=(5.9, -11.5, 5.56))
cam = bpy.context.object
cam.name = "Orthographic"
cam.data.type = "ORTHO"
cam.data.ortho_scale = 5.68
aim(cam, (-0.13, 0, 0.04))
scene.camera = cam
scene.render.filepath = str(root / "assembly.png")
if preview:
    scene.render.filepath = sys.argv[-1]
else:
    bpy.context.preferences.filepaths.save_version = 0
    scene.render.filepath = "//assembly.png"
    bpy.ops.wm.save_as_mainfile(filepath=str(root / "assembly.blend"), compress=True)
bpy.ops.render.render(write_still=True)
