import * as THREE from "three";
const $ = id => document.getElementById(id);
const wishes = [
 "愿这个圣诞节，温暖与快乐常伴你左右。愿你所遇皆美好，所行皆坦途。",
 "圣诞快乐！愿你的每一天都有惊喜，每一个愿望都值得期待。",
 "愿冬日的寒冷挡不住快乐，愿每一个平凡的日子都闪闪发光。",
 "愿你的生活有惊喜、有温暖、有陪伴，也有数不尽的美好。",
 "愿新的一年，心中有光，脚下有路，身边有值得珍惜的人。"
];
const giftWishes=["送你一份平安，愿你每天都顺顺利利！","送你一份快乐，愿你的生活充满惊喜！","送你一份温暖，愿这个冬天不再寒冷！","送你一份好运，愿所有美好如期而至！"];
let lastWish=-1;
function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");clearTimeout(toast.timer);toast.timer=setTimeout(()=>el.classList.remove("show"),1900);}
function showSanta(){
 const panel=$("santaWelcome");if(!panel)return;
 clearTimeout(showSanta.timer);panel.hidden=false;
 requestAnimationFrame(()=>panel.classList.add("show"));
 showSanta.timer=setTimeout(hideSanta,5200);
}
function hideSanta(){
 const panel=$("santaWelcome");if(!panel)return;
 panel.classList.remove("show");clearTimeout(showSanta.timer);
 setTimeout(()=>{panel.hidden=true;},280);
}
$("closeSanta")?.addEventListener("click",hideSanta);
$("santaWelcome")?.addEventListener("click",e=>{if(e.target===$("santaWelcome"))hideSanta();});
$("newWish").addEventListener("click",()=>{let n;do{n=Math.floor(Math.random()*wishes.length)}while(n===lastWish);lastWish=n;$("wish").textContent=wishes[n];toast("✨ 新的祝福已送达");});

// Private wish jar: wishes stay in this browser on this device.
const WISH_STORAGE_KEY="christmas-greeting-wishes-v1";
const WISH_SESSION_KEY="christmas-greeting-wishes-session-v1";
let wishStorage="local";
let savedWishes=[];
function readWishStorage(){
 try{const raw=localStorage.getItem(WISH_STORAGE_KEY);if(raw!==null){wishStorage="local";return raw;}}catch(e){}
 try{const raw=sessionStorage.getItem(WISH_SESSION_KEY);if(raw!==null){wishStorage="session";return raw;}}catch(e){}
 wishStorage="memory";return "[]";
}
function persistWishes(){
 const data=JSON.stringify(savedWishes);
 try{localStorage.setItem(WISH_STORAGE_KEY,data);wishStorage="local";return "local";}catch(e){}
 try{sessionStorage.setItem(WISH_SESSION_KEY,data);wishStorage="session";return "session";}catch(e){}
 wishStorage="memory";return "memory";
}
try{const parsed=JSON.parse(readWishStorage());if(Array.isArray(parsed))savedWishes=parsed.filter(x=>x&&typeof x.text==="string").slice(0,50);}catch(e){savedWishes=[];}
function renderWishes(){
 const list=$("wishList");list.replaceChildren();
 $("emptyWishes").hidden=savedWishes.length>0;
 $("clearWishes").hidden=savedWishes.length===0;
 savedWishes.forEach(item=>{
  const li=document.createElement("li");
  const content=document.createElement("span");content.textContent="✧ "+item.text;li.appendChild(content);
  const time=document.createElement("time");time.textContent=item.date||"";li.appendChild(time);
  list.appendChild(li);
 });
}
$("wishInput").addEventListener("input",()=>{$("wishCount").textContent=String($("wishInput").value.length);});
$("wishForm").addEventListener("submit",e=>{
 e.preventDefault();const input=$("wishInput");const value=input.value.trim();
 if(!value){toast("先写下你的愿望吧 ✨");return;}
 savedWishes.unshift({text:value,date:new Date().toLocaleString("zh-CN",{dateStyle:"medium",timeStyle:"short"})});
 savedWishes=savedWishes.slice(0,50);
 const savedTo=persistWishes();
 input.value="";$("wishCount").textContent="0";renderWishes();
 if(savedTo==="local")toast("🌟 愿望已保存到这台设备！");
 else if(savedTo==="session")toast("🌟 愿望已暂存；关闭此标签页后可能无法保留");
 else toast("愿望已显示，但浏览器禁止了本地保存");
 showSanta();
});
$("clearWishes").addEventListener("click",()=>{
 if(!savedWishes.length)return;
 if(!confirm("确定清空这台设备上保存的所有愿望吗？"))return;
 savedWishes=[];try{localStorage.removeItem(WISH_STORAGE_KEY);}catch(e){}try{sessionStorage.removeItem(WISH_SESSION_KEY);}catch(e){}
 renderWishes();toast("心愿瓶已经清空");
});
renderWishes();

