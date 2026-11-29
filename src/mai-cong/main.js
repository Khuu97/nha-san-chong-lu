import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const INFO={
 mai:['Mái','Mái cong võng, hai đầu hồi vểnh cao, lợp rơm hoặc lá dày để thoát nước mưa nhanh. Dáng mái gợi hình nhà khắc trên mặt trống đồng.'],
 vach:['Vách','Vách đan bằng tre, nứa: nhẹ, thoáng, dễ thay khi hỏng.'],
 san:['Sàn','Sàn ghép gỗ, tre, đặt cao trên cột. Khi nước dâng, nơi ở và đồ đạc trên sàn vẫn khô.'],
 cot:['Cột và thang','Cột gỗ chôn sâu xuống đất, đỡ cả ngôi nhà; buộc chặt bằng dây mây. Thang tre để lên sàn.'],
 dodung:['Đồ dùng','Giỏ, nong, giá phơi cá: đồ đan từ tre, nứa (chi tiết phỏng dựng).']};
// Độ dời khi tách [x,y,z]; sàn, cột, thang, đồ dùng giữ nguyên chỗ khi tách ngang
const OFF={ngang:{mai:[-2.05,0,0],vach:[1.65,0,0]},dung:{mai:[0,.8,0],vach:[0,.34,0]}};
const G0=-.565;
const wrap=document.getElementById('v');
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(devicePixelRatio,2));wrap.appendChild(R.domElement);
R.outputColorSpace=THREE.SRGBColorSpace;
const S=new THREE.Scene();
S.fog=new THREE.Fog(0xd3e8f2,14,44);
const C=new THREE.PerspectiveCamera(42,1,.05,120);
const ctl=new OrbitControls(C,R.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*.49;ctl.minDistance=1.2;ctl.maxDistance=14;
// trời
const sky=new THREE.Mesh(new THREE.SphereGeometry(70,32,20),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float h;void main(){vec3 a=vec3(.84,.92,.96),b=vec3(.24,.54,.90);gl_FragColor=vec4(mix(a,b,clamp(h*2.2,0.,1.)),1.);}'}));S.add(sky);
S.add(new THREE.HemisphereLight(0xeaf4ff,0x8a7448,1.7));const sun=new THREE.DirectionalLight(0xfff0d0,2.2);sun.position.set(3,5,2.5);S.add(sun);
const L=(c)=>new THREE.MeshLambertMaterial({color:c});
const rnd=(a,b)=>a+Math.random()*(b-a);
// cảnh vật (mô hình GLB đã tô màu)
const loader=new GLTFLoader(),swayers=[];
const VM=(flat)=>new THREE.MeshLambertMaterial({vertexColors:true,flatShading:flat});
function nap(url,flat,done){loader.load(url,g=>{let m;g.scene.traverse(o=>{if(o.isMesh){if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();o.material=VM(flat);m=o;}});done(g.scene,m);});}
nap('canh-dia-hinh.glb',false,g=>S.add(g));
// đồi và núi xa: [x, z, cỡ, góc xoay]
function ring(url,list){nap(url,true,(g,m)=>{for(const [x,z,k,ry] of list){const o=new THREE.Mesh(m.geometry,m.material);o.scale.set(k,k*1.1,k);o.rotation.y=ry;o.position.set(x,G0+.08*k,z);S.add(o);}});}
ring('canh-doi.glb',[[9.5,-7,2.6,.4],[11,3,2.8,2.1],[-12,3.5,3,1.2],[-12.5,-5.5,2.6,3.4],[-1.5,-12,2.8,5],[8,12,3.2,.9],[-8,12,3,4.2]]);
ring('canh-nui.glb',[[3,-19,6,.2],[13.5,-14,5.5,1.9],[-14,-15,6.5,4],[-20,-2,6,.8],[19,-3,6.5,2.7],[17,11,5.5,5.1],[-17,12,6,3],[-2,21,6,1.4]]);
// sông (mặt nước phẳng, địa hình tự che phần bờ)
const river=new THREE.Mesh(new THREE.PlaneGeometry(40,40,150,150),new THREE.MeshPhongMaterial({color:0x238cc9,specular:0xcfeaff,shininess:70,flatShading:true,transparent:true,opacity:.9}));
river.rotation.x=-Math.PI/2;river.position.y=G0-.09;S.add(river);
// bến thuyền gỗ
const dock=new THREE.Group();dock.position.set(-3.1,G0,1.15);S.add(dock);
nap('canh-thuyen.glb',false,g=>{g.scale.setScalar(.9);dock.add(g);});
// ruộng lúa bên phải
{const hang=22,cot=30,n=hang*cot*3,geo=new THREE.ConeGeometry(.012,.17,3);geo.translate(0,.085,0);const m=new THREE.InstancedMesh(geo,L(0xffffff),n),o=new THREE.Object3D(),c=new THREE.Color();let k=0;
 for(let r=0;r<hang;r++)for(let q=0;q<cot;q++){const x=3.1+r*.135,z=-1.6+q*.128;c.setHSL(rnd(.17,.24),.65,rnd(.38,.5));
  for(let j=0;j<3;j++){o.position.set(x+rnd(-.025,.025),G0,z+rnd(-.025,.025));o.rotation.set(rnd(-.35,.35),rnd(0,6),rnd(-.35,.35));o.scale.setScalar(rnd(.75,1.15));o.updateMatrix();m.setMatrixAt(k,o.matrix);m.setColorAt(k,c);k++;}}
 S.add(m);}
// mây trôi
{const mm=new THREE.MeshLambertMaterial({color:0xffffff,emissive:0x8fa6b5,fog:false}),ge=new THREE.IcosahedronGeometry(1,1);
 for(let i=0;i<9;i++){const g=new THREE.Group();for(let j=0;j<5;j++){const b=new THREE.Mesh(ge,mm);b.position.set(j*1.1-2.2+rnd(-.3,.3),rnd(-.15,.3),rnd(-.4,.4));b.scale.set(rnd(.8,1.5),rnd(.4,.75),rnd(.6,1));g.add(b);}
  const a=i/9*Math.PI*2;g.position.set(Math.cos(a)*rnd(24,34),rnd(7,13),Math.sin(a)*rnd(24,34));g.rotation.y=-a+Math.PI/2;S.add(g);swayers.push(g);}}
// nước lũ
const water=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshPhongMaterial({color:0x238cc9,transparent:true,opacity:.72,shininess:80}));water.rotation.x=-Math.PI/2;water.visible=false;S.add(water);
// nhà sàn (chỉ một nhà)
const parts={};let sel=null,mode=null,show='ngang',ex=0;
loader.load('nha-mai-cong.glb',g=>{g.scene.traverse(o=>{if(o.isMesh){const n=o.name in INFO?o.name:(o.parent&&o.parent.name in INFO?o.parent.name:o.name);
  if(!o.geometry.attributes.normal)o.geometry.computeVertexNormals();
  o.material=VM(false);o.userData.part=n;(parts[n]=parts[n]||[]).push(o);o.userData.p0=o.position.clone();}});
  S.add(g.scene);document.getElementById('load').style.display='none';home();applyHash();});
function view(p,t,fit=1.15){const k=Math.max(1,fit/C.aspect);ctl.target.set(...t);C.position.set(...p).sub(ctl.target).multiplyScalar(k).add(ctl.target);ctl.update();}
function home(){view([2.35,.95,3.05],[-.35,-.12,0]);}
function size(){const w=wrap.clientWidth,h=wrap.clientHeight;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix();}
addEventListener('resize',size);size();
const ray=new THREE.Raycaster(),mp=new THREE.Vector2();let down=null;
R.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const r=R.domElement.getBoundingClientRect();
 mp.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mp,C);
 const all=Object.values(parts).flat();const h=ray.intersectObjects(all,false)[0];pick(h||null);});
