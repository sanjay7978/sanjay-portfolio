# The seven project monuments: a machined plinth for each project, with a
# mount fitted to that project's piece. The pieces themselves (and all their
# animated light) stay in code, in components/nodes/*. Run through
# scripts/build-models.mjs, or directly:
#
#   blender --background --factory-startup --python scripts/blender/monuments.py -- OUT_DIR [--preview]
#
# Writes OUT_DIR/monument-<slug>.bin and -ao.png per project. Coordinates are
# the node's own (components/nodes/NodeShell.tsx), Y up, divided by SCALE.

import bmesh
import bpy
import math
import os
import sys
from mathutils import Euler, Matrix, Vector

sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from common import apply_modifier, bake_ao, export_mesh, finish, setup_cycles, unwrap  # noqa: E402

argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
OUT = os.path.abspath(argv[0] if argv else "monuments-out")
PREVIEW = "--preview" in argv
os.makedirs(OUT, exist_ok=True)
ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
FONT = os.path.join(ROOT, "assets", "fonts", "ClashDisplay-Semibold.otf")

SCALE = 2.0  # the site scales the mesh back up by this (components/nodes/Monument.tsx)
AO_SIZE = 512
AO_DISTANCE = 0.6
BEVEL = 0.006


def three_euler(x, y, z):
    """A three.js Euler(x, y, z) in its default 'XYZ' order, as a Blender matrix."""
    return Euler((x, y, z), "ZYX").to_matrix().to_4x4()


# ---- Materials -------------------------------------------------------------


def material(name, color, emission=None):
    found = bpy.data.materials.get(name)
    if found:
        return found
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    bsdf = m.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = 1.0
    bsdf.inputs["Roughness"].default_value = 0.34
    if emission:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = 6.0
    return m


def machined():
    return material("machined", (0.05, 0.052, 0.058, 1))


def inlay():
    """Faces with this material become the ember inlay (the seam mask on export)."""
    return material("inlay", (0.05, 0.03, 0.02, 1), emission=(1.0, 0.35, 0.12, 1))


# ---- Building blocks -------------------------------------------------------


def from_bmesh(name, bm, mat):
    mesh = bpy.data.meshes.new(name)
    bm.to_mesh(mesh)
    bm.free()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.scene.collection.objects.link(obj)
    obj.data.materials.append(mat)
    return obj


def rounded_rect(length, depth, radius, segments=6):
    """Outline in the XZ plane."""
    corners = [
        (length / 2 - radius, depth / 2 - radius, 0),
        (-(length / 2 - radius), depth / 2 - radius, 90),
        (-(length / 2 - radius), -(depth / 2 - radius), 180),
        (length / 2 - radius, -(depth / 2 - radius), 270),
    ]
    points = []
    for cx, cz, start in corners:
        for k in range(segments + 1):
            a = math.radians(start + 90 * k / segments)
            points.append((cx + radius * math.cos(a), cz + radius * math.sin(a)))
    return points


def circle(radius, segments=64):
    return [(radius * math.cos(2 * math.pi * k / segments), radius * math.sin(2 * math.pi * k / segments)) for k in range(segments)]


def extrude(name, points, y0, y1, mat, centre=(0.0, 0.0)):
    """A solid from an XZ outline between heights y0 and y1."""
    bm = bmesh.new()
    bottom = [bm.verts.new((centre[0] + x, y0, centre[1] + z)) for x, z in points]
    top = [bm.verts.new((centre[0] + x, y1, centre[1] + z)) for x, z in points]
    bm.faces.new(top)
    bm.faces.new(list(reversed(bottom)))
    for i in range(len(points)):
        j = (i + 1) % len(points)
        bm.faces.new((bottom[i], bottom[j], top[j], top[i]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    return from_bmesh(name, bm, mat)


def cylinder(name, a, b, radius, mat, segments=20):
    """A capped cylinder from point a to point b."""
    a, b = Vector(a), Vector(b)
    axis = b - a
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, cap_tris=False, segments=segments, radius1=radius, radius2=radius, depth=axis.length)
    turn = axis.normalized().to_track_quat("Z", "Y").to_matrix().to_4x4()
    bmesh.ops.transform(bm, matrix=Matrix.Translation((a + b) / 2) @ turn, verts=bm.verts)
    return from_bmesh(name, bm, mat)


def sphere(name, centre, radius, mat):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=14, v_segments=7, radius=radius)
    bmesh.ops.translate(bm, vec=Vector(centre), verts=bm.verts)
    return from_bmesh(name, bm, mat)


