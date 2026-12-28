import test from 'node:test'
import assert from 'node:assert/strict'
import { Quest, maze, opposite, cavernMaze, grottoMaze } from '../src/quest.js'
import { Progress, saveKey } from '../src/progress.js'

function memory() {
  const data=new Map()
  return {getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}
}

// Find every snack in a maze so its HOME door opens.
function feast(progress,level=1) {
  const collection=progress.collections[level]
  for (const {id} of collection.items) progress.collect(id,collection)
  return progress
}
const home='crossroads middle join hill east eaves doorstep home'

function start(d) {
  const game = new Quest()
  game.steer(d)
  return game
}
function until(g, condition) {
  for (let frame=0;frame<900;frame++) {
    if (condition()) return
    g.tick(1/60)
  }
  assert.fail('Stuck at ' + g.at.id + ', ' + g.state)
}
function follow(g, route) {
  const board=g.board
  for (const target of route.split(' ')) {
    const d=Object.keys(g.at.ways).find(key=>g.at.ways[key].id===target)
    assert.ok(d, g.at.id+' cannot reach '+target)
    g.steer(d)
    until(g,()=>g.at.id===target && Math.hypot(g.pos.x-board[target].x,g.pos.y-board[target].y)<2)
  }
}

test('all paths connect and every way out has a way back',()=>{
  const visited=new Set([maze.start])
  for(const node of visited) for(const [d,next] of Object.entries(node.ways)) {
    assert.equal(next.ways[opposite[d]].id,node.id)
    visited.add(next)
  }
  assert.equal(visited.size,Object.keys(maze).length)
})

test('idle stays safe, early keys steer to the door, which opens with every snack',()=>{
  for(const delay of [0,2,7,14.1]) for(const full of [false,true]) {
    const g=new Quest(full?feast(new Progress()):undefined)
    g.tick(delay)
    assert.equal(g.state,'ready')
    g.steer('up')
    for(const [node,d] of [['crossroads','right'],['join','up'],['hill','right'],['east','down'],['eaves','right']]) {
      until(g,()=>g.at.id===node)
      if(node==='join') g.tick(.7) // Go past the first opening, turn at the second.
      g.steer(d)
    }
    g.tick(6)
    if (full) {
      assert.equal(g.level,2)
      assert.equal(g.state,'room')
      assert.deepEqual([g.apples,g.beans],[3,11])
      continue
    }
    assert.equal(g.level,1)
    assert.equal(g.state,'running')
    assert.equal(g.at.id,'doorstep')
    assert.equal(g.to,null)
    assert.equal(g.progress.home,false)
    assert.equal(g.apples,1)
    assert.equal(g.beans,2)
  }
})

test('late turn, pause, and reversing once a bean has been eaten',()=>{
  const g=start('left')
  g.tick(.84) // About 0.30 seconds past the junction at 114 px/s.
  g.steer('up')
  assert.equal(g.dir,'up')
  g.steer('right')
  g.tick(3.6)
  assert.equal(g.beans,1)
  g.pause()
  const frozen=structuredClone([g.pos,g.bugs,g.time])
  g.steer('down')
  g.tick(5)
  assert.deepEqual([g.pos,g.bugs,g.time],frozen)
  g.pause()
  g.steer('left')
  g.tick(1.1)
  assert.equal(g.beans,1)
  assert.equal(g.dir,'left')
})

test('a wall waits indefinitely for a valid turn or reverse',()=>{
  for (const exit of ['up','left']) {
    const g=start('right')
    g.steer('down') // This turn is unavailable at the bend.
    g.tick(60)
    assert.equal(g.state,'running')
    assert.equal(g.to,null)
    assert.equal(g.queue,null)
    const parked={x:maze.bend.x,y:maze.bend.y}
    assert.deepEqual(g.pos,parked)
    g.steer('right')
    g.tick(5)
    assert.deepEqual(g.pos,parked)
    g.steer(exit)
    g.tick(.25)
    assert.equal(g.dir,exit)
    assert.ok(exit==='up' ? g.pos.y<parked.y : g.pos.x<parked.x)
  }
})

test('worm moves 114 pixels per second and beetles keep their pace',()=>{
  const g=start('right')
  const before=g.bugs.map(b=>b.x)
  g.tick(.5)
  assert.ok(Math.abs(g.pos.x-maze.start.x-57)<.001)
  assert.deepEqual(g.bugs.map((b,i)=>Math.round((before[i]-b.x)*2)),[77,87])
})

test('a patrolling beetle can catch a worm waiting at a wall',()=>{
  const g=new Quest()
  follow(g,'crossroads middle join highEast')
  assert.equal(g.to,null)
  g.bugs[0].x=650
  g.bugs[0].dir=1
  g.tick(1)
  assert.equal(g.state,'running')
  g.tick(2)
  assert.equal(g.state,'caught')
})

test('both nets end a run',()=>{
  const g=new Quest()
  follow(g,'bend shortcut underNet')
  g.steer('up')
  g.tick(.6)
  assert.equal(g.state,'net')
  const h=new Quest()
  follow(h,'crossroads west hollow berry passage bottom')
  h.steer('left')
  h.tick(2)
  assert.equal(h.state,'net')
})

test('a beetle can catch a moving worm',()=>{
  const g=new Quest()
  follow(g,'crossroads middle join highEast')
  g.steer('left')
  g.tick(6)
  assert.equal(g.state,'caught')
})

test('hide in the west hole, wait out patrols, exit only toward the path',()=>{
  const g=new Quest()
  follow(g,'crossroads west hollow hollowTurn hollowEnd nest')
  assert.equal(g.state,'hidden')
  const x=g.bugs[0].x
  g.steer('up')
  g.tick(5)
  assert.equal(g.state,'hidden')
  assert.notEqual(x,g.bugs[0].x)
  g.steer('right')
  g.tick(.4)
  assert.equal(g.state,'running')
  assert.ok(g.pos.x>maze.nest.x)
})

