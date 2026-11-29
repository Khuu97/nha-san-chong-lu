import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';

const $=id=>document.getElementById(id);
const wrap=$('stage');
const renderer=new THREE.WebGLRenderer({antialias:true,alpha:false});
renderer.setClearColor(0xf4efe6);
let lowQ=false;
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
wrap.appendChild(renderer.domElement);
const scene=new THREE.Scene();
const camera=new THREE.PerspectiveCamera(42,1,0.1,400);
const HOME={pos:new THREE.Vector3(30,20,46),tgt:new THREE.Vector3(-1,4,0)};
camera.position.copy(HOME.pos);
const controls=new OrbitControls(camera,renderer.domElement);
controls.target.copy(HOME.tgt);controls.enableDamping=true;controls.maxPolarAngle=Math.PI*0.49;controls.minDistance=15;controls.maxDistance=150;

scene.add(new THREE.HemisphereLight(0xffffff,0xb9a58a,0.95));
const sun=new THREE.DirectionalLight(0xffffff,0.85);sun.position.set(20,40,25);scene.add(sun);

const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:0.85,metalness:0,...o});
const mat={
 wood:M(0x9a6b3a),floor:M(0xb98a4e),wall:M(0xc9a566),roof:M(0xd2b25a,{side:THREE.DoubleSide}),
 ladder:M(0x8a5e30),ground:M(0x8b6a44),grass:M(0x7c8f4a),
 flat:M(0xc9a566),
 water:new THREE.MeshStandardMaterial({color:0x2f7fc1,transparent:true,opacity:0.55,roughness:0.2,depthWrite:false}),
};
const HL=new THREE.Color(0xe0592a);

// ground
const ground=new THREE.Mesh(new THREE.BoxGeometry(70,2,36),mat.ground);ground.position.y=-1;scene.add(ground);
const grassTop=new THREE.Mesh(new THREE.BoxGeometry(70,0.2,36),mat.grass);grassTop.position.y=0.1;scene.add(grassTop);

