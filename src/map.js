import { halo, star, worm } from './art.js'
import { header, trophy } from './room.js'
import { width, height } from './quest.js'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const {sin,PI} = Math
// Each stop sits just above the label of its painted landmark.
const path = u=>({x:270+376*u,y:530-55*sin(PI*u)**4+11*sin(4*PI*u)})

export class Travel {
  constructor(level) {
    this.level=level
    this.position=level-1
    this.facing=level===1?1:-1
    this.time=0
    this.enter=false
  }

  choose(level,enter) {
    if (level-1!==this.position) this.facing=Math.sign(level-1-this.position)
    this.level=level
    this.enter=enter
  }

  tick(dt) {
    this.time+=dt
    const target=this.level-1
    const step=reduced.matches?1:dt/.44
    if (Math.abs(target-this.position)<=step) {
      this.position=target
      return this.enter
    }
    this.position+=this.facing*step
    return false
  }
}

export function drawMap(c,game,garden,travel) {
  const t=reduced.matches?0:travel.time
  c.clearRect(0,0,width,height)
  c.save()
  c.lineCap=c.lineJoin='round'
  c.beginPath()
  for(let i=0;i<=120;i++) {
    const {x,y}=path(i/40)
    c.lineTo(x,y)
  }
  c.setLineDash([13,22])
  c.lineWidth=16
  c.strokeStyle='#fff0b5'
  c.stroke()
  c.lineWidth=9
  c.strokeStyle='#a54a1a'
  c.stroke()
  c.setLineDash([])
  for(const u of [0,1,2,3]) {
    const {x,y}=path(u)
    c.fillStyle='#ffdf56'
    c.strokeStyle='#763716'
    c.lineWidth=5
    c.beginPath()
    c.ellipse(x,y,29,19,0,0,2*PI)
    c.fill()
    c.stroke()
  }

  const {x,y}=path(travel.position)
  const sign=travel.facing
  c.save()
  c.translate(x+sign*58,y-38+4*sin(t*5))
  c.scale(1.16,1.16)
  worm(c,{
    dir:sign===1?'right':'left',pos:{x:0,y:0},
    trail:Array.from({length:62},(_,i)=>({x:-sign*i*2,y:19*(1-Math.exp(-i/7))}))
  },t)
  c.restore()
  halo(c,582,410,75+9*sin(t*4),'#ffbe2255')
  star(c,245,401,11+6*sin(t*3))
  star(c,1055,284,12-5*sin(t*3))
  star(c,1366,311,10+6*sin(t*4))
  trophy(c,game.progress.garden,426,761,t,'Garden')
  trophy(c,game.progress.cavern,836,761,t,'Cavern')
  trophy(c,game.progress.grotto,1246,761,t,'Grotto')
  c.restore()
  header(c,garden,game.progress,'Map')
}
