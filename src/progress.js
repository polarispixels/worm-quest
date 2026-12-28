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

const grotto = [
  ['fern','apple',407,181], ['crest','apple',1186,181], ['shade','apple',690,602],
  ['brook','apple',756,838], ['rim','apple',1363,510],
  ['west','bean',224,510], ['crown','bean',128,307], ['summit','bean',666,181],
  ['nook','bean',924,343], ['lip','bean',1364,343], ['cap','bean',500,343],
  ['moss','bean',412,838], ['lake','bean',1163,838], ['river','bean',1023,593],
  ['step','bean',1418,678],
].map(([id,kind,x,y])=>({id,kind,x,y}))

const yard = [
  ['daisy','apple',130,330], ['sun','apple',958,181], ['bud','apple',750,663],
  ['low','apple',340,658], ['east','apple',1130,838], ['pocket','apple',1540,657],
  ['west','bean',221,510], ['dew','bean',234,181], ['clover','bean',540,181],
  ['bank','bean',340,354], ['reflection','bean',750,335], ['hub','bean',850,510],
  ['root','bean',535,752], ['rim','bean',1350,665], ['gate','bean',1375,345],
].map(([id,kind,x,y])=>({id,kind,x,y}))

const sky = [
  ['wisps','apple',540,332], ['high','apple',1180,180], ['leaf','apple',224,510],
  ['curl','apple',550,675], ['ledge','apple',1240,510], ['tip','apple',1510,835],
  ['hub','bean',620,510], ['loop','bean',240,345], ['crest','bean',1350,265],
  ['base','bean',330,685], ['turn','bean',500,835], ['lower','bean',1150,595],
  ['rim','bean',1540,634], ['sun','bean',1285,835], ['rise','bean',1080,269],
  ['gate','bean',1350,439],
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
    this.grotto=new Collection(grotto)
    this.yard=new Collection(yard)
    this.stalk=false
    this.sky=new Collection(sky)
    this.skyComplete=false
    this.backyardComplete=false
    this.collections={1:this.garden,3:this.cavern,4:this.grotto,5:this.yard,6:this.sky}
    this.grottoComplete=false
    this.cavernComplete=false
    this.home=false
    this.map=false
    this.read()
  }

  get apples() { return Object.values(this.collections).reduce((n,c)=>n+c.apples,0) }
  get beans() { return Object.values(this.collections).reduce((n,c)=>n+c.count,0) }

  // Stage 2 is Home. Opening its chest finishes it.
  complete(level) {
    return [this.home,this.map,this.cavernComplete,this.grottoComplete,
      this.backyardComplete,this.skyComplete][level-1]===true
  }

  // Finishing a stage reveals the next one. A maze with a checkmark stays for replays.
  shown(level) {
    if (![1,2,3,4,5,6].includes(level)) return false
    if (level===1) return true
    if (level===2) return this.home
    return this.map && (this.complete(level) || this.complete(level-1))
  }

  // Sky also needs the beanstalk. Until then its landmark leads to the soil.
  open(level) { return this.shown(level) && (level!==6 || this.stalk) }

  // Home offers the first open maze without a checkmark, or else the one just played.
  next(played) {
    const maze=[3,4,5,6].find(n=>this.open(n) && !this.complete(n))
    // With Sky waiting for a vine, the way forward is the Backyard soil.
    return maze ?? (this.shown(6) && !this.stalk ? 5 : played)
  }

  // The hidden reset. Overwrite the save so a reload starts from a first visit.
  clear() {
    for (const c of Object.values(this.collections)) c.collected.clear()
    this.home=this.map=this.stalk=false
    this.cavernComplete=this.grottoComplete=this.backyardComplete=this.skyComplete=false
    this.#save()
  }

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
    if (![1,2,3,4,5,6].includes(data?.version)) {
      // An older tab should never overwrite a newer save format.
      if (typeof data?.version==='number' && data.version>6) this.storage=null
      return
    }
    this.garden.merge(data.levels?.garden)
    if (data.version>=2) {
      this.cavern.merge(data.levels?.cavern)
      this.cavernComplete ||= data.map===true && data.home===true && data.cavernComplete===true
    }
    if (data.version>=3) {
      this.grotto.merge(data.levels?.grotto)
      this.grottoComplete ||= data.map===true && data.home===true && data.grottoComplete===true
    }
    if (data.version>=4) {
      this.yard.merge(data.levels?.yard)
      this.backyardComplete ||= data.map===true && data.home===true && data.backyardComplete===true
    }
    this.home ||= data.home===true
    this.map ||= data.home===true && data.map===true
    this.stalk ||= data.version>=5 && data.stalk===true && this.map && this.beans>0
    if (data.version>=6 && this.stalk) {
      this.sky.merge(data.levels?.sky)
      this.skyComplete ||= data.skyComplete===true
    }
  }

  #save() {
    if (!this.storage) return
    const data={
      version:6, home:this.home, map:this.map, stalk:this.stalk,
      cavernComplete:this.cavernComplete, grottoComplete:this.grottoComplete,
      backyardComplete:this.backyardComplete, skyComplete:this.skyComplete,
      levels:{
        garden:[...this.garden.collected], cavern:[...this.cavern.collected],
        grotto:[...this.grotto.collected], yard:[...this.yard.collected], sky:[...this.sky.collected],
      },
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

  // One earned bean grows a permanent vine. The counters record lifetime finds.
  plant() {
    this.read()
    if (this.stalk || !this.map || !this.beans) return false
    this.stalk=true
    this.#save()
    return true
  }

  unlockHome(level=1) {
    this.read()
    this.home=true
    this.cavernComplete ||= level===3 && this.map
    this.skyComplete ||= level===6 && this.stalk
    this.backyardComplete ||= level===5 && this.map
    this.grottoComplete ||= level===4 && this.map
    this.#save()
  }

  unlockMap() {
    this.read()
    if (!this.home) return
    this.map=true
    this.#save()
  }
}
