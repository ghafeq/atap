"""
Draws the 3D pictures of the types of premises and of the covers. All of them come from this file, so they stay one family.
Run: /Applications/Blender.app/Contents/MacOS/Blender --background --factory-startup --python art/render.py -- public
"""
import math
import os
import sys

import bpy
from mathutils import Vector

OUT = os.path.abspath(sys.argv[sys.argv.index("--") + 1])
os.makedirs(OUT, exist_ok=True)

# Teal of Atap, with warm neutrals and one yellow for what the picture is about.
COLOURS = {
    "teal": "#12958c", "deep": "#0b5f5a", "mint": "#a9e3dc", "white": "#fbfaf6", "wall": "#f3ede1",
    "ground": "#d3dedb", "glass": "#7cc8d6", "yellow": "#f7b32b", "coral": "#ee7f62", "dark": "#33424a",
}


def linear(value):
    return value / 12.92 if value <= 0.04045 else ((value + 0.055) / 1.055) ** 2.4


def material(name):
    found = bpy.data.materials.get(name)
    if found:
        return found
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    code = COLOURS[name].lstrip("#")
    shader = made.node_tree.nodes["Principled BSDF"]
    shader.inputs["Base Color"].default_value = (*[linear(int(code[i:i + 2], 16) / 255) for i in (0, 2, 4)], 1)
    shader.inputs["Roughness"].default_value = 0.25 if name == "glass" else 0.5
    return made


def finish(thing, colour, bevel, move=(0, 0, 0)):
    thing.data.materials.append(material(colour))
    if bevel:
        soft = thing.modifiers.new("Soft", "BEVEL")
        soft.width, soft.segments, soft.limit_method = bevel, 5, "ANGLE"
    for face in thing.data.polygons:
        face.use_smooth = True
    thing.location += Vector(move)
    return thing


def box(size, at, colour, bevel=0.05, turn=(0, 0, 0)):
    """`at` is the middle of its bottom."""
    bpy.ops.mesh.primitive_cube_add(size=1, location=(at[0], at[1], at[2] + size[2] / 2), rotation=turn)
    thing = bpy.context.object
    thing.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return finish(thing, colour, bevel)


def tube(radius, depth, at, colour, turn=(0, 0, 0), bevel=0.03):
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=radius, depth=depth, location=at, rotation=turn)
    return finish(bpy.context.object, colour, bevel)


def ring(radius, thick, at, colour, turn):
    bpy.ops.mesh.primitive_torus_add(major_radius=radius, minor_radius=thick, major_segments=64, minor_segments=24, location=at, rotation=turn)
    return finish(bpy.context.object, colour, 0)


def prism(points, depth, at, colour, bevel=0.06):
    """A flat shape in X and Z that gets a depth in Y."""
    half = depth / 2
    count = len(points)
    corners = [(x, -half, z) for x, z in points] + [(x, half, z) for x, z in points]
    faces = [tuple(range(count)), tuple(reversed(range(count, 2 * count)))]
    faces += [(i, i + count, (i + 1) % count + count, (i + 1) % count) for i in range(count)]
    mesh = bpy.data.meshes.new("Prism")
    mesh.from_pydata(corners, [], faces)
    thing = bpy.data.objects.new("Prism", mesh)
    bpy.context.collection.objects.link(thing)
    bpy.context.view_layer.objects.active = thing
    bpy.ops.object.select_all(action="DESELECT")
    thing.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.mesh.normals_make_consistent(inside=False)
    bpy.ops.object.mode_set(mode="OBJECT")
    return finish(thing, colour, bevel, at)


def ground(width, depth):
    box((width, depth, 0.16), (0, 0, -0.16), "ground", 0.075)


def shop(x=0, y=0, width=2.2, height=1.75, depth=1.5, awning="teal", wall="wall", stripes=5):
    front = y - depth / 2
    box((width, depth, height), (x, y, 0), wall, 0.07)
    box((width + 0.14, depth + 0.14, 0.2), (x, y, height), awning, 0.07)
    door = width * 0.27
    box((door, 0.08, height * 0.52), (x + width * 0.27, front, 0.02), "deep", 0.03)
    box((width * 0.44, 0.08, height * 0.36), (x - width * 0.17, front, height * 0.16), "glass", 0.03)
    # The awning: sloped stripes, each with a round end.
    piece = (width + 0.16) / stripes
    for i in range(stripes):
        colour = awning if i % 2 == 0 else "white"
        at = x - (width + 0.16) / 2 + piece * (i + 0.5)
        box((piece, 0.68, 0.09), (at, front - 0.25, height * 0.7), colour, 0.02, (math.radians(24), 0, 0))
        tube(piece / 2, 0.07, (at, front - 0.555, height * 0.7 - 0.085), colour, (math.radians(90), 0, 0), 0.015)


