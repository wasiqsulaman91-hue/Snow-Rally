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
console.log('id,mode,kmh,test,t30,seconds,metres,radius,latG,yawDeg,first63ms,peakWheelUse');
for(sport of [true,false])for(const c of fleet.filter(x=>x.asset!==undefined)){
 spec=c;configureWheels(wheels,c);
 const b=vehicle;
 for(const k of [30,60,100,120,150,180,200,250])for(const kind of ['turn','stop','trail','power','boost','hand']){
 if(kind==='stop'&&![100,150,200,250].includes(k)||!['stop','turn'].includes(kind)&&k!==150)continue;
 resetVehicle();speed=k/3.6;Object.assign(b,{engine:"RUNNING",rpm:3500,vz:-speed,gear:k>180?6:k>100?4:2,grip:c.grip});for(const w of wheels)w.omega=speed/w.radius;
 let t=0,t30=0,path=0,yaw=0,lat=0,response=0,use=0,n=0;
 const stop=kind==='stop',hold=kind==='turn';
 for(let i=0;i<(stop?1600:hold?480:120);i++){
 if(hold){b.vx*=k/3.6/speed;b.vz*=k/3.6/speed}
 const prev=Math.atan2(b.vx,-b.vz);
 physics(tick,+['power','boost','hand'].includes(kind),+(stop||kind==='trail'),+!stop,kind==='hand'&&i<36,kind==='boost');
 const da=Math.atan2(b.vx,-b.vz)-prev;t+=tick;
 if(!response&&Math.abs(b.rack)>=.63*Math.abs(b.target)&&b.target)response=t*1000;
 if(!t30&&speed*3.6<=30)t30=t;
 if(!hold||i>=360){path+=speed*tick;lat+=Math.atan2(Math.sin(da),Math.cos(da))*speed/tick;yaw+=b.rate;use+=b.util;n++}
 if(speed<.035)break;
 }
 console.log([c.id,sport?'sport':'road',k,kind,...[t30,t,path,stop?0:(path/(n*tick))**2/(lat/n),lat/n/9.81,yaw/n*57.296,response,use/n].map(x=>+x.toFixed(4))].join(','));
 }
}
`;
new Function("T","assert",prefix+code+scenario)(T,assert);
