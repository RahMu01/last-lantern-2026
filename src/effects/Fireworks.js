import * as T from 'three';
const COLORS=[0xffd98a,0xff5d7a,0x8fe3ff,0xb79cff,0x8dffa8,0xfff5e4].map(c=>new T.Color(c));
const STYLES=['sphere','chrysanthemum','ring','willow','glitter','double'];
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0];
export class Fireworks{
  constructor(scene,{max=innerWidth<600?3500:7000,onLaunch,onBurst}={}){
    Object.assign(this,{max,onLaunch,onBurst,next:0,rockets:[],active:false,rate:1,timer:0});
    this.p=Array.from({length:max},()=>({v:new T.Vector3(),life:0}));
    const g=new T.BufferGeometry();
    for(const [n,s] of [['position',3],['color',3],['size',1]])g.setAttribute(n,new T.BufferAttribute(new Float32Array(max*s),s).setUsage(T.DynamicDrawUsage));
    this.mat=new T.ShaderMaterial({uniforms:{scale:{value:600}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
      vertexShader:'attribute float size;attribute vec3 color;varying vec3 c;uniform float scale;void main(){c=color;vec4 m=modelViewMatrix*vec4(position,1.);gl_PointSize=size*scale/-m.z;gl_Position=projectionMatrix*m;}',
      fragmentShader:'varying vec3 c;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,0.,d);gl_FragColor=vec4(c*(1.+a),a);}'});
    this.points=new T.Points(g,this.mat);this.points.frustumCulled=false;scene.add(this.points);
  }
  spawn(pos,vel,color,life,size,{drag=1.2,grav=2,trail=false,twinkle=false}={}){
    const i=this.next;this.next=(i+1)%this.max;const q=this.p[i];
    q.v.copy(vel);Object.assign(q,{life,max:life,size,color,drag,grav,trail,twinkle,t:0});
    this.points.geometry.attributes.position.setXYZ(i,pos.x,pos.y,pos.z);
  }
  launch(x=rnd(-3.2,3.2),y=rnd(3,7),z=rnd(-11,-5),style=pick(STYLES)){
    const pos=new T.Vector3(x+rnd(-1,1),-.5,z),time=rnd(.8,1.2);
    this.rockets.push({pos,vel:new T.Vector3((x-pos.x)/time,2*(y-pos.y)/time,0),acc:-2*(y-pos.y)/time/time,time,style});this.onLaunch?.();
  }
  explode(pos,style){
    const c=pick(COLORS),gold=COLORS[0],n=this.max>5000?260:150,v=new T.Vector3();
    for(let i=0;i<n;i++){
      v.randomDirection();let sp=rnd(3.2,3.8),o={},life=rnd(1.3,1.9),col=c;
      if(style==='ring'){const a=i/n*Math.PI*2;v.set(Math.cos(a),Math.sin(a)*.8,Math.sin(a)*.5)}
      if(style==='chrysanthemum')o.trail=i%3===0;
      if(style==='willow'){col=gold;sp=rnd(1.5,3);life=rnd(2.4,3.2);o={grav:1.6,drag:.9,trail:i%4===0}}
      if(style==='glitter'){o.twinkle=true;sp=rnd(1,4)}
      if(style==='double'&&i%2){sp*=.5;col=gold}
      this.spawn(pos,v.multiplyScalar(sp),col,life,rnd(.22,.38),o);
    }
    this.onBurst?.();
  }
  show(on,rate=1){this.active=on;this.rate=rate}
  finale(){for(let i=0;i<9;i++)this.launch(rnd(-3,3),rnd(2.5,7.5))}
  update(dt){
    if(this.active&&(this.timer-=dt)<0){this.launch();if(Math.random()<.4)this.launch();this.timer=rnd(.25,.6)/this.rate}
    const zero=new T.Vector3();
    this.rockets=this.rockets.filter(r=>{
      r.time-=dt;r.vel.y+=r.acc*dt;r.pos.addScaledVector(r.vel,dt);
      this.spawn(r.pos,zero,COLORS[0],.4,.22,{grav:.5});
      if(r.time>0)return true;this.explode(r.pos,r.style);return false;
    });
    const {position:P,color:C,size:S}=this.points.geometry.attributes,tmp=new T.Vector3();
    this.p.forEach((q,i)=>{
      if(q.life<=0){S.array[i]=0;return}
      q.life-=dt;q.v.multiplyScalar(Math.exp(-q.drag*dt));q.v.y-=q.grav*dt;
      tmp.fromBufferAttribute(P,i).addScaledVector(q.v,dt);P.setXYZ(i,tmp.x,tmp.y,tmp.z);
      const k=Math.max(q.life/q.max,0),f=q.twinkle&&Math.random()<.4?.1:k;
      C.setXYZ(i,q.color.r*f,q.color.g*f,q.color.b*f);S.array[i]=q.size*(.4+.6*k);
      if(q.trail&&(q.t+=dt)>.06){q.t=0;this.spawn(tmp,zero,q.color,.45,q.size*.6,{grav:.3})}
    });
    P.needsUpdate=C.needsUpdate=S.needsUpdate=true;
  }
}
