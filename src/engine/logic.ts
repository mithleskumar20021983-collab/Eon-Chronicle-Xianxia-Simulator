import { Character, Faction, Realm, RealmHierarchy, WorldEvent, WorldState, Biome, Region, GlobalPhenomenon, EventScale, EventPhase, Legacy, DaoName, Technique, AlchemyFormula } from '../types';

const RACES = ['Human', 'Spirit Beast', 'Demon', 'Ancient Celestial', 'Stone Golem'];
const FACTION_NAMES = ['Cloud Mist Sect', 'Azure Dragon Empire', 'Nine Heavens Pavilion', 'Infernal Void Palace', 'Blood Moon Cult' , 'Dragon Hall' , 'Phoenix Palace' , 'Demonic Sword Mountain'];
const NAMES_SURNAMES = ['Ye', 'Lin', 'Chen', 'Xiao', 'Zhang', 'Wang', 'Lu', 'Han' , 'Li' , 'Liu' , 'Yang' , 'Huang' , 'Wu' , 'Zhao' , 'Zhou' , 'Liang' , 'Luo' , 'Kong' , 'Gao' , 'Song' , 'Xu' , 'Zhu' , 'Ding' , 'Du' , 'Wei' , 'Deng' , 'Yuan' , 'Ouyang' , 'Shangguan' , 'Zhuge'];
const NAMES_GIVEN = ['Fan', 'Chen', 'Feng', 'Yue', 'Xi', 'Tian', 'Mo', 'Lei' , 'Ze' , 'Zi' , 'Yu' , 'An' , 'Hao' , 'Yan' , 'Li' , 'Wei' , 'Fang' , 'Xiuying' , 'Na' , 'Min' , 'Jing' , 'Qiang' , 'Jun' , 'Yang' , 'Jie' , 'Juan' , 'Tao' , 'Ming' , 'Chao' , 'Yong' , 'Xiulan' , 'Xia'];

const BIOME_TYPES: Biome[] = ['Grassland', 'Mountain', 'Desert', 'Snow', 'Volcano', 'Forest', 'Water'];
const TRAITS = ['Brave', 'Greedy', 'Calm', 'Arrogant', 'Kind', 'Cunning', 'Honorable', 'Ruthless', 'Lazy', 'Persistent', 'Paranoid', 'Ambitious', 'Aloof', 'Vindictive', 'Stoic'];

const TECHNIQUES: Technique[] = [
    { id: 't1', name: 'Cloud Step', description: 'Graceful movement', statMultipliers: { speed: 1.1 }, cultivationMultiplier: 1.05 },
    { id: 't2', name: 'Iron Body', description: 'Toughens the skin', statMultipliers: { defense: 1.2 }, cultivationMultiplier: 1.02 },
    { id: 't3', name: 'Thunder Wrath', description: 'Hardens Qi', statMultipliers: { strength: 1.2 }, cultivationMultiplier: 1.05 },
    { id: 't4', name: 'Meditation of Heavens', description: 'Deep focus', statMultipliers: { intelligence: 1.15 }, cultivationMultiplier: 1.15 },
];
const BIOME_NAMES: Record<Biome, string[]> = {
  Grassland: ['Misty Plains', 'Green Forest', 'Azure Meadow', 'Windswept Steppe'],
  Mountain: ['Thousand Grave Peak', 'Immortal Sword Ridge', 'Cloud Piercing Summit', 'Taibai Mountains'],
  Desert: ['Western Quicksand', 'Shattered Star Gobi', 'Burning Sun Sea', 'Yellow Sand Ridge'],
  Snow: ['Freezing Frost Wasteland', 'Silent Snow Valley', 'Ethereal Ice Lake', 'Glacier Ridge'],
  Volcano: ['Lava Volcano', 'Nine Heavens Fire Cave', 'Abyssal Flame Crater', 'Molten Core'],
  Forest: ['Distant Forest Sea', 'Emerald Bamboo Forest', 'Ghost Shadow Woods', 'Verdant Jungle'],
  Water: ['Boundless Ocean', 'Blue Ripple Lake', 'Jade Dragon River', 'Vast Sea']
};

const PHENOMENA: Omit<GlobalPhenomenon, 'id' | 'duration'>[] = [
  { name: 'Purple Qi from the East', description: 'Spirit Qi density increases everywhere. Cultivation speed tripled.', qiMultiplier: 3, deathRateOffset: 0, breakthroughBonus: 0.2 },
  { name: 'Era of Fire Calamity', description: 'Intense heat plagues the world. Death rates increase.', qiMultiplier: 1, deathRateOffset: 0.05, breakthroughBonus: 0 },
  { name: 'World of Thick Earth', description: 'Breakthrough chances are significantly higher.', qiMultiplier: 1, deathRateOffset: -0.01, breakthroughBonus: 0.4 },
  { name: 'Five Elements Chaos', description: 'Qi is unstable. Breakthroughs are dangerous.', qiMultiplier: 0.5, deathRateOffset: 0.02, breakthroughBonus: -0.2 },
  { name: 'Era of Wood Spirit', description: 'Vitality overflows. Life expectancy increases.', qiMultiplier: 1.5, deathRateOffset: -0.05, breakthroughBonus: 0.1 }
];

function generateName() {
  const s = NAMES_SURNAMES[Math.floor(Math.random() * NAMES_SURNAMES.length)];
  const g = NAMES_GIVEN[Math.floor(Math.random() * NAMES_GIVEN.length)];
  return `${s} ${g}`;
}

export class SimulationEngine {
  state: WorldState;
  
  // Fast performance lookup caches
  _charMap?: Map<string, Character>;
  _aliveChars?: Character[];
  _factionMembersMap?: Map<string, Character[]>;
  _tileOccupantsMap?: Map<string, Character[]>;
  selectedCharId: string | null = null;

  constructor() {
    this.state = {
      year: 0,
      era: 'Era of Awakening',
      characters: [],
      factions: [],
      daos: Object.values(DaoName).map(name => ({ name, experts: [] })),
      events: [],
      legacies: [],
      spiritQi: 100,
      grid: [],
      regions: [],
      tileInfluences: {},
      activePhenomenon: null,
      techniques: [...TECHNIQUES],
      artifacts: [],
      alchemyFormulas: [
        {
            id: 'formula-1',
            name: 'Basic Healing Pill',
            description: 'A simple pill that restores health.',
            requiredRealm: Realm.QiCondensation,
            requiredMaterials: { 'Spirit Herbs': 1 },
            effects: [{ type: 'heal', amount: 30 }],
            decayRate: 10
        },
        {
            id: 'formula-2',
            name: 'Minor Essence Elixir',
            description: 'Refines the body, slightly increasing max health and strength.',
            requiredRealm: Realm.FoundationEstablishment,
            requiredMaterials: { 'Spirit Herbs': 3, 'Qi Stone': 1 },
            effects: [
                { type: 'stat_buff', stat: 'strength', amount: 2 },
                { type: 'stat_buff', stat: 'maxHealth', amount: 10 }
            ],
            decayRate: 10
        }
      ],
      secretDimensionsFound: 0,
      cities: [],
      pillDecayRate: 10,
      deceasedArchive: [],
      visualEffects: [],
    };
    this.init();
    this.initResourceMarket();
  }

  initResourceMarket() {
    this.state.resourceMarket = {
      metrics: {
        'Spirit Herbs': {
          resource: 'Spirit Herbs',
          baseValue: 20,
          currentValue: 20,
          gatherCountThisYear: 0,
          gatherCountRolling: 0.25,
          expectedGather: 0.25,
          lastValue: 20
        },
        'Qi Stone': {
          resource: 'Qi Stone',
          baseValue: 30,
          currentValue: 30,
          gatherCountThisYear: 0,
          gatherCountRolling: 0.20,
          expectedGather: 0.20,
          lastValue: 30
        },
        'Immortal Fruit': {
          resource: 'Immortal Fruit',
          baseValue: 250,
          currentValue: 250,
          gatherCountThisYear: 0,
          gatherCountRolling: 0.02,
          expectedGather: 0.02,
          lastValue: 250
        },
        'Dao Essence': {
          resource: 'Dao Essence',
          baseValue: 400,
          currentValue: 400,
          gatherCountThisYear: 0,
          gatherCountRolling: 0.01,
          expectedGather: 0.01,
          lastValue: 400
        },
        'Heavenly Silk': {
          resource: 'Heavenly Silk',
          baseValue: 150,
          currentValue: 150,
          gatherCountThisYear: 0,
          gatherCountRolling: 0.015,
          expectedGather: 0.015,
          lastValue: 150
        }
      }
    };
  }

  processResourceMarket() {
    const market = this.state.resourceMarket;
    if (!market) return;
    Object.values(market.metrics).forEach(metric => {
        metric.lastValue = metric.currentValue;
        // Calculate rolling gather count as a moving average
        metric.gatherCountRolling = metric.gatherCountRolling * 0.75 + metric.gatherCountThisYear * 0.25;
        
        // Calculate the ratio and new price
        const ratio = metric.gatherCountRolling / (metric.expectedGather || 0.01);
        const multiplier = 3.0 / (1 + ratio * 2);
        metric.currentValue = Math.max(1, Math.round(metric.baseValue * multiplier));
        
        // Reset count for the next year
        metric.gatherCountThisYear = 0;
    });
  }

  loadState(savedState: WorldState) {
    this.state = savedState;
    if (this.state.pillDecayRate === undefined) {
      this.state.pillDecayRate = 10;
    }
    if (!this.state.deceasedArchive) {
      this.state.deceasedArchive = [];
    }
    if (!this.state.visualEffects) {
      this.state.visualEffects = [];
    }
    if (!this.state.resourceMarket) {
      this.initResourceMarket();
    }
    this.state.characters.forEach(c => {
      if (c.status === 'Dead' && !this.state.deceasedArchive!.some(da => da.id === c.id)) {
        this.state.deceasedArchive!.push({ ...c });
      }
    });
  }

  gridSize = 24;

  init() {
    // Generate Grid
    for (let y = 0; y < this.gridSize; y++) {
      this.state.grid[y] = [];
      for (let x = 0; x < this.gridSize; x++) {
        // Simple noise-like biome distribution
        const val = (Math.sin(x * 0.3) + Math.cos(y * 0.3) + 2) / 4;
        const biomeIdx = Math.floor(val * BIOME_TYPES.length);
        this.state.grid[y][x] = BIOME_TYPES[biomeIdx % BIOME_TYPES.length];
      }
    }

    // Generate items
    for (let i = 0; i < 40; i++) {
        const x = Math.floor(Math.random() * this.gridSize);
        const y = Math.floor(Math.random() * this.gridSize);
        const biome = this.state.grid[y][x];
        const names = BIOME_NAMES[biome];
        this.state.regions.push({
            id: `region-${i}`,
            name: names[Math.floor(Math.random() * names.length)],
            biome,
            coords: { x, y },
            qiDensity: Math.random() * 2.5,
            qiStability: 0.8 + Math.random() * 0.2, // Initialize stable
            isSpiritVein: Math.random() < 0.1, // 10% chance to be a spirit vein
            resources: ['Spirit Herbs', 'Qi Stone']
        });
        // Drop tech
        const tech = this.state.techniques[Math.floor(Math.random() * this.state.techniques.length)];
        this.state.tileInfluences[`tech-${x},${y}`] = tech.id;
    }

    this.applySpiritVeinEffects();

    // Generate initial factions
    for (let i = 0; i < 8; i++) {
        const hqX = Math.floor(Math.random() * this.gridSize);
        const hqY = Math.floor(Math.random() * this.gridSize);
        const faction: Faction = {
            id: `faction-${i}`,
            name: FACTION_NAMES[i % FACTION_NAMES.length] + (i >= FACTION_NAMES.length ? ` ${Math.floor(i / FACTION_NAMES.length) + 1}` : ""),
            leaderId: '',
            territory: 'Floating Island',
            hqPos: { x: hqX, y: hqY },
            color: '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'),
            strength: 500,
            prestige: 100,
            ideology: i % 2 === 0 ? 'Righteous' : 'Demonic',
            membersCount: 0,
            atWarWith: null,
            warScore: 0,
            isSieged: false,
            resourceDenial: false,
            diplomaticRelations: [],
            inventory: {},
            historicalEvents: [],
        };
        this.state.factions.push(faction);
        
        // Ensure starting faction has influence on their HQ
        this.state.tileInfluences[`${hqX},${hqY}`] = faction.id;
    }

    // Generate initial characters
    for (let i = 0; i < 80; i++) {
      this.spawnCharacter();
    }