function openGift(){$("giftText").textContent=giftWishes[Math.floor(Math.random()*giftWishes.length)];$("modal").classList.add("show");$("modal").setAttribute("aria-hidden","false");}
function closeGift(){$("modal").classList.remove("show");$("modal").setAttribute("aria-hidden","true");}
$("close").addEventListener("click",closeGift);$("accept").addEventListener("click",()=>{closeGift();toast("♥ 愿这份祝福一直陪伴你");});$("modal").addEventListener("click",e=>{if(e.target===$("modal"))closeGift();});

// 圣诞音乐播放列表：把音乐文件放进 assets 文件夹，并使用下面对应的文件名即可。
// 已有歌曲：christmas-knot.m4a；预留歌曲：christmas-2.mp3、christmas-3.mp3、christmas-4.mp3、christmas-5.mp3。
const playlist=[
 {title:"圣诞结",src:"assets/christmas-knot.m4a"},
 {title:"第二首圣诞音乐",src:"assets/christmas-2.mp3"},
 {title:"第三首圣诞音乐",src:"assets/christmas-3.mp3"},
 {title:"第四首圣诞音乐",src:"assets/christmas-4.mp3"},
 {title:"第五首圣诞音乐",src:"assets/christmas-5.mp3"}
];
let trackIndex=0;const audio=new Audio();audio.loop=false;audio.preload="metadata";
function fmt(v){if(!Number.isFinite(v))return "0:00";return `${Math.floor(v/60)}:${String(Math.floor(v%60)).padStart(2,"0")}`;}
function loadTrack(i,autoplay=false){trackIndex=(i+playlist.length)%playlist.length;audio.src=playlist[trackIndex].src;$("trackName").textContent=playlist[trackIndex].title;$("seek").value=0;$("currentTime").textContent="0:00";$("duration").textContent="0:00";if(autoplay)playMusic();}
async function playMusic(){try{await audio.play();$("audioGate").hidden=true;$("musicStatus").textContent="正在播放 · "+playlist[trackIndex].title;}catch(e){$("audioGate").hidden=false;$("musicStatus").textContent="轻触按钮开启音乐";}}
function syncMusic(){$("toggle").textContent=audio.paused?"▶":"Ⅱ";$("disc").classList.toggle("playing",!audio.paused);if(audio.paused)$("musicStatus").textContent="已暂停";else $("musicStatus").textContent="正在播放 · "+playlist[trackIndex].title;}
$("toggle").addEventListener("click",()=>audio.paused?playMusic():audio.pause());
$("prevTrack").addEventListener("click",()=>loadTrack(trackIndex-1,true));$("nextTrack").addEventListener("click",()=>loadTrack(trackIndex+1,true));
$("startMusic").addEventListener("click",playMusic);$("enterSilent").addEventListener("click",()=>{$("audioGate").hidden=true;toast("已静音进入，随时可以开启音乐");});
audio.addEventListener("play",syncMusic);audio.addEventListener("pause",syncMusic);
audio.addEventListener("loadedmetadata",()=>$("duration").textContent=fmt(audio.duration));
audio.addEventListener("timeupdate",()=>{if(audio.duration){$("seek").value=Math.round(audio.currentTime/audio.duration*1000);$("currentTime").textContent=fmt(audio.currentTime);}});
$("seek").addEventListener("input",()=>{if(audio.duration)audio.currentTime=Number($("seek").value)/1000*audio.duration;});
audio.addEventListener("ended",()=>loadTrack(trackIndex+1,true));
audio.addEventListener("error",()=>{$("musicStatus").textContent="歌曲文件未添加：请把对应文件放进 assets 文件夹";});
loadTrack(0);window.addEventListener("load",()=>playMusic());

