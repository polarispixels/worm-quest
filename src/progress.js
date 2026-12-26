// These names belong to the save format. Moving a snack must not create a new one.
export const garden = [
  ['root','apple',273,301], ['hill','apple',964,327], ['berry','apple',628,686],
  ['fern','bean',262,441], ['middle','bean',656,330], ['shortcut','bean',835,454],
  ['corner','bean',1453,457], ['pocket','bean',398,817], ['spur','bean',972,821],
  ['low','bean',1560,739], ['moss','bean',1119,575],
].map(([id,kind,x,y])=>({id,kind,x,y}))

export const saveKey='worm-quest.progress'
export class Progress {
  constructor(storage) {
    this.storage=storage
    this.collected=new Set()
    this.home=false
    this.map=false
    this.read()
  }

  get count() { return this.collected.size }
  get total() { return garden.length }
  get golden() { return this.count===this.total }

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
    if (data?.version!==1) {
      // An older tab should never overwrite a newer save format.
      if (typeof data?.version==='number' && data.version>1) this.storage=null
      return
    }
    const ids=data.levels?.garden
    if (!Array.isArray(ids)) return
    for (const {id} of garden) if (ids.includes(id)) this.collected.add(id)
    this.home ||= data.home===true
    this.map ||= data.home===true && data.map===true
  }

  #save() {
    if (!this.storage) return
    const data={version:1,levels:{garden:[...this.collected]},home:this.home,map:this.map}
    try { this.storage.setItem(saveKey,JSON.stringify(data)) }
    catch { this.storage=null } // Keep playing from the in-memory copy.
  }

  collect(id) {
    this.read()
    if (this.collected.has(id) || !garden.some(s=>s.id===id)) return false
    this.collected.add(id)
    this.#save()
    return true
  }

  unlockHome() {
    this.read()
    this.home=true
    this.#save()
  }

  unlockMap() {
    this.read()
    if (!this.home) return
    this.map=true
    this.#save()
  }
}
