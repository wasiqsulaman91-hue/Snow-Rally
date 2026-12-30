// Run the real circuit and physics without WebGL. An automated driver
// supplies the seventh set of inputs for reproducible full-race testing.
const fs=require('fs'),T=require('three'),assert=require('node:assert/strict');
const html=fs.readFileSync('flat-race/index.html','utf8').replaceAll('\r','');
const code=html.slice(html.indexOf('const mass='),html.indexOf('function suspension('));
const prefix=`
const V=T.Vector3,tau=2*Math.PI;
const scene={visible:true},trees=[],dense=[],loose=[],rocks=[],sunTrees={},woods={},born=new Float32Array(1);
const U={lakeOn:{value:0},gloss:{value:1},powder:{value:0},press:{value:0}},snowEnabled={value:1};
const mix=T.MathUtils.lerp,fade=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
let distance=0,speed=0,steer=0,offset=0,shadowDirty,historyValid;
const wheels=[-1,1].flatMap(side=>[-1.44,1.44].map(z=>({side,z,radius:z<0?.369:.389})));
${html.slice(html.indexOf('const passes='),html.indexOf('function hash('))}
${html.match(/function roadGrade.*$/m)[0]}
function lakeWeight(){return 0}function icePatch(){return 0}function waterAt(){return 0}
function clearTracks(){}function clearWater(){}
`;
const test=`
for(const c of fleet.filter(x=>x.asset!==undefined)){
  spec=c;resetVehicle();racing=false;grid();ignition();
  for(let i=0;i<700;i++)physics(tick,1,0,0,false,true);
  assert(speed>10&&Number.isFinite(speed)&&vehicle.nitroActive,c.name);
  if(!c.cyl)assert(vehicle.gear===1&&vehicle.shifts===0);
  const v=speed;for(let i=0;i<60;i++)physics(tick,1,1,.35,false,true);
  assert(!vehicle.nitroActive&&speed<v&&vehicle.rate>0,c.name);
  racing=true;resetVehicle();grid();assert.equal(field.length,7);
  compete(1,0,0,false,false);assert.equal(countdown,3);
  const p=field[0];p.d=length*.55;score(p);assert.equal(p.gate,1);
}
console.log('Drive, boost, trail braking and grid initialization',selectable.length);
spec=fleet[0];
for(const wet of [0,1]){
 U.powder.value=wet;resetVehicle();racing=true;raceLaps=wet?1:3;grid();ignition();
 let peak=0,off=0,passes=0;
 for(let j=0;j<47000&&!finished;j++){
   const order=ranking.map(a=>a.i).join('');
   compete(0,0,0,false,false,true);
   if(order!==ranking.map(a=>a.i).join(''))passes++;
   for(const a of field){peak=Math.max(peak,Math.abs(a.lane));if(Math.abs(a.lane)>6.1)off++}
 }
 console.log('Wet, laps, max offset, off-track ticks, order changes, finish times',wet,raceLaps,peak,off,passes,ranking.map(a=>a.i+'='+a.finish.toFixed(2)).join(' '));
 assert(finished&&ranking.every((a,i)=>a.gate===raceLaps*8+1&&(!i||a.finish>=ranking[i-1].finish)));
}
`;
new Function("T","assert",prefix+code+test)(T,assert);
