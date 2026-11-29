import trimesh,numpy as np
s=trimesh.load('nha-mai-cong.glb')
base={'mai':(176,122,58),'vach':(196,154,86),'san':(128,86,46),'cot':(98,64,36),'dodung':(170,128,70)}
def noise(p,f):
    return (np.sin(p[:,0]*f*1.7+np.sin(p[:,2]*f*1.3))*np.cos(p[:,2]*f*2.1+p[:,1]*f*.7)+np.sin(p[:,1]*f*3.1))/2
out=trimesh.Scene()
for name,g in s.geometry.items():
    n=name.split('.')[0]
    v=g.vertices;b=np.array(base.get(n,(170,130,80)),float)
    if n=='mai':
        k=0.82+0.22*noise(v,38)+0.08*np.sin(v[:,1]*160)   # sợi rơm
        tint=np.stack([k*b[0],k*b[1],k*b[2]],1)
        tint[:,2]*=0.9
    elif n=='vach':
        k=0.86+0.12*np.sign(np.sin(v[:,0]*90)*np.sin(v[:,1]*90+v[:,2]*90))+0.06*noise(v,20)  # đan nan
        tint=np.outer(k,b)
    else:
        k=0.85+0.18*noise(v,25);tint=np.outer(k,b)
    # ao: darker lower
    tint=(np.clip(tint/255,0,1)**2.2*255).astype(np.uint8)
    g.visual=trimesh.visual.ColorVisuals(g,vertex_colors=np.hstack([tint,np.full((len(v),1),255,np.uint8)]))
    out.add_geometry(g,node_name=n,geom_name=n)
out.export('/home/claude/nha-san-chong-lu/nha-mai-cong.glb');print(list(s.geometry))
