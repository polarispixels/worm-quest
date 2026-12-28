import { drawStalk, patch } from './stalk.js'
import { Game, Scene, CANVAS } from 'phaser'
import '@fontsource/fredoka/latin-600.css'
import '@fontsource/fredoka/latin-700.css'
import './style.css'
import { Quest, superTime, width, height } from './quest.js'
import { Progress } from './progress.js'
import { Travel, drawMap } from './map.js'
import { draw, snack, star, tunnels } from './art.js'
import { drawRoom, header } from './room.js'

const el = id => document.getElementById(id)
const places = [...document.querySelectorAll('[data-place]')]
const pad = [...document.querySelectorAll('[data-dir]')]
const names = ['','Garden','Home','Crystal Cavern','Mushroom Grotto','Backyard','Sky']
const shortName = ['','garden','home','cavern','grotto','backyard','sky']
const keys = {
  ArrowUp:'up',ArrowRight:'right',ArrowDown:'down',ArrowLeft:'left',
  KeyA:'left',KeyS:'down',KeyD:'right',KeyW:'up'
}
const snackCount = g => g.apples+(g.apples===1?' apple, ':' apples, ')+
  g.beans+(g.beans===1?' bean':' beans')
const endings = {
  swooped:['Bird swoop!', 'Wait at a bend. Cross when the bird and its shadow fly away.'],
  soaked:['Splash!', 'Wait at the bend until the water stops. Go when the arrow turns green!'],
  net:['In the net!', 'Try another tunnel around the ropes.'],
  caught:['Beetle catch!', 'Duck into a hole to hide from beetles.'],
}
const badge = document.createElement('canvas')
badge.width=165
badge.height=100
const badgeContext=badge.getContext('2d')
badgeContext.lineCap='round'
function drawBadge(award) {
  badgeContext.clearRect(0,0,165,100)
  if (award) {
    snack(badgeContext,'gold',82,55,1.54,true)
    star(badgeContext,26,34,17,'#ffac03')
    star(badgeContext,140,58,15,'#ffac03')
    star(badgeContext,125,22,9,'#ffbe14')
  } else {
    snack(badgeContext,'apple',50,54,1.42,true)
    snack(badgeContext,'bean',122,60,1.47,true)
  }
}
el('badge').append(badge)

class Garden extends Scene {
  constructor() { super('garden') }
  preload() {
    this.load.setPath(import.meta.env.BASE_URL)
    for (const name of ['garden','burrow','treasure','sky-map','cavern','grotto','backyard','meadow','sky']) this.load.image(name,name+'.png')
  }

  create() {
    this.background=this.add.image(0,0,'garden').setOrigin(0)
    this.garden=this.textures.get('garden').getSourceImage()
    const tunnel=this.textures.createCanvas('tunnel',width,height)
    tunnels(tunnel.context,this.garden)
    this.tunnel=this.add.image(0,0,'tunnel').setOrigin(0)
    const canvas=document.createElement('canvas')
    canvas.width=width
    canvas.height=height
    this.ctx=canvas.getContext('2d')
    this.textures.addCanvas('actors',canvas)
    this.add.image(0,0,'actors').setOrigin(0)
    let storage
    try { storage=window.localStorage } catch { /* Private browsing may block access. */ }
    this.progress=new Progress(storage)
    this.reset(this.progress.home?2:1)
    this.bindControls()
  }

  reset(level=this.quest.replayLevel) {
    this.travel=null
    this.progress.read()
    // Home shows the next maze to play, or the one the worm just left.
    const maze=level===2 ? this.progress.next(this.quest?.replayLevel ?? 6) : level
    this.quest=new Quest(this.progress,maze)
    if (level===2) this.quest.visitHome()
    this.fx=[]
    el('status').textContent='Level '+level+'. '+names[level]+'. '+snackCount(this.quest)+
      (level===6?'. Watch the shadows. Wait for birds to fly away.':level===5?'. Go left to the soil or right toward HOME. Cross sprinklers on green.':level===4?'. Outrun the purple bug or hide in a hole.':level===3?'. Blue spirals teleport you.':'. Use arrows, swipe, or tap a direction to start.')+
      (this.quest.doorOpen?' HOME is open.':' Find every snack to open HOME.')
    this.panel()
  }