test('reach the lower hole from spawn with live patrols, hide and exit',()=>{
  const g=new Quest()
  follow(g,'crossroads west hollow berry passage bottom')
  // Wait at the wall until the beetle has passed, then follow it to the hole.
  const patrol=g.bugs[1]
  until(g,()=>patrol.dir===1 && patrol.x>1050 && patrol.x<1080)
  follow(g,'spur hideTurn burrow')
  assert.equal(g.state,'hidden')
  g.tick(20)
  assert.equal(g.state,'hidden')
  g.steer('down')
  g.tick(.25)
  assert.equal(g.state,'running')
})

test('HOME admits a worm with every snack and freezes the maze',()=>{
  const g=new Quest(feast(new Progress()))
  g.openChest()
  assert.equal(g.state,'ready')
  follow(g,home)
  assert.equal(g.level,2)
  assert.equal(g.state,'room')
  assert.equal(g.beans,11)
  const snapshot=structuredClone([g.bugs,g.pos])
  g.steer('left')
  g.tick(20)
  assert.deepEqual([g.bugs,g.pos],snapshot)
  assert.equal(g.state,'room')
  g.openChest()
  g.tick(2)
  assert.equal(g.state,'treasure')
})

test('the chest opens once, pause freezes the reveal, and snacks carry over',()=>{
  const g=new Quest(feast(new Progress()))
  follow(g,home)
  assert.deepEqual([g.apples,g.beans],[3,11])
  g.pause()
  g.openChest()
  assert.equal(g.openedAt,null)
  g.pause()
  g.openChest()
  const start=g.openedAt
  g.tick(.6)
  g.pause()
  g.tick(10)
  g.pause()
  assert.equal(g.state,'opening')
  g.openChest()
  assert.equal(g.openedAt,start)
  g.tick(.8)
  assert.equal(g.state,'treasure')
  g.openChest()
  assert.equal(g.openedAt,start)
  assert.deepEqual([g.apples,g.beans],[3,11])
  const replay=new Quest(g.progress)
  assert.deepEqual([replay.level,replay.state,replay.apples,replay.beans,replay.openedAt],
    [1,'ready',3,11,null])
})

test('a catch, net, reload and replay keep each snack exactly once',()=>{
  const storage=memory()
  const g=new Quest(new Progress(storage))
  follow(g,'crossroads middle join highEast')
  g.steer('left')
  g.tick(6)
  assert.equal(g.state,'caught')
  assert.equal(new Progress(storage).garden.count,1)
  const retry=new Quest(g.progress)
  follow(retry,'bend shortcut underNet')
  retry.steer('up')
  retry.tick(1)
  assert.equal(retry.state,'net')
  const replay=new Quest(new Progress(storage))
  assert.equal(replay.beans,2)
  follow(replay,'crossroads middle join hill')
  assert.deepEqual([replay.apples,replay.beans,replay.progress.garden.count],[1,3,3])
  assert.deepEqual(replay.events,['apple'])
  assert.equal(new Progress(storage).garden.count,3)
})

test('HOME unlocks with every snack, and the chest unlocks the map across visits',()=>{
  const storage=memory()
  const first=new Quest(feast(new Progress(storage)))
  first.visitHome()
  assert.equal(first.state,'ready')
  follow(first,home)
  const next=new Quest(new Progress(storage))
  next.visitHome()
  assert.equal(next.state,'room')
  assert.equal(next.progress.map,false)
  next.openChest()
  const visitor=new Quest(new Progress(storage))
  assert.equal(visitor.progress.map,true)
  visitor.visitHome()
  assert.equal(visitor.state,'treasure')
  assert.equal(visitor.beans,11)
})

test('all eleven snacks are reachable with patrols, earning one Golden Apple across runs',()=>{
  const storage=memory()
  function run(route) {
    const game=new Quest(new Progress(storage))
    follow(game,route)
    return game
  }
  run('crossroads middle join hill')
  run('crossroads west westGate fern leaf apple root')
  run('bend shortcut underNet')
  run('crossroads west hollow berry pocket deadEnd')
  const g=run('crossroads west hollow berry passage bottom')
  const patrol=g.bugs[1]
  until(g,()=>patrol.dir===1 && patrol.x>1050 && patrol.x<1080)
  follow(g,'spur hideTurn burrow')
  until(g,()=>patrol.dir===-1 && patrol.x<1100)
  follow(g,'hideTurn bridge low lowEnd')
  assert.equal(g.progress.garden.golden,false)
  follow(g,'low turn edge corner northEast southeast')
  g.steer('left')
  g.tick(3)
  assert.equal(g.state,'award')
  assert.deepEqual([g.apples,g.beans],[3,11])
  g.continueRun()
  assert.equal(g.state,'running')
  assert.ok(g.doorOpen)
  const replay=run('crossroads middle join hill')
  assert.ok(replay.progress.garden.golden)
  assert.ok(replay.snacks.every(s=>s.eaten))
  assert.deepEqual(replay.events,[])
  assert.equal(replay.state,'running')
})

test('invalid or blocked saves are safe, and newer formats survive untouched',()=>{
  const storage=memory()
  for(const invalid of ['{','null','{"version":{"toString":1}}','{"version":1,"levels":{"garden":5}}']) {
    storage.setItem(saveKey,invalid)
    const progress=new Progress(storage)
    assert.equal(progress.garden.count,0)
    assert.equal(progress.home,false)
  }
  const future='{"version":99}'
  storage.setItem(saveKey,future)
  const blocked=()=>{throw Error('blocked')}
  for(const target of [storage,{getItem:blocked,setItem:blocked},{setItem:blocked,getItem:()=>null}]) {
    const game=new Quest(new Progress(target))
    follow(game,'crossroads middle join hill')
    assert.equal(new Quest(game.progress).beans,2)
  }
  assert.equal(storage.getItem(saveKey),future)
})

test('ignore duplicate and unknown items and invalid unlock flags',()=>{
  const storage=memory()
  storage.setItem(saveKey,JSON.stringify({version:1,levels:{garden:['hill','hill','fake']},home:'no',map:true}))
  const g=new Quest(new Progress(storage))
  assert.deepEqual([g.apples,g.beans,g.progress.home,g.progress.map],[1,1,false,false])
})

