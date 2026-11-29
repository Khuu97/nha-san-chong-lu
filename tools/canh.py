# Tạo cảnh vật có màu từ 4 mô hình Meshy (file gốc chỉ có hình khối) và tô lại màu nhà sàn.
# Dùng: python3 tools/canh.py <thư mục chứa 4 file Meshy .glb>
# Cần: pip install trimesh numpy scipy fast-simplification shapely mapbox_earcut
# Lưu ý: chạy trên bản nha-mai-cong.glb chưa tô lại (git show a38893b:nha-mai-cong.glb).
import sys,glob,numpy as np,trimesh
from scipy.ndimage import gaussian_filter,map_coordinates,distance_transform_edt
SRC=sys.argv[1]; G0=-.565; rng=np.random.default_rng(7)
load=lambda k: trimesh.load(glob.glob(f'{SRC}/*{k}*.glb')[0],force='mesh')
def noise(p,f):
    return (np.sin(p[:,0]*f*1.7+np.sin(p[:,2]*f*1.3))*np.cos(p[:,2]*f*2.1+p[:,1]*f*.7)+np.sin(p[:,1]*f*3.1+p[:,0]*f*.9))/2
def lerp(a,b,t): t=np.clip(t,0,1)[:,None]; return np.array(a,float)*(1-t)+np.array(b,float)*t
def paint(m,rgb):
    c=((np.clip(rgb/255,0,1)**2.2)*255+.5).astype(np.uint8)
    m.visual=trimesh.visual.ColorVisuals(m,vertex_colors=np.hstack([c,np.full((len(c),1),255,np.uint8)]))
    return m
def save(m,name,node):
    s=trimesh.Scene();s.add_geometry(m,node_name=node,geom_name=node);s.export(name);print(name,len(m.faces))
smooth=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))

# 1) Địa hình + lòng sông: lấy cao độ từ mô hình thung lũng sông
v=load('Serpentine');N=400
p,f=trimesh.sample.sample_surface(v,3000000,seed=1);p=p[v.face_normals[f][:,1]>0.05]
H=np.full((N,N),-9.)
ix=np.clip(((p[:,0]+.952)/1.9*N).astype(int),0,N-1);iz=np.clip(((p[:,2]+.952)/1.9*N).astype(int),0,N-1)
np.maximum.at(H,(iz,ix),p[:,1])
bad=H<-.3; ind=distance_transform_edt(bad,return_distances=False,return_indices=True); H=H[tuple(ind)]
H=gaussian_filter(H,1.2)
M=241; xs=np.linspace(-20,20,M); X,Z=np.meshgrid(xs,xs)
# nhà đặt tại điểm ảnh (560,370) của khung 800 px; 8 đơn vị = nửa cạnh mô hình
px=(X/8*400+560)/800*N; pz=(Z/8*400+370)/800*N
h=map_coordinates(H,[np.clip(pz,2,N-3),np.clip(px,2,N-3)],order=1)
river=smooth(.012,-.022,h)
land=np.clip(h-.03,0,None)*6.5
r=np.hypot(X,Z); land*=smooth(2.4,4.8,r)
pad=smooth(.7,0,np.maximum(np.abs(X-4.55)-1.7,np.abs(Z-.3)-2.0))   # khu ruộng lúa bằng phẳng
land*=1-pad; land*=1-smooth(15,19,r)
river*=smooth(1.9,2.5,r)
Y=G0+land*(1-river)-.3*river
P=np.stack([X.ravel(),Y.ravel(),Z.ravel()],1)
i=np.arange(M*M).reshape(M,M);a,b,c,d=i[:-1,:-1],i[:-1,1:],i[1:,:-1],i[1:,1:]
F=np.vstack([np.stack([a,c,b],-1).reshape(-1,3),np.stack([b,c,d],-1).reshape(-1,3)])
t=trimesh.Trimesh(P,F,process=False)
n1=noise(P,1.3);n2=noise(P,5.1);R=river.ravel();L=land.ravel();rr=r.ravel()
col=lerp((104,158,52),(142,188,66),n1*.8+.5)
col=lerp((0,0,0),(1,1,1),n2)*0+col*(1+.07*n2[:,None]+.05*rng.uniform(-1,1,len(P))[:,None])
col=col*(1-smooth(.2,1.1,L)[:,None])+lerp((62,122,46),(86,142,52),n2*.5+.5)*smooth(.2,1.1,L)[:,None]
w=smooth(1.75,1.0,rr+.18*noise(P,3.3)); col=col*(1-w[:,None])+lerp((178,138,88),(196,160,108),n2*.5+.5)*w[:,None]
w=smooth(.03,.3,R); col=col*(1-w[:,None])+np.array((214,184,126))*w[:,None]
w=smooth(.45,.9,R); col=col*(1-w[:,None])+np.array((112,90,62))*w[:,None]
w=pad.ravel()>.75; col[w]=lerp((112,128,70),(134,148,78),n2[w]*.5+.5)
save(paint(t,col),'canh-dia-hinh.glb','diahinh')
zi=int(np.argmin(abs(xs-(-.3))));rx=xs[(river[zi]>.5)&(xs<0)];print('song tai z=-0.3:',rx.min(),rx.max())

