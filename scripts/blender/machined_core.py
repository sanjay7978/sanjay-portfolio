# The machined core: one curved plate of a sphere made of six (a spherized
# cube). The site draws the plate six times, rotated, so only one is built,
# baked and exported. Run through scripts/build-models.mjs, or directly:
#
#   blender --background --factory-startup --python scripts/blender/machined_core.py -- OUT_DIR [--preview]
#
# Writes OUT_DIR/core-plate.bin (the site's compact mesh format, the same as
# the rocks), OUT_DIR/core-plate-ao.png (baked ambient occlusion) and, with
# --preview, OUT_DIR/core-preview.png (a render of the assembled core).

import bmesh
import bpy
import math
import os
import struct
import sys
from mathutils import Matrix, Vector

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else "core-out")
PREVIEW = "--preview" in argv
os.makedirs(OUT, exist_ok=True)

# ---- Design (sphere radius 1) -------------------------------------------
THICKNESS = 0.075
SEAM = 0.012  # shrinks each plate's square in cube coordinates: the gap between plates
GRID = 22  # base grid lines per side
GROOVES = (0.87, 0.71)  # engraved lines, as |u| or |v| of the square ring they follow
GROOVE_HALF = 0.007  # half-width of a groove, in cube coordinates
GROOVE_DEPTH = 0.009
HOLE_AT = 0.80  # fastener holes sit on the diagonals at this cube coordinate
HOLE_RADIUS = 0.032
HOLE_DEPTH = 0.03
BEVEL = 0.009
AO_SIZE = 1024


def spherify(x, y, z):
    """Cube point -> unit sphere, with cells far more even than normalising."""
    x2, y2, z2 = x * x, y * y, z * z
    return Vector(
        (
            x * math.sqrt(max(0.0, 1 - y2 / 2 - z2 / 2 + y2 * z2 / 3)),
            y * math.sqrt(max(0.0, 1 - z2 / 2 - x2 / 2 + z2 * x2 / 3)),
            z * math.sqrt(max(0.0, 1 - x2 / 2 - y2 / 2 + x2 * y2 / 3)),
        )
    )


def axis_lines():
    """Grid lines across one side, denser where a groove needs a crisp edge."""
    edge = 1 - SEAM
    lines = {round(-edge + 2 * edge * i / GRID, 6) for i in range(GRID + 1)}
    for g in GROOVES:
        for s in (-1, 1):
            for d in (-GROOVE_HALF, 0.0, GROOVE_HALF):
                lines.add(round(s * (g + d), 6))
    return sorted(t for t in lines if -edge <= t <= edge)


def groove_depth(u, v):
    m = max(abs(u), abs(v))
    depth = 0.0
    for g in GROOVES:
        k = 1 - abs(m - g) / GROOVE_HALF
        if k > 0:
            depth = max(depth, GROOVE_DEPTH * k)
    return depth


