async function createMocTinh(data,base='',split=false){
 const c=data.clips.move,w=data.frameWidth,h=data.frameHeight,[ax,ay]=data.anchorPx
 const images=await Promise.all((split?c.layers:[c.image]).map(async path=>{
   const im=new Image();im.src=path.startsWith('data:')?path:base+path;await im.decode();return im
 }))
 let ms=0
 return {
  get frame(){return Math.floor(ms*c.fps/1000+1e-8)%c.count},
  update(deltaMs){ms=(ms+Math.max(deltaMs,0))%(1000*c.count/c.fps)},
  render(ctx,x,y,scale=1,dust=1){
   const i=this.frame,alpha=ctx.globalAlpha
   images.forEach((im,j)=>{
    ctx.globalAlpha=alpha*(split&&j===1?Math.max(0,Math.min(dust,1)):1)
    ctx.drawImage(im,i%c.columns*w,Math.floor(i/c.columns)*h,w,h,x-ax*scale,y-ay*scale,w*scale,h*scale)
   })
   ctx.globalAlpha=alpha
  }
 }
}