test('an older tab merges new snacks and unlocks before writing, without a second award',()=>{
  const storage=memory()
  const tab=()=>new Quest(new Progress(storage))
  const first=tab(), stale=tab(), last=tab()
  first.progress.collect('hill')
  first.progress.collect('middle')
  first.progress.unlockHome()
  first.progress.unlockMap()
  follow(stale,'bend shortcut underNet')
  assert.deepEqual([stale.apples,stale.beans],[1,3])
  assert.equal(stale.snacks.filter(s=>s.eaten).length,3)
  const merged=tab()
  assert.ok(merged.progress.home && merged.progress.map)
  assert.deepEqual([merged.apples,merged.beans],[1,3])
  for (const s of merged.snacks) merged.progress.collect(s.id)
  follow(last,home)
  assert.equal(last.state,'treasure')
  assert.equal(last.events.length,0)
  assert.ok(last.snacks.every(s=>s.eaten))
  assert.deepEqual([last.apples,last.beans],[3,11])
  assert.ok(tab().progress.garden.golden)
})

function cavern(storage=memory()) {
  const p=new Progress(storage)
  p.unlockHome()
  p.unlockMap()
  return new Quest(p,3)
}

function warp(g) {
  g.steer('right')
  g.tick(4)
  assert.equal(g.state,'landed')
  assert.equal(g.at.id,'blueEast')
}

test('the original save unlocks the cavern and merges progress between mazes and tabs',()=>{
  assert.equal(new Quest(new Progress(),3).level,1)
  const storage=memory()
  storage.setItem(saveKey,JSON.stringify({version:1,levels:{garden:['hill','middle']},home:true,map:true}))
  const first=new Progress(storage), other=new Progress(storage)
  const g=new Quest(first,3)
  assert.equal(g.level,3)
  assert.equal(g.beans,0)
  warp(g)
  other.collect('root')
  const saved=new Progress(storage)
  assert.equal(saved.map,true)
  assert.equal(saved.garden.count,3)
  assert.equal(saved.cavern.count,1)
  assert.equal(saved.cavernComplete,false)
  assert.equal(JSON.parse(storage.getItem(saveKey)).version,6)
  assert.deepEqual([new Quest(saved).apples,new Quest(saved,3).apples],[2,0])
})

test('matching spirals teleport both ways, clear the trail and wait safely for an exit',()=>{
  const g=cavern()
  warp(g)
  for(const gate of ['blueEast','blueWest']) {
    g.steer('right')
    g.tick(40)
    assert.equal(g.state,'landed')
    assert.equal(g.at.id,gate)
    assert.deepEqual(g.trail,[g.pos])
    assert.equal(g.queue,null)
    g.pause()
    g.tick(1)
    g.pause()
    g.steer('left')
    g.tick(.8)
    assert.equal(g.state,'running')
    assert.ok(g.pos.x<cavernMaze[gate].x-75)
    g.steer('right')
    g.tick(2)
    assert.equal(g.state,'landed')
    assert.notEqual(g.at.id,gate)
  }
  assert.equal(g.beans,1)
})

test('a timed crossing leads Home once every cavern snack is found, and completion persists',()=>{
  const storage=memory()
  const stale=cavern(storage)
  const g=cavern(storage)
  feast(g.progress,3)
  warp(g)
  follow(g,'step elbow pool crossing')
  const bug=g.bugs[0]
  until(g,()=>bug.dir===1 && bug.x>=1200 && bug.x<1210)
  follow(g,'rise gate home')
  assert.equal(g.level,2)
  assert.equal(g.state,'treasure')
  stale.progress.collect('root')
  const saved=new Progress(storage)
  assert.ok(saved.cavernComplete)
  assert.ok(saved.cavern.golden)
  assert.equal(saved.garden.count,1)
})

function upperTurn(g) {
  warp(g)
  follow(g,'step elbow pool crossing')
  const bug=g.bugs[2]
  until(g,()=>bug.dir===-1 && bug.x>840 && bug.x<850)
  follow(g,'center branch turn')
}

function reachNook(g) {
  upperTurn(g)
  const bug=g.bugs[1]
  until(g,()=>bug.dir===-1 && bug.x<930 && bug.x>920)
  follow(g,'peak high nook')
}

function eastDen(g) {
  reachNook(g)
  const bug=g.bugs[0]
  until(g,()=>bug.dir===-1 && bug.x>1310 && bug.x<1320)
  follow(g,'gate rise rim shelf eastDen')
}

test('the cavern keeps pickups after both hazards, and both hideouts are safe',()=>{
  const storage=memory()
  const g=cavern(storage)
  follow(g,'spur drop')
  g.steer('right')
  g.tick(3)
  assert.equal(g.state,'net')
  const retry=new Quest(new Progress(storage),3)
  assert.equal(retry.level,3)
  assert.equal(retry.beans,1)
  follow(retry,'spur drop westDen')
  retry.tick(20)
  assert.equal(retry.state,'hidden')
  retry.steer('right')
  retry.tick(.5)
  assert.equal(retry.state,'running')
  const h=cavern(storage)
  warp(h)
  follow(h,'step elbow pool crossing')
  const bug=h.bugs[0]
  until(h,()=>bug.dir===-1 && bug.x>1290 && bug.x<1300)
  h.steer('right')
  h.tick(5)
  assert.equal(h.state,'caught')
  const next=cavern(storage)
  assert.equal(next.beans,h.beans)
  eastDen(next)
  next.tick(25)
  assert.equal(next.state,'hidden')
})

test('all cavern snacks are reachable across attempts, with one award for each maze',()=>{
  const storage=memory()
  const first=cavern(storage)
  for(const s of new Quest(first.progress).snacks) first.progress.collect(s.id)
  follow(first,'west fork pocket')
  const north=cavern(storage)
  follow(north,'west fork ledge arch bend')
  const south=cavern(storage)
  follow(south,'spur drop moss bottom end')
  const east=cavern(storage)
  eastDen(east)
  const last=cavern(storage)
  upperTurn(last)
  const sentry=last.bugs[1]
  until(last,()=>sentry.dir===1 && sentry.x>972 && sentry.x<981)
  last.steer('up')
  last.steer('left')
  last.tick(4)
  assert.equal(last.state,'award')
  assert.equal(last.beans,13)
  assert.equal(last.apples,4)
  const replay=cavern(storage)
  assert.ok(replay.progress.garden.golden)
  assert.ok(replay.progress.cavern.golden)
  assert.ok(replay.snacks.every(s=>s.eaten))
  warp(replay)
  assert.equal(replay.state,'landed')
})

