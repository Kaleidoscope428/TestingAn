async function createRuneKit(load, canvas){
 const keys='VCLZ^SOW',name=k=>k==='^'?'caret':k,tex={}
 await Promise.all(['png/left','png/center','png/right',...Array.from(keys,k=>'glyphs/'+name(k))].map(async p=>tex[p]=await load(p+'.png')))
 const width=n=>56+64*n,sm=x=>(x=Math.min(1,Math.max(0,x)),x*x*(3-2*x))
 function plate(g,w){
  g.drawImage(tex['png/left'],-w/2,-48)
  g.drawImage(tex['png/center'],-w/2+27,-48,w-54,96)
  g.drawImage(tex['png/right'],w/2-28,-48)
 }
 const cache={}
 function burn(k,i){
  if(cache[k+i])return cache[k+i]
  let c=canvas(96,128),g=c.getContext('2d'),t=i/9
  g.translate(48,64)
  const img=tex['glyphs/'+name(k)]
  if(img)g.drawImage(img,-32,-35)
  else{g.fillStyle='#eff8da';g.font='bold 49px sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(k,0,0,60)}
  if(i>0){
   let edge=36-78*t

   const pixels=g.getImageData(0,0,96,128),d=pixels.data
   for(let x=0;x<96;x++)for(let y=0;y<128;y++){
    let p=(y*96+x)*4,dist=edge+4*Math.sin((x-48)*.43+i)+2*Math.sin(x*1.7)-(y-64)
    if(dist<0)d[p+3]=0
    else if(d[p+3]){d[p]=255;d[p+1]=Math.min(255,146+Math.abs(dist-13)*9);d[p+2]=Math.max(4,209-dist*21)}
   }
   g.resetTransform();g.putImageData(pixels,0,0);g.translate(48,64)
   let glow=g.createRadialGradient(0,edge,0,0,edge,36)
   glow.addColorStop(0,'#ffcf49');glow.addColorStop(1,'#ff960000')
   g.globalAlpha=.74*Math.sin(Math.PI*t);g.fillStyle=glow;g.fillRect(-40,edge-32,80,64)
   g.globalAlpha=1;g.shadowColor='#ffad05';g.shadowBlur=6
   for(let j=0;j<19;j++){
    let u=(t-.055*(j%7))/.61
    if(u<=0||u>=1)continue
    let x=20*Math.sin(78*j)+u*9*Math.sin(j),y=25-6*(j%7)-37*u,d=(1.5+j%3)*Math.sin(Math.PI*u)
    g.fillStyle=j%3?'#ffca31':'#fffbd6'
    g.beginPath();g.moveTo(x,y-2.6*d);g.lineTo(x+d,y);g.lineTo(x,y+d);g.lineTo(x-d,y);g.fill()
   }
  }
  return cache[k+i]=c
 }
 function vanish(g,w,ms){
  if(ms>=500)return
  const t=ms/500,q=sm((t-.23)/.45)
  g.save();g.globalAlpha*=1-sm((t-.32)/.38);g.scale(1-.24*q,1-.98*q);plate(g,w);g.restore()
  const f=Math.sin(Math.PI*sm((t-.22)/.73))
  if(f>.0001){g.save();g.globalAlpha*=f;g.shadowColor='rgba(0,255,206,'+f+')';g.shadowBlur=12;g.fillStyle='#32eaca'
  const l=(w*.5+10)*(1-sm((t-.64)/.36))
  g.beginPath();g.moveTo(-l,0);g.lineTo(0,-8);g.lineTo(l,0);g.lineTo(0,8);g.fill()
  g.fillStyle='#cbfff3';g.fillRect(-l*.86,-2,1.72*l,4);g.restore()}
  for(let j=0;j<w/16;j++){
   let u=sm((t-.37-.04*(j%4))/.5),r=(2+j%4)*Math.sin(Math.PI*u)
   if(r<.1)continue
   g.save();g.translate((j*16+8-w/2)*.9,(j%2?1:-1)*(11+j*23%38)*u)
   g.rotate(Math.PI/4);g.fillStyle=j%2?'#55e4c9':'#baffea';g.fillRect(-r/2,-r/2,r,r);g.restore()
  }
 }
 function create(text){
  const slots=Array.from(text,k=>({k,age:-1})),multi=slots.length>1
  let end=-1
  function hit(key){
   if(end>=0)return false
   for(const s of slots)if(s.age<0&&(!key||key===s.k))s.age=0
   if(slots.every(s=>s.age>=0)){end=0;return true}
   return false
  }
  function update(dt){
   if(end>=0)end+=dt
   for(const s of slots)if(s.age>=0)s.age+=dt
  }
  function draw(g,x,y,z=1){
   let ms=end-(multi?300:0)
   if(ms>=500)return
   let weights=slots.map(s=>1-sm(((end>=0?Math.min(s.age,s.age-end):s.age)-300)/135))
   let w=width(weights.reduce((a,b)=>a+b,0)),pos=28-w/2
   g.save();g.translate(x,y);g.scale(z,z)
   if(ms>=0)vanish(g,w,ms);else plate(g,w)
   slots.forEach((s,j)=>{
    if(s.age<300)g.drawImage(burn(s.k,Math.max(0,Math.floor(s.age*.03))),pos+32*weights[j]-48,-64)
    pos+=64*weights[j]
   })
   g.restore()
  }
  return {draw,hit,update,width:width(slots.length),get done(){return end>=(multi?800:500)}}
 }
 return {width,create,burn,vanish}
}
if(typeof module!=='undefined')module.exports=createRuneKit
