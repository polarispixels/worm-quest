import { Chaser } from './chaser.js'
import { Progress } from './progress.js'

// World coordinates follow the centre lines of the painted 1672 × 941 garden.
export const width = 1672, height = 941
export const directions = { left: [-1,0], right: [1,0], up: [0,-1], down: [0,1] }
export const opposite = { left:'right', right:'left', up:'down', down:'up' }
export const speed = 114
const lateTurn = speed * .32 // Keep about a third of a second to correct a late turn.
const points = {
  start:[605,528], bend:[719,528], shortcut:[719,452], underNet:[1180,452],
  crossroads:[544,528], west:[375,528], westGate:[375,439], fern:[142,439],
  leaf:[142,191], apple:[273,191], root:[273,316], fork:[405,316],
  high:[405,191], highEast:[890,191], join:[890,327], middle:[544,327],
  hill:[1033,327], east:[1033,192], eaves:[1180,192], doorstep:[1180,327],
  home:[1465,327], hollow:[375,686], hollowTurn:[249,686], hollowEnd:[249,579],
  nest:[178,579], berry:[512,686], pocket:[512,817], deadEnd:[318,817],
  passage:[839,686], niche:[839,578],
  nicheEnd:[934,578], bottom:[839,821], southNet:[677,821], spur:[969,821],
  bank:[969,679], slope:[1086,679], moss:[1086,574], southeast:[1340,574],
  northEast:[1340,456], corner:[1555,456], edge:[1555,596], turn:[1457,596],
  low:[1457,747], lowEnd:[1555,747], lowTip:[1555,869], bridge:[1457,821],
  hideTurn:[1287,821], burrow:[1287,688],
}
function buildMaze(points,routes) {
  const maze=Object.fromEntries(Object.entries(points).map(([id,[x,y]]) =>
    [id, {id,x,y,ways:{}}]))
  for(const route of routes) {
    const nodes = route.split(' ').map(id => maze[id])
    for (let i=1; i<nodes.length; i++) {
      const a = nodes[i-1], b = nodes[i]
      if (a.x !== b.x && a.y !== b.y) throw Error('Diagonal path ' + a.id)
      const d = a.x === b.x ? (a.y < b.y ? 'down':'up') : (a.x < b.x ? 'right':'left')
      a.ways[d] = b
      b.ways[opposite[d]] = a
    }
  }
  return maze
}

export const maze=buildMaze(points,[
  'west crossroads start bend shortcut underNet doorstep home',
  'west westGate fern leaf apple root fork high highEast join hill east eaves doorstep',
  'crossroads middle join',
  'west hollow hollowTurn hollowEnd nest',
  'hollow berry',
  'deadEnd pocket berry passage bottom southNet',
  'passage niche nicheEnd',
  'bottom spur hideTurn bridge low turn edge corner northEast southeast moss slope bank spur',
  'low lowEnd lowTip',
  'hideTurn burrow',
])

export const cavernMaze=buildMaze({
  ledge:[125,175], arch:[475,175], top:[660,175], peak:[996,175], high:[1185,175],
  fork:[125,336], pocket:[299,336], bend:[475,336], branch:[823,336], turn:[996,336],
  nook:[1185,336], gate:[1352,336], home:[1504,336],
  west:[125,504], start:[307,504], spur:[475,504], blueWest:[644,504],
  center:[823,504], crossing:[996,504], rise:[1352,504], rim:[1543,504],
  westDen:[295,670], drop:[475,670], moss:[650,670], low:[823,670],
  pool:[996,670], elbow:[1185,670], eastDen:[1360,670], shelf:[1543,670],
  end:[306,832], bottom:[650,832], base:[823,832], step:[1185,832], blueEast:[1538,832],
},[
  'pocket fork ledge arch bend branch turn peak',
  'top peak high nook gate home',
  'fork west start spur blueWest',
  'spur drop', 'westDen drop moss low', 'end bottom moss',
  'branch center low base step blueEast',
  'step elbow pool crossing', 'gate rise',
  'center crossing rise rim shelf eastDen',
])

export const grottoMaze=buildMaze({
  crown:[128,181], summit:[786,181], bend:[1048,181], crest:[1280,181],
  cap:[360,343], blueWest:[640,343], hub:[786,343], nook:[1048,343],
  lip:[1280,343], gate:[1464,343], home:[1522,343],
  west:[128,510], fork:[360,510], start:[540,510], stem:[690,510], elbow:[786,510],
  river:[1023,510], pond:[1280,510], rim:[1464,510],
  low:[360,678], trail:[564,678], shade:[690,678], eastDen:[856,678],
  root:[1023,678], step:[1280,678], blueEast:[1540,678],
  westDen:[305,838], moss:[564,838], creek:[1023,838], lake:[1280,838],
},[
  'west crown summit hub nook bend crest lip gate home',
  'blueWest cap fork low trail shade stem',
  'west fork start stem elbow hub',
  'gate rim pond river root creek',
  'westDen moss creek lake step pond',
  'trail moss', 'eastDen root', 'step blueEast',
])

