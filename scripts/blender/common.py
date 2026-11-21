# Shared helpers for the Blender model scripts (machined_core.py, monuments.py).
# Coordinates are written as the site uses them: Y up, the camera looking
# down -Z. Blender's own idea of "up" is ignored.

import bpy
import bmesh
import math
import os
import struct
from mathutils import Vector


def apply_modifier(obj, mod):
    with bpy.context.temp_override(object=obj, active_object=obj, selected_objects=[obj]):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def mark_sharp(obj, angle=30):
    """Smooth shading, with crisp edges only where the surface turns a corner."""
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    for face in bm.faces:
        face.smooth = True
    for edge in bm.edges:
        edge.smooth = not (edge.is_manifold and edge.calc_face_angle(0.0) > math.radians(angle))
    bm.to_mesh(obj.data)
    bm.free()


def finish(obj, bevel_width, segments=3):
    """Small chamfers on every sharp edge, normals weighted to keep faces flat, triangles."""
    mark_sharp(obj)
    bevel = obj.modifiers.new("bevel", "BEVEL")
    bevel.width = bevel_width
    bevel.segments = segments
    bevel.limit_method = "ANGLE"
    bevel.angle_limit = math.radians(35)
    bevel.harden_normals = True
    apply_modifier(obj, bevel)
    weighted = obj.modifiers.new("normals", "WEIGHTED_NORMAL")
    weighted.keep_sharp = True
    weighted.weight = 50
    apply_modifier(obj, weighted)
    tri = obj.modifiers.new("tri", "TRIANGULATE")
    tri.keep_custom_normals = True
    apply_modifier(obj, tri)


def unwrap(obj):
    bpy.ops.object.select_all(action="DESELECT")
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.004)
    bpy.ops.object.mode_set(mode="OBJECT")


def setup_cycles():
    scene = bpy.context.scene
    scene.render.engine = "CYCLES"
    prefs = bpy.context.preferences.addons["cycles"].preferences
    try:
        prefs.compute_device_type = "METAL"
        prefs.get_devices()
        for device in prefs.devices:
            device.use = True
        scene.cycles.device = "GPU"
    except Exception:
        scene.cycles.device = "CPU"
    if scene.world is None:
        scene.world = bpy.data.worlds.new("world")
    return scene


def bake_ao(obj, path, size, distance, samples=256):
    """Ambient occlusion of `obj` into an image at `path`. Every other object in
    the scene occludes it. Keeps the object's materials (the bake image node is
    added to each and removed again)."""
    scene = setup_cycles()
    scene.cycles.samples = samples
    scene.world.light_settings.distance = distance
    image = bpy.data.images.new(os.path.basename(path), size, size, alpha=False)
    added = []
    for slot in obj.material_slots:
        tree = slot.material.node_tree
        node = tree.nodes.new("ShaderNodeTexImage")
        node.image = image
        tree.nodes.active = node
        added.append((tree, node))
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.bake(type="AO", margin=8, use_clear=True)
    image.filepath_raw = path
    image.file_format = "PNG"
    image.save()
    for tree, node in added:
        tree.nodes.remove(node)
    return image


def export_mesh(obj, path, scale=1.0, seam=None):
    """Writes the site's compact format (components/rocks/loadRock.ts):
    uint32 vertexCount, uint32 indexCount, int16 xyz (position / scale),
    int8 normal xyz + one byte of seam mask, uint16 uv (v flipped, as glTF),
    uint16 indices. `seam(co, normal, material_name)` returns 0..1."""
    mesh = obj.data
    mesh.calc_loop_triangles()
    uv_layer = mesh.uv_layers.active.data
    normals = mesh.corner_normals
    names = [slot.material.name if slot.material else "" for slot in obj.material_slots] or [""]
    verts = []
    lookup = {}
    indices = []
    for tri in mesh.loop_triangles:
        material = names[min(tri.material_index, len(names) - 1)]
        for loop in tri.loops:
            vi = mesh.loops[loop].vertex_index
            n = normals[loop].vector
            uv = uv_layer[loop].uv
            mask = seam(mesh.vertices[vi].co, n, material) if seam else 0.0
            # Keyed on the stored precision, so float noise does not split vertices.
            key = (
                vi,
                round(n.x * 127),
                round(n.y * 127),
                round(n.z * 127),
                round(uv.x * 65535),
                round(uv.y * 65535),
                round(mask * 127),
            )
            slot = lookup.get(key)
            if slot is None:
                slot = len(verts)
                lookup[key] = slot
                verts.append((mesh.vertices[vi].co / scale, n.copy(), (uv.x, 1.0 - uv.y), mask))
            indices.append(slot)
    if len(verts) > 65535:
        raise SystemExit(f"{obj.name}: {len(verts)} vertices, too many for 16-bit indices")
    out = bytearray(struct.pack("<II", len(verts), len(indices)))
    for co, _, _, _ in verts:
        if max(abs(c) for c in co) > 1.0:
            raise SystemExit(f"{obj.name}: a vertex lies outside the export scale {scale}")
        out += struct.pack("<hhh", *(max(-32767, min(32767, round(c * 32767))) for c in co))
    while len(out) % 4:
        out += b"\0"
    for _, n, _, mask in verts:
        out += struct.pack("<bbbb", *(round(c * 127) for c in n), round(mask * 127))
    for _, _, uv, _ in verts:
        out += struct.pack("<HH", *(round(min(1, max(0, c)) * 65535) for c in uv))
    out += struct.pack(f"<{len(indices)}H", *indices)
    with open(path, "wb") as f:
        f.write(out)
    print(f"{os.path.basename(path)}: {len(verts)} vertices, {len(indices) // 3} triangles, {len(out) // 1024} KB")
