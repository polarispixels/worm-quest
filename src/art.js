// All characters are articulated at draw time. The head follows the route
// and the body samples the actual distance travelled, including around bends.
import { directions, superTime } from './quest.js'
const { sin,cos,PI } = Math
const cocoa='#551c10', ink='#390f0a'
function paint(c,p,fill,line,w=2) {
  if (fill) { c.fillStyle=fill; c.fill(p) }
  if (line) { c.lineWidth=w; c.strokeStyle=line; c.stroke(p) }
}
export function oval(c,x,y,rx,ry,fill,line,w,angle=0) {
  const p=new Path2D()
  p.ellipse(x,y,rx,ry,angle,0,2*PI)
  paint(c,p,fill,line,w)
}
export function shape(c,path,...args) { paint(c,new Path2D(path),...args) }
export function fade(c,y1,y2,...colors) {
  const g=c.createLinearGradient(0,y1,0,y2)
  colors.forEach((color,i)=>g.addColorStop(i/(colors.length-1),color))
  return g
}
export function halo(c,x,y,r,color) {
  const g=c.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color)
  g.addColorStop(1,'transparent')
  oval(c,x,y,r,r,g)
}
function shadow(c,w,h,y) {
  c.save()
  c.translate(0,y)
  c.scale(w,h)
  halo(c,0,0,1,'#522008a8')
  c.restore()
}
export function star(c,x,y,r,color='#fff9bc') {
  c.save()
  c.translate(x,y)
  c.scale(r,r)
  shape(c,'M0 -1.4 Q.1 -.1 1 0 Q.1 .1 0 1.4 Q-.1 .1 -1 0 Q-.1 -.1 0 -1.4',color)
  c.restore()
}

export function snack(c,type,x,y,s=1,hud=false) {
  c.save()
  c.translate(x,y)
  c.scale(s,s)
  if (!hud) shadow(c,34,9,type==='bean'?18:27)
  if (type==='apple' || type==='gold') {
    const gold=type==='gold'
    shape(c,'M0 -17 C-24 -34 -39 -4 -22 18 Q-13 30 0 24 Q14 31 24 14 C38 -10 19 -30 0 -17Z',
      gold ? fade(c,-21,25,'#fff795','#ffdf2e','#ffb409','#f08603')
        : fade(c,-21,25,'#ff7444','#f4402b','#c6211f'),gold?'#8f3a04':'#67130c',2.6)
    shape(c,'M-18 18 Q14 25 25 -5 Q27 12 10 22 Q2 23 -1 21 Q-12 23 -18 18',gold?'#db670559':'#af17176b')
    shape(c,'M-6 -15 Q0 -10 7 -16',null,'#ae2012',2)
    shape(c,'M0 -14 Q0 -26 -6 -29 Q-6 -35 0 -32 Q5 -28 3 -15Z','#91522a',ink)
    shape(c,'M3 -19 Q5 -36 25 -31 Q20 -15 3 -19Z',fade(c,-34,-17,'#c4e433','#76a31d','#50760e'),'#483406',2)
    shape(c,'M5 -20 Q13 -28 20 -28',null,'#516e13',1.6)
    oval(c,-15,-9,4,6,'#fff3ce',null,0,.65)
    oval(c,-21,-1,1.6,1.6,'#ffc482')
    if (gold) star(c,7,4,14,'#fffddd')
  } else {
    shape(c,'M-15 -5 C4 -5 1 -22 16 -19 C36 -15 19 18 -6 17 C-28 17 -30 -4 -15 -5Z',
      fade(c,-19,16,'#ffdd31','#ffe24b','#ffc022','#d88508'),'#8e4005',2.6)
    shape(c,'M-20 6 Q0 18 20 -6 Q14 10 -4 13 Q-15 14 -20 6','#f6a800')
    shape(c,'M-16 0 Q-1 2 8 -11 Q13 -17 17 -12',null,'#fff7a1',4)
    oval(c,-13,1,5,2.3,'#fffde5')
    oval(c,11,-12,3,3,'#fffce1')
  }
  c.restore()
}

function ropeNet(c,x,y,w,h) {
  c.save()
  c.translate(x,y)
  c.scale(w/80,h/72)
  const node=(i,j)=>[i*20-40+sin(j*1.5)*(2-i)*2,j*18-36+sin(i*1.5)*(2-j)*3]
  for(let i=0;i<5;i+=2) for(const flip of [true,false]) {
    const path=new Path2D()
    for(let j=0;j<=4;j++) path.lineTo(...(flip?node(i,j):node(j,i)))
    for(const [size,color] of [[10,'#592409'],[7,'#c48850'],[4.6,'#ffdf9a'],[2,'#fff3c1']]) {
      if(size===2) c.setLineDash([3,6])
      paint(c,path,null,color,size)
      c.setLineDash([])
    }
  }
  for(let i=0;i<5;i+=2) for(let j=0;j<5;j+=2) {
    const [a,b]=node(i,j)
    const r=(i===2||j===2)?5:10
    oval(c,a,b+3,r,r,'#934a21','#562209',2)
    oval(c,a,b,r,r,fade(c,b-r,b+r,'#ffe5ab','#dda061'),r===10?'#5e2c0b':'#986037',1.8)
    oval(c,a-r*.3,b-r*.4,r*.43,r*.24,'#fff0be',null,0,-.6)
  }
  c.restore()
}

