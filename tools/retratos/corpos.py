"""Corpos do elenco em repouso -> c0..c3.glb. uso: python corpos.py <pasta do DobraFPS> <saída>"""
import bpy,sys
from mathutils import Vector
A=sys.argv[1]+'/Assets/Dobra/Art/'
for s,n in enumerate(['Defender-F','Defender-M','Attacker-F','Attacker-M']):
    bpy.ops.wm.read_factory_settings(use_empty=True); bpy.ops.import_scene.fbx(filepath=A+n+'.fbx')
    arm=[o for o in bpy.data.objects if o.type=='ARMATURE']
    print('==',n,[(a.name,len(a.data.bones),tuple(round(x,3) for x in a.scale),tuple(round(x,2) for x in a.rotation_euler)) for a in arm])
    for o in bpy.data.objects:
        if o.type=='MESH':
            me=o.data; bb=[o.matrix_world@Vector(c) for c in o.bound_box]; uv=me.uv_layers[0].data if me.uv_layers else []
            us=[u.uv[0] for u in uv]; vs=[u.uv[1] for u in uv]
            print(o.name,len(me.vertices),[c.name for c in me.color_attributes],[round(min(b[i] for b in bb),2) for i in range(3)],[round(max(b[i] for b in bb),2) for i in range(3)],round(min(us),2),round(max(us),2),round(min(vs),2),round(max(vs),2)) if us else print(o.name)
    for a in arm:
        for b in a.data.bones:
            if any(k in b.name.lower() for k in('head','chest','spine','cabe','peito','torso')): print('  osso',b.name,[round(x,4) for x in a.matrix_world@b.head_local])
        a.animation_data_clear(); a.data.pose_position='REST'
    bpy.ops.export_scene.gltf(filepath=f'{sys.argv[2]}/c{s}.glb',export_format='GLB',export_yup=True,export_animations=False,export_skins=False,export_materials='NONE',export_vertex_color='ACTIVE',export_all_vertex_colors=True)