# 2) Bến thuyền
m=load('Canoes').simplify_quadric_decimation(face_count=70000)
q=m.vertices;x,y,z=q[:,0],q[:,1],q[:,2];n=noise(q,22)
col=np.outer(1+.12*n,(146,102,60))                           # ván cầu bến
plank=(np.floor(z*13)%2==0);col[plank]*=.9
boat=(np.abs(z)>.42)&(x<.34)
col[boat]=np.outer(1+.1*n[boat],(112,66,38))                  # thân thuyền
inner=boat&(m.vertex_normals[:,1]>.55)&(y<.0)
col[inner]=np.outer(1+.1*n[inner],(178,128,76))
col[boat&(y>-.005)&(y<.045)]*=1.2                             # mép thuyền
def disc(cx,cz,rad,c,weave=0):
    s=boat&(np.hypot(x-cx,z-cz)<rad)&(y>-.045)
    k=1+.07*n[s]
    if weave: k+=weave*np.sign(np.sin(y[s]*260)*np.sin((x[s]+z[s])*150))
    col[s]=np.outer(k,c)
for c in [(-.576,-.684,.12),(-.617,.65,.1)]: disc(*c,(206,166,92),.14)
for c in [(-.36,-.684,.105),(-.43,.66,.12)]: disc(*c,(222,184,104),.14)
for c in [(.07,-.684,.11),(.14,-.775,.05),(-.10,.62,.095),(.08,.68,.075),(.22,.72,.065)]: disc(*c,(186,86,50))
def oar(a,b):
    a=np.array(a);b=np.array(b);d=b-a;P2=np.stack([x,z],1)-a;t_=np.clip(P2@d/(d@d),0,1)
    s=boat&(np.linalg.norm(P2-t_[:,None]*d,axis=1)<.035)&(y>-.03)
    col[s]=(72,40,26)
oar((-.18,-.49),(-.03,-.74));oar((-.31,.84),(-.20,.43))
post=(x>.24)&(y>.045);col[post]=np.outer(1+.12*n[post],(98,66,42))
cap=post&(y>.13);col[cap]=np.outer(1+.1*n[cap],(196,160,104))
low=(x>.24)&(y<-.05);col[low]=np.outer(1+.12*n[low],(88,62,42))
rope=(x<.34)&(np.abs(z)<=.8)&~boat;col[rope]=(190,150,92)
save(paint(m,col),'canh-thuyen.glb','thuyen')