export const yardMaze=buildMaze({
  bud:[130,181], high:[340,181], arch:[750,181], sunny:[1160,181],
  daisy:[130,345], wait:[960,345], gate:[1350,345], home:[1510,345],
  patch:[130,510], fork:[340,510], start:[525,510], bend:[750,510], hub:[960,510],
  rim:[1350,510], tip:[1540,510], low:[340,675], root:[535,675], budEnd:[750,675],
  pocket:[1540,675], base:[535,838], foot:[960,838], east:[1350,838],
},[
  'patch fork start bend hub wait gate home',
  'daisy bud high arch sunny', 'high fork low root base foot east rim tip pocket',
  'arch bend budEnd', 'foot hub',
])

export const skyMaze=buildMaze({
  west:[130,180], cloud:[540,180], top:[1080,180], crest:[1350,180],
  elbow:[130,345], loop:[330,345], wisps:[540,345], perch:[710,345],
  rise:[1080,345], gate:[1350,345], home:[1510,345],
  leaf:[130,510], fork:[330,510], start:[510,510], hub:[710,510],
  ledge:[1150,510], east:[1350,510], rim:[1540,510],
  curl:[535,675], below:[710,675], lower:[1150,675],
  base:[330,835], turn:[710,835], sun:[1150,835], tip:[1540,835],
},[
  'leaf fork start hub perch rise top crest gate home',
  'fork loop elbow west cloud wisps',
  'fork base turn below hub',
  'curl below lower ledge east gate',
  'lower sun tip rim east',
])

const birds=[{x:895,y:345,offset:3,kind:0},{x:900,y:675,offset:0,kind:1},{x:335,y:180,offset:6,kind:2}]
// One spicy pepper in each maze with creatures. The Backyard has only sprinklers.
const peppers={1:[405,255],3:[360,175],4:[460,678],6:[710,430]}
export const superTime=8
const boards={1:maze,3:cavernMaze,4:grottoMaze,5:yardMaze,6:skyMaze}
const sprinklers=[{x:1155,y:345,offset:1.6},{x:745,y:838,offset:4.8}]
const pairs={blueWest:'blueEast',blueEast:'blueWest'}
const cavernNets=[{x:742,y:670},{x:968,y:832}]
export const holes = ['nest','burrow','westDen','eastDen']
export const nets = [{x:1180,y:389}, {x:682,y:822}]
function beetle(x,y,min,max,pace) { return {x,y,min,max,pace,dir:-1} }
const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y)
const point = ({x,y}) => ({x,y})

export class Quest {
  constructor(progress=new Progress(), level=1) {
    this.progress = progress
    this.level = boards[level] && progress.open(level) ? level : 1
    this.replayLevel = this.level
    this.board = boards[this.level]
    this.collection = progress.collections[this.level]
    this.birds = this.level===6 ? birds : []
    this.sprinklers = this.level===5 ? sprinklers : []
    this.nets = this.level>=4 ? [] : this.level===3 ? cavernNets : nets
    this.state = 'ready'
    this.at = this.board.start
    this.pos = point(this.at)
    this.dir = 'right'
    this.queue = null
    this.time = 0
    this.enteredAt = null
    this.openedAt = null
    const {items,collected}=this.collection
    this.snacks = items.map(s=>({...s,get eaten() { return collected.has(s.id) }}))
    if (this.level===4) this.chaser = new Chaser(this.board)
    this.bugs = this.level>=4 ? [] : this.level===3 ? [
      beetle(1470,504,1085,1518,81), beetle(810,175,685,1080,70), beetle(719,336,590,912,66),
    ] : [beetle(655,194,452,841,77),beetle(1210,821,906,1415,87)]
    this.trail = Array.from({length:81}, (_,i)=>({x:this.pos.x-2*i,y:this.pos.y}))
    this.events = []
    // The pepper returns on every try. It is a power, not part of the collection.
    const spot = peppers[this.level]
    this.pepper = spot ? {x:spot[0],y:spot[1],eaten:false} : null
    this.superUntil = null
  }