function bug(c,b,t) {
  c.save()
  c.translate(b.x,b.y)
  c.scale(-b.dir,1)
  shadow(c,67,11,29)
  const pace=t*15
  for(let i=0;i<2;i++) {
    const x=63+i*13+4*sin(t*7)
    shape(c,'M'+x+' 4 q13 6 0 13 q21 -6 0 -13','#ffebc2b5')
  }
  for(let i=0;i<5;i++) {
    const x=-28+i*15
    const foot=x+sin(pace+i*3)*5+3*i-6
    const y=29-Math.max(0,cos(pace+i*3))*6
    const p='M'+x+' 12 Q'+x+' 23 '+foot+' '+y
    shape(c,p,null,ink,10)
    shape(c,p,null,'#85352a',5)
  }
  c.translate(0,1.5*sin(pace*2))
  oval(c,6,10,40,11,'#64251c',ink,3)
  shape(c,'M-32 9 C-26 -39 44 -43 49 8 Q49 15 37 14 L-23 13Z',
    fade(c,-27,14,'#ff9854','#fc5025','#b72513'),ink,3)
  shape(c,'M-26 0 Q-10 -32 19 -22',null,'#ffba70',3)
  oval(c,11,-18,8,4,'#9e271b')
  oval(c,31,-5,8,5,'#aa2418',null,0,.55)
  oval(c,-6,-16,9,3,'#ffe2a3',null,0,-.48)
  shape(c,'M-17 7 Q20 7 46 10',null,'#8f2113',2)
  shape(c,'M-34 1 Q-38 -26 -47 -17 M-25 0 Q-24 -21 -33 -20',null,ink,3)
  oval(c,-47,-17,3.5,3.5,'#793321',ink)
  oval(c,-28,6,23,18,fade(c,-13,24,'#b95c42','#742d25','#451626'),ink,3)
  for(const x of [-42,-26]) {
    oval(c,x,6,6,7,'#fff4db',ink,1.5)
    oval(c,x-2,5,3.5,4,ink)
    oval(c,x-1,4,1.5,1.5,'white')
  }
  shape(c,'M-49 -2 L-38 2 M-32 2 L-19 -6 M-39 17 Q-34 11 -29 15',null,ink,3)
  c.restore()
}

function face(c,x,y,t,flip,tilt,mood) {
  c.save()
  c.translate(x,y)
  c.scale(flip,1)
  c.rotate(tilt)
  const wiggle=3*sin(5*t)
  shape(c,'M-5 -22 q-2 -19 -12 '+(-12+wiggle)+' M3 -21 q5 -23 14 '+(-12-wiggle),null,'#61201a',3)
  oval(c,-17,-34+wiggle,3,3,'#571918')
  oval(c,17,-33-wiggle,3,3,'#571918')
  oval(c,0,0,28,26,fade(c,-26,26,'#fff3cf','#ffc1a6','#ff877f'),'#8e2027',3)
  shape(c,'M-22 -9 Q-16 -23 -4 -22',null,'#fff4dc',3)
  oval(c,-12,4,6,4,'#ff7871')
  oval(c,21,4,5,4,'#ff7970')
  const sad=['net','caught'].includes(mood)
  for(const a of [-2,17]) {
    if ((t%3.4)>3.24 || sad || mood==='won') {
      shape(c,'M'+(a-5)+' -5 q5 -8 10 0',null,cocoa,3)
    } else {
      oval(c,a,-7,6.6,8.5,'#fffae7')
      oval(c,a+1,-7,5.1,6.6,'#461214')
      oval(c,a+2,-9,2.2,2.5,'#fff')
    }
  }
  if(sad) oval(c,7,8,4,5,'#68181a')
  else {
    shape(c,'M-1 3 Q6 6 15 3 Q14 14 7 15 Q0 15 -1 3','#6c1515','#691217')
    shape(c,'M2 11 Q5 7 12 11 Q7 18 2 11','#ff7674')
  }
  c.restore()
}

