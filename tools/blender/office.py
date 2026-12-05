"""Novaterra Pay's office floor for Audit Trail: an isometric cutaway at night.

Rooms (x to the right, y to the back):
  back row   Boardroom | Meera's cabin | Exam room
  corridor
  front row  Cafeteria | GRC bay (your desk) | Bharat Data Vault (Pro, locked)

Run:
  python office.py scene <out_dir> [--size 2560x1600] [--samples 96]
      renders office-bg.png (whole floor), office-fg.png (front-row objects that can cover the
      character) and writes office-map.json (room outlines, door stops, label anchors)
  python office.py sprites <out_dir> [--samples 24]
      renders the player's character from the office camera: 2 looks x 6 ranks x 3 facings,
      cropped, with anchors in office-sprites.json
  python office.py preview <out_png> [--look a] [--rank 1]   (sample picture with the character placed)
"""
import math
import random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from holo import box, deg, emit_material, glass_material, metal_material, reset, ring, srgb  # noqa: E402
import avatar  # noqa: E402

args = sys.argv[1:]
MODE, OUT = args[0], args[1]
SIZE, SAMPLES, LOOK, RANK = (2560, 1600), 96, "a", 1
i = 2
while i < len(args):
    k, v = args[i], args[i + 1]
    if k == "--size":
        w, h = v.split("x")
        SIZE = (int(w), int(h))
    elif k == "--samples":
        SAMPLES = int(v)
    elif k == "--look":
        LOOK = v
    elif k == "--rank":
        RANK = int(v)
    i += 2

R = random.Random(4)


def mat(name, hexcol, rough=0.5, metal=0.0, emit=None, strength=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(hexcol), 1)
    b.inputs["Roughness"].default_value = rough
    b.inputs["Metallic"].default_value = metal
    if emit:
        b.inputs["Emission Color"].default_value = (*srgb(emit), 1)
        b.inputs["Emission Strength"].default_value = strength
    return m


M = {}