  toggleMap() {
    if (this.travel) {
      this.travel=null
    } else if (this.progress.map && el('shade').hidden && !['opening','climbing'].includes(this.quest.state)) {
      this.progress.read()
      this.travel=new Travel(this.quest.level)
      this.choose(this.quest.level)
    } else return
    this.panel()
  }

  choose(level,enter=false) {
    // A stage under a cover cannot be chosen by touch or keyboard.
    if (!this.progress.shown(level)) return
    this.travel.choose(level,enter)
    for (const btn of places) {
      btn.setAttribute('aria-pressed',Number(btn.dataset.place)===level)
      btn.hidden=!this.progress.shown(Number(btn.dataset.place))
    }
    const locked=!this.progress.stalk
    const hidden=[3,4,5,6].find(n=>!this.progress.shown(n))
    el('mapHint').textContent=hidden?'Reach HOME in the '+names[hidden-1]+' to find the next place!'
      :locked?'Plant a bean in the Backyard to reach Sky!':'Tap a place or use arrows and Enter'
    el('skyLabel').textContent=locked?'Grow vine':'Sky'
    for (const n of [3,4,5,6]) {
      const complete=this.progress[shortName[n]+'Complete']
      const button=places[n-1]
      button.classList.toggle('new',!complete)
      const planted=n===5 && this.progress.stalk
      if (n===6 && locked) button.setAttribute('aria-label','Grow a vine in the Backyard to reach Sky')
      else button.setAttribute('aria-label','Level '+n+', '+names[n]+(complete?', complete':'')+(planted?', beanstalk grown':''))
    }
    el('status').textContent=level===6 && locked?'Press Enter to go plant a bean in the Backyard.':names[level]+'. Press Enter to visit. '+this.rewardText(level)
  }

  rewardText(level=this.quest.level) {
    if (level===2) {
      const earned=Object.values(this.progress.collections).filter(c=>c.golden).length
      return 'You earned '+earned+' of '+Object.keys(this.progress.collections).length+' Golden Apples.'
    }
    const p=this.progress.collections[level]
    return p.golden?'Golden Apple earned! HOME is open.':p.count+' of '+p.total+' snacks. Find them all to open HOME.'
  }

