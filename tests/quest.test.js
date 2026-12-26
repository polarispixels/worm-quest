import test from 'node:test'
import assert from 'node:assert/strict'
import { Quest, maze, opposite, cavernMaze } from '../src/quest.js'
import { Progress, saveKey } from '../src/progress.js'

function memory() {
  const data=new Map()
  return {getItem:key=>data.get(key),setItem:(key,value)=>data.set(key,value)}
}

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
  const board=g.level===3?cavernMaze:maze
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

test('idle stays safe, early keys steer through to the door, no quota',()=>{
  for(const delay of [0,2,7,14.1]) {
    const g=new Quest()
    g.tick(delay)
    assert.equal(g.state,'ready')
    g.steer('up')
    for(const [node,d] of [['crossroads','right'],['join','up'],['hill','right'],['east','down'],['eaves','right']]) {
      until(g,()=>g.at.id===node)
      if(node==='join') g.tick(.7) // Go past the first opening, turn at the second.
      g.steer(d)
    }
    g.tick(6)
    assert.equal(g.level,2)
    assert.equal(g.state,'room')
    assert.equal(g.apples,1)
    assert.equal(g.beans,2)
  }
})

test('late turn, pause, and reversing once a bean has been eaten',()=>{
  const g=start('left')
  g.tick(.9)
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

test('worm moves 104 pixels per second and beetles keep their pace',()=>{
  const g=start('right')
  const before=g.bugs.map(b=>b.x)
  g.tick(.5)
  assert.ok(Math.abs(g.pos.x-maze.start.x-52)<.001)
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

test('HOME admits an empty-handed worm and freezes the maze',()=>{
  const g=new Quest()
  g.snacks=[]
  g.openChest()
  assert.equal(g.state,'ready')
  follow(g,'crossroads middle join hill east eaves doorstep home')
  assert.equal(g.level,2)
  assert.equal(g.state,'room')
  assert.equal(g.beans,0)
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
  const g=new Quest()
  follow(g,'crossroads middle join hill east eaves doorstep home')
  assert.deepEqual([g.apples,g.beans],[1,2])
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
  assert.deepEqual([g.apples,g.beans],[1,2])
  const replay=new Quest(g.progress)
  assert.deepEqual([replay.level,replay.state,replay.apples,replay.beans,replay.openedAt],
    [1,'ready',1,2,null])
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

test('HOME unlocks without a quota, and the chest unlocks the map across visits',()=>{
  const storage=memory()
  const first=new Quest(new Progress(storage))
  first.visitHome()
  assert.equal(first.state,'ready')
  follow(first,'crossroads middle join hill east eaves doorstep home')
  const next=new Quest(new Progress(storage))
  next.visitHome()
  assert.equal(next.state,'room')
  assert.equal(next.progress.map,false)
  next.openChest()
  const visitor=new Quest(new Progress(storage))
  assert.equal(visitor.progress.map,true)
  visitor.visitHome()
  assert.equal(visitor.state,'treasure')
  assert.equal(visitor.beans,2)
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
  const future='{"version":3}'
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
  follow(first,'crossroads middle join hill east eaves doorstep home')
  first.openChest()
  follow(stale,'bend shortcut underNet')
  assert.deepEqual([stale.apples,stale.beans],[1,3])
  assert.equal(stale.snacks.filter(s=>s.eaten).length,3)
  const merged=tab()
  assert.ok(merged.progress.home && merged.progress.map)
  assert.deepEqual([merged.apples,merged.beans],[1,3])
  for (const s of merged.snacks) merged.progress.collect(s.id)
  follow(last,'crossroads middle join hill east eaves doorstep home')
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
  assert.equal(JSON.parse(storage.getItem(saveKey)).version,2)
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

test('a timed crossing leads Home and persists completion independently of the reward',()=>{
  const storage=memory()
  const stale=cavern(storage)
  const g=cavern(storage)
  warp(g)
  follow(g,'step elbow pool crossing')
  const bug=g.bugs[0]
  until(g,()=>bug.dir===1 && bug.x>=1140 && bug.x<1150)
  follow(g,'rise gate home')
  assert.equal(g.level,2)
  assert.equal(g.state,'treasure')
  stale.progress.collect('root')
  const saved=new Progress(storage)
  assert.ok(saved.cavernComplete)
  assert.equal(saved.cavern.golden,false)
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
  until(last,()=>sentry.dir===1 && sentry.x>950 && sentry.x<960)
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
