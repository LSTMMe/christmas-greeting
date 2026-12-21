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
 {title:"暧昧",src:"assets/christmas-knot.m4a"},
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

// Canvas particle Christmas scene: starry navy palette, 3D-style rotation and shape morphing.
const mount=$("scene3d");
try{
 const canvas=document.createElement("canvas");canvas.className="particle-scene";canvas.setAttribute("aria-label","可旋转的星尘圣诞树");mount.appendChild(canvas);
 const ctx=canvas.getContext("2d",{alpha:true});
 const mobile=matchMedia("(max-width:700px)").matches;
 let w=0,h=0,dpr=1,rot=0,tilt=.08,zoom=1,drag=false,moved=0,lastX=0,lastY=0,lastTap=0,shape=0;const introStart=performance.now();
 const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
 const palette=[["#f5d08a","#f5c85b","#ffb84a"],["#ffb3ce","#ff94b8","#e45b9c"],["#8ae2ff","#6cd6ff","#4aa9ed"],["#ffe29b","#f4c36d","#e8a94e"]];
 let theme=1;
 const rand=(a,b)=>a+Math.random()*(b-a);
 const particles=Array.from({length:mobile?3600:5600},(_,i)=>{
  const u=Math.random(),a=rand(0,Math.PI*2),r=Math.sqrt(Math.random());
  return {u,a,r,phase:rand(0,Math.PI*2),size:rand(.65,1.8),tw:rand(.5,1.5)};
 });
 const stars=Array.from({length:110},()=>({x:Math.random(),y:Math.random(),r:rand(.35,1.5),p:rand(0,6.28)}));
 const snow=Array.from({length:mobile?48:78},()=>({x:Math.random(),y:Math.random(),r:rand(.6,1.8),v:rand(.12,.45)}));
 const fireworks=[];
 function resize(){const r=mount.getBoundingClientRect();dpr=Math.min(devicePixelRatio||1,mobile?1.2:1.5);w=Math.max(1,r.width);h=Math.max(1,r.height);canvas.width=Math.round(w*dpr);canvas.height=Math.round(h*dpr);canvas.style.width=w+"px";canvas.style.height=h+"px";ctx.setTransform(dpr,0,0,dpr,0,0);}
 new ResizeObserver(resize).observe(mount);resize();
 function project(x,y,z){const cy=Math.cos(rot),sy=Math.sin(rot),cx=Math.cos(tilt),sx=Math.sin(tilt);const xx=x*cy-z*sy,zz=x*sy+z*cy,yy=y*cx-zz*sx,depth=zz*cx+y*sx;const focal=Math.min(w,h)*.72*zoom,dist=5.4-depth;return{x:w*.5+xx*focal/dist,y:h*.55-yy*focal/dist,scale:focal/dist};}
 function treePoint(p,t){
  const u=p.u,ang=p.a+t*.018,rad=(.055+(1-u)*1.62)*Math.sqrt(p.r),tier=.82+.18*Math.sin(u*34),y=-1.72+u*3.65;
  return [Math.cos(ang)*rad*tier,y,Math.sin(ang)*rad*tier];
 }
 function heartPoint(p,t){const a=p.a,r=Math.sqrt(p.r),x=16*Math.pow(Math.sin(a),3),y=13*Math.cos(a)-5*Math.cos(2*a)-2*Math.cos(3*a)-Math.cos(4*a);return [x*.075*r,y*.075*r+.05,Math.sin(a*2+t*.25)*.12];}
 function galaxyPoint(p,t){const a=p.a+t*.17+p.u*7.5,r=.16+p.u*1.45;return [Math.cos(a)*r,Math.sin(a*1.3)*.38,Math.sin(a)*r];}
 function giftPoint(p,t){const q=p.u*6,face=Math.min(5,Math.floor(q)),f=q-face,v=(p.r-.5)*1.18;let x=0,y=0,z=0;const h=(f-.5)*.92;if(face===0){x=-.66;y=h;z=v;}else if(face===1){x=.66;y=h;z=v;}else if(face===2){z=-.66;y=h;x=v;}else if(face===3){z=.66;y=h;x=v;}else if(face===4){y=.48;x=h;z=v;}else{y=-.48;x=h;z=v;}const ribbon=Math.abs(p.r-.5)<.055||Math.abs(Math.sin(p.a*2))>.965;if(ribbon){if(face<4){if(face<2)z=(p.r<.5?-.66:.66);else x=(p.r<.5?-.66:.66);}else{x=0;z=0;}}return[x,y,z];}
 function targetFor(p,t,which){if(which===1)return heartPoint(p,t);if(which===2)return galaxyPoint(p,t);if(which===3)return giftPoint(p,t);return treePoint(p,t);}
 function target(p,t){return targetFor(p,t,shape);}
 let previousShape=0,shapeChangedAt=0;
 function smoothShapePoint(p,t,now){const elapsed=(now-shapeChangedAt)/1000;if(elapsed>=1.5)return target(p,t);const k=Math.max(0,Math.min(1,elapsed/1.5));const ease=k*k*(3-2*k);return mixPoint(targetFor(p,t,previousShape),target(p,t),ease);}
 function mixPoint(a,b,k){return [a[0]+(b[0]-a[0])*k,a[1]+(b[1]-a[1])*k,a[2]+(b[2]-a[2])*k];}
 function introPoint(p,t,elapsed){const gift=[(p.r-.5)*.62,-1.48+(p.u-.5)*.34,(Math.sin(p.a)*.5)],spiralA=p.a+p.u*Math.PI*16+t*.08,spiralR=.08+(1-p.u)*1.35,spiral=[Math.cos(spiralA)*spiralR,-1.72+p.u*3.65,Math.sin(spiralA)*spiralR],tree=treePoint(p,t);if(elapsed<1.6)return gift;if(elapsed<4.6)return mixPoint(gift,spiral,Math.min(1,(elapsed-1.6)/3));if(elapsed<8.2)return mixPoint(spiral,tree,Math.min(1,(elapsed-4.6)/3.6));return tree;}
 function burst(nx,ny){const colors=palette[theme];for(let i=0;i<(mobile?70:110);i++){const a=Math.random()*Math.PI*2,v=rand(45,185);fireworks.push({x:nx*w,y:ny*h,vx:Math.cos(a)*v,vy:Math.sin(a)*v,life:rand(.85,1.55),age:0,color:colors[i%colors.length],r:rand(1.2,2.8)});}}
 let nextAutoFirework=introStart+9000;
 function draw(now){
  if(!canvas.isConnected)return;
  const time=now*.001;ctx.clearRect(0,0,w,h);if(now>=nextAutoFirework&&now-introStart>8200){burst(rand(.18,.82),rand(.12,.52));nextAutoFirework=now+rand(3200,5200);}
  const bg=ctx.createRadialGradient(w*.5,h*.46,2,w*.5,h*.5,Math.max(w,h)*.7);bg.addColorStop(0,"rgba(17,43,78,.52)");bg.addColorStop(.65,"rgba(4,13,31,.25)");bg.addColorStop(1,"rgba(2,5,16,.06)");ctx.fillStyle=bg;ctx.fillRect(0,0,w,h);
  for(const st of stars){const a=.28+.55*(.5+.5*Math.sin(time*1.4+st.p));ctx.fillStyle="rgba(230,240,255,"+a+")";ctx.beginPath();ctx.arc(st.x*w,st.y*h,st.r,0,Math.PI*2);ctx.fill();}
  for(const fl of snow){fl.y+=fl.v*(reduced?0:.0018);fl.x+=Math.sin(time+fl.y*9)*.00012;if(fl.y>1.03){fl.y=-.03;fl.x=Math.random();}ctx.fillStyle="rgba(240,247,255,.52)";ctx.beginPath();ctx.arc(fl.x*w,fl.y*h,fl.r,0,Math.PI*2);ctx.fill();}
  const colors=palette[theme],gold=colors[0],pts=[],introElapsed=(now-introStart)*.001;
  for(const p of particles){const a=introElapsed<8.2?introPoint(p,time,introElapsed):smoothShapePoint(p,time,now);const q=project(a[0],a[1],a[2]);pts.push({q,p});}
  for(const item of pts){const {q,p}=item;const tw=.55+.45*Math.sin(time*2*p.tw+p.phase),size=Math.max(.45,p.size*q.scale/95);ctx.fillStyle=p.u>.88?"rgba(255,241,248,"+(tw*.95)+")":(shape===1?"rgba(255,174,208,"+(tw*.78)+")":shape===2?"rgba(125,206,255,"+(tw*.8)+")":"rgba(255,166,207,"+(tw*.86)+")");ctx.beginPath();ctx.arc(q.x,q.y,size,0,Math.PI*2);ctx.fill();if(p.u>.94){ctx.shadowBlur=10;ctx.shadowColor=gold;ctx.fill();ctx.shadowBlur=0;}}
  // A clear glowing star above the particle tree.
  const star=project(0,2.08,0),sr=Math.max(7,Math.min(15,Math.min(w,h)*.027));ctx.save();ctx.translate(star.x,star.y);ctx.rotate(Math.sin(time*.7)*.08);ctx.shadowBlur=26;ctx.shadowColor="#ff8fc2";ctx.fillStyle="#ffd5e8";ctx.beginPath();ctx.moveTo(0,sr*.82);ctx.bezierCurveTo(-sr*1.65,-sr*.15,-sr*.92,-sr*1.45,0,-sr*.48);ctx.bezierCurveTo(sr*.92,-sr*1.45,sr*1.65,-sr*.15,0,sr*.82);ctx.fill();ctx.restore();
  // Draw gifts in screen space so they stay visible on every phone size and rotation.
  const giftCenters=[];
  if(shape===0){
   const giftY=h*.79,spacing=Math.min(92,w*.23),sizes=[40,48,42];
   for(let i=0;i<3;i++){
    const x=w*.5+(i-1)*spacing,y=giftY+(i===1?-4:5),sz=sizes[i],pulse=.82+.18*Math.sin(time*2.8+i);
    giftCenters.push({x,y});
    ctx.save();ctx.translate(x,y);ctx.shadowBlur=26*pulse;ctx.shadowColor=["#ff648f","#ffd36e","#ff9fce"][i];
    ctx.fillStyle=["#c93661","#d9a638","#f3c4d7"][i];ctx.fillRect(-sz/2,-sz*.31,sz,sz*.62);
    ctx.fillStyle=["#ffd1df","#fff0ae","#fff0f6"][i];ctx.fillRect(-sz*.085,-sz*.31,sz*.17,sz*.62);ctx.fillRect(-sz/2,-sz*.07,sz,sz*.14);
    ctx.fillStyle=["#ff9db8","#fff0ae","#ff9fce"][i];ctx.fillRect(-sz*.56,-sz*.43,sz*1.12,sz*.17);
    ctx.strokeStyle="rgba(255,255,255,.95)";ctx.lineWidth=1.6;ctx.strokeRect(-sz/2,-sz*.31,sz,sz*.62);
    ctx.beginPath();ctx.ellipse(-sz*.14,-sz*.43,sz*.17,sz*.10,-.45,0,Math.PI*2);ctx.ellipse(sz*.14,-sz*.43,sz*.17,sz*.10,.45,0,Math.PI*2);ctx.fillStyle=["#ffd1df","#fff0ae","#fff0f6"][i];ctx.fill();ctx.restore();
   }
   ctx.save();ctx.textAlign="center";ctx.font="bold 13px sans-serif";ctx.shadowBlur=12;ctx.shadowColor="#ff9fce";ctx.fillStyle="#ffe5f0";ctx.fillText("✧ 点击礼物拆开惊喜 ✧",w*.5,Math.min(h-8,giftY+49));ctx.restore();
  }
  for(let i=fireworks.length-1;i>=0;i--){const f=fireworks[i];f.age+=.016;if(f.age>f.life){fireworks.splice(i,1);continue;}f.x+=f.vx*.016;f.y+=f.vy*.016;f.vy+=48*.016;ctx.globalAlpha=1-f.age/f.life;ctx.fillStyle=f.color;ctx.beginPath();ctx.arc(f.x,f.y,f.r,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;
  if(!drag&&shape===0)rot+=.00025;
  requestAnimationFrame(draw);
 }
 requestAnimationFrame(draw);
 canvas.addEventListener("pointerdown",e=>{drag=true;moved=0;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
 canvas.addEventListener("pointermove",e=>{if(!drag)return;const dx=e.clientX-lastX,dy=e.clientY-lastY;moved+=Math.abs(dx)+Math.abs(dy);rot+=dx*.009;tilt=Math.max(-.3,Math.min(.35,tilt+dy*.003));lastX=e.clientX;lastY=e.clientY;});
 canvas.addEventListener("pointerup",e=>{drag=false;if(moved>8)return;if((performance.now()-introStart)<8200)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)/r.width,y=(e.clientY-r.top)/r.height;if(shape===0){const giftY=h*.79,spacing=Math.min(92,w*.23);let hit=false;for(let i=0;i<3;i++){const cx=w*.5+(i-1)*spacing,cy=giftY+(i===1?-4:5),dx=e.clientX-r.left-cx,dy=e.clientY-r.top-cy;if(Math.abs(dx)<31&&Math.abs(dy)<34){hit=true;break;}}if(hit){openGift();burst(x,y);return;}}burst(x,y);});
 canvas.addEventListener("dblclick",e=>{e.preventDefault();const now=performance.now();if((now-introStart)<8200)return;previousShape=shape;shape=(shape+1)%4;shapeChangedAt=now;toast(["星尘圣诞树","爱心星云","旋转星河","星光礼盒"][shape]);});
 canvas.addEventListener("wheel",e=>{e.preventDefault();zoom=Math.max(.72,Math.min(1.55,zoom-e.deltaY*.001));},{passive:false});
 // Four color themes reuse the existing theme buttons.
 $("dk")?.querySelectorAll("[data-t]").forEach(btn=>btn.addEventListener("click",()=>{theme=Number(btn.dataset.t);}));
 $("scene3d").setAttribute("aria-label","拖动旋转星尘圣诞树，双击切换形态，点击夜空放烟花");
}catch(err){console.error("Particle scene failed:",err);$("scene-error").hidden=false;}

// Decorative CSS snowfall and autoplay attempt.
for(let i=0;i<30;i++){const f=document.createElement("span");f.className="flake";f.textContent=Math.random()>.5?"❄":"·";f.style.left=Math.random()*100+"%";f.style.animationDuration=8+Math.random()*10+"s";f.style.animationDelay=-Math.random()*15+"s";f.style.fontSize=9+Math.random()*12+"px";$("snow").appendChild(f);}
