async function createLam(data,onEvent=()=>{},base=''){
 const images={}
 await Promise.all(Object.entries(data.clips).map(async ([k,c])=>{
  const im=new Image(); im.src=c.image.startsWith('data:')?c.image:base+c.image
  await im.decode(); images[k]=im
 }))
 let travel=1;let lost=false,ended=false;let name='idle',frame=0,elapsed=0,held=false
 function play(k){name=k;frame=0;elapsed=0}
 return {
  get state(){return name},get frame(){return frame},
  enter(distanceInSpritePixels=392){travel=distanceInSpritePixels/392;held=lost=ended=false;play('enter')},
  get offsetY(){return name==='enter'?data.clips.enter.offsetY[frame]*travel:0},
  defeat(){
   if(lost)return
   const high=name==='charge'||name==='cast'||(name==='raise'&&frame>=8)||(name==='recover'&&frame<10)
   held=false;lost=true;play(high?'defeat_charge':'defeat')
  },
  reset(){lost=false;ended=false;held=false;play('idle')},
  beginDraw(){if(!lost&&!held&&name!=="enter"){held=true;play('raise')}},
  finishDraw(valid=true){if(held){held=false;play(valid?'cast':'idle')}},
  update(ms){
   if(ended)return;elapsed+=Math.max(ms,0)
   while(true){
    const clip=data.clips[name],d=clip.durationMs?.[frame]??1000/clip.fps
    if(elapsed+1e-9<d)break
    elapsed-=d
    if(++frame>=clip.count){if(clip.holdLast){frame=clip.count-1;ended=true;onEvent({name:"defeat_end"});return}frame=0;if(!clip.loop){name=clip.next;if(clip===data.clips.enter)onEvent({name:'ready'})}}
    for(const e of data.clips[name].events||[])if(e.frame===frame)onEvent(e)
   }
  },
  render(ctx,x,y,scale=1){
   const c=data.clips[name].columns,w=data.clips[name].frameWidth||data.frameWidth,h=data.clips[name].frameHeight||data.frameHeight,[ax,ay]=data.anchorPx
   ctx.drawImage(images[name],frame%c*w,Math.floor(frame/c)*h,w,h,x-ax*scale,y+(this.offsetY-ay)*scale,w*scale,h*scale)
  }
 }
}
