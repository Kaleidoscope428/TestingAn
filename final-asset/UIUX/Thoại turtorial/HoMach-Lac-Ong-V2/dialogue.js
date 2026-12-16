function dialogue(g,assets,speaker,text){
 const {portrait,scene,box,name,next}=assets
 g.drawImage(scene,0,0,1080,1920)
 g.fillStyle='rgba(12,18,22,.53)';g.fillRect(0,0,1080,1920)
 g.font='46px "Noto Serif",Georgia,serif'
 const lines=[]
 for(const chunk of text.split('\n')){
 let line=''
 for(const word of chunk.trim().split(/\s+/)){
 const test=line?line+' '+word:word
 if(line&&g.measureText(test).width>804){lines.push(line);line=word}else line=test
 }
 lines.push(line)
 }
 const h=Math.max(368,lines.length*65+155),y=1760-h
 const size=960/3
 g.drawImage(portrait,303-size/2,y-size-35,size,size)
 g.save();g.shadowColor='#130c09aa';g.shadowBlur=20;g.shadowOffsetY=12
 if(h===368)g.drawImage(box,60,y,960,h)
 else{
 g.restore();g.save()
 const a=[0,100,144,224,268,368],b=[0,100,h/2-40,h/2+40,h-100,h]
 for(let i=0;i<5;i++)g.drawImage(box,0,a[i],960,a[i+1]-a[i],60,y+b[i],960,b[i+1]-b[i])
 }
 g.restore()
 g.drawImage(name,133,y-46,340,100)
 g.textAlign='center';g.fillStyle='#ffdf92';g.font='bold 49px "Lora",Georgia,serif';g.fillText(speaker,303,y+20,269)
 g.textAlign='left';g.font='46px "Noto Serif",Georgia,serif';g.fillStyle='#382118'
 lines.forEach((l,i)=>g.fillText(l,138,y+129+i*65,804))
 g.drawImage(next,854,1674,53,35)
}
