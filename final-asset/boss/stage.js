(function(g){
const cuts=[['idle',1800],['summon',3400],['idle',550],['attack',3000],['cancel',1450],['finisher',2600],['idle',800],['summon',2200],['victory',3400]];
function stage(c,data,imgs,ms,action='all',hold=2400){
if(action=='all'){ms%=19200;for(let [a,t] of cuts){if(ms<t){action=a;if(a==="summon")hold=t-1000;break}ms-=t}}
const C='#e7bd73',tau=Math.PI*2;
let grad=c.createLinearGradient(0,0,0,1280);
['#110f1c','#302234','#473039','#6f4635','#37212a'].forEach((col,i)=>grad.addColorStop(i*.25,col));c.fillStyle=grad;c.fillRect(0,0,720,1280);
let dark=c.createRadialGradient(360,560,80,360,560,640);dark.addColorStop(0,'#20152500');dark.addColorStop(1,'#090815c0');c.fillStyle=dark;c.fillRect(0,0,720,1280);
function line(x,y,X,Y,col,width=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=width;c.stroke()}
for(let i=0;i<90;i++){let x=(i*371.726)%718,y=(i*i*159.21)%1235;line(x,y,x+(i%8)*5+4,y-2,'#ffda8e14',2)}
for(let j of [0,1]){c.save();c.translate(j*720,0);c.scale(1-2*j,1);for(let k=0;k<5;k++){c.beginPath();c.moveTo(0,0);for(let i=0;i<21;i++){let y=i*64; c.lineTo(17+Math.pow((y-644)/644,2)*54+Math.sin(i*8+k*5)*21+k*4,y)}c.lineTo(0,1280);c.fillStyle=['#120e16','#1d1620','#1b151e','#110d17','#110c1588'][k];c.fill();c.strokeStyle='#a379402e';c.stroke()}c.restore()}
let danger=(action==='attack'&&ms<1600)||(action==='cancel'&&ms<950),gold=danger?'#ff8960':C;
for(let y of [993,998,1022,1027])line(48,y,672,y,gold,2);
for(let i=0;i<13;i++){let x=48+i*48;line(x,1022,x+24,998,gold,2);line(x+24,998,x+48,1022,gold,2);line(x+23,1014,x+25,1014,gold,5)}
c.save();c.translate(360,1081);c.scale(1,.42);for(let r of [82,88,103]){c.beginPath();c.arc(0,0,r,0,tau);c.strokeStyle=gold;c.lineWidth=2;c.stroke()}for(let i=0;i<28;i++){c.rotate(tau/28);line(0,0,0,i%2?34:73,gold,3)}c.restore();
let final=action==='victory'||action==='finisher';
if(!final)XC.paint(c,data,imgs,XC.pose('lam_idle',ms),{lamY:1100,lamWidth:194});
const u=action==='attack'&&ms>1500&&ms<1650?Math.sin(ms)*4:0;
c.save();c.translate(u,0);XC.paint(c,data,imgs,XC.pose(action,ms,hold),{width:554,y:234,line:1008,lamY:1100,lamWidth:194});c.restore();
return action
}
g.stage=stage
})(globalThis)
