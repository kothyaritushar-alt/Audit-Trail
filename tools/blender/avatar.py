"""The player's hologram avatar for Audit Trail: two looks, six career ranks.

Each rank adds to the outfit and the projector it stands on, so the character visibly
grows from GRC Intern to CISO. Renders transparent PNGs, one per look and rank.

Run: python avatar.py <out_dir> [--size 768x1024] [--samples 48] [look:rank ...]
     e.g. python avatar.py out a:1 b:6
"""
import random
import sys

import bpy
from mathutils import Vector

sys.path.insert(0, __file__.rsplit("/", 1)[0])
from holo import (add_wire, box, deg, emit_material, glass_material, holo_material,  # noqa: E402
                  metal_material, reset, ring, rod, sculpt, srgb)

args = sys.argv[1:] if __name__ == "__main__" else []
OUT = args[0] if args else ""
SIZE = (768, 1024)
SAMPLES = 48
ONLY = []
i = 1
while i < len(args):
    if args[i] == "--size":
        w, h = args[i + 1].split("x")
        SIZE = (int(w), int(h))
        i += 2
    elif args[i] == "--samples":
        SAMPLES = int(args[i + 1])
        i += 2
    else:
        ONLY.append(args[i])
        i += 1

RANKS = ["intern", "analyst", "consultant", "manager", "director", "ciso"]
TIER = ["#a9b1d6", "#2ee69b", "#5aa2ff", "#b07dff", "#ff7a29", "#ffd23f"]


def arm_pose(rank, sx, sw):
    """Shoulder, elbow and wrist for each rank's pose (sx = -1 left, 1 right)."""
    S = (sx * (sw + 0.03), 0.005, 1.33)
    E = (sx * (sw + 0.05), 0.0, 1.05)
    W = (sx * (sw + 0.07), -0.012, 0.8)
    if rank == 0 and sx == -1:   # intern hugs a notebook to the chest
        E, W = (-(sw + 0.06), -0.04, 1.07), (-0.05, -0.2, 1.16)
    if rank == 2 and sx == -1:   # consultant holds a tablet out in front
        E, W = (-(sw + 0.05), -0.05, 1.07), (-0.09, -0.24, 1.06)
    if rank == 3 and sx == 1:    # manager: hand on hip
        E, W = (sw + 0.16, 0.03, 1.1), (sw - 0.01, -0.03, 0.97)
    if rank == 4:                # director: hands in the coat pockets
        E, W = (sx * (sw + 0.045), 0.03, 1.06), (sx * (sw - 0.005), -0.02, 0.86)
    if rank == 5:                # CISO: arms folded
        E = (sx * (sw + 0.065), -0.06, 1.08)
        W = (-sx * 0.13, -0.2 if sx == 1 else -0.17, 1.15 if sx == 1 else 1.12)
    return S, E, W


def chain(a, b, r1, r2, end=1.0):
    """Spheres along a segment; they fuse into a smooth limb when sculpted."""
    import math
    a, b = Vector(a), Vector(b)
    d = (b - a) * end
    n = max(2, math.ceil(d.length / (min(r1, r2) * 0.55)))
    out = []
    for k in range(n + 1):
        t = k / n
        r = r1 + (r2 - r1) * t
        c = a + d * t
        out.append(("S", tuple(c), (r, r, r), None))
    return out


