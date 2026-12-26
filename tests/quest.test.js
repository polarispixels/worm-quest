import test from 'node:test'
import assert from 'node:assert/strict'
import { Quest, maze, opposite } from '../src/quest.js'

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
  for (const target of route.split(' ')) {
    const d=Object.keys(g.at.ways).find(key=>g.at.ways[key].id===target)
    assert.ok(d, g.at.id+' cannot reach '+target)
    g.steer(d)
    until(g,()=>g.at.id===target && Math.hypot(g.pos.x-maze[target].x,g.pos.y-maze[target].y)<2)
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
    assert.equal(g.state,'won')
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

test('there is a short chance to save a missed corner before a wall loss',()=>{
  const g=start('right')
  g.tick(1.55)
  assert.equal(g.state,'running')
  g.steer('up')
  g.tick(.45)
  assert.equal(g.dir,'up')
  const h=start('right')
  h.tick(2)
  assert.equal(h.state,'wall')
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
  g.tick(6.2)
  follow(g,'crossroads west hollow berry passage bottom spur hideTurn burrow')
  assert.equal(g.state,'hidden')
  g.tick(20)
  assert.equal(g.state,'hidden')
  g.steer('down')
  g.tick(.25)
  assert.equal(g.state,'running')
})
