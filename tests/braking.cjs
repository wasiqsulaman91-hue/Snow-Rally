const fs=require('fs'),T=require('three'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'../flat-race/index.html'),'utf8').replaceAll('\r','');
const code=html.includes('function suspension(')?html.slice(html.indexOf('const mass='),html.indexOf('function suspension(')):html;
// Measure full service stops on an obstacle-free level pad.
// Only the track projection and surface inputs are replaced by test fixtures.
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
console.log('surface,kmh,distance_m,seconds,to30_s,peak_g,mean_g,front_peak_Nm_each,rear_peak_Nm_each,max_slip,abs_fraction,mu,brake_turn_yaw_deg')
for(const rain of [0,1])for(const k of [60,80,100,120,140,150,160,180,200,250]){
 const setup=()=>{init(k/3.6);U.powder.value=rain;vehicle.grip=rain?.55:1.2};setup();
 let to30=0,d=0,n=0,pk=0,f=0,r=0,sl=0,abs=0;
 while(speed>.035&&n<4000){
  if(!to30&&speed<=30/3.6)to30=n*tick;const v=speed;physics(tick,0,1,0);n++;d+=tick*(speed+v)*.5;
  if(v>3){pk=Math.max(pk,(v-speed)/tick/9.81);sl=Math.max(sl,...wheels.map(w=>Math.abs(w.spinSlip)))}
  f=Math.max(f,wheels[0].measured);r=Math.max(r,wheels[1].measured);abs+=+vehicle.abs;
 }
 assert(n<4000&&!vehicle.reverse);if(vehicle.capacity!==undefined){
// The previous 1.25 g ceiling assumed the 1.2 longitudinal cap. Bound
// peak deceleration by actual grip, aerodynamic load, drag and rolling loss.
 const velocity=k/3.6,air=.5*1.225*spec.area*velocity**2/(spec.mass*9.81);
 const ceiling=wheels[0].mu*(1+spec.cl*air)+spec.cd*air+.025;
 assert(pk<ceiling&&sl<.17&&f>0&&r>0);
 if(k===100){
   assert(d<(rain?60:33));
   assert(rain?to30>2:to30>=70/3.6/(9.81*ceiling)-tick&&to30<=2);
 }
 }const mu=wheels[0].mu;setup();go(.7,1,1,.5);
 console.log([rain?'rain':'dry',...[k,d,n*tick,to30,pk,k/3.6/(n*tick)/9.81,f,r,sl,abs/n,mu,vehicle.yaw*57.296].map(x=>+x.toFixed(4))].join(','));
}
`;
new Function('T','assert',prefix+code.replace('b.brakeTorque+=serviceNm','w.measured=serviceNm;b.brakeTorque+=serviceNm').replace(/function surfaceAt[\s\S]*?(?=function contactHeight)/,'function surfaceAt(x,z){return {s:0,d:-z,m:-z,rx:1,rz:0}}\n')+test)(T,assert);
