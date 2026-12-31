import * as THREE from 'three';
import gsap from 'gsap';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {Fireworks} from './effects/Fireworks.js';
import {renderCard,DESIGNS} from './ui/GreetingCard.js';
import {fetchSecretStory,playSecretStory} from './secretStory.js';
const $=s=>document.querySelector(s),ui=$('#ui'),big=$('#big'),T=THREE,rnd=(a,b)=>a+Math.random()*(b-a),wait=s=>new Promise(r=>setTimeout(r,s*1000));
const R=new T.WebGLRenderer({antialias:true});R.setPixelRatio(Math.min(devicePixelRatio,1.6));document.body.prepend(R.domElement);
const scene=new T.Scene();scene.background=new T.Color(0x071426);
const cam=new T.PerspectiveCamera(45,1,.1,200);
const fit=()=>{R.setSize(innerWidth,innerHeight);cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()};onresize=fit;fit();
scene.add(new T.HemisphereLight(0xdcd4ff,0x102344,.85));const sun=new T.DirectionalLight(0xfff0d0,.55);sun.position.set(3,5,6);scene.add(sun);
const M=(c,o={})=>new T.MeshStandardMaterial({color:c,roughness:.75,...o}),B=c=>new T.MeshBasicMaterial({color:c});
function add(p,g,m,x=0,y=0,z=0){const o=new T.Mesh(g,m);o.position.set(x,y,z);p.add(o);return o}
const S=r=>new T.SphereGeometry(r,28,20),C=(a,b,h)=>new T.CylinderGeometry(a,b,h,28),X=(w,h,d)=>new T.BoxGeometry(w,h,d),To=(r,t,a=Math.PI*2)=>new T.TorusGeometry(r,t,10,32,a);
function points(n,size,color,fn){const g=new T.BufferGeometry(),a=[];for(let i=0;i<n;i++)a.push(...fn());g.setAttribute('position',new T.Float32BufferAttribute(a,3));const p=new T.Points(g,new T.PointsMaterial({size,color,transparent:true}));scene.add(p);return p}
points(700,.13,0xFFF8E8,()=>[rnd(-30,30),rnd(1,30),rnd(-40,-22)]);
const city=new T.Group();scene.add(city);
for(let i=0;i<22;i++){const h=rnd(1.5,5),b=new T.Group();b.position.x=i*1.8-19.8;city.add(b);add(b,X(1.5,h,1),B(0x102344),0,h/2,-15);for(let j=0;j<7;j++)add(b,X(.14,.18,.05),B(0xD9AD55),rnd(-.55,.55),rnd(.3,h-.2),-14.45)}
add(scene,new T.PlaneGeometry(80,40),M(0x0c1c36),0,0,-4).rotation.x=-Math.PI/2;
// clock tower
const tower=new T.Group();tower.position.set(5.5,0,-11);scene.add(tower);
add(tower,X(1.8,7,1.4),M(0x243a66),0,3.5);add(tower,new T.ConeGeometry(1.5,1.6,4),M(0xD9AD55),0,7.8).rotation.y=Math.PI/4;
add(tower,new T.CircleGeometry(.72,32),B(0xFFF8E8),0,5.8,.72);add(tower,X(.07,.55,.02),B(0x071426),0,6.05,.75);add(tower,X(.05,.4,.02),B(0x071426),-.03,5.98,.76).rotation.z=.15;
// RahMu
const me=new T.Group(),body=new T.Group(),head=new T.Group();scene.add(me);me.add(body);
const skin=M(0xc98c62),hair=M(0x15100f),white=M(0xf4f1ea),gold=M(0xD9AD55),black=M(0x0c0a0a),red=M(0xa8213f),olive=M(0x7d8a22),rust=M(0xb4521f);
add(body,C(.34,.55,1.35),white,0,1.3);add(body,S(.34),white,0,1.95).scale.y=.6;
add(body,X(.12,.7,.04),gold,0,1.6,.45).rotation.x=-.15;
[1.85,1.7,1.55,1.4].forEach(y=>add(body,X(.06,.06,.04),black,0,y,.485-(y-1.4)*.15));
add(body,To(.3,.13),red,0,2.02).rotation.x=Math.PI/2;
add(body,X(.2,.9,.08),olive,.2,1.5,.46).rotation.x=-.15;add(body,X(.16,1.15,.08),rust,.39,1.4,.42).rotation.z=.05;
head.position.y=2.62;body.add(head);add(head,S(.62),skin);
add(head,new T.SphereGeometry(.655,32,20,0,Math.PI*2,0,Math.PI*.4),hair,0,.02,-.03).rotation.x=-.3;
[[-.27,.5,.33,.19],[-.02,.6,.33,.22],[.25,.55,.3,.2],[.43,.42,.2,.15]].forEach(([x,y,z,r])=>add(head,S(r),hair,x,y,z).scale.y=.7);
const eyes=[-.22,.22].map(x=>{const e=add(head,S(.085),black,x,.02,.565);add(e,S(.028),B(0xffffff),.025,.03,.07);
[[0,.12,.32,.035],[0,-.12,.32,.035],[-.155,0,.035,.26],[.155,0,.035,.26]].forEach(([a,b,w,h])=>add(head,X(w,h,.035),black,x+a,.02+b,.69));
add(head,X(.18,.045,.05),hair,x,.23,.58);add(head,X(.03,.035,.42),black,x*1.72,.05,.49);add(head,S(.12),skin,x*2.75,-.02,0);return e});
add(head,X(.13,.03,.03),black,0,.07,.69);add(head,S(.065),skin,0,-.08,.62);
[-.08,.08].forEach(x=>{const m=add(head,S(.08),hair,x,-.17,.59);m.scale.set(1.2,.45,.5);m.rotation.z=x*-3});
const mouth=add(head,To(.12,.022,Math.PI),M(0xffffff),0,-.22,.585).rotation.z=Math.PI;
add(head,To(.45,.075,Math.PI),hair,0,-.08,.4).rotation.z=Math.PI;add(head,S(.17),hair,0,-.47,.39).scale.y=.7;
function limb(x,y,len,m,end,em){const p=new T.Group();p.position.set(x,y,0);add(p,C(.12,.13,len),m,0,-len/2);add(p,S(end),em,0,-len-.03,.03);body.add(p);return p}
const la=limb(-.46,1.9,.75,white,.13,skin),ra=limb(.46,1.9,.75,white,.13,skin),ll=limb(-.2,.75,.62,white,.16,M(0x5a3520)),rl=limb(.2,.75,.62,white,.16,M(0x5a3520));la.rotation.z=-.2;
// lantern
const lan=new T.Group();lan.position.set(-.85,1,.45);me.add(lan);
const glass=M(0x39435c,{emissive:0xffb830,emissiveIntensity:0,transparent:true,opacity:.92});
add(lan,S(.27),glass).scale.y=1.2;add(lan,C(.13,.2,.12),gold,0,.34);add(lan,C(.2,.13,.12),gold,0,-.34);add(lan,To(.14,.025),gold,0,.5);
const lamp=new T.PointLight(0xffc04d,0,6);lan.add(lamp);
const light=n=>gsap.to(glass,{emissiveIntensity:n*.25,duration:1,onUpdate:()=>lamp.intensity=glass.emissiveIntensity*1.5});
// fireworks, bloom, firework sounds
function sfx(freq,to,dur,vol){if(!ac||!timer)return;const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime;o.type=to<100?'sawtooth':'sine';o.frequency.setValueAtTime(freq,t);o.frequency.exponentialRampToValueAtTime(to,t+dur);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur)}
const hemi=scene.children.find(o=>o.isHemisphereLight);
const fw=new Fireworks(scene,{onLaunch:()=>sfx(300,1200,.8,.02),onBurst:()=>{sfx(120,30,.7,.12);gsap.fromTo(hemi,{intensity:1.5},{intensity:.85,duration:.8,overwrite:true})}});
const composer=new EffectComposer(R);composer.addPass(new RenderPass(scene,cam));composer.addPass(new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.9,.5,.82));
const resize=()=>{fit();composer.setSize(innerWidth,innerHeight);fw.mat.uniforms.scale.value=innerHeight*R.getPixelRatio()/2};onresize=resize;resize();
// sound
let ac,timer;$('#snd').onclick=e=>{if(timer){clearInterval(timer);ac.close();timer=0}else{ac=new AudioContext();const play=()=>[523,659,784,1047,784].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+i*.6;o.frequency.value=f;g.gain.setValueAtTime(.05,t);g.gain.exponentialRampToValueAtTime(.001,t+1.5);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+1.6)});play();timer=setInterval(play,3600)}e.target.textContent=timer?'Sound on':'Sound off'};
// story helpers
const el=(tag,text,p=ui)=>{const e=document.createElement(tag);if(text)e.textContent=text;p.append(e);return e};
const tap=label=>new Promise(r=>el('button',label).onclick=r);
function say(text,label='Next',who='RahMu'){ui.style.display='';ui.textContent='';el('b',who);const p=el('p');text.split(' ').forEach((w,i)=>{const s=el('span',w+' ',p);gsap.from(s,{opacity:0,delay:i*.08,duration:.3})});return tap(label)}
let walking=false,waving=false;