// ghi chú gắn trực tiếp trên nhà
const note=document.getElementById('note'),dot=document.getElementById('dot'),line=document.getElementById('line');
const anchor=new THREE.Vector3();let target=null;
function pick(hit){const n=hit?hit.object.userData.part:null;sel=n;target=hit?hit.object:null;
 for(const k in parts)for(const m of parts[k])m.material.emissive.set(k===n?0x4a2e00:0);
 note.hidden=dot.hidden=!n;line.style.display=n?'':'none';
 if(n){anchor.copy(hit.object.worldToLocal(hit.point.clone()));note.querySelector('b').textContent=INFO[n][0];note.querySelector('span').textContent=INFO[n][1];}}
function placeNote(){if(!target)return;const v=target.localToWorld(anchor.clone()).project(C),W=wrap.clientWidth,H=wrap.clientHeight;
 const x=(v.x+1)/2*W,y=(1-v.y)/2*H,w=note.offsetWidth,h=note.offsetHeight,cl=(a,lo,hi)=>Math.max(lo,Math.min(hi,a));
 let nx=x+40,ny=y-h-40;if(nx+w>W-8)nx=x-w-40;nx=cl(nx,8,W-w-8);if(ny<8)ny=y+40;ny=cl(ny,8,H-h-8);
 if(W<600){nx=(W-w)/2;ny=y>H/2?8:H-h-8;}   // màn hẹp: ghi chú nằm phía đối diện điểm chạm
 note.style.transform=`translate(${nx}px,${ny}px)`;dot.style.transform=`translate(${x}px,${y}px)`;
 line.setAttribute('x1',x);line.setAttribute('y1',y);line.setAttribute('x2',cl(x,nx,nx+w));line.setAttribute('y2',cl(y,ny,ny+h));}