def box(name, centre, size, mat):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0)
    bmesh.ops.scale(bm, vec=Vector(size), verts=bm.verts)
    bmesh.ops.translate(bm, vec=Vector(centre), verts=bm.verts)
    return from_bmesh(name, bm, mat)


def join(objects):
    """Merges objects into the first one (meshes only, no boolean)."""
    first = objects[0]
    if len(objects) > 1:
        with bpy.context.temp_override(
            active_object=first, selected_objects=objects, selected_editable_objects=objects
        ):
            bpy.ops.object.join()
    return first


def boolean(target, cutter, operation, transfer=False):
    mod = target.modifiers.new("bool", "BOOLEAN")
    mod.operation = operation
    mod.solver = "EXACT"
    # Parts are often several overlapping pieces joined together.
    mod.use_self = True
    mod.object = cutter
    if transfer:
        mod.material_mode = "TRANSFER"
    apply_modifier(target, mod)
    bpy.data.objects.remove(cutter, do_unlink=True)


def post(name, x, z, y0, y1, radius=0.034):
    """A turned post: a flange where it stands, a collar under what it holds."""
    m = machined()
    parts = [
        cylinder(name, (x, y0, z), (x, y1, z), radius, m),
        cylinder(name + "-flange", (x, y0, z), (x, y0 + 0.022, z), radius * 2.3, m),
        cylinder(name + "-collar", (x, y1 - 0.07, z), (x, y1 - 0.035, z), radius * 1.45, m),
    ]
    return join(parts)


def engrave(target, text, size, x, y, z):
    """The project's number cut into a front face (which faces +Z)."""
    curve = bpy.data.curves.new("label", "FONT")
    curve.body = text
    curve.font = bpy.data.fonts.load(FONT, check_existing=True)
    curve.size = size
    curve.align_x = "CENTER"
    curve.align_y = "CENTER"
    curve.extrude = 0.009
    # Coarse outlines: the digits are 7 cm tall and seen from metres away.
    curve.resolution_u = 2
    label = bpy.data.objects.new("label", curve)
    bpy.context.scene.collection.objects.link(label)
    label.location = (x, y, z)
    with bpy.context.temp_override(
        object=label, active_object=label, selected_objects=[label], selected_editable_objects=[label]
    ):
        bpy.ops.object.convert(target="MESH")
    label.data.materials.append(machined())
    boolean(target, label, "DIFFERENCE")


# ---- The plinth --------------------------------------------------------------