# 3) Đồi thấp và 4) núi cao
for key,name,faces,stops in [('Highlands','canh-doi.glb',5000,[(118,168,56),(86,146,50),(168,190,78)]),
                             ('Emerald','canh-nui.glb',5000,[(76,140,72),(28,112,84),(150,188,150)])]:
    m=load(key).simplify_quadric_decimation(face_count=faces);m.unmerge_vertices()
    c=m.triangles_center;y=c[:,1];t_=(y-np.percentile(y,12))/(y.max()-np.percentile(y,12))
    col=lerp(stops[0],stops[1],t_*1.8);col=col+(lerp(stops[1],stops[2],(t_-.62)*2.6)-np.array(stops[1]))
    col*=1+.09*noise(c,9)[:,None]+.05*rng.uniform(-1,1,len(c))[:,None]
    side=(m.face_normals[:,1]<.3)&(t_<.18);col[side]=(150,112,72)
    save(paint(m,np.repeat(col,3,axis=0)),name,name[5:-4])

# 5) Nhà sàn: gom đúng bộ phận và tô màu
s=trimesh.load('nha-mai-cong.glb',process=False)
G={n:trimesh.Trimesh(g.vertices,g.faces,process=True) for n,g in s.geometry.items()}
def move(src,dst,mask):
    if mask.any():
        part=G[src].submesh([np.where(mask)[0]],append=True)
        G[src]=G[src].submesh([np.where(~mask)[0]],append=True)
        G[dst]=trimesh.util.concatenate([G[dst],part])
c=G['san'].triangles_center;move('san','cot',(c[:,0]>-.57)&(c[:,0]<-.28)&(c[:,2]>.29))      # nửa trên cầu thang
c=G['cot'].triangles_center;move('cot','dodung',(c[:,0]<-.58)&(c[:,2]>-.05)&(c[:,0]<-.58))  # giỏ dưới sàn
# đỉnh vách bị răng cưa: cắt phẳng, phần trên đi cùng mái nên khi lắp lại không đổi
w=G['vach'];top=w.slice_plane([0,-.1,0],[0,1,0]);G['vach']=w.slice_plane([0,-.1,0],[0,-1,0])
G['mai']=trimesh.util.concatenate([G['mai'],top])
v_,f_=trimesh.remesh.subdivide_to_size(G['vach'].vertices,G['vach'].faces,.012,max_iter=20);G['vach']=trimesh.Trimesh(v_,f_)
out=trimesh.Scene()
for name in ['cot','san','vach','mai','dodung']:
    m=G[name];m.merge_vertices();q=m.vertices;x,y,z=q[:,0],q[:,1],q[:,2];n=noise(q,25);n3=noise(q,70)
    if name=='mai':
        col=lerp((168,112,46),(232,186,92),(y+.14)/.55+.18*n)
        col*=1+.13*np.sin(y*150+3*noise(q,14))[:,None]+.08*n3[:,None]
        ridge=y>(.2+.36*np.abs(x)**2.2);col[ridge]=np.outer(1+.1*n[ridge],(128,82,40))
        gable=(np.abs(x)>.5)&(np.abs(z+.08)<.3)&(y<.12)&(np.abs(m.vertex_normals[:,0])>.6)
        col[gable]=np.outer(1+.12*n[gable],(196,146,76))
    elif name=='vach':
        u=x+z;weave=np.where((np.floor(u/.026)+np.floor(y/.026))%2==0,1.,-1.)   # phên đan nong mốt
        col=np.outer(1+.09*weave+.05*n,(218,178,102))
        frame=(np.abs(y+.19)<.008)|(y<-.258)|(y>-.112);col[frame]=(132,84,42)
    elif name=='san':
        col=np.outer(1+.14*n+.07*n3,(150,92,48));top=m.vertex_normals[:,1]>.7;col[top]*=1.22
    elif name=='cot':
        col=np.outer(1+.13*n+.1*np.sin(x*260+z*260),(116,74,42))
        tie=(y>-.385)&(y<-.36);col[tie]=(206,168,100)
    else:
        weave=np.sign(np.sin(y*240)*np.sin((x+z)*180));col=np.outer(1+.12*weave+.08*n,(204,160,88))
        rack=(z>.45);col[rack]=np.outer(1+.12*n[rack],(124,84,46))
        fish=rack&(y<-.4)&(y>-.5)&(np.abs(x-.56)<.07);col[fish]=(176,170,150)
    out.add_geometry(paint(m,col),node_name=name,geom_name=name)
out.export('nha-mai-cong.glb')
