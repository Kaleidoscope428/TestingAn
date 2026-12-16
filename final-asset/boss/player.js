// Xương Cuồng • Canvas 2D • all time values are in milliseconds
(function(global){
function pose(action,ms,hold=2400){
 const layer=(id,t)=>({id,t}),idle=()=>[layer('idle',ms)];
 if(action==='finisher'||action==='victory'){
   let boss=ms<1550?pose('idle',ms):ms<1950?pose('hurt',ms-1550):action==='victory'?pose('death',ms-1950):pose('idle',ms-1950);
   boss.push(ms<1800?layer('lam_great_cast',ms):layer('lam_idle',ms-1800));
   if(ms>=900&&ms<1550)boss.push(layer('lac_bird',ms-900));
   if(ms>=1550&&ms<2150)boss.push(layer('sun_impact',ms-1550));
   return boss
 }
 if(action==='summon'){
  const [part,t]=ms<500?['open',ms]:ms<500+hold?['hold',ms-500]:['close',ms-500-hold];
  return ms<1000+hold?[layer('summon_'+part,t),layer('portal_'+part,t)]:[layer('idle',ms-1000-hold)];
 }
 if(action==='attack'){
  if(ms>=3000)return [layer('idle',ms-3000)];
  let a=[ms<1500?layer('root_warn',ms):layer('root_recover',ms-1500)];
  if(ms<2400)a.push(layer('roots',ms));return a;
 }
 if(action==='cancel'){return ms<950?pose('attack',ms):pose('interrupt',ms-950)}
 if(action==='hurt'&&ms>=400)return [layer('idle',ms-400)];
 if(action==='interrupt'&&ms>=500)return [layer('idle',ms-500)];
 return action==='death'&&ms>=800?[]:[layer(action,ms)]
}
function paint(ctx,data,imgs,layers,opt={}){
 let {x=ctx.canvas.width/2,y=ctx.canvas.height*.16,line=ctx.canvas.height*.78,width=ctx.canvas.width*.58,portalX=x,portalY=y+width*.29}=opt;
 let {lamX=x,lamY=line+ctx.canvas.height*.043,lamWidth=ctx.canvas.width*.25}=opt;
 for(let {id,t} of layers){
  const a=data.clips[id],n=a.frames.length;let i=Math.floor(Math.max(0,t)*data.fps/1000);
  let [pg,u,v]=a.frames[a.loop?i%n:Math.min(i,n-1)];
  let w=width,h=w*a.height/a.width,cx=x,cy=y;
  if(id.startsWith('portal')){w=width*.64;h=w/2;cx=portalX;cy=portalY}
  if(id.startsWith('lam_')){w=h=lamWidth;cx=lamX;cy=lamY}
  if(id==='lac_bird'){
   let v=Math.min(1,t/650),u=.62*v+.38*v*v;
   cx=(lamX-67*lamWidth/320)*(1-u)+x*u-ctx.canvas.width*.046*Math.sin(Math.PI*u);
   cy=(lamY-167*lamWidth/320)*(1-u)+y*u;
   w=h=width*(.47+.28*Math.sin(v*Math.PI));
  }
  if(id==='sun_impact'){w=h=width*.86}
  if(id==='roots'){h=(line-y-width*.165)*640/(526-49);w=Math.min(h/2,width*.87);cy=line}
  ctx.drawImage(imgs[a.pages[pg]],u,v,a.width,a.height,cx-w*a.anchor[0],cy-h*a.anchor[1],w,h)
 }
}
async function load(url='./'){
 let data=await (await fetch(url+'animations.json')).json(),imgs={};
 await Promise.all(Object.values(data.clips).flatMap(a=>a.pages).map(async src=>{let im=new Image();im.src=url+src;await im.decode();imgs[src]=im}));
 return (ctx,action,ms,options={})=>paint(ctx,data,imgs,pose(action,ms,options.hold),options)
}
function controller(draw,onEvent=()=>{}){
 let state='idle',elapsed=0,hold=Infinity;
 function play(action){state=action;elapsed=0;hold=Infinity}
 return {play,get state(){return state},get elapsed(){return elapsed},
 finishSummon(){if(state==='summon')hold=Math.max(0,elapsed-500)},
 interrupt(){if(state==='attack'&&elapsed<1500){play('interrupt');return true}return false},
 update(delta){
  const prev=elapsed; elapsed+=Math.max(0,delta);
  const events=state==='summon'?[[500,'portal_ready']]:state==='attack'?[[1500,'root_impact']]:['victory','finisher'].includes(state)?[[900,'release'],[1550,'bird_hit'],[1950,state==='victory'?'burn':'phase_clear']]:[];
  for(let [at,ev] of events)if(prev<at&&elapsed>=at)onEvent(ev);
  let end={hurt:400,attack:3000,interrupt:500,summon:hold+1000,finisher:2150,victory:2750,death:800}[state];
  if(elapsed>=end){let old=state;play(old==='death'||old==='victory'?'hidden':'idle');onEvent(old+'_end')}
 },
 render(ctx,opt={}){if(state!=='hidden')draw(ctx,state,elapsed,{...opt,hold})}}
}
global.XC={pose,paint,load,controller}
})(globalThis)