def plinth(spec, number):
    """A machined slab (wide pieces) or drum (compact ones): an ember inlay
    groove right round it below the top edge, the number on its front face,
    and on slabs two rows of mounting holes."""
    shape = spec["plinth"]
    top, thickness = spec["top"], spec["thickness"]
    centre = (spec["cx"], spec["cz"])
    if shape == "slab":
        length, depth = spec["length"], spec["depth"]
        outline = lambda grow: rounded_rect(length + 2 * grow, depth + 2 * grow, 0.14 + grow)  # noqa: E731
        front = centre[1] + depth / 2
        label_x = centre[0] + length / 2 - 0.3
    else:
        radius = spec["radius"]
        outline = lambda grow: circle(radius + grow)  # noqa: E731
        front = centre[1] + radius
        label_x = centre[0]
    body = extrude("plinth", outline(0.0), top - thickness, top, machined(), centre)

    groove = extrude("inlay", outline(0.03), top - 0.052, top - 0.038, inlay(), centre)
    core = extrude("inlay-core", outline(-0.011), top - 0.06, top - 0.03, inlay(), centre)
    boolean(groove, core, "DIFFERENCE")
    boolean(body, groove, "DIFFERENCE", transfer=True)

    engrave(body, f"{number:02d}", 0.075, label_x, top - thickness * 0.64, front)

    if shape == "slab":
        cutters = []
        for sx in (-1, 1):
            for sz in (-1, 1):
                x = centre[0] + sx * (spec["length"] / 2 - 0.14)
                z = centre[1] + sz * (spec["depth"] / 2 - 0.14)
                cutters.append(cylinder("hole", (x, top - 0.03, z), (x, top + 0.02, z), 0.022, machined(), 16))
        boolean(body, join(cutters), "DIFFERENCE")
    return body


# ---- Each project's mount, and stand-ins for its piece (for the bake only) ---


def icosahedron(scale):
    phi = (1 + 5**0.5) / 2
    raw = [(-1, phi, 0), (1, phi, 0), (-1, -phi, 0), (1, -phi, 0), (0, -1, phi), (0, 1, phi),
           (0, -1, -phi), (0, 1, -phi), (phi, 0, -1), (phi, 0, 1), (-phi, 0, -1), (-phi, 0, 1)]
    return [Vector((x * scale[0], y * scale[1], z * scale[2])) / math.sqrt(1 + phi * phi) for x, y, z in raw]


def hull(name, points, mat):
    bm = bmesh.new()
    verts = [bm.verts.new(p) for p in points]
    bmesh.ops.convex_hull(bm, input=verts)
    return from_bmesh(name, bm, mat)


def router(spec):
    # The router is mounted at its root joint (RouterNode: scale 0.95, x -0.25).
    return [post("post", -1.58, 0.0, spec["top"], -0.075)], []


def crystal(spec):
    # A four-prong setting holding the cut-glass shell at its lowest corners.
    shell = icosahedron((0.9, 1.25, 0.9))
    low = sorted(shell, key=lambda p: p.y)[:4]
    m = machined()
    parts = [cylinder("hub", (0, spec["top"], 0), (0, spec["top"] + 0.05, 0), 0.2, m, 32)]
    for i, tip in enumerate(low):
        base = Vector((tip.x, 0, tip.z)).normalized() * 0.16 + Vector((0, spec["top"] + 0.05, 0)) if (tip.x or tip.z) else Vector((0.16, spec["top"] + 0.05, 0))
        reach = tip + (tip - Vector((0, tip.y, 0))).normalized() * 0.02 if (tip.x or tip.z) else tip
        parts.append(cylinder(f"prong{i}", base, reach, 0.02, m, 12))
        parts.append(sphere(f"tip{i}", reach, 0.034, m))
    proxies = [hull("shell", shell, m)]
    return parts, proxies


def transfer(spec):
    # Two transceivers face each other where the packet hosts were (PacketNode).
    m = machined()
    parts = []
    for side in (-1, 1):
        x = side * 1.36
        body = cylinder(f"body{side}", (x - 0.23, 0, 0), (x + 0.23, 0, 0), 0.2, m, 24)
        fins = [cylinder(f"fin{side}{k}", (x + side * (0.05 + 0.1 * k), 0, 0), (x + side * (0.075 + 0.1 * k), 0, 0), 0.25, m, 24) for k in range(2)]
        body = join([body, *fins])
        # The port facing the other host, ringed with ember.
        port = cylinder(f"port{side}", (x - side * 0.27, 0, 0), (x - side * 0.17, 0, 0), 0.1, m, 24)
        boolean(body, port, "DIFFERENCE")
        ring = cylinder(f"ring{side}", (x - side * 0.25, 0, 0), (x - side * 0.215, 0, 0), 0.155, inlay(), 24)
        hole = cylinder(f"ringhole{side}", (x - side * 0.27, 0, 0), (x - side * 0.2, 0, 0), 0.13, inlay(), 24)
        boolean(ring, hole, "DIFFERENCE")
        boolean(body, ring, "DIFFERENCE", transfer=True)
        parts += [body, post(f"post{side}", x, 0.0, spec["top"], -0.18)]
    return parts, []


