import * as THREE from 'three';
import {OrbitControls} from 'three/examples/jsm/controls/OrbitControls.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
const INFO={
 mai:['Mái','Mái cong võng, hai đầu hồi vểnh cao, lợp rơm hoặc lá dày để thoát nước mưa nhanh. Dáng mái gợi hình nhà khắc trên mặt trống đồng.'],
 vach:['Vách','Vách đan bằng tre, nứa: nhẹ, thoáng, dễ thay khi hỏng.'],
 san:['Sàn','Sàn ghép gỗ, tre, đặt cao trên cột. Khi nước dâng, nơi ở và đồ đạc trên sàn vẫn khô.'],
 cot:['Cột và thang','Cột gỗ chôn sâu xuống đất, đỡ cả ngôi nhà; buộc chặt bằng dây mây. Thang tre để lên sàn.'],
 dodung:['Đồ dùng','Giỏ, nong, giá phơi cá: đồ đan từ tre, nứa (chi tiết phỏng dựng).']};
const OFF={mai:.6,vach:.32,san:.13,cot:0,dodung:0};
const G0=-.565;
const wrap=document.getElementById('v');
const R=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});R.setPixelRatio(Math.min(devicePixelRatio,2));wrap.appendChild(R.domElement);
R.outputColorSpace=THREE.SRGBColorSpace;
const S=new THREE.Scene();
S.fog=new THREE.Fog(0xcfe3ef,10,24);
const C=new THREE.PerspectiveCamera(42,1,.01,60);
const ctl=new OrbitControls(C,R.domElement);ctl.enableDamping=true;ctl.maxPolarAngle=Math.PI*.49;ctl.minDistance=1.2;ctl.maxDistance=9;
// trời
const sky=new THREE.Mesh(new THREE.SphereGeometry(30,24,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying float h;void main(){h=normalize(position).y;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying float h;void main(){vec3 a=vec3(.86,.92,.95),b=vec3(.36,.62,.88);gl_FragColor=vec4(mix(a,b,clamp(h*1.6,0.,1.)),1.);}'}));S.add(sky);
S.add(new THREE.HemisphereLight(0xeaf4ff,0x6b5a3a,1.5));const sun=new THREE.DirectionalLight(0xfff1d6,2.1);sun.position.set(3,5,2.5);S.add(sun);
const L=(c)=>new THREE.MeshLambertMaterial({color:c});
const rnd=(a,b)=>a+Math.random()*(b-a);
// mặt đất cỏ
const gGeo=new THREE.PlaneGeometry(30,30,60,60);gGeo.rotateX(-Math.PI/2);
{const p=gGeo.attributes.position,col=[];const c=new THREE.Color();for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),d=Math.hypot(x,z);
 p.setY(i,G0-.004+(d>6?Math.sin(x*.7)*Math.cos(z*.6)*.05:0));
 if(d<1.35)c.setRGB(.55,.43,.28);else c.setRGB(.36+Math.random()*.05,.55+Math.random()*.06,.24);col.push(c.r,c.g,c.b);}
 gGeo.setAttribute('color',new THREE.Float32BufferAttribute(col,3));gGeo.computeVertexNormals();}
S.add(new THREE.Mesh(gGeo,new THREE.MeshLambertMaterial({vertexColors:true})));
// sông bên trái
const river=new THREE.Mesh(new THREE.PlaneGeometry(3.2,30,16,60),new THREE.MeshPhongMaterial({color:0x9c7650,specular:0x8899aa,shininess:90,flatShading:true}));
{const pp=river.geometry.attributes.position;for(let i=0;i<pp.count;i++){const y=pp.getY(i);pp.setX(i,pp.getX(i)*(1+.15*Math.sin(y*.45+1))+Math.sin(y*.32)*.7);}pp.needsUpdate=true;}
river.rotation.x=-Math.PI/2;river.position.set(-3.4,G0+.04,0);S.add(river);
const bank=new THREE.Mesh(new THREE.PlaneGeometry(.5,30),L(0x8c7350));bank.rotation.x=-Math.PI/2;bank.position.set(-1.75,G0+.003,0);S.add(bank);
// thuyền độc mộc
const boat=new THREE.Group();{const hull=new THREE.Mesh(new THREE.SphereGeometry(1,20,10,0,Math.PI*2,Math.PI/2,Math.PI/2),new THREE.MeshLambertMaterial({color:0x5e3f22,side:THREE.DoubleSide}));
 hull.scale.set(.6,.09,.12);boat.add(hull);const inner=new THREE.Mesh(new THREE.PlaneGeometry(1.05,.18),L(0x3d2814));inner.rotation.x=-Math.PI/2;inner.position.y=-.005;boat.add(inner);
 boat.position.set(-3.75,G0+.05,1.0);boat.rotation.y=.4;S.add(boat);}
// ruộng lúa bên phải
{const n=1400,geo=new THREE.ConeGeometry(.018,.16,4);geo.translate(0,.08,0);const m=new THREE.InstancedMesh(geo,L(0x7fae3c),n);const o=new THREE.Object3D();
 for(let i=0;i<n;i++){const r=i%35,c=Math.floor(i/35);o.position.set(2.2+c*.09+rnd(-.01,.01),G0+.03,-1.6+r*.11+rnd(-.01,.01));o.rotation.set(rnd(-.2,.2),rnd(0,6),rnd(-.2,.2));o.scale.setScalar(rnd(.8,1.2));o.updateMatrix();m.setMatrixAt(i,o.matrix);}S.add(m);
 const pad=new THREE.Mesh(new THREE.PlaneGeometry(3.8,4.1),new THREE.MeshPhongMaterial({color:0x8fb4b8,shininess:80}));pad.rotation.x=-Math.PI/2;pad.position.set(3.95,G0+.01,.3);S.add(pad);}
// bụi tre
function bamboo(x,z,k){const g=new THREE.Group();const st=L(0x7d9a3a),lf=L(0x4f7d2a);
 for(let i=0;i<k;i++){const h=rnd(2.2,3.2),s=new THREE.Mesh(new THREE.CylinderGeometry(.022,.03,h,6),st);const a=rnd(0,6.28),r=rnd(0,.25);
  s.position.set(Math.cos(a)*r,h/2,Math.sin(a)*r);s.rotation.set(rnd(-.12,.12),0,rnd(-.18,.18));g.add(s);
  for(let j=0;j<14;j++){const l=new THREE.Mesh(new THREE.ConeGeometry(rnd(.04,.07),rnd(.3,.45),4),lf);l.position.set(s.position.x+rnd(-.35,.35),h*rnd(.5,1.02),s.position.z+rnd(-.35,.35));l.rotation.set(Math.PI/2+rnd(-.6,.6),rnd(0,6),rnd(-.9,.9));g.add(l);}}
 g.position.set(x,G0,z);S.add(g);}
// đã bỏ các cụm tre theo yêu cầu
// đồi núi xa
for(let i=0;i<14;i++){const a=i/14*Math.PI*2+rnd(-.1,.1),d=rnd(11,14),h=rnd(1.5,3.2);const m=new THREE.Mesh(new THREE.ConeGeometry(rnd(2,3.5),h,7),L(new THREE.Color().setHSL(.3,.35,rnd(.28,.36))));
 m.position.set(Math.cos(a)*d,G0+h/2-.2,Math.sin(a)*d);S.add(m);}
// nhà xa trong làng
// nước lũ
const water=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.MeshPhongMaterial({color:0x8f6f4a,transparent:true,opacity:.72,shininess:80}));water.rotation.x=-Math.PI/2;water.visible=false;S.add(water);
// nhà sàn
const parts={};let sel=null,ex=0,exT=0;
new GLTFLoader().load('nha-mai-cong.glb',g=>{g.scene.traverse(o=>{if(o.isMesh){const n=o.name in INFO?o.name:(o.parent&&o.parent.name in INFO?o.parent.name:o.name);
  o.material=new THREE.MeshLambertMaterial({vertexColors:true});o.userData.part=n;parts[n]=parts[n]||[];parts[n].push(o);o.userData.y0=o.position.y;o.userData.lift=0;}});
  for(const [x,z,ry,k] of [[3.4,-4.0,.4,.55],[5.0,-2.6,-.3,.5],[-0.4,-5.6,.1,.6],[2.6,5.0,2.6,.55],[5.2,3.2,2.0,.5]]){const c=g.scene.clone(true);c.traverse(o=>{if(o.isMesh)o.userData={};});c.scale.setScalar(k);c.position.set(x,G0-G0*k,z);c.rotation.y=ry;S.add(c);}
  S.add(g.scene);document.getElementById('load').style.display='none';home();applyHash();});
