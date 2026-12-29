// Run with Node and playwright-core installed, using Edge by default.
const {chromium}=require('playwright-core'),assert=require('node:assert/strict');
(async()=>{
const b=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'msedge'});
try{
const p=await b.newPage({viewport:{width:1280,height:720}});
// Observe Web Audio nodes without changing their routing or the system volume.
await p.addInitScript(()=>{
 window.probe={};
 const old=AudioNode.prototype.connect;
 AudioNode.prototype.connect=function(...args){
   const result=old.apply(this,args);
   if(this instanceof GainNode&&args[0] instanceof BiquadFilterNode&&args[0].frequency.value===3300)probe.hiss=this;
   if(this instanceof OscillatorNode)probe.whine=this;
   if(args[0]===this.context.destination){
     probe.meter=this.context.createAnalyser();old.call(this,probe.meter);
   }
   return result;
 };
});
const audio=()=>p.evaluate(()=>{
 const m=probe.meter;if(!m)return null;
 const a=new Float32Array(m.fftSize);m.getFloatTimeDomainData(a);
 return {hz:probe.whine.frequency.value,peak:Math.max(...a)};
});
const errors=[];
p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
p.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(0,180))});
const shot=async name=>{if(process.env.CAPTURE)await p.screenshot({path:process.env.CAPTURE+'/'+name+'.png'})};
const file=require('path').join(__dirname,'../flat-race/index.html');
await p.goto(require('url').pathToFileURL(file).href,{timeout:90000});
await p.waitForSelector('#play:enabled',{timeout:45000});
const wait=ms=>p.waitForTimeout(ms),press=k=>p.keyboard.press(k),read=()=>p.innerText('#telemetry');
const speed=()=>p.evaluate(()=>Number(document.querySelector('#speed').textContent));
await wait(1750);await shot('menu');await press('w');assert.equal(await speed(),0);
assert.equal(await audio(),null);await p.click('#dry');await wait(700);await shot('asphalt');
await p.click('#play');await wait(950);
assert.match(await p.innerText('#ignition'),/PRESS Q/);
await p.keyboard.down('w');await p.keyboard.down('Shift');await wait(450);
assert.equal(await speed(),0);assert.equal(await p.innerText('#charge'),'100%');
await p.keyboard.up('Shift');await p.keyboard.up('w');
await p.keyboard.down('q');await p.keyboard.down('q');await p.keyboard.up('q');await wait(1500);const idle=await audio();assert(idle.peak>0);console.log('idle',idle);
await press('F3');
await p.keyboard.down('c');await p.keyboard.down('c');await p.keyboard.up('c');
await p.waitForFunction(()=>document.querySelector('#telemetry').textContent.includes('COCKPIT'));
await press('F3');await shot('cockpit');
await press('c');await press('F3');
await p.waitForFunction(()=>document.querySelector('#telemetry').textContent.includes('CHASE'));
await press('F3');
for(const key of ['ShiftLeft','ShiftRight']){
  await p.keyboard.down('w');await p.keyboard.down(key);
  await p.waitForFunction(()=>document.querySelector('#injection').textContent==='ACTIVE',null,{timeout:4500});
  await wait(1350);assert(parseInt(await p.innerText('#charge'))<100);
  const boosted=await audio();assert(boosted.peak>0);console.log(key,boosted);
  assert(await p.evaluate(()=>probe.hiss.gain.value>.001));
  await shot('nitro');
  await p.keyboard.up(key);await p.keyboard.up('w');await wait(350);
  assert(await p.evaluate(()=>probe.hiss.gain.value<.005));
  assert.notEqual(await p.innerText('#injection'),'ACTIVE');await press('r');await press('q');await wait(1200);await wait(400);
}
await press('F3');await p.keyboard.down('w');
await p.waitForFunction(()=>+document.querySelector('#speed').innerText>=102,null,{timeout:22000});
// Both crossings should show an intermediate FOV before settling at 75 degrees.
async function expectSlowExtension(){
  await wait(650);
  assert.match(await read(),/Camera +[67]\.\d+ m (6[7-9]|7[0-3])\./);
  await wait(2050);
}
await expectSlowExtension();console.log('asphalt',await read());const rev=await audio();console.log('under power',rev);assert(rev.hz>idle.hz*2&&rev.peak>0);assert.match(await read(),/7\.\d+ m 7[45]/);
await press('F3');await shot('highway');await press('F3');
await p.keyboard.down('Space');await wait(730);console.log('lock',await read());assert.match(await read(),/Handbrake +ON/);assert.match(await read(),/6\.\d+ m 6[56]/);
await p.keyboard.up('Space');await expectSlowExtension();assert.match(await read(),/7\.\d+ m 7[45]/);
await p.keyboard.up('w');await p.keyboard.down('s');
await p.waitForFunction(()=>+document.querySelector('#speed').innerText<90);await p.keyboard.up('s');await wait(740);assert.match(await read(),/6\.\d+ m 6[56]/);
await press('Escape');await wait(300);const paused=await speed();await wait(500);assert.equal(paused,await speed());
await p.click('#play');await wait(350);await press('Escape');await p.click('#restart');await wait(480);assert.equal(await speed(),0);
await press('Escape');await p.click('#home');await wait(720);
await p.click('#snow');await p.selectOption('#timeOfDay','evening');await wait(1200);await shot('evening');
await p.selectOption('#timeOfDay','night');await wait(1200);await shot('night');
await p.click('#play');await wait(800);await press('q');await wait(1200);
if(!await p.isVisible('#telemetry'))await press('F3');
await p.keyboard.down('ArrowUp');await wait(4500);console.log('wet',await read());assert(await speed()>15);
await press('F3');await shot('wet');
await p.waitForFunction(()=>+document.querySelector('#speed').innerText>=100,null,{timeout:32000});await shot('wet100');
await press('F3');
await p.waitForFunction(()=>/Spray +[1-9]/.test(document.querySelector('#telemetry').textContent),null,{timeout:12500});
await wait(470);console.log('water',await read());await shot('water');await press('F3');
await wait(2230);await shot('approach');
await p.keyboard.up('ArrowUp');await press('r');await press('q');await wait(1200);await wait(350);await press('F3');
await p.keyboard.down('ArrowLeft');await wait(340);assert.match(await read(),/Steer +-1/);await p.keyboard.up('ArrowLeft');await wait(930);assert.match(await read(),/Rack +0\.00/);
await p.keyboard.down('d');await wait(390);assert.match(await read(),/Steer +1/);await p.evaluate(()=>window.dispatchEvent(new Event('blur')));await wait(910);assert.match(await read(),/Rack +0\.00/);await p.keyboard.up('d');
await p.evaluate(()=>window.dispatchEvent(new Event('focus')));
await p.keyboard.down('w');await wait(2000);await p.keyboard.down('d');await wait(215);await p.keyboard.up('d');await wait(1100);await p.keyboard.up('w');console.log('release driving',await read());assert.match(await read(),/Rack +0\.00/);
assert.equal(await p.evaluate(()=>document.querySelector('body>canvas').getContext('webgl2').getError()),0);
assert.deepEqual(errors,[]);console.log('Browser checks passed');
}finally{await b.close()}
})();