  get apples() { return this.collection.apples }
  // Every pickup is worth one bean, including each apple.
  get beans() { return this.collection.count }
  get left() { return this.collection.total-this.collection.count }
  // A Super Worm eats any creature it touches. The game clock stops with Pause.
  get superLeft() { return this.superUntil===null ? 0 : Math.max(0,this.superUntil-this.time) }
  get super() { return this.superLeft>0 }
  // HOME opens when every snack in this maze has been found, on this try or an earlier one.
  get doorOpen() { return this.collection.golden }

  // A closed door is a wall. Tell the player why the worm stopped.
  way(node,d) {
    const next=node.ways[d]
    if (next?.id!=='home' || this.doorOpen) return next
    if (!this.events.includes('closed')) this.events.push('closed')
  }

  // Only the visible spray can soak the worm. The dry bends are outside its reach.
  spray(i) {
    const phase=(this.time+this.sprinklers[i].offset)%8.4
    return phase<4 ? 'dry' : phase<6.8 ? 'warning' : 'wet'
  }

  // One trajectory drives the drawing, the warning and the hit window.
  flight(i) {
    const b=this.birds[i]
    const t=(this.time+b.offset)%10.5
    const phase=t<4.4?'clear':t<9.1?'shadow':'dive'
    const u=(t-9.8)/.7
    const warning=(t-4.4)/4.7
    const altitude=b.y<220?40:128
    if (phase==='dive') return {phase,u,x:b.x+u*76,y:b.y-altitude*u*u}
    return {phase,warning,x:b.x-76-38*(1-warning),y:b.y-altitude}
  }

  get atPatch() {
    return this.level===5 && this.state==='running' && !this.to && this.at.id==='patch'
  }

  get showingStalk() {
    const mode=this.state==='paused'?this.beforePause:this.state
    return mode==='vine' || mode==='climbing'
  }

  visitStalk() {
    if (!this.atPatch) return
    this.growing=this.progress.plant()
    if (!this.progress.stalk) return
    this.state='vine'
    this.plantedAt=this.time
  }

  climb() {
    if (this.state!=='vine' || !this.progress.open(6)) return
    this.state='climbing'
    this.climbedAt=this.growing?Math.max(this.time,this.plantedAt+3.35):this.time
  }

  get arrivedInSky() {
    return this.state==='climbing' && this.time-this.climbedAt>=2.25
  }

  leaveStalk() {
    if (this.state==='vine') this.state='running'
  }

  continueRun() {
    if (this.state==='award') this.state='running'
  }

  visitHome() {
    if (!this.progress.home) return
    this.queue = null
    this.superUntil = null
    this.level = 2
    this.state = this.progress.map ? 'treasure' : 'room'
    this.enteredAt = this.time
    this.openedAt = this.progress.map ? this.time-3 : null
  }

  pause() {
    if (this.state === 'paused') this.state = this.beforePause
    else if (['ready','running','hidden','landed','vine','climbing','room','opening','treasure'].includes(this.state)) {
      this.beforePause = this.state
      this.state = 'paused'
    }
  }

  openChest(replay=false) {
    if (this.state !== 'room' && !(replay && this.state==='treasure')) return
    this.discovery = !this.progress.map
    this.progress.unlockMap()
    this.openedAt = this.time
    this.state = 'opening'
  }

  go(d) {
    this.dir = d
    this.to = this.way(this.at,d)
    this.queue = null
    this.passed = false
  }

  steer(d) {
    if (!directions[d]) return
    if (this.state === 'hidden' || this.state === 'landed') {
      if (!this.way(this.at,d)) return
      this.state = 'running'
      this.go(d)
      this.events.push('emerge')
    } else if (this.state === 'ready') {
      this.state = 'running'
      // From the cavern entrance the first downward opening is on the right.
      const vertical = this.level===3 && d==='down' ? 'right' : 'left'
      this.go(d === 'up' || d === 'down' ? vertical : d)
      if (this.dir === 'left') {
        for (const sample of this.trail) sample.x = 2*this.pos.x-sample.x
      }
      if (d !== this.dir) this.queue = d
    } else if (this.state === 'running') {
      if (!this.to) {
        if (this.way(this.at,d)) this.go(d)
      } else if (d === opposite[this.dir]) {
        ;[this.at,this.to] = [this.to,this.at]
        this.dir = d
        this.passed = false
        this.queue = null
      } else if (d === this.dir) {
        this.queue = null
      } else if (this.passed && dist(this.pos,this.at) <= lateTurn && this.at.ways[d]) {
        // A late turn into the closed door is refused. The worm keeps its course.
        if (!this.way(this.at,d)) return
        this.pos = point(this.at)
        this.go(d)
      } else {
        this.queue = d
      }
    }
  }

