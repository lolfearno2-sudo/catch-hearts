import { advance, freshRound, nextNote, clamp, phrases } from './round.js';

const $ = id => document.getElementById(id);
const scene=$('scene'), field=$('field'), ctx=field.getContext('2d');
const modal=$('modal'), girl=$('girl');
const pink=new Image(), golden=new Image();
pink.src='assets/heart.svg';
golden.src='assets/gold.svg';
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const touch=matchMedia('(pointer:coarse), (max-aspect-ratio:9/10)');

const prefix='catch-hearts.v1.';
function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(prefix+key)) ?? fallback; } catch { return fallback; }
}
function save(key,value) {
  try { localStorage.setItem(prefix+key,JSON.stringify(value)); } catch { /* Private mode */ }
}
let record=Math.max(0,Number(read('best',0))||0);
let notes=read('notes',[]);
if(!Array.isArray(notes)||notes.some(i=>!Number.isInteger(i)||!phrases[i])) notes=[];
window.addEventListener('storage', e=>{
  if(e.key===prefix+'best'){
    record=Math.max(record,Number(e.newValue)||0);
    $('recordValue').textContent=record;
    $('best').textContent=record;
  }
});
let sound=!!read('sound',true), audio;
function soundIcon() {
  $('sound').setAttribute('aria-pressed',String(sound));
  $('sound').title=sound?'Выключить звук':'Включить звук';
  document.body.toggleAttribute('data-muted',!sound);
}
function chime(notes, wave='sine', step=.075) {
  if (!sound) return;
  try {
    audio ??= new (window.AudioContext||window.webkitAudioContext)();
    if(audio.state==='suspended') audio.resume().catch(()=>{});
    notes.forEach((hz,i)=>{
      const at=audio.currentTime+step*i;
      const o=audio.createOscillator(), g=audio.createGain();
      o.type=wave;
      o.frequency.value=hz;
      g.gain.setValueAtTime(.0001,at);
      g.gain.exponentialRampToValueAtTime(.072,at+.009);
      g.gain.exponentialRampToValueAtTime(.0001,at+.22);
      o.connect(g);g.connect(audio.destination);
      o.start(at);o.stop(at+.235);
    });
  } catch { /* The game remains playable without Web Audio. */ }
}
soundIcon();
$('sound').onclick=()=>{sound=!sound;save('sound',sound);soundIcon();chime([659,880])};

function landscape(){
  const group=document.createDocumentFragment();
  for(let i=0;i<45;i++){
    const s=document.createElement('i');
    const size=i%6===0?'clamp(10px,2.1vmin,21px)':(3+i%6)+'px';
    Object.assign(s.style,{left:((i*37.7+6)%100)+'%',top:(3+((i*13.8+20*Math.sin(i))%60))+'%',
      animationDelay:-(i%11)*.37+'s',width:size});
    group.append(s);
  }
  for(let i=0;i<11;i++){
    const s=document.createElement('b');
    Object.assign(s.style,{left:((i*36.7+7)%107)+'%',top:'0',width:(5+i%7)+'px',height:(4+i%5)+'px',
      animationDelay:-i*3.12+'s',animationDuration:(10+i%9)+'s'});
    group.append(s);
  }
  $('sparkles').append(group);
}
landscape();

let mode='menu', state=freshRound(), layout, frame=0, previous=0;
let fx=[], jump=0, walk=0, moving=false, damage=0, pointer=null;
let steering=null;
const keys=new Set(), input={direction:0,target:null};
function resize(){
  const w=scene.clientWidth,h=scene.clientHeight;
  if(!w||!h)return;
  const scale=Math.min(2,window.devicePixelRatio||1);
  field.width=Math.round(w*scale);
  field.height=Math.round(h*scale);
  ctx.setTransform(scale,0,0,scale,0,0);
  ctx.imageSmoothingEnabled=false;
  const height=Math.round(Math.min(h*.222, w*.332,232));
  const width=Math.round(height*324/478);
  const floor=Math.round(h*(w/h<=.9 ? .834 : .865));
  const basket=floor-height*.432;
  const size=clamp(Math.min(h*.061,w*.096),24,60);
  const start=-size/2;
  const span=Math.min(w-width*.92,h*1.8);
  const border=(w-span)/2;
  layout={w,h,height,width,floor,basket,start,size,border,span,
    radius:(width*.306+size*.4)/span};
  if(mode!=='menu'&&mode!=='info')render();
}
const pixelX=x=>layout.border+x*layout.span;
const pixelY=t=>layout.start+(layout.basket-layout.start)*t;
resize();
window.addEventListener('resize',resize);
if(window.ResizeObserver)new ResizeObserver(resize).observe(scene);