function grotto(storage=memory()) {
  const p=new Progress(storage)
  p.unlockHome()
  p.unlockMap()
  p.unlockHome(3)
  return new Quest(p,4)
}

test('a finished Cavern in an earlier save opens the Grotto without losing earlier collections',()=>{
  assert.equal(new Quest(new Progress(),4).level,1)
  for(const version of [1,2]) {
    const storage=memory()
    storage.setItem(saveKey,JSON.stringify({version,home:true,map:true,cavernComplete:true,
      levels:{garden:['root'],cavern:['arch','gate']}}))
    const stale=new Progress(storage)
    const g=new Quest(new Progress(storage),4)
    if (version===1) {
      // The first save format has no Cavern checkmark, so the Grotto waits its turn.
      assert.equal(g.level,1)
      assert.equal(new Quest(new Progress(storage),3).level,3)
      continue
    }
    assert.equal(g.level,4)
    assert.equal(g.beans,0)
    follow(g,'fork west')
    stale.collect('hill')
    const saved=new Progress(storage)
    assert.equal(saved.garden.count,2)
    assert.equal(saved.cavern.count,2)
    assert.ok(saved.cavernComplete)
    assert.equal(saved.grotto.count,1)
    assert.equal(saved.grottoComplete,false)
  }
})

test('the chase starts after input and a head start, pauses and catches a parked worm',()=>{
  const g=grotto()
  const b=g.chaser
  g.tick(25)
  assert.equal(g.state,'ready')
  g.steer('left')
  g.tick(2.8)
  assert.deepEqual([b.x,b.y],[grottoMaze.summit.x,grottoMaze.summit.y])
  g.tick(1.5)
  assert.equal(g.to,null)
  const here=[b.x,b.y]
  g.pause()
  g.tick(10)
  assert.deepEqual([b.x,b.y],here)
  g.pause()
  const turns=new Set()
  for(let i=0;i<1500 && g.state==='running';i++) {
    const {x,y}=b
    g.tick(1/60)
    assert.ok(Math.hypot(x-b.x,y-b.y)<=b.speed/60+.001)
    if (b.to) {
      assert.ok(Object.values(b.at.ways).includes(b.to))
      assert.ok(b.at.x===b.to.x ? b.x===b.at.x : b.y===b.at.y)
      turns.add(b.at.id)
    }
  }
  assert.ok(b.speed<114 && turns.size>=3)
  assert.equal(g.state,'caught')
  assert.equal(new Quest(g.progress,4).beans,1)
})

test('the same hunter changes its turn when the worm takes the upper loop',()=>{
  const moving=grotto(), parked=grotto()
  for (const g of [moving,parked]) {
    g.steer('left')
    g.tick(3.4)
    assert.equal(g.chaser.to.id,'hub')
  }
  moving.steer('up')
  moving.tick(2)
  parked.tick(2)
  assert.equal(moving.chaser.to.id,'summit')
  assert.equal(parked.chaser.to.id,'elbow')
})

test('the hunter can reach every junction',()=>{
  const g=grotto()
  const b=g.chaser
  for (const node of Object.values(grottoMaze)) {
    // A stationary target on each arm of the graph, with the real chase speed.
    if (['blueWest','blueEast','eastDen','westDen','home'].includes(node.id)) continue
    const run=grotto()
    run.steer('left')
    run.pos={x:node.x,y:node.y}
    run.at=node
    run.to=null
    run.tick(50)
    assert.equal(run.state,'caught',node.id)
  }
  assert.equal(b.at.id,'summit')
  assert.equal(cavern().chaser,undefined)
  assert.equal(new Quest().chaser,undefined)
})

test('lose the hunter in either dark hole, then emerge without an ambush',()=>{
  for (const route of ['fork low trail moss westDen','fork low trail moss creek root eastDen']) {
    const g=grotto()
    follow(g,route)
    assert.equal(g.state,'hidden')
    g.tick(40)
    const b=g.chaser
    assert.ok(Math.hypot(b.x-g.pos.x,b.y-g.pos.y)>650)
    g.steer('left')
    assert.equal(g.state,'hidden')
    g.steer('right')
    g.tick(2)
    assert.equal(g.state,'running')
    assert.ok(g.chaser.lost>0)
    g.tick(1.2)
    assert.equal(g.chaser.lost,0)
  }
})

test('a spiral escape relocates only the worm, then a route home earns the checkmark',()=>{
  const storage=memory()
  const stale=grotto(storage)
  const g=grotto(storage)
  feast(g.progress,4)
  follow(g,'fork cap')
  g.steer('right')
  while (g.state==='running' && g.time<10) {
    const {x,y}=g.chaser
    g.tick(1/60)
    assert.ok(Math.hypot(g.chaser.x-x,g.chaser.y-y)<2)
  }
  assert.equal(g.state,'landed')
  assert.equal(g.at.id,'blueEast')
  assert.deepEqual(g.trail,[g.pos])
  follow(g,'step pond rim gate home')
  assert.equal(g.level,2)
  assert.equal(g.replayLevel,4)
  stale.progress.collect('root')
  const saved=new Progress(storage)
  assert.equal(saved.grottoComplete,true)
  assert.equal(saved.cavernComplete,true)
  assert.equal(saved.grotto.golden,true)
  assert.equal(saved.cavern.golden,false)
})

test('Grotto snacks and its Golden Apple are reachable over real attempts with the hunter',()=>{
  const storage=memory()
  const north=grotto(storage)
  follow(north,'fork west')
  north.tick(1.8) // Lure the hunter down the middle before heading north.
  follow(north,'crown summit hub nook bend crest lip gate')
  north.steer('right')
  north.tick(1)
  assert.equal(north.at.id,'gate')
  assert.equal(north.progress.grottoComplete,false)
  const lower=grotto(storage)
  follow(lower,'stem shade trail moss westDen')
  const east=grotto(storage)
  follow(east,'fork low trail moss creek lake step')
  east.steer('right')
  east.tick(3)
  assert.equal(east.state,'landed')
  east.steer('left')
  east.tick(2)
  const last=grotto(storage)
  follow(last,'fork low trail moss creek root river pond')
  last.steer('right')
  last.tick(2)
  assert.equal(last.state,'award')
  assert.deepEqual([last.apples,last.beans],[5,15])
  const replay=grotto(storage)
  assert.ok(replay.snacks.every(s=>s.eaten))
  assert.ok(replay.progress.grotto.golden)
  assert.equal(replay.progress.garden.golden,false)
  assert.equal(replay.progress.cavern.golden,false)
})

