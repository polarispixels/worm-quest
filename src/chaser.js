const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)

// Dijkstra from the worm's position on a tunnel. Seed both ends so a
// reversal or a much shorter side of a loop can change the next turn.
function nextStep(start,at,to,pos) {
  if (start===at) return to
  if (start===to) return at
  const costs=new Map([[at,distance(at,pos)]])
  const via=new Map()
  if (to) costs.set(to,distance(to,pos))
  const pending=new Set(costs.keys())
  while (pending.size) {
    let best
    for (const node of pending) {
      if (!best || costs.get(node)<costs.get(best)) best=node
    }
    if (best===start) return via.get(best)
    pending.delete(best)
    for (const neighbor of Object.values(best.ways)) {
      const cost=costs.get(best)+distance(best,neighbor)
      if (cost>=(costs.get(neighbor)??Infinity)) continue
      costs.set(neighbor,cost)
      via.set(neighbor,best)
      pending.add(neighbor)
    }
  }
}

export class Chaser {
  constructor(board) {
    this.at=board.summit
    this.to=null
    this.x=this.at.x
    this.y=this.at.y
    this.speed=78
    this.headStart=3
    this.lost=0
    this.facing=1
  }

  loseTrail(game) {
    // Retreat on foot toward the opposite end, including while the worm hides.
    this.retreat=game.pos.x<830?game.board.crest:game.board.crown
    this.lost=3
    if (this.to && nextStep(this.at,this.retreat,null,this.retreat)!==this.to) {
      ;[this.at,this.to]=[this.to,this.at]
    }
  }

  advance(game,dt) {
    if (game.state==='ready') return
    if (this.headStart>0) {
      this.headStart=Math.max(0,this.headStart-dt)
      return
    }
    if (game.state==='running') this.lost=Math.max(0,this.lost-dt)
    if (!this.to) {
      this.to=this.lost>0 ? nextStep(this.at,this.retreat,null,this.retreat)
        : nextStep(this.at,game.at,game.to,game.pos)
      if (!this.to) return
    }
    const dx=this.to.x-this.x, dy=this.to.y-this.y
    if (dx) this.facing=Math.sign(dx)
    const step=dt*this.speed
    if (Math.hypot(dx,dy)<=step) {
      this.x=this.to.x
      this.y=this.to.y
      this.at=this.to
      this.to=null
    } else {
      this.x+=Math.sign(dx)*step
      this.y+=Math.sign(dy)*step
    }
  }

  touches(worm) { return distance(this,worm)<50 }

  catches(worm) {
    return !this.headStart && !this.lost && this.touches(worm)
  }
}
