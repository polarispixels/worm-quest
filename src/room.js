import { counters, halo, snack, star, worm } from './art.js'
import { width, height } from './quest.js'

const {sin,cos,PI} = Math
const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
// A close-up of the same worm. Sample the curled-up tail in local coordinates.
const visitor = {
  pos:{x:0,y:0}, dir:'right',
  trail:Array.from({length:70},(_,i)=>({x:-i*2,y:21*(1-Math.exp(-i/7))})),
}

export function header(c, garden, stats, label='Level 2') {
  c.save()
  c.beginPath()
  c.roundRect(4,0,1665,85,42)
  c.clip()
  c.drawImage(garden,0,0,width,85,0,0,width,85)
  const cream=c.createLinearGradient(0,16,0,63)
  cream.addColorStop(0,'#ffe8c0')
  cream.addColorStop(1,'#ffdfae')
  c.fillStyle=cream
  c.beginPath()
  c.roundRect(722,16,228,48,24)
  c.fill()
  c.fillStyle='#58230e'
  c.font='700 42px Fredoka, sans-serif'
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillText(label,836,39)
  counters(c,stats)
  c.restore()
}

export function trophy(c,progress,x,y,t,name,scale=1) {
  c.save()
  c.translate(x,y)
  c.scale(scale,scale)
  c.lineWidth=5
  c.strokeStyle='#71360c'
  c.fillStyle=progress.golden?'#ffe481':'#ffedc1'
  c.beginPath()
  const half=name?154:94
  c.roundRect(-half,-36,2*half,72,36)
  c.fill()
  c.stroke()
  c.fillStyle='#63290b'
  c.font='700 30px Fredoka, sans-serif'
  c.textBaseline='middle'
  c.textAlign='center'
  const label=(name?name+' ':'')+progress.count+' / '+progress.total
  c.fillText(label,31,-1,2*half-88)
  snack(c,'gold',40-half,3,.93,true)
  if (progress.golden) {
    c.globalCompositeOperation='lighter'
    glitter(c,14-half,-16,11+4*sin(4*t))
    glitter(c,65-half,23,10-5*sin(4*t))
  }
  c.restore()
}

export function bubble(c,x,y,text,w) {
  c.save()
  c.translate(x,y)
  c.beginPath()
  c.roundRect(-w/2,-46,w,92,44)
  c.moveTo(22,43)
  c.lineTo(0,69)
  c.lineTo(-22,43)
  c.shadowColor='#46200688'
  c.shadowOffsetY=8
  c.shadowBlur=10
  c.strokeStyle='#74330f'
  c.lineWidth=10
  c.stroke()
  c.shadowColor='transparent'
  c.fillStyle='#fff1c8'
  c.fill()
  c.fillStyle='#60280b'
  c.font='700 49px Fredoka, sans-serif'
  c.textBaseline='middle'
  c.textAlign='center'
  c.fillText(text,0,-1)
  c.restore()
}

function glitter(c,x,y,size) {
  halo(c,x,y,size*2.8,'#ffb526bb')
  star(c,x,y,size,'#fffcd9')
}

// Scatter spinning coins outward from the heap, then let them fall past the rug.
function shower(c,age) {
  for (let i=0;i<30;i++) {
    const s=age-(i%6)*.055
    if (s<=0 || s>1.65) continue
    const vx=(i%2?1:-1)*(165+(i*103)%480)
    const vy=590+(i*131)%406
    const x=1023+vx*s, y=447-vy*s+780*s*s
    if (i%3===2) {
      glitter(c,x,y,10+5*sin(i+14*s))
      continue
    }
    c.save()
    c.translate(x,y)
    c.rotate(s*vx*.005)
    c.scale(.14+.86*Math.abs(cos(9*s+i)),1)
    c.lineWidth=3
    c.strokeStyle='#a84608'
    c.fillStyle='#ffc523'
    c.beginPath()
    c.arc(0,0,18,0,PI*2)
    c.fill()
    c.stroke()
    c.strokeStyle='#fff182'
    c.beginPath()
    c.arc(0,0,13,0,PI*2)
    c.stroke()
    star(c,0,0,9)
    c.restore()
  }
}