def body_parts(look, rank=0):
    """A standing figure about 1.75 units tall, facing -Y, feet on z = 0."""
    sw = 0.205 if look == "a" else 0.185      # half shoulder width
    hip = 0.155 if look == "a" else 0.165
    p = [
        ("S", (0, 0, 1.63), (0.098, 0.108, 0.118), None),            # cranium
        ("S", (0, -0.022, 1.555), (0.076, 0.078, 0.072), None),       # jaw
        ("S", (0, -0.1, 1.6), (0.016, 0.024, 0.032), (deg(-15), 0, 0)),  # nose
        ("S", (-0.095, 0, 1.6), (0.013, 0.026, 0.03), None),          # ears
        ("S", (0.095, 0, 1.6), (0.013, 0.026, 0.03), None),
        ("C", (0, 0.004, 1.465), (0.048, 0.048, 0.06), None),         # neck
        ("S", (0, 0.01, 1.36), (sw, 0.1, 0.06), None),                # shoulder line
        ("S", (-sw * 0.92, 0.01, 1.33), (0.065, 0.075, 0.07), None),  # deltoids
        ("S", (sw * 0.92, 0.01, 1.33), (0.065, 0.075, 0.07), None),
        ("S", (0, 0, 1.2), (sw * 0.9, 0.105, 0.17), None),            # chest
        ("S", (0, 0, 1.02), (sw * 0.76, 0.095, 0.15), None),          # waist
        ("S", (0, 0, 0.9), (hip, 0.1, 0.1), None),                    # hips
    ]
    for sx in (-1, 1):
        S, E, W = arm_pose(rank, sx, sw)
        hand = Vector(W) + (Vector(W) - Vector(E)).normalized() * 0.045
        p += chain(S, E, 0.05, 0.043) + chain(E, W, 0.043, 0.036)
        p.append(("S", tuple(hand), (0.038, 0.038, 0.042), None))               # hand
        p += [
            ("S", (sx * 0.085, 0, 0.64), (0.08, 0.08, 0.26), None),               # thigh
            ("S", (sx * 0.088, 0, 0.44), (0.064, 0.064, 0.06), None),             # knee
            ("S", (sx * 0.09, 0, 0.26), (0.06, 0.06, 0.21), None),                # shin
            ("S", (sx * 0.09, -0.035, 0.05), (0.052, 0.1, 0.048), None),          # shoe
        ]
    # stylise: head 18% larger, scaled about the chin so the neck still meets it
    HEAD = 1.18
    def big(part):
        kind, (x, y, z), sc, rot = part
        if z < 1.5:
            return part
        return (kind, (x * HEAD, y * HEAD, 1.5 + (z - 1.5) * HEAD), tuple(v * HEAD for v in sc), rot)
    p = [big(q) for q in p]
    hair = []
    if look == "a":   # short, swept hair
        hair += [("S", (0, 0.008, 1.665), (0.103, 0.113, 0.09), None),
                 ("S", (0.015, -0.06, 1.7), (0.08, 0.055, 0.04), (deg(25), 0, deg(-12)))]
    else:             # shoulder-length bob with a side part
        hair += [("S", (0, 0.01, 1.655), (0.106, 0.116, 0.105), None),
                 ("S", (-0.03, -0.05, 1.71), (0.07, 0.06, 0.035), (0, 0, deg(-18))),
                 ("S", (-0.085, 0.02, 1.535), (0.035, 0.085, 0.095), None),
                 ("S", (0.085, 0.02, 1.535), (0.035, 0.085, 0.095), None),
                 ("S", (0, 0.06, 1.535), (0.095, 0.055, 0.095), None)]
    p += [big(q) for q in hair]
    return p, sw