function yard(storage=memory()) {
  const p=new Progress(storage)
  if (!p.map) { p.unlockHome(); p.unlockMap() }
  p.unlockHome(4)
  return new Quest(p,5)
}

test('a finished Grotto in an older save opens the Backyard, another tab preserves its progress',()=>{
  for (const version of [1,2,3]) {
    const store=memory()
    const grotto=new Progress().grotto.items.map(s=>s.id)
    store.setItem(saveKey,JSON.stringify({version,home:true,map:true,grottoComplete:true,
      levels:{garden:['root'],cavern:['gate'],grotto}}))
    const other=new Progress(store)
    const g=new Quest(new Progress(store),5)
    // Earlier formats have no Grotto checkmark, so the Backyard stays hidden.
    assert.equal(g.level,version===3?5:1)
    if (version<3) continue
    follow(g,'bend hub wait')
    g.tick(30)
    assert.equal(g.state,'running')
    cross(g,0)
    follow(g,'gate')
    g.steer('right')
    g.tick(2)
    assert.equal(g.level,5)
    assert.equal(g.at.id,'gate')
    other.collect('middle')
    const p=new Progress(store)
    assert.equal(p.backyardComplete,false)
    assert.equal(p.yard.count,2)
    assert.equal(p.garden.count,2)
    assert.equal(p.cavern.count,1)
    assert.ok(p.grotto.golden && p.grottoComplete)
    assert.equal(p.beans,20)
  }
})

// Wait through a full spray until the sprinkler retracts.
function cross(g,index) {
  until(g,()=>g.spray(index)==='wet')
  until(g,()=>g.spray(index)==='dry')
}

test('sprinklers warn first, pause freezes the cycle and getting soaked keeps snacks',()=>{
  for (const [i,path] of ['bend hub wait','fork low root base'].entries()) {
    const store=memory()
    const g=yard(store)
    g.tick(18)
    follow(g,path)
    cross(g,i)
    until(g,()=>g.spray(i)==='warning')
    g.pause()
    const time=g.time
    g.tick(13)
    assert.equal(g.time,time)
    g.pause()
    g.tick(1)
    assert.equal(g.spray(i),'warning')
    g.steer('right')
    g.tick(3)
    assert.equal(g.state,'soaked')
    const stopped=g.time
    g.tick(30)
    assert.equal(g.time,stopped)
    const retry=yard(store)
    assert.ok(retry.beans>0)
    assert.equal(retry.beans,g.beans)
    assert.equal(retry.progress.backyardComplete,false)
  }
})

test('real dry routes around both puddles earn the Backyard Golden Apple',()=>{
  const store=memory()
  follow(yard(store),'fork patch')
  follow(yard(store),'fork high bud daisy')
  follow(yard(store),'fork high arch sunny')
  follow(yard(store),'bend arch')
  follow(yard(store),'bend budEnd')
  const north=yard(store)
  follow(north,'bend hub wait')
  cross(north,0)
  follow(north,'gate')
  const south=yard(store)
  follow(south,'fork low root base')
  cross(south,1)
  follow(south,'foot east rim tip')
  south.steer('down')
  south.tick(2)
  assert.equal(south.state,'award')
  assert.deepEqual([south.apples,south.beans],[6,15])
  assert.equal(south.progress.backyardComplete,false)
  south.continueRun()
  follow(south,'pocket tip rim east foot hub wait')
  cross(south,0)
  follow(south,'gate home')
  assert.equal(south.level,2)
  const replay=yard(store)
  assert.ok(replay.progress.yard.golden && replay.progress.backyardComplete)
  assert.equal(replay.progress.garden.golden,false)
  assert.ok(replay.snacks.every(s=>s.eaten))
})

test('even a last-moment green arrow allows a full crossing from either waiting bend',()=>{
  for (const [i,path] of ['bend hub wait','fork low root base'].entries()) {
    const g=yard()
    follow(g,path)
    cross(g,i)
    g.tick(3.96)
    assert.equal(g.spray(i),'dry')
    g.steer('right')
    g.tick(2.55)
    assert.equal(g.state,'running')
    assert.ok(g.pos.x>g.sprinklers[i].x+55)
  }
})

test('a bean on the way to the soil is enough, with no loss of snacks and no way past the closed door',()=>{
  const store=memory()
  const g=yard(store)
  assert.equal(g.progress.plant(),false)
  assert.equal(g.progress.stalk,false)
  g.steer('left')
  g.tick(3)
  assert.equal(g.progress.beans,1)
  g.visitStalk()
  assert.equal(g.state,'running')
  g.tick(1)
  assert.ok(g.atPatch)
  g.visitStalk()
  assert.equal(g.state,'vine')
  assert.equal(g.growing,true)
  assert.equal(g.beans,1)
  assert.equal(g.progress.beans,1)
  assert.equal(g.progress.backyardComplete,false)
  g.pause()
  const t=g.time
  g.tick(6)
  assert.equal(g.time,t)
  g.pause()
  g.leaveStalk()
  follow(g,'fork start bend hub wait')
  cross(g,0)
  follow(g,'gate')
  g.steer('right')
  g.tick(2)
  assert.equal(g.level,5)
  assert.equal(g.progress.backyardComplete,false)
  assert.equal(JSON.parse(store.getItem(saveKey)).version,6)
  const again=yard(store)
  follow(again,'fork patch')
  assert.ok(again.progress.stalk)
  again.visitStalk()
  assert.equal(again.state,'vine')
  assert.equal(again.growing,false)
  assert.equal(again.beans,3) // Soil path, hub and door.
})