export function drawRoom(c,game,garden,opened) {
  const t=game.time-game.enteredAt
  const age=game.openedAt===null ? -1 : game.time-game.openedAt
  const motion=!reduced.matches
  const now=motion?t:0
  c.clearRect(0,0,width,height)
  c.save()
  c.lineCap=c.lineJoin='round'
  // Lantern light, and tiny sunlit dust motes crossing the window.
  c.globalCompositeOperation='lighter'
  halo(c,674,208,125+sin(4*now)*10,'#ffb2264a')
  halo(c,1399,304,103+sin(5*now)*9,'#ffac243d')
  for(let i=0;i<19;i++){
    const drift=(now*.11+i*.372)%1
    const x=213+(i*83)%378+15*sin(i+now)
    halo(c,x,630-400*drift,5+sin(i)*2,'#ffe886aa')
  }
  c.globalCompositeOperation='source-over'

  if (opened) {
    const gems=[[860,435],[1030,429],[1173,406],[1052,254],[1215,462],[802,250],[1162,744],[785,730],[1293,496],[915,355]]
    gems.forEach(([x,y],i)=>{
      const glint=Math.max(0,sin(3*now+i*1.94))**6
      if(glint>.01) glitter(c,x,y,glint*20)
    })
  } else {
    const glow=(1+sin(4*now))/2
    halo(c,1021,540,90+glow*65,'#fff78c85')
    glitter(c,1003,526,9+glow*11)
    glitter(c,781,448,6+10*(1-glow))
    glitter(c,1225,353,8+glow*9)
    if (age<0) bubble(c,1021,232+7*sin(3*now),'Open me!',305)
  }

  const arrival=motion ? Math.max(0,1-t/1.05)**3 : 0
  const leap=motion && opened ? Math.max(0,1-((age-.59)/.37)**2) : 0
  c.save()
  c.translate(527-410*arrival,677-102*leap)
  c.scale(2.52,2.52)
  visitor.state=leap>.2?'won':'visiting'
  worm(c,visitor,now)
  c.restore()
  const clear=game.replayLevel>2 && game.progress.complete(game.replayLevel)
  const greeting=clear?['Cavern','Grotto','Backyard','Sky'][game.replayLevel-3]+' clear!'
    :game.discovery?'A treasure map!':game.progress.stalk?'Our vine grew!':'Welcome home!'
  if (age>=1.3) bubble(c,426,478,greeting,445)
  if (game.progress.map) {
    const collections=Object.values(game.progress.collections)
    const earned=collections.filter(p=>p.golden).length
    trophy(c,{count:earned,total:collections.length,golden:earned===collections.length},210,857,now,'Awards',1.13)
    const name=['','Garden','','Cavern','Grotto','Backyard','Sky'][game.replayLevel]
    trophy(c,game.collection,588,857,now,name,1.13)
  } else trophy(c,game.progress.garden,410,857,now,'Garden')

  if (motion && age>=0 && age<.84) {
    const burst=age<.22 ? age/.22 : 1-(age-.22)/.62
    c.globalAlpha=burst
    c.globalCompositeOperation='lighter'
    halo(c,1021,475,170+360*burst,'#fff2a2')
    star(c,1021,500,190*burst,'#fff2abbf')
    c.globalCompositeOperation='source-over'
    c.globalAlpha=1
  }
  if (motion && opened && age<2.3) shower(c,age-.22)
  if (motion && t<.55) {
    c.fillStyle='#ffedab'
    c.globalAlpha=.86*(1-t/.55)**2
    c.fillRect(0,85,width,height)
  }
  c.restore()
  header(c,garden,game.progress)
}
