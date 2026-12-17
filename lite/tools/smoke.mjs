import backgroundChrome from '../../Browser/arka-plan.cjs';
// Sunucuyu önce python3 tools/serve.py --gzip ile başlat.
import assert from 'node:assert/strict';
import {createRequire} from 'node:module';
const {chromium}=createRequire(import.meta.url)(process.env.PW||'playwright-core');

const drive=process.argv.includes('--drive');
const metal=process.platform==='darwin';
const browser=await chromium.launch(backgroundChrome({
  executablePath:process.env.CHROME_PATH,
  args:metal?['--use-angle=metal','--disable-breakpad','--disable-crashpad']:
    ['--use-angle=swiftshader','--enable-unsafe-swiftshader']
}));
// Telefon görünümünde gaz, fren ve dönüş. İki parmak aynı anda basılı kalır.
async function touchDrive(browser){
  const context=await browser.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
  const phone=await context.newPage();
  const errors=[];
  phone.on('pageerror',e=>errors.push('touch '+e.message));
  phone.on('console',m=>{if(m.type()==='error')errors.push('touch '+m.text())});
  const session=await context.newCDPSession(phone);
  const center=async key=>{
    const box=await phone.locator(`#touch button[data-key="${key}"]`).boundingBox();
    assert(box,key);
    return {x:box.x+box.width/2,y:box.y+box.height/2};
  };
  const mark=(p,id)=>({x:p.x,y:p.y,id,radiusX:8,radiusY:8,force:1});
  const fingers=(type,points)=>session.send('Input.dispatchTouchEvent',{type,touchPoints:points});
  try{
    await phone.goto('http://127.0.0.1:'+Number(process.env.TRA_LITE_PORT||8764)+'/?stats=1');
    await phone.waitForFunction(()=>window.ilkSunum,null,{timeout:120000});
    assert.equal(await phone.locator('#touch').evaluate(el=>getComputedStyle(el).display),'block');
    assert.deepEqual((await phone.locator('#touch button').allTextContents()).map(t=>t.trim()),['Sol','Sağ','Fren','Gaz']);
    const overlap=await phone.evaluate(()=>{
      const hit=(a,b)=>a.width>0&&b.width>0&&a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top;
      const controls=[...document.querySelectorAll('#touch button')].map(el=>el.getBoundingClientRect());
      const hud=['nav','mapbox','drive','auto'].map(id=>document.getElementById(id).getBoundingClientRect());
      hud.push(document.querySelector('aside').getBoundingClientRect(),document.querySelector('footer').getBoundingClientRect());
      return controls.some(c=>hud.some(h=>hit(c,h)));
    });
    assert.equal(overlap,false);
    const wait=fn=>phone.waitForFunction(fn,null,{timeout:20000});
    const brake=await center('KeyS'),gas=await center('KeyW'),right=await center('KeyD');
    await fingers('touchStart',[mark(brake,1)]);
    await wait(()=>kurye.ride.reverse>0);
    await fingers('touchEnd',[]);
    await wait(()=>kurye.ride.reverse===0);
    await fingers('touchStart',[mark(gas,1)]);
    await wait(()=>kurye.ride.speed>0);
    await fingers('touchStart',[mark(gas,1),mark(right,2)]);
    await wait(()=>kurye.ride.speed>0&&kurye.ride.steering>0.25);
    assert.equal(await phone.locator('#touch button.on').count(),2);
    await phone.evaluate(()=>dispatchEvent(new Event('blur')));
    assert.equal(await phone.locator('#touch button.on').count(),0);
    await wait(()=>kurye.ride.steering<0.12);
    await fingers('touchEnd',[]);
    await fingers('touchStart',[mark(right,1)]);
    await wait(()=>kurye.ride.steering>0.25);
    await fingers('touchCancel',[]);
    assert.equal(await phone.locator('#touch button.on').count(),0);
    await wait(()=>kurye.ride.steering<0.12);
    await fingers('touchStart',[mark(right,1)]);
    await wait(()=>kurye.ride.steering>0.25);
    await phone.evaluate(()=>{
      Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});
      document.dispatchEvent(new Event('visibilitychange'));
    });
    assert.equal(await phone.locator('#touch button.on').count(),0);
    await wait(()=>kurye.ride.steering<0.12);
    await fingers('touchEnd',[]);
    await phone.keyboard.down('d');
    await wait(()=>kurye.ride.auto===false&&kurye.ride.steering>0.25);
    await phone.keyboard.up('d');
    await wait(()=>kurye.ride.steering<0.12);
    assert.deepEqual(errors,[]);
    console.log({touch:true});
  }finally{
    await context.close();
  }
}
try{
  const page=await browser.newPage({viewport:drive?{width:2560,height:1440}:{width:640,height:360}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if(!r.ok())errors.push([r.status(),r.url()])});
  page.on('console',m=>{
    if(m.type()==='error')errors.push(m.text());
    if(m.type()==='warning')console.warn(m.text().slice(0,180));
  });
  await page.addInitScript(()=>{
    window.notes=[];
    window.labels=[];
    const start=OscillatorNode.prototype.start;
    OscillatorNode.prototype.start=function(...args){
      notes.push(this.frequency.value);
      return start.apply(this,args);
    };
    const draw=CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.fillText=function(...args){
      // Tabela atlasları, tenteler ve taksi levhası. Glif testinin yazılarını sayma.
      if([116,483,484,593].includes(args[3]))labels.push(args[0]);
      return draw.apply(this,args);
    };
  });
  await page.goto('http://127.0.0.1:'+Number(process.env.TRA_LITE_PORT||8764)+'/?stats=1&demo=1'+(drive?'&1440':''));
  await page.waitForFunction(()=>window.ilkSunum,
    null,{timeout:120000});
  await page.mouse.click(10,110);
  const metrics=await page.evaluate(()=>{
    const gl=kurye.renderer.getContext(),ext=gl.getExtension('WEBGL_debug_renderer_info');
    const entries=['navigation','resource'].flatMap(k=>performance.getEntriesByType(k))
      .filter(e=>e.name.startsWith(location.origin));
    const total=key=>entries.reduce((sum,e)=>sum+e[key],0);
    return {renderer:ext&&gl.getParameter(ext.UNMASKED_RENDERER_WEBGL),
      size:[gl.drawingBufferWidth,gl.drawingBufferHeight],requests:entries.length,
      encoded:total('encodedBodySize'),decoded:total('decodedBodySize'),gl:gl.getError()};
  });
  console.log(metrics);
  assert.equal(metrics.gl,0);
  assert(await page.getByText('© OpenStreetMap katkıda bulunanları').isVisible());
  assert.equal(await page.locator('#touch').evaluate(el=>getComputedStyle(el).display),'none');
  if(drive){
    const run=await page.evaluate(()=>new Promise(resolve=>{
      const start=performance.now(),a=kurye.ride,pack=kurye.scene.getObjectByName('paket');
      let frames=0,prev,minute;
      const events=[];
      function step(){
        const elapsed=performance.now()-start;
        if(a.parcel!==prev){
          prev=a.parcel;
          events.push([a.elapsed,pack.visible,notes.length,document.querySelector('#target').textContent,a.parcel.delivery]);
        }
        frames++;
        if(!minute&&elapsed>=60000){
          minute={elapsed,frames,fps:frames*1000/elapsed,hud:document.querySelector('#fps').textContent};
        }
        if(a.ended||elapsed>230000){
          resolve({minute,events,notes,seconds:a.elapsed,metres:a.metres,count:a.count,cash:a.cash,
            fines:a.fines,bonus:a.bonus,yields:a.yields,fees:a.orders.reduce((sum,o)=>sum+o.fee,0),hit:a.lastHit||null});
        }else requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }));
    console.log(run);
    assert(run.minute);
    assert.equal(run.count,3);
    // Three fees, three clean delivery bonuses, 10 TL for each walker waited for. No fine.
    assert.equal(run.fines,0);assert.equal(run.hit,null);
    assert.equal(run.cash,run.fees+90+10*run.yields);
    // The box is visible after a pickup and hidden after a delivery.
    // A pickup plays two notes, a delivery three.
    assert.equal(run.events.filter(e=>e[4]).length,3);assert.equal(run.events.length,6);
    assert.deepEqual(run.events.map(e=>e[1]),run.events.map(e=>!e[4]));
    let played=0;
    assert.deepEqual(run.events.map(e=>e[2]),run.events.map(e=>played+=e[4]?3:2));
    assert.equal(new Set(run.events.map(e=>e[3])).size,6);
    // Manual throttle through a red light: the fine reaches the HUD.
    const fine=await page.evaluate(()=>{
      kurye.begin(false);
      const a=kurye.ride,arm=kurye.g.arms.filter(k=>k.junction.arms.length===1&&k.edge.road.tekyon&&k.at>16)
        .sort((p,q)=>q.half-p.half)[0];
      a.traffic.cars=a.traffic.local=[];
      // Late in the red phase, after the zebra walker has crossed.
      a.position={x:arm.x-arm.ux*9,y:arm.y-arm.uy*9};a.angle=arm.edge.angle;a.speed=10;
      a.traffic.clock=(26.8-arm.phase+56)%28;
      for(let i=0;i<110;i++)a.update(1/60,true,false);
      return {cash:a.cash,fines:a.fines,arms:kurye.g.arms.length,faces:kurye.g.signals.every(t=>t.faces.length>0)};
    });
    await page.waitForTimeout(400);
    console.log(fine,await page.locator('#notice').textContent(),await page.locator('#cash').textContent());
    assert.equal(fine.fines,90);assert.equal(fine.cash,-90);assert(fine.faces&&fine.arms>=60);
    assert.equal(await page.locator('#notice').textContent(),'Kırmızı ışık ihlali - 90 TL ceza');
    assert.equal(await page.locator('#cash').textContent(),fine.cash+' ₺');
    await page.evaluate(()=>kurye.begin(false));
    await page.keyboard.press('t');
    await page.waitForFunction(()=>kurye.night.value===1);
    await page.keyboard.press('t');
    await page.waitForFunction(()=>kurye.night.value===0);
    await page.evaluate(()=>kurye.tour(kurye.icons.views.findIndex(v=>v.name==='Cumhuriyet Meydanı')));
    await page.waitForTimeout(650);
    assert(await page.getByText('Cumhuriyet Meydanı',{exact:true}).isVisible());
    if(process.env.SQUARE_PNG)await page.screenshot({path:process.env.SQUARE_PNG});
  }
  const layout=await page.evaluate(async()=>{
    const {g}=kurye;
    const all=grid=>[...new Set([...grid.cells.values()].flat())];
    const props=all(g.props),cars=all(g.parked);
    const counts={},gaps={};
    for(const t of props){
      counts[t.type]=(counts[t.type]||0)+1;
      gaps[t.type]=Math.min(gaps[t.type]??Infinity,g.margin(t));
    }
    const overlap=cars.filter(c=>[...g.props.query(nearby(c,4))].some(q=>{
      if(!['tree','palm'].includes(q.type))return false;
      const dx=q.x-c.x,dz=q.y-c.y,u=Math.cos(c.yaw),v=Math.sin(c.yaw);
      return Math.hypot(Math.max(0,Math.abs(u*dx+v*dz)-c.len/2),
        Math.max(0,Math.abs(u*dz-v*dx)-c.w/2))<q.radius;
    }));
    const {font}=await import('/js/signs.js');
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    function glyph(letter){
      ctx.clearRect(0,0,300,150);
      ctx.font='bold 40px '+font;
      ctx.fillText(letter,5,55);
      return canvas.toDataURL();
    }
    const turkish=[...'ÇĞİÖŞÜı'].every((letter,i)=>
      glyph(letter)!==glyph('CGIOSUi'[i])&&glyph(letter)!==glyph('\ufffd'));
    return {counts,gaps,parked:cars.length,overlap:overlap.length,tables:g.tables,turkish,
      labels:labels.length,clear:g.clear({x:-311,y:-210.2},{x:-302,y:-210.2}),
      gl:kurye.renderer.getContext().getError(),speed:kurye.ride.speed};
  });
  console.log(layout);
  assert(layout.clear&&layout.turkish);
  assert.equal(layout.gl,0);
  assert.equal(layout.overlap,0);
  // Counts follow the map data of 16 December 2026 (wide İzmir box).
  assert.equal(layout.parked,243);
  assert.equal(layout.counts.signal,71);
  assert.equal(layout.counts.terrace,535);
  assert.equal(layout.tables.coast,252);
  assert.equal(layout.tables.mall,107);
  assert.equal(layout.labels,498);
  assert(Object.values(layout.gaps).every(n=>n>0));
  if(!drive)assert(layout.speed>0);
  assert.deepEqual(errors,[]);
  await page.close();
  await touchDrive(browser);
}finally{
  await browser.close();
}