def build_plate():
    """A closed shell: grooved outer face, inner face, side walls. Faces +Z."""
    lines = axis_lines()
    n = len(lines)
    bm = bmesh.new()
    outer = [[None] * n for _ in range(n)]
    inner = [[None] * n for _ in range(n)]
    for i, u in enumerate(lines):
        for j, v in enumerate(lines):
            p = spherify(u, v, 1.0)
            outer[i][j] = bm.verts.new(p * (1.0 - groove_depth(u, v)))
            inner[i][j] = bm.verts.new(p * (1.0 - THICKNESS))
    for i in range(n - 1):
        for j in range(n - 1):
            bm.faces.new((outer[i][j], outer[i + 1][j], outer[i + 1][j + 1], outer[i][j + 1]))
            bm.faces.new((inner[i][j + 1], inner[i + 1][j + 1], inner[i + 1][j], inner[i][j]))
    # Side walls along the border, wound so normals face outwards.
    border = (
        [(i, 0) for i in range(n - 1)]
        + [(n - 1, j) for j in range(n - 1)]
        + [(i, n - 1) for i in range(n - 1, 0, -1)]
        + [(0, j) for j in range(n - 1, 0, -1)]
    )
    for k in range(len(border)):
        a = border[k]
        b = border[(k + 1) % len(border)]
        bm.faces.new((outer[b[0]][b[1]], outer[a[0]][a[1]], inner[a[0]][a[1]], inner[b[0]][b[1]]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    # Smooth curved faces; crisp only where the shell turns a corner.
    for face in bm.faces:
        face.smooth = True
    for edge in bm.edges:
        if edge.is_manifold and edge.calc_face_angle(0.0) > math.radians(30):
            edge.smooth = False
    mesh = bpy.data.meshes.new("plate")
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new("plate", mesh)
    bpy.context.scene.collection.objects.link(obj)
    return obj


def apply_modifier(obj, mod):
    with bpy.context.temp_override(object=obj, active_object=obj, selected_objects=[obj]):
        bpy.ops.object.modifier_apply(modifier=mod.name)


def drill_holes(plate):
    """Four blind fastener holes on the plate's diagonals. Their rims are crisp."""
    for sx in (-1, 1):
        for sy in (-1, 1):
            p = spherify(sx * HOLE_AT, sy * HOLE_AT, 1.0)
            bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=HOLE_RADIUS, depth=HOLE_DEPTH * 2)
            cutter = bpy.context.active_object
            # Axis along the surface normal, centred on the surface.
            cutter.matrix_world = Matrix.Translation(p) @ p.to_track_quat("Z", "Y").to_matrix().to_4x4()
            mod = plate.modifiers.new("hole", "BOOLEAN")
            mod.operation = "DIFFERENCE"
            mod.solver = "EXACT"
            mod.object = cutter
            apply_modifier(plate, mod)
            bpy.data.objects.remove(cutter, do_unlink=True)


def mark_sharp(plate):
    bm = bmesh.new()
    bm.from_mesh(plate.data)
    for face in bm.faces:
        face.smooth = True
    for edge in bm.edges:
        edge.smooth = not (edge.is_manifold and edge.calc_face_angle(0.0) > math.radians(30))
    bm.to_mesh(plate.data)
    bm.free()


def finish(plate):
    mark_sharp(plate)
    bevel = plate.modifiers.new("bevel", "BEVEL")
    bevel.width = BEVEL
    bevel.segments = 3
    bevel.limit_method = "ANGLE"
    bevel.angle_limit = math.radians(35)
    bevel.harden_normals = True
    apply_modifier(plate, bevel)
    weighted = plate.modifiers.new("normals", "WEIGHTED_NORMAL")
    weighted.keep_sharp = True
    weighted.weight = 50
    apply_modifier(plate, weighted)
    tri = plate.modifiers.new("tri", "TRIANGULATE")
    tri.keep_custom_normals = True
    apply_modifier(plate, tri)


def unwrap(plate):
    bpy.context.view_layer.objects.active = plate
    plate.select_set(True)
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.mesh.select_all(action="SELECT")
    bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.004)
    bpy.ops.object.mode_set(mode="OBJECT")


# The six orientations of the plate: +Z turned onto each face of the cube.
FACES = [
    Matrix.Identity(4),
    Matrix.Rotation(math.pi, 4, "X"),
    Matrix.Rotation(math.pi / 2, 4, "X"),
    Matrix.Rotation(-math.pi / 2, 4, "X"),
    Matrix.Rotation(math.pi / 2, 4, "Y"),
    Matrix.Rotation(-math.pi / 2, 4, "Y"),
]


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


def bake_ao(plate):
    """Ambient occlusion for one plate, with its five neighbours in place."""
    scene = setup_cycles()
    scene.cycles.samples = 256
    scene.world.light_settings.distance = 0.25
    image = bpy.data.images.new("plate-ao", AO_SIZE, AO_SIZE, alpha=False)
    material = bpy.data.materials.new("plate-bake")
    material.use_nodes = True
    node = material.node_tree.nodes.new("ShaderNodeTexImage")
    node.image = image
    material.node_tree.nodes.active = node
    plate.data.materials.clear()
    plate.data.materials.append(material)
    neighbours = []
    for face in FACES[1:]:
        other = plate.copy()  # linked duplicate: same mesh
        other.matrix_world = face
        scene.collection.objects.link(other)
        neighbours.append(other)
    bpy.ops.object.select_all(action="DESELECT")
    plate.select_set(True)
    bpy.context.view_layer.objects.active = plate
    bpy.ops.object.bake(type="AO", margin=8, use_clear=True)
    image.filepath_raw = os.path.join(OUT, "core-plate-ao.png")
    image.file_format = "PNG"
    image.save()
    return neighbours


