import { Game, Scene, CANVAS } from 'phaser'
import '@fontsource/fredoka/latin-600.css'
import '@fontsource/fredoka/latin-700.css'
import './style.css'
import { Quest, width, height } from './quest.js'
import { draw, snack, tunnels } from './art.js'

const el = id => document.getElementById(id)
const pad = [...document.querySelectorAll('[data-dir]')]
const keys = {
  ArrowUp:'up',ArrowRight:'right',ArrowDown:'down',ArrowLeft:'left',
  KeyA:'left',KeyS:'down',KeyD:'right',KeyW:'up'
}
const endings = {
  wall:['Oops, a wall!', 'Turn a little earlier at the corner.'],
  net:['In the net!', 'Try another tunnel around the ropes.'],
  caught:['Beetle catch!', 'Duck into a hole to hide from beetles.'],
  paused:['Taking a break', 'Find HOME. Each apple earns a bean. Steer early to turn at the next opening.'],
}
const badge = document.createElement('canvas')
badge.width=165
badge.height=100
const badgeContext=badge.getContext('2d')
badgeContext.lineCap='round'
snack(badgeContext,'apple',50,54,1.42,true)
snack(badgeContext,'bean',122,60,1.47,true)
el('badge').append(badge)

class Garden extends Scene {
  constructor() { super('garden') }
  preload() { this.load.image('garden',import.meta.env.BASE_URL + 'garden.png') }

  create() {
    this.add.image(0,0,'garden').setOrigin(0)
    const tunnel=this.textures.createCanvas('tunnel',width,height)
    tunnels(tunnel.context,this.textures.get('garden').getSourceImage())
    this.add.image(0,0,'tunnel').setOrigin(0)
    const canvas=document.createElement('canvas')
    canvas.width=width
    canvas.height=height
    this.ctx=canvas.getContext('2d')
    this.textures.addCanvas('actors',canvas)
    this.add.image(0,0,'actors').setOrigin(0)
    this.reset()
    this.bindControls()
  }

  reset() {
    this.quest=new Quest()
    this.fx=[]
    this.panel()
    el('status').textContent='Level 1. Use arrows, swipe, or tap a direction to start. Reach HOME.'
  }

  panel() {
    const g=this.quest
    const win=g.state==='won'
    const paused=g.state==='paused'
    const info=win ? ['Home at last!', 'Great job, Jack! You found ' + g.apples +
      (g.apples===1?' apple':' apples')+' and earned '+g.beans+(g.beans===1?' bean!':' beans!')] : endings[g.state]
    el('shade').hidden=!info
    el('board').inert=!!info
    if(!info) {
      document.activeElement.blur()
      return
    }
    el('title').textContent=info[0]
    el('message').textContent=info[1]
    el('action').textContent=win?'Play again':paused?'Resume':'Try again'
    el('reset').hidden=!paused
    el('action').focus({preventScroll:true})
  }

  pause() {
    this.quest.pause()
    this.panel()
  }

  steer(dir) {
    if (!el('shade').hidden) return
    this.quest.steer(dir)
    if(this.feedback) this.feedback.remove()
    pad.forEach(btn=>btn.classList.toggle('pressed',btn.dataset.dir===dir))
    this.feedback=this.time.delayedCall(130,()=>pad.forEach(btn=>btn.classList.remove('pressed')))
  }

  bindControls() {
    el('pause').onclick=()=>this.pause()
    el('action').onclick=()=>this.quest.state==='paused'?this.pause():this.reset()
    el('reset').onclick=()=>this.reset()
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
      if(keys[e.code]) {
        e.preventDefault()
        this.steer(keys[e.code])
      } else if(['KeyP','Escape'].includes(e.code)) this.pause()
      else if(e.code==='KeyR' && !el('shade').hidden) this.reset()
      else if(['Space','Enter'].includes(e.code) && document.activeElement.tagName!=='BUTTON') {
        e.preventDefault()
        if(el('shade').hidden) this.pause()
        else el('action').click()
      }
    })
    this.game.events.on('blur',()=>{
      if(['running','hidden'].includes(this.quest.state)) this.pause()
    })
  }

  update(_,ms) {
    const g=this.quest
    const before=g.state
    g.tick(Math.min(ms,80)/1000)
    if(g.state!==before) this.panel()
    for(const event of g.events) {
      if(event==='apple'||event==='bean') {
        this.fx.push({...g.pos,time:g.time})
        el('status').textContent=g.apples+' apples, '+g.beans+' beans'
      } else if(event==='hide') {
        el('status').textContent='Safe! Press '+Object.keys(g.at.ways)[0]+' to come out.'
      }
    }
    g.events.length=0
    this.fx=this.fx.filter(f=>g.time-f.time<=1)
    for(const btn of pad) btn.classList.toggle('queued',btn.dataset.dir===g.queue)
    draw(this.ctx,g,this.fx)
  }
}

new Game({
  type:CANVAS, parent:'garden', width, height, scene:Garden,
  backgroundColor:'#542c15', banner:false, audio:{noAudio:true},
  input:{touch:false,mouse:false}, fps:{target:60}
})
