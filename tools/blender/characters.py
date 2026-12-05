"""Hologram comm-link busts for AUDIT TRAIL characters (Meera, Kabir, ARIA, Farah, Ruth).

Low-poly metaball sculptures with a fresnel hologram shader and wireframe overlay,
rendered with Cycles on a transparent background.
Run: python characters.py <out_dir> [name ...]
"""
import math
import sys

import bpy
from mathutils import Vector

OUT = sys.argv[1] if __name__ == "__main__" else ""
ONLY = sys.argv[2:] if __name__ == "__main__" else []
CAMERA = True   # set False to build a bust into another scene (the office) without its camera and lights


def srgb(hexstr):
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = 48
    s.cycles.use_denoising = True
    s.render.film_transparent = True
    s.render.resolution_x = 720
    s.render.resolution_y = 900
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Punchy"
    w = bpy.data.worlds.new("w")
    s.world = w
    w.use_nodes = True
    w.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
    return s


def holo_material(name, hexcol, body="#0d1030"):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nodes, links = nt.nodes, nt.links
    bsdf = nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*srgb(body), 1)
    bsdf.inputs["Roughness"].default_value = 0.35
    bsdf.inputs["Metallic"].default_value = 0.5
    lw = nodes.new("ShaderNodeLayerWeight")
    lw.inputs["Blend"].default_value = 0.35
    ramp = nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.25
    ramp.color_ramp.elements[0].color = (0, 0, 0, 1)
    ramp.color_ramp.elements[1].position = 0.95
    ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
    tc = nodes.new("ShaderNodeTexCoord")
    sep = nodes.new("ShaderNodeSeparateXYZ")
    math_mul = nodes.new("ShaderNodeMath")
    math_mul.operation = "MULTIPLY"
    math_mul.inputs[1].default_value = 140.0
    sine = nodes.new("ShaderNodeMath")
    sine.operation = "SINE"
    scan = nodes.new("ShaderNodeMapRange")
    scan.inputs["From Min"].default_value = -1
    scan.inputs["From Max"].default_value = 1
    scan.inputs["To Min"].default_value = 0.55
    scan.inputs["To Max"].default_value = 1.0
    mul = nodes.new("ShaderNodeMath")
    mul.operation = "MULTIPLY"
    col = nodes.new("ShaderNodeRGB")
    col.outputs[0].default_value = (*srgb(hexcol), 1)
    links.new(lw.outputs["Facing"], ramp.inputs["Fac"])
    links.new(tc.outputs["Object"], sep.inputs["Vector"])
    links.new(sep.outputs["Z"], math_mul.inputs[0])
    links.new(math_mul.outputs[0], sine.inputs[0])
    links.new(sine.outputs[0], scan.inputs["Value"])
    links.new(ramp.outputs["Color"], mul.inputs[0])
    links.new(scan.outputs["Result"], mul.inputs[1])
    links.new(col.outputs[0], bsdf.inputs["Emission Color"])
    links.new(mul.outputs[0], bsdf.inputs["Emission Strength"])
    # boost
    boost = nodes.new("ShaderNodeMath")
    boost.operation = "MULTIPLY"
    boost.inputs[1].default_value = 7.0
    links.new(mul.outputs[0], boost.inputs[0])
    links.new(boost.outputs[0], bsdf.inputs["Emission Strength"])
    return m


def wire_material(name, hexcol, strength=2.5):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*srgb(hexcol), 1)
    em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs[0], out.inputs[0])
    return m


def sculpt(name, parts, voxel=0.012, decimate=0.05):
    """Fuse overlapping primitives into one low-poly bust (voxel remesh + decimate)."""
    objs = []
    for kind, loc, scale, rot in parts:
        if kind == "S":
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=loc)
        else:
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1, depth=2, location=loc)
        o = bpy.context.active_object
        o.scale = scale
        if rot:
            o.rotation_euler = rot
        objs.append(o)
    bpy.ops.object.select_all(action="DESELECT")
    for o in objs:
        o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    bpy.ops.object.join()
    ob = bpy.context.active_object
    ob.name = name
    rm = ob.modifiers.new("rm", "REMESH")
    rm.mode = "VOXEL"
    rm.voxel_size = voxel
    bpy.ops.object.modifier_apply(modifier="rm")
    sm = ob.modifiers.new("sm", "SMOOTH")
    sm.factor = 0.5
    sm.iterations = 3
    bpy.ops.object.modifier_apply(modifier="sm")
    dec = ob.modifiers.new("dec", "DECIMATE")
    dec.ratio = decimate
    bpy.ops.object.modifier_apply(modifier="dec")
    for p in ob.data.polygons:
        p.use_smooth = False
    return ob