def export(plate):
    """Writes the site's compact format (see components/rocks/loadRock.ts).

    The fourth byte of each normal carries the seam mask: how much a vertex
    belongs to the plate's side walls, where the core's light leaks out.
    """
    mesh = plate.data
    mesh.calc_loop_triangles()
    uv_layer = mesh.uv_layers.active.data
    normals = mesh.corner_normals
    verts = []
    lookup = {}
    indices = []
    for tri in mesh.loop_triangles:
        for loop in tri.loops:
            vi = mesh.loops[loop].vertex_index
            n = normals[loop].vector
            uv = uv_layer[loop].uv
            # Keyed on the stored precision, so float noise does not split vertices.
            key = (vi, round(n.x * 127), round(n.y * 127), round(n.z * 127), round(uv.x * 65535), round(uv.y * 65535))
            slot = lookup.get(key)
            if slot is None:
                slot = len(verts)
                lookup[key] = slot
                verts.append((mesh.vertices[vi].co.copy(), n.copy(), (uv.x, 1.0 - uv.y)))
            indices.append(slot)
    if len(verts) > 65535:
        raise SystemExit(f"plate has {len(verts)} vertices: too many for 16-bit indices")
    out = bytearray(struct.pack("<II", len(verts), len(indices)))
    for co, _, _ in verts:
        out += struct.pack("<hhh", *(max(-32767, min(32767, round(c * 32767))) for c in co))
    while len(out) % 4:
        out += b"\0"
    for co, n, _ in verts:
        radial = co.normalized()
        tangential = 1 - abs(n.dot(radial))
        cube = co / max(abs(co.x), abs(co.y), abs(co.z))
        border = max(abs(cube.x), abs(cube.y))
        near_edge = min(1.0, max(0.0, (border - 0.93) / 0.05))
        seam = tangential * near_edge
        out += struct.pack("<bbbb", *(round(c * 127) for c in n), round(seam * 127))
    for _, _, uv in verts:
        out += struct.pack("<HH", *(round(min(1, max(0, c)) * 65535) for c in uv))
    out += struct.pack(f"<{len(indices)}H", *indices)
    with open(os.path.join(OUT, "core-plate.bin"), "wb") as f:
        f.write(out)
    print(f"plate: {len(verts)} vertices, {len(indices) // 3} triangles, {len(out) // 1024} KB")


def preview(plate, neighbours):
    """A render of the assembled core, to judge the design before the site sees it."""
    scene = setup_cycles()
    scene.cycles.samples = 96
    scene.cycles.use_denoising = True
    scene.render.resolution_x = scene.render.resolution_y = 900
    metal = bpy.data.materials.new("metal")
    metal.use_nodes = True
    nodes = metal.node_tree.nodes
    bsdf = nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (0.05, 0.052, 0.058, 1)
    bsdf.inputs["Metallic"].default_value = 1.0
    bsdf.inputs["Roughness"].default_value = 0.32
    ao = nodes.new("ShaderNodeTexImage")
    ao.image = bpy.data.images["plate-ao"]
    mix = nodes.new("ShaderNodeMix")
    mix.data_type = "RGBA"
    mix.blend_type = "MULTIPLY"
    # The Mix node has one A/B/Result socket per data type; pick the colour ones.
    socket = lambda sockets, name: next(s for s in sockets if s.name == name and s.type == "RGBA")
    next(s for s in mix.inputs if s.name == "Factor").default_value = 1.0
    socket(mix.inputs, "A").default_value = (0.05, 0.052, 0.058, 1)
    metal.node_tree.links.new(ao.outputs["Color"], socket(mix.inputs, "B"))
    metal.node_tree.links.new(socket(mix.outputs, "Result"), bsdf.inputs["Base Color"])
    plate.data.materials.clear()
    plate.data.materials.append(metal)
    # The molten centre.
    bpy.ops.mesh.primitive_uv_sphere_add(radius=0.8, segments=48, ring_count=24)
    glow = bpy.data.materials.new("glow")
    glow.use_nodes = True
    em = glow.node_tree.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = (1.0, 0.35, 0.12, 1)
    em.inputs["Strength"].default_value = 14
    glow.node_tree.links.new(em.outputs["Emission"], glow.node_tree.nodes["Material Output"].inputs["Surface"])
    bpy.context.active_object.data.materials.append(glow)
    # Light: a warm key from the upper right, a cool rim from behind, a dim studio around.
    key = bpy.data.lights.new("key", "AREA")
    key.energy = 900
    key.size = 4
    key.color = (1.0, 0.95, 0.88)
    key_obj = bpy.data.objects.new("key", key)
    key_obj.location = (6, 4, 5)
    key_obj.rotation_euler = (Vector((0, 0, 0)) - key_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(key_obj)
    rim = bpy.data.lights.new("rim", "AREA")
    rim.energy = 400
    rim.size = 3
    rim.color = (0.6, 0.65, 0.75)
    rim_obj = bpy.data.objects.new("rim", rim)
    rim_obj.location = (-5, 2, -6)
    rim_obj.rotation_euler = (Vector((0, 0, 0)) - rim_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(rim_obj)
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.004, 0.005, 0.008, 1)
    camera = bpy.data.cameras.new("camera")
    camera.lens = 85
    cam_obj = bpy.data.objects.new("camera", camera)
    # Looking at a corner, as the site does: three plates face the viewer.
    cam_obj.location = Vector((1, 1.15, 1.25)).normalized() * 7.5
    cam_obj.rotation_euler = (Vector((0, 0, 0)) - cam_obj.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(cam_obj)
    scene.camera = cam_obj
    scene.render.filepath = os.path.join(OUT, "core-preview.png")
    bpy.ops.render.render(write_still=True)


bpy.ops.wm.read_factory_settings(use_empty=True)
plate = build_plate()
drill_holes(plate)
finish(plate)
unwrap(plate)
neighbours = bake_ao(plate)
export(plate)
if PREVIEW:
    preview(plate, neighbours)
print("done", OUT)