def leased():
    ground(3.5, 3)
    shop(-0.25, 0.3)
    # A signed contract.
    tilt = (math.radians(-12), 0, math.radians(8))
    page = bpy.data.objects.new("Contract", None)
    bpy.context.collection.objects.link(page)
    parts = [box((0.98, 0.09, 1.3), (0, 0, 0), "white", 0.04)]
    for z, long in ((1.02, 0.62), (0.83, 0.62), (0.64, 0.4)):
        parts.append(box((long, 0.05, 0.08), (-0.31 + long / 2, -0.05, z), "teal", 0.02))
    parts.append(tube(0.17, 0.07, (0.22, -0.06, 0.3), "yellow", (math.radians(90), 0, 0)))
    for part in parts:
        part.parent = page
    page.location, page.rotation_euler = (1.0, -1.02, 0.02), tilt


def owned():
    ground(3.5, 3)
    shop(-0.25, 0.3)
    # A big closed padlock.
    lock = bpy.data.objects.new("Lock", None)
    bpy.context.collection.objects.link(lock)
    up = (math.radians(90), 0, 0)
    parts = [
        # The lower half of the ring is inside the body.
        ring(0.3, 0.1, (0, 0, 0.98), "dark", up),
        tube(0.1, 0.4, (-0.3, 0, 0.8), "dark"),
        tube(0.1, 0.4, (0.3, 0, 0.8), "dark"),
        box((1.0, 0.42, 0.84), (0, 0, 0), "yellow", 0.12),
        tube(0.12, 0.06, (0, -0.21, 0.5), "dark", up, 0.02),
        box((0.1, 0.06, 0.26), (0, -0.21, 0.2), "dark", 0.02),
    ]
    for part in parts:
        part.parent = lock
    lock.location, lock.rotation_euler = (0.95, -1.0, 0.02), (0, 0, math.radians(8))


def several():
    ground(3.7, 3.1)
    shop(-0.78, 0.62, 1.5, 2.0, 1.25, "coral", "white", 5)
    shop(0.85, 0.5, 1.5, 1.4, 1.25, "teal", "wall", 5)
    shop(-0.1, -0.78, 1.45, 1.1, 0.9, "yellow", "white", 5)


def home():
    ground(3.6, 3)
    x, y = -0.35, 0.35
    prism([(-0.95, 0), (0.95, 0), (0.95, 1.25), (0, 2.1), (-0.95, 1.25)], 1.6, (x, y, 0), "wall")
    for side in (-1, 1):
        angle = math.atan2(0.85, 0.95) * side
        roof = box((1.5, 1.9, 0.17), (0, 0, 0), "teal", 0.06)
        roof.rotation_euler = (0, angle, 0)
        roof.location = (x + side * 0.52, y, 1.74)
    box((0.26, 0.26, 0.75), (x + 0.55, y + 0.35, 1.6), "coral", 0.04)
    box((0.5, 0.08, 0.86), (x - 0.3, y - 0.8, 0.02), "deep", 0.03)
    box((0.52, 0.08, 0.46), (x + 0.42, y - 0.8, 0.5), "glass", 0.03)
    # A van, for work without a fixed place.
    vx, vy = 0.72, -0.95
    box((1.0, 0.66, 0.68), (vx - 0.22, vy, 0.17), "yellow", 0.08)
    box((0.5, 0.64, 0.42), (vx + 0.46, vy, 0.17), "yellow", 0.09)
    prism([(0, 0), (0.4, 0), (0.16, 0.32), (0, 0.32)], 0.56, (vx + 0.26, vy, 0.52), "glass", 0.04)
    for wheel in (-0.4, 0.42):
        for side in (-0.33, 0.33):
            tube(0.185, 0.14, (vx + wheel, vy + side, 0.185), "dark", (math.radians(90), 0, 0), 0.04)
            tube(0.075, 0.16, (vx + wheel, vy + side, 0.185), "white", (math.radians(90), 0, 0), 0.02)


