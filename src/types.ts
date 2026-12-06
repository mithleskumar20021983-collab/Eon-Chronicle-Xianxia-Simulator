/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum Realm {
  Mortal = 'Mortal',
  QiCondensation = 'Qi Condensation',
  FoundationEstablishment = 'Foundation Establishment',
  GoldenCore = 'Golden Core',
  NascentSoul = 'Nascent Soul',
  SpiritSevering = 'Spirit Severing',
  DaoSeeking = 'Dao Seeking',
  ImmortalAscension = 'Immortal Ascension',
  Godhood = 'Godhood',
}

export const RealmHierarchy = [
  Realm.Mortal,
  Realm.QiCondensation,
  Realm.FoundationEstablishment,
  Realm.GoldenCore,
  Realm.NascentSoul,
  Realm.SpiritSevering,
  Realm.DaoSeeking,
  Realm.ImmortalAscension,
  Realm.Godhood,
];

export enum DaoName {
  Sword = 'Sword Dao',
  Fire = 'Fire Dao',
  Time = 'Time Dao',
  Space = 'Space Dao',
  Karma = 'Karma Dao',
  Void = 'Void Dao',
  Life = 'Life Dao',
  Death = 'Death Dao',
  Lightning = 'Lightning Dao',
}

export interface DaoState {
  name: DaoName;
  experts: string[]; // Character IDs
  grandmaster?: string; // ID of the strongest expert
  isCorrupted?: boolean;
  corruptionRecoveryYear?: number;
}

export interface Relationship {
  targetId: string;
  type: 'Friend' | 'Rival' | 'Master' | 'Disciple' | 'Nemesis' | 'Acquaintance';
  favor: number; // -100 to 100
}

export interface Coordinates {
  x: number;
  y: number;
}

export type Biome = 'Grassland' | 'Mountain' | 'Desert' | 'Snow' | 'Volcano' | 'Forest' | 'Water';

export interface Region {
  id: string;
  name: string;
  biome: Biome;
  coords: Coordinates;
  qiDensity: number;
  qiStability: number; // 0-1, 0 is unstable/depleted
  isCollapsed?: boolean; // Whether the region has collapsed (inaccessible)
  collapseRecoveryYear?: number; // Year when the collapsed region will recover
  isSecret?: boolean; // Secret dimensions/regions
  isSpiritVein?: boolean;
  resources: string[];
  lore?: string;
  isLoreGenerating?: boolean;
}

export interface GlobalPhenomenon {
  id: string;
  name: string;
  description: string;
  qiMultiplier: number;
  deathRateOffset: number;
  breakthroughBonus: number;
  duration: number; // years left
}

export interface Quest {
  id: string;
  type: 'FindItem' | 'DefeatRival' | 'ReachRealm' | 'SlayBeast';
  description: string;
  target?: string;
  status: 'Active' | 'Completed' | 'Failed';
  rewardRenown: number;
}

export interface Technique {
  id: string;
  name: string;
  description: string;
  statMultipliers: { strength?: number, defense?: number, intelligence?: number, speed?: number, talent?: number, luck?: number };
  cultivationMultiplier: number; // e.g. 1.1 for 10% faster
  creatorName?: string;
}

export interface Artifact {
  id: string;
  name: string;
  description: string;
  statMultipliers: { strength?: number, defense?: number, intelligence?: number, speed?: number, talent?: number, luck?: number };
  creatorName?: string;
}

export type FactionRole = 'Leader' | 'Elder' | 'Disciple' | 'None';

export interface Character {
  id: string;
  name: string;
  race: string;
  realm: Realm;
  cultivationProgress: number; // Current progress within a realm/stage
  requiredProgress: number; // Total progress required for next breakthrough
  health: number; // Current health
  maxHealth: number; // Base max health
  strength: number; // Affects damage
  speed: number; // Affects movement/escape
  defense: number; // Reduces damage
  intelligence: number; // Affects learning/gain
  talent: number; // 1-10 multiplier for gain
  luck: number; // 1-10 affected events
  karma: number; // -100 to 100
  renown: number;
  age: number;
  maxAge: number;
  status: 'Alive' | 'Dead' | 'Ascended';
  dao?: DaoName;
  minorRealm: number; // 1-10
  battlesWon: number;
  questsCompleted: number;
  factionId?: string;
  factionName?: string;
  factionRole?: FactionRole;
  loyalty?: number; // 0-100
  ambition?: number; // 0-100
  history: string[];
  deathCause?: string;
  deathYear?: number;
  departureYear?: number;
  mythologized?: boolean;
  relationships: Relationship[];
  traits: string[];
  techniques: Technique[];
  artifacts: Artifact[];
  activeTechniqueId?: string;
  activeArtifactId?: string;
  quests: Quest[];
  currentQuest?: Quest;
  pos: Coordinates;
  targetPos?: Coordinates;
  currentTask?: string;
  inventory: Record<string, number>;
  pillResistance?: Record<string, number>;
  portraitUrl?: string;
  latestCombatLog?: string[];
  prophecies?: Prophecy[];
}