// ----- nhà sàn -----
const FLOOR_H=6;            // chiều cao sàn (đơn vị minh hoạ ~ cm trong mô hình lớp học)
const sanGroup=new THREE.Group();sanGroup.position.set(10,0,0);scene.add(sanGroup);
const parts={};
function mkPart(name){const g=new THREE.Group();g.userData={name,base:new THREE.Vector3(),dir:new THREE.Vector3()};sanGroup.add(g);parts[name]=g;return g;}
// cột
const cot=mkPart('cot');
[[-6,-4],[6,-4],[-6,4],[6,4],[0,-4],[0,4]].forEach(([x,z])=>{
  const m=new THREE.Mesh(new THREE.CylinderGeometry(0.45,0.5,FLOOR_H+0.2,10),mat.wood);m.position.set(x,(FLOOR_H+0.2)/2-0.4,z);cot.add(m);
});
// sàn
const san=mkPart('san');
const fl=new THREE.Mesh(new THREE.BoxGeometry(15,0.5,10.5),mat.floor);fl.position.y=FLOOR_H+0.25;san.add(fl);
[-4,0,4].forEach(z=>{const b=new THREE.Mesh(new THREE.BoxGeometry(15.4,0.5,0.5),mat.wood);b.position.set(0,FLOOR_H-0.25,z);san.add(b);});
// vách
const vach=mkPart('vach');
const wy=FLOOR_H+0.5, wh=3.4;
const wallBox=(w,h,d,x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat.wall);m.position.set(x,wy+h/2,z);vach.add(m);};
wallBox(13.6,wh,0.3,0,-4.6);wallBox(0.3,wh,9.2,-6.8,0);wallBox(0.3,wh,9.2,6.8,0);
wallBox(4.6,wh,0.3,-4.5,4.6);wallBox(4.6,wh,0.3,4.5,4.6); // cửa ở giữa mặt trước
// mái cong (như hình thuyền)
const mai=mkPart('mai');
(function(){
  const nu=28,nv=2; const L=16.4,W=12.6,H0=wy+wh,rise=2.6,lift=2.0;
  const pos=[],idx=[];
  for(let i=0;i<=nu;i++){const u=i/nu;const x=(u-0.5)*L;const k=(2*u-1);const lf=lift*k*k;
    for(let j=0;j<=nv;j++){const v=j-1; // -1,0,1
      const y=H0+0.2+rise*(1-Math.abs(v))+lf*(0.6+0.4*(1-Math.abs(v)));
      pos.push(x,y,v*W/2);}}
  for(let i=0;i<nu;i++)for(let j=0;j<nv;j++){const a=i*(nv+1)+j,b=a+1,c=a+(nv+1),d=c+1;idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();
  const m=new THREE.Mesh(g,mat.roof);mai.add(m);
  [0,nu].forEach(i=>{const p=[];for(let j=0;j<=nv;j++){const o=(i*(nv+1)+j)*3;p.push(pos[o],pos[o+1],pos[o+2]);}const x=p[0];const tri=[x,H0,p[2],p[0],p[1],p[2],x,p[4],0,x,H0,-0,x,p[7],p[8],x,H0,p[8]];const gg=new THREE.BufferGeometry();const v=[x,H0,p[2], x,p[1],p[2], x,p[4],p[5], x,p[7],p[8], x,H0,p[8]];const ix=[0,1,2, 0,2,4, 2,3,4];gg.setAttribute('position',new THREE.Float32BufferAttribute(v,3));gg.setIndex(ix);gg.computeVertexNormals();mai.add(new THREE.Mesh(gg,new THREE.MeshStandardMaterial({color:0xb98a4e,roughness:0.9,side:THREE.DoubleSide})));});
  // rui mái (đường nóc)
  const ridge=[];for(let i=0;i<=nu;i++){const u=i/nu,k=2*u-1;ridge.push(new THREE.Vector3((u-0.5)*L,H0+0.2+rise+lift*k*k*1.0+0.15,0));}
  const rg=new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ridge),40,0.22,6,false);mai.add(new THREE.Mesh(rg,mat.wood));
})();
// thang
const thang=mkPart('thang');
(function(){
  const x0=11.8,x1=7.7,len=Math.hypot(x0-x1,FLOOR_H+0.5), ang=Math.atan2(FLOOR_H+0.5,x0-x1);
  [-1,1].forEach(dz=>{const r=new THREE.Mesh(new THREE.BoxGeometry(len,0.28,0.28),mat.ladder);r.rotation.z=-ang;r.position.set((x0+x1)/2-0.0,(FLOOR_H+0.5)/2-0.1,dz);thang.add(r);});
  for(let i=1;i<=7;i++){const f=i/8;const rg=new THREE.Mesh(new THREE.BoxGeometry(0.22,0.22,2.2),mat.ladder);rg.position.set(x0-(x0-x1)*f,(FLOOR_H+0.5)*f-0.1,0);thang.add(rg);}
})();

