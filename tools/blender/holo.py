"""Shared hologram helpers for the Audit Trail Blender scripts (materials, fused low-poly sculpting)."""
import math

import bpy


def srgb(hexstr):
    h = hexstr.lstrip("#")
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return tuple(((x + 0.055) / 1.055) ** 2.4 if x > 0.04045 else x / 12.92 for x in c)


def reset(w=768, h=1024, samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    s.cycles.device = "CPU"
    s.cycles.samples = samples
    s.cycles.use_denoising = True
    s.render.film_transparent = True
    s.render.resolution_x = w
    s.render.resolution_y = h
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = "AgX - Punchy"
    world = bpy.data.worlds.new("w")
    s.world = world
    world.use_nodes = True
    world.node_tree.nodes["Background"].inputs["Strength"].default_value = 0.0
    return s


def holo_material(name, hexcol, body="#0d1030", scan_freq=140.0, boost_k=7.0):
    """Dark metallic body with a fresnel glow and horizontal scanlines."""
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
    mz = nodes.new("ShaderNodeMath")
    mz.operation = "MULTIPLY"
    mz.inputs[1].default_value = scan_freq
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
    boost = nodes.new("ShaderNodeMath")
    boost.operation = "MULTIPLY"
    boost.inputs[1].default_value = boost_k
    links.new(lw.outputs["Facing"], ramp.inputs["Fac"])
    links.new(tc.outputs["Object"], sep.inputs["Vector"])
    links.new(sep.outputs["Z"], mz.inputs[0])
    links.new(mz.outputs[0], sine.inputs[0])
    links.new(sine.outputs[0], scan.inputs["Value"])
    links.new(ramp.outputs["Color"], mul.inputs[0])
    links.new(scan.outputs["Result"], mul.inputs[1])
    links.new(mul.outputs[0], boost.inputs[0])
    links.new(col.outputs[0], bsdf.inputs["Emission Color"])
    links.new(boost.outputs[0], bsdf.inputs["Emission Strength"])
    return m


def emit_material(name, hexcol, strength=2.5):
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


def glass_material(name, hexcol, strength=1.2, alpha=0.35):
    """Translucent emissive panel (holo screens)."""
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    for n in list(nt.nodes):
        nt.nodes.remove(n)
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (*srgb(hexcol), 1)
    em.inputs["Strength"].default_value = strength
    tr = nt.nodes.new("ShaderNodeBsdfTransparent")
    mix = nt.nodes.new("ShaderNodeMixShader")
    mix.inputs["Fac"].default_value = alpha
    nt.links.new(tr.outputs[0], mix.inputs[1])
    nt.links.new(em.outputs[0], mix.inputs[2])
    nt.links.new(mix.outputs[0], out.inputs[0])
    return m


def metal_material(name, hexcol="#151a45", rough=0.3):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes["Principled BSDF"]
    b.inputs["Base Color"].default_value = (*srgb(hexcol), 1)
    b.inputs["Metallic"].default_value = 0.8
    b.inputs["Roughness"].default_value = rough
    return m


def sculpt(name, parts, voxel=0.012, decimate=0.05, smooth=3):
    """Fuse overlapping primitives into one low-poly mesh (voxel remesh, smooth, decimate).

    parts: (kind, location, scale, rotation) with kind S = sphere, C = cylinder, B = box."""
    objs = []
    for kind, loc, scale, rot in parts:
        if kind == "S":
            bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=1, location=loc)
        elif kind == "C":
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=1, depth=2, location=loc)
        else:
            bpy.ops.mesh.primitive_cube_add(size=2, location=loc)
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
    if smooth:
        sm = ob.modifiers.new("sm", "SMOOTH")
        sm.factor = 0.5
        sm.iterations = smooth
        bpy.ops.object.modifier_apply(modifier="sm")
    dec = ob.modifiers.new("dec", "DECIMATE")
    dec.ratio = decimate
    bpy.ops.object.modifier_apply(modifier="dec")
    for p in ob.data.polygons:
        p.use_smooth = False
    return ob


def add_wire(ob, mat, thickness=0.0028, grow=1.004):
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
    w.scale = (grow, grow, grow)
    return w


def ring(name, radius, minor, loc, rot, mat, segments=64):
    bpy.ops.mesh.primitive_torus_add(major_radius=radius, minor_radius=minor, major_segments=segments, minor_segments=8, location=loc, rotation=rot)
    o = bpy.context.active_object
    o.name = name
    o.data.materials.append(mat)
    return o


def box(name, loc, scale, rot, mat):
    bpy.ops.mesh.primitive_cube_add(size=2, location=loc, rotation=rot or (0, 0, 0))
    o = bpy.context.active_object
    o.name = name
    o.scale = scale
    o.data.materials.append(mat)
    return o


def rod(name, a, b, radius, mat):
    """Cylinder from point a to point b."""
    from mathutils import Vector
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=radius, depth=d.length, location=(a + b) / 2)
    o = bpy.context.active_object
    o.name = name
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()
    o.data.materials.append(mat)
    return o


def deg(x):
    return math.radians(x)