test('plant once with an earlier apple, keep a full collection and merge across tabs',()=>{
  const store=memory()
  store.setItem(saveKey,JSON.stringify({version:4,home:true,map:true,backyardComplete:true,
    levels:{garden:['root'],yard:new Progress().yard.items.map(s=>s.id)}}))
  const older=new Progress(store)
  const p=new Progress(store)
  assert.equal(p.stalk,false)
  assert.ok(p.plant())
  assert.equal(older.plant(),false)
  older.collect('hill')
  const loaded=new Progress(store)
  assert.ok(loaded.yard.golden && loaded.stalk && loaded.backyardComplete)
  assert.equal(loaded.beans,17)
  assert.equal(loaded.apples,8)
  const apple=yard().progress
  apple.collect('hill')
  assert.ok(apple.plant())
  assert.equal(apple.beans,1)
})

test('invalid planting flags cannot grow a stalk, in-memory progress works without storage',()=>{
  const store=memory()
  for(const [version,stalk,items] of [[4,true,['hill']],[5,'yes',['hill']],[5,true,[]]]) {
    store.setItem(saveKey,JSON.stringify({version,stalk,home:true,map:true,levels:{garden:items}}))
    assert.equal(new Progress(store).stalk,false)
  }
  const p=new Progress()
  p.unlockHome()
  p.unlockMap()
  p.unlockHome(4)
  const g=new Quest(p,5)
  follow(g,'fork patch')
  g.visitStalk()
  assert.equal(new Quest(p,5).progress.stalk,true)
  assert.equal(p.yard.count,1)
})

function sky(storage=memory()) {
  const p=yard(storage).progress
  p.collect('west',p.yard)
  p.plant()
  p.unlockHome(5)
  return new Quest(p,6)
}

test('a grown vine and a finished Backyard unlock Sky, including a vine from v0.8',()=>{
  const store=memory()
  const g=yard(store)
  g.climb()
  assert.equal(g.state,'ready')
  assert.notEqual(new Quest(g.progress,6).level,6)
  follow(g,'fork patch')
  g.visitStalk()
  g.tick(4)
  g.climb()
  assert.equal(g.state,'vine')
  assert.equal(g.progress.shown(6),false)
  assert.notEqual(new Quest(g.progress,6).level,6)
  g.progress.unlockHome(5)
  g.climb()
  assert.equal(g.state,'climbing')
  g.pause()
  g.tick(5)
  assert.equal(g.state,'paused')
  g.pause()
  g.tick(3)
  assert.ok(g.arrivedInSky)
  const data={version:5,home:true,map:true,stalk:true,backyardComplete:true,
    levels:{garden:['root'],cavern:['gate'],grotto:['lip'],yard:['west']}}
  store.setItem(saveKey,JSON.stringify(data))
  const stale=new Progress(store)
  const old=new Quest(new Progress(store),6)
  assert.equal(old.level,6)
  assert.equal(old.beans,0)
  follow(old,'hub perch')
  stale.collect('hill')
  const saved=new Progress(store)
  assert.equal(saved.beans,6)
  assert.ok(saved.backyardComplete && saved.stalk)
  assert.equal(saved.sky.count,1)
  assert.equal(saved.skyComplete,false)
  assert.equal(JSON.parse(store.getItem(saveKey)).version,6)
  // A Sky checkmark from v0.9 keeps Sky open. A vine alone does not.
  for (const skyComplete of [true,false]) {
    store.setItem(saveKey,JSON.stringify({...data,version:6,backyardComplete:false,skyComplete}))
    assert.equal(new Quest(new Progress(store),6).level,skyComplete?6:1)
  }
})

const crossings=['hub perch','hub below curl','fork loop elbow west']
function waitBird(g,i) {
  until(g,()=>g.flight(i).phase==='dive')
  until(g,()=>g.flight(i).phase==='clear')
}

test('each bird shows a shadow before diving, waiting bends are safe, a late dodge works',()=>{
  for (const [i,route] of crossings.entries()) {
    const g=sky()
    g.tick(25)
    assert.equal(g.state,'ready')
    follow(g,route)
    g.tick(25)
    assert.equal(g.state,'running')
    waitBird(g,i)
    until(g,()=>g.flight(i).phase==='shadow')
    const f=g.flight(i)
    g.pause()
    g.tick(10)
    assert.deepEqual(g.flight(i),f)
    g.pause()
    g.tick(.55)
    g.steer('right')
    g.tick(4.35)
    assert.equal(g.state,'running')
    assert.ok(g.pos.x>g.birds[i].x+100)
  }
})

test('a real swoop catches the worm, retry keeps Sky snacks and a reversal dodges it',()=>{
  const store=memory()
  for(const turn of [false,true]) {
    const g=sky(store)
    follow(g,'hub perch')
    waitBird(g,0)
    until(g,()=>g.flight(0).phase==='shadow')
    g.tick(3.7)
    g.steer('right')
    g.tick(.86)
    if(turn) g.steer('left')
    g.tick(1.3)
    assert.equal(g.state,turn?'running':'swooped')
    assert.equal(g.progress.skyComplete,false)
  }
  assert.equal(sky(store).beans,1)
})

test('Sky routes reach HOME and every snack past the three birds, with a separate award',()=>{
  const store=memory()
  const quick=sky(store)
  follow(quick,'hub perch')
  waitBird(quick,0)
  follow(quick,'rise top crest gate')
  quick.steer('right')
  quick.tick(2)
  assert.equal(quick.level,6)
  assert.equal(quick.progress.skyComplete,false)
  const far=sky(store)
  follow(far,'fork loop elbow west')
  waitBird(far,2)
  follow(far,'cloud wisps')
  follow(sky(store),'fork leaf')
  follow(sky(store),'fork base turn below curl')
  const lower=sky(store)
  follow(lower,'hub below curl')
  waitBird(lower,1)
  follow(lower,'below lower ledge east gate')
  const last=sky(store)
  follow(last,'hub below curl')
  waitBird(last,1)
  follow(last,'below lower sun tip')
  last.steer('up')
  last.tick(3)
  assert.equal(last.state,'award')
  assert.deepEqual([last.apples,last.beans],[6,16])
  last.continueRun()
  follow(last,'rim east gate home')
  assert.equal(last.level,2)
  assert.equal(last.replayLevel,6)
  const replay=sky(store)
  assert.ok(replay.snacks.every(s=>s.eaten))
  assert.ok(replay.progress.skyComplete && replay.progress.sky.golden)
  assert.equal(replay.progress.yard.golden,false)
})