function hud(){
  $('score').textContent=state.score;
  $('recordValue').textContent=record;
  const lives=$('lives');
  [...lives.children].forEach((el,i)=>el.classList.toggle('lost',i>=state.lives));
  lives.setAttribute('aria-label',['Жизней не осталось','Осталась 1 жизнь','Осталось 2 жизни','Осталось 3 жизни'][state.lives]);
}
hud();
function clearInput(){
  pointer=null;
  keys.clear();
  steering=null;
  input.direction=0;
  input.target=null;
  $('left').classList.remove('held');
  $('right').classList.remove('held');
}
function change(next){
  clearInput();
  cancelAnimationFrame(frame);
  if(modal.open)modal.close();
  mode=next;
  scene.dataset.state=next;
  const home=next==='menu'||next==='info';
  for(const id of ['record','menu','info']) $(id).hidden=!home;
  for(const id of ['lives','points','field','pause']) $(id).hidden=home;
  $('pad').hidden=next!=='play';
  $('hint').hidden=next!=='play'||state.time>3.9;
  if(next==='menu'){
    hud();
    return;
  }
  if(next==='play'){
    document.activeElement?.blur();
    previous=performance.now();
    frame=requestAnimationFrame(loop);
    return;
  }
  const help=next==='info',end=next==='end';
  $('close').hidden=end;
  $('rules').hidden=!help;
  $('result').hidden=!end;
  $('heading').textContent=help?'Как играть':end?(state.newRecord?'Новый рекорд!':'Для тебя'):'Пауза';
  $('again').textContent=help?'Играть':end?'Ещё раз':'Продолжить';
  $('back').hidden=help;
  modal.showModal();
  $('again').focus({preventScroll:true});
}
function begin(){
  state=freshRound();
  fx=[];damage=walk=jump=0;moving=false;
  change('play');
  resize();hud();
  chime([392,523.25,659.25,784],'triangle',.085);
}
function finish(){
  state.newRecord=state.score>record;
  if(state.newRecord){record=state.score;save('best',record)}
  $('total').textContent=state.score;
  $('best').textContent=record;
  $('message').textContent=nextNote(notes);
  save('notes',notes);
  change('end');
  chime(state.newRecord?[523,659,784,1047]:[784,659,587,523],'sine',.125);
}
function pause(){
  if(mode==='play')change('paused');
}
function resume(){
  if(mode==='paused')change('play');
}
$('play').onclick=begin;
$('pause').onclick=pause;
$('info').onclick=()=>{change('info');chime([587,784])};
$('again').onclick=()=>mode==='paused'?resume():begin();
$('back').onclick=()=>change('menu');
$('close').onclick=()=>mode==='paused'?resume():change('menu');
modal.addEventListener('cancel',e=>{ e.preventDefault();mode==='paused'?resume():change('menu') });
document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
window.addEventListener('blur',pause);
window.addEventListener('pagehide',pause);

const directions={ArrowLeft:-1,ArrowRight:1,KeyA:-1,KeyD:1};
function refreshKeys(){
  input.direction=steering?.dir || directions[[...keys].at(-1)] || 0;
  if(input.direction)input.target=null;
}
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey)return;
  const key=e.code;
  if(key==='KeyP'||(key==='Escape'&&mode==='play')){
    e.preventDefault();
    if(!e.repeat)mode==='play'?pause():resume();
    return;
  }
  if((key==='Enter'||key==='Space')&&!e.target.closest('button')){
    e.preventDefault();
    if(e.repeat)return;
    if(mode==='play')pause();
    else if(mode==='paused')resume();
    else begin();
  }
  if(mode!=='play'||!directions[key])return;
  e.preventDefault();
  keys.add(key);refreshKeys();
});
window.addEventListener('keyup',e=>{keys.delete(e.code);refreshKeys()});
function aim(e){
  if(mode!=='play'||steering||keys.size)return;
  if(pointer!==e.pointerId && !(e.pointerType==='mouse'&&pointer===null))return;
  input.target=clamp((e.clientX-layout.border)/layout.span,0,1);
}
field.addEventListener('pointerdown',e=>{
  if(mode!=='play'||!e.isPrimary)return;
  pointer=e.pointerId;
  field.setPointerCapture(e.pointerId);aim(e);
});
field.addEventListener('pointermove',aim);
field.addEventListener('lostpointercapture',e=>{if(pointer===e.pointerId)pointer=null});
for(const [id,dir] of [['left',-1],['right',1]]){
  const btn=$(id);
  btn.addEventListener('pointerdown',e=>{
    if(mode!=='play')return;
    btn.setPointerCapture(e.pointerId);
    steering={dir,id:e.pointerId,start:state.x};
    input.target=null;
    btn.classList.add('held');
    refreshKeys();
  });
  function release(e){
    btn.classList.remove('held');
    if(steering?.id!==e.pointerId)return;
    const start=steering.start;
    steering=null;refreshKeys();
    if(e.type==='pointerup'&&!keys.size&&Math.abs(state.x-start)<.1){
      input.target=clamp(start+dir*.1,0,1);
    }
  }
  btn.addEventListener('lostpointercapture',release);
  btn.addEventListener('pointercancel',release);
  btn.addEventListener('pointerup',release);
  btn.addEventListener('click',e=>{
    if(!e.detail&&mode==='play')input.target=clamp(state.x+dir*.15,0,1);
  });
}