def garment_parts(rank, sw):
    """The clothes, sculpted as their own shell over the body so they read as garments."""
    hip = 0.16
    g = [
        ("S", (0, 0.01, 1.36), (sw * 1.05, 0.112, 0.068), None),             # shoulders
        ("S", (-sw * 0.95, 0.01, 1.335), (0.074, 0.084, 0.078), None),
        ("S", (sw * 0.95, 0.01, 1.335), (0.074, 0.084, 0.078), None),
        ("S", (0, 0, 1.2), (sw * 0.97, 0.118, 0.18), None),                   # chest
        ("S", (0, 0, 1.04), (sw * 0.82, 0.1, 0.15), None),                   # waist
    ]
    for sx in (-1, 1):
        S, E, W = arm_pose(rank, sx, sw)
        if rank == 0:   # t-shirt: short sleeves
            g += chain(S, E, 0.062, 0.056, end=0.42)
        else:           # long sleeves, ending just above the hand
            g += chain(S, E, 0.06, 0.053) + chain(E, W, 0.053, 0.047, end=0.9)
    if rank >= 1:   # collar points
        g += [("S", (-0.032, -0.06, 1.425), (0.036, 0.022, 0.03), (0, deg(28), 0)),
              ("S", (0.032, -0.06, 1.425), (0.036, 0.022, 0.03), (0, deg(-28), 0))]
    if rank >= 2:   # blazer: squared shoulders and a hem below the hips
        g += [("S", (x, 0.005, 0.95), (0.075, 0.102, 0.09), None) for x in (-0.095, 0, 0.095)]
        g += [
              ("S", (-sw * 1.0, 0.01, 1.355), (0.075, 0.086, 0.06), None),
              ("S", (sw * 1.0, 0.01, 1.355), (0.075, 0.086, 0.06), None)]
    if rank >= 4:   # long coat to just below the knee
        pass   # the coat skirt is its own shell, see coat()
    return g


def coat(sw, mat, wire):
    """Long coat skirt: a faceted, slightly flared shell from the waist to below the knee."""
    bpy.ops.mesh.primitive_cone_add(vertices=14, radius1=sw * 1.0, radius2=sw * 0.86, depth=0.62,
                                    location=(0, 0.012, 0.7), end_fill_type="NOTHING")
    c = bpy.context.active_object
    c.name = "coat"
    c.scale = (1, 0.64, 1)
    bpy.ops.object.transform_apply(scale=True)
    sol = c.modifiers.new("sol", "SOLIDIFY")
    sol.thickness = 0.012
    bpy.ops.object.modifier_apply(modifier="sol")
    c.data.materials.append(mat)
    add_wire(c, wire, 0.003, 1.002)


def plinth(rank, col):
    base = metal_material("plinth", "#11153d", 0.25)
    bpy.ops.mesh.primitive_cylinder_add(vertices=64, radius=0.42, depth=0.06, location=(0, 0, -0.03))
    bpy.context.active_object.data.materials.append(base)
    glow = emit_material("plinth_glow", col, 6.0)
    rings = [1, 1, 2, 2, 3, 3][rank]
    for k in range(rings):
        ring(f"pr{k}", 0.43 + k * 0.07, 0.006 - k * 0.001, (0, 0, -0.005 - k * 0.012), (0, 0, 0), glow, 96)
    # light cone rising from the projector
    cone = glass_material("cone", col, 0.6, 0.12)
    bpy.ops.mesh.primitive_cone_add(vertices=48, radius1=0.4, radius2=0.28, depth=1.9, location=(0, 0, 0.95), end_fill_type="NOTHING")
    c = bpy.context.active_object
    c.data.materials.append(cone)
    if rank >= 4:   # vertical light beams for the senior ranks
        bm = emit_material("beam", col, 4.0)
        for k in range(6 if rank == 5 else 4):
            a = deg(k * (360 / (6 if rank == 5 else 4)) + 20)
            v = Vector((0.5 * __import__("math").cos(a), 0.5 * __import__("math").sin(a), 0))
            rod(f"beam{k}", (v.x, v.y, 0), (v.x, v.y, 0.55 + 0.1 * (k % 2)), 0.004, bm)