// The painted path dips below one outcrop between the apple and the fork.
function onPath(p) {
  if (p.y!==686 || p.x<675 || p.x>839) return p
  return {x:p.x,y:p.y+34*Math.min(1,(p.x-675)/74,(839-p.x)/36)}
}
export function worm(c,g,t) {
  const p=onPath(g.pos), d=directions[g.dir]
  const hiding=g.state==='hidden'||(g.state==='paused' && g.beforePause==='hidden')
  if (hiding) {
    c.save()
    c.translate(p.x,p.y-(g.at.id==='nest'?18:3))
    for (const x of [-9,9]) {
      oval(c,x,0,6,t%3.4>3.22?1:8,'#fff4de')
      if (t%3.4>3.22) continue
      oval(c,x+2*sin(t*4),0,3.7,5,ink)
      oval(c,x-1,-2,1.5,1.5,'white')
    }
    c.translate(0,47)
    c.rotate(Object.keys(g.at.ways)[0]==='right'?0:PI/2)
    c.translate(5*sin(t*6),0)
    shape(c,'M-16 -8 H2 V-19 L23 0 L2 19 V8 H-16 Z','#fffbcc','#78431f',3)
    c.restore()
    return
  }
  const path=new Path2D(), samples=[]
  let len=0, last=p
  for (const sample of g.trail) {
    const q=onPath(sample)
    len += Math.hypot(last.x-q.x,last.y-q.y)
    if (len>118) break
    const a=Math.atan2(q.y-last.y,q.x-last.x)
    const wave=8*sin(len*.052-t*5)*Math.min(1,len/30)
    const x=q.x-sin(a)*wave, y=q.y+cos(a)*wave
    path.lineTo(x,y)
    samples.push({x,y,a,len})
    last=q
  }
  if(samples.length>1) {
    for(const [dy,size,color] of [[13,34,'#782b1440'],[8,34,'#82320e40'],[0,33,'#94202c'],[0,28,'#f46b70'],[-2,24,'#ff9992'],[-6,13,'#ffb7a7']]) {
      c.save()
      c.translate(0,dy)
      paint(c,path,null,color,size)
      c.restore()
    }
    for(let k=20;k<115;k+=21) {
      const q=samples.find(v=>v.len>=k)
      if(!q) break
      c.save()
      c.translate(q.x,q.y)
      c.rotate(q.a)
      shape(c,'M0 -12 Q-6 0 0 12',null,'#db4a537a',3.5)
      c.restore()
      oval(c,q.x-5,q.y-8,4,2,'#ffe9c7ac')
    }
  }
  if(g.state==='ready'||(g.state==='running'&&g.to&&samples.length>43)) {
    const tail=samples[samples.length-1]
    for(let k=0;k<2;k++) {
      const d=33+sin(t*6)*5
      const y=p.y+k*13-4
      if(tail.x<p.x-90 && Math.abs(tail.y-p.y)<24) {
        shape(c,'M'+(tail.x-d-13+k*4)+' '+y+' h19',null,'#fff3d0be',4.5)
      }
    }
  }
  const extra=g.state==='won'?16:0
  face(c,p.x,p.y-11+sin(t*5)*2-extra,t,
    d[0]===-1?-1:1,d[1]*.51+sin(t*4)*.055,g.state)
}
// Carve the spur to the bottom hideout from a patch of the sandy floor.
// The rim, roots and leaf litter are cached on a static Phaser layer.
export function tunnels(c,background) {
  // Continue the apple lane through the dividing column. Feather a section
  // of the same path so the collidable opening reads clearly on the board.
  c.save()
  c.beginPath()
  c.moveTo(374,661)
  c.quadraticCurveTo(404,647,404,619)
  c.lineTo(405,613)
  c.lineTo(481,614)
  c.lineTo(507,635)
  c.lineTo(507,713)
  c.quadraticCurveTo(477,709,486,756)
  c.lineTo(396,756)
  c.lineTo(373,703)
  c.closePath()
  c.clip()
  c.drawImage(background,563,611,133,148,374,609,133,148)
  const edges=c.createLinearGradient(373,0,508,0)
  for(const [u,color] of [[0,'black'],[.24,'transparent'],[.82,'transparent'],[1,'black']])
    edges.addColorStop(u,color)
  c.globalCompositeOperation='destination-out'
  c.fillStyle=edges
  c.fillRect(370,603,145,160)
  c.fillStyle=fade(c,612,634,'black','transparent')
  c.fillRect(370,608,145,30)
  c.fillStyle=fade(c,738,754,'transparent','black')
  c.fillRect(370,725,145,34)
  c.restore()
  c.save()
  for(const [x,y,r] of [[392,717,6],[407,716,7],[421,721,8],[467,727,6],[474,723,7],[481,728,5],[478,736,5]]) {
    oval(c,x,y,r*.68,r*1.3,fade(c,y-7,y+8,'#c6c431','#80800b'),'#7b6a0c',.85,x*.71)
  }
  c.restore()
  c.save()
  c.lineCap='round'
  const p=new Path2D('M1253 695 Q1286 708 1321 695 Q1318 726 1323 740 L1321 765 Q1319 784 1341 795 L1340 815 H1234 V793 Q1256 788 1253 757Z')
  c.clip(p)
  c.drawImage(background,554,649,142,55,1215,692,146,130)
  const g=c.createLinearGradient(1251,0,1323,0)
  for (const [u,color] of [[0,'#652308bf'],[.26,'#73350012'],[.72,'#73350012'],[1,'#60300096']])
    g.addColorStop(u,color)
  c.fillStyle=g
  c.fillRect(1230,695,115,122)
  c.fillStyle=fade(c,699,793,'#2e0f02','#7230076b','#f9a55400')
  c.fillRect(1230,695,115,120)
  c.globalCompositeOperation='destination-out'
  c.fillStyle=fade(c,775,812,'#00000000','#000')
  c.fillRect(1230,775,115,45)
  c.restore()
  c.save()
  c.lineCap='round'
  for (const sign of [-1,1]) {
    c.save()
    c.translate(1287,0)
    c.scale(sign,1)
    shape(c,'M44 718 Q32 730 33 744 T39 782',null,'#5122079c',5)
    shape(c,'M44 718 Q32 730 33 744 T39 782',null,'#9d531f',2)
    shape(c,'M39 720 Q35 735 29 738 T22 755 M28 740 L30 748',null,'#793b0e',4)
    shape(c,'M39 720 Q35 735 29 738 T22 755 M28 740 L30 748',null,'#dda057',2)
    for(let j=0;j<12;j++){
      const y=716+sin(j*2.7)*6+(j>7?j*2:0)
      oval(c,38+sin(j*4.2)*5,y,5,8,fade(c,y-8,y+8,'#c7c22c','#959318','#66700c'),'#71650e',.7,j*3.7)
    }
    for(const [x,y,r] of [[41,768,7],[46,777,4],[33,783,3]]) {
      oval(c,x,y,r,r*.8,fade(c,y-r,y+r,'#dca774','#98532b'),'#603314',1,-.4)
      oval(c,x-1,y-r*.38,r*.64,r*.16,'#f0c58c96',null,0,-.5)
    }
    c.restore()
  }
  c.restore()
}
function score(c,value,x,y) {
  c.font='700 53px Fredoka, sans-serif'
  c.textBaseline='middle'
  c.textAlign='center'
  c.fillStyle='#fff7d6'
  c.fillText(value,x,y+2)
  c.fillStyle='#57250f'
  c.fillText(value,x,y)
}
function den(c,{x,y}) {
  c.save()
  c.translate(x,y-4)
  oval(c,0,3,47,43,'#402431','#291128',4)
  oval(c,0,0,45,42,fade(c,-40,40,'#b78573','#834a41','#462039'),'#462136',3)
  for(let i=0;i<9;i++) {
    const a=i*2*PI/9
    const x=40*cos(a),y=36*sin(a)
    oval(c,x,y,14,8,fade(c,y-7,y+8,'#ca9173','#8b4a31','#59302d'),'#501e24',2,a+PI/2)
  }
  oval(c,0,1,34,31,fade(c,-31,35,'#120714','#210c10','#4f210b'),'#3d1e25',3)
  shape(c,'M7 -34 Q31 -57 48 -20 Q16 -14 7 -34',fade(c,-46,-22,'#c9f85d','#559829'),'#304021',2.5)
  shape(c,'M8 -33 Q23 -37 39 -24',null,'#416315',2)
  c.restore()
}