  panel() {
    const g=this.quest
    const paused=g.state==='paused'
    const award=g.state==='award'
    const map=!!this.travel
    const inside=g.level===2
    // Announce the next place only on the visit that revealed it.
    const next=g.replayLevel+1
    const fresh=g.replayLevel===1?g.discovery
      :this.progress.complete(g.replayLevel) && this.progress.shown(next) && !this.progress.complete(next)
    const label='Worm Quest • '+(map?'Treasure map':'Level '+g.level)
    document.title=label
    el('board').setAttribute('aria-label',label)
    el('board').classList.toggle('inside',inside || map)
    el('board').classList.toggle('underground',g.level>=3 && !map)
    el('pad').hidden=inside || map || g.showingStalk
    el('soil').hidden=map || g.level!==5 || !(g.state==='ready' || g.atPatch)
    el('soil').textContent=g.atPatch?(this.progress.stalk?'See vine':'Plant bean!'):(this.progress.stalk?'Go to vine':'Go to soil')
    el('back').hidden=map || g.state!=='vine'
    el('climb').hidden=el('back').hidden || !this.progress.open(6)
    if (g.atPatch && !map) el('status').textContent=el('soil').textContent+'. Press Enter or go right to move.'
    if (g.state==='vine' && !map) el('status').textContent='Your beanstalk reaches the clouds! '+
      (this.progress.open(6)?'Press Enter to climb to Sky.':'Reach HOME in the Backyard, then climb to Sky. Press Enter to go back.')
    el('chest').hidden=map || !['room','treasure'].includes(g.state)
    el('chest').setAttribute('aria-label',g.state==='room'?'Open treasure chest':'Show treasure again')
    el('replay').hidden=el('scroll').hidden=map || g.state!=='treasure'
    el('replay').textContent='Play '+shortName[this.progress.next(g.replayLevel)]
    el('map').hidden=map || g.state==='climbing' || !this.progress.map || (inside && g.state!=='treasure')
    el('map').textContent=inside?'Treasure map':'Map'
    el('places').hidden=!map
    el('pause').classList.toggle('close',map)
    el('pause').textContent=map?'×':''
    el('pause').setAttribute('aria-label',map?'Close map':'Pause')
    this.tunnel.setVisible(g.level===1 && !map)
    if (map) this.background.setTexture('sky-map')
    else if (g.showingStalk) this.background.setTexture('meadow')
    else if (!inside) this.background.setTexture(shortName[g.level])
    else if (g.state==='room') {
      el('status').textContent='Level 2. Welcome home! '+snackCount(this.progress)+
        '. Tap the treasure chest or press Enter to open it.'
    } else if (g.state==='treasure') {
      el('status').textContent='Level 2. '+snackCount(this.progress)+(g.replayLevel>1?(this.progress.complete(g.replayLevel)?'. '+names[g.replayLevel]+' clear!':'. Welcome home!'):'. You found the crown and map!')+' Press Enter for the map. '+
        (fresh?'A new place is on the map! ':'')+this.rewardText()
    }
    const hint=inside ? (this.progress.map?'Choose the map or play again.':'Tap the chest to open it.')
      : g.showingStalk?'Your beanstalk reaches Sky!'
      : (g.level===6?'Go right, then up. Wait for the bird to fly away before going right.'
      : g.level===5?'Go left to the soil. For HOME go right, up, then right on green.'
      : g.level===4?'Reach HOME. Hide or use a spiral to lose the purple bug.'
      : g.level===3?'Reach HOME. Blue spirals teleport you. Go left to exit.':'Find HOME. Each apple earns a bean.')
    const info=this.wipe?['Start over?','This erases every snack, Golden Apple and checkmark, the map and the beanstalk on this device.']
      : award?['Golden Apple!', 'You found every snack in the '+names[g.level]+'! The HOME door is open.']
      : g.state==='caught' && g.chaser?['Bug caught you!','Hide in a dark hole or zip through a blue spiral.']
      : paused?['Taking a break',hint+' '+this.rewardText()]:endings[g.state]
    el('shade').hidden=!info
    el('board').inert=!!info
    if(!info) {
      document.activeElement.blur()
      return
    }
    drawBadge(award && !this.wipe)
    el('card').classList.toggle('award',award && !this.wipe)
    el('title').textContent=info[0]
    el('message').textContent=info[1]+(this.progress.storage?'':' Progress lasts only in this tab.')
    el('action').textContent=this.wipe?'Keep playing':award?'Keep going':paused?'Resume':'Try again'
    el('reset').hidden=!paused && !this.wipe
    el('reset').textContent=this.wipe?'Erase everything':'Restart '+shortName[g.replayLevel]
    el('home').hidden=this.wipe || inside || !this.progress.home
    el('action').focus({preventScroll:true})
  }

  // The hidden reset: five quick presses of 0, or five taps on the version in Pause.
  secret() {
    const now=performance.now()
    this.taps=(this.taps || []).filter(t=>now-t<3000)
    this.taps.push(now)
    if (this.taps.length<5) return
    this.taps=[]
    this.travel=null
    if (!['paused','net','caught','soaked','swooped','award'].includes(this.quest.state)) this.quest.pause()
    this.wipe=true
    this.wipeAt=now
    this.panel()
  }