export interface Prophecy {
  title: string;
  description: string;
  isFulfilled: boolean;
  dateGiven: number;
}

export type DiplomaticStatus = 'Allied' | 'Neutral' | 'Hostile';

export interface FactionRelation {
  targetFactionId: string;
  status: DiplomaticStatus;
  reputation: number; // -100 to 100
}

export interface Faction {
  id: string;
  name: string;
  leaderId: string;
  territory: string;
  hqPos: Coordinates;
  color: string;
  strength: number;
  prestige: number;
  ideology: 'Righteous' | 'Demonic' | 'Neutral';
  membersCount: number;
  atWarWith: string | null;
  warGoal?: 'KillLeader' | 'OccupyTiles' | 'ReducePower' | 'ReducePopulation' | 'PlunderResources';
  warScore: number; // Progress towards war goals
  isSieged: boolean;
  resourceDenial: boolean;
  warOccupiedTiles?: string[];
  diplomaticRelations: FactionRelation[];
  inventory: Record<string, number>;
  bannerUrl?: string;
  isBannerGenerating?: boolean;
  historicalEvents: WorldEvent[];
}

export type EventScale = 'Micro' | 'Meso' | 'Macro';
export type EventPhase = 'Trigger' | 'Build-up' | 'Execution' | 'Aftermath';

export interface EventConsequence {
  description: string;
  targetId: string;
  effectType: 'Stat' | 'Relation' | 'Position' | 'Status';
  value: any;
}

export interface WorldEvent {
  id: string;
  year: number;
  scale: EventScale;
  phase: EventPhase;
  type: 'Duel' | 'Discovery' | 'Conflict' | 'Alliance' | 'War' | 'Catastrophe' | 'EraShift' | 'Tribulation' | 'Other' | 'Breakthrough' | 'Death' | 'Founding' | 'Collapse' | 'Diplomacy' | 'Legend';
  description: string;
  importance: number; // 1-10
  involvedEntities: string[]; // IDs
  location?: Coordinates;
  triggerCause?: string;
  outcome?: string;
  consequences: EventConsequence[];
  tags: string[];
  nextEventId?: string; // For chaining
  lore?: string;
  isLoreGenerating?: boolean;
}

export interface AlchemyFormula {
  id: string;
  name: string;
  description: string;
  requiredRealm: Realm; // Minimum realm needed to concoct
  requiredMaterials: Record<string, number>;
  effects: {
    type: 'heal' | 'stat_buff' | 'breakthrough_chance';
    stat?: 'strength' | 'speed' | 'defense' | 'intelligence' | 'luck' | 'maxHealth';
    amount: number;
  }[];
  decayRate?: number;
}

export interface City {
  id: string;
  name: string;
  coords: Coordinates;
  population: number;
  wealth: number;
  factionId: string | null; // Null if independent/unclaimed
  prosperity: number; // 0-1
  unrest: number; // 1-100 (percentage)
  taxRate: number; // 0-1, sets how much wealth is taken for faction, but increases unrest
  isPilgrimageSite?: boolean;
}

export interface Legacy {
  id: string;
  sourceCharacterId: string;
  sourceCharacterName: string;
  type: 'Martial Art' | 'Artifact' | 'Inheritance' | 'Legend' | 'Myth' | 'Divine Relic';
  power: number; // Quality/strength of the legacy
  description: string;
  location?: Coordinates; // Where it can be found, if applicable
  claimedById?: string; // Who claimed it later
  techniqueId?: string;
  artifactId?: string;
}

export interface ResourceMarketMetric {
  resource: string;
  baseValue: number;
  currentValue: number;
  gatherCountThisYear: number;
  gatherCountRolling: number;
  expectedGather: number;
  lastValue: number;
}

export interface ResourceMarketState {
  metrics: Record<string, ResourceMarketMetric>;
}

export interface VisualEffect {
  id: string;
  type: 'attack_trail' | 'realm_aura' | 'terrain_destruction' | 'clash';
  x: number;
  y: number;
  targetX?: number;
  targetY?: number;
  color?: string;
  duration: number; // Ticks or milliseconds based on how we use it, let's say engine ticks
  intensity: number; // 0-1
  sourceId?: string;
}

export interface WorldState {
  year: number;
  era: string;
  characters: Character[];
  factions: Faction[];
  daos: DaoState[];
  events: WorldEvent[];
  legacies: Legacy[];
  spiritQi: number; // 0-100
  grid: Biome[][];
  regions: Region[];
  tileInfluences: Record<string, string>; // "x,y" -> factionId
  activePhenomenon: GlobalPhenomenon | null;
  techniques: Technique[];
  artifacts: Artifact[];
  alchemyFormulas: AlchemyFormula[];
  secretDimensionsFound: number;
  cities: City[];
  pillDecayRate?: number;
  deceasedArchive?: Character[];
  resourceMarket?: ResourceMarketState;
  visualEffects?: VisualEffect[];
}