function portal(c,{x,y},t,age) {
  c.save()
  c.translate(x,y)
  c.globalCompositeOperation='lighter'
  halo(c,0,0,99+6*sin(t*4),'#2cd5ffae')
  c.globalCompositeOperation='source-over'
  oval(c,0,3,50,49,'#162050','#271447',4)
  oval(c,0,0,49,48,fade(c,-50,50,'#b5ffff','#1dabed','#1173b6'),'#0f4376',3)
  oval(c,0,0,41,40,fade(c,-44,44,'#0f235a','#1544a1','#00b8fc'),'#19488a',3)
  for(let i=0;i<8;i++){
    c.rotate(PI/4)
    shape(c,'M-8 -46 L0 -57 L8 -46 L0 -36Z','#7bffff','#144b8c',2)
    shape(c,'M0 -53 L6 -46 L0 -39Z','#f6ffff')
  }
  c.save()
  c.rotate(-2.5*t)
  const swirl=new Path2D()
  for(let i=0;i<=90;i++) {
    const a=i*.138,r=2+i*.35
    swirl.lineTo(r*cos(a),r*sin(a))
  }
  c.lineWidth=11
  c.strokeStyle='#47dfff'
  c.stroke(swirl)
  c.lineWidth=5
  c.strokeStyle='#e6ffff'
  c.stroke(swirl)
  c.restore()
  for (let i=0;i<6;i++) {
    const a=i*PI/3+t
    star(c,57*cos(a),57*sin(a),4+4*sin(t*6+i),'#f0ffff')
  }
  if (age>=0 && age<.88) {
    c.globalAlpha=1-age/.88
    c.globalCompositeOperation='lighter'
    const r=48+110*age
    oval(c,0,0,r,r,null,'#89f8ff',8)
    for(let i=0;i<12;i++)star(c,r*cos(i*PI/6),r*sin(i*PI/6),16,'#d4ffff')
  }
  c.restore()
}

const reduced=window.matchMedia('(prefers-reduced-motion: reduce)')
function crystalLights(c,t) {
  for(const [x,y] of [[1421,171],[1312,592],[645,418],[140,840]]) {
    halo(c,x,y,85+6*sin(3*t+x),'#ff921839')
  }
  for(const [x,y] of [[91,685],[557,222],[1067,382],[1305,711],[1627,875],[732,580],[1610,204],[861,890]]) {
    halo(c,x,y+32,88,'#6654fa4a')
    star(c,x,y,5+5*sin(3*t+x),'#c9feff')
  }
}