  pause() {
    if (this.travel) return this.toggleMap()
    this.quest.pause()
    this.panel()
  }

  steer(dir) {
    if (this.travel) {
      document.activeElement.blur()
      this.choose(this.travel.neighbor(dir))
      return
    }
    if (!el('shade').hidden || this.quest.level===2) return
    if (this.quest.showingStalk) return
    this.quest.steer(dir)
    if(!el('soil').hidden && !this.quest.atPatch) this.panel()
    if(this.feedback) this.feedback.remove()
    pad.forEach(btn=>btn.classList.toggle('pressed',btn.dataset.dir===dir))
    this.feedback=this.time.delayedCall(130,()=>pad.forEach(btn=>btn.classList.remove('pressed')))
  }

  bindControls() {
    el('soil').onclick=()=>{
      if (this.quest.atPatch) this.quest.visitStalk()
      else if (this.quest.state==='ready') this.steer('left')
      this.panel()
    }
    el('climb').onclick=()=>{
      this.quest.climb()
      this.panel()
    }
    el('back').onclick=()=>{
      this.quest.leaveStalk()
      this.panel()
    }
    el('chest').onclick=()=>{
      this.quest.openChest(true)
      this.panel()
    }
    for (const btn of places) btn.onclick=()=>this.choose(Number(btn.dataset.place),true)
    el('map').onclick=el('scroll').onclick=()=>this.toggleMap()
    el('home').onclick=()=>this.reset(2)
    el('replay').onclick=()=>this.reset(this.progress.next(this.quest.replayLevel))
    el('version').onclick=()=>this.secret()
    el('pause').onclick=()=>this.pause()
    el('action').onclick=()=>{
      if (this.wipe) {
        this.wipe=false
        return this.panel()
      }
      if (this.quest.state==='paused') return this.pause()
      if (this.quest.state!=='award') return this.reset()
      this.quest.continueRun()
      this.panel()
    }
    el('reset').onclick=()=>{
      if (this.wipe) {
        // The button appears under a tapping finger. Ignore a tap that was already on its way.
        if (performance.now()-this.wipeAt<800) return
        this.wipe=false
        this.progress.clear()
        return this.reset(1)
      }
      this.reset()
    }
    for(const btn of pad) {
      btn.onpointerdown=e=>{
        e.preventDefault()
        this.steer(btn.dataset.dir)
      }
      btn.onclick=e=>{if(!e.detail) this.steer(btn.dataset.dir)}
    }
    let origin=null
    const area=el('garden')
    area.onpointerdown=e=>{
      area.setPointerCapture(e.pointerId)
      origin=[e.clientX,e.clientY]
    }
    area.onpointermove=e=>{
      if(!origin) return
      const dx=e.clientX-origin[0],dy=e.clientY-origin[1]
      if(Math.max(Math.abs(dx),Math.abs(dy))<16) return
      this.steer(Math.abs(dx)>Math.abs(dy)?(dx<0?'left':'right'):(dy<0?'up':'down'))
      origin=null
    }
    area.onpointerup=area.onpointercancel=()=>{origin=null}

    this.input.keyboard.on('keydown',e=>{
      if(e.ctrlKey||e.metaKey||e.altKey||e.repeat) return
      if(this.wipe && !['Space','Enter'].includes(e.code)) {
        // Only the buttons answer the question. Escape and P keep the game.
        if(['Escape','KeyP'].includes(e.code)) el('action').click()
        return
      }
      if(e.code==='Digit0') return this.secret()
      if(keys[e.code]) {
        e.preventDefault()
        this.steer(keys[e.code])
      } else if(['KeyP','Escape'].includes(e.code)) this.pause()
      else if(e.code==='KeyM') this.toggleMap()
      else if(e.code==='KeyR' && this.quest.state==='treasure' && !this.travel) el('replay').click()
      else if(e.code==='KeyR' && !el('shade').hidden && !this.travel) this.reset()
      else if(['Space','Enter'].includes(e.code) && document.activeElement.tagName!=='BUTTON') {
        e.preventDefault()
        if(!el('shade').hidden) el('action').click()
        else if(this.travel) this.choose(this.travel.level,true)
        else if(!el('soil').hidden) el('soil').click()
        else if(this.quest.state==='vine') el(this.progress.open(6)?'climb':'back').click()
        else if(this.quest.state==='room') el('chest').click()
        else if(this.quest.state==='treasure') this.toggleMap()
        else if(this.quest.level!==2) this.pause()
      }
    })
    this.game.events.on('blur',()=>{
      if(!this.travel && ['running','hidden','landed','vine','climbing'].includes(this.quest.state)) this.pause()
    })
  }

