import { mapVine } from './stalk.js'
import { halo, star, worm } from './art.js'
import { header, trophy } from './room.js'
import { width, height } from './quest.js'

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
const {sin,PI} = Math
// Each stop sits just above the label of its painted landmark.
const stops=[[368,397],[828,397],[1296,397],[1277,737],[838,737],[385,737]]
function path(u) {
  const i=Math.floor(u), f=u-i
  const [x,y]=stops[i]
  const [endX,endY]=stops[i+1] || stops[i]
  // Skirt the right edge of the Cavern label before turning back to the Grotto.
  if (i===2) return {x:x+233*sin(PI*f)+(endX-x)*f,y:y+(endY-y)*f}
  return {x:x+(endX-x)*f,y:y-46*sin(PI*f)**2+9*sin(4*PI*f)}
}

export class Travel {
  constructor(level) {
    this.level=level
    this.position=level-1
    this.facing=level===1?1:-1
    this.time=0
    this.enter=false
  }

  neighbor(dir) {
    const n=this.level
    if (dir==='up') return n>=4?7-n:n
    if (dir==='down') return n<=3?7-n:n
    if (dir==='left') return [1,1,2,5,6,6][n-1]
    return [2,3,4,4,4,5][n-1]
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
  for(let i=0;i<=(stops.length-1)*40;i++) {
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
  for(const u of stops.keys()) {
    const {x,y}=path(u)
    c.fillStyle='#ffdf56'
    c.strokeStyle='#763716'
    c.lineWidth=5
    c.beginPath()
    c.ellipse(x,y,29,19,0,0,2*PI)
    c.fill()
    c.stroke()
  }

  if (game.progress.stalk) mapVine(c,t)
  const {x,y}=path(travel.position)
  const sign=travel.facing*(travel.position>=2.5?-1:1)
  c.save()
  c.translate(x+sign*58,y-38+4*sin(t*5))
  c.scale(1.16,1.16)
  worm(c,{
    dir:sign===1?'right':'left',pos:{x:0,y:0},
    trail:Array.from({length:62},(_,i)=>({x:-sign*i*2,y:19*(1-Math.exp(-i/7))}))
  },t)
  c.restore()
  halo(c,765,306,75+9*sin(t*4),'#ffbe2255')
  star(c,362,291,11+6*sin(t*3))
  star(c,1322,217,12-5*sin(t*3))
  star(c,1350,578,10+6*sin(t*4))
  star(c,878,545,12+5*sin(t*4))
  for(const [level,collection] of Object.entries(game.progress.collections)) {
    if (level==='6' && !game.progress.stalk) continue
    const [sx,sy]=stops[level-1]
    trophy(c,collection,sx-124,sy-177,t,'')
  }
  c.restore()
  header(c,garden,game.progress,'Map')
}
