const fs=require('fs'),T=require('three'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2],'utf8').replaceAll('\r','');
const code=html.slice(html.indexOf('const mass='),html.indexOf('function suspension('));
// Execute the game solver on a level test pad without a browser, obstacles or a spline.
// Disconnect drive torque and normalize speed each step without changing travel direction.
assert(code.includes('function physics('));
const prefix=`
const V=T.Vector3,tau=2*Math.PI;
const length=5000,scene={visible:true},trees=[],dense=[],loose=[],rocks=[],sunTrees={},woods={},born=new Float32Array(1);
const U={lakeOn:{value:0},gloss:{value:1},powder:{value:1},press:{value:0}},snowEnabled={value:0};
const mix=T.MathUtils.lerp,fade=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
let distance=0,speed=0,steer=0,offset=0,shadowDirty,historyValid,ice=0,wet=0;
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
if(typeof sport!=="undefined")sport=${process.argv.includes("--sport")};
for(const rain of [0,1])for(const k of [40,60,80,100,120,140,160,180,200,220,250]){
 const v=k/3.6;init(v);U.powder.value=rain;vehicle.grip=rain?.5:1.02;let d=0,entry,yaw,start,heading,path,peak=0,response=0,lat=0;
 for(let j=1;j<=480;j++){
 const b=vehicle;
 const gain=v/speed;b.vx*=gain;b.vz*=gain;
 physics(tick,0,0,1);d+=speed*tick;
 if(!response&&b.ay>.981)response=j*tick;if(j>360)lat+=b.ay/120;peak=Math.max(peak,Math.abs(b.drift));
 if(j===60){entry=d/(b.yaw+b.drift);yaw=b.yaw*2}
 if(j===360){start=b.yaw;heading=b.yaw+b.drift;path=d}
 }
 const b=vehicle;report('pad',rain,k,entry,yaw*180/Math.PI,(d-path)/(b.yaw+b.drift-heading),(b.yaw-start)*180/Math.PI,peak*57.296,b.rack*57.296,lat,(wheels[0].slip+wheels[2].slip)*28.648,(wheels[1].slip+wheels[3].slip)*28.648,wheels.reduce((n,w)=>n+w.mu*w.load,0),response*1000,b.util);
}`;
new Function('T','assert',prefix+code.replace(/const torque=transmission\(b,h,throttle,brake,hand,forward.*?\);/,'const torque=0;').replace(/function surfaceAt[\s\S]*?(?=function contactHeight)/,'function surfaceAt(x,z){return {s:0,d:-z,m:-z,rx:1,rz:0}}\n')+test)(T,assert);
