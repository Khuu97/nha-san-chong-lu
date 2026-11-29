import trimesh,glob,numpy as np
from PIL import Image
f=glob.glob('/mnt/user-data/uploads/85726e47-Meshy*.glb')[0]
g=list(trimesh.load(f,process=False).geometry.values())[0]
g=trimesh.Trimesh(g.vertices,g.faces,process=True)
parts=g.split(only_watertight=False)
parts=sorted(parts,key=lambda p:-len(p.faces))
main=parts[0];acc=trimesh.util.concatenate(parts[1:])
main=main.simplify_quadric_decimation(face_count=90000)
acc=acc.simplify_quadric_decimation(face_count=6000)
c=main.triangles_center;y=c[:,1]
# wall footprint from band -0.24..-0.08
band=(y>-0.24)&(y<-0.08)
xs=c[band,0];zs=c[band,2]
x0,x1=np.percentile(xs,[3,97]);z0,z1=np.percentile(zs,[3,97])
print('foot',x0,x1,z0,z1)
inside=(c[:,0]>x0-0.02)&(c[:,0]<x1+0.02)&(c[:,2]>z0-0.02)&(c[:,2]<z1+0.02)
lab=np.zeros(len(c),int)
lab[y<-0.37]=0                      # cột
lab[(y>=-0.37)&(y<-0.245)]=1        # sàn
lab[(y>=-0.245)&(y<-0.05)]=2        # vách
lab[y>=-0.05]=3                     # mái
lab[(y>=-0.245)&(y<-0.05)&~inside]=3
names=['cot','san','vach','mai'];cols=[(120,86,52),(150,110,66),(196,160,96),(176,132,70)]
scene=trimesh.Scene()
for i,n in enumerate(names):
    m=main.submesh([np.where(lab==i)[0]],append=True)
    m.visual=trimesh.visual.ColorVisuals(m,face_colors=np.tile(np.array(cols[i]+(255,),np.uint8),(len(m.faces),1)))
    print(n,len(m.faces))
    scene.add_geometry(m,node_name=n,geom_name=n)
acc.visual=trimesh.visual.ColorVisuals(acc,face_colors=np.tile(np.array((140,104,60,255),np.uint8),(len(acc.faces),1)))
scene.add_geometry(acc,node_name='dodung',geom_name='dodung')
scene.export('nha-mai-cong.glb')
import os;print(os.path.getsize('nha-mai-cong.glb')/1e6,'MB')
# quick preview
def render(meshes,az,el,N=700):
    img=np.full((N,N,3),245,np.uint8)
    P=[];C=[]
    for m,col in meshes:
        P.append(m.triangles_center);C.append(np.tile(col,(len(m.faces),1)))
    P=np.vstack(P);C=np.vstack(C)
    a=np.radians(az);e=np.radians(el)
    R=np.array([[np.cos(a),0,np.sin(a)],[0,1,0],[-np.sin(a),0,np.cos(a)]]);Rx=np.array([[1,0,0],[0,np.cos(e),-np.sin(e)],[0,np.sin(e),np.cos(e)]])
    p=P@R.T@Rx.T
    x=((p[:,0]+1.1)/2.2*(N-1)).astype(int);yy=((1-(p[:,1]+1.1)/2.2)*(N-1)).astype(int)
    o=np.argsort(-p[:,2])
    for d in [(0,0),(1,0),(0,1),(1,1)]:
        img[np.clip(yy[o]+d[1],0,N-1),np.clip(x[o]+d[0],0,N-1)]=C[o]
    return Image.fromarray(img)
pc=[(255,60,60),(60,160,60),(60,60,230),(230,170,30)]
ms=[(main.submesh([np.where(lab==i)[0]],append=True),pc[i]) for i in range(4)]+[(acc,(0,0,0))]
im=Image.new('RGB',(1400,700));im.paste(render(ms,30,-15),(0,0));im.paste(render(ms,120,-15),(700,0));im.save('split.png')
