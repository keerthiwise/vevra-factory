{
const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const $=s=>document.querySelector(s);
const clamp=v=>Math.min(1,Math.max(0,v));
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;

/* 3D extruded logo */
const IMG='<img src="/vevra-logo.png" alt="" draggable="false">';
const l3=$('#l3');let lay='';
for(let i=10;i>=1;i--)lay+=`<div style="--i:${i}">${IMG}</div>`;
l3.innerHTML=lay+'<div class="front"><img src="/vevra-logo.png" alt="Vevra logo" draggable="false"></div>';
const cols=['#7db446','#56a05a','#3a9686','#2f7aa6','#2c5a9a'];
$('#word').innerHTML=[...'Vevra'].map((c,k)=>`<span class="ch" style="--k:${k};--c:${cols[k]}" aria-hidden="true"><i></i><b>${c}</b></span>`).join('');
document.body.classList.add('go');
setTimeout(()=>document.body.classList.add('ready'),rm?0:3200);

/* rising minerals (hero bottle + purity glass) */
const minsDef=['Ca','Mg','K','Na','HCO₃','Ca','Mg','K'];
$('#mins').innerHTML=minsDef.map((m,i)=>{const x=32+(i*37)%58,d=(3+i%3*.8).toFixed(1),r=m.length>2?9:6.5;
 return `<g opacity=".9"><circle cx="${x}" cy="0" r="${r}" fill="#fff" fill-opacity=".55" stroke="#fff"/><text x="${x}" y="2.5">${m}</text><animateTransform attributeName="transform" type="translate" values="0 260;0 10" dur="${d}s" begin="-${(i*.7).toFixed(1)}s" repeatCount="indefinite"/></g>`}).join('');
const gm=[['Ca',96],['Mg',150],['K',204],['Na',124],['HCO₃',182],['Ca',220],['Mg',110],['K',170]];
$('#mg').innerHTML=gm.map(([m,x],i)=>{const r=m.length>2?20:15,d=(4+i%4*.9).toFixed(1);
 return `<g><circle cx="${x}" cy="0" r="${r}" fill="#fff" fill-opacity=".6" stroke="#fff" stroke-width="1.5"/><text x="${x}" y="5" font-size="${m.length>2?11:14}" fill="#2c4a76">${m}</text><animateTransform attributeName="transform" type="translate" values="0 380;0 140" dur="${d}s" begin="-${(i*.9).toFixed(1)}s" repeatCount="indefinite"/><animate attributeName="opacity" values="0;1;1;0" dur="${d}s" begin="-${(i*.9).toFixed(1)}s" repeatCount="indefinite"/></g>`}).join('');

/* manifesto words */
const mf=$('#mf');
mf.innerHTML=mf.innerHTML.replace(/<g>(.*?)<\/g>/g,'§$1§').split(' ').map(w=>w.startsWith('§')?`<span class="g">${w.replace(/§/g,'')}</span>`:`<span>${w}</span>`).join(' ');
const words=[...mf.querySelectorAll('span')];

/* sizes */
const sizes=[['250 ml',.5],['500 ml',.66],['750 ml',.78],['1 L',.88],['2 L',1]];
$('#sizes').innerHTML=sizes.map(([n,s],i)=>`<div class="sz" style="--d:${i*.12}s"><svg viewBox="0 0 120 300" style="max-width:${Math.round(110*s)}px"><use href="#${i%2?'vb':'gb'}"/></svg><b>${n}</b></div>`).join('');

/* reveal */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.18});
document.querySelectorAll('.rv,.sz').forEach(el=>io.observe(el));