test('each HOME door stays closed until the last snack, then opens on the same run',()=>{
  const steps={1:'doorstep',3:'gate',4:'gate',5:'gate',6:'gate'}
  for (const [key,step] of Object.entries(steps)) {
    const level=Number(key)
    const p=new Progress(memory())
    p.unlockHome()
    p.unlockMap()
    for (const n of [3,4,5]) if (n<level) p.unlockHome(n)
    const [last,...rest]=p.collections[level].items
    for (const {id} of rest) p.collect(id,p.collections[level])
    if (level===6) { p.collect('west',p.yard); p.plant() }
    const fresh=new Progress(p.storage)
    const before=[1,2,3,4,5,6].map(n=>fresh.complete(n))
    const g=new Quest(p,level)
    assert.equal(g.level,level)
    assert.equal(g.doorOpen,false)
    assert.equal(g.left,1)
    g.steer('left')
    const node=g.board[step]
    g.at=node
    g.pos={x:node.x,y:node.y}
    g.to=null
    g.events.length=0
    g.steer('right')
    g.tick(1.5)
    assert.equal(g.level,level,'closed door in level '+level)
    assert.deepEqual(g.pos,{x:node.x,y:node.y})
    assert.ok(g.events.includes('closed'))
    assert.deepEqual([1,2,3,4,5,6].map(n=>new Progress(p.storage).complete(n)),before)
    p.collect(last.id,p.collections[level])
    assert.ok(g.doorOpen)
    assert.equal(g.left,0)
    g.steer('right')
    g.tick(4)
    assert.equal(g.level,2,'open door in level '+level)
    assert.ok(new Progress(p.storage).complete(level),'checkmark for level '+level)
  }
})

test('the map reveals one stage at a time and refuses a hidden stage',()=>{
  const p=new Progress(memory())
  const shown=()=>[1,2,3,4,5,6].filter(n=>p.shown(n))
  const open=()=>[1,2,3,4,5,6].filter(n=>new Quest(p,n).level===n || (n===2 && p.open(2)))
  assert.deepEqual(shown(),[1])
  p.unlockHome()
  assert.deepEqual(shown(),[1,2])
  assert.deepEqual(open(),[1,2])
  p.unlockMap()
  assert.deepEqual(shown(),[1,2,3])
  p.unlockHome(3)
  assert.deepEqual(shown(),[1,2,3,4])
  p.unlockHome(4)
  assert.deepEqual(open(),[1,2,3,4,5])
  p.collect('west',p.yard)
  assert.ok(p.plant())
  // Planting early grows the vine, and Sky still waits for the Backyard door.
  assert.deepEqual(shown(),[1,2,3,4,5])
  assert.equal(p.open(6),false)
  p.unlockHome(5)
  assert.deepEqual(shown(),[1,2,3,4,5,6])
  assert.deepEqual(open(),[1,2,3,4,5,6])
  assert.deepEqual(new Progress(p.storage).open(6),true)
  for (const odd of [0,7,2.5,'3',undefined]) assert.equal(p.shown(odd),false)
})

test('a finished Backyard shows Sky before planting, and old checkmarks stay open out of order',()=>{
  const store=memory()
  store.setItem(saveKey,JSON.stringify({version:6,home:true,map:true,backyardComplete:true,levels:{}}))
  const p=new Progress(store)
  assert.ok(p.shown(6))
  assert.equal(p.open(6),false)
  assert.equal(new Quest(p,6).level,1)
  // The Cavern and Grotto have no checkmark. The Backyard keeps its own.
  assert.deepEqual([3,4,5].map(n=>p.open(n)),[true,false,true])
  store.setItem(saveKey,JSON.stringify({version:6,home:true,map:false,grottoComplete:true,levels:{}}))
  assert.deepEqual([3,4,5,6].map(n=>new Progress(store).open(n)),[false,false,false,false])
})

test('passing the Sky gate does not mention the door, and a late turn into it is refused',()=>{
  const far=sky(), late=sky()
  for (const g of [far,late]) {
    follow(g,'hub perch')
    waitBird(g,0)
    follow(g,'rise top crest gate')
    g.events.length=0
  }
  far.tick(.6)
  far.steer('right')
  assert.ok(!far.events.includes('closed'))
  assert.equal(far.queue,'right')
  far.tick(3)
  assert.equal(far.at.id,'rim')
  late.tick(.1)
  late.steer('right')
  assert.deepEqual(late.events,['closed'])
  assert.equal(late.queue,null)
  late.tick(3)
  assert.equal(late.at.id,'east')
  assert.equal(late.level,6)
})

// Stop the worm at a spot on a path so pickups and bugs can be checked in place.
function park(g,x,y) {
  g.to=null
  g.queue=null
  g.pos={x,y}
}
function spice(g) {
  if (g.state==='ready') g.steer('left')
  park(g,g.pepper.x,g.pepper.y)
  g.events.length=0
  g.tick(1/60)
  assert.ok(g.super,'Super Worm in level '+g.level)
}

test('each bug maze has one pepper on a path, clear of snacks, nets and the first steps',()=>{
  const makers={1:()=>new Quest(),3:cavern,4:grotto,5:yard,6:sky}
  for (const [level,make] of Object.entries(makers)) {
    const g=make()
    if (level==='5') {
      assert.equal(g.pepper,null)
      continue
    }
    const {x,y}=g.pepper
    const onEdge=Object.values(g.board).some(a=>Object.values(a.ways).some(b=>
      (a.x===b.x && a.x===x && y>Math.min(a.y,b.y) && y<Math.max(a.y,b.y)) ||
      (a.y===b.y && a.y===y && x>Math.min(a.x,b.x) && x<Math.max(a.x,b.x))))
    assert.ok(onEdge,'pepper on a path in level '+level)
    for (const s of [...g.snacks,...g.nets,g.board.start,g.board.home])
      assert.ok(Math.hypot(s.x-x,s.y-y)>80,'pepper has room in level '+level)
  }
})

