async function battlefield(load,canvas){
 const kit=await createRuneKit(load,canvas)
 const bg=await load('demo/scene.jpg')
 const list=[['MocTinh',353,306,.55,222,24,'VCLZ'],['MaDa',170,488,.395,236,24,'V'],['MaTroi',330,627,.32,224,18,'C']]
 const mobs=await Promise.all(list.map(async ([id,x,y,s,ay,count,initial])=>({id,x,y,s,ay,count,initial,move:await load('demo/'+id+'_move.png'),death:await load('demo/'+id+'_death.png')})))
 function setText(m,str){m.text=str;m.label=kit.create(str)}
 function reset(str){mobs.forEach((m,i)=>{m.elapsed=-1;setText(m,i===0&&str?str:m.initial)})}
 function hit(key){
  mobs.forEach(m=>{
   if(m.elapsed>=0)return
   if(m.label.hit(key))m.elapsed=0
  })
 }
 function update(dt){for(let m of mobs){m.label.update(dt);if(m.elapsed>=0)m.elapsed+=dt}}
 function render(g,time){
  g.drawImage(bg,0,0,540,960)
  for(let m of mobs){
   const {x,y,s,ay,elapsed}=m,dead=elapsed>=0
   const frame=dead?Math.floor(elapsed*.03):Math.floor(time*.03)%60
   const cols=dead?6:8
   if(!dead||frame<m.count){
    g.save();g.globalAlpha=dead?.24*Math.max(0,1-elapsed/400):.24;g.fillStyle='#120d10';g.beginPath();g.ellipse(x,y,87*s,15*s,0,0,Math.PI*2);g.fill();g.restore()
    g.drawImage(dead?m.death:m.move,frame%cols*256,Math.floor(frame/cols)*256,256,256,x-128*s,y-ay*s,s*256,s*256)
   }
   const z=Math.min(.40,2*Math.min(x-83,457-x)/m.label.width)
   m.label.draw(g,x,y-ay*s-16,z)
  }
 }
 reset()
 return {mobs,reset,hit,update,render}
}
