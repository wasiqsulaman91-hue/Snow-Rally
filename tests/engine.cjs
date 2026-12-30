const fs=require('fs'),T=require('three'),assert=require('node:assert/strict');
const html=fs.readFileSync('flat-race/index.html','utf8');
const profiles=new Function('T',html.slice(html.indexOf('const mass='),html.indexOf('let spec=fleet'))+'return fleet.filter(c=>c.asset!==undefined)')(T);
const synth=html.slice(html.indexOf('function motorBuffer('),html.indexOf('function createSound'));
(async()=>{
 const browser=await require('playwright-core').chromium.launch({channel:'msedge'});
 try{
 const p=await browser.newPage();
 const results=await p.evaluate(async({profiles,synth})=>{
 const preview=new Function('const tau=Math.PI*2;'+synth+';return previewMotor')();
 const records=[];
 for(const c of profiles){
 const ctx=new OfflineAudioContext(2,72000,24000);
 preview(ctx,c,ctx.destination);
 const pcm=(await ctx.startRendering()).getChannelData(0);
 const record=[c.id,c.name];
 for(const t of [.12,.75,1.26,1.91,2.4]){
 const i=Math.floor(t*24000);
 let e=0,z=0;
 for(let j=i;j<i+4800;j++){e+=pcm[j]**2;if(pcm[j]>0&&pcm[j-1]<=0)z++}
 record.push(+Math.sqrt(e/4800).toFixed(5),z);
 }
 records.push(record);
 }
 return records;
 },{profiles,synth});
 assert.equal(new Set(results.map(r=>r.slice(2).join())).size,profiles.length);
 console.log('id,name,start_rms,crossings,idle_rms,crossings,rise_rms,crossings,high_rms,crossings,lift_rms,crossings');
 for(const r of results){assert(r.slice(2).every(n=>Number.isFinite(n)&&n>0));console.log(r.join(','))}
 }finally{await browser.close()}
})();