function mushroomLights(c,t) {
  for (const [x,y] of [[110,710],[210,760],[245,400],[559,602],[928,233],[1188,412],[1571,592],[1462,159]]) {
    halo(c,x,y,80+8*sin(3*t+x),'#ff8e3650')
    for (let i=0;i<4;i++) {
      const a=2*t+i*2+x
      const u=x+58*cos(a*.35),v=y-39+26*sin(a*.5)
      halo(c,u,v,11,'#ffc23695')
      star(c,u,v,3+3*cos(a),'#fff298')
    }
  }
}

function underground(c,game,t) {
  c.save()
  if (reduced.matches) t=0
  c.globalCompositeOperation='lighter'
  if (game.level===4) mushroomLights(c,t)
  else crystalLights(c,t)
  c.globalCompositeOperation='source-over'
  for(const denId of ['westDen','eastDen']) den(c,game.board[denId])
  for(const id of ['blueWest','blueEast']) portal(c,game.board[id],t,t-game.warpedAt)
  if (game.state==='landed') {
    c.translate(game.pos.x-86+5*sin(5*t),game.pos.y)
    shape(c,'M20 -9 H-2 V-22 L-27 0 L-2 22 V9 H20 Z','#cbffff','#143f7c',5)
  }
  if (game.state==='ready') {
    const label=new Path2D()
    if (game.level===4) {
      c.translate(267,9)
      c.scale(.8,1)
    }
    label.roundRect(179,384,424,64,31)
    paint(c,label,fade(c,380,447,'#ffffff','#a9faff'),'#163e72',5)
    c.font='700 31px Fredoka, sans-serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle='#11345d'
    c.fillText(game.level===4?'Outrun the purple bug!':'Blue spirals teleport you!',391,415,393)
  }
  c.restore()
}

// A purple scarab with a golden lightning stripe, luminous antennae and six feet.
function hunter(c,b,t) {
  c.save()
  const asleep=b.headStart>0
  const move=!asleep && b.to && !reduced.matches
  const beat=move?t*17:0
  const edge='#311549'
  c.translate(b.x,b.y)
  shadow(c,58,10,29)
  c.save()
  c.scale(b.facing,1)
  if (move) c.rotate(.34*Math.sign(b.to.y-b.y))
  for (let i=0;i<6;i++) {
    const x=-34+i*13
    const foot=x+6*sin(beat+PI*i)
    const y=29-7*Math.max(0,cos(beat+PI*i))
    shape(c,'M'+x+' 4 Q'+(x-6)+' 19 '+foot+' '+y+' h-5',null,edge,6)
    oval(c,foot-3,y,5,3,'#7e50c5',edge,2)
  }
  c.translate(0,asleep?3+2*sin(3*t):1.6*sin(beat*2))
  oval(c,-9,5,40,19,'#4d2367',edge,3)
  shape(c,'M-50 5 C-48 -39 14 -52 30 5 Q-11 20 -50 5Z',
    fade(c,-34,12,'#e8a6ff','#ae53f1','#7723bf','#51208a'),edge,3)
  shape(c,'M-41 -10 Q-32 -28 -12 -27',null,'#f4d6ff',4)
  shape(c,'M-9 -30 L-29 -6 L-16 -7 L-25 10 L4 -15 L-9 -14 L3 -29Z',
    fade(c,-24,12,'#fffcb4','#ffb41e'),'#854123',1.7)
  for (const offset of [-1,1]) {
    const x=30+offset*20
    const h=-30+offset*3*sin(beat*.5+t)
    shape(c,'M30 -5 Q'+(x+3)+' -35 '+x+' '+h,null,edge,4)
    halo(c,x,h,14,'#ffb821c0')
    oval(c,x,h,5,5,'#ffe361',edge,2)
  }
  oval(c,29,0,24,22,fade(c,-22,20,'#a268cc','#602c92','#34194e'),edge,3)
  for (const offset of [-1,1]) {
    c.save()
    c.translate(32+offset*10,-2)
    if (asleep) shape(c,'M-6 0 Q0 7 6 0',null,'#fff1dc',3)
    else {
      oval(c,0,0,8,10,'#fff8ce',edge,1.8)
      oval(c,1,1,4.5,6.5,edge)
      oval(c,3,-2,1.8,2,'#fff')
      if (!b.lost) {
        c.rotate(-offset*.43)
        shape(c,'M-9 -9 H9',null,edge,4)
      }
    }
    c.restore()
  }
  if (b.lost) oval(c,32,13,4,4,edge)
  else shape(c,'M25 11 Q31 17 39 10',null,'#f8cdee',2.4)
  c.restore()
  if (asleep || b.lost) {
    c.font='700 32px Fredoka, sans-serif'
    c.textAlign='center'
    c.lineWidth=5
    c.strokeStyle=edge
    c.fillStyle='#fff3ab'
    const text=asleep?'Zz':'?'
    c.strokeText(text,0,-39)
    c.fillText(text,0,-39)
  }
  c.restore()
}

function gardenLights(c,t) {
  c.globalCompositeOperation='lighter'
  halo(c,1468,215,103+sin(t*3)*12,'#ff9d1929')
  halo(c,1384,190,62+sin(t*5)*4,'#ff911942')
  for(let i=0;i<8;i++) {
    const phase=(i/8+t*.22)%1
    const x=1383+(i*93)%132+10*sin(t*2+i)
    const y=343-112*phase
    star(c,x,y,4*sin(phase*PI),'#ffea89')
  }
  c.globalCompositeOperation='source-over'
}

