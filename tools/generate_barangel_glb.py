#!/usr/bin/env python3
"""Build compact original barAngel mechanical teaching models as glTF 2.0 GLB.

Pure Python standard library. These are educational schematic assemblies, not
dimensionally certified manufacturing CAD. Each named part is a separate node.
"""
from __future__ import annotations

import json
import math
import struct
import sys
from pathlib import Path

MATERIALS = [
    ("Titanium steel", [0.62, 0.70, 0.76, 1.0], 0.82, 0.28),
    ("Sapphire enamel", [0.06, 0.20, 0.38, 1.0], 0.48, 0.30),
    ("Warm brass", [0.82, 0.55, 0.19, 1.0], 0.82, 0.25),
    ("Graphite", [0.12, 0.16, 0.20, 1.0], 0.25, 0.52),
    ("Copper winding", [0.72, 0.30, 0.14, 1.0], 0.75, 0.32),
    ("Ivory polymer", [0.88, 0.85, 0.74, 1.0], 0.05, 0.48),
    ("African hardwood", [0.34, 0.18, 0.08, 1.0], 0.05, 0.72),
]


def box_geometry(size):
    x, y, z = (v / 2.0 for v in size)
    faces = [
        ((0, 0, 1), [(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]),
        ((0, 0,-1), [(x,-y,-z),(-x,-y,-z),(-x,y,-z),(x,y,-z)]),
        ((1, 0, 0), [(x,-y,z),(x,-y,-z),(x,y,-z),(x,y,z)]),
        ((-1,0, 0), [(-x,-y,-z),(-x,-y,z),(-x,y,z),(-x,y,-z)]),
        ((0, 1, 0), [(-x,y,z),(x,y,z),(x,y,-z),(-x,y,-z)]),
        ((0,-1, 0), [(-x,-y,-z),(x,-y,-z),(x,-y,z),(-x,-y,z)]),
    ]
    positions, normals, indices = [], [], []
    for normal, corners in faces:
        start = len(positions) // 3
        for point in corners:
            positions.extend(point)
            normals.extend(normal)
        indices.extend([start, start+1, start+2, start, start+2, start+3])
    return positions, normals, indices


def cylinder_geometry(radius, height, segments=24):
    positions, normals, indices = [], [], []
    half = height / 2.0
    for i in range(segments):
        a0 = 2 * math.pi * i / segments
        a1 = 2 * math.pi * (i + 1) / segments
        start = len(positions) // 3
        ring = [
            (radius*math.cos(a0), -half, radius*math.sin(a0)),
            (radius*math.cos(a1), -half, radius*math.sin(a1)),
            (radius*math.cos(a1), half, radius*math.sin(a1)),
            (radius*math.cos(a0), half, radius*math.sin(a0)),
        ]
        for point in ring:
            positions.extend(point)
            normals.extend([point[0] / radius, 0.0, point[2] / radius])
        indices.extend([start,start+1,start+2,start,start+2,start+3])
    for y, normal_y, reverse in [(-half,-1,True),(half,1,False)]:
        center = len(positions) // 3
        positions.extend([0.0,y,0.0]); normals.extend([0.0,normal_y,0.0])
        for i in range(segments + 1):
            angle = 2 * math.pi * i / segments
            positions.extend([radius*math.cos(angle),y,radius*math.sin(angle)])
            normals.extend([0.0,normal_y,0.0])
        for i in range(segments):
            a, b = center + 1 + i, center + 2 + i
            indices.extend([center,b,a] if reverse else [center,a,b])
    return positions, normals, indices


class Model:
    def __init__(self, title, description):
        self.title = title
        self.description = description
        self.parts = []

    def box(self, part_id, name, size, at, material=0, role="component", rotation=None):
        self.parts.append((part_id,name,box_geometry(size),at,material,role,rotation))

    def cylinder(self, part_id, name, radius, height, at, material=0, role="component", rotation=None):
        self.parts.append((part_id,name,cylinder_geometry(radius,height),at,material,role,rotation))


def crank_slider():
    m = Model("Crank-slider engine mechanism", "Schematic piston, connecting rod, crank and cylinder assembly.")
    m.box("base","Bed plate",(2.4,0.16,0.85),(0,-0.95,0),3,"foundation")
    m.box("block","Cylinder block",(0.82,1.75,0.70),(0,0.05,0),1,"housing")
    m.cylinder("piston","Piston",0.24,0.30,(0,0.88,0),0,"moving")
    m.box("rod","Connecting rod",(0.14,1.30,0.16),(0.22,-0.10,0),0,"moving")
    m.cylinder("crank-web","Crank web",0.48,0.18,(0,-0.70,0),2,"rotating")
    m.cylinder("crank-pin","Crank pin",0.10,0.44,(0.42,-0.70,0),2,"rotating")
    m.cylinder("shaft","Crankshaft",0.09,1.10,(0,-0.70,-0.52),0,"rotating")
    m.box("guide-left","Left guide rail",(0.10,1.75,0.12),(-0.48,0.05,0.40),0,"guide")
    m.box("guide-right","Right guide rail",(0.10,1.75,0.12),(0.48,0.05,0.40),0,"guide")
    return m


def gearbox():
    m = Model("Two-stage gearbox teaching assembly", "Schematic input/output shafts, two gears and a split housing.")
    m.box("case","Gearbox casing",(1.65,0.95,1.10),(0,0,0),3,"housing")
    m.box("cover","Inspection cover",(1.25,0.10,0.82),(0,0.52,0),1,"cover")
    m.cylinder("input-shaft","Input shaft",0.07,1.35,(-0.45,0,0.52),0,"rotating")
    m.cylinder("output-shaft","Output shaft",0.09,1.35,(0.42,0,-0.52),0,"rotating")
    m.cylinder("small-gear","Driving gear",0.30,0.16,(-0.45,0,0),2,"rotating")
    m.cylinder("large-gear","Driven gear",0.48,0.16,(0.42,0,0),0,"rotating")
    m.box("selector","Selector fork",(0.12,0.42,0.60),(0,0.35,0),2,"control")
    m.box("mount-left","Left mounting foot",(0.42,0.12,0.28),(-0.52,-0.54,0),3,"mount")
    m.box("mount-right","Right mounting foot",(0.42,0.12,0.28),(0.52,-0.54,0),3,"mount")
    return m


def generator():
    m = Model("Synchronous generator teaching assembly", "Schematic stator, rotor, shaft and terminal box.")
    m.cylinder("stator","Stator housing",0.55,0.90,(0,0,0),1,"housing")
    m.cylinder("rotor","Rotor core",0.30,0.54,(0,0,0),2,"rotating")
    m.cylinder("shaft","Rotor shaft",0.07,1.55,(0,0,0),0,"rotating")
    m.cylinder("end-a","Drive-end cover",0.52,0.10,(0,-0.50,0),3,"cover")
    m.cylinder("end-b","Fan-end cover",0.52,0.10,(0,0.50,0),3,"cover")
    m.box("terminal-box","Terminal box",(0.42,0.28,0.38),(0.58,0.28,0),2,"electrical")
    m.cylinder("fan","Cooling fan",0.32,0.06,(0,0.72,0),0,"cooling")
    m.box("foot-a","Mounting foot A",(0.35,0.12,0.28),(-0.30,-0.64,0),3,"mount")
    m.box("foot-b","Mounting foot B",(0.35,0.12,0.28),(0.30,-0.64,0),3,"mount")
    return m


def pump():
    m = Model("Centrifugal pump teaching assembly", "Schematic casing, impeller, inlet, outlet and motor.")
    m.cylinder("volute","Pump casing",0.52,0.38,(0,0,0),1,"housing")
    m.cylinder("impeller","Impeller",0.28,0.12,(0,0,0),2,"rotating")
    m.cylinder("shaft","Pump shaft",0.06,1.05,(0,-0.55,0),0,"rotating")
    m.cylinder("inlet","Axial inlet",0.18,0.48,(0,0,0.35),0,"fluid")
    m.box("outlet","Discharge outlet",(0.24,0.42,0.24),(0.40,0.32,0),0,"fluid")
    m.cylinder("motor","Electric motor",0.34,0.82,(0,-1.05,0),3,"drive")
    m.box("base","Pump skid",(1.50,0.12,0.52),(0,-1.58,0),3,"foundation")
    return m


def grain_mill():
    m = Model("African grain mill teaching assembly", "Schematic hopper, roller pair, frame and hand crank.")
    m.box("frame-left","Left frame upright",(0.12,1.55,0.14),(-0.60,0,0),3,"frame")
    m.box("frame-right","Right frame upright",(0.12,1.55,0.14),(0.60,0,0),3,"frame")
    m.box("frame-top","Top cross member",(1.25,0.12,0.14),(0,0.72,0),0,"frame")
    m.box("hopper-front","Hopper front",(0.92,0.55,0.08),(0,0.43,0.34),6,"feed")
    m.box("hopper-back","Hopper back",(0.92,0.55,0.08),(0,0.43,-0.34),6,"feed")
    m.cylinder("roller-a","Grinding roller A",0.22,0.72,(-0.22,-0.25,0),0,"rotating")
    m.cylinder("roller-b","Grinding roller B",0.22,0.72,(0.22,-0.25,0),2,"rotating")
    m.cylinder("handle-shaft","Hand crank shaft",0.045,0.48,(-0.22,-0.25,0.48),0,"drive")
    m.box("handle","Hand crank handle",(0.10,0.38,0.10),(-0.22,-0.48,0.72),2,"drive")
    m.box("collection-tray","Collection tray",(1.10,0.08,0.65),(0,-0.78,0),6,"collection")
    m.box("base","Mill base",(1.55,0.12,0.80),(0,-0.94,0),3,"foundation")
    return m


def build_glb(model: Model, output: Path):
    binary = bytearray()
    buffer_views, accessors, meshes, nodes = [], [], [], []

    def append_buffer(data: bytes, target: int):
        while len(binary) % 4:
            binary.append(0)
        offset = len(binary)
        binary.extend(data)
        buffer_views.append({"buffer":0,"byteOffset":offset,"byteLength":len(data),"target":target})
        return len(buffer_views) - 1

    materials = [{
        "name": name,
        "pbrMetallicRoughness": {
            "baseColorFactor": color,
            "metallicFactor": metallic,
            "roughnessFactor": roughness,
        }
    } for name,color,metallic,roughness in MATERIALS]

    for part_id,name,geometry,translation,material,role,rotation in model.parts:
        positions,normals,indices = geometry
        pos_bytes = struct.pack("<" + "f"*len(positions), *positions)
        normal_bytes = struct.pack("<" + "f"*len(normals), *normals)
        index_bytes = struct.pack("<" + "H"*len(indices), *indices)
        pos_view = append_buffer(pos_bytes,34962)
        normal_view = append_buffer(normal_bytes,34962)
        index_view = append_buffer(index_bytes,34963)
        count = len(positions)//3
        minimum = [min(positions[i::3]) for i in range(3)]
        maximum = [max(positions[i::3]) for i in range(3)]
        pos_accessor = len(accessors)
        accessors.append({"bufferView":pos_view,"componentType":5126,"count":count,"type":"VEC3","min":minimum,"max":maximum})
        normal_accessor = len(accessors)
        accessors.append({"bufferView":normal_view,"componentType":5126,"count":count,"type":"VEC3"})
        index_accessor = len(accessors)
        accessors.append({"bufferView":index_view,"componentType":5123,"count":len(indices),"type":"SCALAR"})
        mesh_index = len(meshes)
        meshes.append({
            "name":name,
            "primitives":[{"attributes":{"POSITION":pos_accessor,"NORMAL":normal_accessor},"indices":index_accessor,"material":material,"mode":4}]
        })
        node = {"name":name,"mesh":mesh_index,"translation":list(translation),
                "extras":{"partId":part_id,"role":role,"accuracy":"educational schematic"}}
        if rotation:
            node["rotation"] = list(rotation)
        nodes.append(node)

    while len(binary) % 4:
        binary.append(0)
    gltf = {
        "asset":{"version":"2.0","generator":"barAngel procedural engineering model builder 1.0"},
        "scene":0,
        "scenes":[{"name":model.title,"nodes":list(range(len(nodes)))}],
        "nodes":nodes,"meshes":meshes,"materials":materials,
        "buffers":[{"byteLength":len(binary)}],
        "bufferViews":buffer_views,"accessors":accessors,
        "extras":{"title":model.title,"description":model.description,"units":"metres",
                  "modelType":"educational schematic; not manufacturing CAD"}
    }
    json_chunk = json.dumps(gltf,separators=(",",":"),ensure_ascii=False).encode("utf-8")
    while len(json_chunk)%4:
        json_chunk += b" "
    total = 12 + 8 + len(json_chunk) + 8 + len(binary)
    glb = struct.pack("<4sII",b"glTF",2,total)
    glb += struct.pack("<I4s",len(json_chunk),b"JSON") + json_chunk
    glb += struct.pack("<I4s",len(binary),b"BIN\\x00") + binary
    output.parent.mkdir(parents=True,exist_ok=True)
    output.write_bytes(glb)
    written = output.read_bytes()
    magic, version, declared_length = struct.unpack_from("<4sII", written, 0)
    json_length, json_type = struct.unpack_from("<I4s", written, 12)
    require_valid = magic == b"glTF" and version == 2 and declared_length == len(written)
    if not require_valid or json_type != b"JSON":
        raise ValueError(f"Invalid GLB container generated for {model.title}")
    parsed = json.loads(written[20:20 + json_length].decode("utf-8"))
    if len(parsed.get("nodes", [])) != len(nodes) or not parsed.get("meshes"):
        raise ValueError(f"GLB mesh/node validation failed for {model.title}")
    bin_header = 20 + json_length
    bin_length, bin_type = struct.unpack_from("<I4s", written, bin_header)
    if bin_type != b"BIN\\x00" or bin_header + 8 + bin_length != len(written):
        raise ValueError(f"GLB binary chunk validation failed for {model.title}")
    return len(nodes),len(written)


def main():
    target = Path(sys.argv[1]) if len(sys.argv)>1 else Path("native/android/app/src/main/assets/models")
    models = [crank_slider(),gearbox(),generator(),pump(),grain_mill()]
    for model in models:
        filename = model.title.lower().replace(" ","_").replace("/","_") + ".glb"
        nodes,size = build_glb(model,target/filename)
        print(f"{filename}: {nodes} named parts · {size} bytes")


if __name__ == "__main__":
    main()
