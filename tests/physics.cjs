const fs=require('fs'),T=require('three'),assert=require('node:assert/strict');
const html=fs.readFileSync(require('path').join(__dirname,'../flat-race/index.html'),'utf8').replaceAll('\r','');
const code=html.slice(html.indexOf('const mass='),html.indexOf('function suspension('));
// Execute the game solver on a level test pad without a browser, obstacles or a spline.
// Only the track projection and surface inputs are replaced by test fixtures.
assert(code.includes('function physics('));
const prefix=`
const V=T.Vector3,tau=2*Math.PI;
const length=5000,scene={visible:true},trees=[],dense=[],loose=[],rocks=[],sunTrees={},woods={},born=new Float32Array(1);
const U={lakeOn:{value:0},gloss:{value:1},powder:{value:1},press:{value:0}},snowEnabled={value:0};
const mix=T.MathUtils.lerp,fade=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
let testOffset=0,distance=0,speed=0,steer=0,offset=0,shadowDirty,historyValid,ice=0,wet=0;
const wheels=[-1,1].flatMap(side=>[-1.44,1.44].map(z=>({side,z,radius:z<0?.369:.389})));
function frame(){return {p:new V(),f:new V(0,0,-1)}}
function roadGrade(){return 0}function lakeWeight(){return 0}function icePatch(){return ice}function waterAt(){return wet}
function clearTracks(){}function clearWater(){}
`;
const test=`
function init(v=0){
  resetVehicle();vehicle.engine="RUNNING";vehicle.rpm=820;ice=wet=0;U.powder.value=1;vehicle.vz=-v;speed=Math.abs(v);
  for(const w of wheels)w.omega=v/w.radius;
}
function go(t,g=0,b=0,r=0,hand=false){
  for(let i=0;i<Math.round(t/tick);i++)physics(tick,g,b,r,hand);
  assert(Number.isFinite(vehicle.yaw+vehicle.rate+speed));
}
const report=(label,...args)=>console.log(label,...args.map(x=>+x.toFixed(5)));
init();go(2,0,0,-1);assert.equal(speed,0);assert.equal(vehicle.yaw,0);assert(vehicle.rack<-.65);report('max left',vehicle.rack*180/Math.PI);
go(2,0,0,1);assert(vehicle.rack>.65);report('max right',vehicle.rack*180/Math.PI);
for(const v of [3,12,30]){init(v);go(.1,0,0,1);report('after 100ms v='+v,vehicle.rack*180/Math.PI,vehicle.rate)}
init(3);go(.65,0,0,1);let measured=-vehicle.vz*Math.cos(vehicle.yaw)+vehicle.vx*Math.sin(vehicle.yaw);measured/=vehicle.rate;
report('sharp radius measured / geometric',measured,wheelbase/Math.tan(vehicle.rack));
assert(vehicle.rate>0&&wheels[2].angle>wheels[0].angle);assert(Math.abs(measured*Math.tan(vehicle.rack)/wheelbase-1)<.04);go(.5);assert(Math.abs(vehicle.rack)<.01);report('rack release degrees',vehicle.rack*180/Math.PI);
init(-3);go(.55,0,0,1);report('reverse yaw',vehicle.rate);assert(vehicle.rate<0);
init(13);go(2,0,0,.14);assert(vehicle.yaw>.25&&vehicle.yaw<1);report('medium turn speed yaw',speed,vehicle.yaw);
init(30);go(.64,0,0,1);go(.64,0,0,-1);go(.86);assert(vehicle.x>1&&Math.abs(vehicle.yaw)<.1);report('lane change x yaw speed',vehicle.x,vehicle.yaw,speed);
init(8);go(.55,1,0,.22);assert(speed>8&&vehicle.rate>0);report('accelerating corner',speed,vehicle.rate);go(.45,0,2,.22);assert(speed<10&&vehicle.rate>0);report('braking corner',speed,vehicle.rate);
let lastSpeed=0;
for(const rain of [0,1]){
 init(12);U.powder.value=rain;go(.6,0,2);assert(speed>lastSpeed);lastSpeed=speed;
}
resetVehicle();assert.equal(vehicle.engine,'OFF');
for(let i=0;i<120;i++)physics(tick,1,0,0,false,true);
assert(speed===0&&vehicle.rpm===0&&vehicle.charge===1);
ignition();go(.6,1);assert(vehicle.rpm>1200&&speed===0);
go(.5,1);assert(vehicle.engine==='RUNNING');go(3,1);
const coasting=speed;ignition();go(.82,1);assert(speed>coasting*.8&&speed<coasting&&vehicle.rpm===0&&vehicle.torque===0);
go(3,0,1);assert(speed===0&&!vehicle.reverse);
ignition();go(1);assert.equal(vehicle.engine,'RUNNING');
for(const [metres,rain,surface,mu] of [[6.5,0,'gravel',.65],[7,0,'dirt',.56],[9,0,'grass',.54],[9,1,'grass',.3491]]){
 init(12);testOffset=metres;U.powder.value=rain;
 physics(tick,0,0,0);
 assert(wheels.every(w=>w.surface===surface&&Math.abs(w.mu-mu)<.001));
}
testOffset=0;
let expected;
for(const fps of [30,60,120,144]){
 init(8);let n=0,acc=0;
 for(let i=0;i<fps*3;i++){acc+=1/fps;while(acc+1e-10>=tick){physics(tick,n<120?1:0,0,n<150?.17:0);acc-=tick;n++}}
 const pose=[n,vehicle.x,vehicle.z,vehicle.yaw];
 assert.equal(n,360);if(expected)assert.deepEqual(pose,expected);expected=pose;
 report('fps '+fps,n,vehicle.x,vehicle.z,vehicle.yaw);
}
for(const surface of [0,1]){
 init();U.powder.value=surface;let hundred=0,peak=0;
 for(let i=1;i<=120*60;i++){physics(tick,1,0,0);if(!hundred&&speed>=100/3.6){hundred=i*tick;report('to100',surface,hundred,distance)}peak=Math.max(peak,speed)}
 assert(surface?hundred>5:hundred>=4.5&&hundred<=6);assert(peak*3.6>250&&peak*3.6<280);
 report('max',peak*3.6,vehicle.rpm,vehicle.gear)
}
for(const dir of [-1,1]){init(8);go(.4,0,0,dir);go(2);assert(vehicle.yaw*dir>.18&&Math.abs(vehicle.rate)<1e-4&&vehicle.rack===0&&Math.abs(vehicle.side)<.001);report('release yaw/rate/side/rack',vehicle.yaw,vehicle.rate,vehicle.side,vehicle.rack)}
init(14);go(.3,1,0,.42);go(.50,0,0,.44,true);assert(Math.abs(vehicle.drift)>.18&&Math.abs(wheels[1].omega)<.2&&wheels[0].omega>10);report('slide',vehicle.drift*57.3,vehicle.rate,speed);go(.55,0,0,-1);report('counter',vehicle.drift*57.3,vehicle.rate,speed);go(2);assert(Math.abs(vehicle.drift)<.01&&Math.abs(vehicle.rate)<.01&&speed>7);report('settled',vehicle.drift*57.3,vehicle.rate,speed)
// A centred rack alone is insufficient. Check residual slip under continuous power.
for(const rain of [0,1])for(const v of [12,16,19,22,25,35,55,70])for(const dir of [-1,1]){
 init(v);U.powder.value=rain;
 go(1,1,0,dir);
 const heading=vehicle.yaw;
 assert(heading*dir>.005);
 go(3,1);
 assert.equal(vehicle.rack,0);
 assert(Math.abs(vehicle.rate)<.005&&Math.abs(vehicle.side)<.05);
 assert(vehicle.yaw*dir>.005);
}
init();go(.8,0,1);assert(vehicle.reverse&&vehicle.forward<0);
init(20);go(.4,0,0,0,true);
assert(wheels[0].omega>30&&Math.abs(wheels[1].omega)<.1);
let reference;
for(const fps of [30,60,120,144]){
 init(42);U.powder.value=0;vehicle.gear=3;
 let n=0,acc=0;
 for(let frame=0;frame<fps*5;frame++){
  acc+=1/fps;
  while(acc+1e-10>=tick){
   physics(tick,1,0,n<80?.45:n<180?-.4:0,false,n<360);
   if(n===24)assert(vehicle.blend>.94);
   if(n===384)assert(vehicle.blend<.02);
   acc-=tick;n++;
  }
 }
 const run=[n,vehicle.x,vehicle.z,vehicle.yaw,vehicle.charge,speed];
 if(reference)assert.deepEqual(run,reference);
 reference=run;
}
init(40);physics(tick,0,0,0,false,true);assert.equal(vehicle.charge,1);
physics(tick,1,0,0,false,true);assert(vehicle.nitroActive);
physics(tick,0,0,0,false,true);assert(!vehicle.nitroActive);
// A two-tick keyboard tap should move the physical rack only a small amount.
init(140/3.6);U.powder.value=0;go(2*tick,0,0,1);
assert(vehicle.rack>0&&vehicle.rack*14*180/Math.PI<18);
init(200/3.6);U.powder.value=0;go(1,1,1);
assert(vehicle.braking&&vehicle.abs&&vehicle.torque===0);
assert(wheels.every(w=>w.temperature>20&&w.caliper>0&&Math.abs(w.spinSlip)<.17));
assert(wheels[0].temperature>wheels[1].temperature);
go(.25);assert(vehicle.service===0&&wheels.every(w=>w.caliper===0));
// Rolling starts isolate power gains above the launch traction limit.
function rolling(rain,boost,v=150){
 init(v/3.6);U.powder.value=rain;vehicle.gear=3;vehicle.gas=1;vehicle.rpm=5300;
 let peak=0;
 for(let n=0;n<600;n++){
  const old=speed;
  physics(tick,1,0,0,false,boost);
  peak=Math.max(peak,vehicle.extraKW);
  assert(Math.abs(speed-old)<.12&&vehicle.util<=1.000001);
 }
 report('rolling: rain boost km/h kW',rain,+boost,speed*3.6,peak);
 assert(boost?peak>120&&peak<=145.001:peak===0);
 return speed;
}
for(const rain of [0,1]){
 const normal=rolling(rain,false);
 assert(rolling(rain,true)>normal);
}
for(let n=0;n<120;n++)physics(tick,1,0,0,false,true);
assert(vehicle.emptyLock&&!vehicle.nitroActive&&vehicle.charge===0);
for(let n=0;n<480;n++)physics(tick,1,0,0,false,true);
assert(!vehicle.nitroActive&&Math.abs(vehicle.charge-2/15)<.002);
go(13.1);assert.equal(vehicle.charge,1);
physics(tick,1,0,0,false,true);assert(vehicle.nitroActive);
physics(tick,1,1,0,false,true);assert(vehicle.braking&&!vehicle.extraNm&&!vehicle.nitroActive);
physics(tick,1,0,0,true,true);assert(vehicle.hand&&!vehicle.extraNm&&!vehicle.nitroActive);
for(const rain of [0,1])for(const kmh of [80,100,120,140,160,180,200,220]){
 init(kmh/3.6);U.powder.value=rain;
 for(let i=0;i<480;i++){
  physics(tick,1,0,1,false,true);
  assert(Math.abs(vehicle.drift)<.22&&vehicle.util<1.00001,'unstable '+rain+' '+kmh+' '+vehicle.drift);
 }
 assert(vehicle.rate>0&&Number.isFinite(vehicle.pathRadius));
 go(.55,0,1,-1);go(3);
 assert(Math.abs(vehicle.rate)<.01&&vehicle.rack===0);
}
for(const rain of [0,1])for(const dir of [-1,1]){
 init(16);U.powder.value=rain;
 for(let n=0;n<36;n++)physics(tick,1,0,.52*dir,false,true);
 go(.67,1,0,.6*dir,true);
 assert(vehicle.sliding&&Math.abs(wheels[1].spinSlip+1)<.02&&!vehicle.nitroActive);
 report('entry',rain,dir,vehicle.drift*57.3,+vehicle.sliding,wheels[1].spinSlip,speed);
 go(.44,1,0,-dir);
 assert(vehicle.rack*dir<0&&vehicle.sliding&&Math.abs(vehicle.drift)>.34);
 report('counter',vehicle.drift*57.3,vehicle.rate,speed);
 go(3);
 assert(!vehicle.sliding&&Math.abs(vehicle.drift)<.01&&Math.abs(vehicle.rate)<.01);
 physics(tick,1,0,0,false,true);assert(vehicle.nitroActive);
 report('recover',vehicle.drift*57.3,vehicle.rate,speed);
}
init(52);obstacle(0,-10,.28,scene);go(.45);report('52m/s impact',vehicle.z,speed);assert(vehicle.z>-8&&speed<.05);
`;
new Function('T','assert',prefix+code.replace(/function surfaceAt[\s\S]*?(?=function contactHeight)/,'function surfaceAt(x,z){return {s:testOffset+x*.001,d:-z,m:-z,rx:1,rz:0}}\n')+test)(T,assert);
// Measure the same periodic spline used by the terrain, navigation and tire contacts.
{
 const V=T.Vector3;
 const layout=html.slice(html.indexOf('const passes='),html.indexOf('function hash('));
 const {length,frame,samples}=new Function('T','V',layout+';return {length,frame,samples}')(T,V);
 const curvature=samples.slice(0,-1).map(({f},i)=>f.angleTo(samples[i+1].f)*1200/length);
 const straight=curvature.filter(k=>k<.002).length/1200;
 console.log('Course metres, straight fraction, min radius, start tangent',length,straight,1/Math.max(...curvature),frame(0).f);
 assert(frame(0).f.angleTo(frame(320).f)<.001);
 assert(straight>.45&&straight<.61);
 assert(1/Math.max(...curvature)>16);
}