def radar(spec):
    # A yoke behind the tilted dish (RadarNode: rotation [-0.8, 0, 0.2]).
    turn = three_euler(-0.8, 0.0, 0.2)
    normal = (turn @ Vector((0, 0, 1, 0))).xyz.normalized()
    hub_at = (turn @ Vector((0, 0, -0.13, 1))).xyz
    elbow = hub_at - normal * 0.26
    m = machined()
    parts = [
        cylinder("hub", hub_at - normal * 0.035, hub_at + normal * 0.035, 0.2, m, 32),
        cylinder("arm", hub_at, elbow, 0.045, m),
        sphere("knuckle", elbow, 0.07, m),
        post("column", elbow.x, elbow.z, spec["top"], elbow.y + 0.03, 0.05),
    ]
    dish = cylinder("dish", (0, 0, -0.095), (0, 0, -0.025), 1.32, m, 64)
    dish.matrix_world = turn
    return parts, [dish]


def pulse(spec):
    # Graticule plates at each end of the trace (they replace PulseNode's posts).
    m = machined()
    parts = []
    for side in (-1, 1):
        x = side * 1.79
        plate = box(f"plate{side}", (x, spec["top"] + 0.36, 0), (0.04, 0.72, 1.12), m)
        ticks = [box(f"tick{side}{k}", (x - side * 0.02, spec["top"] + 0.12 + 0.12 * k, 0), (0.016, 0.008, 0.9), m) for k in range(5)]
        boolean(plate, join(ticks), "DIFFERENCE")
        parts.append(plate)
    return parts, []


def splitter(spec):
    # A post with a saddle under the prism's lowest edge (SplitterNode).
    turn = Matrix.Translation((-0.1, 0, 0)) @ three_euler(math.pi / 2, 0.52, 0)
    corners = []
    for k in range(3):
        a = 2 * math.pi * k / 3
        for y in (-0.55, 0.55):
            corners.append((turn @ Vector((0.62 * math.sin(a), y, 0.62 * math.cos(a)))))
    low = min(corners, key=lambda p: p.y)
    m = machined()
    parts = [post("post", low.x, low.z, spec["top"], low.y - 0.03), sphere("saddle", (low.x, low.y - 0.03, low.z), 0.05, m)]
    proxies = [hull("prism", corners, m)]
    return parts, proxies


def armillary(spec):
    # A spindle up to the core of the gimbal rings (EnvelopeNode).
    m = machined()
    parts = [
        cylinder("spindle", (0, spec["top"], 0), (0, -0.12, 0), 0.022, m),
        cylinder("foot", (0, spec["top"], 0), (0, spec["top"] + 0.03, 0), 0.12, m, 32),
        cylinder("collar", (0, -0.2, 0), (0, -0.15, 0), 0.04, m),
    ]
    proxies = []
    for i in range(3):
        bpy.ops.mesh.primitive_torus_add(major_radius=0.62, minor_radius=0.014, major_segments=64, minor_segments=8)
        ring = bpy.context.active_object
        ring.matrix_world = three_euler(math.pi / 2 if i == 0 else 0.5 * i, i * 1.05, 0)
        proxies.append(ring)
    proxies.append(sphere("core", (0, 0, 0), 0.13, m))
    return parts, proxies