// Three.js scene
const mount=$("scene3d");
try{
 const scene=new THREE.Scene();scene.fog=new THREE.FogExp2(0x071b15,.035);
 const camera=new THREE.PerspectiveCamera(36,1,.1,100);camera.position.set(0,3.15,11.8);
 const isMobile=matchMedia("(max-width: 700px)").matches;
 const renderer=new THREE.WebGLRenderer({antialias:!isMobile,alpha:true,powerPreference:"high-performance"});
 // Mobile devices render fewer physical pixels to reduce GPU load while keeping layout size unchanged.
 renderer.setPixelRatio(Math.min(devicePixelRatio||1,isMobile?1.2:1.5));renderer.outputColorSpace=THREE.SRGBColorSpace;renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.25;mount.appendChild(renderer.domElement);
 scene.add(new THREE.HemisphereLight(0xd8edff,0x17301e,2.1));
 const key=new THREE.DirectionalLight(0xffe5b5,3.2);key.position.set(-4,8,6);scene.add(key);
 const warm=new THREE.PointLight(0xffc66e,30,18);warm.position.set(3,4,4);scene.add(warm);
 const tree=new THREE.Group();scene.add(tree);
 const greens=[0x0b4a2c,0x0d5933,0x12663a,0x0a4028].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.92}));
 // Layered, slightly overlapping evergreen tiers.
 for(let tier=0;tier<6;tier++){
  const y=.42+tier*.68,r=2.05-tier*.285,h=1.55;
  const cone=new THREE.Mesh(new THREE.ConeGeometry(r,h,32,3),greens[tier%greens.length]);cone.position.y=y;cone.rotation.y=tier*.27;tree.add(cone);
  const branches=12;
  for(let j=0;j<branches;j++){
   const a=j/branches*Math.PI*2+tier*.22;
   const bough=new THREE.Mesh(new THREE.ConeGeometry(r*.29,.78,9,1),greens[(tier+j)%greens.length]);
   bough.position.set(Math.cos(a)*r*.67,y-.27,Math.sin(a)*r*.67);
   bough.rotation.z=-Math.cos(a)*.72;bough.rotation.x=Math.sin(a)*.72;tree.add(bough);
  }
 }
 const trunk=new THREE.Mesh(new THREE.CylinderGeometry(.22,.3,1.15,12),new THREE.MeshStandardMaterial({color:0x694329}));trunk.position.y=-.05;tree.add(trunk);
 // Spiral garland and bulbs.
 const pts=[];for(let i=0;i<=260;i++){const t=i/260,y=.12+t*4.05,r=2.03*(1-t*.91),a=t*Math.PI*13;pts.push(new THREE.Vector3(Math.cos(a)*r,y,Math.sin(a)*r));}
 const garland=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),300,.022,6,false),new THREE.MeshStandardMaterial({color:0xf5d58c,emissive:0x9b641d,emissiveIntensity:.7}));tree.add(garland);
 const bulbs=[0xffd36a,0xff5b50,0x8bdcf0,0xffedc4].map(c=>new THREE.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.7}));
 for(let i=0;i<68;i++){const t=i/68,y=.14+t*4.02,r=2.04*(1-t*.91),a=t*Math.PI*13;const b=new THREE.Mesh(new THREE.SphereGeometry(.062,12,10),bulbs[i%4]);b.position.set(Math.cos(a)*r,y,Math.sin(a)*r);tree.add(b);}
 const baubles=[0xc83c3d,0xe4c16d,0x8ac9d0].map(c=>new THREE.MeshStandardMaterial({color:c,metalness:.72,roughness:.2}));
 for(let i=0;i<34;i++){const t=.12+(i%11)/13,y=.35+t*3.45,r=2.04*(1-t*.91),a=i*2.399;const ball=new THREE.Mesh(new THREE.SphereGeometry(.105+(i%3)*.018,18,14),baubles[i%3]);ball.position.set(Math.cos(a)*r,y,Math.sin(a)*r);tree.add(ball);}
 // Gold star centered directly above the tree tip.
 const starShape=new THREE.Shape();for(let i=0;i<10;i++){const r=i%2===0?.48:.215,a=Math.PI/2+i*Math.PI/5,x=Math.cos(a)*r,y=Math.sin(a)*r;if(i===0)starShape.moveTo(x,y);else starShape.lineTo(x,y);}starShape.closePath();
 const star=new THREE.Mesh(new THREE.ExtrudeGeometry(starShape,{depth:.13,bevelEnabled:true,bevelSegments:3,steps:1,bevelSize:.035,bevelThickness:.035}),new THREE.MeshStandardMaterial({color:0xffdf8b,emissive:0xffb52f,emissiveIntensity:2,metalness:.55,roughness:.2}));
 star.position.set(0,4.72,0);tree.add(star);const starGlow=new THREE.PointLight(0xffd477,20,5);starGlow.position.set(0,4.95,.25);tree.add(starGlow);
 // Snow platform and presents clearly in front of the tree.
 const platform=new THREE.Mesh(new THREE.CylinderGeometry(3.05,3.2,.18,64),new THREE.MeshStandardMaterial({color:0xe8f1e8,roughness:.95}));platform.position.y=-.78;scene.add(platform);
 const gifts=new THREE.Group();scene.add(gifts);const giftMats=[0xb7353c,0xd4ad5c,0xeee1c3].map(c=>new THREE.MeshStandardMaterial({color:c,roughness:.42}));
 const ribbon=new THREE.MeshStandardMaterial({color:0xf3d78e,metalness:.55,roughness:.25});const giftTargets=[];
 function makeGift(x,z,s,n){const g=new THREE.Group();g.position.set(x,-.56,z);g.userData.gift=true;const body=new THREE.Mesh(new THREE.BoxGeometry(s,s*.72,s*.72),giftMats[n]);g.add(body);const lid=new THREE.Mesh(new THREE.BoxGeometry(s*1.07,s*.16,s*.78),giftMats[n]);lid.position.y=s*.43;g.add(lid);const v=new THREE.Mesh(new THREE.BoxGeometry(s*.12,s*.9,s*.8),ribbon);g.add(v);const h=new THREE.Mesh(new THREE.BoxGeometry(s*1.08,s*.9,s*.12),ribbon);g.add(h);const bow=new THREE.Mesh(new THREE.TorusGeometry(s*.15,s*.035,8,20),ribbon);bow.position.y=s*.58;g.add(bow);const bow2=bow.clone();bow2.rotation.y=Math.PI/2;g.add(bow2);gifts.add(g);giftTargets.push(g);}
 makeGift(-1.45,2.15,.78,0);makeGift(0,2.5,.68,1);makeGift(1.45,2.1,.83,2);
 // Snow particles.
 const count=isMobile?220:360,pos=new Float32Array(count*3),speed=[];for(let i=0;i<count;i++){pos[i*3]=(Math.random()-.5)*13;pos[i*3+1]=Math.random()*9-1;pos[i*3+2]=(Math.random()-.5)*10;speed.push(.3+Math.random()*.7);}
 const snowGeo=new THREE.BufferGeometry();snowGeo.setAttribute("position",new THREE.BufferAttribute(pos,3));scene.add(new THREE.Points(snowGeo,new THREE.PointsMaterial({color:0xffffff,size:.04,transparent:true,opacity:.72,depthWrite:false})));
 const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();let drag=false,moved=false,lastX=0,lastY=0,rotY=0,rotX=0,zoom=11.8;
 renderer.domElement.addEventListener("pointerdown",e=>{drag=true;moved=false;lastX=e.clientX;lastY=e.clientY;renderer.domElement.setPointerCapture(e.pointerId);});
 renderer.domElement.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;if(Math.abs(dx)+Math.abs(dy)>3)moved=true;rotY+=dx*.008;rotX=Math.max(-.18,Math.min(.2,rotX+dy*.0025));lastX=e.clientX;lastY=e.clientY;});
 renderer.domElement.addEventListener("pointerup",e=>{drag=false;if(moved)return;const r=renderer.domElement.getBoundingClientRect();pointer.x=(e.clientX-r.left)/r.width*2-1;pointer.y=-((e.clientY-r.top)/r.height)*2+1;ray.setFromCamera(pointer,camera);const hit=ray.intersectObjects(giftTargets,true);if(hit.length){let o=hit[0].object;while(o.parent&&!o.userData.gift)o=o.parent;openGift();}else{const th=ray.intersectObject(tree,true);if(th.length)toast("✨ 愿你的圣诞充满惊喜！");}});
 renderer.domElement.addEventListener("wheel",e=>{zoom=Math.max(9.2,Math.min(15,zoom+e.deltaY*.01));},{passive:true});
 let pinch=0;renderer.domElement.addEventListener("touchstart",e=>{if(e.touches.length===2)pinch=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);},{passive:true});
 renderer.domElement.addEventListener("touchmove",e=>{if(e.touches.length===2&&pinch){const d=Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY);zoom=Math.max(9.2,Math.min(15,zoom+(pinch-d)*.018));pinch=d;}},{passive:true});
 function resize(){const w=mount.clientWidth,h=mount.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);}
 new ResizeObserver(resize).observe(mount);resize();const clock=new THREE.Clock();
 function animate(){if(document.hidden)return;requestAnimationFrame(animate);const t=clock.getElapsedTime();tree.rotation.y=rotY+Math.sin(t*.18)*.025;tree.rotation.x=rotX;camera.position.z+=(zoom-camera.position.z)*.08;camera.lookAt(0,1.75,0);star.rotation.y=Math.sin(t*.8)*.12;starGlow.intensity=17+Math.sin(t*2)*3;const p=snowGeo.attributes.position.array;for(let i=0;i<count;i++){p[i*3+1]-=speed[i]*.016;p[i*3]+=.003*Math.sin(t+i);if(p[i*3+1]<-1){p[i*3+1]=8;p[i*3]=(Math.random()-.5)*13;}}snowGeo.attributes.position.needsUpdate=true;renderer.render(scene,camera);}
 animate();
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){clock.start();animate();}});
}catch(err){console.error("3D scene failed:",err);$("scene-error").hidden=false;}

// Decorative CSS snowfall and autoplay attempt.
for(let i=0;i<30;i++){const f=document.createElement("span");f.className="flake";f.textContent=Math.random()>.5?"❄":"·";f.style.left=Math.random()*100+"%";f.style.animationDuration=8+Math.random()*10+"s";f.style.animationDelay=-Math.random()*15+"s";f.style.fontSize=9+Math.random()*12+"px";$("snow").appendChild(f);}