  arrive() {
    this.at = this.to
    this.to = null
    const {id,ways} = this.at
    if (id === 'home') {
      this.progress.unlockHome(this.level)
      this.visitHome()
      return
    }
    if (pairs[id]) {
      this.at = this.board[pairs[id]]
      this.pos = point(this.at)
      this.trail = [point(this.pos)]
      this.dir = 'left'
      this.queue = null
      this.state = 'landed'
      this.warpedAt = this.time
      this.chaser?.loseTrail(this)
      this.events.push('warp')
    } else if (holes.includes(id)) {
      this.state = 'hidden'
      this.queue = null
      this.trail = [point(this.pos)]
      this.chaser?.loseTrail(this)
      this.events.push('hide')
    } else if (this.queue && this.way(this.at,this.queue)) {
      this.go(this.queue)
    } else if (ways[this.queue]?.id!=='home' && this.way(this.at,this.dir)) {
      // A worm that asked for the closed door waits there. It does not slide on past.
      this.to = ways[this.dir]
      this.passed = true
    } else {
      // No forward path. Stay here with patrols active until steer() picks an exit.
      this.queue = null
    }
  }

  finish(state) {
    this.state = state
    this.events.push(state)
  }

  advance(dt) {
    if (['paused','net','caught','soaked','swooped','award'].includes(this.state)) return
    this.time += dt
    if (this.superUntil!==null && this.time>=this.superUntil) {
      this.superUntil = null
      this.events.push('calm')
    }
    if (this.level === 2) {
      if (this.state === 'opening' && this.time-this.openedAt >= 1.3) {
        this.state = 'treasure'
      }
      return
    }
    this.chaser?.advance(this,dt)
    for (const bug of this.bugs) {
      bug.x += bug.pace * dt * bug.dir
      if (bug.x <= bug.min || bug.x >= bug.max) {
        bug.x = Math.max(bug.min, Math.min(bug.x,bug.max))
        bug.dir *= -1
      }
    }
    if (this.state !== 'running') return
    const p = this.pos
    if (this.to) {
      const delta = Math.min(dist(this.to,p),dt*speed)
      const [dx,dy] = directions[this.dir]
      p.x += dx*delta
      p.y += dy*delta
      if (dist(p,this.trail[0]) >= 1.4) {
        this.trail.unshift(point(p))
        if (this.trail.length > 102) this.trail.pop()
      }
      if (dist(p,this.to) < 0.01) this.arrive()
    }
    if (this.state !== 'running') return
    if (this.pepper && !this.pepper.eaten && dist(p,this.pepper) <= 36) {
      this.pepper.eaten = true
      this.superUntil = this.time+superTime
      this.events.push('pepper')
    }
    // Each creature a Super Worm touches is gone for the rest of this try.
    const munch = () => this.events.push('munch')
    // A Super Worm can eat the hunter even while it sleeps or has lost the trail.
    if (this.super && this.chaser?.touches(p)) {
      this.chaser = null
      munch()
    } else if (this.chaser?.catches(p)) return this.finish('caught')
    const touching = this.bugs.filter(b => Math.hypot((b.x-p.x)/55,(b.y-p.y)/39) < 1)
    if (touching.length) {
      if (!this.super) return this.finish('caught')
      this.bugs = this.bugs.filter(b => !touching.includes(b))
      touching.forEach(munch)
    }
    for (let i=this.birds.length-1;i>=0;i--) {
      const b=this.flight(i)
      if (b.phase!=='dive' || Math.hypot((p.x-b.x)/52,(p.y-b.y)/38)>=1) continue
      if (!this.super) return this.finish('swooped')
      this.birds = this.birds.filter((_,k)=>k!==i)
      munch()
    }
    if (this.sprinklers.some((s,i)=>Math.abs(s.x-p.x)<55 && Math.abs(s.y-p.y)<49 && this.spray(i)==='wet'))
      return this.finish('soaked')
    if (this.nets.some(n => Math.abs(n.x-p.x)<46 && Math.abs(n.y-p.y)<42))
      return this.finish('net')
    for (const snack of this.snacks) {
      if (snack.eaten || dist(p,snack) > 36) continue
      if (!this.progress.collect(snack.id,this.collection)) continue
      this.events.push(snack.kind)
      if (this.collection.golden) this.finish('award')
    }
  }

  tick(seconds) {
    while (seconds > 0) {
      const dt = Math.min(seconds,1/120)
      this.advance(dt)
      seconds -= dt
    }
  }
}