// The green arrow disappears before the jets start. All three states use a
// different silhouette so the crossing can be read without relying on color.
function sprinkler(c,s,state,t) {
  c.save()
  c.translate(s.x,s.y)
  const dry=state==='dry', wet=state==='wet'
  const steel='#173d51'
  const metal=fade(c,27,57,'#bff9ff','#3f96ad','#224065')
  oval(c,0,49,47,11,'#54230057')
  oval(c,0,45,38,12,metal,steel,4)
  shape(c,'M-18 42 V23 H18 V42 Q0 55 -18 42',metal,steel,4)
  oval(c,0,26,29,12,fade(c,15,39,'#f7fcff','#42b2e0'),steel,4)
  for(let i=-1;i<=1;i++) oval(c,i*14,25,4,4,steel)
  if (wet) {
    oval(c,0,-2,57,42,'#199bee66')
    for (let i=-2;i<=2;i++) {
      const x=i*26
      const y=-48+Math.abs(i)*13+6*sin(11*t+i)
      c.beginPath()
      c.moveTo(i*7,24)
      c.quadraticCurveTo(x*.65,y-42,x,y)
      c.lineWidth=12
      c.strokeStyle='#0965ac'
      c.stroke()
      c.lineWidth=7
      c.strokeStyle='#71ecff'
      c.stroke()
      const p=(t*2.7+i*.17+1)%1
      oval(c,x*(1+.17*p),y+52*p*p,6,9,'#99fcff','#136ba3',2)
      oval(c,x*(1+.17*p)-2,y+52*p*p-2,2.4,4,'white')
    }
    star(c,26,-35,8+4*sin(t*10),'white')
  } else {
    c.translate(0,-35+(dry?0:4*sin(t*10)))
    halo(c,0,0,53,dry?'#d9ff8bbd':'#ffae29ce')
    if (dry) {
      shape(c,'M-30 -10 H3 V-23 L33 0 L3 23 V10 H-30Z','#67c428','#2b551a',7)
      shape(c,'M-30 -10 H3 V-23 L33 0 L3 23 V10 H-30Z',null,'#fffcd5',3)
    } else {
      shape(c,'M0 -34 L36 24 H-36 Z','#ffcb21','#9f3707',5)
      shape(c,'M0 -14 V2',null,'#792109',8)
      oval(c,0,13,4,4,'#792109')
      for(let i=-1;i<=1;i+=2) oval(c,i*31,45+3*sin(t*13),5,8,'#7af7ff','#1b6ca4',2)
    }
  }
  c.restore()
}

function backyard(c,game) {
  const t=reduced.matches?0:game.time
  for(const [x,y] of [[542,365],[1165,622]]) {
    c.save()
    const phase=(t*.65+x)%1
    c.globalAlpha=.68*(1-phase)
    oval(c,x,y,10+78*phase,4+24*phase,null,'#ddfcff',3)
    c.restore()
    star(c,x-73,y-38,6+5*sin(4*t+x),'#fffddc')
    star(c,x+58,y+29,6+5*cos(4*t+y),'#fffddc')
  }
  for(const [i,s] of game.sprinklers.entries()) sprinkler(c,s,game.spray(i),t)
  if (game.state==='ready') {
    c.save()
    const label=new Path2D()
    label.roundRect(357,390,376,63,31)
    paint(c,label,fade(c,390,453,'#fffff2','#dcff96'),'#325d11',5)
    c.font='700 33px Fredoka, sans-serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle='#27430c'
    c.fillText('Go on green arrows!',545,420,350)
    c.restore()
  }
}