def accessories(rank, sw, col):
    trim = emit_material("trim", col, 5.0)
    bright = emit_material("bright", col, 9.0)
    screen = glass_material("screen", col, 1.6, 0.45)
    x = sw + 0.065
    if rank <= 1:   # lanyard with an ID badge
        for sx in (-1, 1):
            rod(f"lan{sx}", (sx * 0.05, -0.085, 1.45), (sx * 0.012, -0.135, 1.24), 0.004, trim)
        box("badge", (0.06 if rank == 0 else 0, -0.14, 1.2), (0.032, 0.005, 0.045), (deg(-6), 0, 0), bright)
    if rank == 0:   # notebook hugged to the chest
        box("notebook", (-0.08, -0.215, 1.16), (0.075, 0.012, 0.095), (deg(8), 0, deg(-12)), trim)
    if rank == 1:   # closed laptop in the right hand
        box("laptop", (x + 0.01, -0.02, 0.83), (0.012, 0.12, 0.085), None, trim)
    if rank >= 2:   # lapels: a V from the collar to mid-chest
        for sx in (-1, 1):
            rod(f"lapel{sx}", (sx * 0.035, -0.13, 1.43), (sx * 0.005, -0.135, 1.08), 0.007, trim)
            rod(f"lapelo{sx}", (sx * 0.045, -0.128, 1.43), (sx * 0.11, -0.125, 1.25), 0.007, trim)
    if rank == 2:   # tablet held out in front, screen glowing
        box("tablet", (-0.04, -0.27, 1.1), (0.095, 0.007, 0.07), (deg(-55), 0, deg(-10)), trim)
        box("tablet_s", (-0.04, -0.276, 1.104), (0.085, 0.002, 0.06), (deg(-55), 0, deg(-10)), bright)
    if rank >= 4:   # coat front edges
        for sx in (-1, 1):
            box(f"coatedge{sx}", (sx * 0.035, -0.14, 0.72), (0.004, 0.004, 0.26), (deg(-3), 0, 0), trim)
    if rank >= 3:   # tie and pocket square
        box("knot", (0, -0.13, 1.405), (0.014, 0.008, 0.014), None, bright)
        rod("tie", (0, -0.132, 1.39), (0, -0.14, 1.13), 0.011, bright)
        if rank != 5:
            box("pocket", (-0.13, -0.132, 1.25), (0.022, 0.004, 0.008), None, bright)
    if rank >= 3:   # floating holo panels: one for managers, two for directors and up
        spots = [(-0.55, -0.1, 1.25, 28)] if rank == 3 else [(-0.58, -0.08, 1.3, 30), (0.58, -0.08, 1.1, -30)]
        for k, (px, py, pz, rz) in enumerate(spots):
            box(f"panel{k}", (px, py, pz), (0.16, 0.003, 0.11), (0, 0, deg(rz)), screen)
            pf = box(f"panelf{k}", (px, py - 0.004, pz), (0.165, 0.002, 0.115), (0, 0, deg(rz)), bright)
            md = pf.modifiers.new("wf", "WIREFRAME")
            md.thickness = 0.006
            for ln in range(3):   # lines of "text" on the panel
                box(f"pl{k}{ln}", (px, py - 0.006, pz + 0.05 - ln * 0.035), (0.11 - ln * 0.025, 0.002, 0.006), (0, 0, deg(rz)), bright)
    if rank == 5:   # CISO: a shield crest behind, orbit rings and sparks
        crest(col)
        ring("orb1", 0.55, 0.004, (0, 0, 0.95), (deg(80), deg(6), 0), bright, 96)
        rnd = random.Random(11)
        for k in range(26):
            a = rnd.uniform(0, 6.283)
            r_ = rnd.uniform(0.45, 0.75)
            bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=rnd.uniform(0.006, 0.012),
                                                  location=(r_ * __import__("math").cos(a), 0.1 + r_ * __import__("math").sin(a) * 0.5, rnd.uniform(0.2, 1.9)))
            bpy.context.active_object.data.materials.append(bright)