def liability():
    """A sign on a wet floor: someone can slip."""
    ground(3.5, 3)
    # Each part is a little higher than the last, so no two surfaces lie in the same place.
    for i, (x, y, wide, deep) in enumerate(((0.75, -0.85, 0.62, 0.4), (1.15, -0.55, 0.36, 0.26), (0.2, -1.12, 0.3, 0.18))):
        drop = tube(1, 0.04 + i * 0.006, (x, y, 0.02 + i * 0.003), "glass", (0, 0, 0), 0)
        drop.scale = (wide, deep, 1)
        for face in drop.data.polygons:
            face.use_smooth = False
    lean = math.radians(11)
    shape = [(-0.72, 0), (0.72, 0), (0.46, 2.15), (-0.46, 2.15)]
    back = prism(shape, 0.13, (0, 0, 0), "yellow", 0.05)
    back.location, back.rotation_euler = (-0.3, 0.72, 0.02), (lean, 0, 0)
    front = bpy.data.objects.new("Sign", None)
    bpy.context.collection.objects.link(front)
    parts = [
        prism(shape, 0.13, (0, 0, 0), "yellow", 0.05),
        prism([(-0.1, 0.86), (0.1, 0.86), (0.17, 1.72), (-0.17, 1.72)], 0.08, (0, -0.07, 0), "dark", 0.03),
        tube(0.14, 0.08, (0, -0.07, 0.58), "dark", (math.radians(90), 0, 0), 0.02),
    ]
    for part in parts:
        part.parent = front
    front.location, front.rotation_euler = (-0.3, -0.24, 0.02), (-lean, 0, 0)
    box((0.62, 0.3, 0.16), (-0.3, 0.24, 2.08), "dark", 0.06)


def equipment():
    """A toolbox, and a hammer in front of it."""
    ground(3.5, 3)
    x, y = -0.1, 0.3
    box((2.3, 1.2, 0.95), (x, y, 0), "teal", 0.1)
    box((2.4, 1.3, 0.42), (x, y, 0.98), "teal", 0.12)
    box((2.34, 1.24, 0.08), (x, y, 0.92), "deep", 0.02)
    for side in (-0.65, 0.65):
        box((0.3, 0.12, 0.44), (x + side, y - 0.64, 0.74), "yellow", 0.04)
    for side in (-0.55, 0.55):
        box((0.16, 0.2, 0.42), (x + side, y, 1.36), "dark", 0.05)
    tube(0.11, 1.4, (x, y, 1.78), "dark", (0, math.radians(90), 0), 0.04)
    tube(0.09, 1.35, (0.35, -0.95, 0.12), "coral", (0, math.radians(90), math.radians(12)), 0.04)
    box((0.28, 0.72, 0.28), (1.02, -0.81, 0.02), "dark", 0.06, (0, 0, math.radians(12)))


def light(name, at, power, size):
    data = bpy.data.lights.new(name, "AREA")
    data.energy, data.size = power, size
    lamp = bpy.data.objects.new(name, data)
    bpy.context.collection.objects.link(lamp)
    lamp.location = at
    lamp.rotation_euler = (Vector((0, 0, 0.8)) - lamp.location).to_track_quat("-Z", "Y").to_euler()


def stage():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    scene.cycles.samples = 96
    scene.cycles.use_denoising = True
    scene.render.resolution_x = scene.render.resolution_y = 384
    scene.render.film_transparent = True
    scene.view_settings.view_transform = "Standard"
    scene.render.image_settings.file_format = "WEBP"
    scene.render.image_settings.color_mode = "RGBA"
    scene.render.image_settings.quality = 88
    world = bpy.data.worlds.new("World")
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs[0].default_value = (0.92, 0.97, 1, 1)
    world.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    scene.world = world
    light("Key", (-4, -6, 8), 560, 4)
    light("Fill", (7, -4, 4), 160, 5)
    lens = bpy.data.cameras.new("Camera")
    lens.type, lens.ortho_scale = "ORTHO", 4.7
    camera = bpy.data.objects.new("Camera", lens)
    bpy.context.collection.objects.link(camera)
    camera.location = (6.2, -10, 6.6)
    camera.rotation_euler = (Vector((0, 0, 0.78)) - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.camera = camera


# The folders and names in public/.
PICTURES = {
    "premises/leased-shop": leased, "premises/owned-shop": owned, "premises/several-shops": several, "premises/home": home,
    "covers/public-liability": liability, "covers/business-equipment": equipment,
}
# Names at the end draw only those pictures.
for name in sys.argv[sys.argv.index("--") + 2:] or PICTURES:
    draw = PICTURES[name]
    stage()
    draw()
    bpy.context.scene.render.filepath = os.path.join(OUT, f"{name}.webp")
    bpy.ops.render.render(write_still=True)
