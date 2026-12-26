import { garden, Progress } from './progress.js'

// World coordinates follow the centre lines of the painted 1672 × 941 garden.
export const width = 1672, height = 941
export const directions = { left: [-1,0], right: [1,0], up: [0,-1], down: [0,1] }
export const opposite = { left:'right', right:'left', up:'down', down:'up' }
export const speed = 104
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
export const maze = Object.fromEntries(Object.entries(points).map(([id,[x,y]]) =>
  [id, {id,x,y,ways:{}}]))
function connect(route) {
  const nodes = route.split(' ').map(id => maze[id])
  for (let i=1; i<nodes.length; i++) {
    const a = nodes[i-1], b = nodes[i]
    if (a.x !== b.x && a.y !== b.y) throw Error('Diagonal path ' + a.id)
    const d = a.x === b.x ? (a.y < b.y ? 'down':'up') : (a.x < b.x ? 'right':'left')
    a.ways[d] = b
    b.ways[opposite[d]] = a
  }
}
connect('west crossroads start bend shortcut underNet doorstep home')
connect('west westGate fern leaf apple root fork high highEast join hill east eaves doorstep')
connect('crossroads middle join')
connect('west hollow hollowTurn hollowEnd nest')
connect('hollow berry')
connect('deadEnd pocket berry passage bottom southNet')
connect('passage niche nicheEnd')
connect('bottom spur hideTurn bridge low turn edge corner northEast southeast moss slope bank spur')
connect('low lowEnd lowTip')
connect('hideTurn burrow')

export const holes = ['nest','burrow']
export const nets = [{x:1180,y:389}, {x:682,y:822}]
function beetle(x,y,min,max,pace) { return {x,y,min,max,pace,dir:-1} }
const dist = (a,b) => Math.hypot(a.x-b.x, a.y-b.y)
const point = ({x,y}) => ({x,y})

export class Quest {
  constructor(progress=new Progress()) {
    this.progress = progress
    this.state = 'ready'
    this.at = maze.start
    this.pos = point(this.at)
    this.dir = 'right'
    this.queue = null
    this.time = 0
    this.level = 1
    this.enteredAt = null
    this.openedAt = null
    this.snacks = garden.map(s=>({...s,get eaten() { return progress.collected.has(s.id) }}))
    this.bugs = [beetle(655,194,452,841,77),beetle(1210,821,906,1415,87)]
    this.trail = Array.from({length:81}, (_,i)=>({x:this.pos.x-2*i,y:this.pos.y}))
    this.events = []
  }

  get apples() { return this.snacks.filter(s=>s.eaten && s.kind==='apple').length }
  // Every pickup is worth one bean, including each apple.
  get beans() { return this.progress.count }

  continueRun() {
    if (this.state==='award') this.state='running'
  }

  visitHome() {
    if (!this.progress.home) return
    this.queue = null
    this.level = 2
    this.state = this.progress.map ? 'treasure' : 'room'
    this.enteredAt = this.time
    this.openedAt = this.progress.map ? this.time-3 : null
  }

  pause() {
    if (this.state === 'paused') this.state = this.beforePause
    else if (['ready','running','hidden','room','opening','treasure'].includes(this.state)) {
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
    this.to = this.at.ways[d]
    this.queue = null
    this.passed = false
  }

  steer(d) {
    if (!directions[d]) return
    if (this.state === 'hidden') {
      if (!this.at.ways[d]) return
      this.state = 'running'
      this.go(d)
      this.events.push('emerge')
    } else if (this.state === 'ready') {
      this.state = 'running'
      // Vertical opening gestures follow the first westward tunnel in that direction.
      this.go(d === 'up' || d === 'down' ? 'left' : d)
      if (this.dir === 'left') {
        for (const sample of this.trail) sample.x = 2*this.pos.x-sample.x
      }
      if (d !== this.dir) this.queue = d
    } else if (this.state === 'running') {
      if (!this.to) {
        if (this.at.ways[d]) this.go(d)
      } else if (d === opposite[this.dir]) {
        ;[this.at,this.to] = [this.to,this.at]
        this.dir = d
        this.passed = false
        this.queue = null
      } else if (d === this.dir) {
        this.queue = null
      } else if (this.passed && this.at.ways[d] && dist(this.pos,this.at) <= lateTurn) {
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
      this.progress.unlockHome()
      this.visitHome()
      return
    }
    if (holes.includes(id)) {
      this.state = 'hidden'
      this.queue = null
      this.trail = [point(this.pos)]
      this.events.push('hide')
    } else if (this.queue && ways[this.queue]) {
      this.go(this.queue)
    } else if (ways[this.dir]) {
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
    if (['paused','net','caught','award'].includes(this.state)) return
    this.time += dt
    if (this.level === 2) {
      if (this.state === 'opening' && this.time-this.openedAt >= 1.3) {
        this.state = 'treasure'
      }
      return
    }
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
    if (this.bugs.some(b => Math.hypot((b.x-p.x)/55,(b.y-p.y)/39) < 1))
      return this.finish('caught')
    if (nets.some(n => Math.abs(n.x-p.x)<46 && Math.abs(n.y-p.y)<42))
      return this.finish('net')
    for (const snack of this.snacks) {
      if (snack.eaten || dist(p,snack) > 36) continue
      if (!this.progress.collect(snack.id)) continue
      this.events.push(snack.kind)
      if (this.progress.golden) this.finish('award')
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