    // Generate initial cities
    const cityNames = ['Tianxian City', 'Emerald River City', 'Cloudpeak Trading Hub', 'Ashen Vale Settlement', 'Dragonbreath Metropolis', 'Mortal Bastion', 'Jade Lotus City', 'Crimson Harbor', 'Silvermoon Post'];
    for (let i = 0; i < 5 + Math.floor(Math.random() * 4); i++) {
        const x = Math.floor(Math.random() * this.gridSize);
        const y = Math.floor(Math.random() * this.gridSize);
        const cityInfo = {
            id: `city-${Date.now()}-${i}`,
            name: cityNames[i % cityNames.length],
            coords: { x, y },
            population: 10000 + Math.floor(Math.random() * 40000),
            wealth: 500 + Math.floor(Math.random() * 500),
            factionId: this.state.tileInfluences[`${x},${y}`] || null,
            prosperity: 0.5 + Math.random() * 0.3,
            unrest: Math.random() * 20,
            taxRate: 0.1,
            isPilgrimageSite: Math.random() < 0.2
        };
        this.state.cities.push(cityInfo);
    }
  }

  processResourceGathering() {
    const regionMap: Record<string, Region> = {};
    this.state.regions.forEach(r => {
        regionMap[`${r.coords.x},${r.coords.y}`] = r;
    });

    this.state.characters.forEach(char => {
        if (char.status !== 'Alive' || char.race === 'Outer God') return;
        
        const region = regionMap[`${char.pos.x},${char.pos.y}`];
        if (region && region.resources.length > 0) {
            // Gathering chance based on intelligence and luck
            const gatherChance = 0.1 + (char.intelligence / 100) + (char.luck / 100);
            if (Math.random() < gatherChance) {
                const resource = region.resources[Math.floor(Math.random() * region.resources.length)];
                
                // Determine destination
                if (char.factionId) {
                    const faction = this.state.factions.find(f => f.id === char.factionId);
                    if (faction) {
                        // Increment faction gather count for market supply/demand shift
                        if (this.state.resourceMarket?.metrics[resource]) {
                            this.state.resourceMarket.metrics[resource].gatherCountThisYear++;
                        }

                        // 70% to faction treasury if in sect HQ, 30% otherwise
                        const isHQ = faction.hqPos.x === char.pos.x && faction.hqPos.y === char.pos.y;
                        const factionShare = isHQ ? 0.7 : 0.3;
                        
                        if (Math.random() < factionShare) {
                            faction.inventory[resource] = (faction.inventory[resource] || 0) + 1;
                        } else {
                            char.inventory[resource] = (char.inventory[resource] || 0) + 1;
                        }
                    }
                } else {
                    char.inventory[resource] = (char.inventory[resource] || 0) + 1;
                }
                
                // Small history log for significant gathers
                if (Math.random() < 0.01) {
                    char.history.push(`Gathered rare ${resource} at ${region.name}`);
                }
            }
        }
    });
  }

  calculateRequiredProgress(realm: Realm, stage: number): number {
    if (realm === Realm.Mortal) return 500;
    if (realm === Realm.Godhood) return 1000000;

    if (realm === Realm.QiCondensation) {
      if (stage === 10) return 3000;
      return 1000 + (stage - 1) * 200;
    }
    if (realm === Realm.FoundationEstablishment) {
      if (stage === 10) return 8000;
      return 3000 + (stage - 1) * 250;
    }
    if (realm === Realm.GoldenCore) {
      if (stage === 10) return 12000;
      return 8000 + (stage - 1) * 300;
    }
    if (realm === Realm.NascentSoul) {
      if (stage === 10) return 18000;
      return 12000 + (stage - 1) * 500;
    }
    if (realm === Realm.SpiritSevering) {
      if (stage === 10) return 25000;
      return 18000 + (stage - 1) * 700;
    }
    if (realm === Realm.DaoSeeking) {
      if (stage === 10) return 35000;
      return 25000 + (stage - 1) * 1000;
    }
    if (realm === Realm.ImmortalAscension) {
      if (stage === 10) return 50000;
      return 35000 + (stage - 1) * 1000;
    }

    return 1000;
  }

  applyTraitEffects(char: Character) {
    char.traits.forEach(trait => {
        if (trait === 'Brave') char.strength += 5;
        if (trait === 'Greedy') char.luck -= 1;
        if (trait === 'Calm') char.intelligence += 2;
        if (trait === 'Arrogant') { char.strength += 3; char.defense -= 2; }
        if (trait === 'Kind') char.karma += 5;
        if (trait === 'Cunning') char.intelligence += 3;
        if (trait === 'Honorable') char.defense += 2;
        if (trait === 'Ruthless') { char.strength += 4; char.karma -= 5; }
        if (trait === 'Lazy') { char.talent -= 2; }
        if (trait === 'Persistent') char.talent += 1;
        if (trait === 'Paranoid') { char.defense += 3; char.intelligence += 1; }
        if (trait === 'Ambitious') { char.talent += 2; char.intelligence += 2; }
        if (trait === 'Aloof') char.speed += 2;
        if (trait === 'Vindictive') { char.strength += 2; char.karma -= 2; }
        if (trait === 'Stoic') { char.defense += 4; char.speed -= 1; }
    });
    
    // Ensure stats don't go below minimums
    char.strength = Math.max(1, char.strength);
    char.speed = Math.max(1, char.speed);
    char.defense = Math.max(1, char.defense);
    char.intelligence = Math.max(1, char.intelligence);
    char.talent = Math.max(1, Math.min(10, char.talent));
    char.luck = Math.max(1, Math.min(10, char.luck));
    char.health = char.maxHealth;
  }

  spawnCharacter(overrides?: Partial<Character>) {
    const talent = Math.floor(Math.random() * 10) + 1;
    const luck = Math.floor(Math.random() * 10) + 1;
    const race = RACES[Math.floor(Math.random() * RACES.length)];
    const realm = Realm.Mortal;
    
    // Pick 2-3 unique traits
    const traits: string[] = [];
    const traitsCount = 2 + Math.floor(Math.random() * 2);
    while (traits.length < traitsCount) {
      const trait = TRAITS[Math.floor(Math.random() * TRAITS.length)];
      if (!traits.includes(trait)) traits.push(trait);
    }
    
    // Ensure 1 out of 15 cultivators get the Lone Wolf trait
    if (Math.random() < 1/15) {
        if (!traits.includes('Lone Wolf')) traits.push('Lone Wolf');
    }
    
    const posX = Math.floor(Math.random() * this.gridSize);
    const posY = Math.floor(Math.random() * this.gridSize);

    let baseAmbition = Math.floor(Math.random() * 100);
    if (traits.includes('Ambitious')) baseAmbition = 50 + Math.floor(Math.random() * 50); // 50-100 base ambition

    let baseLoyalty = Math.floor(Math.random() * 60) + 40; // Base loyalty 40-100
    if (traits.includes('Loyal')) baseLoyalty = 100;

    const char: Character = {
      id: `char-${Math.random().toString(36).substr(2, 9)}`,
      name: generateName(),
      race,
      realm,
      cultivationProgress: 10,
      requiredProgress: this.calculateRequiredProgress(realm, 1),
      health: 100,
      maxHealth: 100,
      strength: 10 + (Math.random() * 5),
      speed: 10 + (Math.random() * 5),
      defense: 10 + (Math.random() * 5),
      intelligence: 10 + (Math.random() * 5),
      talent,
      luck,
      karma: 0,
      renown: 0,
      age: 15,
      maxAge: 80 + (talent * 5),
      status: 'Alive',
      minorRealm: 1,
      battlesWon: 0,
      questsCompleted: 0,
      ambition: baseAmbition,
      loyalty: baseLoyalty,
      factionRole: 'None',
      history: [`Born in the ${this.state.era}`],
      relationships: [],
      traits,
      techniques: Math.random() > 0.5 ? [TECHNIQUES[Math.floor(Math.random() * TECHNIQUES.length)]] : [],
      artifacts: [],
      quests: [],
      pos: { x: posX, y: posY },
      inventory: {},
      ...overrides
    };

    this.applyTraitEffects(char);

    // Assign to faction randomly (more selective)
    if (Math.random() > 0.4 && this.state.factions.length > 0 && !char.traits.includes('Lone Wolf') && char.race !== 'Outer God') {
      const f = this.state.factions[Math.floor(Math.random() * this.state.factions.length)];
      char.factionId = f.id;
      char.factionName = f.name;
      f.membersCount++;
      char.history.push(`Joined ${f.name}`);
      char.pos = { ...f.hqPos };
      if (!f.leaderId) {
        f.leaderId = char.id;
        char.factionRole = 'Leader';
        char.history.push(`Became the Patriarch/Matriarch of ${f.name}`);
      } else {
        char.factionRole = 'Disciple';
      }
    }

    this.state.characters.push(char);
    return char;
  }

  tick() {
    this.state.year++;

    // Group characters and build fast performance lookup indexes
    this._charMap = new Map();
    this._aliveChars = [];
    this._factionMembersMap = new Map();
    this._tileOccupantsMap = new Map();

    this.state.characters.forEach(c => {
        this._charMap!.set(c.id, c);
        if (c.status === 'Alive') {
            this._aliveChars!.push(c);
            
            // Faction group
            if (c.factionId) {
                let list = this._factionMembersMap!.get(c.factionId);
                if (!list) {
                    list = [];
                    this._factionMembersMap!.set(c.factionId, list);
                }
                list.push(c);
            }

            // Coordinates tile group
            const key = `${c.pos.x},${c.pos.y}`;
            let list2 = this._tileOccupantsMap!.get(key);
            if (!list2) {
                list2 = [];
                this._tileOccupantsMap!.set(key, list2);
            }
            list2.push(c);
        }
    });

    // Visual effects management
    if (this.state.visualEffects && this.state.visualEffects.length > 0) {
        this.state.visualEffects = this.state.visualEffects
            .map(fx => ({ ...fx, duration: fx.duration - 1 }))
            .filter(fx => fx.duration > 0);
    }
    
    // Phenomena management
    if (this.state.activePhenomenon) {
        this.state.activePhenomenon.duration--;
        if (this.state.activePhenomenon.duration <= 0) {
            this.logEvent('Discovery', `The phenomenon "${this.state.activePhenomenon.name}" has faded from the world.`, [], 5);
            this.state.activePhenomenon = null;
        }
    } else if (Math.random() < 0.02) {
        const p = PHENOMENA[Math.floor(Math.random() * PHENOMENA.length)];
        this.state.activePhenomenon = {
            ...p,
            id: `phenom-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
            duration: 5 + Math.floor(Math.random() * 15)
        };
        this.logEvent('Discovery', `The World Phenomena "${p.name}" has manifested! ${p.description}`, [], 8);
    }

    // Fluctuating Spirit Qi
    let baseQiChange = (Math.random() - 0.5) * 5;
    if (this.state.activePhenomenon) baseQiChange *= this.state.activePhenomenon.qiMultiplier;
    this.state.spiritQi += baseQiChange;
    this.state.spiritQi = Math.max(10, Math.min(200, this.state.spiritQi));

    // Update existing characters (Optimized with Entity Culling and Background Simulation Abstraction)
    const STAGGER_INTERVAL = 5;
    const activeList = this._aliveChars || this.state.characters.filter(c => c.status === 'Alive');
    
    activeList.forEach(char => {
      char.age++;

      const isCore = this.isCoreCharacter(char);
      const charHash = (char.id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)) % STAGGER_INTERVAL;
      const isDue = (this.state.year + charHash) % STAGGER_INTERVAL === 0;

      // Power gain influenced by World Qi and Realm Difficulty
      let qiMultiplier = this.state.spiritQi / 100;
      if (this.state.activePhenomenon) qiMultiplier *= this.state.activePhenomenon.qiMultiplier;
      
      // Base gain targeting higher progress per tick
      let cultMult = 1.0;
      if (char.techniques && char.techniques.length > 0) cultMult *= char.techniques[0].cultivationMultiplier;
      
      // Local Qi Density boost
      const localRegion = this.state.regions.find(r => r.coords.x === char.pos.x && r.coords.y === char.pos.y);
      const localQiBoost = localRegion ? (1 + localRegion.qiDensity / 5) : 1;
      
      const baseGain = ((char.talent * 60) + (char.luck * 15) + (char.intelligence * 5)) * qiMultiplier * cultMult * localQiBoost;

      if (!isCore && !isDue) {
          // BACKGROUND SIMULATION ABSTRACTION (Entity Culling)
          // Run highly lightweight statistical growth without full tick overheads:
          char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + baseGain);
          char.health = Math.min(char.maxHealth, char.health + 10 + char.talent);
          
          if (char.targetPos) {
              const dx = char.targetPos.x - char.pos.x;
              const dy = char.targetPos.y - char.pos.y;
              if (dx !== 0 || dy !== 0) {
                  char.pos.x += Math.sign(dx);
                  char.pos.y += Math.sign(dy);
              }
          }
          return; // Cull and skip full tick mechanics including battles, path crowds, breakthrough checks, etc.
      }

      // FULL SIMULATION TICK (Core or staggered active due tick)
      const scaleMult = isCore ? 1.0 : STAGGER_INTERVAL * 0.8;
      char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + baseGain * scaleMult);

      // Health regeneration
      char.health = Math.min(char.maxHealth, char.health + (10 + char.talent) * scaleMult);

      // Use healing pills from inventory if injured
      if (char.health < char.maxHealth) {
          const healingFormulas = [...this.state.alchemyFormulas]
              .filter(f => f.effects.some(eff => eff.type === 'heal'))
              .sort((a, b) => {
                  const prKeyA = a.id || a.name;
                  const consumedCountA = char.pillResistance?.[prKeyA] || 0;
                  const decayPercentA = a.decayRate !== undefined ? a.decayRate : 10;
                  const effA = Math.max(0, Math.pow(1 - (decayPercentA / 100), consumedCountA));

                  const prKeyB = b.id || b.name;
                  const consumedCountB = char.pillResistance?.[prKeyB] || 0;
                  const decayPercentB = b.decayRate !== undefined ? b.decayRate : 10;
                  const effB = Math.max(0, Math.pow(1 - (decayPercentB / 100), consumedCountB));

                  // Sort highest effectiveness first
                  return effB - effA;
              });

          for (const formula of healingFormulas) {
              if (char.health >= char.maxHealth) break;
              const pillCount = char.inventory[formula.name] || 0;
              if (pillCount > 0) {
                  char.inventory[formula.name]--;
                  
                  if (!char.pillResistance) {
                      char.pillResistance = {};
                  }
                  
                  const prKey = formula.id || formula.name;
                  const consumedCount = char.pillResistance[prKey] || 0;
                  const decayPercent = formula.decayRate !== undefined ? formula.decayRate : 10;
                  const effectiveness = Math.max(0, Math.pow(1 - (decayPercent / 100), consumedCount));
                  
                  formula.effects.forEach(effect => {
                      if (effect.type === 'heal') {
                          const originalAmount = effect.amount;
                          const effectiveAmount = Math.max(1, Math.round(originalAmount * effectiveness));
                          char.health = Math.min(char.maxHealth, char.health + effectiveAmount);
                      } else if (effect.type === 'stat_buff' && effect.stat) {
                          const originalAmount = effect.amount;
                          const effectiveAmount = Math.max(1, Math.round(originalAmount * effectiveness));
                          (char as any)[effect.stat] += effectiveAmount;
                      }
                  });
                  
                  char.pillResistance[prKey] = consumedCount + 1;
                  
                  const isDecayed = effectiveness < 0.99;
                  const resistanceStr = isDecayed ? ` (effectiveness: ${Math.round(effectiveness * 100)}%)` : '';
                  char.history.push(`Consumed [${formula.name}] to restore health${resistanceStr}. HP: ${Math.floor(char.health)}/${char.maxHealth}`);
              }
          }
      }

      // Breakthrough check
      if (char.cultivationProgress >= char.requiredProgress) {
        if (char.minorRealm < 10 && char.realm !== Realm.Godhood && char.realm !== Realm.Mortal) {
            // Minor breakthrough
            char.minorRealm++;
            char.strength += 10 + Math.random() * 2;
            char.defense += 10 + Math.random() * 2;
            char.speed += 10 + Math.random() * 1;
            char.maxHealth += 20;
            char.health = char.maxHealth;
            char.cultivationProgress = 0;

            // Increase maxAge starting from Foundation Establishment (index 2)
            const realmIdx = RealmHierarchy.indexOf(char.realm);
            if (realmIdx >= 2) {
                char.maxAge += 50;
            }
            
            // Update required progress for next stage
            char.requiredProgress = this.calculateRequiredProgress(char.realm, char.minorRealm);

            char.history.push(`Reached ${char.realm} Stage ${char.minorRealm}`);
            this.logEvent('Breakthrough', `${char.name} reached ${char.realm} Stage ${char.minorRealm}!`, [char.id], 2, 'Micro');
        } else {
            // Major breakthrough (or Mortal breakthrough)
            this.attemptBreakthrough(char);
        }
      }

      // Outer God logic
      if (char.race === 'Outer God') {
          if (char.departureYear && this.state.year >= char.departureYear) {
              char.status = 'Ascended';
              char.history.push("Departed the mortal realm, returning to the vast cosmic void.");
              this.logEvent('Legend', `${char.name} has finished its harvest and faded back into the cosmos.`, [char.id], 9, 'Macro');
              return;
          }

          // Hunt strong cultivators
          if (Math.random() < 0.2) { // 20% chance to hunt per tick
              const prey = this.state.characters
                  .filter(c => c.status === 'Alive' && c.id !== char.id && c.race !== 'Outer God' && c.strength > 500)
                  .sort((a, b) => b.strength - a.strength)[0];

              if (prey) {
                 char.targetPos = { ...prey.pos };
                  const chanceToSurvive = Math.min(0.8, prey.luck / 100 + (prey.defense / char.strength));
                  if (char.pos.x === prey.pos.x && char.pos.y === prey.pos.y) {
                      if (Math.random() > chanceToSurvive) {
                          this.die(prey, `Harvested by ${char.name}`);
                          char.strength += prey.strength * 0.1;
                          char.history.push(`Devoured the essence of ${prey.name}.`);
                      } else {
                          prey.history.push(`Fled from the pursuit of ${char.name}, sustaining heavy injuries but grasping sudden insights.`);
                          prey.health = 1;
                          prey.strength *= 1.2;
                          char.history.push(`Failed to harvest ${prey.name}.`);
                      }
                  } else {
                      char.history.push(`Hunting ${prey.name}.`);
                  }
              }
          }
      }

      // Movement Logic
      this.updateMovement(char);
    });

    // Resource Gathering
    this.processResourceGathering();

    // Resolve Tile-based Combat
    this.processTileCombat();

    // Death check (Moved after combat)
    this.state.characters.forEach(char => {
      if (char.status !== 'Alive') return;
      
      let deathChanceOffset = 0;
      if (this.state.activePhenomenon) deathChanceOffset = this.state.activePhenomenon.deathRateOffset;

      if (char.age >= char.maxAge) {
        this.die(char, 'Old Age');
      } else if (Math.random() < (0.0001 + deathChanceOffset) * (5 / (char.intelligence + char.luck + 1))) {
         this.die(char, 'Qi Deviation');
      }
    });

    // Process Faction Dynamics
    this.processFactions();

    // Process Diplomacy
    this.processDiplomacy();

    // Process Trade Routes
    this.processTradeRoutes();

    // Process Relationships
    this.processRelationships();

    // --- PROACTIVE EVENT SYSTEM ---
    this.processEvents();

    // Process Quests
    this.processQuests();

    // Process Dao Cultivation
    this.processDaoCultivation();

    // Process Inventions (Artifacts & Techniques)
    this.processInventions();

    // Process Alchemy
    this.processAlchemy();

    // Process Myth Formation (>500 years dead)
    this.processMyths();

    // Process World Evolution
    this.processWorldEvolution();

    // Process Civilization Layer
    this.processCivilization();

    // Process Resource Market Pricing
    this.processResourceMarket();

    // Populate world
    const aliveCount = this.state.characters.filter(c => c.status === 'Alive').length;
    if (aliveCount < 80) {
        for (let i = 0; i < (80 - aliveCount); i++) {
            this.spawnCharacter();
        }
    }

    // --- OPTIMIZATIONS ---
    
    // 1. Historical Compression (Chronology capping while preserving Macro legends)
    const macroEvents = this.state.events.filter(e => e.scale === 'Macro' || e.importance >= 7);
    const microMesoEvents = this.state.events.filter(e => e.scale !== 'Macro' && e.importance < 7);
    const compressedOthers = microMesoEvents.slice(0, 40);
    const compressedMacros = macroEvents.slice(0, 80);
    this.state.events = [...compressedMacros, ...compressedOthers].sort((a, b) => b.year - a.year);

    // 2. Entity Culling: Push dead characters from active pool if archive excess exists
    const deadChars = this.state.characters.filter(c => c.status === 'Dead');
    if (deadChars.length > 15) {
        deadChars.sort((a, b) => (a.deathYear || 0) - (b.deathYear || 0));
        const toRemoveCount = deadChars.length - 15;
        const idsToRemove = new Set(deadChars.slice(0, toRemoveCount).map(c => c.id));
        
        // Remove old dead characters from active state
        this.state.characters = this.state.characters.filter(c => !idsToRemove.has(c.id));
        
        // Clean up relationships relating to these culled characters
        this.state.characters.forEach(c => {
            c.relationships = c.relationships.filter(r => !idsToRemove.has(r.targetId));
        });
    }

    // 3. Historical Compression: Character History Lore Summarization
    this.state.characters.forEach(c => {
        if (c.history.length > 15) {
            const historyToCompress = c.history.slice(0, c.history.length - 10);
            
            let allMilestones: string[] = [];
            historyToCompress.forEach(log => {
                if (log.startsWith('Early Chronicle:')) {
                    // Extract anything that looks like "Reached X Stage Y" or other milestones
                    const matches = log.match(/(?:Reached [^,)]+|Breakthrough: [^,)]+|Founded the [^,)]+|[a-zA-Z\s]+ Sect dissolved|Defeated by [^,)]+|Successfully concocted [^,)]+|Completed Quest: [^,)]+)/g);
                    if (matches) {
                        matches.forEach(m => allMilestones.push(m.trim()));
                    }
                } else if (!log.startsWith('Early Chronicle:') && (log.includes('Reached') || log.includes('breakthrough') || log.includes('Patriarch') || log.includes('Sect'))) {
                    allMilestones.push(log.replace(/^(Breakthrough: |Breakthrough\*\*: |Breakthrough: )/, ''));
                }
            });

            let compressedSummary = '';
            if (allMilestones.length > 0) {
                const uniqueMilestones = Array.from(new Set(allMilestones));
                compressedSummary = `Early Chronicle: Rose through training and achieved notable landmarks (${uniqueMilestones.join(', ')}).`;
            } else {
                compressedSummary = `Early Chronicle: Gathered spirit energy, refined cultivation foundations, and explored the wide mortal world.`;
            }
            c.history = [compressedSummary, ...c.history.slice(c.history.length - 10)];
        }
        if (c.relationships.length > 20) {
            c.relationships = c.relationships.slice(0, 20);
        }
    });

    // 4. Memory Management: Cleanup transient lookup caches
    this._charMap = undefined;
    this._aliveChars = undefined;
    this._factionMembersMap = undefined;
    this._tileOccupantsMap = undefined;
  }

  isCoreCharacter(char: Character): boolean {
    if (char.race === 'Outer God') return true;
    if (char.factionRole === 'Leader' || char.factionRole === 'Elder') return true;
    if (char.realm === Realm.DaoSeeking || char.realm === Realm.ImmortalAscension || char.realm === Realm.Godhood) return true;
    if (char.renown > 500 || char.strength > 400 || char.talent > 8) return true;
    if (char.id === this.selectedCharId) return true;
    return false;
  }

  isSpecialTile(x: number, y: number): boolean {
    const isRegion = this.state.regions.some(r => r.coords.x === x && r.coords.y === y);
    const isHQ = this.state.factions.some(f => f.hqPos.x === x && f.hqPos.y === y);
    return isRegion || isHQ;
  }

  updateMovement(char: Character) {
      if (!char.targetPos || (char.pos.x === char.targetPos.x && char.pos.y === char.targetPos.y)) {
          // If they are bottlenecked, make them seek battle/quests more aggressively
          // Only if in Dao Seeking realm or above (index 6+)
          const realmIdx = RealmHierarchy.indexOf(char.realm);
           if (char.cultivationProgress / char.requiredProgress >= 0.99 && realmIdx >= 6 && Math.random() < 0.5) {
              if (char.currentQuest && char.currentQuest.type === 'DefeatRival') {
                  const targetArea = this.state.characters.find(c => c.id === char.currentQuest?.target);
                  if (targetArea) {
                      char.targetPos = { ...targetArea.pos };
                      char.currentTask = `Hunting ${targetArea.name}`;
                  }
              } else {
                  // Just roam to find trouble (random region move)
                  const targetRegion = this.state.regions[Math.floor(Math.random() * this.state.regions.length)];
                  char.targetPos = { ...targetRegion.coords };
                  char.currentTask = `Seeking challenges in ${targetRegion.name}`;
              }
           }
          // Select new target
          const f = char.factionId ? this.state.factions.find(fac => fac.id === char.factionId) : null;
          
          if (f?.atWarWith) {
              const enemy = this.state.factions.find(target => target.id === f.atWarWith);
              if (enemy) {
                  const enemyTiles = Object.keys(this.state.tileInfluences)
                      .filter(k => !k.startsWith('tech-') && !k.startsWith('art-') && this.state.tileInfluences[k] === enemy.id);
                      
                  const enemyMembers = this._factionMembersMap?.get(enemy.id) || this.state.characters.filter(c => c.factionId === enemy.id && c.status === 'Alive');
                  const enemiesOnMyTiles = enemyMembers.filter(c => this.state.tileInfluences[`${c.pos.x},${c.pos.y}`] === f.id);

                  if (enemiesOnMyTiles.length > 0 && Math.random() < 0.6) {
                      // Defend territory
                      const targetEnemy = enemiesOnMyTiles[Math.floor(Math.random() * enemiesOnMyTiles.length)];
                      char.targetPos = { ...targetEnemy.pos };
                      char.currentTask = `Defending territory from ${enemy.name}`;
                  } else if (enemyTiles.length > 0 && Math.random() < 0.8) {
                      // Attack enemy territory
                      const targetTileKey = enemyTiles[Math.floor(Math.random() * enemyTiles.length)];
                      const [tx, ty] = targetTileKey.split(',').map(Number);
                      char.targetPos = { x: tx, y: ty };
                      char.currentTask = `Attacking ${enemy.name}'s territory`;
                  } else {
                      // Fallback to HQ attack
                      char.targetPos = { ...enemy.hqPos };
                      char.currentTask = `Infiltrating ${enemy.name}`;
                  }
              }
          } else if (Math.random() < 0.1 && this.state.regions.length > 0) {
              // Seeking high Qi areas (Spirit Veins)
              const sortedRegions = [...this.state.regions].sort((a, b) => b.qiDensity - a.qiDensity);
              const topRegions = sortedRegions.slice(0, 5);
              const targetRegion = Math.random() < 0.4 
                ? topRegions[Math.floor(Math.random() * topRegions.length)]
                : this.state.regions[Math.floor(Math.random() * this.state.regions.length)];
                
              char.targetPos = { ...targetRegion.coords };
              char.currentTask = targetRegion.isSpiritVein ? `Seeking the Spirit Vein: ${targetRegion.name}` : `Traveling to ${targetRegion.name}`;
          } else if (char.factionId && Math.random() < 0.05) {
              const fac = this.state.factions.find(fac => fac.id === char.factionId);
              if (fac) {
                  char.targetPos = { ...fac.hqPos };
                  char.currentTask = `Heading to ${fac.name} HQ`;
              }
          }
      }

      if (char.targetPos) {
          // Move towards target
          const dx = char.targetPos.x - char.pos.x;
          const dy = char.targetPos.y - char.pos.y;
          
          if (dx === 0 && dy === 0) return;

          const nextX = char.pos.x + (dx !== 0 ? Math.sign(dx) : 0);
          const nextY = char.pos.y + (dy !== 0 ? Math.sign(dy) : 0);

          // Check if the destination is collapsed
          const destRegion = this.state.regions.find(r => r.coords.x === nextX && r.coords.y === nextY);
          if (destRegion?.isCollapsed) {
              char.targetPos = undefined;
              char.currentTask = 'Path blocked by world collapse';
              return;
          }

           // Check Crowding
           if (!this.isSpecialTile(nextX, nextY)) {
               const occupants = ((this._tileOccupantsMap?.get(`${nextX},${nextY}`)) || [])
                   .filter(c => c.id !== char.id).length;
 
               if (occupants >= 5) {
                  // Tile is full, wait
                  char.currentTask = 'Waiting for path to clear';
                  return; 
              }
          }

          char.pos.x = nextX;
          char.pos.y = nextY;

          if (char.pos.x === char.targetPos.x && char.pos.y === char.targetPos.y) {
              char.currentTask = 'Cultivating';
              const techId = char.race !== 'Outer God' ? this.state.tileInfluences[`tech-${char.pos.x},${char.pos.y}`] : null;
              if (techId && (!char.techniques || !char.techniques.find(t => t.id === techId))) {
                  const tech = this.state.techniques.find(t => t.id === techId);
                  if (tech && (char.intelligence * char.talent * char.luck / 100) > Math.random() * 5) {
                      if (!char.techniques) char.techniques = [];
                      char.techniques.push(tech);
                      char.history.push(`Learned technique: ${tech.name}`);
                      this.logEvent('Discovery', `${char.name} comprehended the technique "${tech.name}"!`, [char.id], 5);
                  }
              }
              char.targetPos = undefined;
          }
      }
  }

  processTileCombat() {
    let tilesWithOccupants: Character[][] = [];
    if (this._tileOccupantsMap) {
        tilesWithOccupants = Array.from(this._tileOccupantsMap.values());
    } else {
        const tileMap: Record<string, Character[]> = {};
        this.state.characters.forEach(c => {
            if (c.status !== 'Alive') return;
            const key = `${c.pos.x},${c.pos.y}`;
            if (!tileMap[key]) tileMap[key] = [];
            tileMap[key].push(c);
        });
        tilesWithOccupants = Object.values(tileMap);
    }

    tilesWithOccupants.forEach(chars => {
        if (chars.length < 2) return;

        // check for hostile pairs
        for (let i = 0; i < chars.length; i++) {
            for (let j = i + 1; j < chars.length; j++) {
                const c1 = chars[i];
                const c2 = chars[j];
                
                if (c1.status !== 'Alive' || c2.status !== 'Alive') continue;

                let isHostile = false;

                // Faction level hostility
                if (c1.factionId && c2.factionId && c1.factionId !== c2.factionId) {
                    const f1 = this.state.factions.find(f => f.id === c1.factionId);
                    if (f1?.atWarWith === c2.factionId) isHostile = true;
                }

                // Individual level hostility
                const rel = c1.relationships.find(r => r.targetId === c2.id);
                if (rel?.type === 'Nemesis' || rel?.type === 'Rival') isHostile = true;

                if (isHostile) {
                    const p1 = this.getCharacterTotalPower(c1);
                    const p2 = this.getCharacterTotalPower(c2);

                    // Survival Instinct: Weaker characters avoid "suicide" fights
                    const powerRatio = p1 > p2 ? p1 / p2 : p2 / p1;
                    const weaker = p1 > p2 ? c2 : c1;
                    const stronger = p1 > p2 ? c1 : c2;

                    let engage = true;
                    if (powerRatio > 1.5) {
                        const weakerRel = weaker.relationships.find(r => r.targetId === stronger.id);
                        const isNemesis = weakerRel?.type === 'Nemesis';
                        
                        if (!isNemesis && Math.random() < 0.8) {
                            engage = false;
                            this.fleeFrom(weaker, stronger);
                        }
                    }

                    if (engage) {
                        this.resolveDuel(c1, c2);
                    }
                }
            }
        }
    });
  }

  getActiveContribution(char: Character): { strength: number, defense: number, intelligence: number, speed: number, talent: number, luck: number } {
    let strength = 0;
    let defense = 0;
    let intelligence = 0;
    let speed = 0;
    let talent = 0;
    let luck = 0;
    
    // Apply technique bonuses (using first technique as active)
    if (char.techniques && char.techniques.length > 0) {
        const technique = char.techniques[0];
        if (technique.statMultipliers.strength) strength += char.strength * (technique.statMultipliers.strength - 1);
        if (technique.statMultipliers.defense) defense += char.defense * (technique.statMultipliers.defense - 1);
        if (technique.statMultipliers.intelligence) intelligence += char.intelligence * (technique.statMultipliers.intelligence - 1);
        if (technique.statMultipliers.speed) speed += char.speed * (technique.statMultipliers.speed - 1);
        if (technique.statMultipliers.talent) talent += char.talent * (technique.statMultipliers.talent - 1);
        if (technique.statMultipliers.luck) luck += char.luck * (technique.statMultipliers.luck - 1);
    }

    // Apply artifact bonuses (all equipped artifacts)
    if (char.artifacts && char.artifacts.length > 0) {
        char.artifacts.forEach(artifact => {
            if (artifact.statMultipliers.strength) strength += char.strength * (artifact.statMultipliers.strength - 1);
            if (artifact.statMultipliers.defense) defense += char.defense * (artifact.statMultipliers.defense - 1);
            if (artifact.statMultipliers.intelligence) intelligence += char.intelligence * (artifact.statMultipliers.intelligence - 1);
            if (artifact.statMultipliers.speed) speed += char.speed * (artifact.statMultipliers.speed - 1);
            if (artifact.statMultipliers.talent) talent += char.talent * (artifact.statMultipliers.talent - 1);
            if (artifact.statMultipliers.luck) luck += char.luck * (artifact.statMultipliers.luck - 1);
        });
    }

    // Apply Dao Corruption penalty
    if (char.dao) {
        const charDao = this.state.daos.find(d => d.name === char.dao);
        if (charDao && charDao.isCorrupted) {
            strength -= 50;
            defense -= 50;
            intelligence -= 50;
        }
    }
    
    return { strength, defense, intelligence, speed, talent, luck };
  }

  getCharacterTotalPower(char: Character): number {
    const majorIdx = RealmHierarchy.indexOf(char.realm);
    // Exponential for major realms: 1000, 2000, 4000, 8000, 16000, 32000, 64000, 128000
    const majorPower = Math.pow(2, majorIdx) * 1000;
    
    // Minor stages: each minor stage adds 10% of the major base power
    const minorPower = (char.minorRealm - 1) * (majorPower * 0.1);
    
    // Progress: up to 10% of the major base power
    const progressPercent = (char.cultivationProgress / char.requiredProgress);
    const progressPower = progressPercent * (majorPower * 0.1);
    
    const basePower = majorPower + minorPower + progressPower;
    
    const mods = this.getActiveContribution(char);
    const strength = char.strength + mods.strength;
    const defense = char.defense + mods.defense;
    const intelligence = char.intelligence + mods.intelligence;
    const speed = char.speed + mods.speed;
    const talent = char.talent + mods.talent;
    const luck = char.luck + mods.luck;

    // Stats further refine the power
    const attributePower = (strength * 2) + (defense * 1.5) + (speed * 1) + (intelligence * 0.5) + (talent * 0.5) + (luck * 0.5);
    
    return basePower + attributePower;
  }

  fleeFrom(char: Character, threat: Character) {
    const dx = char.pos.x - threat.pos.x;
    const dy = char.pos.y - threat.pos.y;
    const newX = char.pos.x + (dx !== 0 ? Math.sign(dx) : (Math.random() > 0.5 ? 1 : -1));
    const newY = char.pos.y + (dy !== 0 ? Math.sign(dy) : (Math.random() > 0.5 ? 1 : -1));
    char.pos.x = Math.max(0, Math.min(this.gridSize - 1, newX));
    char.pos.y = Math.max(0, Math.min(this.gridSize - 1, newY));
    char.targetPos = undefined;
    char.currentTask = 'Fleeing';
    char.history.push(`Fled from a superior foe: ${threat.name}`);
  }

  resolveDuel(c1: Character, c2: Character) {
      const p1 = this.getCharacterTotalPower(c1);
      const p2 = this.getCharacterTotalPower(c2);
      
      const getCombatStats = (char: Character) => {
          let strMod = 1.0;
          let defMod = 1.0;
          let spdMod = 1.0;
          let intMod = 1.0;
          let luckMod = 1.0;
          
          if (char.traits.includes('Arrogant')) { strMod *= 1.3; defMod *= 0.8; }
          if (char.traits.includes('Paranoid')) { strMod *= 0.8; defMod *= 1.3; spdMod *= 1.1; }
          if (char.traits.includes('Ruthless')) { strMod *= 1.2; intMod *= 1.1; }
          if (char.traits.includes('Calm')) { defMod *= 1.1; intMod *= 1.2; }
          if (char.traits.includes('Honorable')) { defMod *= 1.2; }
          if (char.traits.includes('Brave')) { strMod *= 1.1; }
          if (char.traits.includes('Cunning')) { intMod *= 1.3; spdMod *= 1.1; }
          if (char.traits.includes('Greedy')) { luckMod *= 0.9; }

          const mods = this.getActiveContribution(char);
          return {
              strength: (char.strength + mods.strength) * strMod,
              defense: (char.defense + mods.defense) * defMod,
              speed: (char.speed + mods.speed) * spdMod,
              intelligence: (char.intelligence + mods.intelligence) * intMod,
              luck: (char.luck + mods.luck) * luckMod,
          };
      };

      const stats1 = getCombatStats(c1);
      const stats2 = getCombatStats(c2);

      const getCombatWeight = (basePower: number, attacker: any, defender: any) => {
          const damageFactor = Math.max(0.1, attacker.strength / Math.max(1, defender.defense));
          const speedFactor = Math.max(0.5, attacker.speed / Math.max(1, defender.speed));
          const intFactor = Math.max(0.5, attacker.intelligence / Math.max(1, defender.intelligence));
          const luckFactor = Math.max(0.5, attacker.luck / Math.max(1, defender.luck));
          
          return basePower * (damageFactor * 0.4 + speedFactor * 0.2 + intFactor * 0.2 + luckFactor * 0.2);
      };

      const weight1 = getCombatWeight(p1, stats1, stats2);
      const weight2 = getCombatWeight(p2, stats2, stats1);

      let turn = 1;
      const combatLog: string[] = [];
      combatLog.push(`[Duel Started] ${c1.name} (HP: ${Math.floor(c1.health)}) vs. ${c2.name} (HP: ${Math.floor(c2.health)})`);
      
      let hp1 = c1.health;
      let hp2 = c2.health;

      // Ensure visualEffects array exists
      if (!this.state.visualEffects) this.state.visualEffects = [];

      while (hp1 > 0 && hp2 > 0 && turn <= 8) {
          const c1AttacksFirst = stats1.speed > stats2.speed || (stats1.speed === stats2.speed && Math.random() > 0.5);
          
          const processAttack = (attacker: Character, aStats: any, defender: Character, dStats: any, dHp: number) => {
              const tech = attacker.techniques && attacker.techniques.length > 0 
                  ? attacker.techniques[Math.floor(Math.random() * attacker.techniques.length)].name 
                  : (aStats.strength > aStats.intelligence ? "Martial Strike" : "Qi Blast");
              
              const attackerRealmRank = RealmHierarchy.indexOf(attacker.realm);
              const isHighClass = attackerRealmRank >= 4;

              // Trailing effect for high level combatants
              if (isHighClass) {
                 this.state.visualEffects!.push({
                     id: Math.random().toString(),
                     type: 'attack_trail',
                     x: attacker.pos.x,
                     y: attacker.pos.y,
                     targetX: defender.pos.x,
                     targetY: defender.pos.y,
                     duration: 1,
                     intensity: attackerRealmRank >= 8 ? 1.0 : 0.6,
                     color: attacker.realm,
                     sourceId: attacker.id
                 });
                 if (turn === 1) {
                    this.state.visualEffects!.push({
                         id: Math.random().toString(),
                         type: 'realm_aura',
                         x: attacker.pos.x,
                         y: attacker.pos.y,
                         duration: 2,
                         intensity: attackerRealmRank >= 8 ? 1.0 : 0.5,
                         color: attacker.realm,
                         sourceId: attacker.id
                     });
                 }
              }

              // Evade chance
              const evadeChance = Math.max(0, Math.min(0.5, ((dStats.speed - aStats.speed) / Math.max(1, dStats.speed)) * 0.3)) + (dStats.luck * 0.005);
              if (Math.random() < evadeChance) {
                  combatLog.push(`Turn ${turn}: ${attacker.name} uses [${tech}], but ${defender.name} swiftly evades!`);
                  return dHp;
              }

              // Crit chance
              const critChance = Math.max(0, Math.min(0.5, (aStats.luck * 0.01) + (aStats.speed > dStats.speed ? 0.1 : 0)));
              const isCrit = Math.random() < critChance;
              
              let damage = Math.max(5, (aStats.strength * 1.5) - (dStats.defense * 0.5));
              if (isCrit) {
                  damage *= 1.5;
              }
              damage = Math.floor(damage / 1.5);
              
              // Big impact effects
              if (isHighClass && damage > 500) {
                  this.state.visualEffects!.push({
                      id: Math.random().toString(),
                      type: 'clash',
                      x: defender.pos.x,
                      y: defender.pos.y,
                      duration: 1,
                      intensity: Math.min(1, damage / 5000),
                      color: attacker.realm,
                      sourceId: attacker.id
                  });
                  const defenderRealmRank = RealmHierarchy.indexOf(defender.realm);
                  const minRank = Math.min(attackerRealmRank, defenderRealmRank);

                  if (minRank >= 5 && Math.random() > 0.5) {
                      this.state.visualEffects!.push({
                          id: Math.random().toString(),
                          type: 'terrain_destruction',
                          x: defender.pos.x,
                          y: defender.pos.y,
                          duration: 4, // Lasts for a few years
                          intensity: Math.min(1, damage / 10000),
                      });
                      
                      const decreaseStability = (targetX: number, targetY: number, amount: number) => {
                          const region = this.state.regions.find(r => r.coords.x === targetX && r.coords.y === targetY);
                          if (region) {
                              region.qiStability = Math.max(0, region.qiStability - amount);
                          }
                      };

                      if (minRank === 5) {
                          decreaseStability(defender.pos.x, defender.pos.y, 0.50);
                      } else if (minRank === 6) {
                          decreaseStability(defender.pos.x, defender.pos.y, 0.60);
                          const directions = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]];
                          for (const [dx, dy] of directions) {
                              decreaseStability(defender.pos.x + dx, defender.pos.y + dy, 0.50);
                          }
                      } else if (minRank >= 7) {
                          decreaseStability(defender.pos.x, defender.pos.y, 0.80);
                          const directions = [[0, 1], [0, -1], [1, 0], [-1, 0], [1, 1], [-1, -1], [1, -1], [-1, 1]];
                          for (const [dx, dy] of directions) {
                              decreaseStability(defender.pos.x + dx, defender.pos.y + dy, 0.60);
                          }
                      }
                  }
              }

              dHp -= damage;
              combatLog.push(`Turn ${turn}: ${attacker.name} uses [${tech}]${isCrit ? ' (CRIT!)' : ''}, dealing ${Math.floor(damage)} damage. ${defender.name} HP: ${Math.max(0, Math.floor(dHp))}`);
              return dHp;
          };

          if (c1AttacksFirst) {
              hp2 = processAttack(c1, stats1, c2, stats2, hp2);
              if (hp2 > 0) hp1 = processAttack(c2, stats2, c1, stats1, hp1);
          } else {
              hp1 = processAttack(c2, stats2, c1, stats1, hp1);
              if (hp1 > 0) hp2 = processAttack(c1, stats1, c2, stats2, hp2);
          }
          
          turn++;
      }

      c1.health = hp1;
      c2.health = hp2;
      const c1Wins = hp1 >= hp2;
      combatLog.push(`[Duel Ended] ${c1Wins ? c1.name : c2.name} emerges victorious!`);
      
      c1.latestCombatLog = combatLog;
      c2.latestCombatLog = combatLog;

      // Update War Score if the factions are at war
      if (c1.factionId && c2.factionId) {
          const f1 = this.state.factions.find(f => f.id === c1.factionId);
          const f2 = this.state.factions.find(f => f.id === c2.factionId);
          if (f1 && f2 && f1.atWarWith === f2.id) {
              if (c1Wins) {
                  f1.warScore += 2;
                  f2.warScore -= 2;
              } else {
                  f2.warScore += 2;
                  f1.warScore -= 2;
              }
          }
      }
      
      // Determine winner and consequences
      if (c1Wins) {
          // c1 wins
          if (c2.health <= 0 || weight1 > weight2 * 1.8) {
              const escapeChance = (stats2.speed * 0.6 + stats2.luck * 4) / 100;
              if (Math.random() < 0.4) {
                  if (Math.random() < escapeChance) {
                      this.fleeFrom(c2, c1);
                      c2.history.push(`Narrowly escaped death at the hands of ${c1.name} using superior speed and luck!`);
                      c2.health = Math.max(5, c2.maxHealth * 0.05);
                  } else {
                      this.die(c2, `Slain by ${c1.name} in a desperate battle`);
                  }
              } else {
                  c2.cultivationProgress = Math.max(0, c2.cultivationProgress - (c2.requiredProgress * 0.2));
                  c2.history.push(`Defeated by ${c1.name} but managed to survive.`);
                  c2.health = Math.max(5, c2.maxHealth * 0.05);
              }
          }
          c1.cultivationProgress = Math.min(c1.requiredProgress, c1.cultivationProgress + (c1.requiredProgress * 0.08));
          c1.renown += 20;
          c1.battlesWon++;
          c2.renown -= 10;
          c1.karma -= 1; 

          // Duel Spoils
          if (c2.status === 'Alive') {
              const weights = [];
              if (c2.techniques && c2.techniques.length > 0) weights.push('technique');
              if (c2.artifacts && c2.artifacts.length > 0) weights.push('artifact');
              
              if (weights.length > 0 && Math.random() < 0.4 && c1.race !== 'Outer God') {
                  const choice = weights[Math.floor(Math.random() * weights.length)];
                  if (choice === 'technique') {
                      const tech = c2.techniques[Math.floor(Math.random() * c2.techniques.length)];
                      if (!c1.techniques || !c1.techniques.some(t => t.id === tech.id)) {
                          if (!c1.techniques) c1.techniques = [];
                          c1.techniques.push(tech);
                          if (c1.techniques.length > 20) c1.techniques = c1.techniques.slice(c1.techniques.length - 20);
                          this.logEvent('Duel', `${c1.name} won the duel and comprehended ${c2.name}'s [${tech.name}]!`, [c1.id, c2.id], 4);
                          c1.history.push(`Learned [${tech.name}] from ${c2.name} after a duel.`);
                      }
                  } else {
                      const art = c2.artifacts[Math.floor(Math.random() * c2.artifacts.length)];
                      if (!c1.artifacts || !c1.artifacts.some(a => a.id === art.id)) {
                          // Snatch artifact (remove from loser, give to winner)
                          c2.artifacts = c2.artifacts.filter(a => a.id !== art.id);
                          if (!c1.artifacts) c1.artifacts = [];
                          c1.artifacts.push(art);
                          this.logEvent('Duel', `${c1.name} snatched the artifact [${art.name}] from ${c2.name} after a decisive victory!`, [c1.id, c2.id], 5);
                          c1.history.push(`Snatched [${art.name}] from ${c2.name}.`);
                          c2.history.push(`Lost [${art.name}] to ${c1.name} in a duel.`);
                      }
                  }
              }
          }
      } else {
          // c2 wins
          if (c1.health <= 0 || weight2 > weight1 * 1.8) {
              const escapeChance = (stats1.speed * 0.6 + stats1.luck * 4) / 100;
              if (Math.random() < 0.4) {
                  if (Math.random() < escapeChance) {
                      this.fleeFrom(c1, c2);
                      c1.history.push(`Narrowly escaped death at the hands of ${c2.name} using superior speed and luck!`);
                      c1.health = Math.max(5, c1.maxHealth * 0.05);
                  } else {
                      this.die(c1, `Slain by ${c2.name} in a desperate battle`);
                  }
              } else {
                  c1.cultivationProgress = Math.max(0, c1.cultivationProgress - (c1.requiredProgress * 0.2));
                  c1.history.push(`Defeated by ${c2.name} but managed to survive.`);
                  c1.health = Math.max(5, c1.maxHealth * 0.05);
              }
          }
          c2.cultivationProgress = Math.min(c2.requiredProgress, c2.cultivationProgress + (c2.requiredProgress * 0.08));
          c2.renown += 20;
          c2.battlesWon++;
          c1.renown -= 10;
          c2.karma -= 1;

          // Duel Spoils
          if (c1.status === 'Alive') {
              const weights = [];
              if (c1.techniques && c1.techniques.length > 0) weights.push('technique');
              if (c1.artifacts && c1.artifacts.length > 0) weights.push('artifact');
              
              if (weights.length > 0 && Math.random() < 0.4 && c2.race !== 'Outer God') {
                  const choice = weights[Math.floor(Math.random() * weights.length)];
                  if (choice === 'technique') {
                      const tech = c1.techniques[Math.floor(Math.random() * c1.techniques.length)];
                      if (!c2.techniques || !c2.techniques.some(t => t.id === tech.id)) {
                          if (!c2.techniques) c2.techniques = [];
                          c2.techniques.push(tech);
                          this.logEvent('Duel', `${c2.name} won the duel and comprehended ${c1.name}'s [${tech.name}]!`, [c2.id, c1.id], 4);
                          c2.history.push(`Learned [${tech.name}] from ${c1.name} after a duel.`);
                      }
                  } else {
                      const art = c1.artifacts[Math.floor(Math.random() * c1.artifacts.length)];
                      if (!c2.artifacts || !c2.artifacts.some(a => a.id === art.id)) {
                          // Snatch artifact
                          c1.artifacts = c1.artifacts.filter(a => a.id !== art.id);
                          if (!c2.artifacts) c2.artifacts = [];
                          c2.artifacts.push(art);
                          this.logEvent('Duel', `${c2.name} snatched the artifact [${art.name}] from ${c1.name} after a decisive victory!`, [c2.id, c1.id], 5);
                          c2.history.push(`Snatched [${art.name}] from ${c1.name}.`);
                          c1.history.push(`Lost [${art.name}] to ${c2.name} in a duel.`);
                      }
                  }
              }
          }
      }
  }

  createLegacy(char: Character, _cause: string) {
    const realmIdx = RealmHierarchy.indexOf(char.realm);
    // Only those who are above the Dao Seeking realm leave legacies
    if (realmIdx <= RealmHierarchy.indexOf(Realm.DaoSeeking)) return;

    const types: Legacy['type'][] = ['Martial Art', 'Artifact', 'Inheritance', 'Legend'];
    let type = types[Math.floor(Math.random() * types.length)];

    let techniqueId: string | undefined;
    let artifactId: string | undefined;

    const theirTechniques = char.techniques?.filter(t => t.creatorName === char.name) || [];
    const theirArtifacts = char.artifacts?.filter(a => a.creatorName === char.name) || [];

    if (type === 'Martial Art' && theirTechniques.length > 0) {
        techniqueId = theirTechniques[0].id;
    } else if (type === 'Artifact' && theirArtifacts.length > 0) {
        artifactId = theirArtifacts[0].id;
    } else if (type === 'Inheritance') {
        if (theirTechniques.length > 0) techniqueId = theirTechniques[0].id;
        if (theirArtifacts.length > 0) artifactId = theirArtifacts[0].id;
    }

    const legacy: Legacy = {
        id: `legacy-${char.id}-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
        sourceCharacterId: char.id,
        sourceCharacterName: char.name,
        type,
        power: (realmIdx + 1) * 20 + (char.cultivationProgress / char.requiredProgress) * 10,
        description: `The ${type} left behind by the ${char.realm} cultivator ${char.name}.`,
        location: type !== 'Legend' ? { ...char.pos } : undefined,
        techniqueId,
        artifactId
    };
    
    this.state.legacies.push(legacy);
    
    if (this.state.legacies.length > 500) {
        this.state.legacies = this.state.legacies.slice(this.state.legacies.length - 500);
    }
    
    // Sometimes it's immediately known, sometimes it's lost and triggers an event later
    if (Math.random() < 0.5) {
      this.logEvent('Discovery', `The legacy of ${char.name} has manifested at X:${char.pos.x} Y:${char.pos.y}!`, [char.id], 5, 'Meso', 'Execution', { tags: ['Legacy'] });
    }
  }

  die(char: Character, cause: string) {
    char.status = 'Dead';
    char.deathCause = cause;
    char.deathYear = this.state.year;

    // Save to deceasedArchive for Hall of Memories filter
    if (!this.state.deceasedArchive) {
      this.state.deceasedArchive = [];
    }
    if (!this.state.deceasedArchive.some(c => c.id === char.id)) {
      // Create a shallow copy to ensure it doesn't get mutated elsewhere or deleted
      this.state.deceasedArchive.push({ ...char });
      
      // Memory limit: cap at 500, dropping lowest renown first
      if (this.state.deceasedArchive.length > 500) {
          this.state.deceasedArchive.sort((a, b) => (b.renown || 0) - (a.renown || 0));
          this.state.deceasedArchive = this.state.deceasedArchive.slice(0, 500);
      }
    }

    // Drop artifacts on the ground
    if (char.artifacts && char.artifacts.length > 0) {
      char.artifacts.forEach(art => {
        // Drop on the tile. Note: our current system only shows one icon per tile, 
        // and using a map key like art-x,y means only one can be "on top".
        this.state.tileInfluences[`art-${char.pos.x},${char.pos.y}`] = art.id;
      });
      // Optionally clear them from char? They are dead, so it doesn't matter much for their stats,
      // but it makes sense they "lost" them.
    }

    if (char.factionId) {
        const f = this.state.factions.find(f => f.id === char.factionId);
        if (f) {
            f.membersCount--;
            if (f.leaderId === char.id) {
                f.leaderId = '';
                f.prestige -= 20;
                this.logEvent('Death', `The leader of ${f.name}, ${char.name}, has perished from ${cause}.`, [char.id, f.id], 6);
            }
        }
    }
    this.logEvent('Death', `${char.name} passed away due to ${cause} at age ${char.age}.`, [char.id], 3);
    this.createLegacy(char, cause);
  }

  evaluateInternalPolitics(f: Faction) {
    const members = this.state.characters.filter(c => c.factionId === f.id && c.status === 'Alive');
    
    // Kick out any Lone Wolves that somehow ended up in the sect
    members.forEach(m => {
        if (m.traits.includes('Lone Wolf')) {
            m.factionId = undefined;
            m.factionName = undefined;
            m.factionRole = 'None';
            m.history.push(`Left ${f.name} to walk the lone path.`);
            if (f.leaderId === m.id) f.leaderId = ''; // Resign from leadership
            f.membersCount = Math.max(0, f.membersCount - 1);
        }
    });

    const validMembers = members.filter(c => !c.traits.includes('Lone Wolf'));
    if (validMembers.length === 0) return;

    // Succession Logic: If there is no leader, elders fight for position
    if (!f.leaderId) {
      this.handleSuccession(f, validMembers);
      return;
    }

    // General Loyalty Updates & Defections
    validMembers.forEach(member => {
       if (member.id === f.leaderId) {
           member.loyalty = 100;
           return;
       }

       if (member.traits.includes('Loyal')) {
           member.loyalty = 100;
       } else {
           // High prestige boosts loyalty randomly
           if (f.prestige > 50 && Math.random() < 0.1) {
               member.loyalty = Math.min(100, (member.loyalty || 50) + 1);
           }

           // Honorable slows down loyalty decay
           const decayLimit = member.traits.includes('Honorable') ? 0.05 : 0.1;

           if (Math.random() < decayLimit) {
               let decreaseAmount = (member.ambition || 0) > 50 ? 2 : 1;
               if (member.traits.includes('Honorable')) decreaseAmount = 1;
               member.loyalty = Math.max(0, (member.loyalty || 50) - decreaseAmount);
           }
       }

       // Defection logic for Disciples with very low loyalty
       if ((member.loyalty || 50) < 15 && member.factionRole !== 'Leader' && !member.traits.includes('Loyal')) {
           if (Math.random() < 0.1) {
               member.factionId = undefined;
               member.factionName = undefined;
               member.factionRole = 'None';
               member.history.push(`Defected from ${f.name} after losing faith in the sect.`);
               f.membersCount = Math.max(0, f.membersCount - 1);
               this.logEvent('Other', `${member.name} defected from ${f.name}.`, [member.id, f.id], 4);
           }
       }
    });

    // Update elders list after defections
    const elders = validMembers.filter(c => c.factionId === f.id && c.factionRole === 'Elder');
    const disciples = validMembers.filter(c => c.factionId === f.id && (c.factionRole === 'Disciple' || c.factionRole === 'None'));

    // Role assignment: Appoint Elders if there are few
    if (elders.length < Math.max(1, Math.floor(validMembers.length / 10))) {
      const candidates = disciples.sort((a, b) => b.renown - a.renown);
      if (candidates.length > 0) {
        const appointed = candidates[0];
        appointed.factionRole = 'Elder';
        appointed.history.push(`Appointed to Elder of ${f.name}`);
        this.logEvent('Other', `${appointed.name} rose to the position of Elder in ${f.name}.`, [appointed.id, f.id], 5, 'Meso');

        // Disciples passed over for promotion lose loyalty if ambitious
        const rejectedCandidates = candidates.slice(1);
        rejectedCandidates.forEach(c => {
           if ((c.ambition ?? 0) > 60 && !c.traits.includes('Loyal')) {
               c.loyalty = Math.max(0, (c.loyalty || 50) - 15);
               c.history.push(`Passed over for promotion to Elder in ${f.name}, growing resentful.`);
           }
        });
      }
    }

    // Coup Logic: Ambitious Elders might attempt a coup
    const leader = this.state.characters.find(c => c.id === f.leaderId);
    if (!leader || leader.status !== 'Alive') {
       f.leaderId = '';
       return; // Handle next tick
    }

    elders.forEach(elder => {
      // Very ambitious, low loyalty
      if ((elder.ambition ?? 0) > 80 && (elder.loyalty ?? 100) < 30) {
         if (Math.random() < 0.05) { // 5% chance per tick to attempt
            this.handleCoupAttempt(f, elder, leader);
         }
      }
    });
  }

  handleSuccession(f: Faction, members: Character[]) {
      const elders = members.filter(c => c.factionRole === 'Elder');
      let successor: Character | undefined = undefined;
      
      if (elders.length > 1) {
          // Conflict
          const sorted = elders.sort((a, b) => b.renown - a.renown);
          const c1 = sorted[0];
          const c2 = sorted[1];
          if ((c1.ambition ?? 0) > 40 && (c2.ambition ?? 0) > 40) {
             // they fight!
             this.logEvent('Conflict', `A succession conflict erupted in ${f.name} between ${c1.name} and ${c2.name}!`, [c1.id, c2.id, f.id], 8);
             if (this.getCharacterTotalPower(c1) > this.getCharacterTotalPower(c2)) {
                 this.die(c2, `Slain by ${c1.name} in a succession crisis for ${f.name}`);
                 successor = c1;
             } else {
                 this.die(c1, `Slain by ${c2.name} in a succession crisis for ${f.name}`);
                 successor = c2;
             }
          } else {
             successor = c1;
          }
      } else if (elders.length === 1) {
          successor = elders[0];
      } else {
          // Disciple rises
          successor = members.sort((a, b) => b.renown - a.renown)[0];
      }

      if (successor) {
          f.leaderId = successor.id;
          successor.factionRole = 'Leader';
          successor.loyalty = 100;
          successor.history.push(`Became Patriarch/Matriarch of ${f.name}`);
          this.logEvent('Conflict', `${successor.name} claimed leadership of ${f.name}.`, [successor.id, f.id], 7, 'Meso');
      }
  }

  handleCoupAttempt(f: Faction, elder: Character, leader: Character) {
      this.logEvent('Conflict', `Elder ${elder.name}'s ambition boiled over! They launched a coup against ${leader.name} for control of ${f.name}!`, [elder.id, leader.id, f.id], 9);
      
      const elderStrength = this.getCharacterTotalPower(elder);
      const leaderStrength = this.getCharacterTotalPower(leader);

      // Add a random factor
      const elderRoll = elderStrength * (0.8 + Math.random() * 0.4);
      const leaderRoll = leaderStrength * (0.8 + Math.random() * 0.4);

      if (elderRoll > leaderRoll) {
          // Elder wins!
          this.logEvent('Conflict', `The coup succeeded! ${leader.name} was overthrown by ${elder.name}, seizing control of ${f.name}.`, [elder.id, leader.id, f.id], 9, 'Meso');
          
          if (Math.random() < 0.5) {
             this.die(leader, `Executed in a coup by ${elder.name}`);
          } else {
             leader.factionId = undefined;
             leader.factionName = undefined;
             leader.factionRole = 'None';
             leader.history.push(`Exiled from ${f.name} after a coup by ${elder.name}`);
             this.logEvent('Diplomacy', `${leader.name} was exiled into the wilderness.`, [leader.id], 5);
          }

          f.leaderId = elder.id;
          elder.factionRole = 'Leader';
          elder.loyalty = 100;
          elder.renown += 150;
          elder.history.push(`Usurped the leadership of ${f.name}`);

          // Splinter chance
          if (Math.random() < 0.3) {
             this.processFactionSplinter(f, elder);
          }
      } else {
          // Leader wins!
          this.logEvent('Conflict', `The coup failed! ${leader.name} crushed the rebellion of ${elder.name}.`, [elder.id, leader.id, f.id], 8, 'Meso');
          leader.renown += 50;
          if (Math.random() < 0.8) {
             this.die(elder, `Executed for treason by ${leader.name}`);
          } else {
             elder.factionId = undefined;
             elder.factionName = undefined;
             elder.factionRole = 'None';
             elder.history.push(`Exiled for treason against ${f.name}`);
          }
      }
  }

  processFactionSplinter(oldF: Faction, newLeader: Character) {
      this.logEvent('Other', `Unsatisfied with just taking over, ${newLeader.name} rebranded the sect, fundamentally changing its identity!`, [newLeader.id, oldF.id], 8, 'Meso');
      oldF.name = `New ${oldF.name}`;
      oldF.color = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
      if (Math.random() < 0.5) {
         oldF.ideology = oldF.ideology === 'Righteous' ? 'Demonic' : 'Righteous';
      }
      // Re-initialize logic could be here (e.g. diplomacy resets)
      oldF.diplomaticRelations = [];
  }

  processFactions() {
    this.state.factions.forEach(f => {
      this.evaluateInternalPolitics(f);

      const fPower = this.calculateFactionCombatStrength(f);
      
      // Update actual members count from state
      const members = this._factionMembersMap?.get(f.id) || this.state.characters.filter(c => c.factionId === f.id && c.status === 'Alive');
      f.membersCount = members.length;

      // 0. HQ Integrity: Ensure HQ is on an influence tile
      const currentHqKey = `${f.hqPos.x},${f.hqPos.y}`;
      if (this.state.tileInfluences[currentHqKey] !== f.id) {
        const myInfluenceTiles = Object.keys(this.state.tileInfluences).filter(k => this.state.tileInfluences[k] === f.id);
        if (myInfluenceTiles.length > 0) {
          const newHqKey = myInfluenceTiles[0]; // Take first available tile
          const [nx, ny] = newHqKey.split(',').map(Number);
          f.hqPos = { x: nx, y: ny };
          this.logEvent('Diplomacy', `${f.name} has consolidated its leadership at a new location: ${nx},${ny}.`, [f.id], 5);
        } else {
          // If they have no tiles at all, we give them their HQ back as their last stand unless they are really weak
          if (f.strength > 0) {
            this.state.tileInfluences[currentHqKey] = f.id;
          }
        }
      }

      // Foundation Strength moves towards target based on members
      // A sect with strong members builds a stronger foundation over time
      const targetFoundation = fPower * 0.2; 
      f.strength = f.strength * 0.98 + targetFoundation * 0.02;

      // 1. Resource Interdependence: Strength tied to Region Qi
      const hqRegion = this.state.regions.find(r => r.coords.x === f.hqPos.x && r.coords.y === f.hqPos.y);
      const qiBonus = hqRegion ? hqRegion.qiDensity * 5 : 1;
      f.strength += qiBonus;

      // 2. Organic Growth: Attraction of talent
      let recruitChance = 0.05;
      if (f.membersCount < 5) recruitChance = 0.40; // High startup boost
      else if (f.membersCount < 10) recruitChance = 0.20;
      else if (f.membersCount < 20) recruitChance = 0.10;

      if (Math.random() < recruitChance) {
        let numInfluenceTiles = 0;
        for (const key in this.state.tileInfluences) {
            if (!key.startsWith('art-') && this.state.tileInfluences[key] === f.id) {
                numInfluenceTiles++;
            }
        }
        const hasBonusRange = numInfluenceTiles <= 3;
        const bonusRange = 5;

        const rogues = this.state.characters.filter(c => {
            if (c.factionId || c.status !== 'Alive' || c.traits.includes('Lone Wolf') || c.race === 'Outer God') return false;
            
            if (this.state.tileInfluences[`${c.pos.x},${c.pos.y}`] === f.id) return true;
            
            if (hasBonusRange) {
                const dist = Math.abs(c.pos.x - f.hqPos.x) + Math.abs(c.pos.y - f.hqPos.y);
                if (dist <= bonusRange) return true;
            }
            return false;
        });

        if (rogues.length > 0) {
            let potentialRecruit = null;
            const leader = this.state.characters.find(c => c.id === f.leaderId);

            // Leaders actively try to recruit friends
            if (leader && Math.random() < 0.5) {
                for (const r of leader.relationships) {
                    if (r.favor > 30) {
                        const friend = rogues.find(c => c.id === r.targetId);
                        if (friend) {
                            potentialRecruit = friend;
                            break;
                        }
                    }
                }
            }

            // Otherwise a random rogue joins
            if (!potentialRecruit) {
                potentialRecruit = rogues[Math.floor(Math.random() * rogues.length)];
            }

            if (potentialRecruit) {
                potentialRecruit.factionId = f.id;
                potentialRecruit.factionName = f.name;
                potentialRecruit.factionRole = 'Disciple';
                potentialRecruit.loyalty = Math.floor(Math.random() * 60) + 40;
                potentialRecruit.pos = { ...f.hqPos };
                potentialRecruit.history.push(`Entered the ${f.name} seeking enlightenment.`);
                f.membersCount++;
            }
        }
      }

      // 3. War Mechanics: Strategic Conflict
      if (f.atWarWith) {
        const target = this.state.factions.find(tf => tf.id === f.atWarWith);
        if (!target) {
          f.atWarWith = null;
          f.warScore = 0;
          f.isSieged = false;
          f.resourceDenial = false;
          return;
        }

        // To avoid double processing (as target will also run this loop), 
        // we only process the war from the perspective of the faction with the lower ID string
        if (f.id > target.id) return;

        const tPower = this.calculateFactionCombatStrength(target);
        const powerRatio = fPower / (tPower + 1);

        // Attrition scales with enemy presence
        const fLoss = (10 + (tPower / 200)) * (target.resourceDenial ? 0.5 : 1);
        const tLoss = (10 + (fPower / 200)) * (f.resourceDenial ? 0.5 : 1);
        
        f.strength -= fLoss;
        target.strength -= tLoss;

        // Constraint War Score to [-100, 100]
        f.warScore = Math.max(-100, Math.min(100, f.warScore));
        target.warScore = -f.warScore;

        // Sieges: A side with very low strength relative to opponent and negative war score is sieged
        f.isSieged = f.strength < 100 && f.warScore < -30;
        target.isSieged = target.strength < 100 && target.warScore < -30;

        // Resource Denial: Prevents the loser from gaining power effectively
        f.resourceDenial = f.warScore < -60 || f.isSieged;
        target.resourceDenial = target.warScore < -60 || target.isSieged;

        // Process casualties (only once per tick now)
        this.processWarCasualties(f, target);
        this.processWarCasualties(target, f);

        // Outcomes
        const roll = Math.random();
        
        // 1. Peace Treaty (White Peace or negotiated end)
        if (roll < 0.03 && Math.abs(f.warScore) < 40) {
            this.logEvent('Diplomacy', `The war between ${f.name} and ${target.name} ends in a negotiated peace. Neither side could achieve total dominance.`, [f.id, target.id], 6);
            this.endWar(f, target);
        } 
        // 2. Decisive Victory
        else if (f.warScore >= 100 || target.strength <= -50) {
            this.resolveVictory(f, target);
        } 
        else if (target.warScore >= 100 || f.strength <= -50) {
            this.resolveVictory(target, f);
        }
        // 3. Forced Surrender (High War Score difference)
        else if (roll < 0.05 && Math.abs(f.warScore) > 80) {
            if (f.warScore > 80) this.resolveVictory(f, target);
            else this.resolveVictory(target, f);
        }
      } else {
        // Organic war starting
        if (Math.random() < 0.008) {
          const targets = this.state.factions.filter(t => t.id !== f.id && !t.atWarWith);
          if (targets.length > 0) {
            // Prioritize opposing ideologies and those possessing Spirit Veins
            const hostileTargets = targets.filter(t => t.ideology !== f.ideology && t.ideology !== 'Neutral' && f.ideology !== 'Neutral');
            
            const targetWithVeins = targets.filter(t => {
                const tiles = Object.keys(this.state.tileInfluences).filter(k => this.state.tileInfluences[k] === t.id);
                return tiles.some(tStr => {
                    const [tx, ty] = tStr.split(',').map(Number);
                    return this.state.regions.some(r => r.coords.x === tx && r.coords.y === ty && r.isSpiritVein);
                });
            });

            // Selection priority: Hostile with Veins > Hostile > Any with Veins > Random
            const hostileWithVeins = hostileTargets.filter(t => targetWithVeins.includes(t));
            
            let target: Faction;
            if (hostileWithVeins.length > 0 && Math.random() < 0.7) {
                target = hostileWithVeins[Math.floor(Math.random() * hostileWithVeins.length)];
            } else if (hostileTargets.length > 0 && Math.random() < 0.6) {
                target = hostileTargets[Math.floor(Math.random() * hostileTargets.length)];
            } else if (targetWithVeins.length > 0 && Math.random() < 0.5) {
                target = targetWithVeins[Math.floor(Math.random() * targetWithVeins.length)];
            } else {
                target = targets[Math.floor(Math.random() * targets.length)];
            }

            // Check if allied
            const rel = f.diplomaticRelations.find(r => r.targetFactionId === target.id);
            if (rel?.status === 'Allied' && Math.random() < 0.95) return; // Very unlikely to attack ally
            
            // Righteous factions are very unlikely to attack each other
            if (f.ideology === 'Righteous' && target.ideology === 'Righteous' && Math.random() < 0.9) return;

            f.atWarWith = target.id;
            target.atWarWith = f.id;
            
            const hasVeins = targetWithVeins.includes(target);
            const goals: ('KillLeader' | 'OccupyTiles' | 'ReducePower' | 'ReducePopulation' | 'PlunderResources')[] = ['KillLeader', 'OccupyTiles', 'ReducePower', 'ReducePopulation', 'PlunderResources'];
            
            // If target has veins, increase likelihood of OccupyTiles
            if (hasVeins && Math.random() < 0.6) {
                f.warGoal = 'OccupyTiles';
            } else {
                f.warGoal = goals[Math.floor(Math.random() * goals.length)];
            }
            target.warGoal = goals[Math.floor(Math.random() * goals.length)];

            this.logEvent('War', `${f.name} and ${target.name} have declared a life-and-death struggle! Sect forces marshal for conflict.`, [f.id, target.id], 9);
          }
        }
      }

      // Faction Collapse: Rise and Fall cycles
      if (f.strength < -100 || f.membersCount === 0 || f.prestige <= 0) {
        this.dissolveFaction(f);
      }

      // Leadership Succession: If leaderless, promote strongest member
      if (f.leaderId) {
          const leader = this.state.characters.find(c => c.id === f.leaderId);
          if (!leader || (leader.status !== 'Alive' && leader.status !== 'Ascended')) {
              f.leaderId = '';
          }
      }

      if (!f.leaderId || f.leaderId === '') {
          const members = this.state.characters.filter(c => c.factionId === f.id && c.status === 'Alive');
          if (members.length > 0) {
              const strongest = members.sort((a, b) => {
                  const powerA = (RealmHierarchy.indexOf(a.realm) + 1) * 1000 + (a.minorRealm * 100) + (a.cultivationProgress / a.requiredProgress) * 100;
                  const powerB = (RealmHierarchy.indexOf(b.realm) + 1) * 1000 + (b.minorRealm * 100) + (b.cultivationProgress / b.requiredProgress) * 100;
                  return powerB - powerA;
              })[0];
              f.leaderId = strongest.id;
              strongest.renown += 100;
              this.logEvent('Diplomacy', `${strongest.name} has been chosen as the new leader of ${f.name}!`, [strongest.id, f.id], 5);
              strongest.history.push(`Became leader of ${f.name}`);
          }
      }
    });

    // Spontaneous Founding & Sect Splintering
    if (this.state.factions.length < 15 && Math.random() < 0.05) {
      // Golden Core (or Foundation Establishment) cultivators can start a sect.
      // If we use Realm index >= 2, we get more factions faster.
      const candidates = this.state.characters.filter(c => c.status === 'Alive' && RealmHierarchy.indexOf(c.realm) >= 2 && !c.traits.includes('Lone Wolf'));
      if (candidates.length > 0) {
        const founder = candidates[Math.floor(Math.random() * candidates.length)];
        // Ensure they are not already a leader
        const isLeader = this.state.factions.some(fac => fac.leaderId === founder.id);
        if (!isLeader) {
            // Optional: log if they left a faction
            const oldFaction = this.state.factions.find(fac => fac.id === founder.factionId);
            if (oldFaction) {
                oldFaction.membersCount = Math.max(0, oldFaction.membersCount - 1);
                this.logEvent('Other', `${founder.name} has splintered from ${oldFaction.name} to establish their own path!`, [founder.id, oldFaction.id], 6, 'Meso', 'Execution');
            }
            this.foundFaction(founder);
        }
      }
    }

    // Handle Influence Expansion
    this.state.factions.forEach(f => {
      this.expandInfluence(f);
    });
  }

  expandInfluence(f: Faction) {
    const myTilesStr = Object.keys(this.state.tileInfluences).filter(k => this.state.tileInfluences[k] === f.id);
    const expansionChance = 0.05 * (Math.max(100, f.strength) / 500) / (myTilesStr.length || 1);
    
    if (Math.random() < expansionChance && myTilesStr.length > 0) {
      const adjacentTiles: string[] = [];
      const otherFactionsHQs = new Set(this.state.factions.map(other => `${other.hqPos.x},${other.hqPos.y}`));
      
      myTilesStr.forEach(tileStr => {
        const [x, y] = tileStr.split(',').map(Number);
        const neighbors = this.getGridNeighbors(x, y);
        neighbors.forEach(n => {
           const nKey = `${n.x},${n.y}`;
           // Cannot expand into another sect's HQ naturally
           if (!this.state.tileInfluences[nKey] && !otherFactionsHQs.has(nKey)) {
             adjacentTiles.push(nKey);
           }
        });
      });
      if (adjacentTiles.length > 0) {
        // Strategic expansion: Prioritize Spirit Veins
        const spiritVeins = adjacentTiles.filter(tKey => {
            const [tx, ty] = tKey.split(',').map(Number);
            return this.state.regions.some(r => r.coords.x === tx && r.coords.y === ty && r.isSpiritVein);
        });

        const chosenTile = spiritVeins.length > 0 && Math.random() < 0.7 
            ? spiritVeins[Math.floor(Math.random() * spiritVeins.length)]
            : adjacentTiles[Math.floor(Math.random() * adjacentTiles.length)];
            
        this.state.tileInfluences[chosenTile] = f.id;
      }
    }
  }

  getGridNeighbors(x: number, y: number): {x: number, y: number}[] {
     const neighbors = [];
     if (x > 0) neighbors.push({x: x - 1, y: y});
     if (x < this.gridSize - 1) neighbors.push({x: x + 1, y: y});
     if (y > 0) neighbors.push({x: x, y: y - 1});
     if (y < this.gridSize - 1) neighbors.push({x: x, y: y + 1});
     return neighbors;
  }

  calculateFactionCombatStrength(f: Faction) {
    const members = this.state.characters.filter(c => c.factionId === f.id && c.status === 'Alive');
    return members.reduce((sum, c) => {
      return sum + this.getCharacterTotalPower(c);
    }, 0);
  }

  processWarCasualties(f: Faction, enemy: Faction) {
    const fMembers = this.state.characters.filter(c => c.factionId === f.id && c.status === 'Alive');
    const eMembers = this.state.characters.filter(c => c.factionId === enemy.id && c.status === 'Alive');

    fMembers.forEach(m => {
      if (m.status !== 'Alive') return;
      // Find the closest enemy member
      let closestEnemy: Character | null = null;
      let minDistance = Infinity;

      eMembers.forEach(e => {
        if (e.status !== 'Alive') return;
        const dist = Math.abs(m.pos.x - e.pos.x) + Math.abs(m.pos.y - e.pos.y);
        if (dist < minDistance) {
          minDistance = dist;
          closestEnemy = e;
        }
      });

      // If an enemy is in surrounding tiles (distance <= 2), engage in a duel
      if (closestEnemy && minDistance <= 2) {
        m.currentTask = `Dueling ${closestEnemy.name} in war`;
        closestEnemy.currentTask = `Dueling ${m.name} in war`;
        this.resolveDuel(m, closestEnemy);
      } else {
        // Not dueling, so we check if we can occupy the tile we are standing on.
        const tileKey = `${m.pos.x},${m.pos.y}`;
        if (this.state.tileInfluences[tileKey] === enemy.id) {
            // We capture it!
            this.state.tileInfluences[tileKey] = f.id;
            
            // If the enemy had occupied this from us, just remove it from their occupied list
            const index = enemy.warOccupiedTiles?.indexOf(tileKey) ?? -1;
            if (index !== -1) {
                enemy.warOccupiedTiles!.splice(index, 1);
            } else {
                // Otherwise it's their original tile, so we are occupying it
                if (!f.warOccupiedTiles) f.warOccupiedTiles = [];
                f.warOccupiedTiles.push(tileKey);
            }
            
            f.warScore += 5;
            enemy.warScore -= 5;
            this.logEvent('War', `${m.name} of ${f.name} captured territory from ${enemy.name}!`, [f.id, enemy.id], 3);
        }
      }
    });
  }

  foundFaction(leader: Character) {
    const name = `${generateName()} Sect`;
    
    // Generate a random bright hex color
    const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');

    const f: Faction = {
      id: `faction-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
      name,
      leaderId: leader.id,
      territory: 'Ancestral Peaks',
      hqPos: { ...leader.pos },
      color: randomColor,
      strength: 200, // Placeholder
      prestige: 50,
      ideology: Math.random() > 0.5 ? 'Righteous' : 'Demonic',
      membersCount: 1,
      atWarWith: null,
      warScore: 0,
      isSieged: false,
      resourceDenial: false,
      diplomaticRelations: [],
      inventory: {},
      historicalEvents: [],
    };
    leader.factionId = f.id;
    leader.factionName = f.name;
    leader.factionRole = 'Leader';
    leader.loyalty = 100;
    // Now that leader is assigned, we can calculate real strength
    const initialPower = this.calculateFactionCombatStrength(f);
    f.strength = Math.max(200, initialPower * 0.5);
    
    leader.renown += 200;
    leader.history.push(`Founded the ${name}`);
    this.state.factions.push(f);
    
    // Set influence on HQ tile
    this.state.tileInfluences[`${f.hqPos.x},${f.hqPos.y}`] = f.id;

    // Immediately try to recruit friends acting as co-founders
    const newMembers = [leader];
    leader.relationships.forEach(rel => {
        if (rel.favor > 40) {
            const friend = this.state.characters.find(c => c.id === rel.targetId && c.status === 'Alive' && c.race !== 'Outer God');
            if (friend && !friend.traits.includes('Loyal') && friend.id !== leader.id) {
                const isRogue = !friend.factionId;
                const isLeader = friend.factionRole === 'Leader';
                
                // Rogues always join, others might defect
                if (!isLeader && (isRogue || Math.random() < 0.5)) {
                    friend.factionId = f.id;
                    friend.factionName = f.name;
                    friend.factionRole = 'Elder'; // Original founders get elder status
                    friend.loyalty = 80 + Math.floor(Math.random() * 20);
                    friend.pos = { ...f.hqPos };
                    friend.history.push(`Left everything behind to help ${leader.name} found ${f.name}.`);
                    newMembers.push(friend);
                    f.membersCount++;
                }
            }
        }
    });

    if (f.membersCount > 1) {
        this.logEvent('Founding', `${leader.name} and ${f.membersCount - 1} close companions have founded the ${name}!`, newMembers.map(m => m.id), 8, 'Macro', 'Execution');
    } else {
        this.logEvent('Founding', `${leader.name} has risen to found a new path: ${name}!`, [leader.id, f.id], 7, 'Meso', 'Execution');
    }
  }

  dissolveFaction(f: Faction) {
    this.logEvent('Collapse', `The ancient legacy of ${f.name} has vanished from the world.`, [f.id], 8, 'Meso', 'Aftermath');
    this.state.characters.forEach(c => {
      if (c.factionId === f.id) {
        c.factionId = undefined;
        // We keep factionName so their history is preserved
        if (c.status === 'Alive') c.history.push(`${f.name} dissolved. Returning to the path of a rogue cultivator.`);
      }
    });

    // Clear influence
    Object.keys(this.state.tileInfluences).forEach(key => {
       if (this.state.tileInfluences[key] === f.id) {
          delete this.state.tileInfluences[key];
       }
    });

    // Cleanup relationships
    this.state.factions.forEach(other => {
      if (other.atWarWith === f.id) {
          other.atWarWith = null;
          // Keep whatever they occupied from the dead faction
          if (other.warOccupiedTiles) other.warOccupiedTiles = [];
      }
      other.diplomaticRelations = other.diplomaticRelations.filter(r => r.targetFactionId !== f.id);
    });

    this.state.factions = this.state.factions.filter(fac => fac.id !== f.id);
  }

  endWar(f1: Faction, f2: Faction) {
    // Return occupied territories back to respective owners (unless kept by war goal)
    if (f1.warOccupiedTiles) {
        f1.warOccupiedTiles.forEach(t => {
            if (this.state.tileInfluences[t] === f1.id) {
                this.state.tileInfluences[t] = f2.id;
            }
        });
        f1.warOccupiedTiles = [];
    }
    if (f2.warOccupiedTiles) {
        f2.warOccupiedTiles.forEach(t => {
            if (this.state.tileInfluences[t] === f2.id) {
                this.state.tileInfluences[t] = f1.id;
            }
        });
        f2.warOccupiedTiles = [];
    }

    f1.atWarWith = null;
    f2.atWarWith = null;
    f1.warScore = 0;
    f2.warScore = 0;
    f1.isSieged = false;
    f2.isSieged = false;
    f1.resourceDenial = false;
    f2.resourceDenial = false;
  }

  resolveVictory(winner: Faction, loser: Faction) {
    this.logEvent('War', `${winner.name} achieved a total victory over ${loser.name}! They enforced their goal: ${winner.warGoal}.`, [winner.id, loser.id], 9);
    winner.prestige += 50;
    winner.strength += 300;
    loser.prestige -= 40;
    loser.strength -= 200;
    
    // Process War Goal
    if (winner.warGoal === 'OccupyTiles') {
        const loserTiles = Object.keys(this.state.tileInfluences).filter(k => this.state.tileInfluences[k] === loser.id);
        const originalLoserTiles = [...loserTiles, ...(winner.warOccupiedTiles || [])];
        
        // Winner gets to keep up to 70% of the initial tiles of the loser
        const maxTake = Math.floor(originalLoserTiles.length * 0.70);
        
        const getTileScore = (tStr: string) => {
            const [tx, ty] = tStr.split(',').map(Number);
            let score = 0;
            if (this.state.regions.some(r => r.coords.x === tx && r.coords.y === ty && r.isSpiritVein)) {
                score += 10;
            }
            if (this.state.cities.some(c => c.coords.x === tx && c.coords.y === ty)) {
                score += 5;
            }
            return score;
        };

        originalLoserTiles.sort((a, b) => {
            const scoreDiff = getTileScore(b) - getTileScore(a);
            if (scoreDiff !== 0) return scoreDiff;
            return Math.random() - 0.5;
        });

        const tilesToOccupy = originalLoserTiles.slice(0, maxTake);
        const tilesToReturn = originalLoserTiles.slice(maxTake);

        tilesToOccupy.forEach(t => {
            this.state.tileInfluences[t] = winner.id;
        });
        tilesToReturn.forEach(t => {
            this.state.tileInfluences[t] = loser.id;
        });

        winner.warOccupiedTiles = []; // Clear so endWar doesn't return them
        let occupied = tilesToOccupy.length;

        this.logEvent('Diplomacy', `${winner.name} occupied ${occupied} territories from ${loser.name}.`, [winner.id], 6);

        // Check if HQ was lost
        const hqKey = `${loser.hqPos.x},${loser.hqPos.y}`;
        if (this.state.tileInfluences[hqKey] === winner.id) {
            // Relocate HQ
            const remainingTiles = Object.keys(this.state.tileInfluences).filter(k => this.state.tileInfluences[k] === loser.id);
            if (remainingTiles.length > 0) {
                const newHqKey = remainingTiles[Math.floor(Math.random() * remainingTiles.length)];
                const [nx, ny] = newHqKey.split(',').map(Number);
                loser.hqPos = { x: nx, y: ny };
                this.logEvent('Diplomacy', `${loser.name} has moved its headquarters to ${nx},${ny} after losing their ancestral grounds.`, [loser.id], 7);
            } else {
                this.logEvent('Diplomacy', `${loser.name} has lost its home and has no territory left to retreat to!`, [loser.id], 3);
            }
        }
    } else if (winner.warGoal === 'KillLeader') {
        const lLeader = this.state.characters.find(c => c.id === loser.leaderId && c.status === 'Alive');
        if (lLeader) {
           this.die(lLeader, `Executed by ${winner.name} after losing the sect war.`);
        }
    } else if (winner.warGoal === 'ReducePower') {
        loser.strength -= 500;
        this.logEvent('Diplomacy', `${winner.name} crippled the spiritual foundations of ${loser.name}, devastating their strength.`, [loser.id], 6);
    } else if (winner.warGoal === 'ReducePopulation') {
        const loserMembers = this.state.characters.filter(c => c.factionId === loser.id && c.status === 'Alive');
        loserMembers.forEach(m => {
           if (Math.random() < 0.4 && m.id !== loser.leaderId) {
               this.die(m, `Massacred during the purge by ${winner.name}`);
           }
        });
    } else if (winner.warGoal === 'PlunderResources') {
        const stolen: string[] = [];
        Object.keys(loser.inventory).forEach(res => {
            const amount = loser.inventory[res];
            if (amount > 0) {
                const theft = Math.ceil(amount * 0.7); // Take 70%
                loser.inventory[res] -= theft;
                winner.inventory[res] = (winner.inventory[res] || 0) + theft;
                stolen.push(`${theft} units of ${res}`);
            }
        });
        if (stolen.length > 0) {
            this.logEvent('Diplomacy', `${winner.name} ransacked ${loser.name}'s treasury and seized: ${stolen.join(', ')}.`, [winner.id, loser.id], 7);
        } else {
            this.logEvent('Diplomacy', `${winner.name} found nothing but crumbs in ${loser.name}'s destitute treasury.`, [winner.id, loser.id], 4);
        }
    }

    // Adjust leader renown
    const wLeader = this.state.characters.find(c => c.id === winner.leaderId);
    if (wLeader) wLeader.renown += 200;
    
    const lLeader = this.state.characters.find(c => c.id === loser.leaderId);
    if (lLeader) lLeader.renown -= 100;
    
    // Occasional forced conversion of members
    const remainingLoserMembers = this.state.characters.filter(c => c.factionId === loser.id && c.status === 'Alive');
    remainingLoserMembers.forEach(m => {
        if (m.traits.includes('Lone Wolf')) {
            m.factionId = undefined;
            m.factionName = undefined;
            m.factionRole = 'None';
            m.history.push(`Left the ruins of ${loser.name} to walk the lone path again.`);
        } else if (Math.random() < 0.25) {
            m.factionId = winner.id;
            m.factionName = winner.name;
            m.factionRole = 'Disciple';
            m.history.push(`Absorbed into ${winner.name} following the great sect war.`);
        }
    });

    this.endWar(winner, loser);
    
    if (loser.strength < -100 || loser.prestige < -20 || (loser.membersCount <= 1 && Math.random() < 0.5)) {
        // Survival Relocation chance instead of dissolution
        if (Math.random() < 0.2) {
            this.relocateFaction(loser);
        } else {
            this.dissolveFaction(loser);
        }
    }
  }

  relocateFaction(f: Faction) {
    // Find a random unoccupied spot
    let attempts = 0;
    while (attempts < 50) {
      const rx = Math.floor(Math.random() * this.gridSize);
      const ry = Math.floor(Math.random() * this.gridSize);
      const key = `${rx},${ry}`;
      if (!this.state.tileInfluences[key]) {
        // Clear old influence
        Object.keys(this.state.tileInfluences).forEach(k => {
          if (this.state.tileInfluences[k] === f.id) delete this.state.tileInfluences[k];
        });
        // Move HQ and give starting tile
        f.hqPos = { x: rx, y: ry };
        this.state.tileInfluences[key] = f.id;
        f.strength = 150; // Survival boost
        f.prestige = 20;
        this.logEvent('Founding', `${f.name} has migrated to a distant land to rebuild its power!`, [f.id], 6);
        return;
      }
      attempts++;
    }
    // If no spot found, dissolution
    this.dissolveFaction(f);
  }

  getRelation(f1Id: string, f2Id: string) {
    const f1 = this.state.factions.find(f => f.id === f1Id);
    if (!f1) return null;
    let rel = f1.diplomaticRelations.find(r => r.targetFactionId === f2Id);
    if (!rel) {
        rel = { targetFactionId: f2Id, status: 'Neutral', reputation: 0 };
        f1.diplomaticRelations.push(rel);
    }
    return rel;
  }

  processDiplomacy() {
    this.state.factions.forEach(f => {
        const others = this.state.factions.filter(o => o.id !== f.id);
        if (others.length === 0) return;

        others.forEach(target => {
            const rel = this.getRelation(f.id, target.id);
            const targetRel = this.getRelation(target.id, f.id);
            if (!rel || !targetRel) return;

            // Natural drift towards 0
            rel.reputation *= 0.99;

            // Faction-wide karma impact on reputation
            const fMembers = this.state.characters.filter(c => c.factionId === f.id && c.status === 'Alive');
            const tMembers = this.state.characters.filter(c => c.factionId === target.id && c.status === 'Alive');
            
            const fKarma = fMembers.length > 0 ? fMembers.reduce((sum, c) => sum + c.karma, 0) / fMembers.length : 0;
            const tKarma = tMembers.length > 0 ? tMembers.reduce((sum, c) => sum + c.karma, 0) / tMembers.length : 0;
            
            // Righteous (karma > 10) vs Evil (karma < -10)
            if ((fKarma > 10 && tKarma < -10) || (fKarma < -10 && tKarma > 10)) {
                rel.reputation -= 0.5; 
            } else if ((fKarma > 10 && tKarma > 10) || (fKarma < -10 && tKarma < -10)) {
                rel.reputation += 0.2; // Affinity between like-minded factions
            }
            
            // Ideology based friction
            if (f.ideology !== target.ideology && f.ideology !== 'Neutral' && target.ideology !== 'Neutral') {
                rel.reputation -= 1.0; // Even stronger ideological decay
                if (rel.status === 'Allied' && rel.reputation < -20) {
                    rel.status = 'Neutral'; // Alliances break under ideological pressure
                    targetRel.status = 'Neutral';
                    this.logEvent('Diplomacy', `The alliance between ${f.name} and ${target.name} has collapsed due to irreconcilable ideological differences.`, [f.id, target.id], 6);
                }
            } else if (f.ideology === target.ideology && f.ideology !== 'Neutral') {
                rel.reputation += 0.2; // Stronger ideological affinity
            }

            // Sync statuses for mutual relations
            if (rel.status === 'Allied') targetRel.status = 'Allied';
            if (rel.status === 'Hostile') targetRel.status = 'Hostile';

            // Forced status by war
            if (f.atWarWith === target.id) {
                rel.reputation -= 2;
                rel.status = 'Hostile';
                targetRel.status = 'Hostile';
            }

            // Random diplomatic attempts
            if (Math.random() < 0.05) {
                this.performDiplomaticAction(f, target, rel, targetRel);
            }
        });
    });
  }

  processTradeRoutes() {
    this.state.factions.forEach(f => {
        // Find allies
        const allies = f.diplomaticRelations
            .filter(r => r.status === 'Allied')
            .map(r => this.state.factions.find(fac => fac.id === r.targetFactionId))
            .filter((fac): fac is Faction => fac !== undefined);
            
        if (allies.length === 0) return;

        // Get tiles controlled by this faction
        const myTilesStr = Object.keys(this.state.tileInfluences).filter(k => this.state.tileInfluences[k] === f.id);
        
        // Find resource-rich regions among controlled tiles
        const resourceRegions = myTilesStr
            .map(tileStr => {
                const [x, y] = tileStr.split(',').map(Number);
                return this.state.regions.find(r => r.coords.x === x && r.coords.y === y && r.resources && r.resources.length > 0);
            })
            .filter((r): r is Region => r !== undefined);

        if (resourceRegions.length === 0) return;

        allies.forEach(ally => {
            // 20% chance to send a caravan per ally per tick
            if (Math.random() < 0.2) {
                // Pick a random resource-rich region
                const region = resourceRegions[Math.floor(Math.random() * resourceRegions.length)];
                // Pick a random resource from that region
                const resource = region.resources[Math.floor(Math.random() * region.resources.length)];
                
                // Add the resource to the ally's inventory
                ally.inventory[resource] = (ally.inventory[resource] || 0) + (1 + Math.floor(Math.random() * 3));
                
                // Boost reputation slightly due to trade
                const rel = this.getRelation(f.id, ally.id);
                const targetRel = this.getRelation(ally.id, f.id);
                if (rel && targetRel) {
                    rel.reputation = Math.min(100, rel.reputation + 0.5);
                    targetRel.reputation = Math.min(100, targetRel.reputation + 0.5);
                }

                if (Math.random() < 0.05) { // Only log rarely to avoid spam
                    this.logEvent('Diplomacy', `A trade caravan from ${f.name} safely navigated through ${region.name} and delivered ${resource} to the capital of their ally, ${ally.name}.`, [f.id, ally.id], 3);
                }
            }
        });
    });
  }

  performDiplomaticAction(f: Faction, target: Faction, rel: any, targetRel: any) {
    const roll = Math.random();
    
    // Ideology alignment check
    const ideologiesMatch = f.ideology === target.ideology && f.ideology !== 'Neutral';
    const ideologiesClash = f.ideology !== target.ideology && f.ideology !== 'Neutral' && target.ideology !== 'Neutral';

    if (roll < 0.2 && rel.status !== 'Allied' && f.atWarWith !== target.id) {
        // Propose Alliance
        const allianceThreshold = ideologiesMatch ? 35 : 75; // Harder to ally
        const baseChance = ideologiesMatch ? 0.35 : ideologiesClash ? 0.005 : 0.08; // Much lower base chance

        if (rel.reputation > allianceThreshold && Math.random() < baseChance) {
            rel.status = 'Allied';
            targetRel.status = 'Allied';
            rel.reputation += 25;
            targetRel.reputation += 25;
            this.logEvent('Diplomacy', `${f.name} and ${target.name} have formed a Grand Alliance! Their shared path of ${f.ideology} cultivation binds them.`, [f.id, target.id], 7);
        }
    } else if (roll < 0.4) {
        // Offer Tribute
        if (f.strength > 300 && rel.reputation < 60) {
            const amt = 50 + Math.floor(Math.random() * 50);
            f.strength -= amt;
            target.strength += amt * 0.8;
            rel.reputation += ideologiesMatch ? 25 : 15;
            this.logEvent('Diplomacy', `${f.name} sent a caravan of treasures to ${target.name} as tribute, seeking to soothe relations.`, [f.id, target.id], 4);
        }
    } else if (roll < 0.7 && rel.status !== 'Hostile') {
        // Declare Rivalry
        const rivalryThreshold = ideologiesClash ? 10 : -30;
        const rivalryChance = ideologiesClash ? 0.6 : 0.2;

        if (rel.reputation < rivalryThreshold && Math.random() < rivalryChance) {
            rel.status = 'Hostile';
            targetRel.status = 'Hostile';
            rel.reputation -= 20;
            targetRel.reputation -= 20;
            this.logEvent('Diplomacy', `${f.name} has declared ${target.name} as their mortal enemy! The clash between ${f.ideology} and ${target.ideology} ways is irreconcilable.`, [f.id, target.id], 6);
        }
    } else if (roll < 0.8 && rel.status === 'Allied') {
        // Betrayal / Break Alliance
        const betrayalChance = ideologiesClash ? 0.3 : 0.05;
        if (rel.reputation < 0 || Math.random() < betrayalChance) {
            rel.status = 'Neutral';
            targetRel.status = 'Neutral';
            rel.reputation -= 40;
            this.logEvent('Diplomacy', `${f.name} has broken their alliance with ${target.name}! The heavens weep at such perfidy.`, [f.id, target.id], 7);
        }
    }
  }

  processRelationships() {
    const alive = (this._aliveChars || this.state.characters.filter(c => c.status === 'Alive')).filter(c => c.race !== 'Outer God');
    alive.forEach(char => {
      // Small chance to form/update relationship
      if (Math.random() < 0.05) {
        if (alive.length <= 1) return;
        let randomIndex = Math.floor(Math.random() * alive.length);
        let target = alive[randomIndex];
        
        // Prevent matching self
        if (target.id === char.id) {
            randomIndex = (randomIndex + 1) % alive.length;
            target = alive[randomIndex];
        }
        if (target.id === char.id) return;
        
        let existingRel = char.relationships.find(r => r.targetId === target.id);
        if (existingRel) {
            // Update favor
            if (char.factionId === target.factionId && char.factionId) {
                existingRel.favor += 5;
            } else if (char.factionId && target.factionId && this.state.factions.find(f => f.id === char.factionId)?.atWarWith === target.factionId) {
                existingRel.favor -= 15;
            } else {
                existingRel.favor += (Math.random() - 0.5) * 10;
            }
            
            // Type evolution
            if (existingRel.type !== 'Master' && existingRel.type !== 'Disciple') {
                if (existingRel.favor > 70) existingRel.type = 'Friend';
                else if (existingRel.favor < -70) existingRel.type = 'Nemesis';
                else if (existingRel.favor < -30) existingRel.type = 'Rival';
                else existingRel.type = 'Acquaintance'; 
            }

            // Social Sharing (Master -> Disciple, Friend <-> Friend)
            if (Math.random() < 0.2) {
                if (existingRel.type === 'Master' && target.techniques && target.techniques.length > 0) {
                    // Target is Master of Char
                    const tech = target.techniques[Math.floor(Math.random() * target.techniques.length)];
                    if (!char.techniques || !char.techniques.some(t => t.id === tech.id)) {
                        if (!char.techniques) char.techniques = [];
                        char.techniques.push(tech);
                        this.logEvent('Other', `${target.name} has passed down the secrets of [${tech.name}] to their disciple ${char.name}.`, [target.id, char.id], 3, 'Micro');
                        char.history.push(`Learned [${tech.name}] from Master ${target.name}.`);
                    }
                } else if (existingRel.type === 'Disciple' && char.techniques && char.techniques.length > 0) {
                    // Target is Disciple of Char
                    const tech = char.techniques[Math.floor(Math.random() * char.techniques.length)];
                    if (!target.techniques || !target.techniques.some(t => t.id === tech.id)) {
                        if (!target.techniques) target.techniques = [];
                        target.techniques.push(tech);
                        this.logEvent('Other', `${char.name} has passed down the secrets of [${tech.name}] to their disciple ${target.name}.`, [char.id, target.id], 3, 'Micro');
                        target.history.push(`Learned [${tech.name}] from Master ${char.name}.`);
                    }
                } else if (existingRel.type === 'Friend' && char.techniques && char.techniques.length > 0 && target.techniques && target.techniques.length > 0) {
                    // Exchange
                    const myTech = char.techniques[Math.floor(Math.random() * char.techniques.length)];
                    const theirTech = target.techniques[Math.floor(Math.random() * target.techniques.length)];
                    
                    let shared = false;
                    if (!target.techniques || !target.techniques.some(t => t.id === myTech.id)) {
                        if (!target.techniques) target.techniques = [];
                        target.techniques.push(myTech);
                        target.history.push(`Learned [${myTech.name}] from their friend ${char.name}.`);
                        shared = true;
                    }
                    if (!char.techniques || !char.techniques.some(t => t.id === theirTech.id)) {
                        if (!char.techniques) char.techniques = [];
                        char.techniques.push(theirTech);
                        char.history.push(`Learned [${theirTech.name}] from their friend ${target.name}.`);
                        shared = true;
                    }
                    if (shared) {
                        this.logEvent('Other', `${char.name} and ${target.name} shared insights on martial arts, broadening their horizons.`, [char.id, target.id], 2, 'Micro');
                    }
                } else if (char.factionId === target.factionId && char.factionId && existingRel.favor > 40) {
                    // Sect mates sharing
                    const myTech = (char.techniques && char.techniques.length > 0) ? char.techniques[Math.floor(Math.random() * char.techniques.length)] : null;
                    const theirTech = (target.techniques && target.techniques.length > 0) ? target.techniques[Math.floor(Math.random() * target.techniques.length)] : null;
                    
                    let shared = false;
                    if (myTech && (!target.techniques || !target.techniques.some(t => t.id === myTech.id))) {
                        if (!target.techniques) target.techniques = [];
                        target.techniques.push(myTech);
                        target.history.push(`Learned [${myTech.name}] from their fellow disciple ${char.name}.`);
                        shared = true;
                    }
                    if (theirTech && (!char.techniques || !char.techniques.some(t => t.id === theirTech.id))) {
                        if (!char.techniques) char.techniques = [];
                        char.techniques.push(theirTech);
                        char.history.push(`Learned [${theirTech.name}] from their fellow disciple ${target.name}.`);
                        shared = true;
                    }
                    if (shared) {
                        this.logEvent('Other', `Fellow sect members ${char.name} and ${target.name} exchanged pointers on their techniques.`, [char.id, target.id], 2, 'Micro');
                    }
                }
            }
        } else {
            // New relationship
            let type: any = 'Acquaintance';
            let favor = (Math.random() - 0.5) * 15;

            if (char.factionId === target.factionId && char.factionId) {
                favor += 15; // Lower faction bonus
                const charIdx = RealmHierarchy.indexOf(char.realm);
                const targetIdx = RealmHierarchy.indexOf(target.realm);
                if (charIdx > targetIdx + 1 && Math.random() < 0.15) {
                     type = 'Master';
                     this.addRelationship(target, char.id, 'Disciple', favor + 30);
                } else if (favor > 20) {
                    type = 'Friend';
                }
            } else if (char.factionId && target.factionId) {
                const f1 = this.state.factions.find(f => f.id === char.factionId);
                const f2 = this.state.factions.find(f => f.id === target.factionId);
                if (f1 && f2) {
                    if (f1.atWarWith === f2.id) {
                        favor -= 50;
                        type = 'Rival';
                    } else if (f1.ideology !== f2.ideology && f1.ideology !== 'Neutral' && f2.ideology !== 'Neutral') {
                        favor -= 15; // Ideological friction for characters too
                    }
                }
            }

            this.addRelationship(char, target.id, type, favor);
            // Mutual discovery
            this.addRelationship(target, char.id, type === 'Master' ? 'Disciple' : type === 'Disciple' ? 'Master' : type, favor);
        }
      }
    });

    // Cleanup dead relationships from active view? Or keep for history.
    // We'll keep them but UI will handle filtering based on 'Alive' status if needed.
  }

  addRelationship(char: Character, targetId: string, type: any, favor: number) {
    if (!char.relationships.find(r => r.targetId === targetId)) {
        char.relationships.push({ targetId, type, favor });
    }
  }

  attemptBreakthrough(char: Character) {
    const currentIdx = RealmHierarchy.indexOf(char.realm);
    if (currentIdx === RealmHierarchy.length - 1) {
        // They are already in the final realm
        this.ascend(char);
        return;
    }

    const nextRealm = RealmHierarchy[currentIdx + 1];
    
    // Bottleneck System: Cultivators need enough worldly experience to breakthrough major realms
    // Only apply bottlenecks starting from Dao Seeking realm (index 6)
    const requiredBattles = currentIdx >= 6 ? currentIdx * 2 : 0;
    const requiredQuests = currentIdx >= 6 ? Math.floor(currentIdx / 2) : 0;
    
    if (char.battlesWon < requiredBattles || char.questsCompleted < requiredQuests) {
        char.cultivationProgress = Math.min(char.cultivationProgress, char.requiredProgress * 0.99); // Stuck at the peak
        const isBottlenecked = char.battlesWon < requiredBattles || char.questsCompleted < requiredQuests;
        if (isBottlenecked && Math.random() < 0.05) {
            this.logEvent('Other', `${char.name} is facing a bottleneck at the peak of ${char.realm}. They feel their foundation is too shallow.`, [char.id], 3, 'Micro');
            char.history.push(`Facing a cultivation bottleneck at the peak of ${char.realm}.`);
        }
        if (isBottlenecked) return;
    }

    // Success chance based on talent, luck, and some randomness
    const successChance = 0.35 + (char.talent * 0.04) + (char.luck * 0.02);
    
    if (Math.random() < successChance) {
      char.realm = nextRealm;
      char.minorRealm = 1;
      
      // Major stat gains
      char.strength += 15 + Math.random() * 15;
      char.defense += 15 + Math.random() * 15;
      char.speed += 5 + Math.random() * 10;
      char.intelligence += 5 + Math.random() * 5;
      char.maxHealth += 100;
      char.health = char.maxHealth;

      char.cultivationProgress = 0; 
      
      // Update required progress for next major realm
      char.requiredProgress = this.calculateRequiredProgress(char.realm, char.minorRealm);

      // If this was the breakthrough to Godhood, ascend!
      if (char.realm === Realm.Godhood) {
          this.ascend(char);
          return;
      }

      // Life extension
      char.maxAge += (currentIdx + 1) * 100;
      char.history.push(`Broke through to ${nextRealm}`);
      this.logEvent('Breakthrough', `${char.name} broke through to ${nextRealm}!`, [char.id], 7);
    } else {
      // Failure penalties
      char.cultivationProgress = char.requiredProgress * 0.75; // Set back
      char.karma -= 2;
      
      // Health penalty from shattered meridians (20% to 50% max health)
      const damage = Math.floor(char.maxHealth * (0.2 + Math.random() * 0.3));
      char.health -= damage;
      
      this.logEvent('Tribulation', `${char.name} failed to reach ${nextRealm}, suffering Qi deviation and severe internal injuries.`, [char.id], 4);
      
      if (char.health <= 0) {
          this.die(char, 'Shattered Meridians (Failed Breakthrough)');
          return;
      }

      // Critical failure (Heart Demon Backlash)
      // Chance reduced, and mitigated by intelligence/luck
      const deathChance = 0.03 / (1 + (char.intelligence * 0.1) + (char.luck * 0.1));
      if (Math.random() < deathChance) {
        this.die(char, 'Heart Demon Backlash');
      }
    }
  }

  ascend(char: Character) {
    char.status = 'Ascended';
    char.deathYear = this.state.year;
    char.renown += 1000;
    this.logEvent('Breakthrough', `${char.name} has ascended to Godhood!`, [char.id], 10);
    
    // Vacate leadership upon ascension
    if (char.factionId) {
        const f = this.state.factions.find(fac => fac.id === char.factionId);
        if (f && f.leaderId === char.id) {
            f.leaderId = '';
            this.logEvent('Other', `${char.name} has left their position as leader of ${f.name} after ascending.`, [char.id, f.id], 7);
        }
    }

    this.createLegacy(char, "Ascension");
  }

  generateRandomWorldEvent() {
    const types: WorldEvent['type'][] = ['War', 'Discovery', 'Founding'];
    const type = types[Math.floor(Math.random() * types.length)];
    
    let description = '';
    let importance = 5;
    const involved: string[] = [];

    if (type === 'War') {
        const f1 = this.state.factions[0];
        const f2 = this.state.factions[1];
        description = `${f1.name} and ${f2.name} have declared war over a spirit vein!`;
        importance = 8;
        involved.push(f1.id, f2.id);
    } else if (type === 'Discovery') {
        description = `An ancient immortal cave has been unearthed in the Misty Mountains.`;
        importance = 6;
    } else if (type === 'Founding') {
        const name = 'New Wandering Sect';
        description = `A group of rogue cultivators founded the ${name}.`;
        importance = 4;
    }

    this.logEvent(type, description, involved, importance);
  }

  logEvent(
    type: WorldEvent['type'], 
    description: string, 
    involved: string[], 
    importance: number, 
    scale: EventScale = 'Micro',
    phase: EventPhase = 'Execution',
    overrides?: Partial<WorldEvent>
  ) {
    const event: WorldEvent = {
        id: `evt-${Date.now()}-${Math.random()}`,
        year: this.state.year,
        scale,
        phase,
        type,
        description,
        importance,
        involvedEntities: involved,
        consequences: [],
        tags: [],
        ...overrides
    };
    this.state.events.unshift(event);
    
    // Add to character and faction histories (optimized O(1) cache check first)
    involved.forEach(id => {
      const char = this._charMap?.get(id) || this.state.characters.find(c => c.id === id);
      if (char) {
        char.history.push(`${type}: ${description.substring(0, 50)}...`);
      }
      const faction = this.state.factions.find(f => f.id === id);
      if (faction) {
        if (!faction.historicalEvents) faction.historicalEvents = [];
        faction.historicalEvents.unshift(event);
        if (faction.historicalEvents.length > 50) faction.historicalEvents = faction.historicalEvents.slice(0, 50);
      }
    });

    return event;
  }

  // Get current state snapshot
  teleport(charId: string, x: number, y: number) {
    const char = this.state.characters.find(c => c.id === charId);
    if (char && char.status === 'Alive') {
      char.pos = { x, y };
      char.targetPos = { x, y };
      char.history.push("Touched by the Hand of Fate, they were plucked from one land and dropped into another.");
      this.logEvent('Discovery', `${char.name} has vanished and reappeared elsewhere in the realm!`, [char.id], 5);
    }
  }

  bestowQi(charId: string) {
    const char = this.state.characters.find(c => c.id === charId);
    if (char && char.status === 'Alive') {
      char.cultivationProgress = char.requiredProgress;
      char.history.push("A mysterious infusion of primordial Qi has surged through their meridians.");
      this.logEvent('Breakthrough', `A divine light descended upon ${char.name}, granting them immense power!`, [char.id], 7);
    }
  }

  heal(charId: string) {
    const char = this.state.characters.find(c => c.id === charId);
    if (char && char.status === 'Alive') {
      char.age = Math.max(1, char.age - 50);
      char.maxAge += 100;
      char.history.push("Consumed a legendary Life-Extending Pill, restoring their vitality.");
      this.logEvent('Breakthrough', `${char.name} has undergone a physical rebirth, extending their longevity significantly.`, [char.id], 6);
    }
  }

  curse(charId: string) {
    const char = this.state.characters.find(c => c.id === charId);
    if (char && char.status === 'Alive') {
      char.luck = Math.max(-100, char.luck - 50);
      char.karma -= 20;
      char.history.push("Cursed by an ancient baleful spirit, their fortune has withered.");
      this.logEvent('Tribulation', `A dark cloud looms over ${char.name}... misfortune followed them like a shadow.`, [char.id], 6);
    }
  }

  bestowProphecy(charId: string) {
    const char = this.state.characters.find(c => c.id === charId);
    if (char && char.status === 'Alive') {
      const titles = [
        "One who will shatter heaven",
        "Calamity of Ten Thousand Souls",
        "The Chosen of the Primordial Dao",
        "Bringer of the Endless Night",
        "Heir to the Fallen Era",
        "The Weeping Star",
        "Harbinger of the Void",
        "The Lotus that Blooms in Fire",
        "Devourer of Realms",
        "Lord of all Endings",
        "Son of Chaos",
        "Weaver of Fate",
        "Devil of Horizon"
      ];
      const title = titles[Math.floor(Math.random() * titles.length)];
      if (!char.prophecies) char.prophecies = [];
      char.prophecies.push({
        title,
        description: "The Heavenly Dao has woven this mighty destiny into their existence.",
        isFulfilled: false,
        dateGiven: this.state.year
      });
      char.renown += 1000;
      char.history.push(`Received the prophecy: "${title}".`);
      this.logEvent('Legend', `The Heavens have spoken! ${char.name} has been branded with the destiny: "${title}".`, [char.id], 9);
    }
  }

  renameCharacter(charId: string, newName: string) {
    const char = this.state.characters.find(c => c.id === charId);
    if (char && newName.trim()) {
      char.name = newName.trim();
    }
  }

  renameFaction(factionId: string, newName: string) {
    const faction = this.state.factions.find(f => f.id === factionId);
    if (faction && newName.trim()) {
      faction.name = newName.trim();
    }
  }

  renameRegion(regionId: string, newName: string) {
    const region = this.state.regions.find(r => r.id === regionId);
    if (region && newName.trim()) {
      region.name = newName.trim();
    }
  }

  updateCharacterTraits(charId: string, traits: string[]) {
    const char = this.state.characters.find(c => c.id === charId);
    if (char) {
      char.traits = traits;
    }
  }

  updateCharacterPortrait(charId: string, url: string) {
    const char = this.state.characters.find(c => c.id === charId);
    if (char) {
      char.portraitUrl = url;
    }
  }

  updateFactionBanner(factionId: string, url: string) {
    const faction = this.state.factions.find(f => f.id === factionId);
    if (faction) {
      faction.bannerUrl = url;
      faction.isBannerGenerating = false;
    }
  }

  setFactionBannerGenerating(factionId: string, generating: boolean) {
    const faction = this.state.factions.find(f => f.id === factionId);
    if (faction) {
      faction.isBannerGenerating = generating;
    }
  }

  updateRegionLore(regionId: string, lore: string) {
    const region = this.state.regions.find(r => r.id === regionId);
    if (region) {
      region.lore = lore;
      region.isLoreGenerating = false;
    }
  }

  applySpiritVeinEffects() {
    // Reset QI boosts first or work off a base
    this.state.regions.forEach(r => {
      // Base Qi is already set in init, we don't want to compound it unless we have a 'baseQiDensity' field.
      // Since we don't, we'll assume the current qiDensity is the base.
      if (r.isSpiritVein) {
        r.qiDensity += 5.0; // Significant boost for the vein itself
      }
    });

    // Apply adjacent boosts
    this.state.regions.forEach(vein => {
      if (!vein.isSpiritVein) return;

      this.state.regions.forEach(target => {
        if (vein.id === target.id) return;

        const dist = Math.sqrt(
          Math.pow(vein.coords.x - target.coords.x, 2) + 
          Math.pow(vein.coords.y - target.coords.y, 2)
        );

        if (dist <= 2.5) { // Adjacent or very near
          target.qiDensity += 3.0 / (dist || 1);
        }
      });
    });
  }

  setRegionLoreGenerating(regionId: string, generating: boolean) {
    const region = this.state.regions.find(r => r.id === regionId);
    if (region) {
      region.isLoreGenerating = generating;
    }
  }

  updateEventLore(eventId: string, lore: string) {
    const event = this.state.events.find(e => e.id === eventId);
    if (event) {
      event.lore = lore;
      event.isLoreGenerating = false;
    }
  }

  setEventLoreGenerating(eventId: string, generating: boolean) {
    const event = this.state.events.find(e => e.id === eventId);
    if (event) {
      event.isLoreGenerating = generating;
    }
  }

  pendingEvents: { year: number, evt: Partial<WorldEvent> }[] = [];

  processEvents() {
    // 0. PROCESS PENDING QUEUED EVENTS
    this.pendingEvents = this.pendingEvents.filter(p => {
      if (p.year <= this.state.year) {
        this.logEvent(
          p.evt.type || 'Other', 
          p.evt.description || '', 
          p.evt.involvedEntities || [], 
          p.evt.importance || 5, 
          p.evt.scale, 
          p.evt.phase, 
          p.evt
        );
        return false;
      }
      return true;
    });

    // 1. RANDOM CHANCE TRIGGERS
    if (Math.random() < 0.05) {
      this.triggerRandomEvent();
    }

    // 1.5 APOCALYPSE CHECK (Very Rare Endgame Event)
    if (Math.random() < 0.001) {
      this.triggerApocalypseEvent();
    }

    // 2. STATE-BASED TRIGGERS
    this.checkStateTriggers();

    // 3. EVENT CHAINING
    // (Handled within individual trigger methods by calling them sequentially or setting nextEventId)
  }

  triggerRandomEvent() {
    const roll = Math.random();

    if (roll < 0.7) {
      this.triggerMicroEvent();
    } else if (roll < 0.95) {
      this.triggerMesoEvent();
    } else {
      this.triggerMacroEvent();
    }
  }

  triggerMicroEvent() {
    const alive = this.state.characters.filter(c => c.status === 'Alive' && c.race !== 'Outer God');
    if (alive.length === 0) return;
    const char = alive[Math.floor(Math.random() * alive.length)];

    const microTypes = ['Discovery', 'Duel', 'Insight'];
    const type = microTypes[Math.floor(Math.random() * microTypes.length)] as any;

    if (type === 'Discovery') {
      // Check for unclaimed legacies at current pos
      const availableLegacies = this.state.legacies.filter(l => !l.claimedById && l.location && Math.abs(l.location.x - char.pos.x) <= 1 && Math.abs(l.location.y - char.pos.y) <= 1);
      
      if (availableLegacies.length > 0 && Math.random() < 0.5) {
          const l = availableLegacies[0];
          l.claimedById = char.id;

          let transferText = '';
          if (l.techniqueId) {
             const tech = this.state.techniques?.find(t => t.id === l.techniqueId);
             const alreadyHas = char.techniques?.some(t => t.id === tech?.id);
             if (tech && !alreadyHas) {
                 if (!char.techniques) char.techniques = [];
                 char.techniques.push(tech);
                 transferText += ` They learned [${tech.name}].`;
             } else if (alreadyHas) {
                 transferText += ` They already knew [${tech?.name}].`;
             }
          }
          if (l.artifactId) {
             const art = this.state.artifacts?.find(a => a.id === l.artifactId);
             const alreadyHas = char.artifacts?.some(a => a.id === art?.id);
             if (art && !alreadyHas) {
                 if (!char.artifacts) char.artifacts = [];
                 char.artifacts.push(art);
                 transferText += ` They acquired [${art.name}].`;
             } else if (alreadyHas) {
                 transferText += ` They already possessed [${art?.name}].`;
             }
          }
          
          let additionalEffect = transferText;
          if (l.type === 'Martial Art') {
              additionalEffect += ' Their combat power surges significantly!';
              char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + (l.power / 100) * char.requiredProgress * 2);
          } else if (l.type === 'Artifact') {
              additionalEffect += ' Their luck and lifespan drastically increase!';
              char.luck += 5;
              char.maxAge += 50;
              char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + (l.power / 100) * char.requiredProgress);
          } else if (l.type === 'Inheritance') {
              const newTraits = ['Ambitious', 'Brave', 'Cunning', 'Persistent'];
              const potentialTrait = newTraits[Math.floor(Math.random() * newTraits.length)];
              if (!char.traits.includes(potentialTrait)) {
                  char.traits.push(potentialTrait);
                  additionalEffect += ` They gained the [${potentialTrait}] trait!`;
              } else {
                  char.talent += 3;
                  additionalEffect += ' Their talent has been fundamentally refined!';
              }
              char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + (l.power / 100) * char.requiredProgress);
          } else if (l.type === 'Divine Relic') {
              additionalEffect += ' A divine power washes over them, elevating their entire being!';
              char.strength += 1000;
              char.defense += 1000;
              char.speed += 1000;
              char.luck += 20;
              char.maxAge += 5000;
              char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + (l.power / 100) * char.requiredProgress * 10);
          } else if (l.type === 'Myth') {
              additionalEffect += ' They have uncovered a terrifying ancient secret, mutating their destiny!';
              char.karma -= 50;
              char.strength += 2000;
              char.defense += 2000;
              char.maxAge += 2000;
              char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + (l.power / 100) * char.requiredProgress * 5);
          } else {
              additionalEffect += ' Their foundation solidifies!';
              char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + (l.power / 100) * char.requiredProgress);
          }

          const sourceChar = this.state.characters.find(c => c.id === l.sourceCharacterId) || (this.state.deceasedArchive && this.state.deceasedArchive.find(c => c.id === l.sourceCharacterId));
          if (sourceChar && sourceChar.realm === 'Godhood') {
              additionalEffect += ' They have obtained a Godhood inheritance! Their body is bathed in divine light!';
              char.talent += 10;
              char.strength += 2000;
              char.defense += 2000;
              char.speed += 2000;
              char.luck += 50;
              char.maxAge += 10000;
              char.cultivationProgress = char.requiredProgress; // Instantly ready for next breakthrough
          }

          this.logEvent('Discovery', `${char.name} has inherited the ${l.type} of ${l.sourceCharacterName}!${additionalEffect}`, [char.id, l.sourceCharacterId], 6, 'Micro', 'Execution', { tags: ['Legacy'] });
          char.history.push(`Inherited the legacy of ${l.sourceCharacterName}.`);
          return;
      }

      // Tile-based artifacts/techniques (dropped by player)
      const tileTechId = this.state.tileInfluences[`tech-${char.pos.x},${char.pos.y}`];
      const tileArtId = this.state.tileInfluences[`art-${char.pos.x},${char.pos.y}`];

      if (tileTechId) {
          const tech = this.state.techniques.find(t => t.id === tileTechId);
          if (tech && !char.techniques?.some(t => t.id === tech.id)) {
              if (!char.techniques) char.techniques = [];
              char.techniques.push(tech);
              delete this.state.tileInfluences[`tech-${char.pos.x},${char.pos.y}`];
              this.logEvent('Discovery', `${char.name} found a lost manual: [${tech.name}]!`, [char.id], 5, 'Micro', 'Execution');
              char.history.push(`Found the lost manual [${tech.name}].`);
              return;
          }
      }

      if (tileArtId) {
          const art = this.state.artifacts.find(a => a.id === tileArtId);
          if (art && !char.artifacts?.some(a => a.id === art.id)) {
              if (!char.artifacts) char.artifacts = [];
              char.artifacts.push(art);
              delete this.state.tileInfluences[`art-${char.pos.x},${char.pos.y}`];
              this.logEvent('Discovery', `${char.name} discovered a hidden treasure: [${art.name}]!`, [char.id], 5, 'Micro', 'Execution');
              char.history.push(`Discovered the artifact [${art.name}].`);
              return;
          }
      }

      const items = ['Ancient Script', 'Spirit Herb', 'Damaged Artifact', 'Mysterious Pill'];
      const item = items[Math.floor(Math.random() * items.length)];
      this.logEvent('Discovery', `${char.name} discovered a ${item} while exploring.`, [char.id], 3, 'Micro');
      char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + 20);

      // Delayed Chain: Multiple factions detect it -> Conflict
      if (Math.random() < 0.3 && char.factionId) {
        this.pendingEvents.push({
          year: this.state.year + 2,
          evt: {
            type: 'Conflict',
            scale: 'Meso',
            phase: 'Trigger',
            description: `Rumors of the ${item} found by ${char.name} have reached rival ears.`,
            involvedEntities: [char.id, char.factionId],
            importance: 6
          }
        });
      }
    } else if (type === 'Duel') {
      const others = alive.filter(o => o.id !== char.id && o.pos.x === char.pos.x && o.pos.y === char.pos.y);
      if (others.length > 0) {
        const opponent = others[0];
        this.logEvent('Duel', `${char.name} and ${opponent.name} engaged in a friendly spar.`, [char.id, opponent.id], 2, 'Micro');
        this.resolveDuel(char, opponent);
      }
    } else if (type === 'Insight') {
      this.logEvent('Other', `${char.name} had a sudden moment of Zen, gaining deep insight into the Dao.`, [char.id], 4, 'Micro');
      char.talent += 0.2;
    }
  }

  triggerMesoEvent() {
    if (this.state.factions.length < 2) return;
    const f1 = this.state.factions[Math.floor(Math.random() * this.state.factions.length)];
    const availableF2 = this.state.factions.filter(f => f.id !== f1.id);
    const f2 = availableF2[Math.floor(Math.random() * availableF2.length)];

    const mesoTypes = ['Conflict', 'Alliance', 'Border Dispute'];
    const type = mesoTypes[Math.floor(Math.random() * mesoTypes.length)] as any;

    if (type === 'Conflict') {
      this.logEvent('Conflict', `Tensions flare between ${f1.name} and ${f2.name} over spirit mineral rights.`, [f1.id, f2.id], 6, 'Meso', 'Trigger');
      const rel = this.getRelation(f1.id, f2.id);
      if (rel) rel.reputation -= 15;
    } else if (type === 'Alliance') {
      this.logEvent('Alliance', `${f1.name} and ${f2.name} hold a joint cultivation ceremony.`, [f1.id, f2.id], 5, 'Meso', 'Execution');
      const rel = this.getRelation(f1.id, f2.id);
      if (rel) rel.reputation += 10;
    }
  }

  triggerMacroEvent() {
    const macroTypes = ['Catastrophe', 'EraShift', 'GreatWar'];
    const type = macroTypes[Math.floor(Math.random() * macroTypes.length)] as any;

    if (type === 'EraShift') {
      const eras = ['Era of Rebirth', 'Era of Chaos', 'Eternal Night', 'Golden Age of Immortals'];
      const nextEra = eras[Math.floor(Math.random() * eras.length)];
      if (nextEra !== this.state.era) {
        this.state.era = nextEra;
        this.logEvent('EraShift', `A massive shift in the world's Qi signals the start of the ${nextEra}.`, [], 10, 'Macro');
      }
    } else if (type === 'Catastrophe') {
      this.logEvent('Catastrophe', `A spatial crack appeared, leaking chaotic energy into the world!`, [], 9, 'Macro');
      this.state.spiritQi *= 0.5;
    }
  }

  triggerApocalypseEvent() {
    const apocalypses = [
      'Heavenly Collapse',
      'Dao Corruption',
      'Outer Gods Invading',
      'Spirit Vein Extinction',
      'Era-Ending Tribulation'
    ];
    const type = apocalypses[Math.floor(Math.random() * apocalypses.length)];
    
    let description = '';
    
    if (type === 'Heavenly Collapse') {
      description = "The firmament shatters! The Heavenly Dao collapses, raining shards of broken laws upon the mortal realm.";
      this.state.era = "Age of Ruin";
      this.state.spiritQi *= 0.5;
      this.state.characters.forEach(char => {
        if (char.status === 'Alive') {
          char.maxHealth *= 0.7;
          char.health = Math.min(char.health, char.maxHealth);
          if (Math.random() < 0.2) {
            this.die(char, "Crushed by the Heavenly Collapse");
          } else {
            char.history.push("Survived the Heavenly Collapse, though heavily wounded.");
          }
        }
      });
    } else if (type === 'Dao Corruption') {
      description = "An insidious rot spreads through the foundational principles of reality. The Dao itself is corrupted!";
      this.state.era = "Era of the Tainted Path";
      const dao = this.state.daos[Math.floor(Math.random() * this.state.daos.length)];
      if (dao) {
        dao.isCorrupted = true;
        dao.corruptionRecoveryYear = this.state.year + 500;
        description += ` The ${dao.name} has been severely affected.`;
        dao.experts.forEach(exId => {
          const char = this.state.characters.find(c => c.id === exId);
          if (char && char.status === 'Alive') {
            char.karma -= 50;
            char.health *= 0.5;
            char.history.push("Suffered severe backlash from the Dao Corruption.");
            if (char.health < 1) this.die(char, "Corrupted Dao Backlash");
          }
        });
      }
    } else if (type === 'Outer Gods Invading') {
      description = "Tears in the void open as unfathomable cosmic entities descend. The Outer Gods begin their harvest!";
      this.state.era = "Invasion Era";
      
      const godNames = ["Y'Golonac", "Azathoth's Shadow", "The Crawling Chaos", "Sovereign of the Deep", "The Unblinking Eye", "Void Walker", "The Fifth King, King of Mischief"];
      const numGods = 2 + Math.floor(Math.random() * 3); // 2 to 4 Outer Gods
      
      for (let i = 0; i < numGods; i++) {
        const godName = godNames[Math.floor(Math.random() * godNames.length)] + " " + Math.floor(Math.random() * 1000);
        const outerGod: Character = {
          id: `god-${Date.now()}-${i}`,
          name: godName,
          race: 'Outer God',
          realm: Realm.Godhood,
          cultivationProgress: 0,
          requiredProgress: 99999999,
          health: 500000,
          maxHealth: 500000,
          strength: 50000 + Math.random() * 50000,
          speed: 10000,
          defense: 50000,
          intelligence: 100,
          talent: 10,
          luck: 10,
          karma: -100,
          renown: 50000,
          age: 999999,
          maxAge: 9999999,
          status: 'Alive',
          minorRealm: 10,
          battlesWon: 0,
          questsCompleted: 0,
          history: ["Descended into the mortal realm to reap the harvest."],
          relationships: [],
          traits: ["Unfathomable", "Cosmic Horror", "Indestructible"],
          techniques: [],
          artifacts: [],
          quests: [],
          pos: { x: Math.floor(Math.random() * this.gridSize), y: Math.floor(Math.random() * this.gridSize) },
          inventory: {},
          departureYear: this.state.year + 12 + Math.floor(Math.random() * 9)
        };
        this.state.characters.push(outerGod);
      }
    } else if (type === 'Spirit Vein Extinction') {
      description = "The world's spiritual core suddenly goes dormant. The Spirit Veins run dry, plunging the world into a Qi drought!";
      this.state.era = "Age of Mortals";
      this.state.spiritQi = Math.max(1, this.state.spiritQi * 0.1);
      this.state.characters.forEach(char => {
        if (char.status === 'Alive') {
           char.speed *= 0.5;
           char.strength *= 0.8;
           char.history.push("Their power waned as the world's Spirit Qi dried up.");
        }
      });
    } else if (type === 'Era-Ending Tribulation') {
      description = "The cycle completes. A Tribulation meant to purge the world covers the skies in apocalyptic lightning!";
      this.state.era = "Era of Rebirth";
      this.state.characters.forEach(char => {
        if (char.status === 'Alive') {
          if (Math.random() < 0.4) {
            this.die(char, "Incinerated by the Era-Ending Tribulation");
          } else {
            char.history.push("Endured the Era-Ending Tribulation, tempering their body and soul to new heights.");
            char.maxHealth *= 1.5;
            char.health = char.maxHealth;
            char.defense *= 1.5;
          }
        }
      });
    }

    this.logEvent('Catastrophe', description, [], 10, 'Macro');
  }

  checkStateTriggers() {
    // Stat thresholds
    this.state.characters.forEach(char => {
      if (char.status !== 'Alive') return;

      // Greed trigger for traits
      if (char.traits.includes('Greedy') && Math.random() < 0.005) {
        this.logEvent('Discovery', `${char.name}'s greed led them to a hidden treasure... but at a cost.`, [char.id], 4, 'Micro');
        char.luck -= 1;
        char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + (char.requiredProgress * 0.15));
      }

      // Revenge/Relation trigger
      char.relationships.forEach(rel => {
        if (rel.type === 'Nemesis' && Math.random() < 0.001) {
           const target = this.state.characters.find(c => c.id === rel.targetId);
           if (target && target.status === 'Alive') {
              this.logEvent('Conflict', `${char.name} has launched a surprise ambush on their nemesis, ${target.name}!`, [char.id, target.id], 7, 'Meso', 'Trigger');
              // Chain to immediate dual
              this.resolveDuel(char, target);
           }
        }
      });
    });

    // Faction triggers
    this.state.factions.forEach(f => {
      if (f.strength > 1000 && Math.random() < 0.01) {
        this.logEvent('Other', `${f.name} has reached a peak of influence, attracting many new disciples.`, [f.id], 7, 'Meso');
        f.prestige += 50;
      }
    });
  }

  processQuests() {
    this.state.characters.forEach(char => {
      if (char.status !== 'Alive' || char.race === 'Outer God') return;

      if (!char.currentQuest) {
        if (Math.random() < 0.02) {
          const types: ('FindItem' | 'DefeatRival' | 'ReachRealm' | 'SlayBeast')[] = ['FindItem', 'DefeatRival', 'ReachRealm', 'SlayBeast'];
          const type = types[Math.floor(Math.random() * types.length)];
          const id = `quest-${Date.now()}-${Math.floor(Math.random()*1000)}`;
          let description = '';
          let target = '';
          let rewardRenown = 10;
          
          if (type === 'FindItem') {
            const items = ['Blood Lotus', 'Heavenly Crystal', 'Ancient Scroll', 'Demon Core'];
            target = items[Math.floor(Math.random() * items.length)];
            description = `Find the mystical ${target}`;
            rewardRenown = 15;
          } else if (type === 'DefeatRival') {
            const rivalIds = char.relationships
              .filter(r => r.type === 'Rival' || r.type === 'Nemesis')
              .map(r => r.targetId);
            const potentialRivals = this.state.characters.filter(c => c.status === 'Alive' && rivalIds.includes(c.id));
            
            if (potentialRivals.length > 0) {
              const rival = potentialRivals[Math.floor(Math.random() * potentialRivals.length)];
              target = rival.id;
              description = `Defeat ${rival.name} to prove your strength`;
              rewardRenown = 25;
            } else {
               return; 
            }
          } else if (type === 'ReachRealm') {
            const currentIdx = RealmHierarchy.indexOf(char.realm);
            if (currentIdx < RealmHierarchy.length - 1 && char.cultivationProgress / char.requiredProgress < 0.99) {
              const targetRealm = RealmHierarchy[currentIdx + 1];
              target = targetRealm;
              description = `Break through to the ${targetRealm} realm`;
              rewardRenown = 50;
            } else {
               return; 
            }
          } else if (type === 'SlayBeast') {
            target = 'Spirit Beast';
            description = `Slay a ravaging Spirit Beast in the wilderness`;
            rewardRenown = 20;
          }

          char.currentQuest = { id, type, description, target, status: 'Active', rewardRenown };
        }
      } else {
         const q = char.currentQuest;
         let complete = false;
         
         if (q.type === 'FindItem') {
           if (Math.random() < 0.02) complete = true;
         } else if (q.type === 'DefeatRival') {
           const rival = this.state.characters.find(c => c.id === q.target);
           if (!rival || rival.status !== 'Alive') {
             complete = true; 
           } else if (char.pos.x === rival.pos.x && char.pos.y === rival.pos.y) {
              if (this.getCharacterTotalPower(char) > this.getCharacterTotalPower(rival) * 0.8 && Math.random() < 0.1) {
                 complete = true;
                this.logEvent('Duel', `${char.name} defeated their rival ${rival.name} to complete a quest!`, [char.id, rival.id], 4);
             }
           }
         } else if (q.type === 'ReachRealm') {
            if (RealmHierarchy.indexOf(char.realm) >= RealmHierarchy.indexOf(q.target as Realm)) {
              complete = true;
            }
         } else if (q.type === 'SlayBeast') {
            if (Math.random() < 0.01 + (this.getCharacterTotalPower(char) / 10000)) complete = true;
         }

         if (complete) {
            q.status = 'Completed';
            char.renown += q.rewardRenown;
            char.questsCompleted++;
            char.history.push(`Completed Quest: ${q.description}`);
            if (!char.quests) char.quests = [];
            char.quests.push({...q});
            if (char.quests.length > 10) char.quests = char.quests.slice(char.quests.length - 10);
            char.currentQuest = undefined;
         } else {
            if (Math.random() < 0.005) {
               q.status = 'Failed';
               char.renown -= Math.floor(q.rewardRenown / 2); // Failing decreases renown
               char.history.push(`Failed Quest: ${q.description}`);
               if (!char.quests) char.quests = [];
               char.quests.push({...q});
               if (char.quests.length > 10) char.quests = char.quests.slice(char.quests.length - 10);
               char.currentQuest = undefined;
            }
         }
      }
    });
  }

  processDaoCultivation() {
    // Check Dao Corruption recovery
    if (this.state.daos) {
        this.state.daos.forEach(dao => {
            if (dao.isCorrupted && dao.corruptionRecoveryYear && this.state.year >= dao.corruptionRecoveryYear) {
                dao.isCorrupted = false;
                dao.corruptionRecoveryYear = undefined;
                this.logEvent('Discovery', `The corruption within the ${dao.name} has finally been cleansed, restoring balance to the laws of reality.`, [], 8, 'Macro');
            }
        });
    }

    // Only Dao Seeking and above can touch the Dao
    const eligibleChars = this.state.characters.filter(c => 
        c.status === 'Alive' && 
        c.race !== 'Outer God' &&
        (c.realm === Realm.DaoSeeking || c.realm === Realm.ImmortalAscension || c.realm === Realm.Godhood)
    );

    eligibleChars.forEach(char => {
        if (!char.dao) {
            // Try to comprehend a Dao
            if (Math.random() < char.talent * char.luck * 0.001) {
                // Pick a random Dao
                const daos = this.state.daos;
                if (!daos || daos.length === 0) return;
                const chosenDao = daos[Math.floor(Math.random() * daos.length)];
                
                // Cleanup dead experts from the slot
                const deadExperts = chosenDao.experts.filter(id => {
                    const ex = this.state.characters.find(c => c.id === id);
                    return !ex || ex.status !== 'Alive';
                });
                
                if (deadExperts.length > 0) {
                    chosenDao.experts = chosenDao.experts.filter(id => !deadExperts.includes(id));
                }

                // Check slots (max 3 experts per Dao)
                if (chosenDao.experts.length < 3) {
                    chosenDao.experts.push(char.id);
                    char.dao = chosenDao.name;
                    char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + char.requiredProgress * 0.5); // Big boost
                    char.maxAge += 500; // Dao life extension
                    char.renown += 200;
                    this.logEvent('Breakthrough', `${char.name} has comprehended the ${chosenDao.name}!`, [char.id], 8);
                } else {
                    // Try to challenge the weakest expert for their slot
                    // Find weakest expert in this dao
                    const experts = this.state.characters.filter(c => chosenDao.experts.includes(c.id) && c.status === 'Alive');
                    
                    // Duel the weakest
                    if (experts.length > 0) {
                        const weakest = experts.reduce((prev, curr) => this.getCharacterTotalPower(prev) < this.getCharacterTotalPower(curr) ? prev : curr);
                        // Duel!
                        if (this.getCharacterTotalPower(char) > this.getCharacterTotalPower(weakest)) {
                            // Win!
                            chosenDao.experts = chosenDao.experts.filter(id => id !== weakest.id);
                            chosenDao.experts.push(char.id);
                            char.dao = chosenDao.name;
                            weakest.dao = undefined;
                            
                            // Repercussions
                            weakest.cultivationProgress = Math.max(10, weakest.cultivationProgress - weakest.requiredProgress * 0.2);
                            this.logEvent('Duel', `${char.name} shattered ${weakest.name}'s understanding of the ${chosenDao.name} and usurped their position in the Dao!`, [char.id, weakest.id], 9);
                            this.addRelationship(char, weakest.id, 'Nemesis', -80);
                        } else {
                            // Lose
                            char.cultivationProgress = Math.max(10, char.cultivationProgress - char.requiredProgress * 0.1); // Backlash
                            this.logEvent('Duel', `${char.name} attempted to covet the ${chosenDao.name} from ${weakest.name} but suffered a Dao backlash!`, [char.id, weakest.id], 7);
                        }
                    }
                }
            }
        } else {
            // If they have a dao, they gain extra passive cultivation progress (increased by ~33% from previous)
            char.cultivationProgress = Math.min(char.requiredProgress, char.cultivationProgress + 0.5 * char.talent);
        }
    });
    
    // Update grandmaster and cleanup for each dao
    this.state.daos.forEach(dao => {
        let maxPower = -1;
        let gm: string | undefined = undefined;
        
        // Remove dead/ascended experts from active slots
        dao.experts = dao.experts.filter(id => {
            const exp = this.state.characters.find(c => c.id === id);
            return exp && exp.status === 'Alive';
        });

        dao.experts.forEach(id => {
            const exp = this.state.characters.find(c => c.id === id);
            if (exp) {
                const p = this.getCharacterTotalPower(exp);
                if (p > maxPower) {
                    maxPower = p;
                    gm = id;
                }
            }
        });
        dao.grandmaster = gm;
    });
  }

  processInventions() {
    // Only cultivators in Nascent Soul and above can create things
    const eligibleChars = this.state.characters.filter(c => 
        c.status === 'Alive' && 
        c.race !== 'Outer God' &&
        RealmHierarchy.indexOf(c.realm) >= 4 // Nascent Soul and above
    );

    eligibleChars.forEach(char => {
        const realmIdx = RealmHierarchy.indexOf(char.realm);

        // Techniques: Dao Seeking and above (index 6)
        if (realmIdx >= 6 && (!char.techniques || char.techniques.length < 5)) {
            // High intelligence helps with techniques (cap at 2% per year)
            const techChance = Math.min(0.02, (char.intelligence * 0.00005) + (char.talent * 0.0001));
            if (Math.random() < techChance) {
                this.inventTechnique(char);
            }
        }

        // Artifacts: Nascent Soul and above (index 4)
        if (realmIdx >= 4 && (!char.artifacts || char.artifacts.length < 5)) {
            // High luck/strength helps with artifacts (cap at 2% per year)
            const artChance = Math.min(0.02, (char.luck * 0.0002) + (char.strength * 0.00001));
            if (Math.random() < artChance) {
                this.forgeArtifact(char);
            }
        }
    });
  }

  processAlchemy() {
    this.state.characters.forEach(char => {
      if (char.status !== 'Alive' || char.race === 'Outer God') return;
      
      const charRealmIdx = RealmHierarchy.indexOf(char.realm);

      // Alchemy chance based on intelligence
      const alchemyChance = 0.05 + (char.intelligence / 200); 
      if (Math.random() >= alchemyChance) return;

      // Find formulas character can create
      let availableFormulas = this.state.alchemyFormulas.filter(f => {
        const formulaRealmIdx = RealmHierarchy.indexOf(f.requiredRealm);
        if (charRealmIdx < formulaRealmIdx) return false;

        // Check if effectiveness is completely lost
        const prKey = f.id || f.name;
        const consumedCount = char.pillResistance?.[prKey] || 0;
        const decayPercent = f.decayRate !== undefined ? f.decayRate : 10;
        const effectiveness = Math.max(0, Math.pow(1 - (decayPercent / 100), consumedCount));
        if (effectiveness <= 0.05) {
          return false; // Cultivator shouldn't create pills they are immune to
        }

        // Check materials
        for (const [mat, count] of Object.entries(f.requiredMaterials)) {
          // Accept fuzzy match for Spirit Herbs
          if (mat === 'Spirit Herbs' || mat === 'Spirit Herb') {
            const totalC = (char.inventory['Spirit Herbs'] || 0) + (char.inventory['Spirit Herb'] || 0);
            if (totalC < count) return false;
          } else {
            if ((char.inventory[mat] || 0) < count) return false;
          }
        }
        return true;
      });

      // Filter out sub-tier formulas to prevent wasting resources on simple ones
      const eligibleFormulas = this.state.alchemyFormulas.filter(f => RealmHierarchy.indexOf(f.requiredRealm) <= charRealmIdx);
      const maxEligibleRealmIdx = eligibleFormulas.length > 0 
        ? Math.max(...eligibleFormulas.map(f => RealmHierarchy.indexOf(f.requiredRealm)))
        : 0;

      availableFormulas = availableFormulas.filter(f => {
        const formulaRealmIdx = RealmHierarchy.indexOf(f.requiredRealm);
        if (formulaRealmIdx < maxEligibleRealmIdx) {
          // It's a sub-tier formula
          const isHealing = f.effects.some(eff => eff.type === 'heal');
          const isInjured = char.health < char.maxHealth;
          const hasZeroStored = (char.inventory[f.name] || 0) === 0;

          // Check if abundant materials (at least 3x the required count)
          let hasAbundant = true;
          for (const [mat, count] of Object.entries(f.requiredMaterials)) {
            let invCount = 0;
            if (mat === 'Spirit Herbs' || mat === 'Spirit Herb') {
              invCount = (char.inventory['Spirit Herbs'] || 0) + (char.inventory['Spirit Herb'] || 0);
            } else {
              invCount = char.inventory[mat] || 0;
            }
            if (invCount < count * 3) {
              hasAbundant = false;
              break;
            }
          }

          if (isHealing && isInjured && hasZeroStored) {
            return true;
          }
          return hasAbundant;
        }
        return true; // Keep same-tier or highest-tier formulas
      });

      if (availableFormulas.length > 0) {
        // Sort by priority (highest required realm first, then highest total material count, scaled by effectiveness)
        const getFormulaPriority = (f: AlchemyFormula) => {
          const prKey = f.id || f.name;
          const consumedCount = char.pillResistance?.[prKey] || 0;
          const decayPercent = f.decayRate !== undefined ? f.decayRate : 10;
          const effectiveness = Math.max(0, Math.pow(1 - (decayPercent / 100), consumedCount));

          const realmScore = RealmHierarchy.indexOf(f.requiredRealm) * 1000;
          const matScore = Object.values(f.requiredMaterials).reduce((sum: number, qty: any) => sum + (Number(qty) || 0), 0) * 10;
          return (realmScore + matScore) * effectiveness;
        };

        availableFormulas.sort((a, b) => getFormulaPriority(b) - getFormulaPriority(a));
        const formula = availableFormulas[0];
        
        // Consume materials
        for (const [mat, count] of Object.entries(formula.requiredMaterials)) {
            if (mat === 'Spirit Herbs' || mat === 'Spirit Herb') {
                let remaining = count;
                if ((char.inventory['Spirit Herbs'] || 0) >= remaining) {
                    char.inventory['Spirit Herbs'] -= remaining;
                } else {
                    remaining -= (char.inventory['Spirit Herbs'] || 0);
                    char.inventory['Spirit Herbs'] = 0;
                    char.inventory['Spirit Herb'] = (char.inventory['Spirit Herb'] || 0) - remaining;
                }
            } else {
                char.inventory[mat] -= count;
            }
        }

        // Determine if it is a healing pill (contains any heal effect)
        const isHealingPill = formula.effects.some(eff => eff.type === 'heal');

        if (isHealingPill) {
            char.inventory[formula.name] = (char.inventory[formula.name] || 0) + 1;
            char.history.push(`Successfully concocted [${formula.name}] and stored it in inventory.`);
        } else {
            // Apply non-healing effects immediately
            if (!char.pillResistance) {
                char.pillResistance = {};
            }
            
            const prKey = formula.id || formula.name;
            const consumedCount = char.pillResistance[prKey] || 0;
            const decayPercent = formula.decayRate !== undefined ? formula.decayRate : 10;
            const effectiveness = Math.max(0, Math.pow(1 - (decayPercent / 100), consumedCount));

            formula.effects.forEach(effect => {
                if (effect.type === 'stat_buff') {
                    if (effect.stat) {
                        const originalAmount = effect.amount;
                        const effectiveAmount = Math.max(1, Math.round(originalAmount * effectiveness));
                        (char as any)[effect.stat] += effectiveAmount;
                    }
                }
            });

            char.pillResistance[prKey] = consumedCount + 1;

            const isDecayed = effectiveness < 0.99;
            const resistanceStr = isDecayed ? ` with reduced effectiveness (${Math.round(effectiveness * 100)}%)` : '';
            char.history.push(`Successfully concocted and consumed [${formula.name}]${resistanceStr}.`);
        }
      }
    });
  }

  inventTechnique(char: Character) {
      const typeOptions = ['Fist', 'Sword', 'Movement', 'Mental', 'Qi Gathering', 'Array'];
      const type = typeOptions[Math.floor(Math.random() * typeOptions.length)];
      
      const adjective = ['Heavenly', 'Demonic', 'Shattered', 'Eternal', 'Void', 'Blood', 'Frost', 'Great', 'Divine', 'World', 'All-Knowing', 'Cosmos', 'Death', 'Five Ray', 'Nine Hand', 'Dao'];
      
      let name = `${adjective[Math.floor(Math.random() * adjective.length)]} ${type} Art`;
      
      // Prevent O(N^2) lockups in deep simulations by appending a unique hash
      name = `${name} [Vol. ${Math.floor(Math.random() * 9999) + 1}]`;

      const newTech = {
          id: `tech-${Date.now()}-${Math.floor(Math.random()*1000)}`,
          name,
          description: `A unique ${type} technique created by the ${char.realm} cultivator ${char.name}.`,
          cultivationMultiplier: type === 'Qi Gathering' ? 1.5 + Math.random() * 0.5 : 1.1 + Math.random() * 0.2,
          statMultipliers: {
              ...(type === 'Fist' || type === 'Sword' ? { strength: parseFloat((1.2 + Math.random() * 0.5).toFixed(2)) } : {}),
              ...(type === 'Movement' ? { speed: parseFloat((1.4 + Math.random() * 0.5).toFixed(2)) } : {}),
              ...(type === 'Mental' || type === 'Array' ? { intelligence: parseFloat((1.3 + Math.random() * 0.5).toFixed(2)) } : {}),
          },
          creatorName: char.name
      };

      if (!char.techniques) char.techniques = [];
      char.techniques.push(newTech);
      if (!this.state.techniques) this.state.techniques = [];
      this.state.techniques.push(newTech);
      
      if (this.state.techniques.length > 500) {
          this.state.techniques = this.state.techniques.slice(this.state.techniques.length - 500);
      }

      char.renown += 50;
      char.history.push(`Invented the technique [${name}].`);
      this.logEvent('Discovery', `${char.name} had an epiphany and created a new technique: [${name}]!`, [char.id], 5, 'Micro');
  }

  forgeArtifact(char: Character) {
      if (!char.inventory || (char.inventory['Dao Essence'] || 0) < 1 || (char.inventory['Heavenly Silk'] || 0) < 1) {
          return;
      }
      
      char.inventory['Dao Essence'] -= 1;
      char.inventory['Heavenly Silk'] -= 1;

      const typeOptions = ['Sword', 'Cauldron', 'Mirror', 'Pagoda', 'Ring', 'Robe', 'Spear', 'Hammer'];
      const type = typeOptions[Math.floor(Math.random() * typeOptions.length)];
      
      const adjective = ['Nine-Sun', 'Abyssal', 'Dragon', 'Phantom', 'Cosmic', 'Jade', 'Void', 'Divine', 'Heavenly', 'Shaodow', 'Black', 'Righteous', 'Moonlight', 'Phoenix', 'Hell'];
      let name = `${adjective[Math.floor(Math.random() * adjective.length)]} ${type}`;
      
      name = `${name} Mk.${Math.floor(Math.random() * 9999) + 1}`;

      const realmIdx = RealmHierarchy.indexOf(char.realm);
      // Higher realm gives higher base stats for the artifact. Nascent Soul is index 4.
      const realmBonus = Math.max(0, (realmIdx - 3) * 0.3);

      const newArt = {
          id: `art-${Date.now()}-${Math.floor(Math.random()*1000)}`,
          name,
          description: `A powerful ${type} forged by the ${char.realm} cultivator ${char.name}.`,
          statMultipliers: {
              ...(type === 'Sword' ? { strength: parseFloat((1.3 + Math.random() * 0.5 + realmBonus).toFixed(2)) } : {}),
              ...(type === 'Robe' || type === 'Pagoda' ? { defense: parseFloat((1.4 + Math.random() * 0.5 + realmBonus).toFixed(2)) } : {}),
              ...(type === 'Ring' || type === 'Mirror' ? { luck: parseFloat((1.3 + Math.random() * 0.5 + realmBonus).toFixed(2)) } : {}),
          },
          creatorName: char.name
      };

      if (!char.artifacts) char.artifacts = [];
      char.artifacts.push(newArt);
      if (!this.state.artifacts) this.state.artifacts = [];
      this.state.artifacts.push(newArt);
      
      if (this.state.artifacts.length > 500) {
          this.state.artifacts = this.state.artifacts.slice(this.state.artifacts.length - 500);
      }

      char.renown += 50;
      char.history.push(`Forged the artifact [${name}].`);
      this.logEvent('Discovery', `${char.name} successfully forged a new artifact: [${name}]!`, [char.id], 5, 'Micro');
  }

  processMyths() {
    this.state.characters.forEach(char => {
      // Must be dead or ascended, dead for > 500 years
      if (char.status !== 'Alive' && char.deathYear && (this.state.year - char.deathYear > 500) && !char.mythologized) {
          
          const isHighRenown = char.renown >= 1000 || RealmHierarchy.indexOf(char.realm) >= 5; 
          
          if (isHighRenown) {
              char.mythologized = true;
              char.history.push(`After 500+ years, history distorted their mortal life into myth.`);

              // Create a specialized Legacy/Myth
              const legacy: Legacy = {
                  id: `legacy-myth-${char.id}-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
                  sourceCharacterId: char.id,
                  sourceCharacterName: char.name,
                  type: char.karma < -30 ? 'Myth' : 'Divine Relic',
                  power: (RealmHierarchy.indexOf(char.realm) + 1) * 30,
                  description: `Ancient texts and distorted histories speak of ${char.name}, a figure wielding unimaginable power.`,
                  location: char.karma >= -30 ? { ...char.pos } : undefined, // Myths are everywhere, relics have a location
              };
              this.state.legacies.push(legacy);

              if (this.state.legacies.length > 500) {
                  this.state.legacies = this.state.legacies.slice(this.state.legacies.length - 500);
              }

              if (char.karma < -30) {
                  // Feared Legend
                  this.logEvent('Legend', `A terrifying myth has taken hold in the mortal realm. Mortals whisper of the demonic entity known as ${char.name}, praying they never return.`, [char.id], 8, 'Macro', 'Execution', { tags: ['Myth', 'Demonic'] });
              } else {
                  // Religion / Holy Cult
                  this.logEvent('Legend', `Records of ${char.name}'s life have transcended history. Many now worship them as an ancient deity.`, [char.id], 8, 'Macro', 'Execution', { tags: ['Myth', 'Religion'] });
                  
                  // Chance to found a religion faction
                  if (Math.random() < 0.25) {
                      const aliveCandidates = this.state.characters.filter(c => c.status === 'Alive' && !c.factionId && c.race !== 'Outer God');
                      if (aliveCandidates.length > 0) {
                          aliveCandidates.sort((a,b) => b.renown - a.renown);
                          const prophet = aliveCandidates[0];
                          
                          const cultName = `Cult of ${char.name.split(' ')[0]}`;
                          const randomColor = '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0');
                          
                          const f: Faction = {
                              id: `faction-${Date.now()}-${char.id}`,
                              name: cultName,
                              leaderId: prophet.id,
                              territory: 'Holy Pilgrimage Site',
                              hqPos: { ...char.pos },
                              color: randomColor,
                              strength: 500,
                              prestige: 300,
                              ideology: char.karma > 20 ? 'Righteous' : 'Neutral',
                              membersCount: 1,
                              atWarWith: null,
                              warScore: 0,
                              isSieged: false,
                              resourceDenial: false,
                              diplomaticRelations: [],
                              inventory: {},
                              historicalEvents: [],
                          };

                          prophet.factionId = f.id;
                          prophet.factionName = f.name;
                          prophet.factionRole = 'Leader';
                          prophet.loyalty = 100;
                          
                          f.strength = Math.max(200, this.calculateFactionCombatStrength(f) * 0.5);
                          prophet.renown += 400;
                          prophet.history.push(`Founded the ${cultName} based on ancient teachings.`);
                          
                          this.state.factions.push(f);
                          this.state.tileInfluences[`${f.hqPos.x},${f.hqPos.y}`] = f.id;
                          
                          this.logEvent('Founding', `Driven by ancient myths, ${prophet.name} has founded the ${cultName} to spread the forgotten teachings!`, [prophet.id, f.id, char.id], 9, 'Macro', 'Execution');
                      }
                  }
              }
          } else {
              // Not high renown enough, just mark as forgotten or generic myth
              char.mythologized = true;
              if (Math.random() < 0.1) {
                  char.history.push(`Their earthly deeds faded into obscure folklore.`);
              }
          }
      }
    });
  }

  processWorldEvolution() {
    // 1. Qi Depletion and Stability
    this.state.regions.forEach(region => {
      if (region.isCollapsed) {
          if (region.collapseRecoveryYear && this.state.year >= region.collapseRecoveryYear) {
              region.isCollapsed = false;
              region.collapseRecoveryYear = undefined;
              region.qiStability = 0.5 + Math.random() * 0.5; // Starts reasonably stable
              region.qiDensity = 1 + Math.random() * 2; // Renewed Qi
              region.name = region.name.replace('Collapsed: ', '') + ' (Reborn)';
              this.logEvent('EraShift', `The void has stabilized and the space at ${region.name} has been reborn!`, [], 8, 'Macro');
          }
          return;
      }

      // Count cultivators in this region
      const cultivators = this.state.characters.filter(c => c.status === 'Alive' && c.pos.x === region.coords.x && c.pos.y === region.coords.y).length;
      
      // If many cultivators are present, stability drops
      if (cultivators > 5) {
        region.qiStability -= 0.001 * cultivators;
      } else {
        // Natural recovery if sparsely populated
        region.qiStability = Math.min(1.0, region.qiStability + 0.0001);
      }

      // If stability is low, chance of sudden Qi depletion
      if (region.qiStability < 0.3 && Math.random() < 0.05) {
        region.qiDensity *= 0.8;
        if (Math.random() < 0.1) {
          this.logEvent('Catastrophe', `The Spirit Qi of ${region.name} has suddenly depleted! Cultivators flee as the spiritual environment turns hostile.`, [], 6, 'Meso');
        }
      }

      // 2. Region Collapse (Irreversible)
      // Highly unstable regions with many cultivators might collapse
      if (region.qiStability < 0.1 && cultivators > 10 && Math.random() < 0.02) {
        region.isCollapsed = true;
        region.collapseRecoveryYear = this.state.year + Math.floor(200 + Math.random() * 301); // Recover in 200-500 years
        region.name = `Collapsed: ${region.name}`;
        this.logEvent('Collapse', `The space at ${region.name} has collapsed! This region is now permanently lost to the void.`, [], 9, 'Macro');
        
        // Push people out or kill them? Let's push them out
        this.state.characters.forEach(c => {
          if (c.status === 'Alive' && c.pos.x === region.coords.x && c.pos.y === region.coords.y) {
            c.pos.x = Math.max(0, c.pos.x + (Math.random() > 0.5 ? 1 : -1));
            c.pos.y = Math.max(0, c.pos.y + (Math.random() > 0.5 ? 1 : -1));
            c.health -= 50;
            c.history.push(`Barely escaped the collapse of ${region.name}`);
          }
        });
      }
    });

    // 3. New Realms Opening (Secret Dimensions)
    // Every ~100 years or so, a secret dimension might open
    if (this.state.year % 100 === 0 && Math.random() < 0.3) {
      const x = Math.floor(Math.random() * this.gridSize);
      const y = Math.floor(Math.random() * this.gridSize);
      
      const dimensionNames = ['Shadow Plane', 'Azure Dragon Realm', 'Ancestral Burial Grounds', 'Ancient God\'s Heart', 'Immortal Palace Dimension'];
      const name = dimensionNames[this.state.secretDimensionsFound % dimensionNames.length];
      
      const newRegion: Region = {
        id: `secret-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
        name: `${name} (Secret Realm)`,
        biome: BIOME_TYPES[Math.floor(Math.random() * BIOME_TYPES.length)],
        coords: { x, y },
        qiDensity: 5 + Math.random() * 5, // Extremely high Qi
        qiStability: 1.0,
        isSecret: true,
        resources: ['Immortal Fruit', 'Dao Essence', 'Heavenly Silk']
      };

      // Check if there's already a region at those coordinates. If so, replace it or stack?
      // Our logic works best if we replace it for visibility or just add to the list.
      // Let's replace if it exists at that specific coordinate
      const existingIdx = this.state.regions.findIndex(r => r.coords.x === x && r.coords.y === y);
      if (existingIdx !== -1) {
        this.state.regions[existingIdx] = newRegion;
      } else {
        this.state.regions.push(newRegion);
      }

      this.state.secretDimensionsFound++;
      this.logEvent('EraShift', `A passage to the "${name}" has opened at [${x}, ${y}]! The world's spiritual energy surges as ancient secrets are revealed.`, [], 10, 'Macro');
    }
  }

  processCivilization() {
    this.state.cities.forEach(city => {
      // Sync with tile influence if independent and tile is owned
      const tileOwner = this.state.tileInfluences[`${city.coords.x},${city.coords.y}`];
      if (tileOwner && !city.factionId && city.unrest < 80) {
         city.factionId = tileOwner;
         this.logEvent('Diplomacy', `The mortal city of ${city.name} was subjugated by the sect controlling the territory.`, [tileOwner], 4, 'Meso');
      }

      // 1. Population and Prosperity 
      const growthFactor = (0.01 + Math.random() * 0.02) * city.prosperity * (1 - city.unrest / 100);
      city.population += Math.floor(city.population * growthFactor);
      
      // Wealth generation driven by population and prosperity
      const baseWealthGen = city.population * 0.005 * city.prosperity;
      city.wealth += baseWealthGen;

      // 2. Faction interaction & Taxes
      if (city.factionId) {
        const faction = this.state.factions.find(f => f.id === city.factionId);
        if (faction) {
          const taxTaken = city.wealth * city.taxRate;
          city.wealth -= taxTaken;
          // Mortals use wealth, factions translate it into basic resources or prestige
          faction.prestige += taxTaken * 0.01;
          faction.strength += taxTaken * 0.05;

          // Taxation increases unrest over time
          city.unrest += city.taxRate * 5;
          // Security from faction reduces unrest
          city.unrest = Math.max(0, city.unrest - (faction.strength / 1000));
        } else {
          // Faction dead, city becomes independent
          city.factionId = null;
          city.unrest += 20; // Chaos from lost control
        }
      } else {
        // Independent city tries to stabilize
        city.unrest = Math.max(0, city.unrest - 2);
      }

      // 3. Trade (Wealth boost if close to other cities)
      const nearbyCities = this.state.cities.filter(c => c.id !== city.id && Math.abs(c.coords.x - city.coords.x) <= 5 && Math.abs(c.coords.y - city.coords.y) <= 5);
      if (nearbyCities.length > 0) {
        city.wealth += nearbyCities.length * 10 * city.prosperity;
        city.prosperity = Math.min(1, city.prosperity + 0.005);
      } else {
        city.prosperity = Math.max(0, city.prosperity - 0.005);
      }

      // 4. Pilgrimages
      if (city.isPilgrimageSite && Math.random() < 0.1) {
        city.wealth += 500;
        this.logEvent('Discovery', `A grand mortal pilgrimage concludes at ${city.name}, bringing massive offerings of wealth.`, [], 3, 'Micro');
        
        if (city.factionId) {
            const f = this.state.factions.find(f => f.id === city.factionId);
            if (f) {
                f.prestige += 50;
                this.logEvent('Discovery', `The ${f.name} accepts the mortal offerings from Pilgrims at ${city.name}.`, [f.id], 4, 'Micro');
            }
        }
      }

      // 5. Unrest and Rebellions
      if (city.unrest > 80 && Math.random() < 0.1) {
        if (city.factionId) {
            const f = this.state.factions.find(f => f.id === city.factionId);
            this.logEvent('Conflict', `The heavily taxed mortals of ${city.name} have rebelled against the ${f?.name || 'Immortal overlords'}!`, f ? [f.id] : [], 5, 'Meso');
            city.factionId = null;
            // Clear influence from map
            delete this.state.tileInfluences[`${city.coords.x},${city.coords.y}`];
        } else {
            this.logEvent('Conflict', `Riots tear through the independent city of ${city.name}, devastating its economy!`, [], 4, 'Meso');
        }
        city.population = Math.floor(city.population * 0.7);
        city.wealth = Math.floor(city.wealth * 0.5);
        city.prosperity -= 0.3;
        city.unrest = 40; // post-rebellion fatigue
      }

      // Prevent absurd values
      if (city.population > 5000000) city.population = 5000000;
      if (city.wealth > 100000) city.wealth = 100000;
    });
  }

  manifestPhenomenon() {
      const p = PHENOMENA[Math.floor(Math.random() * PHENOMENA.length)];
      this.state.activePhenomenon = {
          ...p,
          id: `phenom-${Date.now()}-${Math.floor(Math.random() * 1000000)}`,
          duration: 10 + Math.floor(Math.random() * 20)
      };
      this.logEvent('Discovery', `A miraculous World Phenomena "${p.name}" was forcibly manifested! ${p.description}`, [], 8);
  }

  shiftWorldEra() {
      const ERAS = ['Era of the Golden Core', 'Age of the Great Sundering', 'Epoch of Celestial Convergence', 'Era of Calamity', 'Age of the Heavenly Dao'];
      let nextEra = ERAS[Math.floor(Math.random() * ERAS.length)];
      while(nextEra === this.state.era) {
          nextEra = ERAS[Math.floor(Math.random() * ERAS.length)];
      }
      this.state.era = nextEra;
      this.state.spiritQi += 50; // A massive boost across the world
      this.logEvent('EraShift', `The heavens trembled as the world shifted into the ${nextEra}! Spirit Qi surges throughout the firmament.`, [], 10);
  }

  getState() {
    // Optimization: Return a shallow clone of the state object
    // React's setState only checks the top-level reference if we are careful,
    // but here we want to ensure we don't do expensive deep clones.
    return { 
        ...this.state,
        characters: [...this.state.characters],
        factions: [...this.state.factions],
        daos: [...this.state.daos],
        events: [...this.state.events],
        legacies: [...this.state.legacies],
        regions: [...this.state.regions],
        tileInfluences: { ...this.state.tileInfluences },
        cities: [...this.state.cities]
    } as WorldState;
  }
}
