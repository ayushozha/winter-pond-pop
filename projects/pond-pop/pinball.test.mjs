import test from 'node:test'
import assert from 'node:assert/strict'
import './pinball.js'
const {fresh,launch,step,advance,pause,rest,raised,flipper,dt}=Pinball

test('launch once per ball, three missed catches drain, replay resets',()=>{
  const s=fresh()
  for(let i=0;i<3;i++){
    launch(s)
    const before=s.orb
    launch(s);assert.equal(s.orb,before)
    advance(s,22,[])
    assert.equal(s.left,2-i)
    assert.equal(s.mode,i===2?'over':'next')
  }
  assert.ok(s.score>0)
  launch(s)
  assert.deepEqual([s.left,s.mode,s.score,s.tick],[3,'play',0,0])
})
test('fixed time steps agree under different browser frame rates',()=>{
  function simulate(fps){
    const s=fresh();launch(s)
    for(let i=0;i<3*fps;i++)advance(s,1/fps,[false,false])
    return [s.tick,s.orb,s.score,s.hits]
  }
  for(const fps of [24,30,60,73,120,144])assert.deepEqual(simulate(fps),simulate(60))
})
test('pause freezes both ball and bats',()=>{
  const s=fresh();launch(s);pause(s)
  const paused=JSON.stringify(s)
  advance(s,90,[true,true])
  assert.equal(JSON.stringify(s),paused)
  pause(s);advance(s,.09,[true,false])
  assert.equal(s.angles[0],raised)
  assert.equal(s.angles[1],rest)
})
test('the moving surface transfers an upward impulse on either side',()=>{
  for(const i of [0,1]){
    const s=fresh();launch(s)
    const f=flipper(i,rest)
    s.orb={x:f.x+f.dx*.64,y:f.y+f.dy*.64-52,vx:0,vy:160}
    advance(s,.052,[!i,!!i])
    assert.ok(s.orb.vy<-220)
    assert.equal(s.hits.at(-1).name,'bat')
  }
})
test('each lily registers once on contact, a completed bank pays a bonus',()=>{
  const s=fresh();launch(s)
  for(const [x,y] of [[320,182],[190,357],[450,357]]){
    s.orb={x,y:y+88,vx:0,vy:-150}
    advance(s,.03,[])
  }
  assert.equal(s.score,800)
  assert.equal(s.sets,1)
  assert.equal(s.bank,0)
})
test('a directed rally changes the course of a launch and stays bounded',()=>{
  const s=fresh();launch(s)
  const until=[-1,-1]
  for(let i=0;i<240*21&&s.mode==='play';i++){
    const {x,y,vy}=s.orb
    assert.ok(x>20&&x<620&&y>20&&y<835)
    assert.ok(Math.hypot(s.orb.vx,vy)<1500)
    if(y>533&&vy>180){
      const index=x<320?0:1
      if(until[index]<i-.25/dt)until[index]=i+.126/dt
    }
    step(s,[i<until[0],i<until[1]])
  }
  assert.ok(s.sets>=1)
  assert.ok(s.hits.some(h=>h.name==='bat'))
})