function feedback(item,success){
  const gold=item.gold;
  const x=pixelX(item.x),y=layout.basket;
  const color=success?(gold?'#fff36b':'#fff3cf'):'#ffc0c1';
  fx.push({value:success?(gold?'+3':'+1'):'−1',age:0,x,y:y-layout.height*.45,color});
  if(!reduced.matches){
    for(let i=0;i<12;i++){
      const a=(Math.PI*2*i)/12;
      const v=layout.size*(1.05+Math.random()*1.65);
      fx.push({age:0,x,y,dx:Math.cos(a)*v,dy:Math.sin(a)*v-110,color:i%2===0?color:gold?'#ffac2f':'#ff4a85'});
    }
  }
  if(success){
    jump=.28;
    const hz=[523,587,659,784,880,1047][(state.combo-1)%6];
    chime(gold?[659,784,988,1318]:[hz,hz*1.5],'sine',.057);
  }else{
    damage=.32;
    if(state.lives)chime([294,220],'triangle');
  }
  hud();
}
function renderGirl(){
  const {width:w,height:h,floor}=layout;
  const x=Math.round(pixelX(state.x));
  const skip=reduced.matches?0:Math.round((Math.sin(jump*Math.PI/.28)*.047+(moving ? .022*Math.abs(Math.sin(walk)) : .008*Math.sin(state.time*3)))*h);
  const y=floor-h-skip;
  ctx.fillStyle='#4d233b65';
  ctx.fillRect(x-w*.32,floor-h*.012,w*.64,h*.035);
  ctx.fillRect(x-w*.23,floor-h*.023,w*.46,h*.056);
  if(!girl.naturalWidth)return;
  const left=x-Math.round(w/2);
  if(moving&&!reduced.matches){
    const split=Math.round(h*400/478);
    const stride=Math.round(h*.04*Math.sin(walk));
    // The boots step separately while the basket stays level.
    for(let i=0;i<2;i++){
      const step=i===0?stride:-stride;
      ctx.drawImage(girl,i*162,400,162,78,left+i*Math.floor(w/2)+Math.round(step*.28),y+split-Math.max(0,step),Math.ceil(w/2),h-split);
    }
    ctx.drawImage(girl,0,0,324,400,left,y,w,split+1);
  }else ctx.drawImage(girl,left,y,w,h);
}
function render(){
  const {w,h,size}=layout;
  ctx.clearRect(0,0,w,h);
  renderGirl();
  const sy=Math.round(size*.883);
  for(const item of state.items){
    const x=Math.round(pixelX(item.x)),y=Math.round(pixelY(item.t));
    const art=item.gold?golden:pink;
    if(!art.naturalWidth)continue;
    ctx.save();
    ctx.shadowColor=item.gold?'#ffdb37':'#fff6df';
    ctx.shadowBlur=size*.24;
    ctx.drawImage(art,x-size/2,y-sy/2,size,sy);
    ctx.restore();
    if(item.gold){
      ctx.fillStyle='#fffcbb';
      for(let i=0;i<3;i++){
        const a=i*2.094+(reduced.matches?0:state.time*3);
        const px=Math.round(x+Math.sin(a)*size*.65),py=Math.round(y+Math.cos(a)*size*.61);
        ctx.fillRect(px-5,py-1.5,10,3);ctx.fillRect(px-1.5,py-5,3,10);
      }
    }
  }
  for (const f of fx){
    const t=f.age;
    ctx.globalAlpha=clamp((.68-t)*4,0,1);
    ctx.fillStyle=f.color;
    if(f.value){
      ctx.font='700 '+Math.round(clamp(size*.74,20,37))+'px Pixel,monospace';
      ctx.lineWidth=5;ctx.strokeStyle='#622249';ctx.textAlign='center';
      const y=f.y-(reduced.matches?0:t*70);
      ctx.strokeText(f.value,f.x,y);ctx.fillText(f.value,f.x,y);
    }else{
      const d=Math.max(1,Math.round(size*.145*(1-t)));
      ctx.fillRect(f.x+f.dx*t,f.y+f.dy*t+156*t*t,d,d);
    }
  }
  ctx.globalAlpha=1;
  if(damage>0&&!reduced.matches){
    ctx.fillStyle='rgba(242,44,87,'+(damage*.47)+')';ctx.fillRect(0,0,w,h);
  }
}
function loop(now){
  if(mode!=='play')return;
  let dt=clamp((now-previous)/1000,0,.08);
  previous=now;
  const before=state.x;
  while(dt>0&&state.lives){
    const step=Math.min(dt,1/120);
    advance(state,step,input,layout.radius,feedback);
    dt-=step;
    jump=Math.max(0,jump-step);
    damage=Math.max(0,damage-step);
    for(const f of fx)f.age+=step;
  }
  if(fx.length)fx=fx.filter(f=>f.age<.69);
  moving=before!==state.x;
  if(moving)walk+=Math.min(1,Math.abs(before-state.x)*layout.span/layout.height*4);
  if(state.time>4.3&&!$('hint').hidden)$('hint').hidden=true;
  render();
  if(state.lives===0)finish();
  else frame=requestAnimationFrame(loop);
}

