import * as THREE from "three";

const $ = id => document.getElementById(id);
const wishes = [
 "愿这个圣诞节，温暖与快乐常伴你左右。愿你所遇皆美好，所行皆坦途。",
 "圣诞快乐！愿你的每一天都有惊喜，每一个愿望都值得期待。",
 "愿冬日的寒冷挡不住快乐，愿每一个平凡的日子都闪闪发光。",
 "愿你的生活有惊喜、有温暖、有陪伴，也有数不尽的美好。",
 "愿新的一年，心中有光，脚下有路，身边有值得珍惜的人。",
 "愿这个冬天有人分享快乐，有温暖驱散寒冷，所有期待都能实现。",
 "愿你平安喜乐，万事顺遂，未来的每一天都充满希望。"
];
const giftWishes = [
 "送你一份平安，愿你每天都顺顺利利！","送你一份快乐，愿你的生活充满惊喜！",
 "送你一份温暖，愿这个冬天不再寒冷！","送你一份好运，愿所有美好如期而至！",
 "送你一份祝福，愿新的一年万事胜意！"
];
let lastWish = -1;
function toast(message){
 const el=$("toast"); el.textContent=message; el.classList.add("show");
 clearTimeout(toast.timer); toast.timer=setTimeout(()=>el.classList.remove("show"),1900);
}
$("newWish").addEventListener("click",()=>{
 let n; do{n=Math.floor(Math.random()*wishes.length)}while(n===lastWish);
 lastWish=n; $("wish").textContent=wishes[n]; toast("✨ 新的祝福已送达");
});
function openGift(){
 $("giftText").textContent=giftWishes[Math.floor(Math.random()*giftWishes.length)];
 $("modal").classList.add("show"); $("modal").setAttribute("aria-hidden","false");
}
function closeGift(){
 $("modal").classList.remove("show"); $("modal").setAttribute("aria-hidden","true");
}
$("close").addEventListener("click",closeGift);
$("accept").addEventListener("click",()=>{closeGift();toast("♥ 愿这份祝福一直陪伴你");});
$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeGift();});

// Local playlist: upload each new audio file into assets, then add one entry here.
const playlist = [
 {title:"圣诞结",src:"assets/christmas-knot.m4a"}
];
let trackIndex=0;
const audio=$("audio");
function fmt(seconds){
 if(!Number.isFinite(seconds))return "0:00";
 const m=Math.floor(seconds/60),s=Math.floor(seconds%60);
 return `${m}:${String(s).padStart(2,"0")}`;
}
function loadTrack(index,autoplay=false){
 trackIndex=(index+playlist.length)%playlist.length;
 const track=playlist[trackIndex];
 audio.src=track.src; $("trackName").textContent=track.title;
 $("seek").value=0; $("currentTime").textContent="0:00"; $("duration").textContent="0:00";
 if(autoplay) playMusic();
}
async function playMusic(){
 try{
  await audio.play(); $("musicStatus").textContent="正在播放 · "+playlist[trackIndex].title;
  $("audioGate").hidden=true;
 }catch(err){
  $("musicStatus").textContent="等待你开启音乐";
  $("audioGate").hidden=false;
 }
}
function syncMusic(){
 const playing=!audio.paused;
 $("toggle").textContent=playing?"Ⅱ":"▶";
 $("disc").classList.toggle("playing",playing);
 if(playing)$("musicStatus").textContent="正在播放 · "+playlist[trackIndex].title;
 else $("musicStatus").textContent="已暂停";
}
$("toggle").addEventListener("click",()=>audio.paused?playMusic():audio.pause());
$("prevTrack").addEventListener("click",()=>loadTrack(trackIndex-1,true));
$("nextTrack").addEventListener("click",()=>loadTrack(trackIndex+1,true));
$("startMusic").addEventListener("click",playMusic);
$("enterSilent").addEventListener("click",()=>{$("audioGate").hidden=true;toast("已静音进入，随时可以开启音乐");});
audio.addEventListener("play",syncMusic);
audio.addEventListener("pause",syncMusic);
audio.addEventListener("loadedmetadata",()=>{$("duration").textContent=fmt(audio.duration);});
audio.addEventListener("timeupdate",()=>{
 if(audio.duration){
  $("seek").value=Math.round(audio.currentTime/audio.duration*1000);
  $("currentTime").textContent=fmt(audio.currentTime);
 }
});
$("seek").addEventListener("input",()=>{
 if(audio.duration)audio.currentTime=(Number($("seek").value)/1000)*audio.duration;
});
audio.addEventListener("ended",()=>loadTrack(trackIndex+1,true));
audio.addEventListener("error",()=>{
 $("musicStatus").textContent="音乐文件未找到，请检查 assets 文件夹";
 toast("找不到音乐文件："+playlist[trackIndex].src);
});
loadTrack(0,false);

