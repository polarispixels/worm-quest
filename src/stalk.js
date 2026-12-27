import { fade, halo, oval, shape, snack, star, worm } from './art.js'
import { bubble, header } from './room.js'

const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
const {sin,cos,PI}=Math
const clamp=n=>Math.max(0,Math.min(1,n))
const green='#204816'

// A curling tip leads the main stem. The side shoots unfold as it passes.
function leaf(c,x,y,scale,side,tilt) {
  if (!scale) return
  c.save()
  c.translate(x,y)
  c.scale(side*scale,scale)
  c.rotate(tilt)
  shape(c,'M0 0 Q23 -32 59 -28',null,green,18)
  shape(c,'M0 0 Q23 -32 59 -28',null,'#70b82a',10)
  shape(c,'M34 -25 C32 -113 122 -101 183 -87 C154 -49 151 23 51 -7 Z',
    fade(c,-98,-3,'#e4fc62','#8dd728','#20851d','#116326'),green,6)
  shape(c,'M35 -21 Q92 -67 165 -82 M88 -55 L100 -80 M104 -60 L136 -44 M64 -38 L68 -68 M65 -39 L97 -21',
    null,'#cff264',5)
  shape(c,'M65 -77 Q81 -89 114 -90',null,'#f6ffaf',5)
  oval(c,124,-61,9,7,'#eafffdaf','#377b3e',2)
  oval(c,122,-64,4,3,'white')
  c.restore()
}

function vine(c,amount,t) {
  const x=u=>55*sin(4*PI*u)*sin(PI*u)+10*sin(t+u*10)*u
  const y=u=>-641*u
  const path=new Path2D()
  const wrap=new Path2D()
  for(let i=0;i<=120;i++) {
    const u=amount*i/120
    path.lineTo(x(u),y(u))
    wrap.lineTo(x(u)+32*sin(u*29),y(u))
  }
  for (const [stroke,w,color,dx] of [
    [path,73,green,0],[path,61,'#377b18',0],[path,44,'#69b916',-5],[path,15,'#b5ed3f',-16],
    [wrap,22,'#236117',0],[wrap,13,'#8bd82c',0],[wrap,4,'#dbff63',-3],
  ]) {
    c.save()
    c.translate(dx,0)
    c.strokeStyle=color
    c.lineWidth=w
    c.stroke(stroke)
    c.restore()
  }
  for(let i=0;i<8;i++) {
    const u=.05+i*.113
    const f=clamp((amount-u)*9)
    const side=i%2?-1:1
    leaf(c,x(u),y(u),(1.18-.51*u)*f,side,.18*sin(i*4)+.068*sin(t*2+i)-.8*(1-f))
    if (f===1 && i%3===1) {
      c.save()
      c.translate(x(u)-37*side,y(u)+8)
      for(let k=0;k<5;k++) {
        c.rotate(PI*.4)
        oval(c,0,-13,9,15,'#fffbed','#97702b',2)
      }
      oval(c,0,0,10,10,'#ffbe20','#884415',2)
      c.restore()
    }
  }
  for (const side of [-1,1]) leaf(c,x(amount),y(amount),.41*clamp(amount*12),side,-.52)
}

export function mapVine(c,t) {
  c.save()
  c.translate(856,683)
  c.scale(.27,.235)
  vine(c,1,t)
  c.restore()
  star(c,838,555,11+sin(t*4)*3)
}

function soil(c) {
  oval(c,0,6,61,24,'#6d310f64')
  oval(c,0,0,56,24,fade(c,-20,20,'#d38b42','#7a3712','#a95824'),'#5b2b0e',4)
  oval(c,0,-5,32,11,'#492510')
  for(let i=0;i<9;i++) oval(c,41*cos(i*.67),16*sin(i*.67),5,4,'#e6a553','#6f3517',1.6)
}

export function patch(c,game) {
  c.save()
  c.translate(125,523)
  soil(c)
  if (game.progress.stalk) {
    c.save()
    c.translate(-21,0)
    c.scale(.24,.16)
    vine(c,1,reduced.matches?0:game.time)
    c.restore()
  } else {
    const t=reduced.matches?0:game.time
    c.translate(0,-26+4*sin(3*t))
    shape(c,'M-10 -19 H10 V-4 H22 L0 16 L-22 -4 H-10Z','#ffed62','#74360b',4)
    star(c,-27,-18,7+4*sin(4*t))
  }
  c.restore()
}

const watcher={
  pos:{x:0,y:0}, dir:'right', state:'visiting',
  trail:Array.from({length:72},(_,i)=>({x:-2*i,y:14*(1-Math.exp(-i/9))})),
}

function climbPoint(p) {
  if (p<.28) {
    const a=Math.max(p,0)/.28
    return {x:525+311*a+Math.min(0,p)*850,y:790-58*sin(PI*a)}
  }
  const u=clamp((p-.28)/.72)
  return {x:836+55*sin(4*PI*u)*sin(PI*u),y:790-632*u}
}

function climb(c,age,t) {
  const f=clamp(age/1.95)
  const pos=climbPoint(f)
  c.save()
  c.translate(pos.x,pos.y)
  const scale=2.35-1.3*f
  c.scale(scale,scale)
  const trail=Array.from({length:95},(_,i)=>{
    const q=climbPoint(f-i*.002*scale)
    return {x:(q.x-pos.x)/scale,y:(q.y-pos.y)/scale}
  })
  worm(c,{state:'visiting',pos:{x:0,y:0},dir:f<.28?'right':'up',trail},t)
  c.restore()
  if (age>1.8) {
    c.globalAlpha=clamp((age-1.8)/.45)
    c.fillStyle='#f2fcff'
    c.fillRect(0,85,1672,856)
    c.globalAlpha=1
  }
}

export function drawStalk(c,g,garden) {
  const t=reduced.matches?0:g.time-g.plantedAt
  const age=reduced.matches||!g.growing?5:t
  const turn=clamp(age/.72)
  const height=clamp((age-.7)/2.65)
  const growth=height*height*(3-2*height)
  c.clearRect(0,0,1672,941)
  c.save()
  c.lineJoin=c.lineCap='round'
  c.save()
  c.translate(836,829)
  c.scale(2.8,2.2)
  soil(c)
  c.restore()
  if (turn<1) snack(c,'bean',550+286*turn,714-235*sin(PI*turn)+88*turn,2.1-turn,true)
  if (growth) {
    c.save()
    c.translate(836,823)
    c.globalCompositeOperation='lighter'
    halo(c,0,-641*growth,150,'#fff88385')
    c.globalCompositeOperation='source-over'
    vine(c,growth,t)
    for(let i=0;i<26;i++) {
      const p=(t*.45+i*.39)%1
      star(c,(i%2?-1:1)*(55+i*73%167),-growth*(610*p+42),14*sin(PI*p),'#fffcb0')
    }
    c.restore()
  }
  if (g.climbedAt!==undefined && g.time>=g.climbedAt) {
    climb(c,reduced.matches?1.95:g.time-g.climbedAt,t)
    c.restore()
    header(c,garden,g,'Level 5')
    return
  }
  c.translate(525,790-52*sin(PI*clamp((age-3.15)*1.5)))
  c.scale(2.35,2.35)
  watcher.state=age>3.15 && age<3.8?'won':'visiting'
  worm(c,watcher,t)
  c.restore()
  bubble(c,402,511,age<.8?'One bean...':age<3.25?'It’s growing!':'To the clouds!',407)
  header(c,garden,g,'Level 5')
}
