const fs=require('fs'),T=require('three'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'../flat-race/index.html'),'utf8').replaceAll('\r','');
const code=html.slice(html.indexOf('const mass='),html.indexOf('function suspension('));
// Execute the game solver on a level test pad with the real course spline and no obstacles.
// Only the track projection and surface inputs are replaced by test fixtures.
assert(code.includes('function physics('));
const prefix=`
const V=T.Vector3,tau=2*Math.PI;
const scene={visible:true},trees=[],dense=[],loose=[],rocks=[],sunTrees={},woods={},born=new Float32Array(1);
const U={lakeOn:{value:0},gloss:{value:1},powder:{value:1},press:{value:0}},snowEnabled={value:1};
const mix=T.MathUtils.lerp,fade=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
let distance=0,speed=0,steer=0,offset=0,shadowDirty,historyValid,ice=0,wet=0;
const wheels=[-1,1].flatMap(side=>[-1.44,1.44].map(z=>({side,z,radius:z<0?.369:.389})));
${html.slice(html.indexOf('const passes='),html.indexOf('function hash('))}
${html.match(/function roadGrade.*$/m)[0]}
function lakeWeight(){return 0}function icePatch(){return ice}function waterAt(){return wet}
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
console.log('wet,metres,kmh,peak_beta_deg,max_assist,max_correction_deg,lock_ratio,peak_offset_m,final_yaw_rate,hold_seconds,counter_seconds,heading_change_deg')
for(const wetRoad of [0,1])for(const start of [510,701,1445])for(const k of [40,60,80,100,120,140,160,180,200]){
 const v=k/3.6;init(v);distance=start;U.powder.value=wetRoad;
 const {p,f}=frame(start),t=frame(start+6).f,dir=Math.sign(f.x*t.z-f.z*t.x);
 const b=vehicle;Object.assign(b,{x:p.x,z:p.z,vx:v*f.x,vz:v*f.z,yaw:Math.atan2(f.x,-f.z)});
 let ticks=0,counter=0,yaw=b.yaw,peak=0,weight=0,correction=0,lock=0,dev=0;
 for(let i=0;i<420;i++){
  physics(tick,i<295?1:0,0,i<79?dir:0,i>=18&&i<79);
  if(b.powerSlide){ticks++;if(b.rack*dir<0)counter++}peak=Math.max(peak,Math.abs(b.drift));weight=Math.max(weight,b.assist||0);
  correction=Math.max(correction,Math.abs(b.correction||0));lock=Math.max(lock,-wheels[1].spinSlip);dev=Math.max(dev,Math.abs(offset));
  assert(Number.isFinite(b.yaw+speed)&&b.util<=1.000001);
 }
 if(start===510&&((k===100&&!wetRoad)||(k===80&&wetRoad))){
   assert(ticks>=180&&counter>=165&&dev<5.4);
 }
 console.log([wetRoad,start,k,peak*57.296,weight,correction*57.296,lock,dev,b.rate,ticks/120,counter/120,(b.yaw-yaw)*57.296].map(x=>+x.toFixed(4)).join(','));
}
`;
new Function("T","assert",prefix+code+test)(T,assert);