/* living water canvas */
const cv=$('#wcv'),cx=cv.getContext('2d');let W=0,H=0,dpr=1;
const fit=()=>{dpr=Math.min(2,devicePixelRatio||1);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*dpr;cv.height=H*dpr;cx.setTransform(dpr,0,0,dpr,0,0)};
const cro=new ResizeObserver(fit);cro.observe(cv);fit();
const ripples=[];let drop=null,lastDrop=0,heroP=0;
const lw=$('#l3wrap');
function waterY(){return H*.8}
function draw(t){
 cx.clearRect(0,0,W,H);
 const wy=waterY(),T=t/1000;
 // water body
 const g=cx.createLinearGradient(0,wy-20,0,H);g.addColorStop(0,'rgba(200,226,232,.55)');g.addColorStop(1,'rgba(120,180,200,.55)');
 cx.beginPath();cx.moveTo(0,H);
 for(let x=0;x<=W+12;x+=12)cx.lineTo(x,wy+Math.sin(x*.008+T*.9)*5+Math.sin(x*.02-T*1.3)*2);
 cx.lineTo(W,H);cx.closePath();cx.fillStyle=g;cx.fill();
 // flowing ribbons
 for(let k=0;k<7;k++){
  cx.beginPath();const y0=wy+8+k*(H-wy)/7,amp=3+k*1.2,f=.006+k*.0012,sp=.6+k*.25;
  for(let x=0;x<=W;x+=10){const y=y0+Math.sin(x*f+T*sp+k)*amp+Math.sin(x*f*2.3-T*sp*1.4)*amp*.4;x?cx.lineTo(x,y):cx.moveTo(x,y)}
  cx.strokeStyle=`rgba(255,255,255,${.55-k*.06})`;cx.lineWidth=1.4;cx.stroke();
 }
 // glints
 for(let i=0;i<26;i++){const x=(i*137.5+T*30*(i%3+1))%W,y=wy+10+((i*53)%Math.max(1,H-wy-14));const a=(Math.sin(T*2+i)+1)/2;
  cx.fillStyle=`rgba(255,255,255,${a*.7})`;cx.fillRect(x,y,10+i%4*4,1.5)}
 // falling drop from the logo
 const r=lw.getBoundingClientRect(),hr=cv.getBoundingClientRect();
 const lb=r.bottom-hr.top-r.height*.32,lx=r.left+r.width/2-hr.left;
 
 if(drop){drop.v+=.45;drop.y+=drop.v;
  cx.fillStyle='rgba(120,190,215,.9)';cx.beginPath();cx.ellipse(drop.x,drop.y,4,6,0,0,7);cx.fill();
  if(drop.y>=wy){ripples.push({x:drop.x,r:2,a:.9});drop=null}}
 // ripples
 for(let i=ripples.length-1;i>=0;i--){const p=ripples[i];p.r+=1.6;p.a*=.985;
  for(let j=0;j<3;j++){const rr=p.r-j*18;if(rr<=0)continue;cx.beginPath();cx.ellipse(p.x,wy,rr,rr*.22,0,0,7);cx.strokeStyle=`rgba(255,255,255,${p.a*(1-j*.3)})`;cx.lineWidth=1.6;cx.stroke()}
  if(p.a<.05||p.r>W)ripples.splice(i,1)}
 // pour splash ripples while filling
 if(heroP>.45&&heroP<.85&&!rm&&Math.random()<.04){const b=$('#hb').getBoundingClientRect();ripples.push({x:b.left+b.width/2-hr.left,r:30,a:.45})}
 if(!rm)requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

/* process */
const steps=[
 ['Raw material selection','High-grade, food-safe materials chosen for durability and safety.','food-safe raw material'],
 ['Bottle molding','Formed on molding machines with precise control.','precision molding'],
 ['Quality inspection','Every bottle checked for leaks, shape, thickness and hygiene.','leak · shape · thickness · hygiene'],
 ['Printing & branding','Custom branding, labels and corporate logos applied.','your logo, printed'],
 ['Packing','Hygienically packed in bulk cartons and sealed for transport.','sealed bulk cartons'],
 ['Dispatch & delivery','Shipped quickly through logistics partners across India.','on its way, across India']
];
const ol=$('#steps');
ol.insertAdjacentHTML('beforeend',steps.map(([t,d])=>`<li><b>${t}</b><span>${d}</span></li>`).join(''));
const lis=[...ol.querySelectorAll('li')];
let cur=-1;
const setStep=i=>{if(i===cur)return;cur=i;
 lis.forEach((li,k)=>li.classList.toggle('on',k===i));
 document.querySelectorAll('.st').forEach(g=>{const s=g.dataset.s;g.style.opacity=(s==='all'||+s===i)?1:0});
 $('#cap').textContent=steps[i][2];
 $('#bt').setAttribute('opacity',i===0?.3:1);
 $('#bt').style.display=i>=4?'none':'';
 $('#btu').style.setProperty('--lo',i>=3?1:0);
 $('#box').setAttribute('opacity',i===4?1:0);
 $('#mover').style.opacity=i===5?0:1;
 $('#stepno').textContent=`STEP ${i+1} / 6`;
};

/* scroll engine */
const hero=$('#hero'),hpin=$('#hpin'),proc=$('#process'),water=$('#water'),lbl=$('#lbl'),hb=$('#hb'),bar=$('#bar'),stream=$('#stream');
const rev=$('#reveal'),rpin=$('#rpin'),ph=$('#ph'),caps=[...ph.querySelectorAll('.cap')];
const facts=[...document.querySelectorAll('.fact')];
const pars=[...document.querySelectorAll('[data-par]')];
const prog=el=>{const r=el.getBoundingClientRect();const t=r.height-innerHeight;return t>0?clamp(-r.top/t):1};
let mx=0,my=0,ticking=false;
function frame(){
 ticking=false;
 document.body.classList.toggle('scrolled',scrollY>40);
 const p=heroP=rm?1:prog(hero);
 const a=clamp(p/.3),b=ease(clamp((p-.26)/.22));
 l3.style.setProperty('--ry',(-a*40+mx*14).toFixed(2)+'deg');
 l3.style.setProperty('--rx',(a*6-my*10).toFixed(2)+'deg');
 l3.style.setProperty('--shine',(100-a*100).toFixed(1)+'%');
 lw.style.setProperty('--ly',(-b*55)+'vh');
 lw.style.setProperty('--ls',(1-b*.6).toFixed(3));
 lw.style.opacity=(1-b).toFixed(3);
 cv.style.opacity=b.toFixed(3);
 hpin.style.setProperty('--io',(1-clamp(p/.18)).toFixed(3));
 hpin.style.setProperty('--so',b.toFixed(3));
 hpin.style.setProperty('--pe',b>.5?'auto':'none');
 hpin.style.setProperty('--to',clamp((p-.5)/.14).toFixed(3));
 hb.style.setProperty('--by',((1-b)*50)+'vh');
 const f=ease(clamp((p-.44)/.4));
 water.setAttribute('transform',`translate(0 ${300-f*244})`);
 stream.setAttribute('opacity',(p>.42&&p<.86)?Math.min(clamp((p-.42)/.04),clamp((.86-p)/.04)).toFixed(3):0);
 lbl.setAttribute('opacity',clamp((p-.86)/.08).toFixed(3));
 facts.forEach(t=>t.classList.toggle('on',p>=+t.dataset.at));
 // manifesto
 const r=mf.getBoundingClientRect();const mp=clamp((innerHeight*.85-r.top)/(r.height+innerHeight*.4));
 const lit=rm?words.length:Math.round(mp*words.length);
 words.forEach((w,k)=>w.classList.toggle('lit',k<lit));
 // product reveal
 const rp=rm?1:prog(rev),e=ease(clamp(rp/.6));
 ph.style.setProperty('--ci',(18-e*18).toFixed(2)+'%');
 ph.style.setProperty('--cr',(40-e*12).toFixed(1)+'px');
 ph.style.setProperty('--is',(1.25-e*.25).toFixed(3));
 rpin.style.setProperty('--rt',(1-clamp(rp/.35)).toFixed(3));
 caps.forEach(c=>c.classList.toggle('on',rp>=+c.dataset.at));
 // parallax
 pars.forEach(el=>{const rr=el.parentElement.getBoundingClientRect();el.style.setProperty('--py',((rr.top+rr.height/2-innerHeight/2)*+el.dataset.par).toFixed(1)+'px')});
 // process
 const q=rm?1:prog(proc);
 bar.style.transform=`scaleY(${q})`;
 setStep(Math.min(5,Math.floor(q*6)));
}
const req=()=>{if(!ticking){ticking=true;requestAnimationFrame(frame)}};
addEventListener('scroll',req,{passive:true});
addEventListener('resize',req);
if(!rm)addEventListener('pointermove',e=>{mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1;req()},{passive:true});
frame();
if(rm)requestAnimationFrame(draw);
}