test('a pepper starts eight seconds of Super Worm, pause freezes it and it ends with a warning',()=>{
  const store=memory()
  const g=new Quest(new Progress(store))
  assert.equal(g.super,false)
  const saved=store.getItem(saveKey)
  spice(g)
  assert.deepEqual(g.events,['pepper'])
  assert.ok(g.pepper.eaten)
  assert.ok(Math.abs(g.superLeft-8)<.05)
  assert.equal(store.getItem(saveKey),saved)
  assert.deepEqual([g.beans,g.left],[0,11])
  park(g,405,300)
  g.pause()
  g.tick(30)
  g.pause()
  assert.ok(Math.abs(g.superLeft-8)<.05)
  g.events.length=0
  g.tick(7.9)
  assert.ok(g.super)
  assert.deepEqual(g.events,[])
  g.tick(.2)
  assert.equal(g.super,false)
  assert.equal(g.superLeft,0)
  assert.deepEqual(g.events,['calm'])
  // The pepper is back on the next try. It is not part of the collection.
  const retry=new Quest(g.progress)
  assert.equal(retry.pepper.eaten,false)
  assert.equal(retry.super,false)
})

test('a Super Worm eats beetles for the rest of the try, and they bite again afterward',()=>{
  const g=new Quest()
  follow(g,'crossroads west westGate fern leaf apple root fork')
  g.steer('up')
  until(g,()=>g.super)
  follow(g,'high')
  g.events.length=0
  g.steer('right')
  until(g,()=>g.bugs.length===1)
  assert.equal(g.state,'running')
  assert.deepEqual(g.events,['munch'])
  assert.equal(g.bugs[0].y,821)
  g.tick(9)
  assert.equal(g.super,false)
  assert.equal(g.bugs.length,1)
  const b=g.bugs[0]
  park(g,b.x,b.y)
  g.tick(1/60)
  assert.equal(g.state,'caught')
  assert.equal(new Quest(g.progress).bugs.length,2)
})

test('nets still catch a Super Worm',()=>{
  const g=new Quest()
  spice(g)
  park(g,g.nets[0].x,g.nets[0].y)
  g.tick(1/60)
  assert.equal(g.state,'net')
})

test('a Super Worm eats the Grotto hunter and a diving bird, one try at a time',()=>{
  const g=grotto()
  spice(g)
  g.tick(4)
  assert.ok(g.chaser)
  park(g,g.chaser.x,g.chaser.y)
  g.events.length=0
  g.tick(1/60)
  assert.equal(g.chaser,null)
  assert.equal(g.state,'running')
  assert.deepEqual(g.events,['munch'])
  g.tick(20)
  assert.equal(g.state,'running')
  assert.ok(grotto().chaser)

  const s=sky()
  s.steer('left')
  until(s,()=>s.flight(0).phase==='shadow' && s.flight(0).warning>.6)
  spice(s)
  park(s,s.birds[0].x,s.birds[0].y)
  s.events.length=0
  const others=s.birds.slice(1)
  until(s,()=>s.birds.length===2)
  assert.equal(s.state,'running')
  assert.deepEqual(s.events,['munch'])
  assert.deepEqual(s.birds,others)
  assert.equal(sky().birds.length,3)
  // Without the pepper the same spot is a swoop.
  const plain=sky()
  plain.steer('left')
  park(plain,plain.birds[0].x,plain.birds[0].y)
  until(plain,()=>plain.state!=='running')
  assert.equal(plain.state,'swooped')
})

test('Home points at the first open maze without a checkmark, or the last maze played',()=>{
  const p=new Progress(memory())
  assert.equal(p.next(1),1)
  p.unlockHome()
  assert.equal(p.next(1),1)
  p.unlockMap()
  assert.equal(p.next(1),3)
  p.unlockHome(3)
  assert.equal(p.next(3),4)
  p.unlockHome(4)
  p.unlockHome(5)
  // Sky waits for the vine, so Home offers the Backyard and its soil, even after a reload.
  assert.equal(p.next(5),5)
  assert.equal(p.next(1),5)
  p.collect('west',p.yard)
  p.plant()
  assert.equal(p.next(5),6)
  p.unlockHome(6)
  assert.equal(p.next(4),4)
  assert.equal(new Quest(p,p.next(4)).level,4)
})

test('starting over erases snacks, awards, the map and the vine, here and in the save',()=>{
  const store=memory()
  const p=feast(new Progress(store))
  p.unlockHome()
  p.unlockMap()
  p.unlockHome(3)
  p.collect('west',p.yard)
  p.unlockHome(4)
  p.plant()
  const other=new Progress(store)
  assert.ok(other.stalk && other.garden.golden)
  p.clear()
  for (const fresh of [p,new Progress(store)]) {
    assert.deepEqual([fresh.beans,fresh.apples,fresh.home,fresh.map,fresh.stalk],[0,0,false,false,false])
    assert.deepEqual([1,2,3,4,5,6].filter(n=>fresh.shown(n)),[1])
    assert.equal(new Quest(fresh,3).level,1)
  }
  assert.equal(new Quest(p).left,11)
  // Play continues normally after a reset, and works without storage too.
  assert.ok(p.collect('hill'))
  assert.equal(new Progress(store).garden.count,1)
  const loose=feast(new Progress())
  loose.clear()
  assert.equal(loose.beans,0)
})

test('a Super Worm eats the hunter even after it has lost the trail, and the timer stops at Home',()=>{
  const g=grotto()
  follow(g,'fork low trail moss westDen')
  g.steer('right')
  g.tick(.2)
  assert.ok(g.chaser.lost>0)
  spice(g)
  park(g,g.chaser.x,g.chaser.y)
  g.tick(1/60)
  assert.equal(g.chaser,null)
  assert.equal(g.state,'running')
  // Without the pepper a searching hunter is harmless, as before.
  const plain=grotto()
  follow(plain,'fork low trail moss westDen')
  plain.tick(9) // The pepper on the way wears off in the den.
  assert.equal(plain.super,false)
  plain.steer('right')
  plain.tick(.2)
  park(plain,plain.chaser.x,plain.chaser.y)
  plain.tick(1/60)
  assert.equal(plain.state,'running')
  assert.ok(plain.chaser)
  const home=new Quest(feast(new Progress()))
  spice(home)
  home.visitHome()
  assert.equal(home.progress.home,false)
  home.progress.unlockHome()
  home.visitHome()
  home.events.length=0
  home.tick(10)
  assert.equal(home.super,false)
  assert.deepEqual(home.events,[])
})