// Three.js scene
const mount=$("scene3d");
try{
 const scene=new THREE.Scene();
 scene.fog=new THREE.FogExp2(0x071b15,.055);
 const camera=new THREE.PerspectiveCamera(38,1,.1,100);
 camera.position.set(0,4.5,12.8);
 const renderer=new THREE.WebGLRenderer({antialias:true,alpha:true,powerPreference:"low-power"});
 renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,1.6));
 renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure=1.25;
 mount.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xc9e8ff,0x193323,2.0));
 const keyLight=new THREE.DirectionalLight(0xffe3ad,3.0); keyLight.position.set(-4,8,6);scene.add(keyLight);
 const fillLight=new THREE.PointLight(0xffc66e,24,18);fillLight.position.set(3,4,4);scene.add(fillLight);
 const treeGroup=new THREE.Group();scene.add(treeGroup);
 const greenMats=[
  new THREE.MeshStandardMaterial({color:0x0e5a38,roughness:.88,metalness:0}),
  new THREE.MeshStandardMaterial({color:0x126b40,roughness:.82}),
  new THREE.MeshStandardMaterial({color:0x0a482f,roughness:.9})
 ];
 // Layered evergreen boughs: cone silhouettes with rounded branch clusters.
 for(let i=0;i<5;i++){
  const y=.9+i*.72, radius=2.25-i*.34, height=1.75;
  const cone=new THREE.Mesh(new THREE.ConeGeometry(radius,height,11,2),greenMats[i%3]);
  cone.position.y=y; cone.rotation.y=i*.42; treeGroup.add(cone);
  const ringCount=7;
  for(let j=0;j<ringCount;j++){
   const angle=(j/ringCount)*Math.PI*2+i*.31;
   const branch=new THREE.Mesh(new THREE.ConeGeometry(radius*.34,.88,7),greenMats[(i+j)%3]);
   branch.position.set(Math.cos(angle)*radius*.62,y-.24,Math.sin(angle)*radius*.62);
   branch.rotation.z=Math.cos(angle)*-.72;branch.rotation.x=Math.sin(angle)*.72;
   treeGroup.add(branch);
  }
 }
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.24,.34,1.25,10),new THREE.MeshStandardMaterial({color:0x684128,roughness:1}));
 trunk.position.y=-.1;treeGroup.add(trunk);
 // Spiral light garland
 const garlandPoints=[];
 for(let i=0;i<=220;i++){
  const t=i/220, y=.25+t*4.35, r=2.05*(1-t*.88), a=t*Math.PI*12;
  garlandPoints.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));
 }
 const garland=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(garlandPoints),260,.025,5,false),new THREE.MeshStandardMaterial({color:0xf6d58a,emissive:0x8b5b1b,emissiveIntensity:.65}));
 treeGroup.add(garland);
 const bulbColors=[0xffd36a,0xff5d54,0x83d9ef,0xffe9c0];
 const bulbMat=bulbColors.map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.8,roughness:.25}));
 for(let i=0;i<54;i++){
  const t=i/54,y=.28+t*4.28,r=2.07*(1-t*.88),a=t*Math.PI*12;
  const bulb=new THREE.Mesh(new THREE.SphereGeometry(.075,10,8),bulbMat[i%4]);
  bulb.position.set(Math.cos(a)*r,y,Math.sin(a)*r);bulb.userData.bulbIndex=i;treeGroup.add(bulb);
 }
 // Baubles
 const ornamentMats=[
  new THREE.MeshStandardMaterial({color:0xc83c3d,metalness:.65,roughness:.22}),
  new THREE.MeshStandardMaterial({color:0xe4c16d,metalness:.8,roughness:.18}),
  new THREE.MeshStandardMaterial({color:0x8ac9d0,metalness:.55,roughness:.2})
 ];
 const ornaments=[];
 for(let i=0;i<25;i++){
  const t=.12+(i%9)/11,y=.55+t*3.75,r=2.05*(1-t*.88),a=i*2.399;
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.13+(i%3)*.025,16,12),ornamentMats[i%3]);
  ball.position.set(Math.cos(a)*r,y,Math.sin(a)*r);ball.userData.isOrnament=true;treeGroup.add(ball);ornaments.push(ball);
 }
 // Top star
 const starShape=new THREE.Shape();
 for(let i=0;i<10;i++){
  const r=i%2===0?.42:.19,a=Math.PI/2+i*Math.PI/5;
  const x=Math.cos(a)*r,y=Math.sin(a)*r;
  if(i===0)starShape.moveTo(x,y);else starShape.lineTo(x,y);
 }
 starShape.closePath();
 const star=new THREE.Mesh(new THREE.ExtrudeGeometry(starShape,{depth:.12,bevelEnabled:true,bevelSegments:2,steps:1,bevelSize:.035,bevelThickness:.035}),new THREE.MeshStandardMaterial({color:0xffdf8b,emissive:0xffb52f,emissiveIntensity:1.8,metalness:.55,roughness:.2}));
 star.position.set(-.18,5.28,0);treeGroup.add(star);
 const starLight=new THREE.PointLight(0xffd477,20,5);starLight.position.set(0,5.5,0);treeGroup.add(starLight);
 // Snowy circular platform
 const platform=new THREE.Mesh(new THREE.CylinderGeometry(3.35,3.5,.22,48),new THREE.MeshStandardMaterial({color:0xe8f1e8,roughness:.95}));
 platform.position.y=-.85;scene.add(platform);
 const baseRing=new THREE.Mesh(new THREE.TorusGeometry(3.15,.06,8,64),new THREE.MeshStandardMaterial({color:0xd9bd7c,metalness:.65,roughness:.25}));
 baseRing.rotation.x=Math.PI/2;baseRing.position.y=-.72;scene.add(baseRing);
 // Presents positioned clearly in front of the tree base.
 const giftGroup=new THREE.Group();scene.add(giftGroup);
 const giftMaterials=[0xb7353c,0xd4ad5c,0xeee1c3].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.48,metalness:.12}));
 const ribbonMat=new THREE.MeshStandardMaterial({color:0xf3d78e,metalness:.55,roughness:.25});
 const giftTargets=[];
 function makeGift(x,z,size,index){
  const g=new THREE.Group();g.position.set(x,-.55,z);g.userData.isGift=true;g.userData.giftIndex=index;
  const box=new THREE.Mesh(new THREE.BoxGeometry(size,size*.72,size*.72),giftMaterials[index%3]);g.add(box);
  const lid=new THREE.Mesh(new THREE.BoxGeometry(size*1.06,size*.15,size*.78),giftMaterials[index%3]);lid.position.y=size*.42;g.add(lid);
  const ribbonV=new THREE.Mesh(new THREE.BoxGeometry(size*.12,size*.9,size*.8),ribbonMat);g.add(ribbonV);
  const ribbonH=new THREE.Mesh(new THREE.BoxGeometry(size*1.08,size*.9,size*.12),ribbonMat);g.add(ribbonH);
  const bow1=new THREE.Mesh(new THREE.TorusGeometry(size*.16,size*.035,8,18,Math.PI*1.7),ribbonMat);bow1.position.y=size*.58;bow1.rotation.z=.55;g.add(bow1);
  const bow2=bow1.clone();bow2.rotation.z=-.55;g.add(bow2);
  giftGroup.add(g);giftTargets.push(g);
 }
 makeGift(-1.55,1.75,.95,0);makeGift(0,2.05,.78,1);makeGift(1.45,1.65,1.02,2);
 // Snow particles in 3D space
 const snowCount=700, snowPositions=new Float32Array(snowCount*3), snowSpeeds=[];
 for(let i=0;i<snowCount;i++){
  snowPositions[i*3]=(Math.random()-.5)*15;snowPositions[i*3+1]=Math.random()*11-1;snowPositions[i*3+2]=(Math.random()-.5)*12;
  snowSpeeds.push(.35+Math.random()*.8);
 }
 const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute("position",new THREE.BufferAttribute(snowPositions,3));
 const snowPts=new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:.045,transparent:true,opacity:.75,depthWrite:false}));
 scene.add(snowPts);
 const raycaster=new THREE.Raycaster(),pointer=new THREE.Vector2();
 let dragging=false, moved=false,lastX=0,lastY=0,rotY=0,rotX=0,zoom=12.8;
 const clickable=[...giftTargets,treeGroup];
 renderer.domElement.addEventListener("pointerdown",e=>{dragging=true;moved=false;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId)});
 renderer.domElement.addEventListener("pointermove",e=>{
  if(!dragging)return;
  const dx=e.clientX-lastX,dy=e.clientY-lastY;
  if(Math.abs(dx)+Math.abs(dy)>3)moved=true;
  rotY+=dx*.008;rotX=Math.max(-.22,Math.min(.28,rotX+dy*.003));
  lastX=e.clientX;lastY=e.clientY;
 });
 renderer.domElement.addEventListener("pointerup",e=>{
  dragging=false;if(moved)return;
  const rect=renderer.domElement.getBoundingClientRect();
  pointer.x=((e.clientX-rect.left)/rect.width)*2-1;
  pointer.y=-((e.clientY-rect.top)/rect.height)*2+1;
  raycaster.setFromCamera(pointer,camera);
  const hits=raycaster.intersectObjects(giftTargets,true);
  if(hits.length){let obj=hits[0].object;while(obj.parent&&!obj.userData.isGift)obj=obj.parent;if(obj.userData.isGift){openGift();obj.scale.set(1.08,1.08,1.08);setTimeout(()=>obj.scale.set(1,1,1),220)}}
  else{const treeHits=raycaster.intersectObject(treeGroup,true);if(treeHits.length)toast("✨ 愿你的圣诞充满闪闪发光的惊喜！");}
 });
 renderer.domElement.addEventListener("wheel",e=>{zoom=Math.max(9,Math.min(16,zoom+e.deltaY*.01));},{passive:true});
 let pinchStart=0;
 renderer.domElement.addEventListener("touchstart",e=>{if(e.touches.length===2)pinchStart=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)},{passive:true});
 renderer.domElement.addEventListener("touchmove",e=>{if(e.touches.length===2&&pinchStart){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);zoom=Math.max(9,Math.min(16,zoom+(pinchStart-d)*.018));pinchStart=d}},{passive:true});
 function resize(){
  const w=mount.clientWidth,h=mount.clientHeight;
  camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);
 }
 new ResizeObserver(resize).observe(mount);resize();
 const clock=new THREE.Clock();
 function animate(){
  requestAnimationFrame(animate);
  const t=clock.getElapsedTime();
  treeGroup.rotation.y=rotY+Math.sin(t*.18)*.035;
  treeGroup.rotation.x=rotX;
  camera.position.z+=(zoom-camera.position.z)*.08;
  camera.lookAt(0,1.85,0);
  ornaments.forEach((o,i)=>{o.material.emissiveIntensity=1.1+Math.sin(t*2+i)*.35});
  star.rotation.y=Math.sin(t*.8)*.18;starLight.intensity=17+Math.sin(t*2)*4;
  const p=snowGeo.attributes.position.array;
  for(let i=0;i<snowCount;i++){
   p[i*3+1]-=snowSpeeds[i]*.018;
   p[i*3]+=.004*Math.sin(t+i);
   if(p[i*3+1]<-1){p[i*3+1]=10;p[i*3]=(Math.random()-.5)*15}
  }
  snowGeo.attributes.position.needsUpdate=true;
  renderer.render(scene,camera);
 }
 animate();
}catch(error){
 console.error(error);$("scene-error").hidden=false;
}

// Gentle snowfall overlay for browsers where 3D particles are subtle.
for(let i=0;i<34;i++){
 const f=document.createElement("span");f.className="flake";f.textContent=Math.random()>.5?"❄":"·";
 f.style.left=Math.random()*100+"%";f.style.animationDuration=8+Math.random()*10+"s";
 f.style.animationDelay=-Math.random()*15+"s";f.style.fontSize=9+Math.random()*12+"px";
 $("snow").appendChild(f);
}

// Try autoplay; if the browser blocks it, ask for one tap.
window.addEventListener("load",()=>{
 const p=audio.play();
 if(p&&typeof p.then==="function"){
  p.then(()=>{$("audioGate").hidden=true;syncMusic()})
   .catch(()=>{$("audioGate").hidden=false;$("musicStatus").textContent="轻触开启音乐"});
 }else{$("audioGate").hidden=false}
});