// house with front door, roof terrace and side stairs
const house=new T.Group();scene.add(house);const wall=M(0x33508a),trim=M(0xD9AD55),wood=M(0x7a4323);
[-1.65,1.65].forEach(x=>{add(house,X(1.7,4.4,.3),wall,x,2.2,-2.15);add(house,X(.8,.9,.05),B(0xffd98a),x,2.3,-1.98);add(house,X(.06,.9,.06),wood,x,2.3,-1.95)});
add(house,X(1.6,1,.3),wall,0,3.9,-2.15);[-2.35,2.35].forEach(x=>add(house,X(.3,4.4,4),wall,x,2.2,-4));add(house,X(5,4.4,.3),wall,0,2.2,-5.9);
add(house,X(1.6,3.4,.05),B(0xffc46a),0,1.7,-2.9);add(house,X(5.3,.2,4.3),trim,0,4.5,-4);
for(let x=-2.4;x<=2.4;x+=.6)add(house,X(.12,.5,.12),trim,x,4.85,-5.95);
for(let i=0;i<16;i++)add(house,X(1.2,(i+1)*.2875,.32),M(0x8a94b0),3.3,(i+1)*.144,.9-i*.3);
const door=new T.Group();door.position.set(-.8,0,-1.98);house.add(door);
add(door,X(1.6,3.4,.12),wood,.8,1.7);[.9,2.4].forEach(y=>add(door,X(1.1,1,.03),M(0x8f5330),.8,y,.08));add(door,S(.11),M(0xffd98a,{emissive:0x997722}),1.35,1.65,.16);
const sign=document.createElement('canvas');sign.width=512;sign.height=140;const sg=sign.getContext('2d');
const banner=add(house,new T.PlaneGeometry(2.6,.72),new T.MeshBasicMaterial({map:new T.CanvasTexture(sign),transparent:true}),0,3.93,-1.96);
document.fonts.load("800 90px 'Baloo 2'").finally(()=>{sg.fillStyle='#8a1f3a';sg.fillRect(0,0,512,140);sg.strokeStyle='#ffd98a';sg.lineWidth=10;sg.strokeRect(8,8,496,124);sg.fillStyle='#ffe9b0';sg.font="800 92px 'Baloo 2',sans-serif";sg.textAlign='center';sg.fillText('RahMu',256,102);banner.material.map.needsUpdate=true});
// 3D art shown with each wish
function shapeGeo(kind){if(kind===2)return new T.TorusKnotGeometry(.16,.05,48,8,2,5);if(kind===3)return X(.34,.34,.34);if(kind===4)return S(.17);
const p=new T.Shape();if(kind===0){p.moveTo(0,-.3);p.bezierCurveTo(-.5,.02,-.3,.4,0,.16);p.bezierCurveTo(.3,.4,.5,.02,0,-.3)}else for(let i=0;i<10;i++){const a=i*Math.PI/5+Math.PI/2,r=i%2?.12:.3;p[i?'lineTo':'moveTo'](Math.cos(a)*r,Math.sin(a)*r)}
return new T.ExtrudeGeometry(p,{depth:.08,bevelSize:.03,bevelThickness:.03}).center()}
function art3d(n){const group=new T.Group();group.position.set(0,8.7,-7);scene.add(group);const geo=shapeGeo(n),col=[0xff4d6d,0xffd25a,0xff8fd0,0x7fd8ff,0xffb347][n],m=M(col,{emissive:col,emissiveIntensity:.35,metalness:.3,roughness:.3});
for(let i=0;i<22;i++){const t=i/22*Math.PI*2,o=add(group,geo,m);
// first: many hearts form one big heart; others: a floating ring
const to=n===0?[Math.pow(Math.sin(t),3)*1.6,(13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*.1,0]:[Math.cos(t)*rnd(1.2,1.8),Math.sin(t)*rnd(1,1.7),rnd(-1,1)];
gsap.fromTo(o.position,{x:0,y:-4,z:0},{x:to[0],y:to[1],z:to[2],duration:1.6,delay:i*.03,ease:'back.out(1.4)'});gsap.to(o.rotation,{y:Math.PI*2,x:n>1?Math.PI:0,duration:rnd(3,5),repeat:-1,ease:'none'})}
return group}
// camera and movement
const look=new T.Vector3();
function shot(p,l,d=2.5){const k=cam.aspect<.7?1.12:1;gsap.to(look,{x:l[0],y:l[1],z:l[2],duration:d,ease:'power2.inOut'});return gsap.to(cam.position,{x:l[0]+(p[0]-l[0])*k,y:l[1]+(p[1]-l[1])*k,z:l[2]+(p[2]-l[2])*k,duration:d,ease:'power2.inOut'})}
async function move(x,y,z,d){walking=true;gsap.to(me.rotation,{y:Math.atan2(x-me.position.x,z-me.position.z),duration:.35});await gsap.to(me.position,{x,y,z,duration:d,ease:'none'});walking=false}
const face=(y=0)=>gsap.to(me.rotation,{y,duration:.6});
function title(text,d=0){big.textContent='';text.split('\n').forEach((line,n)=>{const row=el('div','',big);Array.from(line).forEach((ch,i)=>{const c=el('span',ch===' '?'\u00a0':ch,row);c.style.display='inline-block';gsap.from(c,{opacity:0,y:60,rotationX:-100,scale:2,transformPerspective:600,delay:d+n*.5+i*.05,duration:.8,ease:'back.out(2)'})})})}
async function collect(n,title,line){const o=$('#orb');ui.style.display='none';big.textContent=title;o.style.display='block';
gsap.fromTo(o,{scale:.8},{scale:1.2,repeat:-1,yoyo:true,duration:.7});await new Promise(r=>o.onclick=r);gsap.killTweensOf(o);
await gsap.to(o,{y:innerHeight*.4,x:-innerWidth*.2,scale:.1,duration:.9});o.style.display='none';gsap.set(o,{x:0,y:0});light(n);big.textContent='';await say(line)}
function form(){return new Promise(done=>{ui.textContent='';el('b','RahMu');el('p','Who are you?');const n=el('input');n.placeholder='Your name';n.maxLength=30;
el('label','Your photo (optional, stays on your phone)');const f=el('input');f.type='file';f.accept='image/jpeg,image/png,image/webp';
const k=el('input');k.placeholder='Secret nickname (optional)';const err=el('label');let photo=null;
f.onchange=()=>{const file=f.files[0];photo=null;if(!file)return;if(!/image\/(jpeg|png|webp)/.test(file.type)||file.size>1e7){err.textContent='Please choose a JPG, PNG or WEBP under 10 MB.';f.value='';return}
const rd=new FileReader();rd.onload=()=>{const i=new Image();i.onload=()=>{const s=Math.min(1,900/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*s;c.height=i.height*s;c.getContext('2d').drawImage(i,0,0,c.width,c.height);photo=c;err.textContent='Photo ready. Choose again to replace it.'};i.src=rd.result};rd.readAsDataURL(file)};
el('button','Remove photo').onclick=()=>{photo=null;f.value='';err.textContent=''};
el('button','Continue').onclick=()=>n.value.trim()?done({name:n.value.trim(),photo,nick:k.value.trim().toLowerCase()}):err.textContent='Please type your name first.'})}
function show(src){const m=$('#mem');m.textContent='';m.style.display='grid';const d=el('div','',m),i=el('img','',d);i.src=src;i.alt='Memory';i.onerror=()=>d.textContent='📷 Photo goes here';gsap.fromTo(d,{opacity:0,rotationY:90,scale:.5},{opacity:1,rotationY:0,rotation:rnd(-5,5),scale:1,duration:1})}
async function story(){
gsap.set(ui,{x:0,xPercent:-50});ui.style.display='none';
// 1. walk home while the camera slowly zooms out (no text)
me.position.set(0,0,9);me.rotation.y=Math.PI;cam.position.set(0,3,13.5);look.set(0,2,8);
shot([0,4.2,14],[0,2.3,-2],7);await move(0,0,.2,6.5);await face();
gsap.fromTo(banner.scale,{x:0,y:0},{x:1,y:1,duration:1,ease:'elastic.out(1,.5)'});waving=true;await wait(1.8);waving=false;
// 2. the door
await move(-1.7,0,-.8,1.4);face(.5);await shot([0,2.2,4.8],[0,1.9,-2],2.5);
title('👆 Open the door');big.style.top='78%';const hint=el('div','Tap the door, or swipe across it',big);hint.style.fontSize='18px';
await new Promise(r=>addEventListener('pointerup',function f(e){if(e.target.tagName==='CANVAS'){removeEventListener('pointerup',f);r()}}));
big.textContent='';big.style.top='';sfx(200,60,1.2,.08);gsap.to(door.rotation,{y:1.9,duration:1.6,ease:'power2.inOut'});await shot([0,1.9,2.4],[0,1.7,-3],2);
// 3. 3D pop-up form
const pending=form();ui.style.display='';gsap.fromTo(ui,{scale:.2,rotationX:-70,opacity:0,transformPerspective:800},{scale:1,rotationX:0,opacity:1,duration:1,ease:'back.out(1.6)'});
const u=await pending;ui.style.display='none';
// Secret chapter check runs quietly in the background (server-side, see
// api/secret.js). Nothing special happens now; if the nickname matches a
// close friend, their 2026 story opens after the fireworks. Wrong or empty
// nickname => null => the normal story, with no hint.
const secretPromise=u.nick?fetchSecretStory(u.nick):Promise.resolve(null);
// 4. stairs to the roof
shot([11,5.5,7],[1.5,2.5,-2],2);await move(3.3,0,1.3,2.4);shot([11,8,3],[1.5,4,-2.5],4);await move(3.3,4.6,-3.8,4.2);await move(0,4.6,-3,2);await face();
// 5. the story on the roof
await shot([0,7,4.5],[0,5.8,-3],2.5);waving=true;await say('Welcome to my rooftop, '+u.name+'. The best view of the last night of 2026.');waving=false;
await say('Before midnight, let us light this lantern with your year.','Start');
await collect(1,'Courage','For every difficult day you survived.');
await collect(2,'Laughter','For the people who made ordinary days special.');
await collect(3,'Hope','For the dreams you are still chasing.');
if(u.photo){show(u.photo.toDataURL('image/jpeg',.9));await say('Your memory shines too.','Add it');$('#mem').style.display='none';light(4)}
await say('Look at the sky. It is almost time!','Start countdown');ui.style.display='none';
// 6. countdown: he steps forward, camera rises behind him
move(0,4.6,-5.4,3);shot([0,7,2],[0,10,-18],8);fw.points.position.set(0,7,-10);
for(let i=10;i>0;i--){big.textContent=i;gsap.fromTo(big,{scale:2.5,opacity:0},{scale:1,opacity:1,duration:.6});sfx(880,870,.15,.08);await wait(1)}
waving=true;fw.finale();fw.show(true,1.6);title('Happy\nNew Year\n2027');await wait(4);const nm=el('div',u.name,big);gsap.from(nm,{opacity:0,scale:4,duration:1.2});fw.finale();await wait(5);waving=false;
// 7. wishes
fw.show(true,.5);const fx=[{z:-900},{rotationY:100},{x:-400,rotationZ:-15},{y:300,rotationX:90},{scale:4}];
const wishes=['May your heart find peace.','May your hard work finally bloom.','May you have courage to begin again.','May your people always stay close.','May 2027 surprise you beautifully.','May every exam and goal go your way.','May your smile come easily and often.','May your family stay healthy and happy.','May you meet people who truly value you.','May your quiet prayers be answered.','May you travel somewhere you dreamed of.','May your worries become small stories.','May your talent find its stage.','May your rizq be full of barakah.','May love find you in gentle ways.'].sort(()=>Math.random()-.5).slice(0,5);
for(let i=0;i<5;i++){big.textContent='';const art=art3d(i);const w=el('div',wishes[i],big);w.style.cssText='font-size:clamp(32px,4.5vw,64px);max-width:900px;margin:0 auto;padding:0 24px;line-height:1.35';
shot([i%2?2.5:-2.5,7+i*.2,2],[0,10,-18],4.5);gsap.from(w,{...fx[i],opacity:0,filter:'blur(14px)',transformPerspective:800,duration:1.4,ease:'power3.out'});await wait(3.8);await gsap.to(w,{opacity:0,scale:1.3,filter:'blur(10px)',duration:.7});gsap.to(art.scale,{x:0,y:0,z:0,duration:.4,onComplete:()=>scene.remove(art)})}
// 7b. close-friend secret chapter: after the fireworks, before the card.
// Only plays when the server confirmed the nickname; otherwise skipped.
const secretStory=await secretPromise;
if(secretStory){big.textContent='';fw.show(true,.12);scene.background.set(0x010308);city.visible=false;light(4);
await playSecretStory(secretStory,{
onIntroStart:()=>{face(0);waving=true;shot([0,6.6,.4],[0,6.1,-5.4],2.5)},
onLetterStart:()=>{face(0);waving=true;gsap.to(mouth.scale,{x:1.7,y:1.7,duration:.6});shot([0,6.6,.4],[0,6.1,-5.4],2.5)},
onLetterEnd:()=>{waving=false;gsap.to(mouth.scale,{x:1,y:1,duration:.6})}});
city.visible=true;scene.background.set(0x071426);fw.show(true,.5);shot([0,7,2],[0,10,-18],2.5)}
// 8. the card in a 3D frame
big.textContent='';const urls=await Promise.all(DESIGNS.map((_,d)=>renderCard(u,d,wishes[0])));
const stage=el('div','',document.body);stage.id='stage';el('label','Pick your card',stage);
const frame=el('div','',stage);frame.id='frame';const img=el('img','',frame);img.alt='Your wishing card from RahMu';
const picks=el('div','',stage);picks.className='picker';const a=el('a','Download card',stage);a.className='btn';
const thumbs=urls.map((url,d)=>{const b=el('button','',picks);b.setAttribute('aria-label',DESIGNS[d]);el('img','',b).src=url;return b});
const pick=d=>{img.src=a.href=urls[d];a.download='newyear-2027-'+(d+1)+'.png';thumbs.forEach((b,i)=>b.classList.toggle('on',i===d))};
let cur=4;const sideL=el('img','',stage),sideR=el('img','',stage);sideL.className='card-side card-side-left';sideR.className='card-side card-side-right';sideL.alt='Previous card style';sideR.alt='Next card style';
const burst=(x,y)=>{for(let k=0;k<12;k++){const d=el('div',k%2?'💛':'✨',document.body);d.className='ss-burst';d.style.left=x+'px';d.style.top=y+'px';d.style.setProperty('--x',(Math.random()*220-110)+'px');d.style.setProperty('--y',(Math.random()*-220-30)+'px');setTimeout(()=>d.remove(),1250)}};
const cardTrans=['rotationY','rotationY','scale','rotationZ','x','scale','clipPath','clipPath','x','rotationY','y','rotationZ'];
const showCard=(d,ev)=>{cur=(d+urls.length)%urls.length;pick(cur);sideL.src=urls[(cur-1+urls.length)%urls.length];sideR.src=urls[(cur+1)%urls.length];const fx=[{rotationY:-180},{rotationY:-70,x:160},{scale:1.45,filter:'blur(14px)'},{rotationZ:-8,y:-70},{x:220,rotationZ:12,scale:.85},{scale:1.07},{clipPath:'inset(0 50% 0 50%)'},{clipPath:'circle(0% at 50% 42%)'},{x:-9,filter:'hue-rotate(70deg)'},{rotationY:-95,transformOrigin:'left center'},{y:90,filter:'blur(8px)'},{rotationZ:-14,scale:.55}][cur%12];gsap.fromTo(frame,{opacity:0,...fx},{opacity:1,rotationY:0,rotationZ:0,x:0,y:0,scale:1,filter:'none',clipPath:'inset(0 0 0 0)',duration:cur%12===5?2.6:.95,ease:'power3.out',overwrite:'auto'});if(ev)burst(ev.clientX,ev.clientY)};
thumbs.forEach((b,d)=>b.onclick=e=>showCard(d,e));sideL.onclick=e=>showCard(cur-1,e);sideR.onclick=e=>showCard(cur+1,e);
frame.onclick=e=>burst(e.clientX,e.clientY);
let cdrag=null;frame.addEventListener('pointerdown',e=>cdrag=[e.clientX,e.clientY]);frame.addEventListener('pointermove',e=>{if(!cdrag)return;gsap.to(frame,{rotationY:Math.max(-22,Math.min(22,(e.clientX-cdrag[0])/6)),rotationX:Math.max(-16,Math.min(16,-(e.clientY-cdrag[1])/6)),scale:1.03,duration:.25,overwrite:'auto'})});const cend=()=>{cdrag=null;gsap.to(frame,{rotationY:0,rotationX:0,scale:1,duration:.5})};frame.addEventListener('pointerup',cend);frame.addEventListener('pointercancel',cend);
const pt=setInterval(()=>{if(!document.body.contains(stage)){clearInterval(pt);return}const d=el('div','',stage);d.className='ss-particle';const sz=3+Math.random()*6;d.style.cssText=`left:${Math.random()*100}%;width:${sz}px;height:${sz}px;animation-duration:${4.5+Math.random()*4}s`;setTimeout(()=>d.remove(),9000)},380);
pick(4);sideL.src=urls[3];sideR.src=urls[5];
const more=new Promise(r=>el('button','One more thing 💌',stage).onclick=r);el('button','Replay',stage).onclick=()=>location.reload();
fw.finale();await gsap.from(frame,{rotationY:720,scale:0,z:-600,duration:2.4,ease:'power3.out'});
gsap.fromTo(frame,{rotationY:-9},{rotationY:9,duration:3,yoyo:true,repeat:-1,ease:'sine.inOut'});gsap.to(frame,{y:-10,duration:2,yoyo:true,repeat:-1,ease:'sine.inOut'});
// ending: contacts, smile and wave
await more;await gsap.to(stage,{opacity:0,scale:.8,duration:.8});stage.remove();fw.show(true,.3);
face(0);await shot([0,6.4,1],[0,5.6,-5.4],2.5);
const bye=say('Send me anything, '+u.name+'. A wish, a memory or just a hi. Find me here:','Bye for now 👋');
const row=document.createElement('div');row.className='social';ui.insertBefore(row,ui.lastChild);
[['💬','WhatsApp','https://wa.me/8801403495628','#1f8f55'],['📘','Facebook','https://facebook.com/hanzalarahamtullah','#2857a8'],['📷','Instagram','https://instagram.com/hm_rahmatullah01','#a8327a']].forEach(([icon,name,href,bg],i)=>{
const a=el('a','',row);a.href=href;a.target='_blank';a.rel='noopener';const coin=el('i',icon,a);coin.style.background=bg;el('span',name,a);
gsap.from(a,{y:120,z:-300,rotationY:720,opacity:0,transformPerspective:700,delay:.5+i*.3,duration:1.4,ease:'back.out(1.6)'});
gsap.to(coin,{rotationY:25,y:-6,transformPerspective:500,yoyo:true,repeat:-1,delay:i*.2,duration:1.3,ease:'sine.inOut'})});
await bye;ui.style.display='none';waving=true;gsap.to(mouth.scale,{x:1.7,y:1.7,duration:.6});
await shot([0,7,-1.6],[0,6.6,-5.4],2);title('Bye, '+u.name+'! 👋\nHappy 2027');fw.finale();await wait(5);waving=false;
el('button','Replay',ui).onclick=()=>location.reload();ui.querySelectorAll('p,b,.social,button:not(:last-child)').forEach(e=>e.remove());ui.style.display=''}
let last=0;R.setAnimationLoop(ms=>{const t=ms/1000,dt=Math.min(t-last,.05);last=t;fw.update(dt);const w=walking?Math.sin(t*9)*.55:0;ll.rotation.x=w;rl.rotation.x=-w;la.rotation.x=-w*.5;ra.rotation.x=w;
ra.rotation.z=waving?2.4+Math.sin(t*10)*.3:.2;body.position.y=walking?Math.abs(Math.cos(t*9))*.08:Math.sin(t*2)*.025;head.rotation.z=walking?0:Math.sin(t*1.3)*.06;
eyes.forEach(e=>e.scale.y=t%3.2<.12?.1:1);
cam.lookAt(look);composer.render()});
me.position.set(0,0,9);me.rotation.y=Math.PI;cam.position.set(0,3,13.5);look.set(0,2,8);ui.style.display='none';
// lantern switch intro: 3D loads behind it, story + sound start only after Play
(()=>{const intro=$('#intro'),sw=$('#introSwitch'),txt=$('#introTxt');let started=false,AC;
const tone=(f,d,type='sine',g=.15,slide=0)=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
const o=AC.createOscillator(),v=AC.createGain();o.type=type;o.frequency.value=f;
if(slide)o.frequency.exponentialRampToValueAtTime(slide,AC.currentTime+d);
v.gain.setValueAtTime(g,AC.currentTime);v.gain.exponentialRampToValueAtTime(.001,AC.currentTime+d);
o.connect(v).connect(AC.destination);o.start();o.stop(AC.currentTime+d)}catch(e){}};
const noise=(dur,from,to,g)=>{try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==='suspended')AC.resume();
const len=AC.sampleRate*dur,buf=AC.createBuffer(1,len,AC.sampleRate),d=buf.getChannelData(0);
for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
const src=AC.createBufferSource();src.buffer=buf;const f=AC.createBiquadFilter();f.type='bandpass';f.Q.value=1.2;
f.frequency.setValueAtTime(from,AC.currentTime);f.frequency.exponentialRampToValueAtTime(to,AC.currentTime+dur);
const v=AC.createGain();v.gain.setValueAtTime(0,AC.currentTime);v.gain.linearRampToValueAtTime(g,AC.currentTime+dur*.35);
v.gain.exponentialRampToValueAtTime(.001,AC.currentTime+dur);
src.connect(f).connect(v).connect(AC.destination);src.start()}catch(e){}};
// Whoosh 4 Cinematic: switch click + deep flame whoosh + low sine + bell
const cinematicWhoosh=()=>{tone(1800,.06,'square',.06);setTimeout(()=>tone(900,.07,'square',.06),65);
setTimeout(()=>{noise(2,150,2400,.32);tone(110,1.8,'sine',.1,220);
setTimeout(()=>{tone(1320,1.6,'sine',.13);tone(1980,1.2,'sine',.05)},900)},140)};
const switchClick=()=>{tone(900,.07,'square',.06);setTimeout(()=>tone(1800,.06,'square',.05),65)};
sw.addEventListener('click',()=>{const on=intro.classList.toggle('on');sw.setAttribute('aria-checked',on);
if(on)cinematicWhoosh();else switchClick();
txt.textContent=on?'The last lantern is glowing ✨':'Everything is dark... switch on the lantern'});
$('#playBtn').addEventListener('click',()=>{if(started||!intro.classList.contains('on'))return;started=true;
for(let k=0;k<26;k++){const d=document.createElement('div');d.className='intro-burst';const a=k/26*Math.PI*2,r=130+Math.random()*190;d.style.setProperty('--x',Math.cos(a)*r+'px');d.style.setProperty('--y',Math.sin(a)*r+'px');intro.append(d)}
if(!timer)$('#snd').click();
intro.classList.add('intro-out');
setTimeout(()=>{intro.remove();story()},880)})})();