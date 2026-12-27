(() => {
 'use strict'
 const {pads,flipper,dt,r}=Pinball
 const PI=Math.PI,TAU=2*PI
 const frames={pad:[65,70,527,520],ball:[700,88,464,474],bat:[24,827,589,228],sling:[750,678,361,506]}
 function decal(g,im,name,x,y,w,h=w){
   g.drawImage(im.parts,...frames[name],x-w/2,y-h/2,w,h)
 }
 function layout(w,h){
   const mobile=w/h<1.04,u=Math.min(w/1000,h/625)
   const scale=mobile?Math.min(w*.967/640,h*.66/834):u*.731
   return mobile?{x:w*.5,y:h*.497,k:scale,tx:w*.246,ty:h*.09,tw:Math.min(w*.304,h*.154)}:
     {x:w/2+173*u,y:h/2,k:scale,tx:w/2-266*u,ty:h/2-107*u,tw:402*u}
 }
 function circle(g,x,y,r,color){
   g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=color;g.fill()
 }
 function arc(g,x,y,r,a,b,w,c){
   g.beginPath();g.arc(x,y,r,a,b);g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function line(g,pts,w,c){
   g.beginPath();g.moveTo(pts[0],pts[1])
   for(let j=2;j<pts.length;j+=2)g.lineTo(pts[j],pts[j+1])
   g.strokeStyle=c;g.lineWidth=w;g.stroke()
 }
 function border(g,d){
   const u=271+d
   g.beginPath()
   g.moveTo(49-d,310);g.arc(320,309,u,PI,TAU)
   g.lineTo(591+d,697+d)
   g.quadraticCurveTo(591+d,791+d,508+d,791+d)
   g.lineTo(133-d,791+d);g.quadraticCurveTo(49-d,791+d,49-d,697+d)
   g.closePath()
 }
 function caseColor(g,size,fill){
   border(g,size);g.fillStyle=fill;g.fill()
 }
 function screw(g,x,y){
   circle(g,x,y,16,'#240e04');circle(g,x,y-1,13.5,'#ffab0d')
   circle(g,x-2,y-4,11,'#ffdf17')
   line(g,[x-6,y-7,x+5,y+4],5,'#311f0a');line(g,[x+4,y-7,x-6,y+4],5,'#311f0a')
 }
 function leaf(g,x,y,angle,k){
   g.save();g.translate(x,y);g.rotate(angle);g.scale(k,k)
   g.fillStyle='#229c8b'
   for(let i=0;i<5;i++)for(let sign of [-1,1]){
     g.beginPath();g.ellipse(sign*(14-i*1.1),-14-i*11,11-i,22-i,sign*(.98-i*.142),0,TAU);g.fill()
   }
   line(g,[0,16,0,-65],4,'#1baf99')
   g.restore()
 }
 function base(g,im){
   g.save();g.lineJoin='round';g.lineCap='round'
   for(const [size,color] of [[37,'#001b1b'],[32,'#80031c'],[27,'#de0028'],[22,'#fa1747'],[14,'#bc0027'],[11,'#0e2c26'],[5,'#ffeaba']])caseColor(g,size,color)
   const c=g.createRadialGradient(320,429,8,320,429,427)
   c.addColorStop(0,'#0d8c82');c.addColorStop(1,'#00433f')
   caseColor(g,0,c)
   for(let j=0;j<4;j++)arc(g,320,633,73+j*28,PI*1.18,PI*1.82,6,'#1ba89d9c')
   arc(g,320,309,298,PI*1.085,PI*1.916,4,'#ffb6c6')
   for(const [x,y] of pads){
     for(let n=0;n<2;n++)arc(g,x,y,83+n*12,0,TAU,4,'#30bdac70')
   }
   for(let i=0;i<2;i++){
     g.save()
     if(i){g.translate(640,0);g.scale(-1,1)}
     for(let y of [263,555])line(g,[25,y,25,y+127],7,'#ffd7d9')
     line(g,[50,599,102,679],17,'#00272e')
     line(g,[50,599,102,679],10,'#fff4c9')
     leaf(g,165,221,-.78,1.19);leaf(g,171,556,-.62,.73)
     for(let j=0;j<3;j++)arc(g,225,671,51+j*19,PI*1.19,PI*1.74,4,'#199d8c82')
     decal(g,im,'sling',88,512,80,143)
     for(const [x,y] of [[38,220],[29,460],[90,795]])screw(g,x,y)
     g.restore()
   }
   screw(g,320,19)
   g.beginPath();g.roundRect(283,748,74,81,[34,34,4,4]);g.fillStyle='#00151b';g.fill()
   g.strokeStyle='#267165';g.lineWidth=4;g.stroke()
   g.restore()
 }
 function table(g,im,s,cache=null,reduced=false){
   if(cache)g.drawImage(cache,0,-5,640,845)
   else base(g,im)
   const t=s.tick*dt
   for(let i=0;i<3;i++){
     const [x,y,R]=pads[i],age=t-s.cooldown[i]
     const active=!!(s.bank&(1<<i))||t-s.bonus<.6
     const pulse=reduced?0:Math.max(0,1-age/.28)
     if(active){
       circle(g,x,y,R+12,'#ffe44262');arc(g,x,y,R+8,0,TAU,6,'#ffea47')
     }
     if(pulse)arc(g,x,y,R+42-30*pulse,0,TAU,8*pulse,'#fff8a8')
     decal(g,im,'pad',x,y,2*R+12*pulse+7)
   }
   for(let i=0;i<2;i++){
     const a=s.angles[i],f=flipper(i,a)
     g.save();g.translate(f.x,f.y);g.scale(f.sign,1);g.rotate(a)
     g.drawImage(im.parts,...frames.bat,-32,-34,216,68)
     g.restore()
   }
   if(s.mode!=='over'){
     const {x,y}=s.orb
     circle(g,x+3,y+8,r,'#00252ba8')
     decal(g,im,'ball',x,y,2*r+5)
   }
   const u=(s.mode==='next'||s.mode==='over')?2:t-s.bonus
   if(u>=0&&u<1.23&&!reduced){
     for(let i=0;i<65;i++){
       const a=(i*.618%1)*TAU,v=116+170*(i*.157%1)
       const x=320+Math.cos(a)*v*u,y=302+Math.sin(a)*v*u-135*u+262*u*u
       g.save();g.globalAlpha=Math.min(1,(1.23-u)*3);g.translate(x,y);g.rotate(6*u+i*.9)
       g.fillStyle=['#ffca1a','#ff2083','#d2ff56','#e7fdeb'][i%4];g.fillRect(-4,-9,8,18);g.restore()
     }
   }
 }
 function scene(g,im,w,h,t,s,cache=null,reduced=false){
   const dw=Math.max(w,h*1.599),dh=dw/1.599,M=layout(w,h)
   g.drawImage(im.pool,(w-dw)/2,(h-dh)/2,dw,dh)
   const {x,y,k,tx,ty,tw}=M
   const bob=reduced?0:tw*.006*Math.sin(1.57*t)
   g.drawImage(im.frog,tx-tw/2,ty-tw/2+bob,tw,tw)
   g.save();g.translate(x,y);g.scale(k,k);g.translate(-320,-413)
   table(g,im,s,cache,reduced);g.restore()
 }
 globalThis.Cabinet={decal,base,scene,layout,table}
})()