function home(){C.position.set(2.0,.75,2.4);ctl.target.set(0,-.12,0);ctl.update();}
function size(){const w=wrap.clientWidth,h=wrap.clientHeight;R.setSize(w,h);C.aspect=w/h;C.updateProjectionMatrix();}
addEventListener('resize',size);size();
const ray=new THREE.Raycaster(),mp=new THREE.Vector2();let down=null;
R.domElement.addEventListener('pointerdown',e=>down=[e.clientX,e.clientY]);
R.domElement.addEventListener('pointerup',e=>{if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>6)return;const r=R.domElement.getBoundingClientRect();
 mp.set((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1);ray.setFromCamera(mp,C);
 const all=Object.values(parts).flat();const h=ray.intersectObjects(all,false)[0];pick(h?h.object.userData.part:null);});
function pick(n){sel=n;for(const k in parts)for(const m of parts[k]){m.material.emissive=new THREE.Color(k===n?0x5a3a00:0);}
 document.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===n));
 const i=document.getElementById('info');i.innerHTML=n?'<b>'+INFO[n][0]+'</b>: '+INFO[n][1]:'Chạm vào một bộ phận của nhà sàn để xem giải thích.';}
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>pick(b.dataset.p===sel?null:b.dataset.p));
document.getElementById('ex').onclick=()=>exT=1;document.getElementById('as').onclick=()=>{exT=0;pick(null);};
document.getElementById('home').onclick=home;
document.getElementById('fs').onclick=()=>{const d=document.documentElement;document.fullscreenElement?document.exitFullscreen():(d.requestFullscreen||d.webkitRequestFullscreen||(()=>{})).call(d);};
const sl=document.getElementById('w'),wl=document.getElementById('wl');
sl.oninput=()=>{const cm=+sl.value;water.visible=cm>0;const h=cm/100*0.9;water.position.y=G0+h;
 wl.textContent=cm?('Nước dâng ~'+cm+' cm (tỉ lệ mô hình)'+(h>0.2?': nước chạm sàn!':': sàn vẫn khô')):'Chưa có nước';};
function applyHash(){const hs=location.hash;if(hs.includes('ex')){exT=1;C.position.set(2.6,1.2,3.0);ctl.target.set(0,0,0);ctl.update();}
 if(hs.includes('water')){sl.value=24;sl.oninput();}if(hs.includes('far')){C.position.set(4.2,1.6,4.6);ctl.update();}}
let t=0;(function loop(){requestAnimationFrame(loop);t+=.016;ex+=(exT-ex)*.12;
 for(const k in parts)for(const m of parts[k]){const tgt=(k===sel&&exT<.5)?.25:0;m.userData.lift+=(tgt-m.userData.lift)*.15;m.position.y=m.userData.y0+OFF[k]*ex+(k==='cot'||k==='dodung'?0:m.userData.lift);}
 {const p=river.geometry.attributes.position;for(let i=0;i<p.count;i++){p.setZ(i,Math.sin(p.getX(i)*6+t*1.5)*.012+Math.sin(p.getY(i)*2.3-t*2.2)*.015);}p.needsUpdate=true;river.geometry.computeVertexNormals();}
 boat.position.y=G0+.075+Math.sin(t*1.4)*.008+(water.visible?water.position.y-G0:0);
 ctl.update();R.render(S,C);})();
