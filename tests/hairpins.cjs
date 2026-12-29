const fs=require('fs'),T=require('three'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||require('path').join(__dirname,'../flat-race/index.html'),'utf8').replaceAll('\r','');
const code=html.slice(html.indexOf('const mass='),html.indexOf('function suspension('));
// Drive the actual spline with keyboard decisions every 200 ms, without scenery collisions.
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
console.log("wet,target_kmh,brake,finish_m,max_offset_m,peak_beta_deg,sweep_deg,apex_kmh,input,rack_deg,yaw_rad_s,radius_m,front_deg,rear_deg,lat_ms2,road_k,peak_use");
for(const rain of [0,1])for(const kmh of [18,30,40,45,50,55,60])for(const brake of [0,1]){
 const v=kmh/3.6;init(v+(brake?4:0));U.powder.value=rain;distance=1255;
 const {p,f}=frame(distance),b=vehicle;Object.assign(b,{x:p.x,z:p.z,vx:speed*f.x,vz:speed*f.z,yaw:Math.atan2(f.x,-f.z),gear:2,grip:rain?.8:1.2});
 let dev=0,peak=0,yaw=b.yaw,turn=0,apex=[],use=0,wasBraking=brake;
 for(let i=0;i<9500&&distance<1550;i++){
 if(i%24===0){
 const goal=frame(distance+Math.max(6,speed*.64)).p;
 const delta=Math.atan2(goal.x-b.x,b.z-goal.z)-b.yaw;
 const e=Math.atan2(Math.sin(delta),Math.cos(delta))-.18*b.rate;
 // Hold left, then right through the two bends. Correct on the approaches.
 turn=distance>=1275&&distance<1379?-1:distance>=1415&&distance<1527?1:Math.abs(e)>.046?Math.sign(e):0;
 }
 if(speed<=v)wasBraking=0;
 physics(tick,+(speed<v),wasBraking&&distance>1274?1:0,turn);
 dev=Math.max(dev,Math.abs(offset));peak=Math.max(peak,Math.abs(b.drift));yaw=Math.min(yaw,b.yaw);use=Math.max(use,b.util);
 if(distance>=1350&&!apex.length)apex=[speed*3.6,b.input,b.rack*57.296,b.rate,b.pathRadius,wheels[0].slip*57.296,wheels[1].slip*57.296,b.ay,b.bend,use];
 if(dev>4.4||Math.abs(b.drift)>.9)break;
 }
 console.log([rain,kmh,brake,distance,dev,peak*57.296,(Math.atan2(f.x,-f.z)-yaw)*57.296,...apex].map(x=>+x.toFixed(4)).join(','));
 if(!rain||kmh<=55){
   assert(distance>=1550 && dev<(rain&&kmh===55?3:1), 'Missed hairpin at '+kmh+' km/h');
   assert(peak<.12 && use<=1.001);
 }
}
`;
new Function("T","assert",prefix+code+test)(T,assert);