def add_wire(ob, mat, thickness=0.0028):
    bpy.ops.object.select_all(action="DESELECT")
    ob.select_set(True)
    bpy.context.view_layer.objects.active = ob
    bpy.ops.object.duplicate()
    w = bpy.context.active_object
    w.name = ob.name + "_wire"
    md = w.modifiers.new("wf", "WIREFRAME")
    md.thickness = thickness
    md.use_replace = True
    w.data.materials.clear()
    w.data.materials.append(mat)
    w.scale = (1.004, 1.004, 1.004)
    return w


def ring(name, radius, minor, loc, rot, mat):
    bpy.ops.mesh.primitive_torus_add(major_radius=radius, minor_radius=minor, major_segments=40, minor_segments=8, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat)
    return o


def camera_and_lights(target=(0, 0, 0.7), dist=2.1, hexrim="#a9b1d6"):
    if not CAMERA:
        return
    bpy.ops.object.camera_add(location=(dist * 0.55, -dist, target[2] + 0.1))
    cam = bpy.context.active_object
    cam.data.lens = 70
    d = Vector(target) - cam.location
    cam.rotation_euler = d.to_track_quat("-Z", "Y").to_euler()
    bpy.context.scene.camera = cam
    bpy.ops.object.light_add(type="AREA", location=(-1.6, -0.6, 1.8))
    k = bpy.context.active_object
    k.data.energy = 120
    k.data.size = 1.5
    k.data.color = srgb(hexrim)
    k.rotation_euler = (math.radians(40), math.radians(-35), 0)
    bpy.ops.object.light_add(type="AREA", location=(1.4, 1.2, 1.2))
    r = bpy.context.active_object
    r.data.energy = 90
    r.data.size = 1.0
    r.rotation_euler = (math.radians(-60), math.radians(40), 0)


def human_base(extra, shoulder_w=0.3, jaw=0.09):
    r = math.radians
    return [
        ("S", (0, 0.0, 0.985), (0.122, 0.138, 0.152), None),       # cranium
        ("S", (0, -0.035, 0.885), (0.094, 0.095, jaw), None),       # jaw / cheeks
        ("S", (0, -0.128, 0.93), (0.02, 0.032, 0.042), (r(-15), 0, 0)),  # nose
        ("S", (0, -0.112, 0.985), (0.07, 0.03, 0.022), None),       # brow ridge
        ("S", (-0.118, 0.0, 0.94), (0.016, 0.032, 0.038), None),    # ears
        ("S", (0.118, 0.0, 0.94), (0.016, 0.032, 0.038), None),
        ("C", (0, 0.005, 0.765), (0.062, 0.062, 0.075), None),      # neck
        ("S", (0, 0.015, 0.6), (shoulder_w, 0.13, 0.085), None),    # shoulder line
        ("S", (-shoulder_w * 0.88, 0.015, 0.55), (0.085, 0.1, 0.095), None),  # deltoids
        ("S", (shoulder_w * 0.88, 0.015, 0.55), (0.085, 0.1, 0.095), None),
        ("S", (0, 0.0, 0.42), (shoulder_w * 0.9, 0.135, 0.2), None),          # chest
    ] + extra