// ----- nhà sát đất (đối chứng) -----
const flat=new THREE.Group();flat.position.set(-13,0,0);scene.add(flat);
(function(){
  const fl=new THREE.Mesh(new THREE.BoxGeometry(15,0.5,10.5),mat.floor);fl.position.y=0.25+0.2;flat.add(fl);
  const wh=3.4;const wallBox=(w,h,d,x,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat.flat);m.position.set(x,0.5+0.2+h/2,z);flat.add(m);};
  wallBox(13.6,wh,0.3,0,-4.6);wallBox(0.3,wh,9.2,-6.8,0);wallBox(0.3,wh,9.2,6.8,0);wallBox(4.6,wh,0.3,-4.5,4.6);wallBox(4.6,wh,0.3,4.5,4.6);
  const nu=28,L=16.4,W=12.6,H0=0.7+wh,rise=2.6,lift=2.0;const pos=[],idx=[];
  for(let i=0;i<=nu;i++){const u=i/nu,x=(u-0.5)*L,k=2*u-1,lf=lift*k*k;for(let j=0;j<=2;j++){const v=j-1;pos.push(x,H0+0.2+rise*(1-Math.abs(v))+lf*(0.6+0.4*(1-Math.abs(v))),v*W/2);}}
  for(let i=0;i<nu;i++)for(let j=0;j<2;j++){const a=i*3+j,b=a+1,c=a+3,d=c+1;idx.push(a,b,c,b,d,c);}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setIndex(idx);g.computeVertexNormals();flat.add(new THREE.Mesh(g,mat.roof));
  [0,nu].forEach(i=>{const p=[];for(let j=0;j<=2;j++){const o=(i*3+j)*3;p.push(pos[o],pos[o+1],pos[o+2]);}const x=p[0];const gg=new THREE.BufferGeometry();gg.setAttribute('position',new THREE.Float32BufferAttribute([x,H0,p[2],x,p[1],p[2],x,p[4],p[5],x,p[7],p[8],x,H0,p[8]],3));gg.setIndex([0,1,2,0,2,4,2,3,4]);gg.computeVertexNormals();flat.add(new THREE.Mesh(gg,new THREE.MeshStandardMaterial({color:0xb98a4e,roughness:0.9,side:THREE.DoubleSide})));});
})();

// ----- nước -----
const water=new THREE.Mesh(new THREE.BoxGeometry(70,1,36),mat.water);scene.add(water);
// vạch mực nước
const ruler=new THREE.Group();scene.add(ruler);
for(let i=0;i<=8;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(i%2==0?2.2:1.2,0.12,0.12),new THREE.MeshBasicMaterial({color:0x333333}));m.position.set(-34,i,18.1);ruler.add(m);}
const post=new THREE.Mesh(new THREE.BoxGeometry(0.15,8.2,0.15),new THREE.MeshBasicMaterial({color:0x333333}));post.position.set(-33.1,4,18.1);ruler.add(post);

// ----- logic -----
let water_=0;
const slider=$('nuoc');
function setWater(v){
  water_=v;water.scale.y=Math.max(v,0.01);water.position.y=Math.max(v,0.01)/2+0.2;water.visible=v>0.01;
  $('nuocVal').textContent=v.toFixed(1).replace('.',',')+' cm';
  const wetFlat=v>0.7, wetSan=v>FLOOR_H;
  const a=$('stFlat'),b=$('stSan');
  a.textContent=wetFlat?'Sàn ướt, nước vào nhà':'Sàn còn khô';a.className=wetFlat?'bad':'ok';
  b.textContent=wetSan?'Nước chạm sàn':'Sàn còn khô (cao hơn mực nước '+(FLOOR_H-v).toFixed(1).replace('.',',')+' cm)';b.className=wetSan?'bad':'ok';
}
slider.addEventListener('input',()=>setWater(parseFloat(slider.value)));
setWater(0);

// tháo rời
let exploded=false,et=0;
const dirs={cot:new THREE.Vector3(0,-2.5,0),san:new THREE.Vector3(0,2.4,0),vach:new THREE.Vector3(0,5.5,0),mai:new THREE.Vector3(0,10,0),thang:new THREE.Vector3(8,0,0)};
Object.entries(parts).forEach(([k,g])=>g.userData.dir.copy(dirs[k]));
$('btnTach').onclick=()=>{exploded=true;};
$('btnLap').onclick=()=>{exploded=false;};
function goHome(){const a=camera.aspect||1.5;const k=a<1.3?Math.min(2.4,1.3/a):1;camera.position.copy(HOME.tgt).add(HOME.pos.clone().sub(HOME.tgt).multiplyScalar(k));controls.target.copy(HOME.tgt);}
$('btnHome').onclick=goHome;
$('btnFull').onclick=()=>{try{const e=$('app');let p;if(document.fullscreenElement)p=document.exitFullscreen();else p=(e.requestFullscreen||e.webkitRequestFullscreen||function(){}).call(e);if(p&&p.catch)p.catch(()=>{});}catch(err){}};
$('btnQ').onclick=()=>{lowQ=!lowQ;renderer.setPixelRatio(lowQ?1:Math.min(devicePixelRatio,2));$('btnQ').textContent=lowQ?'Chất lượng: thấp':'Chất lượng: cao';resize();};