note.querySelector('button').onclick=()=>pick(null);
function tach(m){mode=m;if(m)show=m;for(const k of ['ngang','dung'])document.getElementById(k).classList.toggle('on',k===m);
 if(m==='ngang')view([1.0,1.75,4.9],[-.15,-.1,0],1.75);else if(m==='dung')view([2.8,1.1,3.7],[0,.15,0],1.25);}
document.getElementById('ngang').onclick=()=>tach('ngang');document.getElementById('dung').onclick=()=>tach('dung');
document.getElementById('as').onclick=()=>{tach(null);pick(null);home();};
document.getElementById('home').onclick=home;
document.getElementById('fs').onclick=()=>{const d=document.documentElement;document.fullscreenElement?document.exitFullscreen():(d.requestFullscreen||d.webkitRequestFullscreen||(()=>{})).call(d);};
const sl=document.getElementById('w'),wl=document.getElementById('wl');
sl.oninput=()=>{const cm=+sl.value;water.visible=cm>0;const h=cm/100*0.9;water.position.y=G0+h;
 wl.textContent=cm?('Nước dâng ~'+cm+' cm (tỉ lệ mô hình)'+(h>0.2?': nước chạm sàn!':': sàn vẫn khô')):'Chưa có nước';};
function applyHash(){const hs=location.hash;if(hs.includes('ex'))tach(hs.includes('exdung')?'dung':'ngang');
 if(hs.includes('water')){sl.value=24;sl.oninput();}if(hs.includes('far'))view([4.8,2.2,5.6],[-.4,-.15,0]);}
// đổi kiểu tách: lắp lại xong mới tách theo kiểu mới
let t=0,cur='ngang';const ck=new THREE.Clock(),zero=[0,0,0];
(function loop(){requestAnimationFrame(loop);const dt=Math.min(ck.getDelta(),.1),a=1-Math.pow(.001,dt);t+=dt;
 const go=mode&&mode===cur?1:0;ex+=(go-ex)*a;if(ex<.02&&cur!==show)cur=show;
 for(const k in parts)for(const m of parts[k]){const o=OFF[cur][k]||zero;m.position.copy(m.userData.p0);m.position.x+=o[0]*ex;m.position.y+=o[1]*ex;m.position.z+=o[2]*ex;}
 {const p=river.geometry.attributes.position;for(let i=0;i<p.count;i++){p.setZ(i,Math.sin(p.getX(i)*5+t*1.5)*.006+Math.sin(p.getY(i)*3.1-t*2)*.007);}p.needsUpdate=true;}
 const lu=water.visible?Math.max(0,water.position.y-river.position.y):0;dock.position.y=G0+lu+Math.sin(t*1.4)*.006;
 for(const c of swayers){c.position.x+=dt*.25;if(c.position.x>38)c.position.x=-38;}
 ctl.update();S.updateMatrixWorld();placeNote();R.render(S,C);})();