  update(_,ms) {
    const g=this.quest
    const dt=Math.min(ms,80)/1000
    if (this.travel) {
      if (this.travel.tick(dt)) {
        if (this.travel.level===6 && !this.progress.stalk) {
          // Choosing Sky before the vine grows takes the worm straight to the soil.
          this.reset(5)
          this.steer('left')
        } else if (this.travel.level===g.level) this.toggleMap()
        else this.reset(this.travel.level)
      } else {
        drawMap(this.ctx,g,this.garden,this.travel)
        return
      }
    }
    this.play(this.quest,dt)
  }

  play(g,dt) {
    const before=g.state
    const hadMap=this.progress.map
    const wasAtPatch=g.atPatch
    g.tick(dt)
    if (g.arrivedInSky) {
      this.reset(6)
      return this.play(this.quest,0)
    }
    if(g.state!==before || hadMap!==this.progress.map || wasAtPatch!==g.atPatch) this.panel()
    for(const event of g.events) {
      if(event==='apple'||event==='bean') {
        this.fx.push({...g.pos,time:g.time})
        el('status').textContent=snackCount(g)+(g.left?'. '+g.left+' to go.':'. HOME is open!')
      } else if(event==='pepper') {
        this.fx.push({...g.pos,time:g.time,text:'Super Worm!'})
        el('status').textContent='Super Worm! Eat the '+(g.level===6?'birds':'bugs')+' for '+superTime+' seconds.'
      } else if(event==='munch') {
        this.fx.push({...g.pos,time:g.time,text:'Yum!'})
        el('status').textContent='Yum! That one is gone for this try.'
      } else if(event==='calm') {
        el('status').textContent='Super Worm time is over. Watch out again.'
      } else if(event==='closed') {
        el('status').textContent='HOME is closed. Find '+g.left+' more '+(g.left===1?'snack':'snacks')+' to open it.'
      } else if(event==='warp') {
        el('status').textContent='Through the blue tunnel! Go left to move.'
      } else if(event==='hide') {
        el('status').textContent='Safe! Press '+Object.keys(g.at.ways)[0]+' to come out.'
      }
    }
    g.events.length=0
    this.fx=this.fx.filter(f=>g.time-f.time<=1)
    for(const btn of pad) btn.classList.toggle('queued',btn.dataset.dir===g.queue)
    if (g.showingStalk) {
      drawStalk(this.ctx,g,this.garden)
    } else if (g.level===2) {
      const opened=g.openedAt!==null && g.time-g.openedAt>=.22
      const texture=opened?'treasure':'burrow'
      if (this.background.texture.key!==texture) this.background.setTexture(texture)
      drawRoom(this.ctx,g,this.garden,opened)
    } else {
      draw(this.ctx,g,this.fx,patch)
      if (g.level>=3) header(this.ctx,this.garden,g,'Level '+g.level)
    }
  }
}

new Game({
  type:CANVAS, parent:'garden', width, height, scene:Garden,
  backgroundColor:'#542c15', banner:false, audio:{noAudio:true},
  input:{touch:false,mouse:false}, fps:{target:60}
})