def crest(col):
    """A shield outline floating behind the CISO."""
    import bmesh
    pts = []
    import math
    for k in range(21):            # top edge with a shallow dip in the middle
        t = k / 20
        pts.append((-0.4 + 0.8 * t, -0.05 * math.sin(t * math.pi)))
    for k in range(1, 31):          # right side: straight, then curving to the point
        t = k / 30
        x = 0.4 if t < 0.35 else 0.4 * math.cos((t - 0.35) / 0.65 * math.pi / 2)
        pts.append((x, -0.9 * t))
    for k in range(29, 0, -1):
        t = k / 30
        x = 0.4 if t < 0.35 else 0.4 * math.cos((t - 0.35) / 0.65 * math.pi / 2)
        pts.append((-x, -0.9 * t))
    me = bpy.data.meshes.new("crest")
    bm = bmesh.new()
    vs = [bm.verts.new((x, 0, y)) for x, y in pts]
    bm.faces.new(vs)
    bm.to_mesh(me)
    ob = bpy.data.objects.new("crest", me)
    bpy.context.collection.objects.link(ob)
    ob.location = (-0.2, 0.45, 1.74)
    ob.scale = (1.05, 1, 1.05)
    ob.data.materials.append(glass_material("crest_fill", col, 0.5, 0.18))
    edge = ob.copy()
    edge.data = ob.data.copy()
    bpy.context.collection.objects.link(edge)
    md = edge.modifiers.new("wf", "WIREFRAME")
    md.thickness = 0.012
    edge.data.materials.clear()
    edge.data.materials.append(emit_material("crest_edge", col, 7.0))


def camera_and_lights(col):
    s = bpy.context.scene
    bpy.ops.object.camera_add(location=(3.6, -7.4, 2.2))
    cam = bpy.context.active_object
    cam.data.lens = 85
    cam.data.sensor_fit = "VERTICAL"
    cam.data.sensor_height = 24
    target = Vector((0, 0, 0.98))
    cam.rotation_euler = (target - cam.location).to_track_quat("-Z", "Y").to_euler()
    s.camera = cam
    bpy.ops.object.light_add(type="AREA", location=(-2.5, -2.5, 3.2))
    k = bpy.context.active_object
    k.data.energy = 260
    k.data.size = 2.5
    k.rotation_euler = (deg(45), deg(-40), 0)
    bpy.ops.object.light_add(type="AREA", location=(2.2, 2.0, 2.4))
    r = bpy.context.active_object
    r.data.energy = 220
    r.data.size = 1.5
    r.data.color = srgb(col)
    r.rotation_euler = (deg(-55), deg(40), 0)


def figure(look, rank, projector=True):
    """Creates the character (and its projector) at the origin in the current scene."""
    col = TIER[rank]
    parts, sw = body_parts(look, rank)
    ob = sculpt(f"you_{look}", parts, voxel=0.012, decimate=0.03, smooth=5)
    ob.data.materials.append(holo_material("holo", col, scan_freq=120.0, boost_k=4.5 + rank * 0.4))
    add_wire(ob, emit_material("wire", col, 0.9 + rank * 0.2), 0.0024)
    gm = sculpt(f"clothes_{look}", garment_parts(rank, sw), voxel=0.012, decimate=0.035, smooth=4)
    gm.data.materials.append(holo_material("cloth", col, body="#1b2258", scan_freq=60.0, boost_k=8.0 + rank * 0.6))
    cw = emit_material("cloth_wire", col, 1.6 + rank * 0.3)
    add_wire(gm, cw, 0.003)
    if rank >= 4:
        coat(sw, gm.data.materials[0], cw)
    if projector:
        plinth(rank, col)
    accessories(rank, sw, col)


def build(look, rank):
    s = reset(*SIZE, samples=SAMPLES)
    figure(look, rank)
    camera_and_lights(TIER[rank])
    return s


for look in (("a", "b") if __name__ == "__main__" else ()):
    for rank, name in enumerate(RANKS):
        tag = f"{look}:{rank + 1}"
        if ONLY and tag not in ONLY:
            continue
        s = build(look, rank)
        s.render.filepath = f"{OUT}/you-{look}-{rank + 1}-{name}.png"
        bpy.ops.render.render(write_still=True)
        print("rendered", tag, name, flush=True)