def noisy(name, hexcol, hexcol2, scale=40.0, rough=0.6, stretch=None, metal=0.0):
    """Base colour varied with noise: carpet tiles, wood grain."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    bsdf = nt.nodes["Principled BSDF"]
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Metallic"].default_value = metal
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping")
    if stretch:
        mp.inputs["Scale"].default_value = stretch
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = scale
    nz.inputs["Detail"].default_value = 6.0
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].color = (*srgb(hexcol), 1)
    ramp.color_ramp.elements[1].color = (*srgb(hexcol2), 1)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])
    nt.links.new(mp.outputs["Vector"], nz.inputs["Vector"])
    nt.links.new(nz.outputs["Fac"], ramp.inputs["Fac"])
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    return m


def materials():
    M["floor"] = noisy("floor", "#171c45", "#20265a", 60.0, 0.8)
    M["corridor"] = mat("corridor", "#2a3170", 0.12, 0.2)
    M["rug_board"] = noisy("rug_board", "#1c2a52", "#24365f", 80.0, 0.9)
    M["rug_cabin"] = noisy("rug_cabin", "#16342f", "#1d4038", 80.0, 0.9)
    M["rug_exam"] = noisy("rug_exam", "#1b2550", "#232f66", 80.0, 0.9)
    M["rug_bay"] = noisy("rug_bay", "#202552", "#292f63", 70.0, 0.9)
    M["wood_floor"] = noisy("wood_floor", "#5a4330", "#6e5239", 6.0, 0.45, (1.0, 18.0, 1.0))
    M["vaultfloor"] = mat("vaultfloor", "#2a2110", 0.4)
    M["wall"] = mat("wall", "#20254f", 0.7)
    M["trim"] = mat("trim", "#11153a", 0.4, 0.4)
    M["desk"] = mat("desk", "#d8dbe6", 0.45)
    M["wood"] = noisy("wood", "#7d5d3f", "#9a7652", 5.0, 0.4, (1.0, 14.0, 1.0))
    M["chair"] = mat("chair", "#2b3270", 0.6)
    M["dark"] = mat("dark", "#0d1030", 0.5, 0.3)
    M["plant"] = noisy("plant", "#1f6e43", "#3aa56a", 12.0, 0.7)
    M["pot"] = mat("pot", "#e6efe2", 0.6)
    M["glass"] = glass_material("glassp", "#a9b1d6", 0.15, 0.08)
    M["glass_amber"] = glass_material("glassa", "#f5a524", 0.35, 0.14)
    M["screen"] = emit_material("screen", "#5cc8ff", 3.0)
    M["screen_g"] = emit_material("screen_g", "#2ee69b", 3.0)
    M["screen_a"] = emit_material("screen_a", "#f5a524", 3.0)
    M["lamp"] = emit_material("lamp", "#fff1d6", 5.0)
    M["amber"] = emit_material("amberglow", "#f5a524", 5.0)
    M["green"] = emit_material("greenglow", "#2ee69b", 4.0)
    M["city"] = emit_material("city", "#ffd89a", 2.2)
    M["sky"] = mat("sky", "#0a0d2a", 1.0, 0, "#141a4a", 0.6)
    M["paper"] = mat("paper", "#e6efe2", 0.8)
    M["sticky"] = [mat(f"st{k}", c, 0.8) for k, c in enumerate(["#f5a524", "#2ee69b", "#5cc8ff", "#ff8a65"])]


def b(name, loc, size, m, rot=None):
    """Box from its centre and full size (x, y, z)."""
    return box(name, loc, (size[0] / 2, size[1] / 2, size[2] / 2), rot, m)


def cyl(name, loc, r, h, m, verts=32):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(m)
    return o


# ------------------------------------------------------------------ shell
X0, X1, Y0, Y1 = -9.0, 9.0, -5.5, 5.5
CY0, CY1 = -0.7, 0.7          # corridor
WALL_H = 2.7


def shell():
    b("floor", (0, 0, -0.05), (X1 - X0, Y1 - Y0, 0.1), M["floor"])
    b("corridor", (0, 0, 0.002), (X1 - X0, CY1 - CY0, 0.004), M["corridor"])
    b("vaultfloor", (6.0, (Y0 + CY0) / 2, 0.003), (6.0, CY0 - Y0, 0.006), M["vaultfloor"])
    b("rug_board", (-6.0, 3.1, 0.004), (5.4, 3.6, 0.008), M["rug_board"])
    b("rug_cabin", (0.0, 3.1, 0.004), (5.4, 3.6, 0.008), M["rug_cabin"])
    b("rug_exam", (6.0, 3.1, 0.004), (5.4, 3.6, 0.008), M["rug_exam"])
    b("floor_cafe", (-6.0, -3.1, 0.004), (5.8, 4.6, 0.008), M["wood_floor"])
    b("rug_bay", (-0.8, -3.1, 0.004), (4.6, 3.8, 0.008), M["rug_bay"])
    # exterior walls: back and left full height with windows; front and right low (cutaway)
    b("wall_back", (0, Y1 + 0.1, WALL_H / 2), (X1 - X0 + 0.2, 0.2, WALL_H), M["wall"])
    b("wall_left", (X0 - 0.1, 0, WALL_H / 2), (0.2, Y1 - Y0 + 0.2, WALL_H), M["wall"])
    b("curb_front", (0, Y0 - 0.1, 0.15), (X1 - X0 + 0.2, 0.2, 0.3), M["trim"])
    b("curb_right", (X1 + 0.1, 0, 0.15), (0.2, Y1 - Y0 + 0.2, 0.3), M["trim"])
    windows()
    # glass partitions with door gaps
    for x in (-3.0, 3.0):
        partition((x, CY1, x, Y1), door=None)          # between back rooms
        partition((x, Y0, x, CY0), door=None)          # between front rooms
    for x0, x1, gap in ((X0, -3.0, -5.6), (-3.0, 3.0, -1.0), (3.0, X1, 4.2)):
        partition((x0, CY1, x1, CY1), door=gap)        # back rooms to corridor
        partition((x0, CY0, x1, CY0), door=gap if gap != -1.0 else 0.4, amber=x0 == 3.0)  # front rooms


def partition(seg, door=None, amber=False):
    x0, y0, x1, y1 = seg
    horiz = abs(y1 - y0) < 1e-6
    length = abs(x1 - x0) if horiz else abs(y1 - y0)
    pieces = [(0, length)]
    if door is not None:
        d = (door - min(x0, x1)) if horiz else (door - min(y0, y1))
        pieces = [(0, d - 0.55), (d + 0.55, length)]
    for k, (a, c) in enumerate(pieces):
        if c - a <= 0.05:
            continue
        mid = (a + c) / 2
        if horiz:
            loc = (min(x0, x1) + mid, y0, WALL_H / 2)
            size = (c - a, 0.04, WALL_H)
        else:
            loc = (x0, min(y0, y1) + mid, WALL_H / 2)
            size = (0.04, c - a, WALL_H)
        b(f"glass_{x0}_{y0}_{k}", loc, size, M["glass_amber"] if amber else M["glass"])
        frame = M["amber"] if amber else M["trim"]
        b(f"frame_{x0}_{y0}_{k}", (loc[0], loc[1], WALL_H), (size[0] + 0.02, size[1] + 0.02, 0.05), frame)
        b(f"frameb_{x0}_{y0}_{k}", (loc[0], loc[1], 0.03), (size[0] + 0.02, size[1] + 0.02, 0.06), frame)


def logo():
    bpy.ops.object.text_add(location=(X0 + 0.02, 0.0, 2.25), rotation=(deg(90), 0, deg(90)))
    t = bpy.context.active_object
    t.data.body = "NOVATERRA PAY"
    t.data.align_x = "CENTER"
    t.data.size = 0.42
    t.data.extrude = 0.01
    t.data.materials.append(emit_material("logo", "#2ee69b", 6.0))


def windows():
    """Window strips on the outer walls with city lights behind."""
    for k in range(9):
        x = X0 + 1.0 + k * 2.0
        b(f"win_b{k}", (x, Y1, 1.55), (1.7, 0.03, 1.6), M["sky"])
        for n in range(R.randint(6, 12)):
            b(f"cl_b{k}{n}", (x + R.uniform(-0.75, 0.75), Y1 - 0.02, R.uniform(0.85, 2.2)), (0.06, 0.01, 0.05), M["city"])
    for k in range(5):
        y = Y0 + 1.1 + k * 2.2
        b(f"win_l{k}", (X0, y, 1.55), (0.03, 1.8, 1.6), M["sky"])
        for n in range(R.randint(6, 12)):
            b(f"cl_l{k}{n}", (X0 + 0.02, y + R.uniform(-0.8, 0.8), R.uniform(0.85, 2.2)), (0.01, 0.06, 0.05), M["city"])


# ------------------------------------------------------------------ furniture
def chair(loc, rot=0):
    x, y, z = loc
    c = Vector((math.sin(rot), -math.cos(rot), 0))
    b("seat", (x, y, 0.45), (0.45, 0.45, 0.08), M["chair"], (0, 0, rot))
    b("back", (x - c.x * 0.2, y - c.y * 0.2, 0.75), (0.45, 0.06, 0.55), M["chair"], (0, 0, rot))
    cyl("leg", (x, y, 0.22), 0.03, 0.44, M["dark"], 8)


def desk(loc, w=1.4, d=0.7, rot=0, screen="screen", mine=False):
    x, y, _ = loc
    b("desk", (x, y, 0.74), (w, d, 0.05), M["desk"], (0, 0, rot))
    for sx in (-1, 1):
        off = Vector((sx * (w / 2 - 0.05), 0, 0))
        off.rotate(__import__("mathutils").Euler((0, 0, rot)))
        b("dleg", (x + off.x, y + off.y, 0.37), (0.05, d - 0.05, 0.72), M["trim"], (0, 0, rot))
    back = Vector((0, d * 0.25, 0))
    back.rotate(__import__("mathutils").Euler((0, 0, rot)))
    b("monitor", (x + back.x, y + back.y, 1.02), (0.62, 0.03, 0.38), M["dark"], (0, 0, rot))
    fr = Vector((0, -0.02, 0))
    fr.rotate(__import__("mathutils").Euler((0, 0, rot)))
    b("mscreen", (x + back.x + fr.x, y + back.y + fr.y, 1.03), (0.56, 0.01, 0.32), M[screen], (0, 0, rot))
    ui = Vector((0, -0.03, 0))
    ui.rotate(__import__("mathutils").Euler((0, 0, rot)))
    for n in range(3):
        side = Vector((-0.12 + 0.03 * n, 0, 0))
        side.rotate(__import__("mathutils").Euler((0, 0, rot)))
        b("mui", (x + back.x + ui.x + side.x, y + back.y + ui.y + side.y, 1.1 - n * 0.07), (0.28 - n * 0.06, 0.005, 0.025), M["dark"], (0, 0, rot))
    if mine:   # your desk glows
        b("mine", (x, y, 0.765), (w + 0.06, d + 0.06, 0.01), M["amber"], (0, 0, rot))


def plant(loc, s=1.0):
    x, y, _ = loc
    cyl("pot", (x, y, 0.2 * s), 0.18 * s, 0.4 * s, M["pot"], 16)
    for k in range(5):
        a = k * 1.256 + R.uniform(-0.3, 0.3)
        r_ = 0.0 if k == 0 else 0.16 * s
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=(0.3 if k == 0 else 0.22) * s,
                                              location=(x + r_ * math.cos(a), y + r_ * math.sin(a), (0.8 if k == 0 else 0.62 + R.uniform(0, 0.25)) * s))
        o = bpy.context.active_object
        o.scale = (1, 1, 1.25)
        o.rotation_euler = (R.uniform(0, 1), R.uniform(0, 1), R.uniform(0, 3))
        o.data.materials.append(M["plant"])


def pendant(loc, r=0.25):
    x, y, _ = loc
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=r, radius2=r * 0.35, depth=0.22, location=(x, y, WALL_H - 0.3))
    bpy.context.active_object.data.materials.append(M["trim"])
    cyl("bulb", (x, y, WALL_H - 0.42), r * 0.8, 0.02, M["lamp"], 24)
    cyl("cord", (x, y, WALL_H - 0.05), 0.008, 0.3, M["dark"], 6)
    bpy.ops.object.light_add(type="POINT", location=(x, y, WALL_H - 0.5))
    lt = bpy.context.active_object
    lt.data.energy = 90
    lt.data.color = srgb("#ffe2b8")
    lt.data.shadow_soft_size = 0.4


def boardroom():
    cx, cy = -6.0, 3.1
    b("btable", (cx, cy, 0.74), (3.6, 1.3, 0.07), M["wood"])
    b("btable_base", (cx, cy, 0.37), (2.8, 0.5, 0.7), M["dark"])
    for k in range(4):
        x = cx - 1.35 + k * 0.9
        chair((x, cy - 1.0, 0), 0)
        chair((x, cy + 1.0, 0), math.pi)
    b("bscreen", (cx, Y1 - 0.02, 1.55), (2.4, 0.04, 1.3), M["dark"])
    b("bscreen_s", (cx, Y1 - 0.05, 1.55), (2.25, 0.01, 1.18), M["screen"])
    for k in range(5):  # a bar chart on the screen
        h = 0.2 + 0.15 * k
        b(f"bar{k}", (cx - 0.7 + k * 0.35, Y1 - 0.07, 1.05 + h / 2), (0.2, 0.01, h), M["screen_a"])
    pendant((cx - 0.9, cy, 0))
    pendant((cx + 0.9, cy, 0))


def cabin():
    cx, cy = 0.0, 3.1
    desk((cx, cy + 0.6, 0), 1.6, 0.8, math.pi, "screen_g")
    chair((cx, cy + 1.3, 0), math.pi)
    chair((cx - 0.4, cy - 0.3, 0), 0)
    chair((cx + 0.4, cy - 0.3, 0), 0)
    b("shelf", (cx + 2.4, Y1 - 0.25, 1.0), (1.2, 0.35, 2.0), M["wood"])
    for k in range(4):
        for n in range(5):
            if R.random() < 0.7:
                b("book", (cx + 1.95 + n * 0.2, Y1 - 0.3, 0.35 + k * 0.5), (0.12, 0.25, 0.32), M["sticky"][R.randrange(4)])
    plant((cx - 2.3, Y1 - 0.5, 0), 1.2)
    b("nameplate", (cx, CY1 + 0.03, 2.2), (1.2, 0.02, 0.22), M["green"])
    pendant((cx, cy, 0))


def exam_room():
    cx, cy = 6.0, 3.1
    for r_ in range(2):
        for c in range(3):
            x, y = cx - 1.7 + c * 1.7, cy - 0.7 + r_ * 1.5
            desk((x, y, 0), 1.1, 0.6, 0, "screen")
            chair((x, y - 0.6, 0), 0)
    # wall clock
    ring("clock", 0.42, 0.04, (cx, Y1 - 0.05, 2.0), (deg(90), 0, 0), M["amber"])
    b("hand1", (cx, Y1 - 0.08, 2.1), (0.03, 0.01, 0.22), M["amber"])
    b("hand2", (cx + 0.08, Y1 - 0.08, 2.0), (0.18, 0.01, 0.03), M["amber"])
    pendant((cx - 1.2, cy, 0))
    pendant((cx + 1.2, cy, 0))


def cafeteria():
    cx, cy = -6.0, -3.1
    for k, (x, y) in enumerate([(-7.2, -2.6), (-5.3, -2.3), (-6.4, -4.2)]):
        cyl("ctable", (x, y, 0.72), 0.45, 0.05, M["desk"], 32)
        cyl("cstem", (x, y, 0.36), 0.05, 0.7, M["dark"], 12)
        for a in range(3):
            ang = a * 2.094 + k
            cyl("stool", (x + 0.7 * math.cos(ang), y + 0.7 * math.sin(ang), 0.45), 0.18, 0.06, M["chair"], 16)
            cyl("stooll", (x + 0.7 * math.cos(ang), y + 0.7 * math.sin(ang), 0.22), 0.03, 0.44, M["dark"], 8)
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.05, depth=0.11, location=(x + 0.1, y, 0.8))
        bpy.context.active_object.data.materials.append(M["paper"])
    b("counter", (-4.2, -4.6, 0.5), (1.6, 0.6, 1.0), M["wood"])
    b("counter_top", (-4.2, -4.6, 1.02), (1.7, 0.7, 0.05), M["desk"])
    b("coffee", (-4.6, -4.6, 1.3), (0.4, 0.35, 0.5), M["dark"])
    b("coffee_l", (-4.6, -4.79, 1.4), (0.2, 0.01, 0.08), M["screen_g"])
    plant((-8.4, -4.9, 0), 1.0)
    pendant((-7.2, -2.6, 0), 0.2)
    pendant((-5.3, -2.3, 0), 0.2)
    pendant((-6.4, -4.2, 0), 0.2)


def grc_bay():
    for k, (x, y, rot) in enumerate([(-1.6, -2.3, 0), (0.0, -2.3, 0), (-1.6, -3.9, math.pi), (0.0, -3.9, math.pi)]):
        desk((x, y, 0), 1.4, 0.7, rot, "screen_g" if k else "screen", mine=(k == 0))
        chair((x, y - 0.65 if rot == 0 else y + 0.65, 0), rot)
    # whiteboard with sticky notes on the left partition
    b("wb", (-2.95, -3.1, 1.4), (0.03, 2.0, 1.1), M["paper"])
    for n in range(14):
        b("note", (-2.92, -3.95 + (n % 7) * 0.28, 1.15 + (n // 7) * 0.45), (0.01, 0.2, 0.2), M["sticky"][n % 4])
    plant((2.4, -4.9, 0), 1.1)
    pendant((-0.8, -2.3, 0))
    pendant((-0.8, -3.9, 0))


def data_vault():
    cx, cy = 6.0, -3.1
    # big round vault door on the back of the room (towards the front edge so it faces the camera)
    vx, vy = cx + 1.4, cy - 1.0
    b("vaultbox", (vx, vy + 0.3, 1.1), (2.4, 1.2, 2.2), M["trim"])
    cyl("vault", (vx, vy - 0.32, 1.2), 0.95, 0.12, M["dark"], 64).rotation_euler = (deg(90), 0, 0)
    ring("vring1", 0.92, 0.045, (vx, vy - 0.39, 1.2), (deg(90), 0, 0), M["amber"])
    ring("vring2", 0.55, 0.03, (vx, vy - 0.4, 1.2), (deg(90), 0, 0), M["amber"])
    for k in range(3):
        a = k * math.pi / 3
        b(f"spoke{k}", (vx, vy - 0.42, 1.2), (0.05, 0.02, 0.95), M["amber"], (0, a, 0))
    # server racks with amber lights
    for k in range(3):
        x = cx - 2.2 + k * 0.75
        b(f"rack{k}", (x, cy + 1.3, 1.0), (0.6, 0.9, 2.0), M["dark"])
        for n in range(8):
            b(f"rl{k}{n}", (x, cy + 1.3 - 0.46, 0.3 + n * 0.22), (0.4, 0.01, 0.03), M["amber"] if n % 3 else M["green"])
    # a floating padlock hologram: this room is part of Pro
    lock = emit_material("lock", "#f5a524", 7.0)
    ring("shackle", 0.22, 0.035, (cx - 1.2, cy - 1.2, 2.05), (deg(90), 0, 0), lock)
    b("lockbody", (cx - 1.2, cy - 1.2, 1.75), (0.5, 0.08, 0.4), lock)
    bpy.ops.object.light_add(type="POINT", location=(cx, cy, 1.6))
    lt = bpy.context.active_object
    lt.data.energy = 220
    lt.data.color = srgb("#f5a524")


def hologram(builder, loc, rot_z, scale=1.0):
    """One of the cast as a hologram bust on a projector pedestal."""
    import characters
    characters.CAMERA = False
    before = set(bpy.data.objects)
    builder(bpy.context.scene)
    new = [o for o in bpy.data.objects if o not in before]
    bpy.ops.object.empty_add(location=(0, 0, 0))
    root = bpy.context.active_object
    for o in new:
        o.parent = root
    root.location = (loc[0], loc[1], 0.72)
    root.rotation_euler = (0, 0, rot_z)
    root.scale = (scale, scale, scale)
    cyl("pedestal", (loc[0], loc[1], 0.4), 0.22, 0.8, M["trim"], 32)
    ring("pedring", 0.24, 0.012, (loc[0], loc[1], 0.81), (0, 0, 0), M["green"], 48)


def cast():
    import characters
    hologram(characters.build_meera, (0.0, 3.55), deg(180 + 20))
    hologram(characters.build_kabir, (-8.2, 3.1), deg(-90 + 15))
    hologram(characters.build_farah, (6.0, 1.45), deg(10))


def place_character(look, rank, loc, rot_z):
    before = set(bpy.data.objects)
    avatar.figure(look, rank, projector=True)
    new = [o for o in bpy.data.objects if o not in before]
    bpy.ops.object.empty_add(location=(0, 0, 0))
    root = bpy.context.active_object
    for o in new:
        o.parent = root
    root.location = loc
    root.rotation_euler = (0, 0, rot_z)
    root.scale = (0.92, 0.92, 0.92)
    return root


def path_markers():
    """Glowing footsteps along the corridor: the route the character walks between rooms."""
    m = emit_material("path", "#2ee69b", 3.5)
    for k in range(26):
        x = X0 + 0.9 + k * 0.66
        b(f"step{k}", (x, 0.0, 0.01), (0.22, 0.08, 0.01), m)


def room_lights():
    for (x, y, col) in [(-6, 3.1, "#ffe9cc"), (0, 3.1, "#e8fff4"), (6, 3.1, "#e6f2ff"), (-6, -3.1, "#ffe2b8"), (-0.8, -3.1, "#f2f4ff")]:
        bpy.ops.object.light_add(type="AREA", location=(x, y, WALL_H - 0.05))
        lt = bpy.context.active_object
        lt.data.energy = 260
        lt.data.size = 3.5
        lt.data.color = srgb(col)


def camera_and_light():
    s = bpy.context.scene
    from mathutils import Euler
    rot = Euler((deg(56), 0, deg(42)))
    fwd = rot.to_matrix() @ Vector((0, 0, -1))
    target = Vector((0.0, -0.3, 0.6))
    bpy.ops.object.camera_add(location=target - fwd * 40)
    cam = bpy.context.active_object
    cam.data.type = "ORTHO"
    cam.data.ortho_scale = 23.5
    cam.rotation_euler = rot
    s.camera = cam
    bpy.ops.object.light_add(type="SUN", location=(0, 0, 10))
    sun = bpy.context.active_object
    sun.data.energy = 0.5
    sun.data.color = srgb("#a9b1d6")
    sun.rotation_euler = (deg(50), deg(10), deg(30))
    w = s.world.node_tree.nodes["Background"]
    w.inputs["Color"].default_value = (*srgb("#0d1030"), 1)
    w.inputs["Strength"].default_value = 0.9


def build_office():
    materials()
    shell()
    logo()
    boardroom()
    cabin()
    exam_room()
    cafeteria()
    grc_bay()
    data_vault()
    path_markers()
    room_lights()
    cast()
    camera_and_light()


ROOMS = [   # id, name, rect (x0, y0, x1, y1), door stop x, row
    ("board", "Boardroom", (X0, CY1, -3.0, Y1), -5.6, "back"),
    ("cabin", "Meera's cabin", (-3.0, CY1, 3.0, Y1), -1.0, "back"),
    ("exam", "Exam room", (3.0, CY1, X1, Y1), 4.2, "back"),
    ("cafe", "Cafeteria", (X0, Y0, -3.0, CY0), -5.6, "front"),
    ("desk", "Your desk", (-3.0, Y0, 3.0, CY0), 0.4, "front"),
    ("vault", "Bharat Data Vault", (3.0, Y0, X1, CY0), 4.2, "front"),
]


def project(p):
    from bpy_extras.object_utils import world_to_camera_view
    sc = bpy.context.scene
    v = world_to_camera_view(sc, sc.camera, Vector(p))
    return [round(v.x, 5), round(1 - v.y, 5)]


def write_map(path):
    import json
    rooms = []
    for rid, name, (x0, y0, x1, y1), door, row in ROOMS:
        rooms.append({
            "id": rid, "name": name, "row": row,
            "floor": [project((x0, y0, 0)), project((x1, y0, 0)), project((x1, y1, 0)), project((x0, y1, 0))],
            "stop": project((door, 0.0, 0)),
            "label": project(((x0 + x1) / 2, (y0 + y1) / 2, WALL_H + 0.35)),
        })
    data = {"size": list(SIZE), "rooms": rooms,
            "corridor": [project((X0 + 0.6, 0, 0)), project((X1 - 0.6, 0, 0))],
            "unit_x": [a - b for a, b in zip(project((1, 0, 0)), project((0, 0, 0)))]}
    with open(path, "w") as f:
        json.dump(data, f, indent=1)


def is_front(o):
    if o.type not in {"MESH", "FONT"}:
        return False
    if o.name.startswith(("floor", "corridor", "vaultfloor", "rug_", "step", "glass_")):
        return False
    pts = [o.matrix_world @ Vector(c) for c in o.bound_box]
    return max(p.y for p in pts) <= CY0 + 0.06


if MODE == "scene":
    import os
    os.makedirs(OUT, exist_ok=True)
    s = reset(*SIZE, samples=SAMPLES)
    s.render.film_transparent = True
    build_office()
    write_map(f"{OUT}/office-map.json")
    s.render.filepath = f"{OUT}/office-bg.png"
    bpy.ops.render.render(write_still=True)
    print("rendered background", flush=True)
    front = 0
    for o in bpy.data.objects:
        if o.type in {"MESH", "FONT", "CURVE"}:
            f = is_front(o)
            o.is_holdout = not f
            front += f
    s.cycles.samples = max(32, SAMPLES // 2)
    s.render.filepath = f"{OUT}/office-fg.png"
    bpy.ops.render.render(write_still=True)
    print("rendered foreground with", front, "objects", flush=True)

elif MODE == "sprites":
    import json
    import os
    os.makedirs(OUT, exist_ok=True)
    meta = {}
    for look in ("a", "b"):
        for rank in range(6):
            for facing, rz in (("idle", deg(20)), ("right", deg(90)), ("left", deg(-90))):
                s = reset(*SIZE, samples=SAMPLES)
                s.render.film_transparent = True
                M.clear()
                materials()
                place_character(look, rank, (0, 0, 0), rz)
                room_lights()
                camera_and_light()
                pts = [project((x, y, z)) for x in (-0.75, 0.75) for y in (-0.75, 0.75) for z in (-0.05, 2.35)]
                xs, ys = [p[0] for p in pts], [p[1] for p in pts]
                bx0, bx1, by0, by1 = max(0, min(xs)), min(1, max(xs)), max(0, min(ys)), min(1, max(ys))
                s.render.use_border = True
                s.render.use_crop_to_border = True
                s.render.border_min_x, s.render.border_max_x = bx0, bx1
                s.render.border_min_y, s.render.border_max_y = 1 - by1, 1 - by0
                name = f"you-{look}-{rank + 1}-{facing}"
                s.render.filepath = f"{OUT}/{name}.png"
                bpy.ops.render.render(write_still=True)
                o = project((0, 0, 0))
                meta[name] = {"anchor": [round((o[0] - bx0) * SIZE[0], 1), round((o[1] - by0) * SIZE[1], 1)],
                              "size": [round((bx1 - bx0) * SIZE[0]), round((by1 - by0) * SIZE[1])]}
                print("sprite", name, flush=True)
    with open(f"{OUT}/office-sprites.json", "w") as f:
        json.dump({"size": list(SIZE), "sprites": meta}, f, indent=1)

else:   # preview
    s = reset(*SIZE, samples=SAMPLES)
    s.render.film_transparent = True
    build_office()
    place_character(LOOK, RANK, (0.4, 0.0, 0.0), deg(20))
    s.render.filepath = OUT
    bpy.ops.render.render(write_still=True)
    print("rendered preview", OUT)
