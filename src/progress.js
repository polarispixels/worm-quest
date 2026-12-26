// These names belong to the save format. Moving a snack must not create a new one.
const garden = [
  ['root','apple',273,301], ['hill','apple',964,327], ['berry','apple',628,686],
  ['fern','bean',262,441], ['middle','bean',656,330], ['shortcut','bean',835,454],
  ['corner','bean',1453,457], ['pocket','bean',398,817], ['spur','bean',972,821],
  ['low','bean',1560,739], ['moss','bean',1119,575],
].map(([id,kind,x,y])=>({id,kind,x,y}))

const cavern = [
  ['ledge','apple',265,175], ['bottom','apple',435,832], ['high','apple',1185,245],
  ['shelf','apple',1543,595], ['pocket','bean',294,336], ['arch','bean',475,251],
  ['spiral','bean',551,504], ['drop','bean',566,670], ['branch','bean',823,422],
  ['peak','bean',863,175], ['gate','bean',1258,336], ['pool','bean',1091,670],
  ['step','bean',1360,832],
].map(([id,kind,x,y])=>({id,kind,x,y}))

class Collection {
  constructor(items) {
    this.items=items
    this.collected=new Set()
  }
  get count() { return this.collected.size }
  get total() { return this.items.length }
  get apples() { return this.items.filter(s=>s.kind==='apple' && this.collected.has(s.id)).length }
  get golden() { return this.count===this.total }

  merge(ids) {
    if (!Array.isArray(ids)) return
    for (const {id} of this.items) if (ids.includes(id)) this.collected.add(id)
  }
}

export const saveKey='worm-quest.progress'
export class Progress {
  constructor(storage) {
    this.storage=storage
    this.garden=new Collection(garden)
    this.cavern=new Collection(cavern)
    this.cavernComplete=false
    this.home=false
    this.map=false
    this.read()
  }

  get apples() { return this.garden.apples+this.cavern.apples }
  get beans() { return this.garden.count+this.cavern.count }

  // Merge before each change so a stale tab cannot undo discoveries in another tab.
  read() {
    if (!this.storage) return
    let raw
    try { raw=this.storage.getItem(saveKey) }
    catch { this.storage=null; return }
    if (!raw) return
    let data
    try { data=JSON.parse(raw) }
    catch { return }
    if (![1,2].includes(data?.version)) {
      // An older tab should never overwrite a newer save format.
      if (typeof data?.version==='number' && data.version>2) this.storage=null
      return
    }
    this.garden.merge(data.levels?.garden)
    if (data.version===2) {
      this.cavern.merge(data.levels?.cavern)
      this.cavernComplete ||= data.map===true && data.home===true && data.cavernComplete===true
    }
    this.home ||= data.home===true
    this.map ||= data.home===true && data.map===true
  }

  #save() {
    if (!this.storage) return
    const data={
      version:2, home:this.home, map:this.map, cavernComplete:this.cavernComplete,
      levels:{garden:[...this.garden.collected],cavern:[...this.cavern.collected]},
    }
    try { this.storage.setItem(saveKey,JSON.stringify(data)) }
    catch { this.storage=null } // Keep playing from the in-memory copy.
  }

  collect(id,collection=this.garden) {
    this.read()
    if (collection.collected.has(id) || !collection.items.some(s=>s.id===id)) return false
    collection.collected.add(id)
    this.#save()
    return true
  }

  unlockHome(fromCavern=false) {
    this.read()
    this.home=true
    this.cavernComplete ||= fromCavern && this.map
    this.#save()
  }

  unlockMap() {
    this.read()
    if (!this.home) return
    this.map=true
    this.#save()
  }
}
