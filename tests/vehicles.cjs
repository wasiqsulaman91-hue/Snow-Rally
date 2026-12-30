const fs=require('fs'),T=require('three'),assert=require('node:assert/strict');
const html=fs.readFileSync(process.argv[2]||'flat-race/index.html','utf8').replaceAll('\r','');
const code=html.slice(html.indexOf('const mass='),html.indexOf('function suspension('))
.replace(/function surfaceAt[^]*?(?=function contactHeight)/,'function surfaceAt(x,z){return {s:0,d:-z,m:-z,rx:1,rz:0}}\n');
const prefix=`
const V=T.Vector3,tau=2*Math.PI,length=5000,scene={visible:true},trees=[],dense=[],loose=[],rocks=[],sunTrees={},woods={},born=new Float32Array(1);
const U={lakeOn:{value:0},powder:{value:0},press:{value:0}},snowEnabled={value:0};
const mix=T.MathUtils.lerp,fade=(a,b,x)=>T.MathUtils.smoothstep(x,a,b);
let distance=0,speed=0,steer=0,offset=0,shadowDirty,historyValid;
const wheels=[-1,1].flatMap(side=>[-1.44,1.44].map(z=>({side,z,radius:z<0?.369:.389})));
function frame(){return {p:new V(),f:new V(0,0,-1)}}
function roadGrade(){return 0}function lakeWeight(){return 0}function waterAt(){return 0}
function clearTracks(){}function clearWater(){}
`;
const scenario=`
console.log('id,name,mass_kg,wheelbase_m,kW,Nm,drive,0_100_s,100_200_s,top_kmh,100_30_s,stop_m,radius150_m,lat_g,down_N,yaw_deg_s,front_slip_deg,rear_slip_deg,peak_drift_deg');
for(const c of fleet.filter(x=>x.asset!==undefined)){
 spec=c;configureWheels(wheels,c);
 const b=vehicle;
 function start(k){resetVehicle();speed=k/3.6;Object.assign(b,{engine:"RUNNING",rpm:900,vz:-speed,gear:c.cyl&&k?4:1,grip:c.grip});for(const w of wheels)w.omega=speed/w.radius}
 start(0);let top=0,t100=0,t200=0;
 for(let i=1;i<=120*90;i++){physics(tick,1,0,0);top=Math.max(top,speed*3.6);if(!t100&&speed*3.6>=100)t100=i*tick;if(!t200&&speed*3.6>=200)t200=i*tick}
 start(100);let t30=0;
 for(let i=1;i<1200&&speed>.035;i++){physics(tick,0,1,0);if(!t30&&speed*3.6<=30)t30=i*tick}
 const stop=b.stopDistance;assert(speed<.04);
 start(150);let path=0,angle=0,yaw=0;
 for(let i=0;i<480;i++){
   const gain=(150/3.6)/speed;b.vx*=gain;b.vz*=gain;
   const a=b.yaw+b.drift,r=b.yaw;physics(tick,0,0,1);
   if(i>=360){path+=speed*tick;angle+=b.yaw+b.drift-a;yaw+=b.yaw-r}
 }
 const radius=path/angle,row=[t100,t200-t100,top,t30,stop,radius,path*path/radius/9.81,b.down,yaw*57.296,(wheels[0].slip+wheels[2].slip)*28.648,(wheels[1].slip+wheels[3].slip)*28.648];
 start(90);let peak=0;
 for(let i=0;i<210;i++){physics(tick,+(i<120),0,i<54?1:i<104?-.4:0,i>=15&&i<54);peak=Math.max(peak,Math.abs(b.drift))}
 console.log([c.id,c.name,c.mass,c.wheelbase,c.kw,c.nm,c.awd?'AWD':'RWD',...[...row,peak*57.296].map(n=>+n.toFixed(3))].join(','));
}
`;
new Function('T','assert',prefix+code+scenario)(T,assert);
