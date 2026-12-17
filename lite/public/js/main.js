import RAPIER from '@dimforge/rapier3d-compat';
import {finish} from './finish.js';
import {T,night,time} from './kit.js';
import {atmosphere} from './sky.js';
import {buildCity} from './buildings.js';
import {streets} from './street.js';
import {courier,Chase} from './rider.js';
import {landmarks} from './landmarks.js';
import {motion} from './motion.js';
import {guide} from './guide.js';

import {preload} from './assets.js';
globalThis.RAPIER=RAPIER;
const $=id=>document.getElementById(id),params=new URLSearchParams(location.search);
const scene=new T.Scene(),cam=new T.PerspectiveCamera(57,1,.21,2100);
const renderer=new T.WebGLRenderer({canvas:$('view'),antialias:false,powerPreference:'high-performance'});
renderer.debug.onShaderError=(gl,program,vs,fs)=>{
  throw Error([gl.getProgramInfoLog(program),gl.getShaderInfoLog(vs),gl.getShaderInfoLog(fs)].join(' '));
};
renderer.toneMappingExposure=.92;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;
let fx;
function resize(){
  if(params.has('1440')){
    renderer.setPixelRatio(1);renderer.setSize(2560,1440,false);
    const scale=Math.min(innerWidth/2560,innerHeight/1440);
    Object.assign(renderer.domElement.style,{width:(2560*scale)+'px',height:(1440*scale)+'px',margin:'auto'});
    cam.aspect=16/9;cam.updateProjectionMatrix();
    return;
  }
  const ratio=Math.min(devicePixelRatio,Math.sqrt(3686400/(innerWidth*innerHeight)));
  renderer.setPixelRatio(ratio);renderer.setSize(innerWidth,innerHeight,false);
  cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix();
}
resize();addEventListener('resize',()=>{resize();fx?.resize()});
const json=async n=>{const r=await fetch('data/'+n+'.json');if(!r.ok)throw Error(n+' yüklenemedi');return r.json()};
const [mapData,detail]=await Promise.all([json('izmir'),json('izmir_detay'),preload(k=>{
  $('progress').textContent='Kordon yükleniyor · %'+Math.round(k*90);
  $('meter').value=k*.9;
}),RAPIER.init()]);
const g=prepare(mapData,detail);
$('progress').textContent='Sokaklar hazırlanıyor';$('meter').value=.96;
await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
const sky=atmosphere(scene,g,renderer),city=buildCity(scene,g),roads=streets(scene,g),icons=landmarks(scene,g);
const traffic=motion(scene,g,roads.promenade),bike=courier(scene),ui=guide(scene,g);
fx=finish(renderer,scene,cam);
let a,chase,last,start,frames=0,fps=0,runStart,totalFrames=0,slowest=Infinity,dark=params.has('night')?1:0;
let sightseeing=-1,arrival=0;
const keys=new Set(),fingers=new Map(),sheet=$('summary');
night.value=dark;
let accumulator=0;
// Touch keeps its own pointers so one finger can release without dropping the
// keyboard, while focus loss clears both before the next drive step reads them.
function driveOn(code){
  if(keys.has(code))return true;
  for(const held of fingers.values())if(held===code)return true;
  return false;
}
function paintTouch(){
  for(const button of $('touch').querySelectorAll('button')){
    const on=[...fingers.values()].includes(button.dataset.key);
    button.classList.toggle('on',on);
    button.setAttribute('aria-pressed',String(on));
  }
}
function releaseFingers(){fingers.clear();paintTouch()}
function releaseHeld(){keys.clear();releaseFingers()}
function begin(demo){
  accumulator=0;
  sheet.close();releaseHeld();a?.physics.free();a=new Ride(g,demo);chase=new Chase(cam,g,a);
  last=start=performance.now();frames=0;totalFrames=0;runStart=0;slowest=Infinity;
}
function tour(index){
  releaseHeld();sightseeing=index;arrival=time.value;
  $('hud').hidden=index>=0;$('tour').hidden=index<0;
  if(index>=0)$('landmark').textContent=icons.views[index].name;
  else {chase=new Chase(cam,g,a);start=performance.now();frames=totalFrames=runStart=0;slowest=Infinity}
}
function pilot(){
  releaseHeld();a.demo=false;a.auto=!a.auto;a.started=true;a.intent=0;
}
function summary(){
  sheet.querySelector('h2').textContent=a.paused?'Vardiya duraklatıldı':a.demo?'Demo tamamlandı':'Vardiya özeti';
  sheet.querySelector('p').textContent=a.count+' teslimat · '+a.cash+' ₺ · '+Math.round(a.metres)+' m'+
    (a.fines?' · Ceza '+a.fines+' ₺':'')+(a.bonus?' · Bonus '+a.bonus+' ₺':'');
  if(a.demo&&a.complete&&a.parcel?.delivery)sheet.querySelector('p').textContent+=' · Son teslimat +'+a.parcel.fee+' TL';
  $('again').textContent=a.paused?'Devam et':'Yeni vardiya';
  if(params.has('stats')&&!a.paused)sheet.querySelector('p').textContent+=$('fps').textContent;
  sheet.showModal();
}
function pause(){
  if(a.ended)return;
  releaseHeld();a.paused=!a.paused;
  if(a.paused)summary();else{sheet.close();last=performance.now()}
}
sheet.oncancel=e=>{e.preventDefault();if(a.paused)pause()};
$('again').onclick=()=>a.paused?pause():begin(false);
$('demo').onclick=()=>begin(true);$('auto').onclick=pilot;
const bindings={ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD',ShiftLeft:'Shift',ShiftRight:'Shift'};
addEventListener('keydown',e=>{
  const key=bindings[e.code]||e.code;
  if(e.metaKey||e.ctrlKey||e.repeat)return;
  if(!a.ended&&!a.paused&&key==='KeyG'){
    tour(sightseeing+1<icons.views.length?sightseeing+1:-1);return;
  }
  if(sightseeing>=0){
    if(key==='KeyT')dark=1-dark;
    if(key==='KeyH')$('tour').hidden=!$('tour').hidden;
    if(['Escape','KeyC','Space','KeyW'].includes(key))tour(-1);
    return;
  }
  if(key==='KeyP'||key==='Escape'){e.preventDefault();pause();return}
  if(a.ended||a.paused)return;
  if(key==='KeyT')dark=1-dark;
  if(key==='KeyC')chase.mode=(chase.mode+1)%3;
  if(key==='KeyM')$('mapbox').hidden=!$('mapbox').hidden;
  if(key==='KeyH')$('hud').hidden=!$('hud').hidden;
  if(key==='Space'){e.preventDefault();pilot()}
  if(['KeyW','KeyA','KeyS','KeyD','Shift'].includes(key)){
    e.preventDefault();a.auto=a.demo=false;keys.add(key);

  }
});
addEventListener('keyup',e=>keys.delete(bindings[e.code]||e.code));
addEventListener('blur',releaseHeld);
document.addEventListener('visibilitychange',()=>{if(document.hidden)releaseHeld()});
const pad=$('touch');
pad.addEventListener('pointerdown',e=>{
  const button=e.target.closest?.('button');
  if(!button||!pad.contains(button)||!a||a.ended||a.paused||sightseeing>=0)return;
  if(e.pointerType==='mouse'&&e.button!==0)return;
  e.preventDefault();
  try{button.setPointerCapture(e.pointerId)}catch{}
  a.auto=a.demo=false;
  fingers.set(e.pointerId,button.dataset.key);
  paintTouch();
},{passive:false});
function endFinger(e){
  if(!fingers.has(e.pointerId))return;
  fingers.delete(e.pointerId);paintTouch();
}
addEventListener('pointerup',endFinger);
addEventListener('pointercancel',endFinger);
addEventListener('touchcancel',releaseFingers);
pad.addEventListener('contextmenu',e=>e.preventDefault());

function frame(now){
  if(window.ilkKare&&!window.ilkSunum)window.ilkSunum=performance.now();
  const dt=clamp((now-last)/1000,0,.15);last=now;
  // Keep shadow work near the player. Do not update a static depth map at display refresh.
  renderer.shadowMap.autoUpdate=false;
  if(!renderer.shadowMap.last||now-renderer.shadowMap.last>31){
    renderer.shadowMap.needsUpdate=true;renderer.shadowMap.last=now;
  }
  if(!a.paused&&!a.ended){
    time.value+=dt;night.value+=clamp(dark-night.value,-dt*.6,dt*.6);
    if(sightseeing>=0){
      const p=icons.views[sightseeing],angle=p.angle+Math.sin((time.value-arrival)*.21)*(p.arc??.32);
      if(p.fixed){
        cam.position.set(p.x,p.height,p.y);cam.fov=58.8;
        cam.lookAt(p.x+Math.cos(p.angle),p.height-.139,p.y+Math.sin(p.angle));cam.updateProjectionMatrix();
      }else{
        cam.position.set(p.x+p.distance*Math.sin(angle),p.height,p.y+p.distance*Math.cos(angle));
        cam.fov=p.name==='Alsancak Garı'?61:54;cam.updateProjectionMatrix();cam.lookAt(p.x,p.target,p.y);
      }
      city(p);roads.update(p,a.traffic.clock,cam);icons(p);
      a.traffic.update(dt,p);traffic({...a,position:p,sightseeing:true},time.value,cam);sky(cam,p);
      fx.draw(0,dt);
      if(!window.ilkKare)window.ilkKare=performance.now();
      $('loading').hidden=true;requestAnimationFrame(frame);return;
    }
    const drift=keys.has('Shift'),brake=driveOn('KeyS');
    accumulator+=dt;
    for(;accumulator>=1/60;accumulator-=1/60)a.update(1/60,driveOn('KeyW'),brake,drift,Number(driveOn('KeyD'))-Number(driveOn('KeyA')));
    chase.update(a,dt,time.value);
    city(a.position);roads.update(a.position,a.traffic.clock,cam);icons(a.position);
    traffic(a,time.value,cam);sky(cam,a.position);bike(a,dt,drift,brake);
    ui(a,cam,time.value);
    fx.draw(a.speed,dt);
    if(!window.ilkKare)window.ilkKare=performance.now();
    $('loading').hidden=true;
    frames++;
    if(!runStart){runStart=start=now;frames=0}else totalFrames++;
    if(now-start>=1000){
      fps=Number((frames*1000/(now-start)).toFixed(2));start=now;frames=0;
      slowest=Math.min(slowest,fps);
      if(params.has('stats'))$('fps').textContent=' · '+fps+' fps · '+renderer.domElement.width+'×'+renderer.domElement.height+' · '+'ort. '+(totalFrames*1000/(now-runStart)).toFixed(1)+' · en düşük 1 sn '+slowest+' · açılış '+((window.ilkSunum||window.ilkKare)/1000).toFixed(2)+' sn';
    }
    if(a.ended)summary();
  }
  requestAnimationFrame(frame);
}
begin(params.get('demo')==='1');
const view=params.get('view');
if(view){
  const i=icons.views.findIndex(p=>p.name.toLocaleLowerCase('tr').includes(view));
  if(i>=0){tour(i);$('tour').hidden=true}
}
if(params.has('stats'))globalThis.kurye={
  get ride(){return a},begin,night,get chase(){return chase},renderer,scene,cam,g,icons,tour,
  // Capture synchronously while WebGL's back buffer still holds the frame.
  capture(eye,look,rider=false,fov=56){
    const p={x:eye[0],y:eye[2]};
    cam.position.set(...eye);cam.fov=fov;cam.lookAt(...look);cam.updateProjectionMatrix();
    const focus=rider?a:{...a,sightseeing:true,position:p};
    if(!rider)a.traffic.update(0,p);
    city(p);roads.update(p,a.traffic.clock,cam);icons(p);traffic(focus,time.value,cam);
    sky(cam,p);
    bike(rider?a:{...a,position:{x:0,y:-5000}},1/60,false,false);
    renderer.shadowMap.needsUpdate=true;
    fx.draw(0,1/60);
    return renderer.domElement.toDataURL('image/png');
  },
  advance(seconds){for(let n=0;n<Math.round(seconds*60)&&!a.ended;n++)a.update(1/60)},
  get fps(){return fps}
};
if(!params.has('stats')||!params.has('still'))requestAnimationFrame(frame);