// Cast a distinct winged shadow on the path before the bird comes down.
function songbird(c,game,i,t) {
  const b=game.birds[i]
  const f=game.flight(i)
  if (f.phase==='clear') return
  const diving=f.phase==='dive'
  const wing=sin(t*14+i)
  const spread=diving?1:.58+.42*f.warning
  const lift=diving?f.u*f.u:1
  const {x,y}=f
  const shadowX=diving?x:b.x-12+22*f.warning
  c.save()
  c.translate(shadowX,b.y)
  c.scale(spread,spread)
  c.globalAlpha=diving?.58:.5+.25*f.warning
  const shade='#39203f'
  shape(c,'M-15 0 Q-44 -50 -73 -29 Q-44 -23 -44 -1 Q-54 8 -65 7 Q-37 24 -12 9 L14 9 Q37 24 65 7 Q54 8 44 -1 Q44 -23 73 -29 Q44 -50 15 0 Z',shade)
  oval(c,0,0,28,25,shade)
  c.restore()
  if (!diving) {
    c.save()
    c.translate(shadowX,b.y)
    c.font='700 42px Fredoka, sans-serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle='#fff7b0'
    c.fillText('!',0,-2)
    c.restore()
  }

  c.save()
  c.translate(x,y-(b.y<220?3:10))
  const size=1.06-.32*lift
  c.scale(size,size)
  if (diving) c.globalAlpha=Math.min(1,6*(1-f.u))
  else c.globalAlpha=Math.min(1,7*f.warning)
  c.rotate(diving?-.7*f.u:.12)
  const edge='#35214b'
  const [base,light]=[['#215cc4','#5bf3ff'],['#9842bf','#ff99eb'],['#ce4240','#ffd543']][b.kind]
  const feathers=fade(c,-36,19,light,base)
  shape(c,'M-20 -6 Q-54 0 -65 -16 Q-65 2 -52 7 L-61 17 Q-45 25 -16 11Z',feathers,edge,4)
  shape(c,'M5 -9 Q-10 -39 13 -54 Q20 -21 28 -10Z',feathers,edge,4)
  oval(c,0,0,39,28,feathers,edge,4)
  oval(c,10,10,25,16,'#fff6cb')
  oval(c,24,-12,24,23,feathers,edge,3)
  shape(c,'M40 -15 L62 -6 L40 1 Q36 -8 40 -15','#ffad17','#873716',3)
  oval(c,29,-15,10,12,'#fffdef',edge,2)
  oval(c,33,-14,5,7,edge)
  oval(c,34,-17,2,2,'white')
  oval(c,22,-2,6,3,'#ff9399')
  shape(c,'M15 -29 L36 -23',null,edge,4)
  c.save()
  c.rotate(.64*wing)
  shape(c,'M-2 3 Q-24 -4 -47 -46 Q-55 -34 -49 -21 L-61 -28 Q-60 -11 -50 -7 L-61 -9 Q-37 27 -2 3Z',feathers,edge,4)
  shape(c,'M-42 -18 Q-30 -3 -17 0',null,light,4)
  c.restore()
  c.restore()
}

function sky(c,game,t) {
  c.save()
  if (reduced.matches) t=0
  for(let i=0;i<game.birds.length;i++) songbird(c,game,i,t)
  star(c,1450,190,9+4*sin(t*4))
  star(c,395,873,8+5*sin(t*4+2))
  star(c,870,116,9+3*cos(t*4))
  if (game.state==='ready') {
    const label=new Path2D()
    label.roundRect(348,391,386,61,30)
    paint(c,label,fade(c,391,452,'#fff','#c3edff'),'#234075',5)
    c.font='700 33px Fredoka, sans-serif'
    c.textAlign='center'
    c.textBaseline='middle'
    c.fillStyle='#163365'
    c.fillText('Wait for birds to pass!',541,420,354)
  }
  c.restore()
}

// A glossy chili with a curled stem. Its warm glow marks it as a power, not a snack.
function pepper(c,x,y,t) {
  if (reduced.matches) t=0
  c.save()
  c.translate(x,y+3*sin(t*3))
  c.globalCompositeOperation='lighter'
  halo(c,0,2,46+6*sin(t*5),'#ff7a2a8c')
  c.globalCompositeOperation='source-over'
  shadow(c,26,8,30)
  c.rotate(-.18)
  shape(c,'M-13 -11 C0 -20 17 -13 18 2 C19 17 6 27 -14 29 C-3 20 -3 9 -9 3 C-14 -2 -17 -5 -13 -11Z',
    fade(c,-18,29,'#ff7a4d','#f02d22','#b5121c'),'#67130c',2.6)
  shape(c,'M5 -9 Q13 -3 12 9',null,'#ffd2bd',3.5)
  shape(c,'M-15 -8 Q-4 -18 7 -13 Q-1 -11 -5 -4 Q-11 -9 -15 -8Z',fade(c,-18,-4,'#b9e03a','#4f8c12'),'#2f4d0a',2)
  shape(c,'M-5 -14 Q-6 -25 2 -29',null,'#2f4d0a',6)
  shape(c,'M-5 -14 Q-6 -25 2 -29',null,'#79b520',3)
  c.restore()
  star(c,x+24,y-22,7+4*sin(t*6),'#fff2c0')
  star(c,x-25,y+14,5+3*cos(t*6),'#fff2c0')
}

// The glow, steam and timer of a Super Worm. The glow blinks when two seconds remain.
function superGlow(c,game,t,front) {
  const left=game.superLeft
  if (!left || game.state==='hidden') return
  const {x,y}=game.pos
  const blink=left<2 && !reduced.matches ? .45+.55*Math.abs(sin(t*10)) : 1
  c.save()
  if (!front) {
    c.globalAlpha=blink
    halo(c,x,y,88+(reduced.matches?0:8*sin(t*9)),'#ff3a10d9')
    c.globalCompositeOperation='lighter'
    halo(c,x,y,50,'#ffe46ab0')
    c.restore()
    return
  }
  c.globalAlpha=blink
  for(let i=0;i<4;i++) {
    const a=(reduced.matches?0:t*3)+i*PI/2
    star(c,x+58*cos(a),y+44*sin(a),9,'#fff1a8')
  }
  if (!reduced.matches) for(let i=0;i<3;i++) {
    const rise=(t*1.5+i/3)%1
    c.globalAlpha=.75*(1-rise)
    oval(c,x-20+20*i+5*sin(t*4+i),y-44-30*rise,6+5*rise,5+4*rise,'#ffffff')
  }
  c.globalAlpha=1
  const bar=new Path2D()
  bar.roundRect(x-40,y-84,80,15,7.5)
  paint(c,bar,'#5b230c','#fff1c8',3)
  const fill=new Path2D()
  fill.roundRect(x-37,y-81,Math.max(9,74*left/superTime),9,4.5)
  paint(c,fill,left<2?'#ffd23e':'#ff5a2a')
  c.restore()
}

