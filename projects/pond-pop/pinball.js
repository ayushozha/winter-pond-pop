(() => {
  'use strict'
  const dt=1/240,r=22,rest=.401,raised=-.513
  const pads=[[320,182,69],[190,357,67],[450,357,67]]
  const sling=[[52,448],[124,510],[52,575]]
  const clamp=(n,a,b)=>Math.min(b,Math.max(a,n))
  const ball=()=>({x:320,y:619,vx:0,vy:0})
  function fresh(){
    return {orb:ball(),score:0,left:3,tick:0,mode:'ready',bank:0,sets:0,angles:[rest,rest],hits:[],
      cooldown:[-9,-9,-9,-9,-9,-9,-9],bonus:-10,remainder:0}
  }
  function launch(s){
    if(s.mode==='over')Object.assign(s,fresh())
    if(!['ready','next'].includes(s.mode))return
    s.mode='play'
    s.orb={...ball(),vx:[118,-237,146][3-s.left],vy:-1070}
    s.hits.push({name:'launch',t:s.tick*dt,x:320,y:619})
  }
  function pause(s){
    if(s.mode==='play')s.mode='paused'
    else if(s.mode==='paused')s.mode='play'
  }
  function flipper(i,angle){
    const sign=i?-1:1
    return {x:i?538:102,y:679,dx:sign*157*Math.cos(angle),dy:157*Math.sin(angle),sign}
  }
  function kick(b,nx,ny,spring=.78,min=0,tx=0,ty=0){
    const incoming=(b.vx-tx)*nx+(b.vy-ty)*ny
    if(incoming>=0)return 0
    const impulse=-incoming+Math.max(-spring*incoming,min)
    b.vx+=impulse*nx;b.vy+=impulse*ny
    const speed=Math.hypot(b.vx,b.vy)
    if(speed>1470){b.vx*=1470/speed;b.vy*=1470/speed}
    return -incoming
  }
  function segment(b,x,y,dx,dy,width=0,extra=0,spin=0){
    const u=clamp(((b.x-x)*dx+(b.y-y)*dy)/(dx*dx+dy*dy),0,1)
    const cx=dx*u,cy=dy*u
    const vx=b.x-x-cx,vy=b.y-y-cy
    const d=Math.hypot(vx,vy)
    const limit=r+width-(width===27?7*u:0)
    if(d>=limit||d<1e-7)return 0
    const nx=vx/d,ny=vy/d
    b.x+=nx*(limit-d);b.y+=ny*(limit-d)
    return kick(b,nx,ny,extra?.90:.74,extra,-spin*cy,spin*cx)
  }
  function strike(s,index,kind,amount){
    const t=s.tick*dt
    if(t-s.cooldown[index]<.16)return
    s.cooldown[index]=t
    s.score+=amount
    s.hits.push({name:kind,t,x:s.orb.x,y:s.orb.y})
    if(index>=3)return
    s.bank|=1<<index
    if(s.bank===7){
      s.bank=0;s.sets++;s.bonus=t;s.score+=500
      s.hits.push({name:'party',t,x:s.orb.x,y:s.orb.y})
    }
  }
  function step(s,held=[false,false]){
    if(s.mode!=='play')return
    const b=s.orb
    s.tick++
    b.vy+=888*dt
    const drag=Math.exp(-.115*dt)
    b.vx*=drag;b.vy*=drag
    b.x+=b.vx*dt;b.y+=b.vy*dt
    if(b.y<309){
      const dx=b.x-320,dy=b.y-309,d=Math.hypot(dx,dy)
      if(d>271-r){
        const nx=-dx/d,ny=-dy/d
        b.x=320-(271-r)*nx;b.y=309-(271-r)*ny
        kick(b,nx,ny,.82)
      }
    }else if(b.y<637){
      if(b.x<49+r){b.x=49+r;kick(b,1,0)}
      if(b.x>591-r){b.x=591-r;kick(b,-1,0)}
    }
    for(let j=0;j<3;j++){
      const [x,y,R]=pads[j]
      const dx=b.x-x,dy=b.y-y,d=Math.hypot(dx,dy)
      if(d>=R+r||d<1e-7)continue
      const nx=dx/d,ny=dy/d
      b.x=x+nx*(R+r);b.y=y+ny*(R+r)
      if(kick(b,nx,ny,1.02,690)>0)strike(s,j,'pad',100)
    }
    for(let i=0;i<2;i++){
      const sign=i?-1:1
      const mirror=x=>i?640-x:x
      for(let j=0;j<2;j++){
        const [ax,ay]=sling[j],[bx,by]=sling[j+1]
        const impact=segment(b,mirror(ax),ay,(bx-ax)*sign,by-ay,4,587)
        if(impact>0)strike(s,3+i,'sling',25)
      }
      segment(b,mirror(49),596,53*sign,83,5)
      const before=s.angles[i]
      const speed=held[i]?12.4:7.8
      const target=held[i]?raised:rest
      const angle=before+clamp(target-before,-speed*dt,speed*dt)
      s.angles[i]=angle
      const f=flipper(i,angle)
      const spin=sign*(angle-before)/dt
      const impact=segment(b,f.x,f.y,f.dx,f.dy,27,0,spin)
      if(impact>199)strike(s,5+i,'bat',0)
    }
    if(b.y>831){
      s.left--
      s.mode=s.left?'next':'over'
      s.hits.push({name:'drain',t:s.tick*dt,x:320,y:804})
      s.angles=[rest,rest]
      s.orb=ball();s.remainder=0
    }
  }
  function advance(s,seconds,held){
    if(s.mode!=='play'||!Number.isFinite(seconds)||seconds<=0)return
    const ticks=seconds/dt+s.remainder
    const n=Math.floor(ticks+1e-9)
    s.remainder=ticks-n
    for(let i=0;i<n&&s.mode==='play';i++)step(s,held)
  }
  globalThis.Pinball={dt,r,rest,raised,pads,sling,flipper,fresh,launch,pause,step,advance}
})()
