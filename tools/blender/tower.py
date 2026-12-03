"""Novaterra Tower for AUDIT TRAIL.

Builds the HQ tower (13 world floors + lobby + crown) and a surrounding city,
exports a GLB for the browser (materials are named so three.js can restyle
them), and renders a key-art still with Cycles.

Run:  python tower.py <out_dir> [--render]
"""
import math
import random
import sys

import bpy
import bmesh
from mathutils import Vector

OUT = sys.argv[1] if len(sys.argv) > 1 else "/tmp/tower"
DO_RENDER = "--render" in sys.argv
random.seed(7)

FLOORS = 13
BAND_H = 1.25
LOBBY_H = 1.7
W = 3.0
TWIST_DEG = 2.4

# ---------------------------------------------------------------- helpers
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene


def mat(name, color, emission=None, strength=0.0, rough=0.4, metal=0.0, alpha=1.0, transmission=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*color, 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if transmission:
        b.inputs["Transmission Weight"].default_value = transmission
    if emission:
        b.inputs["Emission Color"].default_value = (*emission, 1)
        b.inputs["Emission Strength"].default_value = strength
    if alpha < 1:
        b.inputs["Alpha"].default_value = alpha
    return m


def srgb(hexstr):
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


M_GLASS = mat("M_Glass", srgb("#1a2350"), rough=0.08, metal=0.6)
M_SLAB = mat("M_Slab", srgb("#2c3366"), rough=0.5, metal=0.3)
M_FIN = mat("M_Fin", srgb("#8d95c2"), rough=0.3, metal=0.9)
M_STRIP = mat("M_Strip", srgb("#f5a524"), emission=srgb("#f5a524"), strength=6.0)
M_BEACON = mat("M_Beacon", srgb("#d9433b"), emission=srgb("#d9433b"), strength=25.0)
M_GROUND = mat("M_Ground", srgb("#0b0e26"), rough=0.18, metal=0.0)
M_CITY = mat("M_City", srgb("#141a40"), rough=0.6, metal=0.1)
M_INTERIOR = mat("M_Interior", srgb("#f7d28a"), emission=srgb("#f7c873"), strength=1.6)


def box(name, size, loc, material, rot_z=0.0, bevel=0.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.scale = size
    o.rotation_euler[2] = math.radians(rot_z)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        md = o.modifiers.new("bevel", "BEVEL")
        md.width = bevel
        md.segments = 2
        md.limit_method = "ANGLE"
        bpy.ops.object.modifier_apply(modifier="bevel")
    o.data.materials.append(material)
    return o


def join(objs, name):
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object
    o.name = name
    return o


# ---------------------------------------------------------------- tower
tower_parts = []

# Lobby with canopy
lobby = box("Lobby", (W + 0.6, W + 0.6, LOBBY_H), (0, 0, LOBBY_H / 2), M_GLASS, bevel=0.12)
canopy = box("Canopy", (W + 1.8, 1.2, 0.08), (0, -(W + 0.6) / 2 - 0.5, LOBBY_H * 0.72), M_SLAB)
lobby_glow = box("LobbyGlow", (W + 0.4, W + 0.4, LOBBY_H * 0.8), (0, 0, LOBBY_H * 0.45), M_INTERIOR)

base_z = LOBBY_H
fins_all = []
for f in range(FLOORS):
    z0 = base_z + f * BAND_H
    rot = f * TWIST_DEG
    glass = box(f"Glass_{f:02d}", (W, W, BAND_H - 0.12), (0, 0, z0 + BAND_H / 2 + 0.03), M_GLASS, rot, bevel=0.22)
    slab = box(f"Slab_{f:02d}", (W + 0.22, W + 0.22, 0.12), (0, 0, z0 + 0.06), M_SLAB, rot, bevel=0.2)
    strip = box(f"Strip_{f:02d}", (W + 0.26, W + 0.26, 0.035), (0, 0, z0 + 0.135), M_STRIP, rot, bevel=0.2)
    # warm interior slab that three.js can brighten when a floor is unlocked
    inner = box(f"Inner_{f:02d}", (W - 0.25, W - 0.25, BAND_H - 0.45), (0, 0, z0 + BAND_H / 2 + 0.03), M_INTERIOR, rot)
    # vertical fins on each face
    for side in range(4):
        ang = math.radians(rot + side * 90)
        nx, ny = math.cos(ang), math.sin(ang)
        tx, ty = -ny, nx
        for k in range(-2, 3):
            off = k * (W / 5.2)
            loc = (nx * (W / 2 + 0.05) + tx * off, ny * (W / 2 + 0.05) + ty * off, z0 + BAND_H / 2 + 0.03)
            fin = box("fin", (0.06, 0.06, BAND_H - 0.12), loc, M_FIN, math.degrees(ang))
            fins_all.append(fin)

fins = join(fins_all, "Fins")

# Crown: stepped setbacks + antenna + beacon
top = base_z + FLOORS * BAND_H
rot_top = FLOORS * TWIST_DEG
c1 = box("Crown_1", (W - 0.4, W - 0.4, 0.7), (0, 0, top + 0.35), M_SLAB, rot_top, bevel=0.2)
c2 = box("Crown_2", (W - 1.2, W - 1.2, 0.6), (0, 0, top + 1.0), M_GLASS, rot_top + 4, bevel=0.15)
c3 = box("Crown_Strip", (W - 1.12, W - 1.12, 0.04), (0, 0, top + 0.72), M_STRIP, rot_top + 4, bevel=0.15)
bpy.ops.mesh.primitive_cylinder_add(vertices=10, radius=0.05, depth=2.6, location=(0, 0, top + 2.6))
antenna = bpy.context.active_object
antenna.name = "Antenna"
antenna.data.materials.append(M_FIN)
bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.12, location=(0, 0, top + 3.95))
beacon = bpy.context.active_object
beacon.name = "Beacon"
beacon.data.materials.append(M_BEACON)

# ---------------------------------------------------------------- ground + city
bpy.ops.mesh.primitive_plane_add(size=140, location=(0, 0, 0))
ground = bpy.context.active_object
ground.name = "Ground"
ground.data.materials.append(M_GROUND)

city = []
GRID = 3.4
for gx in range(-14, 15):
    for gy in range(-14, 15):
        cx, cy = gx * GRID, gy * GRID
        d = math.hypot(cx, cy)
        if d < 7.5 or d > 46:
            continue
        # leave avenues: skip every 4th row/col
        if gx % 4 == 0 or gy % 4 == 0:
            continue
        if random.random() < 0.18:
            continue
        w = random.uniform(1.6, 2.9)
        dd = random.uniform(1.6, 2.9)
        falloff = max(0.25, 1.0 - d / 60)
        h = max(0.8, random.lognormvariate(0.9, 0.55) * 2.2 * falloff)
        if d < 14:
            h = min(h, 9.0)
        b = box("blk", (w, dd, h), (cx + random.uniform(-0.3, 0.3), cy + random.uniform(-0.3, 0.3), h / 2), M_CITY)
        city.append(b)
city_obj = join(city, "City")

# ---------------------------------------------------------------- export GLB
bpy.ops.object.select_all(action="SELECT")
bpy.ops.export_scene.gltf(
    filepath=f"{OUT}/novaterra-tower.glb",
    export_format="GLB",
    use_selection=False,
    export_apply=True,
    export_yup=True,
    export_materials="EXPORT",
    export_normals=True,
    export_texcoords=False,
)
print("GLB exported")

if not DO_RENDER:
    sys.exit(0)

# ---------------------------------------------------------------- key art render
# City windows: emissive brick pattern driven by object coords
nt = M_CITY.node_tree
bsdf = nt.nodes["Principled BSDF"]
tc = nt.nodes.new("ShaderNodeTexCoord")
brick = nt.nodes.new("ShaderNodeTexBrick")
brick.inputs["Scale"].default_value = 2.6
brick.inputs["Mortar Size"].default_value = 0.08
brick.inputs["Bias"].default_value = 0.55
brick.inputs["Brick Width"].default_value = 0.42
brick.inputs["Row Height"].default_value = 0.3
brick.offset = 0.0
brick.inputs["Color1"].default_value = (1.0, 0.72, 0.35, 1)
brick.inputs["Color2"].default_value = (0.01, 0.012, 0.03, 1)
brick.inputs["Mortar"].default_value = (0.004, 0.005, 0.015, 1)
noise = nt.nodes.new("ShaderNodeTexNoise")
noise.inputs["Scale"].default_value = 3.0
ramp = nt.nodes.new("ShaderNodeValToRGB")
ramp.color_ramp.elements[0].position = 0.55
ramp.color_ramp.elements[1].position = 0.6
mix = nt.nodes.new("ShaderNodeMixRGB")
mix.blend_type = "MULTIPLY"
mix.inputs["Fac"].default_value = 1.0
nt.links.new(tc.outputs["Object"], brick.inputs["Vector"])
nt.links.new(tc.outputs["Object"], noise.inputs["Vector"])
nt.links.new(noise.outputs["Fac"], ramp.inputs["Fac"])
nt.links.new(brick.outputs["Color"], mix.inputs[1])
nt.links.new(ramp.outputs["Color"], mix.inputs[2])
nt.links.new(brick.outputs["Color"], bsdf.inputs["Emission Color"])
bsdf.inputs["Emission Strength"].default_value = 1.4

# Light only some tower floors for the poster (first three "unlocked")
for f in range(FLOORS):
    o = bpy.data.objects[f"Inner_{f:02d}"]
    if f > 2:
        o.hide_render = True

world = bpy.data.worlds.new("Night")
scene.world = world
world.use_nodes = True
bg = world.node_tree.nodes["Background"]
sky = world.node_tree.nodes.new("ShaderNodeTexGradient")
mp = world.node_tree.nodes.new("ShaderNodeMapping")
tcw = world.node_tree.nodes.new("ShaderNodeTexCoord")
rampw = world.node_tree.nodes.new("ShaderNodeValToRGB")
rampw.color_ramp.elements[0].color = (*srgb("#1b1f4d"), 1)
rampw.color_ramp.elements[1].color = (*srgb("#05061a"), 1)
mp.inputs["Rotation"].default_value = (0, math.radians(-90), 0)
world.node_tree.links.new(tcw.outputs["Generated"], mp.inputs["Vector"])
world.node_tree.links.new(mp.outputs["Vector"], sky.inputs["Vector"])
world.node_tree.links.new(sky.outputs["Fac"], rampw.inputs["Fac"])
world.node_tree.links.new(rampw.outputs["Color"], bg.inputs["Color"])
bg.inputs["Strength"].default_value = 0.8

# Moon-ish cool key from behind + warm fill from plaza
bpy.ops.object.light_add(type="AREA", location=(-12, 14, 26))
key = bpy.context.active_object
key.data.energy = 4200
key.data.size = 10
key.data.color = srgb("#9aa6ff")
key.rotation_euler = (math.radians(50), 0, math.radians(-140))
bpy.ops.object.light_add(type="AREA", location=(4, -9, 1.2))
fill = bpy.context.active_object
fill.data.energy = 900
fill.data.size = 4
fill.data.color = srgb("#f5a524")
fill.rotation_euler = (math.radians(80), 0, math.radians(20))

bpy.ops.object.camera_add(location=(-17.0, -27.0, 13.5))
cam = bpy.context.active_object
cam.data.lens = 42
cam.data.dof.use_dof = True
cam.data.dof.focus_distance = 32
cam.data.dof.aperture_fstop = 5.6
direction = Vector((2.6, 0, 9.0)) - cam.location
cam.rotation_euler = direction.to_track_quat("-Z", "Y").to_euler()
cam.data.shift_x = -0.16
scene.camera = cam

scene.render.engine = "CYCLES"
scene.cycles.device = "CPU"
scene.cycles.samples = 40
scene.cycles.use_denoising = True
scene.cycles.max_bounces = 4
scene.render.resolution_x = 1600
scene.render.resolution_y = 900
scene.render.film_transparent = False
scene.view_settings.view_transform = "AgX"
scene.view_settings.look = "AgX - Punchy"
scene.render.image_settings.file_format = "PNG"
scene.render.filepath = f"{OUT}/keyart.png"
bpy.ops.render.render(write_still=True)
print("Render done")