def build_meera(scene):
    col = "#2ee69b"
    r = math.radians
    hair = [
        ("S", (0, 0.02, 1.0), (0.128, 0.142, 0.15), None),       # hair cap
        ("S", (0, 0.11, 1.075), (0.07, 0.065, 0.06), None),       # bun
        ("S", (0, 0.07, 0.9), (0.1, 0.075, 0.1), None),           # back of hair
    ]
    drape = [("S", (0.1, -0.05, 0.47), (0.06, 0.14, 0.26), (r(0), r(-38), r(8)))]  # pallu over shoulder
    ob = sculpt("Meera", human_base(hair + drape, 0.27, 0.08))
    m = holo_material("Meera_holo", col)
    ob.data.materials.append(m)
    add_wire(ob, wire_material("Meera_wire", col, 1.4))
    wm = wire_material("Meera_glass", col, 7.0)
    for sx in (-1, 1):
        ring(f"lens{sx}", 0.034, 0.0035, (sx * 0.046, -0.135, 0.958), (r(90), 0, 0), wm)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.003, depth=0.022, location=(0, -0.137, 0.96), rotation=(0, r(90), 0))
    bpy.context.active_object.data.materials.append(wm)
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.003, depth=0.1, location=(sx * 0.082, -0.085, 0.96), rotation=(r(90), 0, 0))
        bpy.context.active_object.data.materials.append(wm)
    camera_and_lights(target=(0, 0, 0.8), dist=1.75, hexrim=col)


def build_kabir(scene):
    col = "#f5a524"
    r = math.radians
    hair = [
        ("S", (0.0, 0.0, 1.05), (0.128, 0.14, 0.1), None),
        ("S", (0.02, -0.075, 1.09), (0.1, 0.07, 0.05), (r(25), 0, r(-12))),   # swept quiff
    ]
    jaw = [("S", (0, -0.075, 0.845), (0.068, 0.05, 0.045), None)]                  # squarer chin
    collar = [("S", (0, -0.06, 0.69), (0.085, 0.06, 0.05), None)]
    ob = sculpt("Kabir", human_base(hair + jaw + collar, 0.33, 0.09))
    m = holo_material("Kabir_holo", col)
    ob.data.materials.append(m)
    add_wire(ob, wire_material("Kabir_wire", col, 1.4))
    wm = wire_material("Kabir_lapel", col, 6.0)
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.075, -0.14, 0.5), rotation=(r(-8), r(sx * 22), 0))
        lap = bpy.context.active_object
        lap.scale = (0.035, 0.01, 0.17)
        lap.data.materials.append(wm)
    camera_and_lights(target=(0, 0, 0.8), dist=1.75, hexrim=col)


def build_aria(scene):
    col = "#c9d2ff"
    core = "#d9433b"
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.22, location=(0, 0, 0.78))
    head = bpy.context.active_object
    head.name = "ARIA"
    head.rotation_euler = (0.3, 0.2, 0.5)
    head.data.materials.append(holo_material("ARIA_holo", col))
    add_wire(head, wire_material("ARIA_wire", col, 5.0), 0.006)
    head.hide_render = True
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.07, location=(0, 0, 0.78))
    c = bpy.context.active_object
    c.data.materials.append(wire_material("ARIA_core", core, 18.0))
    wm = wire_material("ARIA_ring", col, 5.0)
    ring("r1", 0.34, 0.005, (0, 0, 0.78), (math.radians(75), 0, math.radians(20)), wm)
    ring("r2", 0.39, 0.0035, (0, 0, 0.78), (math.radians(100), math.radians(30), 0), wm)
    ring("r3", 0.25, 0.0035, (0, 0, 0.42), (0, 0, 0), wm)
    ring("r4", 0.16, 0.003, (0, 0, 0.36), (0, 0, 0), wm)
    camera_and_lights(target=(0, 0, 0.66), dist=2.35, hexrim=col)