// chọn bộ phận
const INFO={
 cot:['Cột','Cột gỗ hoặc tre cắm xuống đất, nâng cả ngôi nhà lên cao. Đây là chi tiết giúp sàn ở trên mực nước khi sông dâng.'],
 san:['Sàn','Sàn nâng cao bằng gỗ, tre, nứa (theo mô tả trong sách giáo khoa). Người và đồ đạc ở trên sàn nên không bị nước tràn vào.'],
 vach:['Vách','Vách nhà làm từ tre, nứa, lá: vật liệu sẵn có, nhẹ, dễ buộc ghép.'],
 mai:['Mái','Mái cong, lợp lá. Hình dạng mái cong gợi ý từ hình nhà trên hoa văn trống đồng Đông Sơn; kiểu dáng ở đây là phỏng dựng.'],
 thang:['Lối lên xuống','Cầu thang đưa người lên sàn cao. Thang cũng là điều kiện để nhà sàn tiện dụng khi sàn đã được nâng lên.'],
};
function select(k){
  Object.entries(parts).forEach(([n,g])=>g.traverse(o=>{if(o.isMesh&&o.material&&o.material.emissive!==undefined){o.material=o.material.userData.orig||o.material;}}));
  document.querySelectorAll('.pbtn').forEach(b=>b.classList.toggle('on',b.dataset.k===k));
  if(!k){$('infoT').textContent='Chọn một bộ phận';$('infoD').textContent='Bấm tên bộ phận ở danh sách, hoặc bấm trực tiếp vào mô hình, để xem công dụng.';return;}
  const g=parts[k];
  g.traverse(o=>{if(o.isMesh){if(!o.material.userData.orig){const c=o.material.clone();c.userData.orig=o.material;o.material=c;}o.material.emissive=new THREE.Color(0x6b2a10);o.material.emissiveIntensity=0.55;}});
  $('infoT').textContent=INFO[k][0];$('infoD').textContent=INFO[k][1];
  selected=k;
}
let selected=null;
document.querySelectorAll('.pbtn').forEach(b=>b.addEventListener('click',()=>select(b.dataset.k)));
const ray=new THREE.Raycaster(),mouse=new THREE.Vector2();
renderer.domElement.addEventListener('pointerdown',e=>{
  const r=renderer.domElement.getBoundingClientRect();mouse.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
  ray.setFromCamera(mouse,camera);
  const hits=ray.intersectObjects(Object.values(parts),true);
  if(hits.length){let o=hits[0].object;while(o&&!o.userData.name)o=o.parent;if(o)select(o.userData.name);}
});

function resize(){const w=wrap.clientWidth,h=wrap.clientHeight;renderer.setSize(w,h,false);renderer.domElement.style.width='100%';renderer.domElement.style.height='100%';camera.aspect=w/h;camera.updateProjectionMatrix();}
addEventListener('resize',resize);resize();goHome();
function loop(){
  et+=((exploded?1:0)-et)*0.12;
  Object.values(parts).forEach(g=>{g.position.copy(g.userData.dir).multiplyScalar(et);});
  controls.update();renderer.render(scene,camera);requestAnimationFrame(loop);
}
loop();
// cho kiểm thử
window.__t={setWater,select,explode:v=>{exploded=v;},get et(){return et;}};