SPECS = [
    ("smart-router", router, dict(plinth="slab", cx=-0.3, cz=0.0, length=3.0, depth=1.1, top=-1.1, thickness=0.18, posts=[(-1.58, 0.0)])),
    ("credit-risk-engine", crystal, dict(plinth="drum", cx=0.0, cz=0.0, radius=0.82, top=-1.5, thickness=0.2)),
    ("udp-ai-transfer", transfer, dict(plinth="slab", cx=0.0, cz=0.0, length=3.6, depth=1.0, top=-0.85, thickness=0.18, posts=[(-1.36, 0.0), (1.36, 0.0)])),
    ("kernel-log-analyzer", radar, dict(plinth="drum", cx=0.0, cz=-0.12, radius=0.8, top=-1.45, thickness=0.2)),
    ("devpulse", pulse, dict(plinth="slab", cx=0.0, cz=0.0, length=3.75, depth=1.25, top=-0.62, thickness=0.18)),
    ("kelvin", splitter, dict(plinth="slab", cx=-0.1, cz=0.0, length=3.6, depth=1.0, top=-1.05, thickness=0.18)),
    ("cdc-mail-tracker", armillary, dict(plinth="drum", cx=0.0, cz=0.0, radius=0.7, top=-1.5, thickness=0.2)),
]


def inlay_mask(co, n, material_name):
    return 1.0 if material_name == "inlay" else 0.0


def build(index, slug, mount, spec):
    """One monument: plinth and mount unioned, finished, baked with stand-ins, exported."""
    bpy.ops.wm.read_factory_settings(use_empty=True)
    body = plinth(spec, index + 1)
    parts, proxies = mount(spec)
    for part in parts:
        boolean(body, part, "UNION", transfer=True)
    body.name = slug
    finish(body, BEVEL, segments=2)
    unwrap(body)
    bake_ao(body, os.path.join(OUT, f"monument-{slug}-ao.png"), AO_SIZE, AO_DISTANCE, samples=192)
    export_mesh(body, os.path.join(OUT, f"monument-{slug}.bin"), SCALE, inlay_mask)
    if PREVIEW:
        preview(slug, body, proxies)


def look_at(obj, target):
    """Points an object's -Z at `target` with +Y up (Blender's own helpers assume +Z up)."""
    z_axis = (obj.location - Vector(target)).normalized()
    x_axis = Vector((0, 1, 0)).cross(z_axis).normalized()
    y_axis = z_axis.cross(x_axis)
    rotation = Matrix((x_axis, y_axis, z_axis)).transposed()
    obj.matrix_world = Matrix.Translation(obj.location) @ rotation.to_4x4()


def preview(slug, body, proxies):
    """A small render of one monument with its piece's stand-ins, to judge it before the site does."""
    scene = setup_cycles()
    scene.cycles.samples = 48
    scene.cycles.use_denoising = True
    scene.render.resolution_x, scene.render.resolution_y = 640, 480
    glass = material("standin", (0.6, 0.62, 0.66, 1))
    for proxy in proxies:
        proxy.data.materials.clear()
        proxy.data.materials.append(glass)
    for name, location, energy, color in (("key", (6, 5, 4), 900, (1.0, 0.95, 0.88)), ("rim", (-5, 2, -6), 350, (0.6, 0.65, 0.75))):
        light = bpy.data.lights.new(name, "AREA")
        light.energy, light.size, light.color = energy, 4, color
        obj = bpy.data.objects.new(name, light)
        obj.location = location
        look_at(obj, (0, -0.5, 0))
        scene.collection.objects.link(obj)
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs["Color"].default_value = (0.004, 0.005, 0.008, 1)
    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    camera.data.lens = 50
    camera.location = (1.6, 0.9, 6.4)
    look_at(camera, (0, -0.5, 0))
    scene.collection.objects.link(camera)
    scene.camera = camera
    scene.render.filepath = os.path.join(OUT, f"preview-{slug}.png")
    bpy.ops.render.render(write_still=True)


for i, (slug, mount, spec) in enumerate(SPECS):
    build(i, slug, mount, spec)
print("done", OUT)
