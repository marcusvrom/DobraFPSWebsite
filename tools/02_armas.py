#!/usr/bin/env python3
"""Armas3.fbx -> armas.glb (peças separadas, prontas para desmontar). Precisa do bpy.
uso: python tools/02_armas.py <pasta do DobraFPS com Armas3.fbx atual>"""
import bpy, sys
r = sys.argv[1] + '/Assets/Dobra/Resources/'
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=r + 'Armas3.fbx')
fora = ('Estojo', 'Mira')          # estojos soltos e miras avulsas entram à parte
for o in list(bpy.data.objects):
    if o.type != 'MESH' or o.name.startswith('Estojo') or o.name.endswith('.MiraTB'): bpy.data.objects.remove(o, do_unlink=True)
m = bpy.data.materials.new('Papel'); m.use_nodes = True
im = bpy.data.images.load(r + 'Armas3-0.png'); t = m.node_tree.nodes.new('ShaderNodeTexImage'); t.image = im; t.interpolation = 'Closest'
m.node_tree.links.new(t.outputs['Color'], m.node_tree.nodes['Principled BSDF'].inputs['Base Color'])
for o in bpy.data.objects: o.data.materials.clear(); o.data.materials.append(m); o.name = o.name.replace('.', '_')
bpy.ops.export_scene.gltf(filepath='/tmp/armas.glb', export_format='GLB', export_yup=True, export_animations=False)