def build_farah(scene):
    col = "#5cc8ff"
    r = math.radians
    hair = [
        ("S", (0, 0.015, 1.0), (0.13, 0.145, 0.155), None),                    # hair cap
        ("S", (-0.035, -0.06, 1.08), (0.085, 0.07, 0.04), (0, 0, r(-18))),      # side part sweep
        ("S", (-0.105, 0.02, 0.9), (0.04, 0.1, 0.12), None),                    # bob, left
        ("S", (0.105, 0.02, 0.9), (0.04, 0.1, 0.12), None),                     # bob, right
        ("S", (0, 0.075, 0.9), (0.11, 0.06, 0.12), None),                       # bob, back
    ]
    collar = [("S", (0, -0.055, 0.69), (0.075, 0.055, 0.045), None)]
    ob = sculpt("Farah", human_base(hair + collar, 0.28, 0.082))
    m = holo_material("Farah_holo", col)
    ob.data.materials.append(m)
    add_wire(ob, wire_material("Farah_wire", col, 1.4))
    wm = wire_material("Farah_trim", col, 3.0)
    # slim blazer lapels
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.088, -0.136, 0.5), rotation=(r(-8), r(sx * 24), 0))
        lap = bpy.context.active_object
        lap.scale = (0.02, 0.008, 0.15)
        lap.data.materials.append(wm)
    # lanyard from the collar down to an auditor badge
    lm = wire_material("Farah_lanyard", col, 5.0)
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_cylinder_add(radius=0.0028, depth=0.235, location=(sx * 0.026, -0.15, 0.555), rotation=(r(-4), r(sx * 12.8), 0))
        bpy.context.active_object.data.materials.append(lm)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, -0.162, 0.405), rotation=(r(-4), 0, 0))
    badge = bpy.context.active_object
    badge.scale = (0.046, 0.006, 0.064)
    badge.data.materials.append(wire_material("Farah_badge", col, 8.0))
    # small rectangular glasses
    gm = wire_material("Farah_glass", col, 9.0)
    for sx in (-1, 1):
        bpy.ops.mesh.primitive_cube_add(size=1, location=(sx * 0.047, -0.142, 0.958))
        lens = bpy.context.active_object
        lens.scale = (0.036, 0.004, 0.022)
        md = lens.modifiers.new("wf", "WIREFRAME")
        md.thickness = 0.012
        lens.data.materials.append(gm)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.003, depth=0.026, location=(0, -0.143, 0.962), rotation=(0, r(90), 0))
    bpy.context.active_object.data.materials.append(gm)
    camera_and_lights(target=(0, 0, 0.8), dist=1.75, hexrim=col)


def build_ruth(scene):
    col = "#ff8a65"
    r = math.radians
    curls = [("S", (0, 0.01, 1.03), (0.13, 0.14, 0.12), None)]
    import random
    rnd = random.Random(7)
    for k in range(16):  # short curly crop
        a = rnd.uniform(0, 2 * math.pi)
        curls.append(("S", (0.12 * math.cos(a), 0.01 + 0.11 * math.sin(a), 1.02 + rnd.uniform(-0.03, 0.06)), (0.045, 0.045, 0.045), None))
    scarf = [("S", (0, -0.03, 0.7), (0.09, 0.07, 0.05), None), ("S", (0.04, -0.1, 0.6), (0.035, 0.03, 0.09), (0, r(10), 0))]
    ob = sculpt("Ruth", human_base(curls + scarf, 0.29, 0.084))
    m = holo_material("Ruth_holo", col)
    ob.data.materials.append(m)
    add_wire(ob, wire_material("Ruth_wire", col, 1.4))
    # a lapel pin and a pen in the jacket pocket
    pm = wire_material("Ruth_pin", col, 9.0)
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.012, location=(-0.11, -0.15, 0.55))
    bpy.context.active_object.data.materials.append(pm)
    bpy.ops.mesh.primitive_cylinder_add(radius=0.004, depth=0.09, location=(0.12, -0.155, 0.47), rotation=(r(-6), 0, 0))
    bpy.context.active_object.data.materials.append(pm)
    camera_and_lights(target=(0, 0, 0.8), dist=1.75, hexrim=col)


BUILDERS = {"meera": build_meera, "kabir": build_kabir, "aria": build_aria, "farah": build_farah, "ruth": build_ruth}
for name, fn in (BUILDERS.items() if __name__ == "__main__" else []):
    if ONLY and name not in ONLY:
        continue
    s = reset()
    fn(s)
    s.render.filepath = f"{OUT}/{name}.png"
    bpy.ops.render.render(write_still=True)
    print("rendered", name)
