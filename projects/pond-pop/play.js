(() => {
  'use strict'
  const $=q=>document.querySelector(q)
  const main=$('main'),screen=$('#board'),g=screen.getContext('2d')
  const start=$('#start'),dialog=$('dialog'),sound=$('#sound')
  const buttons=[$('#left'),$('#right')]
  const reduce=matchMedia('(prefers-reduced-motion: reduce)')
  const cache=document.createElement('canvas'),sprites={}
  const keys=new Set(),pointers=new Map()
  const {fresh,launch,advance,pause,dt}=Pinball
  let game=fresh(),prior=0,width,height,ready=false,stamp=0,source,audio
  function effect(name){
    if(!window.AudioContext||sound.getAttribute('aria-pressed')!=='true')return
    audio??=new AudioContext()
    if(audio.state==='suspended')audio.resume().catch(()=>{})
    const info={
      launch:[238,840,.18],pad:[780,280,.11],bat:[175,68,.095],flip:[215,54,.054],
      sling:[354,953,.099],party:[1240,310,.29],drain:[318,59,.33]
    }
    const [a,b,d]=info[name]||info.flip
    const t=audio.currentTime,o=audio.createOscillator(),gain=audio.createGain()
    o.type=name==='party'?'triangle':'sine'
    o.frequency.setValueAtTime(a,t);o.frequency.exponentialRampToValueAtTime(b,t+d)
    gain.gain.setValueAtTime(.0001,t);gain.gain.exponentialRampToValueAtTime(.12,t+.004)
    gain.gain.exponentialRampToValueAtTime(.0001,t+d)
    o.connect(gain).connect(audio.destination);o.start(t);o.stop(t+d+.01)
  }
  const directions={a:0,d:1,arrowleft:0,arrowright:1}
  function held(){
    return [0,1].map(i=>[...keys].some(code=>directions[code]===i)||[...pointers.values()].includes(i))
  }
  function light(){
    const pair=held()
    main.dataset.flips=pair.map(v=>Number(v)).join('')
    buttons.forEach((b,i)=>b.dataset.on=String(pair[i]))
  }
  function clear(){keys.clear();pointers.clear();light()}
  function resize(){
    width=screen.clientWidth;height=screen.clientHeight
    const ratio=Math.min(2.25,devicePixelRatio||1,2450/Math.max(width,height))
    screen.width=Math.round(width*ratio);screen.height=Math.round(height*ratio)
    g.setTransform(screen.width/width,0,0,screen.height/height,0,0)
    paint(performance.now())
  }
  function paint(now){
    if(ready)Cabinet.scene(g,sprites,width,height,now*.001,game,cache,reduce.matches)
  }
  function status(){
    const {mode,score,left,sets}=game
    main.dataset.mode=mode
    const put=(q,v)=>{const el=$(q);if(el.textContent!==v)el.textContent=v}
    put('#points',String(score).padStart(4,'0'))
    const lives=$('#lives')
    if(lives.dataset.n!==String(left)){
      lives.dataset.n=left
      lives.setAttribute('aria-label',left+' balls')
      lives.replaceChildren(...Array.from({length:left},()=>document.createElement('i')))
      if(!left)lives.textContent='0'
    }
    put('#start',{ready:'Launch ↗',play:'Pause',next:'Next ball',over:'Play again',paused:'Resume'}[mode])
    const cue=mode==='over'?'Game over · '+sets+' bonuses':mode==='paused'?'Paused':
      mode==='next'?'Ball drained':game.tick*dt-game.bonus<1.35?'Party! +500':'A / D  ·  Flippers'
    put('#cue',cue)
    put('#reader',score+' points, '+left+' balls. '+cue)
  }
  function tick(now){
    const d=Math.max(0,(now-prior)/1000)
    prior=now
    const before=game.hits.length
    advance(game,d,held())
    const fresh=game.hits.slice(before)
    for(const hit of fresh.slice(-3))effect(hit.name)
    if(fresh.length||game.tick*dt-game.bonus<1.4||$('#cue').textContent==='Party! +500')status()
    if(game.mode!=='play'&&fresh.length)clear()
  }
  function animate(now){
    if(game.mode==='play'){
      tick(now);paint(now)
    }else if(game.mode!=='paused'&&!reduce.matches&&now-stamp>52){
      paint(now);stamp=now
    }
    requestAnimationFrame(animate)
  }
  function toggle(){
    if(!ready||dialog.open)return
    if(['paused','play'].includes(game.mode))pause(game)
    else{launch(game);effect('launch')}
    clear();prior=performance.now();status();paint(prior)
  }
  function reset(){
    if(dialog.open)dialog.close()
    game=fresh();clear();status();paint(performance.now())
  }
  function pauseOnExit(){
    clear()
    if(game.mode==='play'){pause(game);status();paint(performance.now())}
  }
  function dismiss(){dialog.close();if(game.mode==='paused'&&source==='play')toggle()}
  $('#help').onclick=()=>{
    source=game.mode;pauseOnExit();dialog.showModal()
  }
  $('#back').onclick=dismiss
  dialog.oncancel=e=>{e.preventDefault();dismiss()}
  $('#reset').onclick=reset
  start.onclick=toggle
  sound.onclick=()=>{
    sound.setAttribute('aria-pressed',String(sound.getAttribute('aria-pressed')==='false'))
    effect('flip')
  }
  for(const [i,el] of [...buttons,screen].entries()){
    el.onpointerdown=e=>{
      if(game.mode!=='play'||dialog.open)return
      const side=i===2?Number(e.clientX>=Cabinet.layout(width,height).x):i
      el.setPointerCapture(e.pointerId);pointers.set(e.pointerId,side)
      effect('flip');light()
    }
    el.onlostpointercapture=e=>{pointers.delete(e.pointerId);light()}
  }
  window.addEventListener('keydown',e=>{
    if(dialog.open||e.metaKey||e.altKey||e.ctrlKey)return
    const key=e.key.toLowerCase()
    if(key==='p'&&['play','paused'].includes(game.mode)){
      e.preventDefault();if(!e.repeat)toggle();return
    }
    if(e.code==='Space'&&e.target!==sound&&e.target!==$('#help')){
      e.preventDefault();if(!e.repeat&&game.mode!=='play')toggle();return
    }
    if(e.key==='r'||e.key==='R'){if(!e.repeat)reset();return}
    if(game.mode==='play'&&Object.hasOwn(directions,key)){
      e.preventDefault()
      if(!keys.has(key))effect('flip')
      keys.add(key);light()
    }
  })
  window.addEventListener('keyup',e=>{keys.delete(e.key.toLowerCase());light()})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)pauseOnExit()})
  window.addEventListener('blur',clear)
  window.addEventListener('resize',resize)
  Promise.all(['pool','frog','parts'].map(key=>{
    const img=sprites[key]=new Image()
    img.src='assets/'+key+'.png';return img.decode()
  })).then(()=>{
    cache.width=1280;cache.height=1690
    const ink=cache.getContext('2d');ink.setTransform(2,0,0,2,0,10);Cabinet.base(ink,sprites)
    start.disabled=false;ready=true;resize();reset();requestAnimationFrame(animate)
  }).catch(()=>{start.textContent='Reload'})
})()
