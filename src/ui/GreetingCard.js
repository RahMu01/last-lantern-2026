export const DESIGNS=['Royal Arch','Alpona Festive','Lantern Polaroid','Clay Courtyard','Midnight Alpona','Lal Paar'];
const rot=(g,n,fn)=>{for(let i=0;i<n;i++){g.save();g.rotate(i*2*Math.PI/n);fn();g.restore()}};
const circ=(g,x,y,r)=>{g.beginPath();g.arc(x,y,r,0,7);g.stroke()};
function mandala(g,x,y,r,c,a=1){g.save();g.translate(x,y);g.scale(r/124,r/124);g.globalAlpha=a;g.strokeStyle=c;g.lineWidth=2;
  rot(g,24,()=>{g.stroke(new Path2D('M0 -86C9 -92 9 -104 0 -112C-9 -104 -9 -92 0 -86Z'));circ(g,0,-118,2.5)});circ(g,0,0,84);circ(g,0,0,72);circ(g,0,0,33);circ(g,0,0,7);
  rot(g,12,()=>g.stroke(new Path2D('M0 -34C20 -44 20 -62 0 -72C-20 -62 -20 -44 0 -34ZM0 -44L0 -62')));rot(g,8,()=>{g.beginPath();g.ellipse(0,-19,6,12,0,0,7);g.stroke()});g.restore()}
function vine(g,y,c){g.save();g.translate(30,y);g.strokeStyle=c;g.lineWidth=2;for(let i=0;i<12;i++){g.stroke(new Path2D(`M${i*40} 15q10 -16 20 0t20 0M${i*40+10} 7q-5 -8 0 -9q5 1 0 9M${i*40+30} 23q-5 8 0 9q5 -1 0 -9`));circ(g,i*40+20,15,3)}g.restore()}
export async function renderCard({name,photo},d=4,wish=''){
  await Promise.all(["800 40px 'Baloo Da 2'","700 40px 'Cormorant Garamond'","700 40px Caveat"].map(f=>document.fonts.load(f,'Aশ'))).catch(()=>{});
  const c=document.createElement('canvas');c.width=1080;c.height=1500;const g=c.getContext('2d');g.scale(2,2);g.textAlign='center';
  const [bg,fg,acc,font]=[['#0f2a4c','#FFF5E4','#FFD98A',"'Cormorant Garamond'"],['#8a1f3a','#FFF5E4','#ffd27a',"'Baloo Da 2'"],['#3b2a63','#FFF5E4','#ffc86b','Caveat'],['#8f3f27','#FFF8EC','#ffe3a8',"'Baloo Da 2'"],['#071426','#FFF8EC','#FFD98A',"'Baloo Da 2'"],['#fffdf8','#5a1020','#b3152f',"'Baloo Da 2'"]][d];
  g.fillStyle=bg;g.fillRect(0,0,540,750);
  if(d===0){g.strokeStyle='#D9AD55';g.lineWidth=3;g.strokeRect(18,18,504,714);g.lineWidth=1;g.strokeRect(28,28,484,694)}
  if(d===1){mandala(g,0,0,130,fg);mandala(g,540,750,150,fg)}
  if(d===2){const s=g.createLinearGradient(0,0,0,750);s.addColorStop(0,'#141a3d');s.addColorStop(.6,'#3b2a63');s.addColorStop(1,'#e58a5c');g.fillStyle=s;g.fillRect(0,0,540,750);g.fillStyle='#ffc86b';g.shadowColor='#ffb54a';g.shadowBlur=30;for(const [x,y,r] of [[55,75,13],[470,135,19],[75,440,10],[480,480,14],[430,50,8]]){g.beginPath();g.ellipse(x,y,r,r*1.35,0,0,7);g.fill()}g.shadowBlur=0}
  if(d===3){mandala(g,0,375,150,fg,.55);mandala(g,540,375,150,fg,.55);vine(g,16,fg);vine(g,700,fg)}
  if(d===4){mandala(g,270,305,265,'#D9AD55',.6);mandala(g,0,750,140,'#D9AD55');mandala(g,540,750,140,'#D9AD55');vine(g,14,'#D9AD55')}
  if(d===5){g.strokeStyle=acc;g.lineWidth=36;g.strokeRect(0,0,540,750);mandala(g,18,18,110,acc);mandala(g,522,18,110,acc);vine(g,704,acc)}
  const text=(s,y,px,col=fg,w=800)=>{do g.font=`${w} ${px}px ${font},sans-serif`;while(g.measureText(s).width>470&&--px>10);g.fillStyle=col;g.fillText(s,270,y)};
  text('শুভ নববর্ষ',80,42,acc);text('Happy New Year 2027',132,44,acc);
  const x=145,y=165,w=250,h=300,shape=()=>{g.beginPath();if(d===1||d===4)g.arc(270,y+h/2,140,0,7);else if(d===0||d===5){g.moveTo(x,y+h);g.lineTo(x,y+125);g.arc(270,y+125,125,Math.PI,0);g.lineTo(x+w,y+h);g.closePath()}else g.rect(x,y,w,h)};
  if(d===2){g.fillStyle='#fffaf0';g.fillRect(x-15,y-12,w+30,h+28)}
  g.save();shape();g.clip();g.fillStyle='#10294a';g.fillRect(0,0,540,750);
  if(photo){const bw=d===1||d===4?280:w,bh=d===1||d===4?280:h,k=Math.max(bw/photo.width,bh/photo.height);g.drawImage(photo,270-photo.width*k/2,y+h/2-photo.height*k/2,photo.width*k,photo.height*k)}else{g.font='120px serif';g.fillText('🏮',270,y+190)}
  g.restore();shape();g.strokeStyle=acc;g.lineWidth=6;g.stroke();
  text(name,540,46);
  const words=wish.split(' '),mid=Math.ceil(words.length/2);text(words.slice(0,mid).join(' '),593,24,fg,700);text(words.slice(mid).join(' '),626,24,fg,700);
  text('With love, RahMu ❤️',682,26,acc);
  return c.toDataURL('image/png');
}