// Where each painted HOME door sits, and how big it is beside the Garden door.
const doors={1:[1465,222,1],3:[1503,218,1],4:[1522,226,1],5:[1512,234,1],6:[1528,231,.82]}

// A closed door goes dark and wears a padlock with the number of snacks left to find.
function door(c,game,t) {
  const [x,y,size]=doors[game.level]
  if (reduced.matches) t=0
  if (game.doorOpen) {
    star(c,x-62,y-50,8+4*sin(t*4))
    star(c,x+60,y-24,7+4*cos(t*4))
    star(c,x-8,y-84,6+3*sin(t*4+2))
    return
  }
  c.save()
  c.translate(x,y)
  c.scale(size,size)
  const arch=new Path2D()
  arch.roundRect(-50,-58,100,112,[50,50,8,8])
  c.fillStyle='#2a1206b0'
  c.fill(arch)
  c.translate(0,2*sin(t*2.4))
  for (const [color,w] of [['#63300e',17],['#ffd869',8]]) {
    c.strokeStyle=color
    c.lineWidth=w
    c.beginPath()
    c.arc(0,-26,16,PI,0)
    c.lineTo(16,-14)
    c.moveTo(-16,-26)
    c.lineTo(-16,-14)
    c.stroke()
  }
  const body=new Path2D()
  body.roundRect(-29,-20,58,42,11)
  paint(c,body,fade(c,-20,22,'#fff0a0','#ffc93a','#ec9713'),'#63300e',4)
  oval(c,0,-4,6,6,'#63300e')
  shape(c,'M-3 -2 H3 L5 12 H-5Z','#63300e')
  const pill=new Path2D()
  pill.roundRect(-47,27,94,34,17)
  paint(c,pill,'#fff1c8','#74330f',4)
  c.font='700 24px Fredoka, sans-serif'
  c.textAlign='center'
  c.textBaseline='middle'
  c.fillStyle='#60280b'
  c.fillText(game.left+' left',0,45,84)
  c.restore()
}

export function draw(c,game,fx,patch) {
  const t=game.time
  c.clearRect(0,0,1672,941)
  c.lineJoin=c.lineCap='round'
  if (game.level===6) sky(c,game,t)
  else if (game.level===5) {
    backyard(c,game)
    patch(c,game)
  }
  else if (game.level>=3) underground(c,game,t)
  else gardenLights(c,t)
  for(const [i,s] of game.snacks.entries()) {
    if(s.eaten) continue
    const y=s.y+sin(t*3+i)*2
    snack(c,s.kind,s.x,y,s.kind==='bean'?.98:1)
    const r=(t+i*.68)%3
    if(r<.55) star(c,s.x+18,y-17,8*sin(r*PI/.55),'#fffed8')
  }
  door(c,game,t)
  if (game.pepper && !game.pepper.eaten) pepper(c,game.pepper.x,game.pepper.y,t)
  // Beetles tremble while the worm is super.
  const shake=game.super && !reduced.matches ? 3*sin(t*38) : 0
  for(const b of game.bugs) bug(c,shake?{...b,x:b.x+shake}:b,t)
  if (game.chaser) hunter(c,game.chaser,t)
  superGlow(c,game,t,false)
  worm(c,game,t)
  superGlow(c,game,t,true)
  for(const n of game.nets) ropeNet(c,n.x,n.y,82,70)
  for (const item of fx) {
    const a=(t-item.time)
    if(a<0||a>1) continue
    c.save()
    c.globalAlpha=Math.min(1,(1-a)*3)
    for(let i=0;i<8;i++){
      const r=18+42*a, angle=i*PI/4
      star(c,item.x+cos(angle)*r,item.y+sin(angle)*r,7*(1-a))
    }
    const y=item.y-43-a*45
    c.font='700 32px Fredoka'
    c.textAlign='center'
    c.lineWidth=5
    c.strokeStyle='#703409'
    c.strokeText(item.text || '+1',item.x-(item.text?0:13),y)
    c.fillStyle='#fff5b4'
    c.fillText(item.text || '+1',item.x-(item.text?0:13),y)
    if (!item.text) snack(c,'bean',item.x+22,y-11,.65,true)
    c.restore()
  }
  if (game.to?.id==='home') {
    const glow=Math.max(0,1-(game.to.x-game.pos.x)/34)
    if (glow) {
      c.save()
      c.globalAlpha=glow
      halo(c,game.to.x,265,270+glow*1200,'#fff5b5')
      c.restore()
    }
  }
  if (game.level===1) counters(c,game)
}

export function counters(c,game) {
  snack(c,'apple',1235,40,1,true)
  snack(c,'bean',1410,41,1.15,true)
  score(c,game.apples,1296,39)
  score(c,game.beans,1471,39)
}
