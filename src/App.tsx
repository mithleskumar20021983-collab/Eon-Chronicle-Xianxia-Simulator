/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef, useState } from 'react';
import { SimulationEngine } from './engine/logic';
import { WorldState, Biome, RealmHierarchy, Realm, VisualEffect } from './types';
import { generateNarrativeChronicle } from './services/ai';
import { generateLoreForRegion, generateLoreForEvent } from './services/loreService';
import { cn } from './utils';
import Markdown from 'react-markdown';
import { 
  Users, 
  History, 
  Zap, 
  Skull, 
  Star, 
  ScrollText, 
  Play, 
  Pause, 
  FastForward,
  Eye,
  EyeOff,
  Wand2,
  Medal,
  Sword,
  Swords,
  Mountain,
  Wind,
  Heart,
  Network,
  ShieldAlert,
  Crown,
  Pencil,
  Check,
  X,
  Sparkles,
  Video,
  VideoOff,
  PenTool,
  Map,
  Globe,
  Book,
  Box,
  Briefcase,
  Castle,
  Scale,
  FlaskConical,
  Container,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Coins,
  TrendingUp,
  TrendingDown
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { CreateTechniqueModal } from './components/CreateTechniqueModal';
import { AlchemyManagement } from './components/AlchemyManagement';
import { CreateArtifactModal } from './components/CreateArtifactModal';
import { TechniqueManagement } from './components/TechniqueManagement';
import { ArtifactManagement } from './components/ArtifactManagement';
import { NetworkGraph } from './components/NetworkGraph';
import { CharacterPortrait } from './components/CharacterPortrait';
import { FactionBanner } from './components/FactionBanner';
import {
  Tooltip,
  ResponsiveContainer,
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  Legend
} from 'recharts';
const biomeColors: Record<Biome, string> = {
  Grassland: 'bg-emerald-900/40',
  Mountain: 'bg-slate-800/60',
  Desert: 'bg-orange-900/40',
  Snow: 'bg-cyan-900/30',
  Volcano: 'bg-red-950/60',
  Forest: 'bg-green-950/60',
  Water: 'bg-blue-900/40'
};

const GridTile = React.memo<{
  tile: { x: number, y: number, biome: Biome, data: any },
  isSelected: boolean,
  focusedCharId: string | null,
  isMotionEnabled: boolean,
  mapMode: 'Terrain' | 'Influence',
  factionColors: Record<string, string>,
  onSelectRegion: (x: number, y: number) => void,
  onSelectFaction: (id: string) => void,
  onSelectChar: (id: string) => void,
  heldTechniqueId: string | null,
  heldArtifactId: string | null,
  onDropTechnique: (x: number, y: number) => void,
  onDropArtifact: (x: number, y: number) => void
}>(({ tile, isSelected, focusedCharId, isMotionEnabled, mapMode, factionColors, onSelectRegion, onSelectFaction, onSelectChar, heldTechniqueId, heldArtifactId, onDropTechnique, onDropArtifact }) => {
  const { x, y, biome, data } = tile;
  const { chars, factions, region, influenceFactionId, hasTechnique, hasArtifact, hasLegacy, isCollapsed, isSecret, hasCity } = data;

  const bgClass = mapMode === 'Terrain' ? biomeColors[biome] : "bg-slate-900";
  const influenceColor = mapMode === 'Influence' && influenceFactionId ? factionColors[influenceFactionId] : undefined;

  const handleInteraction = (e: any) => {
    e.stopPropagation();
    if (isCollapsed) return; // Prevent interaction with collapsed tiles
    if (heldTechniqueId) {
        onDropTechnique(x, y);
    } else if (heldArtifactId) {
        onDropArtifact(x, y);
    } else if (mapMode === 'Influence' && influenceFactionId) {
        onSelectFaction(influenceFactionId);
    } else {
        onSelectRegion(x, y);
    }
  };

  return (
    <div 
      onClick={handleInteraction}
      style={influenceColor ? { backgroundColor: influenceColor, opacity: 0.8 } : undefined}
      className={cn(
        "w-8 h-8 relative flex items-center justify-center transition-all cursor-pointer group",
        isCollapsed ? "bg-slate-950 opacity-40 grayscale pointer-events-none" : bgClass,
        isSelected && !isCollapsed && "ring-2 ring-emerald-400 z-20 scale-105 shadow-xl shadow-emerald-500/40"
      )}
    >
      {isCollapsed && (
        <Skull size={14} className="text-red-900 absolute z-30" />
      )}

      {region && !isCollapsed && (
        <div className="absolute -top-6 left-1/2 -translate-x-1/2 whitespace-nowrap bg-black/80 text-[8px] font-black uppercase text-emerald-400 px-1 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity z-30 border border-emerald-400/20 pointer-events-none">
          {region.name}
          {isSecret && " [SECRET REALM]"}
        </div>
      )}

      {region && !isCollapsed && <Mountain size={16} className="text-white/20 absolute" />}

      {hasCity && !isCollapsed && (
          <Castle size={16} className="text-white/40 absolute z-0" />
      )}
      
      {region?.isSpiritVein && !isCollapsed && (
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-purple-500/20 animate-pulse rounded-sm" />
          <Zap size={20} className="text-purple-400/40 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
        </div>
      )}
      
      {isSecret && !isCollapsed && (
         <div className="absolute inset-0 bg-cyan-500/10 border border-cyan-500/30 animate-pulse z-0" />
      )}

      {hasTechnique && <Book size={12} className="absolute top-0 right-0 text-emerald-400" />}
      {hasArtifact && <Box size={12} className="absolute bottom-0 right-0 text-amber-400" />}
      {hasLegacy && <ScrollText size={12} className="absolute top-0 left-0 text-purple-400" />}
      
      <div className="z-10 flex flex-wrap gap-0.5 items-center justify-center p-1">
        {factions.map((f: any) => {
          const btnProps = {
            onClick: (e: any) => { e.stopPropagation(); onSelectFaction(f.id); },
            className: "w-3.5 h-3.5 rounded-sm overflow-hidden bg-white text-black flex items-center justify-center text-[6px] font-black shadow-lg border border-black/20",
            children: f.bannerUrl ? (
              <img src={f.bannerUrl} alt={f.name} className="w-full h-full object-cover" />
            ) : f.name[0]
          };
          return isMotionEnabled ? (
            <motion.button key={f.id} layoutId={`faction-${f.id}`} {...btnProps} />
          ) : (
            <button key={f.id} {...btnProps} />
          );
        })}
        {chars.map((c: any) => {
          const isOuterGod = c.race === 'Outer God';
          const btnProps = {
            onClick: (e: any) => { e.stopPropagation(); onSelectChar(c.id); },
            className: cn(
              "w-2.5 h-2.5 flex items-center justify-center text-[5px] font-black shadow-lg border border-white/20",
              isOuterGod ? "bg-red-800 text-red-100 ring-1 ring-red-500 rounded-sm scale-125 z-20" : "rounded-full",
              !isOuterGod && (c.factionId ? "bg-blue-500 text-white" : "bg-orange-500 text-white"),
              focusedCharId === c.id && "ring-2 ring-white ring-offset-1 ring-offset-black scale-125 z-30 animate-pulse"
            ),
            children: isOuterGod ? "👁️" : c.name[0]
          };
          return isMotionEnabled ? (
            <motion.button key={c.id} layoutId={`char-${c.id}`} {...btnProps} />
          ) : (
            <button key={c.id} {...btnProps} />
          );
        })}
      </div>
    </div>
  );
});

const AVAILABLE_TRAITS = ['Brave', 'Greedy', 'Calm', 'Arrogant', 'Kind', 'Cunning', 'Honorable', 'Ruthless', 'Lazy', 'Persistent', 'Paranoid', 'Ambitious', 'Aloof', 'Vindictive', 'Stoic', 'Lone Wolf', 'Loyal'];

const TRAIT_DESCRIPTIONS: Record<string, string> = {
  Brave: 'Increases combat effectiveness and reduces fear.',
  Greedy: 'Gains more resources but may suffer from overreaching.',
  Calm: 'Higher mental stability and improved meditation results.',
  Arrogant: 'High confidence but prone to underestimating enemies.',
  Kind: 'Better relationship building and higher social standing.',
  Cunning: 'Higher chance to evade danger and better scheming.',
  Honorable: 'Respected by righteous sects, gains trust easily.',
  Ruthless: 'Effective in decisive actions, but hated by many.',
  Lazy: 'Rarely takes initiative, but saves energy for big moments.',
  Persistent: 'Unwavering focus, high breakthrough success rate.',
  Paranoid: 'Extremely careful, hard to ambush but lacks allies.',
  Ambitious: 'Driven to reach the peak, constant growth quest.',
  Aloof: 'Distant and mysterious, hard to read or influence.',
  Vindictive: 'Never forgets a slight, relentless in pursuit of revenge.',
  Stoic: 'Resilient to pain and loss, unwavering during crises.',
  'Lone Wolf': 'Operates entirely alone. Cannot join or found a sect.',
  Loyal: 'Unwavering devotion to their sect and leader.'
};

const TRAIT_STAT_INFLUENCE: Record<string, string[]> = {
  Brave: ['Strength'],
  Greedy: ['Luck'],
  Calm: ['Intelligence'],
  Arrogant: ['Strength', 'Defense'],
  Cunning: ['Intelligence'],
  Honorable: ['Defense'],
  Ruthless: ['Strength'],
  Lazy: ['Talent'],
  Persistent: ['Talent'],
  Paranoid: ['Defense', 'Intelligence'],
  Ambitious: ['Talent', 'Intelligence'],
  Aloof: ['Speed'],
  Vindictive: ['Strength'],
  Stoic: ['Defense', 'Speed'],
  'Lone Wolf': ['Speed', 'Luck'],
  Loyal: ['Defense']
};

const getRealmColor = (r: Realm | string) => {
  switch(r) {
    case Realm.Mortal: return '#94a3b8';
    case Realm.QiCondensation: return '#3b82f6';
    case Realm.FoundationEstablishment: return '#22c55e';
    case Realm.GoldenCore: return '#eab308';
    case Realm.NascentSoul: return '#a855f7';
    case Realm.SpiritSevering: return '#ef4444';
    case Realm.DaoSeeking: return '#14b8a6';
    case Realm.ImmortalAscension: return '#ec4899';
    case Realm.Godhood: return '#fbbf24';
    default: return '#fff';
  }
};

const generateEndOfAgeStats = (state: WorldState) => {
    // Return none if too early to avoid large array copies
    if (state.year < 1000) return null;
    
    const allChars = [...state.characters, ...(state.deceasedArchive || [])];
    
    // Strongest cultivator ever
    let strongestCultivator = allChars[0] || null;
    let maxStrength = -1;
    for (const char of allChars) {
      if (char.strength > maxStrength) {
        maxStrength = char.strength;
        strongestCultivator = char;
      }
    }

    // Longest war
    let longestWarDuration = 0;
    let longestWarDesc = "None";
    const warStarts: Record<string, number> = {};
    
    // state.events is sorted descending by year (newest first). 
    // Iterate from oldest to newest by reverse it
    for (let i = state.events.length - 1; i >= 0; i--) {
      const e = state.events[i];
      if (e.type === 'War' || e.type === 'GreatWar') {
        const pairId = [...e.involvedEntities].sort().join('-');
        if (e.description.toLowerCase().includes('declared')) {
          if (warStarts[pairId] === undefined) {
            warStarts[pairId] = e.year;
          }
        } else if (e.description.toLowerCase().includes('victory') || e.description.toLowerCase().includes('ended')) {
          if (warStarts[pairId] !== undefined) {
             const duration = e.year - warStarts[pairId];
             if (duration > longestWarDuration) {
                 longestWarDuration = duration;
                 const f1 = state.factions.find(f => f.id === e.involvedEntities[0]);
                 const f2 = state.factions.find(f => f.id === e.involvedEntities[1]);
                 const name1 = f1 ? f1.name : "Unknown Faction";
                 const name2 = f2 ? f2.name : "Unknown Faction";
                 longestWarDesc = `${name1} vs ${name2} (${duration} cycles)`;
             }
             delete warStarts[pairId];
          }
        }
      }
    }

    // Most successful faction (Prestige + Strength)
    let mostSuccessfulFaction = state.factions[0] || null;
    let maxScore = -1;
    for (const f of state.factions) {
      const score = Math.floor(f.prestige + f.strength);
      if (score > maxScore) {
        maxScore = score;
        mostSuccessfulFaction = f;
      }
    }

    // Deadliest calamity (using event importance as we don't have explicit death tolls per event)
    let deadliestCalamity = null;
    let maxImportance = -1;
    for (const e of state.events) {
       if (e.type === 'Catastrophe' || e.type === 'Tribulation' || e.type === 'Collapse') {
          if (e.importance > maxImportance) {
            maxImportance = e.importance;
            deadliestCalamity = e;
          }
       }
    }

    // Most influential artifact (highest total stat multiplier impact over time or currently)
    let mostInfluentialArtifact = state.artifacts[0] || null;
    let maxPower = -1;
    for (const a of state.artifacts) {
       const p = (a.statMultipliers.strength || 0) + (a.statMultipliers.intelligence || 0) + (a.statMultipliers.speed || 0) + (a.statMultipliers.defense || 0) + (a.statMultipliers.luck || 0) + (a.statMultipliers.talent || 0);
       if (p > maxPower) {
           maxPower = p;
           mostInfluentialArtifact = a;
       }
    }

    // Oldest City
    let oldestCity = state.cities[0] || null;

    return {
       strongestCultivator: strongestCultivator ? `${strongestCultivator.name} (${strongestCultivator.realm})` : "None",
       longestWar: longestWarDuration > 0 ? longestWarDesc : "None",
       mostSuccessfulFaction: mostSuccessfulFaction ? `${mostSuccessfulFaction.name}` : "None",
       deadliestCalamity: deadliestCalamity ? deadliestCalamity.description : "None",
       mostInfluentialArtifact: mostInfluentialArtifact ? mostInfluentialArtifact.name : "None",
       oldestCity: oldestCity ? oldestCity.name : "None"
    };
};

const VisualEffectsLayer = React.memo(({ effects }: { effects: VisualEffect[] }) => {
    return (
        <div className="absolute inset-0 pointer-events-none z-40 overflow-visible">
            {effects.map((fx) => {
                const getCoords = (x: number, y: number) => ({
                    left: 4 + x * 34 + 16,
                    top: 4 + y * 34 + 16
                });
                const origin = getCoords(fx.x, fx.y);
                const color = fx.color ? getRealmColor(fx.color) : '#fff';
                
                if (fx.type === 'attack_trail' && fx.targetX !== undefined && fx.targetY !== undefined) {
                    const target = getCoords(fx.targetX, fx.targetY);
                    const dx = target.left - origin.left;
                    const dy = target.top - origin.top;
                    const angle = Math.atan2(dy, dx) * (180 / Math.PI);
                    const length = Math.sqrt(dx * dx + dy * dy);
                    return (
                        <motion.div
                            key={fx.id}
                            initial={{ width: 0, opacity: fx.intensity }}
                            animate={{ width: length, opacity: 0 }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            style={{
                                position: 'absolute',
                                left: origin.left,
                                top: origin.top,
                                height: 2,
                                backgroundColor: color,
                                transformOrigin: '0 50%',
                                rotate: angle + 'deg',
                                boxShadow: `0 0 8px ${color}`,
                            }}
                        />
                    );
                }
                if (fx.type === 'realm_aura') {
                    return (
                        <motion.div
                            key={fx.id}
                            initial={{ scale: 0.5, opacity: fx.intensity }}
                            animate={{ scale: 3, opacity: 0 }}
                            transition={{ duration: 0.8, ease: "easeOut" }}
                            style={{
                                position: 'absolute',
                                left: origin.left,
                                top: origin.top,
                                width: 32,
                                height: 32,
                                marginLeft: -16,
                                marginTop: -16,
                                borderRadius: '50%',
                                border: `2px solid ${color}`,
                                boxShadow: `inset 0 0 20px ${color}, 0 0 20px ${color}`,
                            }}
                        />
                    );
                }
                if (fx.type === 'clash') {
                    return (
                        <motion.div
                            key={fx.id}
                            initial={{ scale: 0.1, opacity: 1 }}
                            animate={{ scale: 4 * fx.intensity, opacity: 0 }}
                            transition={{ duration: 0.4, ease: "easeOut" }}
                            style={{
                                position: 'absolute',
                                left: origin.left,
                                top: origin.top,
                                width: 32,
                                height: 32,
                                marginLeft: -16,
                                marginTop: -16,
                                borderRadius: '50%',
                                backgroundColor: color,
                                filter: 'blur(4px)',
                            }}
                        />
                    );
                }
                if (fx.type === 'terrain_destruction') {
                    return (
                        <motion.div
                            key={fx.id}
                            initial={{ scale: 1, opacity: 0.8 }}
                            animate={{ opacity: 0 }}
                            transition={{ duration: 3, ease: "easeInOut" }}
                            style={{
                                position: 'absolute',
                                left: origin.left,
                                top: origin.top,
                                width: 48,
                                height: 48,
                                marginLeft: -24,
                                marginTop: -24,
                                borderRadius: '30%',
                                backgroundColor: '#1e1b4b',
                                filter: 'blur(8px)',
                                mixBlendMode: 'multiply',
                            }}
                        />
                    );
                }
                return null;
            })}
        </div>
    );
});

export default function App() {
  const engineRef = useRef<SimulationEngine | null>(null);
  const [liveWorldState, setWorldState] = useState<WorldState | null>(null);
  
  // Zoom & Pan Map States
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const wasDraggingRef = useRef(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);

  // Wheel zoom listener (non-passive to allow e.preventDefault())
  useEffect(() => {
    const container = mapContainerRef.current;
    if (!container) return;

    const handleWheelNative = (e: WheelEvent) => {
      e.preventDefault();
      const zoomFactor = 1.15;
      const direction = e.deltaY < 0 ? 1 : -1;
      
      setZoom(prevZoom => {
        let nextZoom = direction > 0 ? prevZoom * zoomFactor : prevZoom / zoomFactor;
        // Restrict zoom level between 0.4x and 4x
        return Math.min(Math.max(nextZoom, 0.4), 4.0);
      });
    };

    container.addEventListener('wheel', handleWheelNative, { passive: false });
    return () => {
      container.removeEventListener('wheel', handleWheelNative);
    };
  }, []);

  const handleMouseDown = (e: React.MouseEvent) => {
    // Only accept left-click or middle-click
    if (e.button === 0 || e.button === 1) {
      setIsDragging(true);
      setDragStart({ x: e.clientX, y: e.clientY });
      setPanStart({ x: pan.x, y: pan.y });
      wasDraggingRef.current = false;
      if (e.button === 1) {
        e.preventDefault();
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (Math.abs(dx) > 3 || Math.abs(dy) > 3) {
      wasDraggingRef.current = true;
    }
    setPan({
      x: panStart.x + dx,
      y: panStart.y + dy
    });
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleParentClickCapture = (e: React.MouseEvent) => {
    if (wasDraggingRef.current) {
      e.stopPropagation();
      e.preventDefault();
      wasDraggingRef.current = false;
    }
  };

  const handleDoubleClick = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };
  const [isRunning, setIsRunning] = useState(false);
  const [speed, setSpeed] = useState(500); // ms per tick
  const [chronicle, setChronicle] = useState<string>("");
  const [isGeneratingChronicle, setIsGeneratingChronicle] = useState(false);
  const [showTable, setShowTable] = useState(false);
  const [showWeb, setShowWeb] = useState(false);
  const [showDaos, setShowDaos] = useState(false);
  const [showFactionInterface, setShowFactionInterface] = useState(false);
  const [showAlchemy, setShowAlchemy] = useState(false);
  const [showMarket, setShowMarket] = useState(false);
  const [showChronicle, setShowChronicle] = useState(false);
  const [showTechniques, setShowTechniques] = useState(false);
  const [showCreateTechniques, setShowCreateTechniques] = useState(false);
  const [creatingTechniqueCharId, setCreatingTechniqueCharId] = useState<string | null>(null);
  const [showCreateArtifacts, setShowCreateArtifacts] = useState(false);
  const [creatingArtifactCharId, setCreatingArtifactCharId] = useState<string | null>(null);
  const [showArtifacts, setShowArtifacts] = useState(false);
  const [heldTechniqueId, setHeldTechniqueId] = useState<string | null>(null);
  const [heldArtifactId, setHeldArtifactId] = useState<string | null>(null);
  const [pendingDrop, setPendingDrop] = useState<{ techId: string, x: number, y: number } | null>(null);
  const [pendingArtifactDrop, setPendingArtifactDrop] = useState<{ artId: string, x: number, y: number } | null>(null);
  const [archiveSearchQuery, setArchiveSearchQuery] = useState("");
  const [archiveRealmFilter, setArchiveRealmFilter] = useState<Realm | "All">("All");
  const [archiveTab, setArchiveTab] = useState<'all' | 'memories'>('all');
  const [mapMode, setMapMode] = useState<'Terrain' | 'Influence'>('Terrain');
  const [selectedCharId, setSelectedCharId] = useState<string | null>(null);
  const [focusedCharId, setFocusedCharId] = useState<string | null>(null);

  const [historySnapshots, setHistorySnapshots] = useState<WorldState[]>([]);
  const [isHistoryMode, setIsHistoryMode] = useState(false);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [isHistoryPlaying, setIsHistoryPlaying] = useState(false);

  const worldState = (isHistoryMode && historySnapshots[historyIndex]) ? historySnapshots[historyIndex] : liveWorldState;

  useEffect(() => {
    engineRef.current = new SimulationEngine();
    const initialState = engineRef.current.getState();
    setWorldState(initialState);
    setHistorySnapshots([JSON.parse(JSON.stringify(initialState))]);
  }, []);

  useEffect(() => {
    if (engineRef.current) {
      engineRef.current.selectedCharId = selectedCharId;
    }
  }, [selectedCharId]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        const target = e.target as HTMLElement;
        const isInput = target.tagName === 'INPUT' || 
                        target.tagName === 'TEXTAREA' || 
                        target.isContentEditable;
        
        if (!isInput) {
          e.preventDefault();
          setIsRunning(prev => !prev);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    let interval: any;
    if (isRunning && !isHistoryMode) {
      interval = setInterval(() => {
        handleStep();
      }, speed);
    }
    return () => clearInterval(interval);
  }, [isRunning, speed, isHistoryMode]);

  useEffect(() => {
    let interval: any;
    if (isHistoryPlaying && isHistoryMode) {
      interval = setInterval(() => {
        setHistoryIndex(prev => {
          if (prev >= historySnapshots.length - 1) {
            setIsHistoryPlaying(false);
            return prev;
          }
          return prev + 1;
        });
      }, 500); // fixed timelapse speed
    }
    return () => clearInterval(interval);
  }, [isHistoryPlaying, isHistoryMode, historySnapshots.length]);

  const handleStep = () => {
    engineRef.current?.tick();
    const newState = engineRef.current?.getState();
    if (newState) {
      setWorldState(newState);
      // Save snapshot every year
      if (newState.year > 0) {
        setHistorySnapshots(prev => {
          const newSnaps = [...prev, JSON.parse(JSON.stringify(newState))];
          // Limit to max 500 snapshots to prevent memory leak
          if (newSnaps.length > 500) {
             setHistoryIndex(currentIdx => Math.max(0, currentIdx - 1));
             return newSnaps.slice(-500);
          }
          return newSnaps;
        });
      }
    }
  };

  const handleGenerateChronicle = async () => {
    if (!worldState) return;
    setIsGeneratingChronicle(true);
    const text = await generateNarrativeChronicle(worldState);
    setChronicle(text);
    setIsGeneratingChronicle(false);
  };

  const [selectedEntity, setSelectedEntity] = useState<{ type: 'char' | 'faction' | 'region', id: string } | null>(null);
  const [editingName, setEditingName] = useState<{ type: string, id: string, name: string } | null>(null);
  const [editingTraitsId, setEditingTraitsId] = useState<string | null>(null);
  const [isMotionEnabled, setIsMotionEnabled] = useState(true);
  const [showQuickActions, setShowQuickActions] = useState(false);
  const [showCharRadar, setShowCharRadar] = useState(false);

  const handleRename = () => {
    if (!editingName) return;
    if (editingName.type === 'char') {
      engineRef.current?.renameCharacter(editingName.id, editingName.name);
    } else if (editingName.type === 'faction') {
      engineRef.current?.renameFaction(editingName.id, editingName.name);
    } else if (editingName.type === 'region') {
      engineRef.current?.renameRegion(editingName.id, editingName.name);
    }
    setWorldState(engineRef.current?.getState() || null);
    setEditingName(null);
  };

  const handleToggleTrait = (charId: string, trait: string, currentTraits: string[]) => {
    const newTraits = currentTraits.includes(trait)
      ? currentTraits.filter(t => t !== trait)
      : [...currentTraits, trait];
    
    engineRef.current?.updateCharacterTraits(charId, newTraits);
    setWorldState(engineRef.current?.getState() || null);
  };

  const handlePortraitGenerated = (charId: string, url: string) => {
    engineRef.current?.updateCharacterPortrait(charId, url);
    setWorldState(engineRef.current?.getState() || null);
  };

  const handleBannerGenerated = (factionId: string, url: string) => {
    engineRef.current?.updateFactionBanner(factionId, url);
    setWorldState(engineRef.current?.getState() || null);
  };

  const handleGenerateRegionLore = async (region: any) => {
    if (!worldState) return;
    engineRef.current?.setRegionLoreGenerating(region.id, true);
    setWorldState(engineRef.current?.getState() || null);

    const lore = await generateLoreForRegion(region, worldState);
    if (lore) {
      engineRef.current?.updateRegionLore(region.id, lore);
    } else {
      engineRef.current?.setRegionLoreGenerating(region.id, false);
    }
    setWorldState(engineRef.current?.getState() || null);
  };

  const handleGenerateEventLore = async (event: any) => {
    if (!worldState) return;
    engineRef.current?.setEventLoreGenerating(event.id, true);
    setWorldState(engineRef.current?.getState() || null);

    const lore = await generateLoreForEvent(event, worldState);
    if (lore) {
      engineRef.current?.updateEventLore(event.id, lore);
    } else {
      engineRef.current?.setEventLoreGenerating(event.id, false);
    }
    setWorldState(engineRef.current?.getState() || null);
  };

  const aliveCharacters = React.useMemo(() => {
    if (!worldState) return [];
    return worldState.characters.filter(c => c.status === 'Alive');
  }, [worldState?.characters]);

  const displayedCharacters = React.useMemo(() => {
    if (!worldState) return [];
    if (archiveTab === 'memories') {
      const memories = [...(worldState.deceasedArchive || [])];
      
      // Optimize double check with Set
      const memoryIds = new Set(memories.map(m => m.id));
      worldState.characters.forEach(c => {
        if (c.status === 'Dead' && !memoryIds.has(c.id)) {
          memories.push(c);
        }
      });
      return memories
        .filter(char => char.name.toLowerCase().includes(archiveSearchQuery.toLowerCase()))
        .filter(char => archiveRealmFilter === "All" || char.realm === archiveRealmFilter)
        .sort((a, b) => (b.age || 0) - (a.age || 0))
        .slice(0, 100); // Limit to top 100 to prevent browser crash
    } else {
      return worldState.characters
        .filter(char => char.name.toLowerCase().includes(archiveSearchQuery.toLowerCase()))
        .filter(char => archiveRealmFilter === "All" || char.realm === archiveRealmFilter);
    }
  }, [worldState, archiveTab, archiveSearchQuery, archiveRealmFilter]);

  // Pre-calculate entity maps for optimized grid rendering
  const entityMap = React.useMemo(() => {
    if (!worldState) return {};
    const map: Record<string, { chars: typeof aliveCharacters, factions: typeof worldState.factions, region?: (typeof worldState.regions)[0], city?: (typeof worldState.cities)[0] }> = {};
    
    aliveCharacters.forEach(c => {
        const key = `${c.pos.x}-${c.pos.y}`;
        if (!map[key]) map[key] = { chars: [], factions: [] };
        map[key].chars.push(c);
    });
    
    worldState.factions.forEach(f => {
        if (!f.hqPos) return; // Guard against missing hqPos
        const key = `${f.hqPos.x}-${f.hqPos.y}`;
        if (!map[key]) map[key] = { chars: [], factions: [] };
        map[key].factions.push(f);
    });
    
    worldState.regions.forEach(r => {
        const key = `${r.coords.x}-${r.coords.y}`;
        if (!map[key]) map[key] = { chars: [], factions: [] };
        map[key].region = r;
    });

    worldState.cities?.forEach(c => {
        const key = `${c.coords.x}-${c.coords.y}`;
        if (!map[key]) map[key] = { chars: [], factions: [] };
        map[key].city = c;
    });
    
    return map;
  }, [aliveCharacters, worldState?.factions, worldState?.regions, worldState?.cities]);

  const gridData = React.useMemo(() => {
    if (!worldState) return [];
    return worldState.grid.map((row, y) => 
      row.map((biome, x) => ({
        x, y, biome,
        data: {
            ...(entityMap[`${x}-${y}`] || { chars: [], factions: [] }),
            influenceFactionId: worldState.tileInfluences[`${x},${y}`],
            hasTechnique: !!worldState.tileInfluences[`tech-${x},${y}`],
            hasArtifact: !!worldState.tileInfluences[`art-${x},${y}`],
            hasLegacy: worldState.legacies.some(l => !l.claimedById && l.location && l.location.x === x && l.location.y === y),
            hasCity: !!entityMap[`${x}-${y}`]?.city,
            // New fields
            qiStability: entityMap[`${x}-${y}`]?.region?.qiStability ?? 1.0,
            isCollapsed: !!entityMap[`${x}-${y}`]?.region?.isCollapsed,
            isSecret: !!entityMap[`${x}-${y}`]?.region?.isSecret
        }
      }))
    );
  }, [worldState?.grid, worldState?.tileInfluences, entityMap]);

  const factionColors = React.useMemo(() => {
    const colors: Record<string, string> = {};
    worldState?.factions.forEach(f => {
      colors[f.id] = f.color;
    });
    return colors;
  }, [worldState?.factions]);

  const cachedStats = React.useMemo(() => {
     if (!worldState || worldState.year < 1000) return null;
     return generateEndOfAgeStats(worldState);
  }, [worldState ? Math.floor(worldState.year / 10) : null]);

  if (!worldState) return <div className="bg-[#07090d] min-h-screen flex items-center justify-center text-emerald-400 font-mono">Initializing World Instance...</div>;

  return (
    <div className="bg-[#0b0e14] min-h-screen text-slate-200 font-sans p-4 overflow-hidden relative flex flex-col">
      {/* Phenomena Bar */}
      <AnimatePresence>
        {worldState.activePhenomenon && (
          <motion.div 
            initial={{ y: -50, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: -50, opacity: 0 }}
            className="w-full bg-purple-500/10 border-b border-purple-500/30 p-2 flex items-center justify-center gap-4 z-50 shrink-0"
          >
            <ShieldAlert className="text-purple-400 animate-pulse" size={16} />
            <div className="flex gap-2 items-baseline">
                <span className="text-xs font-black uppercase text-purple-400 tracking-widest">{worldState.activePhenomenon.name}:</span>
                <span className="text-[11px] text-slate-300 font-medium italic">{worldState.activePhenomenon.description} ({worldState.activePhenomenon.duration}y)</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="max-w-[1700px] mx-auto w-full flex-1 flex flex-col min-h-0 bg-black/20 border border-white/5 rounded-3xl overflow-hidden mt-2">
        
        {/* Top Navigation / Controls */}
        <header className="flex flex-wrap justify-between items-center p-4 bg-white/5 border-b border-white/5 shrink-0 gap-4">
          <div className="flex items-center gap-4">
            <div className="flex flex-col">
                <h1 className="text-lg font-black tracking-tight text-white uppercase flex items-center gap-2">
                  AI Cultivation World Simulator
                </h1>
                <p className="text-[9px] text-slate-500 uppercase tracking-[0.3em] font-bold">Cycle {worldState.year} • {worldState.era} • Spirit Qi {worldState.spiritQi.toFixed(0)}%</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap justify-end">
              <button 
                onClick={() => setShowFactionInterface(!showFactionInterface)}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  showFactionInterface ? "bg-purple-500 text-white border-purple-500 shadow-lg shadow-purple-500/20" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="Grand Sects Overview"
              >
                <Medal size={14} /> Sects
              </button>
              <button 
                onClick={() => setShowAlchemy(!showAlchemy)}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  showAlchemy ? "bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-500/20" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="Alchemy & Pills"
              >
                <FlaskConical size={14} /> Alchemy
              </button>
              <button 
                onClick={() => setShowMarket(!showMarket)}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  showMarket ? "bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-500/20" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="Sect Commerce & Resource Market"
              >
                <Coins size={14} /> Market
              </button>
              <button 
                onClick={() => setShowWeb(!showWeb)}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  showWeb ? "bg-emerald-500 text-black border-emerald-500 shadow-lg shadow-emerald-500/20" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="Karmic Relationship Web"
              >
                <Network size={14} /> Fates
              </button>
              <button 
                onClick={() => setShowDaos(!showDaos)}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  showDaos ? "bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-500/20" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="Laws of the World"
              >
                <Sparkles size={14} /> Daos
              </button>
              <button 
                onClick={() => setShowChronicle(!showChronicle)}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  showChronicle ? "bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-500/20" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="AI World Chronicle"
              >
                <ScrollText size={14} /> Chronicle
              </button>
              <button 
                onClick={() => setShowArtifacts(!showArtifacts)}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  showArtifacts ? "bg-amber-500 text-black border-amber-500 shadow-lg shadow-amber-500/20" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="Artifact Management"
              >
                <Box size={14} /> Artifacts
              </button>
              <button 
                onClick={() => setShowTechniques(!showTechniques)}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  showTechniques ? "bg-emerald-500 text-black border-emerald-500 shadow-lg shadow-emerald-500/20" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="Techniques Management"
              >
                <Book size={14} /> Techniques
              </button>
              <button 
                onClick={() => setShowTable(!showTable)}
                className="p-2 bg-white/5 text-white hover:bg-white/10 rounded-xl border border-white/5 transition-all text-[10px] font-bold uppercase flex items-center gap-2"
              >
                <Users size={14} /> Archive
              </button>
              <button 
                onClick={() => {
                  if (!isHistoryMode) {
                    setHistoryIndex(historySnapshots.length - 1);
                    setIsRunning(false); // Pause simulation when entering history mode
                  }
                  setIsHistoryMode(!isHistoryMode);
                }}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  isHistoryMode ? "bg-indigo-500 text-white border-indigo-500 shadow-lg shadow-indigo-500/20 animate-pulse" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="Civilization Documentary Mode"
              >
                <History size={14} /> Hist.
              </button>

              <div className="w-px h-6 bg-white/10 mx-2" />
              
              <button 
                onClick={() => {
                  const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(worldState));
                  const downloadAnchorNode = document.createElement('a');
                  downloadAnchorNode.setAttribute("href", dataStr);
                  downloadAnchorNode.setAttribute("download", `world_state_year_${worldState?.year || 0}.json`);
                  document.body.appendChild(downloadAnchorNode);
                  downloadAnchorNode.click();
                  downloadAnchorNode.remove();
                }}
                className="p-2 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 rounded-xl border border-emerald-500/20 transition-all text-[10px] font-bold uppercase flex items-center gap-2"
                title="Save World State"
              >
                Save
              </button>
              
              <label 
                className="p-2 bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 rounded-xl border border-blue-500/20 transition-all text-[10px] font-bold uppercase flex items-center gap-2 cursor-pointer"
                title="Load World State"
              >
                Load
                <input 
                    type="file" 
                    className="hidden" 
                    accept=".json"
                    onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const reader = new FileReader();
                        reader.onload = (event) => {
                            try {
                                const state = JSON.parse(event.target?.result as string);
                                if (state && state.characters && state.factions) {
                                    engineRef.current?.loadState(state);
                                    setWorldState(engineRef.current?.getState() || null);
                                } else {
                                     console.error("Invalid save file structure.");
                                }
                            } catch (err) {
                                console.error("Failed to parse save file", err);
                            }
                        };
                        reader.readAsText(file);
                        e.target.value = "";
                    }}
                />
              </label>

              <div className="w-px h-6 bg-white/10 mx-2" />
              
              <button 
                onClick={() => setMapMode(mapMode === 'Terrain' ? 'Influence' : 'Terrain')}
                className={cn(
                  "p-2 rounded-xl border transition-all flex items-center gap-2 text-[10px] font-bold uppercase",
                  mapMode === 'Influence' ? "bg-purple-500 text-white border-purple-500 shadow-lg shadow-purple-500/20" : "bg-white/5 text-white hover:bg-white/10 border-white/5"
                )}
                title="Toggle Sect Influence Map"
              >
                <Map size={14} /> {mapMode}
              </button>

              <div className="w-px h-6 bg-white/10 mx-2" />
              
              <div className="flex items-center gap-1 bg-black/20 rounded-xl p-1 border border-white/5 mr-2">
                <button
                    onClick={() => setIsMotionEnabled(!isMotionEnabled)}
                    className={cn(
                      "p-2 rounded-lg transition-all flex items-center gap-1.5 text-[9px] font-black uppercase mr-1",
                      isMotionEnabled ? "bg-emerald-500/20 text-emerald-400" : "text-slate-500 hover:text-slate-300 bg-white/5"
                    )}
                    title={isMotionEnabled ? "Disable UI Animations" : "Enable UI Animations"}
                >
                    {isMotionEnabled ? <Video size={12} /> : <VideoOff size={12} />} FX
                </button>
                <div className="w-px h-4 bg-white/10 mx-1" />
                {[
                  { label: 'Normal', ms: 1000, icon: Play },
                  { label: 'Fast', ms: 500, icon: FastForward },
                  { label: 'Hyper', ms: 100, icon: Zap }
                ].map((s) => (
                  <button
                    key={s.label}
                    onClick={() => setSpeed(s.ms)}
                    className={cn(
                      "p-2 rounded-lg transition-all flex items-center gap-1.5 text-[9px] font-black uppercase",
                      speed === s.ms ? "bg-white/10 text-white" : "text-slate-500 hover:text-slate-300"
                    )}
                    title={s.label}
                  >
                    <s.icon size={12} />
                  </button>
                ))}
              </div>

              <button 
                onClick={() => setIsRunning(!isRunning)}
                className={cn(
                  "p-2 rounded-xl transition-all border border-white/10",
                  isRunning ? "bg-red-500/20 text-red-400" : "bg-emerald-500/20 text-emerald-400"
                )}
                title={isRunning ? "Pause (Space)" : "Play (Space)"}
              >
                {isRunning ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button 
                onClick={handleStep}
                className="p-2 bg-white/5 text-white hover:bg-white/10 rounded-xl border border-white/10 transition-all font-bold text-[10px] uppercase"
                disabled={isRunning}
              >
                Next Year
              </button>
          </div>
        </header>

        <div className="flex flex-1 min-h-0 overflow-hidden">
          {/* Main Map View */}
          <main 
             ref={mapContainerRef}
             onMouseDown={handleMouseDown}
             onMouseMove={handleMouseMove}
             onMouseUp={handleMouseUp}
             onMouseLeave={handleMouseUp}
             onClickCapture={handleParentClickCapture}
             onDoubleClick={handleDoubleClick}
             className="flex-1 overflow-hidden p-6 bg-black/40 flex items-center justify-center relative select-none cursor-grab active:cursor-grabbing"
          >
             <div 
                style={{ 
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: 'center',
                    transition: isDragging ? 'none' : 'transform 0.15s cubic-bezier(0.16, 1, 0.3, 1)',
                    width: 'fit-content'
                }}
             >
                 <div 
                    className="grid gap-0.5 border border-white/10 p-1 bg-white/10 rounded shadow-2xl relative"
                    style={{ 
                        gridTemplateColumns: `repeat(${worldState.grid.length}, minmax(0, 1fr))`,
                        width: 'fit-content'
                    }}
                 >
                    {gridData.map((row, _y) => (
                        row.map((tile) => (
                            <GridTile 
                                key={`${tile.x}-${tile.y}`}
                                tile={tile}
                                isSelected={selectedEntity?.type === 'region' && selectedEntity.id === `pos-${tile.x}-${tile.y}`}
                                focusedCharId={focusedCharId}
                                onSelectRegion={(x, y) => setSelectedEntity({ type: 'region', id: `pos-${x}-${y}` })}
                                onSelectFaction={(id) => setSelectedEntity({ type: 'faction', id })}
                                onSelectChar={(id) => setSelectedEntity({ type: 'char', id })}
                                isMotionEnabled={isMotionEnabled}
                                mapMode={mapMode}
                                factionColors={factionColors}
                                heldTechniqueId={heldTechniqueId}
                                heldArtifactId={heldArtifactId}
                                onDropTechnique={(x, y) => {
                                    if (heldTechniqueId) {
                                        setPendingDrop({ techId: heldTechniqueId, x, y });
                                    }
                                }}
                                onDropArtifact={(x, y) => {
                                    if (heldArtifactId) {
                                        setPendingArtifactDrop({ artId: heldArtifactId, x, y });
                                    }
                                }}
                            />
                        ))
                    ))}
                    {(worldState.visualEffects?.length || 0) > 0 && (
                        <VisualEffectsLayer effects={worldState.visualEffects!} />
                    )}
                 </div>
             </div>

             {/* Floating Zoom & Pan Controls overlay */}
             <div id="map-controls" className="absolute bottom-6 left-6 z-30 flex items-center gap-1.5 bg-slate-900/90 border border-white/10 p-1.5 rounded-2xl shadow-xl backdrop-blur-md">
                 <button 
                     onClick={(e) => { e.stopPropagation(); setZoom(z => Math.min(z * 1.25, 4)); }}
                     className="p-2 hover:bg-white/10 rounded-xl transition-colors text-slate-300 hover:text-white"
                     title="Zoom In"
                 >
                     <ZoomIn size={16} />
                 </button>
                 <button 
                     onClick={(e) => { e.stopPropagation(); setZoom(z => Math.max(z / 1.25, 0.4)); }}
                     className="p-2 hover:bg-white/10 rounded-xl transition-colors text-slate-300 hover:text-white"
                     title="Zoom Out"
                 >
                     <ZoomOut size={16} />
                 </button>
                 <button 
                     onClick={(e) => { e.stopPropagation(); setZoom(1); setPan({ x: 0, y: 0 }); }}
                     className="px-3 py-1.5 hover:bg-white/10 rounded-xl transition-colors text-slate-300 hover:text-white text-xs font-mono font-black flex items-center gap-1.5 border border-white/5 bg-black/20"
                     title="Reset View"
                 >
                     <RotateCcw size={12} />
                     <span>{Math.round(zoom * 100)}%</span>
                 </button>
                 <div className="h-4 w-px bg-white/10 mx-1" />
                 <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider px-2">Scroll/Pinch to zoom • Drag to pan</span>
             </div>

             {/* Documentary Mode Overlay */}
             <AnimatePresence>
                 {isHistoryMode && (
                     <motion.div
                         initial={{ y: 50, opacity: 0 }}
                         animate={{ y: 0, opacity: 1 }}
                         exit={{ y: 50, opacity: 0 }}
                         className="absolute bottom-6 mx-auto left-0 right-0 w-[600px] z-40 bg-slate-900/90 border border-indigo-500/30 p-4 rounded-2xl shadow-2xl backdrop-blur-xl flex flex-col gap-3"
                     >
                         <div className="flex items-center justify-between">
                             <h3 className="text-xs font-black uppercase text-indigo-400 tracking-widest flex items-center gap-2">
                               <History size={14} /> Civilization Documentary
                             </h3>
                             <span className="text-sm font-black text-white">Year {historySnapshots[historyIndex]?.year || 0}</span>
                         </div>
                         <div className="flex items-center gap-4">
                             <button
                                 onClick={() => setIsHistoryPlaying(!isHistoryPlaying)}
                                 className="w-10 h-10 shrink-0 bg-indigo-500 hover:bg-indigo-400 text-white rounded-full flex items-center justify-center transition-colors shadow-lg shadow-indigo-500/30"
                             >
                                 {isHistoryPlaying ? <Pause size={16} /> : <Play size={16} />}
                             </button>
                             <div className="flex-1">
                                 <input
                                     type="range"
                                     min={0}
                                     max={historySnapshots.length - 1}
                                     value={historyIndex}
                                     onChange={(e) => {
                                         setIsHistoryPlaying(false);
                                         setHistoryIndex(parseInt(e.target.value));
                                     }}
                                     className="w-full accent-indigo-500 h-2 bg-slate-800 rounded-full appearance-none outline-hidden cursor-pointer"
                                 />
                                 <div className="flex justify-between text-[9px] text-slate-500 font-bold uppercase mt-1">
                                     <span>Era: {historySnapshots[historyIndex]?.era || 'Unknown'}</span>
                                     <span>{historySnapshots.length} Snapshots</span>
                                 </div>
                             </div>
                         </div>
                     </motion.div>
                 )}
             </AnimatePresence>
          </main>

          {/* Right Sidebar - Detail View */}
          <aside className="w-[360px] bg-white/5 border-l border-white/5 flex flex-col min-h-0 backdrop-blur-md">
            <div className="flex-1 overflow-y-auto custom-scrollbar p-6">
                <AnimatePresence mode="wait">
                    {selectedEntity ? (
                        <motion.div 
                            key={selectedEntity.id}
                            initial={{ x: 20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            exit={{ x: -20, opacity: 0 }}
                            className="space-y-6"
                        >
                            {(() => {
                                if (selectedEntity.type === 'char') {
                                    const char = worldState.characters.find(c => c.id === selectedEntity.id);
                                    if (!char) return null;
                                    const faction = worldState.factions.find(f => f.id === char.factionId);
                                    const factionName = faction ? faction.name : (char.factionName || "Rogue Cultivator");
                                    const isFocused = focusedCharId === char.id;

                                    return (
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-4">
                                                <div className="relative">
                                                  <CharacterPortrait 
                                                    character={char} 
                                                    onPortraitGenerated={handlePortraitGenerated} 
                                                    size="md"
                                                  />
                                                  <button
                                                      onClick={() => setFocusedCharId(isFocused ? null : char.id)}
                                                      className={cn(
                                                        "absolute -bottom-2 -right-2 p-1.5 rounded-lg border shadow-lg transition-all",
                                                        isFocused ? "bg-blue-500 text-white border-blue-400" : "bg-white/10 text-slate-400 border-white/10 hover:bg-white/20"
                                                      )}
                                                      title="Follow Character"
                                                  >
                                                      {isFocused ? <EyeOff size={12} /> : <Eye size={12} />}
                                                  </button>
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 group/title text-white">
                                                      {editingName?.id === char.id ? (
                                                        <div className="flex items-center gap-1 w-full">
                                                          <input 
                                                            autoFocus
                                                            className="bg-white/10 border border-emerald-500/50 rounded px-2 py-1 text-sm font-black uppercase text-white w-full outline-hidden"
                                                            value={editingName.name}
                                                            onChange={(e) => setEditingName({ ...editingName, name: e.target.value })}
                                                            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                                                          />
                                                          <button onClick={handleRename} className="p-1 hover:text-emerald-400 text-slate-400">
                                                            <Check size={14} />
                                                          </button>
                                                          <button onClick={() => setEditingName(null)} className="p-1 hover:text-red-400 text-slate-400">
                                                            <X size={14} />
                                                          </button>
                                                        </div>
                                                      ) : (
                                                        <>
                                                          <h3 className="text-xl font-black uppercase">{char.name}</h3>
                                                          <button 
                                                            onClick={() => setEditingName({ type: 'char', id: char.id, name: char.name })}
                                                            className="p-1 opacity-0 group-hover/title:opacity-100 hover:text-emerald-400 transition-all text-slate-500"
                                                          >
                                                            <Pencil size={12} />
                                                          </button>
                                                        </>
                                                      )}
                                                    </div>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest leading-tight">
                                                        {char.race} • {char.status}
                                                    </p>
                                                    <p className="text-xs font-black text-emerald-400 uppercase mt-0.5">
                                                        {char.realm} {char.realm !== Realm.Godhood && char.realm !== Realm.Mortal && char.minorRealm}
                                                        {char.dao && <span className="ml-2 text-[10px] text-amber-500 bg-amber-500/10 px-1 py-0.5 rounded border border-amber-500/20">{char.dao}</span>}
                                                    </p>
                                                    <div className="mt-2 space-y-1">
                                                      <div className="flex justify-between items-center text-[10px] font-black uppercase text-red-500 tracking-tighter">
                                                        <span>HP</span>
                                                        <span>{Math.floor(char.health)} / {char.maxHealth}</span>
                                                      </div>
                                                      <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                                                        <div 
                                                          className="h-full bg-red-500 transition-all duration-500" 
                                                          style={{ width: `${(char.health / char.maxHealth) * 100}%` }}
                                                        />
                                                      </div>
                                                    </div>
                                                    {char.cultivationProgress >= char.requiredProgress * 0.99 && char.status === 'Alive' && RealmHierarchy.indexOf(char.realm) >= 6 && char.realm !== Realm.Godhood && (
                                                      <div className="mt-1 flex items-center gap-2">
                                                        <div className="h-1.5 flex-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                                          <div 
                                                            className="h-full bg-amber-500 shadow-[0_0_10px_rgba(245,158,11,0.5)] transition-all" 
                                                            style={{ width: `${Math.min(100, (char.battlesWon / (RealmHierarchy.indexOf(char.realm) * 2 || 1)) * 50 + (char.questsCompleted / (Math.floor(RealmHierarchy.indexOf(char.realm) / 2) || 1)) * 50)}%` }}
                                                          />
                                                        </div>
                                                        <span className="text-[8px] font-black text-amber-500 uppercase tracking-tighter">Bottleneck</span>
                                                      </div>
                                                    )}
                                                    <div className="flex flex-wrap gap-1 mt-1.5 items-center">
                                                      {char.traits?.map(trait => (
                                                        <div key={trait} className="relative group/trait">
                                                          <span className="text-[7px] font-black uppercase bg-white/10 text-slate-300 px-1 py-0.5 rounded border border-white/5 tracking-wider cursor-help">
                                                            {trait}
                                                          </span>
                                                          <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/trait:block bg-[#0f172a] text-[8px] p-2 rounded-lg shadow-2xl border border-emerald-500/30 z-[100] w-32 text-center pointer-events-none">
                                                            <p className="text-emerald-400 font-black mb-1 italic">{trait}</p>
                                                            <p className="text-slate-300 font-medium leading-tight">{TRAIT_DESCRIPTIONS[trait]}</p>
                                                          </div>
                                                        </div>
                                                      ))}
                                                      <button 
                                                        onClick={() => setEditingTraitsId(editingTraitsId === char.id ? null : char.id)}
                                                        className="p-1 hover:text-emerald-400 transition-all text-slate-500"
                                                        title="Edit Traits"
                                                      >
                                                        {editingTraitsId === char.id ? <Check size={10} /> : <Pencil size={10} />}
                                                      </button>
                                                    </div>

                                                    {editingTraitsId === char.id && (
                                                      <div className="mt-3 p-3 bg-white/5 rounded-xl border border-white/10 grid grid-cols-3 gap-1">
                                                        {AVAILABLE_TRAITS.map(trait => {
                                                          const isSelected = char.traits?.includes(trait);
                                                          return (
                                                            <div key={trait} className="relative group/trait-edit min-w-0">
                                                              <button
                                                                onClick={() => handleToggleTrait(char.id, trait, char.traits || [])}
                                                                className={cn(
                                                                  "w-full text-[8px] font-black uppercase py-1 px-1.5 rounded border transition-all truncate",
                                                                  isSelected 
                                                                    ? "bg-emerald-500/20 border-emerald-500/40 text-emerald-400" 
                                                                    : "bg-white/5 border-white/5 text-slate-500 hover:bg-white/10"
                                                                )}
                                                              >
                                                                {trait}
                                                              </button>
                                                              <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/trait-edit:block bg-[#0f172a] text-[8px] p-2 rounded-lg shadow-2xl border border-emerald-500/30 z-[100] w-32 text-center pointer-events-none">
                                                                <p className="text-emerald-400 font-black mb-1 italic">{trait}</p>
                                                                <p className="text-slate-300 font-medium leading-tight">{TRAIT_DESCRIPTIONS[trait]}</p>
                                                              </div>
                                                            </div>
                                                          );
                                                        })}
                                                      </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Interventions */}
                                            {char.status === 'Alive' && (
                                              <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                  <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                                                      <Wand2 size={12} /> Divine Intervention
                                                  </h4>
                                                  <div className="grid grid-cols-4 gap-2">
                                                      <button 
                                                        onClick={() => { engineRef.current?.bestowQi(char.id); setWorldState(engineRef.current?.getState() || null); }}
                                                        className="flex flex-col items-center gap-1 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-all text-emerald-400"
                                                        title="Bestow Breakthrough Qi"
                                                      >
                                                          <Zap size={14} />
                                                          <span className="text-[8px] font-black uppercase">Qi</span>
                                                      </button>
                                                      <button 
                                                        onClick={() => { engineRef.current?.heal(char.id); setWorldState(engineRef.current?.getState() || null); }}
                                                        className="flex flex-col items-center gap-1 p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 hover:bg-blue-500/20 transition-all text-blue-400"
                                                        title="Restore Vitality"
                                                      >
                                                          <Heart size={14} />
                                                          <span className="text-[8px] font-black uppercase">Heal</span>
                                                      </button>
                                                      <button 
                                                        onClick={() => { engineRef.current?.curse(char.id); setWorldState(engineRef.current?.getState() || null); }}
                                                        className="flex flex-col items-center gap-1 p-2 rounded-xl bg-red-500/10 border border-red-500/20 hover:bg-red-500/20 transition-all text-red-400"
                                                        title="Inflict Misfortune"
                                                      >
                                                          <Skull size={14} />
                                                          <span className="text-[8px] font-black uppercase">Curse</span>
                                                      </button>
                                                      <button 
                                                        onClick={() => { engineRef.current?.bestowProphecy(char.id); setWorldState(engineRef.current?.getState() || null); }}
                                                        className="flex flex-col items-center gap-1 p-2 rounded-xl bg-purple-500/10 border border-purple-500/20 hover:bg-purple-500/20 transition-all text-purple-400"
                                                        title="Bestow Destiny"
                                                      >
                                                          <Eye size={14} />
                                                          <span className="text-[8px] font-black uppercase">Destiny</span>
                                                      </button>
                                                  </div>
                                              </div>
                                            )}

                                            <div className="grid grid-cols-2 gap-2">
                                                {[
                                                    { label: 'Strength', val: Math.floor(char.strength), icon: Swords, color: 'text-red-400' },
                                                    { label: 'Defense', val: Math.floor(char.defense), icon: ShieldAlert, color: 'text-blue-400' },
                                                    { label: 'Speed', val: Math.floor(char.speed), icon: Wind, color: 'text-cyan-400' },
                                                    { label: 'Intelligence', val: Math.floor(char.intelligence), icon: Book, color: 'text-purple-400' },
                                                    { label: 'Talent', val: char.talent, icon: Star, color: 'text-yellow-500' },
                                                    { label: 'Cultivation', val: `${Math.floor(char.cultivationProgress)} / ${char.requiredProgress}`, icon: Sword, color: 'text-emerald-500' },
                                                    { label: 'Luck', val: char.luck, icon: Zap, color: 'text-blue-500' },
                                                    { label: 'Karma', val: char.karma, icon: Scale, color: 'text-indigo-400' },
                                                    { label: 'Renown', val: char.renown || 0, icon: Medal, color: 'text-amber-400' },
                                                    { label: 'Age', val: `${char.age}/${char.maxAge}`, icon: History, color: 'text-slate-500' },
                                                    ...(char.factionId ? [
                                                      { label: 'Role', val: char.factionRole || 'None', icon: Medal, color: 'text-purple-400' },
                                                      { label: 'Loyalty', val: char.loyalty || 0, icon: Heart, color: 'text-pink-400' },
                                                      { label: 'Ambition', val: char.ambition || 0, icon: Zap, color: 'text-orange-400' }
                                                    ] : [])
                                                ].map(stat => {
                                                    const influencingTraits = char.traits?.filter(t => 
                                                      TRAIT_STAT_INFLUENCE[t]?.includes(stat.label)
                                                    ) || [];
                                                    const statKey = stat.label.toLowerCase() as 'strength' | 'defense' | 'intelligence' | 'speed';
                                                    const influencingTechniques = char.techniques?.filter(t => t.statMultipliers && t.statMultipliers[statKey] !== undefined && t.statMultipliers[statKey] !== 1) || [];
                                                    const influencingArtifacts = char.artifacts?.filter(a => a.statMultipliers && a.statMultipliers[statKey] !== undefined && a.statMultipliers[statKey] !== 1) || [];
                                                    const hasInfluence = influencingTraits.length > 0 || influencingTechniques.length > 0 || influencingArtifacts.length > 0;

                                                    return (
                                                      <div key={stat.label} className={cn(
                                                        "p-3 bg-white/5 border border-white/5 rounded-xl relative group/stat transition-all",
                                                        hasInfluence && "border-emerald-500/20 bg-emerald-500/5"
                                                      )}>
                                                          <div className="flex items-center justify-between mb-1">
                                                              <div className="flex items-center gap-2 opacity-50">
                                                                  <stat.icon size={10} />
                                                                  <span className="text-[9px] font-black uppercase tracking-widest">{stat.label}</span>
                                                              </div>
                                                              {hasInfluence && (
                                                                <motion.div 
                                                                  animate={{ scale: [1, 1.2, 1] }} 
                                                                  transition={{ repeat: Infinity, duration: 2 }}
                                                                  className="text-emerald-400"
                                                                >
                                                                  <Sparkles size={10} />
                                                                </motion.div>
                                                              )}
                                                          </div>
                                                          <p className={cn("text-sm font-black uppercase", stat.color)}>{stat.val}</p>
                                                          
                                                          {hasInfluence && (
                                                            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 hidden group-hover/stat:block bg-[#0f172a] text-[8px] p-2 rounded-lg shadow-2xl border border-emerald-500/30 z-[100] w-32 text-center pointer-events-none">
                                                              {influencingTraits.length > 0 && (
                                                                <>
                                                                    <p className="text-emerald-400 font-black mb-1 uppercase tracking-tighter">Trait Influences:</p>
                                                                    {influencingTraits.map(t => (
                                                                      <p key={t} className="text-slate-300 font-medium">✨ {t}</p>
                                                                    ))}
                                                                </>
                                                              )}
                                                              {influencingTechniques.length > 0 && (
                                                                <>
                                                                    <p className="text-blue-400 font-black mt-2 mb-1 uppercase tracking-tighter">Technique Influences:</p>
                                                                    {influencingTechniques.map(t => (
                                                                      <p key={t.id} className="text-slate-300 font-medium">📜 {t.name}</p>
                                                                    ))}
                                                                </>
                                                              )}
                                                              {influencingArtifacts.length > 0 && (
                                                                <>
                                                                    <p className="text-amber-400 font-black mt-2 mb-1 uppercase tracking-tighter">Artifact Influences:</p>
                                                                    {influencingArtifacts.map(a => (
                                                                      <p key={a.id} className="text-slate-300 font-medium">✨ {a.name}</p>
                                                                    ))}
                                                                </>
                                                              )}
                                                            </div>
                                                          )}
                                                      </div>
                                                    );
                                                })}
                                            </div>

                                            <div className="flex justify-end">
                                                <button 
                                                    onClick={() => setShowCharRadar(!showCharRadar)}
                                                    className="bg-white/5 hover:bg-white/10 px-3 py-1.5 rounded-lg text-[10px] font-bold text-slate-400 hover:text-white uppercase tracking-widest flex items-center gap-2 transition-all border border-white/10"
                                                >
                                                    {showCharRadar ? <EyeOff size={12} /> : <Eye size={12} />} Radar Comparison
                                                </button>
                                            </div>

                                            {showCharRadar && (
                                                <div className="h-64 bg-[#0b0e14] border border-white/10 rounded-2xl p-4 flex flex-col justify-center items-center relative overflow-hidden">
                                                    {(() => {
                                                        const living = worldState.characters.filter(c => c.status === 'Alive');
                                                        const avgStr = living.reduce((a, b) => a + b.strength, 0) / (living.length || 1);
                                                        const avgDef = living.reduce((a, b) => a + b.defense, 0) / (living.length || 1);
                                                        const avgSpd = living.reduce((a, b) => a + b.speed, 0) / (living.length || 1);
                                                        const avgInt = living.reduce((a, b) => a + b.intelligence, 0) / (living.length || 1);
                                                        const avgLuck = living.reduce((a, b) => a + b.luck, 0) / (living.length || 1);

                                                        const data = [
                                                            { subject: 'STR', char: char.strength, avg: avgStr, fullMark: 150 },
                                                            { subject: 'DEF', char: char.defense, avg: avgDef, fullMark: 150 },
                                                            { subject: 'SPD', char: char.speed, avg: avgSpd, fullMark: 150 },
                                                            { subject: 'INT', char: char.intelligence, avg: avgInt, fullMark: 150 },
                                                            { subject: 'LUK', char: char.luck * 10, avg: avgLuck * 10, fullMark: 150 } // Scale luck for visual parity
                                                        ];

                                                        return (
                                                            <ResponsiveContainer width="100%" height="100%">
                                                                <RadarChart cx="50%" cy="50%" outerRadius="70%" data={data}>
                                                                    <PolarGrid stroke="#334155" />
                                                                    <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 'bold' }} />
                                                                    <Radar name="Character" dataKey="char" stroke="#10b981" fill="#10b981" fillOpacity={0.5} />
                                                                    <Radar name="Average" dataKey="avg" stroke="#64748b" fill="#64748b" fillOpacity={0.3} />
                                                                    <Legend iconType="circle" wrapperStyle={{ fontSize: '10px' }} />
                                                                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid rgba(255,255,255,0.1)', fontSize: '10px' }} />
                                                                </RadarChart>
                                                            </ResponsiveContainer>
                                                        );
                                                    })()}
                                                </div>
                                            )}

                                            <div className="space-y-4">
                                                {char.prophecies && char.prophecies.length > 0 && (
                                                    <div className="p-4 bg-purple-500/10 border border-purple-500/20 rounded-2xl relative overflow-hidden group">
                                                        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-30 mix-blend-overlay"></div>
                                                        <h4 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2 relative z-10">
                                                            <Eye size={12} /> Destinies & Prophecies
                                                        </h4>
                                                        <div className="space-y-3 relative z-10">
                                                            {char.prophecies.map((prophecy, idx) => (
                                                                <div key={idx} className="bg-[#0b0e14]/50 border border-purple-500/30 p-2 rounded-lg">
                                                                    <div className="text-[12px] font-black text-purple-300 uppercase truncate">"{prophecy.title}"</div>
                                                                    <div className="text-[10px] text-purple-200/70 font-medium italic mt-1 leading-snug">{prophecy.description}</div>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                        <Network size={12} /> Current Affinity
                                                    </h4>
                                                    <p className="text-sm font-bold text-white uppercase truncate">
                                                        {factionName}
                                                    </p>
                                                    <p className="text-[10px] text-slate-500 mt-1 italic uppercase tracking-tighter">
                                                        Status: {char.currentTask || "Idle Cultivation"}
                                                    </p>
                                                </div>

                                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <Book size={12} /> Techniques
                                                        </div>
                                                        {RealmHierarchy.indexOf(char.realm) >= RealmHierarchy.indexOf(Realm.DaoSeeking) && (
                                                            <button 
                                                                onClick={() => {
                                                                    setCreatingTechniqueCharId(char.id);
                                                                    setShowCreateTechniques(true);
                                                                }}
                                                                className="text-emerald-400 hover:text-emerald-300 font-bold text-[9px] uppercase"
                                                            >
                                                                + Create
                                                            </button>
                                                        )}
                                                    </h4>
                                                    {char.techniques?.length > 0 ? (
                                                        <div className="space-y-2">
                                                            {char.techniques?.map(tech => (
                                                                <div key={tech.id} className="text-[11px] text-slate-300 font-medium">
                                                                    <span className="text-emerald-400 font-bold">{tech.name}</span>: {tech.description}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="text-[10px] text-slate-500 italic">No techniques known.</p>
                                                    )}
                                                </div>

                                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 flex items-center justify-between">
                                                        <div className="flex items-center gap-2">
                                                            <Box size={12} /> Artifacts
                                                        </div>
                                                        {RealmHierarchy.indexOf(char.realm) >= RealmHierarchy.indexOf(Realm.SpiritSevering) && (
                                                                                                                        <button 
                                                                onClick={() => {
                                                                    setCreatingArtifactCharId(char.id);
                                                                    setShowCreateArtifacts(true);
                                                                }}
                                                                className="text-amber-400 hover:text-amber-300 font-bold text-[9px] uppercase"
                                                            >
                                                                + Create
                                                            </button>
                                                        )}
                                                    </h4>
                                                    {char.artifacts?.length > 0 ? (
                                                        <div className="space-y-2">
                                                            {char.artifacts?.map(art => (
                                                                <div key={art.id} className="text-[11px] text-slate-300 font-medium">
                                                                    <span className="text-amber-400 font-bold">{art.name}</span>: {art.description}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    ) : (
                                                        <p className="text-[10px] text-slate-500 italic">No artifacts equipped.</p>
                                                    )}
                                                </div>

                                                {char.inventory && Object.keys(char.inventory).length > 0 && (
                                                  <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                      <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                                                          <Briefcase size={12} /> Individual Inventory
                                                      </h4>
                                                      <div className="flex flex-wrap gap-2">
                                                          {Object.entries(char.inventory).map(([res, count]) => (
                                                              <div key={res} className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[9px] font-bold text-slate-300 flex items-center gap-1">
                                                                  <div className="w-1 h-1 rounded-full bg-emerald-400" />
                                                                  {res}: <span className="text-white">{count}</span>
                                                              </div>
                                                          ))}
                                                      </div>
                                                  </div>
                                                )}

                                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 flex justify-between items-center"><span>Character Origin & Chronicle</span><span className="text-[10px] text-emerald-400 font-mono">({char.history.length} events)</span></h4>
                                                    <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-1">
                                                        {char.history.slice(-15).map((h, i) => (
                                                            <p key={i} className="text-[11px] text-slate-400 font-serif border-l border-emerald-500/30 pl-3">
                                                                {h}
                                                            </p>
                                                        ))}
                                                    </div>
                                                </div>

                                                {char.latestCombatLog && char.latestCombatLog.length > 0 && (
                                                    <div className="p-4 bg-red-950/20 border border-red-500/20 rounded-2xl">
                                                        <h4 className="text-[10px] font-black text-red-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m14.5 9.5-3.5 3.5"/><path d="M4 22 22 4"/><path d="m9.5 14.5-3.5 3.5"/><path d="M22 22 2 2"/></svg>
                                                            Latest Duel Log
                                                        </h4>
                                                        <div className="space-y-1 font-mono text-[9px] bg-black/40 p-2 rounded max-h-48 overflow-y-auto custom-scrollbar">
                                                            {char.latestCombatLog.map((log, i) => (
                                                                <div key={i} className={cn("pl-2 border-l border-red-500/30", log.includes('[Duel Started]') ? 'text-amber-300 font-bold' : log.includes('[Duel Ended]') ? 'text-emerald-300 font-bold mt-2' : 'text-slate-300')}>
                                                                    {log}
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {((char.quests && char.quests.length > 0) || char.currentQuest) && (
                                                    <div className="p-4 bg-purple-500/5 border border-purple-500/10 rounded-2xl">
                                                        <h4 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em] mb-2">Quests & Path</h4>
                                                        <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar">
                                                          {char.currentQuest && (
                                                              <div className="p-2 border border-blue-500/30 bg-blue-500/10 rounded-lg">
                                                                 <div className="flex justify-between items-start mb-1">
                                                                     <span className="text-[10px] font-bold text-blue-400 uppercase tracking-widest leading-none block">Active: {char.currentQuest.type}</span>
                                                                     <span className="text-[9px] text-blue-300 font-mono flex items-center gap-1"><Medal size={10}/>+{char.currentQuest.rewardRenown}</span>
                                                                 </div>
                                                                 <p className="text-[11px] text-blue-200/80">{char.currentQuest.description}</p>
                                                              </div>
                                                          )}
                                                          {char.quests && char.quests.slice().reverse().map(q => (
                                                              <div key={q.id} className={cn("p-2 border rounded-lg", q.status === 'Completed' ? "border-emerald-500/20 bg-emerald-500/10" : "border-red-500/20 bg-red-500/10")}>
                                                                 <div className="flex justify-between items-start mb-1">
                                                                     <span className={cn("text-[10px] font-bold uppercase tracking-widest leading-none block", q.status === 'Completed' ? "text-emerald-400" : "text-red-400")}>{q.status}: {q.type}</span>
                                                                     {q.status === 'Completed' && <span className="text-[9px] text-emerald-300 font-mono flex items-center gap-1"><Medal size={10}/>+{q.rewardRenown}</span>}
                                                                     {q.status === 'Failed' && <span className="text-[9px] text-red-400 font-mono flex items-center gap-1"><Medal size={10}/>-{Math.floor(q.rewardRenown / 2)}</span>}
                                                                 </div>
                                                                 <p className={cn("text-[11px]", q.status === 'Completed' ? "text-emerald-200/80" : "text-red-200/80")}>{q.description}</p>
                                                              </div>
                                                          ))}
                                                        </div>
                                                    </div>
                                                )}

                                                {(worldState.legacies.filter(l => l.sourceCharacterId === char.id).length > 0 || worldState.legacies.filter(l => l.claimedById === char.id).length > 0) && (
                                                  <div className="p-4 bg-amber-500/5 border border-amber-500/10 rounded-2xl">
                                                    <h4 className="text-[10px] font-black text-amber-500/70 uppercase tracking-[0.2em] mb-2">Legacies & Artifacts</h4>
                                                    <div className="space-y-3 mt-3">
                                                        {worldState.legacies.filter(l => l.sourceCharacterId === char.id).map(l => (
                                                            <div key={l.id} className="text-[10px] border border-amber-500/20 bg-amber-500/10 p-2 rounded-lg">
                                                                <span className="text-amber-400 font-bold uppercase tracking-widest block mb-1">Left Behind: {l.type}</span>
                                                                <span className="text-amber-200/70">{l.description}</span>
                                                                {l.claimedById && <span className="block mt-1 text-emerald-400 italic">Claimed by a junior.</span>}
                                                            </div>
                                                        ))}
                                                        {worldState.legacies.filter(l => l.claimedById === char.id).map(l => (
                                                            <div key={l.id} className="text-[10px] border border-cyan-500/20 bg-cyan-500/10 p-2 rounded-lg">
                                                                <span className="text-cyan-400 font-bold uppercase tracking-widest block mb-1">Inherited: {l.type}</span>
                                                                <span className="text-cyan-200/70">From the venerable {l.sourceCharacterName}.</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                  </div>
                                                )}
                                            </div>
                                        </div>
                                    );
                                } else if (selectedEntity.type === 'faction') {
                                    const f = worldState.factions.find(fac => fac.id === selectedEntity.id);
                                    if (!f) return null;
                                    const leader = worldState.characters.find(c => c.id === f.leaderId);
                                    return (
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-4">
                                                <FactionBanner 
                                                  faction={f} 
                                                  onBannerGenerated={handleBannerGenerated} 
                                                  size="md"
                                                />
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 group/title text-white">
                                                      {editingName?.id === f.id ? (
                                                        <div className="flex items-center gap-1 w-full">
                                                          <input 
                                                            autoFocus
                                                            className="bg-white/10 border border-emerald-500/50 rounded px-2 py-1 text-sm font-black uppercase text-white w-full outline-hidden"
                                                            value={editingName.name}
                                                            onChange={(e) => setEditingName({ ...editingName, name: e.target.value })}
                                                            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                                                          />
                                                          <button onClick={handleRename} className="p-1 hover:text-emerald-400 text-slate-400">
                                                            <Check size={14} />
                                                          </button>
                                                          <button onClick={() => setEditingName(null)} className="p-1 hover:text-red-400 text-slate-400">
                                                            <X size={14} />
                                                          </button>
                                                        </div>
                                                      ) : (
                                                        <>
                                                          <h3 className="text-xl font-black uppercase">{f.name}</h3>
                                                          <button 
                                                            onClick={() => setEditingName({ type: 'faction', id: f.id, name: f.name })}
                                                            className="p-1 opacity-0 group-hover/title:opacity-100 hover:text-emerald-400 transition-all text-slate-500"
                                                          >
                                                            <Pencil size={12} />
                                                          </button>
                                                        </>
                                                      )}
                                                    </div>
                                                    <span className={cn(
                                                        "text-[9px] px-2 py-0.5 rounded font-black uppercase tracking-widest inline-block mt-1",
                                                        f.ideology === 'Righteous' ? "bg-emerald-500/20 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.2)]" : "bg-purple-500/20 text-purple-400"
                                                    )}>
                                                        {f.ideology} Sect
                                                    </span>
                                                </div>
                                            </div>

                                            <div className="grid grid-cols-2 gap-2">
                                                <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Prestige</p>
                                                    <p className="text-sm font-black text-white">{f.prestige}</p>
                                                </div>
                                                <div className="p-3 bg-white/5 border border-white/5 rounded-xl">
                                                    <p className="text-[9px] font-black uppercase tracking-widest text-slate-500 mb-1">Members</p>
                                                    <p className="text-sm font-black text-white">{f.membersCount}</p>
                                                </div>
                                            </div>

                                            <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                    <Crown size={12} /> Current Leader
                                                </h4>
                                                <div 
                                                    className="flex items-center gap-3 cursor-pointer hover:bg-white/5 p-1 -m-1 rounded-lg transition-colors"
                                                    onClick={() => leader && setSelectedEntity({ type: 'char', id: leader.id })}
                                                >
                                                    <div className="w-8 h-8 rounded-full bg-emerald-500/20 flex items-center justify-center font-bold text-emerald-400 text-xs">
                                                        {leader?.name[0] || "?"}
                                                    </div>
                                                    <p className="text-xs font-bold text-white uppercase hover:text-emerald-300 transition-colors">{leader?.name || "Vacant"}</p>
                                                </div>
                                            </div>

                                            <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                    <Users size={12} /> Members
                                                </h4>
                                                <div className="space-y-2 max-h-40 overflow-y-auto custom-scrollbar pr-2">
                                                    {worldState.characters.filter(c => c.factionId === f.id && c.status === 'Alive')
                                                        .sort((a, b) => {
                                                            const roleWeight = { 'Leader': 3, 'Elder': 2, 'Disciple': 1, 'None': 0 };
                                                            const weightA = roleWeight[a.factionRole || 'None'] || 0;
                                                            const weightB = roleWeight[b.factionRole || 'None'] || 0;
                                                            if (weightA !== weightB) return weightB - weightA;
                                                            return b.renown - a.renown;
                                                        })
                                                        .map(member => (
                                                        <div 
                                                            key={member.id} 
                                                            className="flex items-center justify-between group cursor-pointer hover:bg-white/10 p-1.5 rounded-lg transition-colors"
                                                            onClick={() => setSelectedEntity({ type: 'char', id: member.id })}
                                                        >
                                                            <div className="flex items-center gap-2 overflow-hidden">
                                                                <div className={cn(
                                                                    "w-6 h-6 rounded-md flex items-center justify-center font-bold text-[10px]",
                                                                    member.id === f.leaderId ? "bg-emerald-500/20 text-emerald-400" :
                                                                    member.factionRole === 'Elder' ? "bg-purple-500/20 text-purple-400" :
                                                                    "bg-slate-500/20 text-slate-300"
                                                                )}>
                                                                    {member.name[0]}
                                                                </div>
                                                                <span className="text-[11px] font-bold text-white uppercase truncate group-hover:text-cyan-400 transition-colors">{member.name}</span>
                                                            </div>
                                                            <div className="flex flex-col items-end">
                                                                <span className="text-[9px] font-black uppercase tracking-widest text-slate-500">
                                                                    {member.realm}
                                                                </span>
                                                                <span className={cn(
                                                                    "text-[8px] font-black uppercase",
                                                                    member.id === f.leaderId ? "text-emerald-500" :
                                                                    member.factionRole === 'Elder' ? "text-purple-400" :
                                                                    "text-slate-600"
                                                                )}>
                                                                    {member.factionRole || (member.id === f.leaderId ? 'Leader' : 'Disciple')}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>

                                            {f.inventory && Object.keys(f.inventory).length > 0 && (
                                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                                                        <Briefcase size={12} /> Sect Treasury
                                                    </h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {Object.entries(f.inventory).map(([res, count]) => (
                                                            <div key={res} className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[9px] font-bold text-slate-300 flex items-center gap-1">
                                                                <div className="w-1 h-1 rounded-full bg-purple-400" />
                                                                {res}: <span className="text-white">{count}</span>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}

                                            {f.atWarWith && (
                                                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-2xl">
                                                    <h4 className="text-[10px] font-black text-red-400 uppercase tracking-[0.2em] mb-1 flex items-center gap-2">
                                                        <Sword size={12} /> Sect War
                                                    </h4>
                                                    <p className="text-xs text-white/80 font-bold uppercase">
                                                        Conflict with {worldState.factions.find(fac => fac.id === f.atWarWith)?.name}
                                                    </p>
                                                    <p className="text-[10px] text-red-300 font-bold uppercase mt-1">
                                                        Goal: {f.warGoal}
                                                    </p>
                                                </div>
                                            )}

                                            {f.diplomaticRelations && f.diplomaticRelations.length > 0 && (
                                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 flex items-center gap-2">
                                                        <Network size={12} /> Diplomacy
                                                    </h4>
                                                    <div className="space-y-2">
                                                        {f.diplomaticRelations.map(rel => {
                                                            const targetFac = worldState.factions.find(tf => tf.id === rel.targetFactionId);
                                                            if (!targetFac) return null;
                                                            return (
                                                                <div key={rel.targetFactionId} className="flex items-center justify-between group">
                                                                    <div className="flex items-center gap-2 overflow-hidden">
                                                                        <div className="w-5 h-5 rounded bg-white text-black text-[8px] flex items-center justify-center font-black shrink-0">
                                                                            {targetFac.name[0]}
                                                                        </div>
                                                                        <span className="text-[10px] font-bold text-white uppercase truncate">{targetFac.name}</span>
                                                                    </div>
                                                                    <div className="flex items-center gap-2">
                                                                        <span className={cn(
                                                                            "text-[8px] px-1.5 py-0.5 rounded font-black uppercase tracking-tighter",
                                                                            rel.status === 'Allied' ? "bg-emerald-500/20 text-emerald-400" : 
                                                                            rel.status === 'Hostile' ? "bg-red-500/20 text-red-500" : 
                                                                            "bg-slate-500/20 text-slate-400"
                                                                        )}>
                                                                            {rel.status}
                                                                        </span>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                    </div>
                                                </div>
                                            )}

                                            <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                <div className="flex justify-between items-center mb-3">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
                                                        <History size={12} /> Sect History
                                                    </h4>
                                                    <div className="flex gap-2">
                                                        <button 
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(f.historicalEvents || []));
                                                                const downloadAnchorNode = document.createElement('a');
                                                                downloadAnchorNode.setAttribute("href",     dataStr);
                                                                downloadAnchorNode.setAttribute("download", f.name.replace(/\s+/g, '_') + "_history.json");
                                                                document.body.appendChild(downloadAnchorNode); // required for firefox
                                                                downloadAnchorNode.click();
                                                                downloadAnchorNode.remove();
                                                            }}
                                                            className="text-[8px] bg-white/10 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 px-2 py-1 rounded font-bold uppercase transition-colors"
                                                        >
                                                            Export JSON
                                                        </button>
                                                        <label className="text-[8px] bg-white/10 hover:bg-emerald-500/20 text-slate-300 hover:text-emerald-400 px-2 py-1 rounded font-bold uppercase transition-colors cursor-pointer">
                                                            Import JSON
                                                            <input 
                                                                type="file" 
                                                                className="hidden" 
                                                                accept=".json"
                                                                onChange={(e) => {
                                                                    const file = e.target.files?.[0];
                                                                    if (!file) return;
                                                                    const reader = new FileReader();
                                                                    reader.onload = (event) => {
                                                                        try {
                                                                            const importedEvents = JSON.parse(event.target?.result as string);
                                                                            if (Array.isArray(importedEvents)) {
                                                                                if (!f.historicalEvents) f.historicalEvents = [];
                                                                                // Prepend or replace? Let's just replace or merge
                                                                                f.historicalEvents = importedEvents;
                                                                                // Force remount/rerender
                                                                                setWorldState({...worldState});
                                                                            }
                                                                        } catch (err) {
                                                                            console.error("Invalid history JSON", err);
                                                                        }
                                                                    };
                                                                    reader.readAsText(file);
                                                                }}
                                                            />
                                                        </label>
                                                    </div>
                                                </div>
                                                <div className="space-y-3 max-h-48 overflow-y-auto custom-scrollbar pr-2">
                                                    {(f.historicalEvents || []).map(evt => (
                                                        <div key={evt.id} className="relative pl-3 border-l-2 border-white/10">
                                                            <div className="absolute w-2 h-2 rounded-full bg-slate-500 -left-[5px] top-1.5 ring-2 ring-[#0b0e14]" />
                                                            <p className="text-[9px] font-black tracking-widest uppercase text-slate-500 mb-0.5">Year {evt.year} <span className="ml-1 text-slate-600">[{evt.type}]</span></p>
                                                            <p className="text-[11px] text-white/80">{evt.description}</p>
                                                        </div>
                                                    ))}
                                                    {(!f.historicalEvents || f.historicalEvents.length === 0) && (
                                                        <p className="text-[10px] text-slate-600 italic">No historical records found for this sect.</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                } else {
                                    // Region selected
                                    const coords = selectedEntity.id.split('-').slice(1).map(Number);
                                    const region = worldState.regions.find(r => r.coords.x === coords[0] && r.coords.y === coords[1]);
                                    const biome = worldState.grid[coords[1]][coords[0]];
                                    return (
                                        <div className="space-y-6">
                                            <div className="flex items-center gap-4">
                                                <div className={cn("w-16 h-16 rounded-2xl flex items-center justify-center text-white shadow-xl", biomeColors[biome])}>
                                                    <Mountain size={32} className="opacity-50" />
                                                </div>
                                                <div className="flex-1">
                                                    <div className="flex items-center gap-2 group/title text-white">
                                                      {editingName?.id === (region?.id || `pos-${coords[0]}-${coords[1]}`) ? (
                                                        <div className="flex items-center gap-1 w-full">
                                                          <input 
                                                            autoFocus
                                                            className="bg-white/10 border border-emerald-500/50 rounded px-2 py-1 text-sm font-black uppercase text-white w-full outline-hidden"
                                                            value={editingName.name}
                                                            onChange={(e) => setEditingName({ ...editingName, name: e.target.value })}
                                                            onKeyDown={(e) => e.key === 'Enter' && handleRename()}
                                                          />
                                                          <button onClick={handleRename} className="p-1 hover:text-emerald-400 text-slate-400">
                                                            <Check size={14} />
                                                          </button>
                                                          <button onClick={() => setEditingName(null)} className="p-1 hover:text-red-400 text-slate-400">
                                                            <X size={14} />
                                                          </button>
                                                        </div>
                                                      ) : (
                                                        <>
                                                          <h3 className="text-xl font-black uppercase flex items-center gap-3">
                                                            {region?.name || "Silent Wilderness"}
                                                            {region?.isCollapsed && <Skull size={18} className="text-red-500 animate-pulse" />}
                                                          </h3>
                                                          {region && !region.isCollapsed && (
                                                            <button 
                                                              onClick={() => setEditingName({ type: 'region', id: region.id, name: region.name })}
                                                              className="p-1 opacity-0 group-hover/title:opacity-100 hover:text-emerald-400 transition-all text-slate-500"
                                                            >
                                                              <Pencil size={12} />
                                                            </button>
                                                          )}
                                                        </>
                                                      )}
                                                    </div>
                                                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                                                        {region?.isCollapsed ? 'Void Space' : `${biome} Biome`}
                                                    </p>
                                                    <div className="flex gap-2 items-center mt-1">
                                                        <p className="text-xs font-black text-emerald-400 uppercase">X:{coords[0]} Y:{coords[1]}</p>
                                                        {region?.isSpiritVein && (
                                                            <span className="text-[9px] font-black uppercase text-purple-400 bg-purple-400/10 px-1.5 py-0.5 rounded border border-purple-400/20 flex items-center gap-1">
                                                                <Zap size={10} /> Spirit Vein
                                                            </span>
                                                        )}
                                                        {region?.isSecret && (
                                                            <span className="text-[9px] font-black uppercase text-cyan-400 bg-cyan-400/10 px-1.5 py-0.5 rounded border border-cyan-400/20 flex items-center gap-1">
                                                                <Sparkles size={10} /> Secret Dimension
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>

                                            <div className="space-y-4">
                                                {region?.isSpiritVein && (
                                                    <div className="p-4 bg-purple-500/5 border border-purple-500/20 rounded-2xl relative overflow-hidden">
                                                        <div className="absolute top-0 right-0 p-2 opacity-20">
                                                            <Zap size={32} className="text-purple-400" />
                                                        </div>
                                                        <h4 className="text-[10px] font-black text-purple-400 uppercase tracking-[0.2em] mb-2 flex items-center gap-2">
                                                            Ancient Qi Source
                                                        </h4>
                                                        <p className="text-[10px] text-slate-300 font-serif italic leading-relaxed">
                                                            A natural font of spiritual energy. Cultivators here benefit from massively accelerated growth, and Sects covet these lands for their strategic supremacy.
                                                        </p>
                                                    </div>
                                                )}

                                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                    <div className="flex justify-between items-center mb-1">
                                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Qi Resonance</h4>
                                                        <span className={cn(
                                                            "text-[9px] font-black uppercase",
                                                            (region?.qiStability || 1) > 0.7 ? "text-emerald-400" : (region?.qiStability || 1) > 0.3 ? "text-amber-400" : "text-red-500"
                                                        )}>
                                                            Stability: {((region?.qiStability || 1) * 100).toFixed(0)}%
                                                        </span>
                                                    </div>
                                                    <div className="flex justify-between items-center text-xs font-mono mb-2">
                                                        <span className="text-slate-400 uppercase">Ambient Qi</span>
                                                        <span className="text-emerald-400">{(region?.qiDensity || 0.5).toFixed(2)} density</span>
                                                    </div>
                                                    <div className="h-1.5 w-full bg-white/5 rounded-full overflow-hidden">
                                                        <motion.div className="h-full bg-emerald-500" animate={{ width: `${(region?.qiDensity || 0.5) * 50}%` }} />
                                                    </div>
                                                </div>

                                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] mb-3 leading-none">Resources</h4>
                                                    <div className="flex flex-wrap gap-2">
                                                        {(region?.resources || ['Common Minerals']).map(res => (
                                                            <span key={res} className="text-[9px] px-2 py-0.5 bg-white/5 border border-white/10 rounded uppercase font-bold text-slate-400">{res}</span>
                                                        ))}
                                                        {(() => {
                                                            const tileLegacies = worldState.legacies.filter(l => !l.claimedById && l.location && l.location.x === coords[0] && l.location.y === coords[1]);
                                                            return tileLegacies.map(legacy => {
                                                                const charsOnTile = worldState.characters.filter(c => c.status === 'Alive' && c.pos.x === coords[0] && c.pos.y === coords[1]);
                                                                return (
                                                                    <div key={legacy.id} className="flex flex-col gap-1">
                                                                        <span className="text-[9px] px-2 py-0.5 bg-purple-500/10 border border-purple-500/30 rounded uppercase font-bold text-purple-400">📜 {legacy.sourceCharacterName}'s Legacy</span>
                                                                        {charsOnTile.length > 0 && (
                                                                            <button 
                                                                                onClick={() => {
                                                                                    const char = charsOnTile[0];
                                                                                    if (engineRef.current) {
                                                                                        const engineLegacy = engineRef.current.state.legacies.find(l => l.id === legacy.id);
                                                                                        if (engineLegacy) engineLegacy.claimedById = char.id;
                                                                                        setWorldState(engineRef.current.getState());
                                                                                    }
                                                                                }}
                                                                                className="text-[8px] font-black text-purple-400 bg-purple-400/10 hover:bg-purple-400/20 px-2 py-1 rounded-md uppercase text-center transition-all"
                                                                            >
                                                                                Claim for {charsOnTile[0].name}
                                                                            </button>
                                                                        )}
                                                                    </div>
                                                                );
                                                            });
                                                        })()}
                                                        {(() => {
                                                            const techId = worldState.tileInfluences[`tech-${coords[0]},${coords[1]}`];
                                                            const technique = techId ? worldState.techniques.find(t => t.id === techId) : null;
                                                            const charsOnTile = worldState.characters.filter(c => c.status === 'Alive' && c.pos.x === coords[0] && c.pos.y === coords[1] && !c.techniques?.some(t => t.id === technique?.id));
                                                            return technique ? (
                                                                <div className="flex flex-col gap-1">
                                                                    <span className="text-[9px] px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/30 rounded uppercase font-bold text-emerald-400">📜 {technique.name}</span>
                                                                    {charsOnTile.length > 0 && (
                                                                        <button 
                                                                            onClick={() => {
                                                                                const char = charsOnTile[0];
                                                                                if (engineRef.current) {
                                                                                    const engineChar = engineRef.current.state.characters.find(c => c.id === char.id);
                                                                                    if (engineChar) {
                                                                                        if (!engineChar.techniques) engineChar.techniques = [];
                                                                                        engineChar.techniques.push(technique);
                                                                                    }
                                                                                    delete engineRef.current.state.tileInfluences[`tech-${coords[0]},${coords[1]}`];
                                                                                    setWorldState(engineRef.current.getState());
                                                                                }
                                                                            }}
                                                                            className="text-[8px] font-black text-emerald-400 bg-emerald-400/10 hover:bg-emerald-400/20 px-2 py-1 rounded-md uppercase text-center transition-all"
                                                                        >
                                                                            Claim for {charsOnTile[0].name}
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            ) : null;
                                                        })()}
                                                        {(() => {
                                                            const artId = worldState.tileInfluences[`art-${coords[0]},${coords[1]}`];
                                                            const artifact = artId ? worldState.artifacts.find(a => a.id === artId) : null;
                                                            const charsOnTile = worldState.characters.filter(c => c.status === 'Alive' && c.pos.x === coords[0] && c.pos.y === coords[1] && !c.artifacts?.some(a => a.id === artifact?.id));
                                                            return artifact ? (
                                                                <div className="flex flex-col gap-1">
                                                                    <span className="text-[9px] px-2 py-0.5 bg-amber-500/10 border border-amber-500/30 rounded uppercase font-bold text-amber-400">📦 {artifact.name}</span>
                                                                    {charsOnTile.length > 0 && (
                                                                        <button 
                                                                            onClick={() => {
                                                                                const char = charsOnTile[0];
                                                                                if (engineRef.current) {
                                                                                    const engineChar = engineRef.current.state.characters.find(c => c.id === char.id);
                                                                                    if (engineChar) {
                                                                                        if (!engineChar.artifacts) engineChar.artifacts = [];
                                                                                        engineChar.artifacts.push(artifact);
                                                                                    }
                                                                                    delete engineRef.current.state.tileInfluences[`art-${coords[0]},${coords[1]}`];
                                                                                    setWorldState(engineRef.current.getState());
                                                                                }
                                                                            }}
                                                                            className="text-[8px] font-black text-amber-400 bg-amber-400/10 hover:bg-amber-400/20 px-2 py-1 rounded-md uppercase text-center transition-all"
                                                                        >
                                                                            Claim for {charsOnTile[0].name}
                                                                        </button>
                                                                    )}
                                                                </div>
                                                            ) : null;
                                                         })()}
                                                    </div>
                                                </div>

                                                {/* Mortal City Block */}
                                                {(() => {
                                                    const city = worldState.cities?.find(c => c.coords.x === coords[0] && c.coords.y === coords[1]);
                                                    if (!city) return null;
                                                    const controller = city.factionId ? worldState.factions.find(f => f.id === city.factionId) : null;
                                                    
                                                    return (
                                                        <div className="p-4 bg-sky-950/20 border border-sky-500/20 rounded-2xl relative overflow-hidden">
                                                            <div className="flex justify-between items-start mb-2">
                                                                <div>
                                                                    <h4 className="text-[10px] font-black text-sky-400 uppercase tracking-[0.2em] mb-1 flex items-center gap-2">
                                                                        <Castle size={12} />
                                                                        {city.name}
                                                                    </h4>
                                                                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                                                                        {controller ? `Vassal of ${controller.name}` : 'Independent Mortal City'}
                                                                    </p>
                                                                </div>
                                                                {city.isPilgrimageSite && (
                                                                    <span className="text-[9px] px-1.5 py-0.5 bg-yellow-500/10 border border-yellow-500/30 rounded uppercase font-bold text-yellow-400 flex items-center gap-1">
                                                                        <Sparkles size={10} /> Pilgrimage Site
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="grid grid-cols-2 gap-2 mt-3">
                                                                <div className="p-2 border border-white/5 rounded-lg bg-black/20">
                                                                    <p className="text-[8px] text-slate-500 uppercase font-black mb-1">Population</p>
                                                                    <p className="text-xs text-slate-300 font-mono">{city.population.toLocaleString()}</p>
                                                                </div>
                                                                <div className="p-2 border border-white/5 rounded-lg bg-black/20">
                                                                    <p className="text-[8px] text-slate-500 uppercase font-black mb-1">Wealth</p>
                                                                    <p className="text-xs text-amber-400 font-mono">{Math.floor(city.wealth).toLocaleString()}</p>
                                                                </div>
                                                                <div className="p-2 border border-white/5 rounded-lg bg-black/20">
                                                                    <p className="text-[8px] text-slate-500 uppercase font-black mb-1">Prosperity</p>
                                                                    <p className="text-xs text-emerald-400 font-mono">{Math.floor(city.prosperity * 100)}%</p>
                                                                </div>
                                                                <div className="p-2 border border-white/5 rounded-lg bg-black/20">
                                                                    <p className="text-[8px] text-slate-500 uppercase font-black mb-1">Unrest</p>
                                                                    <p className={cn("text-xs font-mono", city.unrest > 50 ? "text-red-400" : "text-slate-300")}>
                                                                        {Math.floor(city.unrest)}%
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    );
                                                })()}
                                            </div>

                                            {/* Region Lore */}
                                                <div className="p-4 bg-white/5 border border-white/5 rounded-2xl">
                                                    <div className="flex justify-between items-center mb-3">
                                                        <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] leading-none">Chronicler's Insight</h4>
                                                        {region && (
                                                            <button 
                                                                onClick={() => handleGenerateRegionLore(region)}
                                                                disabled={region.isLoreGenerating}
                                                                className={cn(
                                                                    "p-1.5 rounded-lg border text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/10 transition-all",
                                                                    region.isLoreGenerating && "opacity-50 animate-pulse cursor-not-allowed"
                                                                )}
                                                                title="Unfold Local Legends"
                                                            >
                                                                <PenTool size={12} />
                                                            </button>
                                                        )}
                                                    </div>
                                                    
                                                    {region?.lore ? (
                                                        <div className="text-[11px] text-slate-300 font-serif leading-relaxed h-[400px] overflow-y-auto custom-scrollbar pr-2 markdown-body">
                                                            <Markdown>{region.lore}</Markdown>
                                                        </div>
                                                    ) : region?.isLoreGenerating ? (
                                                        <div className="flex flex-col items-center justify-center py-12 gap-3 opacity-40">
                                                            <PenTool className="animate-spin text-emerald-400" size={24} />
                                                            <p className="text-[9px] font-black uppercase tracking-widest text-emerald-400">Consulting the Records of Fate...</p>
                                                        </div>
                                                    ) : (
                                                        <div className="flex flex-col items-center justify-center py-6 gap-2 opacity-30 text-center">
                                                            <Book size={24} className="text-slate-500" />
                                                            <p className="text-[10px] italic font-serif">The history of this land is shrouded in mist.</p>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        );
                                    }
                                })()}
                            </motion.div>
                        ) : isHistoryMode ? (
                            <div className="flex flex-col h-full space-y-4">
                                <h3 className="text-sm font-black uppercase text-indigo-400 tracking-widest text-center flex items-center justify-center gap-2">
                                  <Medal size={16} /> Historical Rankings
                                </h3>
                                <p className="text-center text-[10px] text-slate-500 italic">Top cultivators in year {historySnapshots[historyIndex]?.year || 0}</p>
                                <div className="space-y-2 overflow-y-auto custom-scrollbar pr-1 pb-10 flex-1">
                                    {(worldState || historySnapshots[0]).characters
                                        .filter((c: any) => c.status === 'Alive')
                                        .sort((a: any, b: any) => engineRef.current!.getCharacterTotalPower(b) - engineRef.current!.getCharacterTotalPower(a))
                                        .slice(0, 50)
                                        .map((c: any, i: number) => (
                                            <div key={c.id} onClick={() => setSelectedCharId(c.id)} className="p-3 bg-white/5 border border-white/5 rounded-xl flex items-center justify-between cursor-pointer hover:bg-white/10 transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <span className="text-xs font-black text-slate-500 w-4">{i + 1}</span>
                                                    <div>
                                                        <p className="text-xs font-black uppercase text-white truncate max-w-[150px]">{c.name}</p>
                                                        <p className="text-[9px] text-slate-400 uppercase font-bold">{c.realm}</p>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-[10px] font-black text-slate-300">Pwr: {Math.floor(engineRef.current!.getCharacterTotalPower(c))}</p>
                                                    <p className="text-[9px] text-emerald-400">{c.factionName || "Rogue"}</p>
                                                </div>
                                            </div>
                                        ))}
                                </div>
                            </div>
                        ) : (
                            <div className="flex flex-col items-center justify-center h-full opacity-20 text-center space-y-4">
                                <ScrollText size={64} className="mx-auto" />
                                <div>
                                    <p className="text-sm font-black uppercase tracking-[0.2em]">Void of Observation</p>
                                    <p className="text-[10px] italic font-serif">Select an entity on the grid map to witness its karma.</p>
                                </div>
                            </div>
                        ) }
                    </AnimatePresence>
                </div>

            {/* Mini Event Log */}
            <div className="h-64 border-t border-white/10 bg-black/40 p-4 font-mono flex flex-col">
                <h4 className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-3 flex items-center justify-between shrink-0">
                    {isHistoryMode ? 'Historical Records' : 'Temporal Stream'}
                    <span className={isHistoryMode ? "text-indigo-400" : "animate-pulse"}>{isHistoryMode ? '● ARCHIVE' : '● LIVE'}</span>
                </h4>
                <div className="overflow-y-auto flex-grow custom-scrollbar space-y-2 pr-1">
                    {worldState.events.slice(0, 15).map(evt => (
                        <div key={evt.id} className="group border-l-2 border-white/5 pl-2 py-1 hover:border-emerald-500/30 transition-all">
                            <div className="flex items-center gap-2 mb-0.5">
                                <span className="text-[9px] text-slate-600">[{evt.year}]</span>
                                <span className={cn(
                                    "text-[7px] px-1 rounded font-black uppercase tracking-tighter",
                                    evt.scale === 'Macro' ? "bg-red-500/20 text-red-400" :
                                    evt.scale === 'Meso' ? "bg-amber-500/20 text-amber-400" :
                                    "bg-blue-500/20 text-blue-400"
                                )}>
                                    {evt.scale}
                                </span>
                                <span className={cn(
                                    "text-[7px] px-1 rounded font-black uppercase tracking-tighter border border-white/10 text-slate-500",
                                    evt.phase === 'Trigger' && "border-white/20 text-white"
                                )}>
                                    {evt.phase}
                                </span>
                                <span className={cn(
                                    "text-[8px] font-bold uppercase ml-auto",
                                    evt.type === 'War' ? "text-red-400" : 
                                    evt.type === 'Alliance' ? "text-emerald-400" : 
                                    evt.type === 'Discovery' ? "text-cyan-400" : 
                                    "text-slate-400"
                                )}>{evt.type}</span>
                                {evt.lore ? (
                                    <span className="text-[7px] bg-amber-500/20 text-amber-500 px-1 rounded flex items-center gap-1 font-black uppercase">
                                        <ScrollText size={8} /> Lore
                                    </span>
                                ) : (
                                    <button 
                                        onClick={(e) => { e.stopPropagation(); handleGenerateEventLore(evt); }}
                                        className={cn(
                                            "text-[7px] text-slate-500 hover:text-emerald-400 flex items-center gap-1 font-black uppercase",
                                            evt.isLoreGenerating && "animate-pulse"
                                        )}
                                        disabled={evt.isLoreGenerating}
                                    >
                                        <PenTool size={8} /> Insight
                                    </button>
                                )}
                            </div>
                            <p className="text-[10px] text-slate-300 leading-tight">
                                {evt.description}
                                {evt.involvedEntities.length > 0 && (
                                    <span className="text-[8px] text-slate-500 block mt-1 italic">
                                        Entities: {evt.involvedEntities.length} involved
                                    </span>
                                )}
                            </p>
                            {evt.lore && (
                                <div className="mt-2 text-[9px] text-slate-400 font-serif bg-white/5 p-2 rounded-lg border border-white/5 max-h-32 overflow-y-auto custom-scrollbar markdown-body">
                                    <Markdown>{evt.lore}</Markdown>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Faction Interface Overlay */}
      <AnimatePresence>
        {showFactionInterface && (
          <motion.div 
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(24px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            className="fixed inset-0 z-[100] bg-black/60 p-8 flex flex-col"
          >
            <div className="max-w-6xl mx-auto w-full flex flex-col h-full bg-[#0b0e14] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
              <div className="flex justify-between items-center p-6 border-b border-white/5 bg-white/5">
                <div className="flex items-center gap-3">
                  <Medal className="text-purple-400" />
                  <h2 className="text-2xl font-black text-white uppercase tracking-[0.2em]">Grand Sects & Factions</h2>
                </div>
                <button onClick={() => setShowFactionInterface(false)} className="p-3 hover:bg-white/10 bg-white/5 rounded-full border border-white/10 transition-all">
                  <Skull size={20} className="text-slate-400" />
                </button>
              </div>
              <div className="flex-grow overflow-auto custom-scrollbar p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {worldState.factions.map((f) => {
                    const leader = worldState.characters.find(c => c.id === f.leaderId);
                    const members = worldState.characters.filter(c => c.factionId === f.id && c.status === 'Alive');
                    
                    return (
                      <div 
                        key={f.id} 
                        className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4 hover:border-purple-500/30 hover:bg-white/10 cursor-pointer transition-colors group"
                        onClick={() => {
                          setShowFactionInterface(false);
                          setSelectedEntity({ type: 'faction', id: f.id });
                        }}
                      >
                         <div className="flex items-center justify-between">
                            <div className="flex items-center gap-4">
                               <FactionBanner 
                                  faction={f} 
                                  onBannerGenerated={handleBannerGenerated} 
                                  size="sm"
                                />
                              <div>
                                <div className="flex items-center gap-2 group/title" onClick={(e) => e.stopPropagation()}>
                                  {editingName?.id === f.id ? (
                                    <div className="flex items-center gap-1">
                                      <input 
                                        autoFocus
                                        className="bg-white/10 border border-emerald-500/50 rounded px-2 py-0.5 text-xs font-black uppercase text-white w-32 outline-hidden"
                                        value={editingName.name}
                                        onChange={(e) => setEditingName({ ...editingName, name: e.target.value })}
                                        onKeyDown={(e) => {
                                            if (e.key === 'Enter') handleRename();
                                        }}
                                      />
                                      <button onClick={(e) => { e.stopPropagation(); handleRename(); }} className="p-1 hover:text-emerald-400 text-slate-400">
                                        <Check size={12} />
                                      </button>
                                      <button onClick={(e) => { e.stopPropagation(); setEditingName(null); }} className="p-1 hover:text-red-400 text-slate-400">
                                        <X size={12} />
                                      </button>
                                    </div>
                                  ) : (
                                    <>
                                      <h3 className="text-lg font-black text-white uppercase leading-none">{f.name}</h3>
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); setEditingName({ type: 'faction', id: f.id, name: f.name }); }}
                                        className="p-1 opacity-0 group-hover/title:opacity-100 hover:text-emerald-400 transition-all text-slate-500"
                                      >
                                        <Pencil size={12} />
                                      </button>
                                    </>
                                  )}
                                </div>
                                <span className={cn(
                                  "text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded mt-2 inline-block",
                                  f.ideology === 'Righteous' ? "bg-emerald-500/10 text-emerald-400" : 
                                  f.ideology === 'Demonic' ? "bg-purple-500/10 text-purple-400" :
                                  "bg-slate-500/10 text-slate-400"
                                )}>
                                  {f.ideology} Path
                                </span>
                              </div>
                            </div>
                            <div className="text-right">
                              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Strength</p>
                              <p className="text-lg font-black text-white font-mono">{f.strength.toFixed(0)}</p>
                            </div>
                         </div>

                          {f.atWarWith && (
                            <div className={cn(
                              "p-3 rounded-2xl mb-4 border transition-all",
                              f.warScore > 30 ? "bg-emerald-500/5 border-emerald-500/20" : 
                              f.warScore < -30 ? "bg-red-500/5 border-red-500/20" : 
                              "bg-amber-500/5 border-amber-500/20"
                            )}>
                              <div className="flex justify-between items-center mb-2">
                                <div className="flex items-center gap-2">
                                  <Swords size={12} className={f.warScore >= 0 ? "text-emerald-400" : "text-red-400"} />
                                  <p className="text-[9px] font-black text-white uppercase tracking-[0.15em]">Sect Conflict</p>
                                </div>
                                <div className="flex gap-1">
                                  {f.isSieged && <span className="bg-red-500 text-white text-[7px] px-1 rounded-sm font-black uppercase">Sieged</span>}
                                  {f.resourceDenial && <span className="bg-orange-600 text-white text-[7px] px-1 rounded-sm font-black uppercase">Blockaded</span>}
                                </div>
                              </div>
                              <div className="flex items-center gap-3 mb-1">
                                <div className="flex-grow bg-white/10 h-1.5 rounded-full overflow-hidden relative">
                                  <div className="absolute left-1/2 top-0 bottom-0 border-r border-white/20 z-10" />
                                  <div 
                                    className={cn(
                                       "h-full transition-all duration-700 relative",
                                       f.warScore >= 0 ? "bg-emerald-500" : "bg-red-500"
                                    )}
                                    style={{ 
                                      width: `${Math.abs(f.warScore) / 2}%`,
                                      marginLeft: f.warScore >= 0 ? '50%' : `${50 - Math.abs(f.warScore) / 2}%`
                                    }}
                                  />
                                </div>
                                <span className={cn(
                                  "text-[10px] font-black font-mono w-8 text-right",
                                  f.warScore > 0 ? "text-emerald-400" : f.warScore < 0 ? "text-red-400" : "text-slate-400"
                                )}>
                                  {f.warScore > 0 ? '+' : ''}{f.warScore.toFixed(0)}
                                </span>
                              </div>
                              <div className="flex justify-between items-center text-[9px] font-black uppercase text-slate-400">
                                  <span>vs {worldState.factions.find(fac => fac.id === f.atWarWith)?.name}</span>
                                  <span className="text-red-400">Goal: {f.warGoal}</span>
                              </div>
                            </div>
                          )}

                         <div className="grid grid-cols-2 gap-4 border-y border-white/5 py-4">
                            <div>
                              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Prestige</p>
                              <p className="text-sm font-bold text-white leading-none">{f.prestige}</p>
                            </div>
                            <div>
                              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-1">Members</p>
                              <p className="text-sm font-bold text-white leading-none">{members.length}</p>
                            </div>
                         </div>

                         <div>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                              <Crown size={10} /> Grandmaster
                            </p>
                            <div className="flex items-center gap-2 p-2 bg-white/5 rounded-lg border border-white/5">
                               <div className="w-6 h-6 rounded-full bg-emerald-500/20 flex items-center justify-center text-[10px] font-black text-emerald-400">
                                  {leader?.name[0] || "?"}
                               </div>
                               <span className="text-xs font-bold text-slate-200 uppercase truncate">
                                  {leader?.name || "Vacant Throne"}
                               </span>
                            </div>
                         </div>

                         {f.inventory && Object.keys(f.inventory).length > 0 && (
                            <div className="pt-2">
                               <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                                 <Briefcase size={10} /> Sect Treasury
                               </p>
                               <div className="flex flex-wrap gap-2">
                                  {Object.entries(f.inventory).map(([res, count]) => (
                                      <div key={res} className="px-2 py-1 bg-white/5 border border-white/10 rounded text-[9px] font-bold text-slate-300 flex items-center gap-1">
                                          <div className="w-1 h-1 rounded-full bg-purple-400" />
                                          {res}: <span className="text-white">{count}</span>
                                      </div>
                                  ))}
                               </div>
                            </div>
                         )}

                         <div>
                            <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2 flex items-center gap-2">
                              <Network size={10} /> Diplomacy
                            </p>
                            <div className="flex flex-wrap gap-2">
                              {f.diplomaticRelations.map(rel => {
                                const targetFac = worldState.factions.find(tf => tf.id === rel.targetFactionId);
                                if (!targetFac) return null;
                                return (
                                  <div key={rel.targetFactionId} className="flex items-center gap-1.5 px-2 py-1 bg-white/5 border border-white/5 rounded-md">
                                    <div className="w-4 h-4 rounded-sm bg-white text-black text-[7px] flex items-center justify-center font-black">
                                      {targetFac.name[0]}
                                    </div>
                                    <span className={cn(
                                      "text-[9px] font-black uppercase",
                                      rel.status === 'Allied' ? "text-emerald-400" :
                                      rel.status === 'Hostile' ? "text-red-400" :
                                      "text-slate-400"
                                    )}>
                                      {rel.status}
                                    </span>
                                  </div>
                                );
                              })}
                            </div>
                         </div>

                         {f.atWarWith && (
                           <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl animate-pulse">
                             <p className="text-[9px] font-black text-red-500 uppercase tracking-widest mb-1 flex items-center gap-2">
                                <Sword size={10} /> Total War
                             </p>
                             <p className="text-[10px] font-bold text-white uppercase">
                               Engaged with {worldState.factions.find(fac => fac.id === f.atWarWith)?.name}
                             </p>
                             <p className="text-[9px] text-red-300 font-bold uppercase mt-1">
                                Goal: {f.warGoal}
                             </p>
                           </div>
                         )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Full-Screen Table Overlay - Archive of Transience */}
      <AnimatePresence>
          {showTable && (
            <motion.div 
              initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
              animate={{ opacity: 1, backdropFilter: "blur(24px)" }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              className="fixed inset-0 z-[100] bg-black/60 p-8 flex flex-col"
            >
              <div className="max-w-6xl mx-auto w-full flex flex-col h-full bg-[#0b0e14] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
                <div className="flex justify-between items-center p-6 border-b border-white/5 bg-white/5">
                  <div className="flex items-center gap-3">
                    <History className="text-emerald-400" />
                    <h2 className="text-2xl font-black text-white uppercase tracking-[0.2em]">Archive of Transience</h2>
                  </div>
                  <div className="flex items-center gap-4">
                    <input
                      type="text"
                      placeholder="SEARCH CULTIVATORS..."
                      value={archiveSearchQuery}
                      onChange={(e) => setArchiveSearchQuery(e.target.value)}
                      className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white uppercase tracking-widest outline-none focus:border-emerald-500/50"
                    />
                    <select
                      value={archiveRealmFilter}
                      onChange={(e) => setArchiveRealmFilter(e.target.value as Realm | "All")}
                      className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-xs text-white uppercase tracking-widest outline-none focus:border-emerald-500/50 appearance-none custom-select"
                    >
                      <option value="All" className="bg-[#0b0e14] text-white">ALL REALMS</option>
                      {RealmHierarchy.map(realm => (
                        <option key={realm} value={realm} className="bg-[#0b0e14] text-white">{realm}</option>
                      ))}
                    </select>
                    <button onClick={() => { setShowTable(false); setArchiveSearchQuery(""); setArchiveRealmFilter("All"); }} className="p-3 hover:bg-white/10 bg-white/5 rounded-full border border-white/10 transition-all">
                      <Skull size={20} className="text-slate-400" />
                    </button>
                  </div>
                </div>

                {/* Archive Tabs */}
                <div id="archive-tabs" className="flex border-b border-white/5 bg-slate-950/40 px-6 gap-6">
                  <button 
                    id="archive-tab-all"
                    onClick={() => { setArchiveTab('all'); }}
                    className={cn(
                      "py-4 text-xs font-black uppercase tracking-widest transition-all border-b-2 relative",
                      archiveTab === 'all' ? "text-emerald-400 border-emerald-500" : "text-slate-400 border-transparent hover:text-white"
                    )}
                  >
                    All Cultivators ({worldState.characters.length})
                  </button>
                  <button 
                    id="archive-tab-memories"
                    onClick={() => { setArchiveTab('memories'); }}
                    className={cn(
                      "py-4 text-xs font-black uppercase tracking-widest transition-all border-b-2 relative flex items-center gap-1.5",
                      archiveTab === 'memories' ? "text-amber-400 border-amber-500" : "text-slate-400 border-transparent hover:text-white"
                    )}
                  >
                    🕯️ Hall of Memories ({(worldState.deceasedArchive || []).length})
                  </button>
                </div>

                <div className="flex-grow overflow-auto custom-scrollbar">
                  <table className="w-full text-left border-collapse">
                    <thead className="sticky top-0 bg-[#0d0d0d] z-10">
                      <tr className="text-[10px] uppercase font-black text-slate-500 tracking-widest border-b border-white/10">
                        <th className="p-5">Character</th>
                        <th className="p-5 text-center">STR</th>
                        <th className="p-5 text-center">DEF</th>
                        <th className="p-5 text-center">SPD</th>
                        <th className="p-5 text-center">INT</th>
                        <th className="p-5 text-center">LUK</th>
                        <th className="p-5">Faction</th>
                        <th className="p-5">Realm</th>
                        <th className="p-5 text-center">{archiveTab === 'memories' ? 'Year of Death' : 'Progress'}</th>
                        <th className="p-5">Status</th>
                        <th className="p-5 text-right">{archiveTab === 'memories' ? 'Age at Death' : 'Age'}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedCharacters.map((char) => (
                        <tr 
                          key={char.id} 
                          onClick={() => { setSelectedEntity({ type: 'char', id: char.id }); setShowTable(false); }}
                          className="hover:bg-white/5 transition-colors border-b border-white/5 font-mono text-xs cursor-pointer"
                        >
                          <td className="p-5">
                            <div className="flex flex-col">
                                <span className="font-sans font-black text-white uppercase tracking-tight">{char.name}</span>
                                <span className="text-[9px] text-slate-500 uppercase mb-1">{char.race}</span>
                                {char.prophecies && char.prophecies.length > 0 && (
                                    <div className="flex flex-wrap gap-1 mt-1">
                                        {char.prophecies.slice(0, 2).map((p, idx) => (
                                            <span key={idx} className="text-[8px] px-1.5 py-0.5 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded uppercase font-bold truncate max-w-[120px]">
                                                {p.title}
                                            </span>
                                        ))}
                                        {char.prophecies.length > 2 && (
                                            <span className="text-[8px] px-1.5 py-0.5 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded uppercase font-bold">
                                                +{char.prophecies.length - 2}
                                            </span>
                                        )}
                                    </div>
                                )}
                            </div>
                          </td>
                          <td className="p-5 text-center text-red-400 font-bold">{Math.floor(char.strength)}</td>
                          <td className="p-5 text-center text-blue-400 font-bold">{Math.floor(char.defense)}</td>
                          <td className="p-5 text-center text-cyan-400 font-bold">{Math.floor(char.speed)}</td>
                          <td className="p-5 text-center text-purple-400 font-bold">{Math.floor(char.intelligence)}</td>
                          <td className="p-5 text-center text-blue-500 font-bold">{char.luck}</td>
                          <td className="p-5">
                            {char.factionId || char.factionName ? (
                                <span className="text-xs text-blue-400 font-black uppercase">
                                    {worldState.factions.find(f => f.id === char.factionId)?.name || char.factionName}
                                </span>
                            ) : (
                                <span className="text-[10px] text-orange-400/60 font-black uppercase tracking-widest border border-orange-400/20 px-1.5 py-0.5 rounded">Rogue</span>
                            )}
                          </td>
                          <td className="p-5 text-emerald-400 font-black uppercase">
                            <div className="flex flex-col gap-1 items-start whitespace-nowrap">
                              <span>{char.realm} {char.realm !== Realm.Godhood && char.realm !== Realm.Mortal && char.minorRealm}</span>
                              {char.dao && <span className="text-[9px] text-amber-500 bg-amber-500/10 px-1 py-0.5 rounded border border-amber-500/20">{char.dao}</span>}
                            </div>
                          </td>
                          <td className="p-5 text-center">
                            {char.status === 'Alive' ? (
                              <div className="flex flex-col gap-1 items-center">
                                <span className="text-[10px] font-bold text-white font-mono">{Math.floor(char.cultivationProgress)}/{char.requiredProgress}</span>
                                <div className="w-16 h-1 bg-white/10 rounded-full overflow-hidden border border-white/5">
                                  <div className="h-full bg-emerald-500" style={{ width: `${(char.cultivationProgress/char.requiredProgress)*100}%` }} />
                                </div>
                              </div>
                            ) : (
                              <span className="text-[10px] font-bold text-slate-400 font-mono">
                                Year {char.deathYear ?? '-'}
                              </span>
                            )}
                          </td>
                          <td className="p-5">
                             {char.status === 'Alive' ? (
                               <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-black uppercase bg-emerald-500/10 text-emerald-400">
                                 ALIVE
                               </span>
                             ) : (
                               <div className="flex flex-col gap-0.5 pointer-events-none">
                                 <span className="px-2 py-0.5 rounded-[4px] text-[10px] font-black uppercase bg-red-500/10 text-red-500 w-fit">
                                   DECEASED
                                 </span>
                                 {char.deathCause && (
                                   <span className="text-[9px] text-slate-500 uppercase font-black truncate max-w-[150px]" title={char.deathCause}>
                                     ☠️ {char.deathCause}
                                   </span>
                                 )}
                               </div>
                             )}
                          </td>
                          <td className="p-5 text-right text-slate-500">
                            {char.status === 'Alive' ? (
                              `${char.age} / ${char.maxAge}`
                            ) : (
                              <span className="text-amber-400 font-bold" title="Age at Death">
                                🕯️ {char.age} yrs
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      {/* Technique Management Overlay */}
      <AnimatePresence>
        {showTechniques && (
          <TechniqueManagement 
            techniques={worldState.techniques} 
            onUpdate={techniques => {
                if (engineRef.current) {
                    const engine = engineRef.current;
                    const oldTechniques = engine.state.techniques || [];
                    engine.state.techniques = techniques;
                    const deletedItems = oldTechniques.filter(ot => !techniques.find(t => t.id === ot.id));
                    if (deletedItems.length > 0) {
                        engine.state.characters.forEach(c => {
                            if (c.techniques) {
                                c.techniques = c.techniques.filter(t => !deletedItems.find(d => d.id === t.id));
                            }
                        });
                        deletedItems.forEach(d => {
                            Object.keys(engine.state.tileInfluences).forEach(key => {
                                if (key.startsWith('tech-') && engine.state.tileInfluences[key] === d.id) {
                                    delete engine.state.tileInfluences[key];
                                }
                            });
                        });
                    }
                    techniques.forEach(updatedTech => {
                        const oldTech = oldTechniques.find(t => t.id === updatedTech.id);
                        if (oldTech && oldTech !== updatedTech) {
                            engine.state.characters.forEach(c => {
                                if (c.techniques) {
                                    c.techniques = c.techniques.map(t => t.id === updatedTech.id ? updatedTech : t);
                                }
                            });
                        }
                    });
                    setWorldState(engine.getState());
                }
            }}
            onDropTechnique={tech => {
                setHeldTechniqueId(tech.id);
                setShowTechniques(false);
            }}
            onClose={() => setShowTechniques(false)}
          />
        )}
      </AnimatePresence>

      {/* Artifact Management Overlay */}
      <AnimatePresence>
        {showArtifacts && (
          <ArtifactManagement 
            artifacts={worldState.artifacts || []} 
            onUpdate={artifacts => {
                if (engineRef.current) {
                    const engine = engineRef.current;
                    const oldArtifacts = engine.state.artifacts || [];
                    engine.state.artifacts = artifacts;
                    const deletedItems = oldArtifacts.filter(oa => !artifacts.find(a => a.id === oa.id));
                    if (deletedItems.length > 0) {
                        engine.state.characters.forEach(c => {
                            if (c.artifacts) {
                                c.artifacts = c.artifacts.filter(a => !deletedItems.find(d => d.id === a.id));
                            }
                        });
                        deletedItems.forEach(d => {
                            Object.keys(engine.state.tileInfluences).forEach(key => {
                                if (key.startsWith('art-') && engine.state.tileInfluences[key] === d.id) {
                                    delete engine.state.tileInfluences[key];
                                }
                            });
                        });
                    }
                    artifacts.forEach(updatedArt => {
                        const oldArt = oldArtifacts.find(a => a.id === updatedArt.id);
                        if (oldArt && oldArt !== updatedArt) {
                            engine.state.characters.forEach(c => {
                                if (c.artifacts) {
                                    c.artifacts = c.artifacts.map(a => a.id === updatedArt.id ? updatedArt : a);
                                }
                            });
                        }
                    });
                    setWorldState(engine.getState());
                }
            }}
            onDropArtifact={art => {
                setHeldArtifactId(art.id);
                setShowArtifacts(false);
            }}
            onClose={() => setShowArtifacts(false)}
          />
        )}
      </AnimatePresence>
      
      {/* Alchemy Management Overlay */}
      <AnimatePresence>
        {showAlchemy && worldState?.alchemyFormulas && (
          <AlchemyManagement 
            formulas={worldState.alchemyFormulas} 
            onUpdate={(newFormulas) => {
              if (engineRef.current) {
                engineRef.current.state.alchemyFormulas = newFormulas;
                setWorldState(engineRef.current.getState());
              }
            }}
            onClose={() => setShowAlchemy(false)}
          />
        )}
      </AnimatePresence>

      {/* Heavenly Commerce Exchange Overlay */}
      <AnimatePresence>
        {showMarket && worldState && (
          <motion.div 
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(24px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            className="fixed inset-0 z-[100] bg-black/80 p-8 flex flex-col items-center justify-center cursor-default"
            onClick={() => setShowMarket(false)}
          >
            <div 
              className="max-w-6xl w-full h-[85vh] bg-[#0b0e14]/95 border border-amber-500/20 rounded-[32px] p-8 flex flex-col backdrop-blur-2xl overflow-hidden shadow-[0_0_100px_rgba(245,158,11,0.08)] transition-all"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-between items-center mb-6 shrink-0">
                <div>
                  <h2 className="text-3xl font-black text-amber-500 uppercase tracking-tighter flex items-center gap-3 w-full sm:w-auto">
                    <Coins className="text-amber-400 shrink-0" size={32} />
                    Heavenly Commerce Exchange
                  </h2>
                  <p className="text-[10px] text-amber-500/60 uppercase font-black tracking-[0.3em] mt-1">Sect Resource Valuations & Dynamic Market Rates</p>
                </div>
                <button onClick={() => setShowMarket(false)} className="p-4 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all hover:scale-105 active:scale-95 group">
                  <X className="text-slate-400 group-hover:text-amber-400 transition-colors" />
                </button>
              </div>

              <div className="flex-grow overflow-auto custom-scrollbar pr-4 pb-8 space-y-8">
                {/* Intro Explainer banner */}
                <div className="p-5 bg-gradient-to-r from-amber-500/10 to-transparent border border-amber-500/15 rounded-2xl flex flex-col md:flex-row md:items-center gap-4 justify-between">
                  <div className="space-y-1">
                    <h3 className="text-sm font-black text-amber-200 uppercase tracking-wider">Dynamic Supply & Demand Economy</h3>
                    <p className="text-xs text-slate-400 max-w-2xl leading-relaxed">
                      Market prices fluctuate organically based on faction gathering rates. Active sect exploitation increases supply, causing values to devalue. Conversely, untouched or highly rare resources gain premium status, drastically raising their value in spiritual coins.
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-[10px] text-slate-500 font-bold uppercase block">Market Updates</span>
                    <span className="text-xs text-amber-400 font-mono font-black uppercase">Every Cosmic Year</span>
                  </div>
                </div>

                {/* Resource Price Cards grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                  {Object.values(worldState.resourceMarket?.metrics || {}).map((metric) => {
                    const priceDiff = metric.currentValue - metric.lastValue;
                    const pctDiff = metric.lastValue > 0 ? (priceDiff / metric.lastValue) * 100 : 0;
                    const isUp = priceDiff > 0;
                    const isDown = priceDiff < 0;
                    
                    // Supply status description
                    let supplyStatus = "Moderate";
                    let supplyColor = "text-slate-400 bg-slate-400/10";
                    const ratio = metric.gatherCountRolling / (metric.expectedGather || 1);
                    if (ratio < 0.3) {
                      supplyStatus = "Severe Scarcity";
                      supplyColor = "text-red-400 bg-red-400/10";
                    } else if (ratio < 0.8) {
                      supplyStatus = "Low Supply";
                      supplyColor = "text-orange-400 bg-orange-400/10";
                    } else if (ratio < 1.3) {
                      supplyStatus = "Balanced";
                      supplyColor = "text-emerald-400 bg-emerald-400/10";
                    } else {
                      supplyStatus = "Oversupply";
                      supplyColor = "text-blue-400 bg-blue-400/10";
                    }

                    return (
                      <div key={metric.resource} className="bg-slate-950/40 border border-white/5 hover:border-amber-500/30 p-5 rounded-2xl flex flex-col justify-between transition-colors group relative overflow-hidden">
                        <div className="mb-4">
                          <span className="text-[10px] text-slate-500 font-black tracking-widest uppercase block mb-1">Resource</span>
                          <h3 className="text-base font-black text-white tracking-tight">{metric.resource}</h3>
                        </div>

                        <div className="space-y-4">
                          {/* Price */}
                          <div>
                            <span className="text-[9px] text-slate-500 uppercase font-black tracking-wider block">Market Price</span>
                            <div className="flex items-baseline gap-2 mt-0.5">
                              <span className="text-2xl font-black text-amber-400 font-mono">
                                🪙{metric.currentValue}
                              </span>
                              {priceDiff !== 0 && (
                                <span className={cn(
                                  "text-[10px] font-bold font-mono flex items-center gap-0.5",
                                  isUp ? "text-emerald-400" : "text-red-400"
                                )}>
                                  {isUp ? <TrendingUp size={10} /> : <TrendingDown size={10} />}
                                  {isUp ? '+' : ''}{Math.round(pctDiff)}%
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Supply Status */}
                          <div className="flex items-center justify-between pt-3 border-t border-white/5">
                            <span className="text-[9px] text-slate-500 uppercase font-black">Supply Status</span>
                            <span className={cn("text-[9px] font-black uppercase px-1.5 py-0.5 rounded", supplyColor)}>
                              {supplyStatus}
                            </span>
                          </div>

                          {/* Cycle Gathers */}
                          <div className="flex items-center justify-between text-[10px]">
                            <span className="text-[9px] text-slate-500 uppercase font-black">Gathers this Cycle</span>
                            <span className="font-mono text-white font-bold">{metric.gatherCountThisYear}</span>
                          </div>

                          {/* Rolling Exploitation Rate */}
                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[9px] text-slate-500 uppercase font-black">
                              <span>Sect Exploitation</span>
                              <span>{Math.round(ratio * 100)}%</span>
                            </div>
                            <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                              <div 
                                className={cn(
                                  "h-full rounded-full transition-all duration-500",
                                  ratio > 1.3 ? "bg-blue-400" : ratio < 0.6 ? "bg-red-400" : "bg-emerald-500"
                                )} 
                                style={{ width: `${Math.min(100, ratio * 100)}%` }} 
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Second section: Sect Treasury valuations */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Wealth Rankings */}
                  <div className="lg:col-span-2 bg-[#0c1017] border border-white/5 rounded-3xl p-6">
                    <h3 className="text-lg font-black text-white uppercase tracking-tight mb-4 flex items-center gap-2">
                      <Scale className="text-amber-500" size={18} />
                      Sect Treasury Rankings
                    </h3>
                    <div className="overflow-hidden border border-white/5 rounded-2xl">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-white/5 border-b border-white/5 text-[9px] text-slate-500 uppercase font-black tracking-widest">
                            <th className="p-4">Rank & Sect Name</th>
                            <th className="p-4">Primary Assets</th>
                            <th className="p-4 text-right">Treasury Valuation</th>
                          </tr>
                        </thead>
                        <tbody>
                          {(() => {
                            // Calculate net worth of each faction Treasury
                            const valuations = worldState.factions.map(f => {
                              let totalWorth = 0;
                              const assetBreakdown: { resource: string, count: number, value: number }[] = [];
                              
                              if (f.inventory) {
                                Object.entries(f.inventory).forEach(([res, count]) => {
                                  const rate = worldState.resourceMarket?.metrics[res]?.currentValue || 0;
                                  const worth = count * rate;
                                  totalWorth += worth;
                                  if (count > 0) {
                                    assetBreakdown.push({ resource: res, count, value: worth });
                                  }
                                });
                              }
                              
                              return {
                                faction: f,
                                totalWorth,
                                assetBreakdown: assetBreakdown.sort((a,b) => b.value - a.value)
                              };
                            }).sort((a, b) => b.totalWorth - a.totalWorth);

                            return valuations.map((item, idx) => (
                              <tr key={item.faction.id} className="border-b border-white/5 hover:bg-white/5 transition-colors text-xs text-slate-300">
                                <td className="p-4 flex items-center gap-3">
                                  <span className="font-mono font-black text-slate-500 w-4">{idx + 1}</span>
                                  <div className="flex items-center gap-2">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.faction.color }} />
                                    <span className="font-black uppercase text-white tracking-tight">{item.faction.name}</span>
                                    <span className="text-[9px] text-slate-500 px-1.5 py-0.5 rounded bg-white/5 uppercase font-medium">{item.faction.ideology}</span>
                                  </div>
                                </td>
                                <td className="p-4">
                                  {item.assetBreakdown.length > 0 ? (
                                    <div className="flex flex-wrap gap-1.5">
                                      {item.assetBreakdown.slice(0, 3).map(asset => (
                                        <span key={asset.resource} className="bg-slate-950 px-1.5 py-0.5 rounded text-[9px] font-bold text-slate-400 font-mono">
                                          {asset.resource} ({asset.count})
                                        </span>
                                      ))}
                                      {item.assetBreakdown.length > 3 && (
                                        <span className="text-[9px] text-slate-500">+{item.assetBreakdown.length - 3} more</span>
                                      )}
                                    </div>
                                  ) : (
                                    <span className="text-slate-600 text-[10px] italic">Treasury Empty</span>
                                  )}
                                </td>
                                <td className="p-4 text-right font-mono font-black text-amber-400">
                                  🪙{Math.round(item.totalWorth).toLocaleString()}
                                </td>
                              </tr>
                            ));
                          })()}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {/* Market Insights panel */}
                  <div className="bg-[#0c1017] border border-white/5 rounded-3xl p-6 flex flex-col justify-between">
                    <div>
                      <h3 className="text-sm font-black text-white uppercase tracking-wider mb-4">
                        💡 Market Analyst Insights
                      </h3>
                      <div className="space-y-4 text-xs text-slate-400 leading-relaxed">
                        <p>
                          Cultivating realms depend on steady supply paths. If a Sect has high gathering speed (intelligence-focused disciples), they tend to flood the market with common <strong>Spirit Herbs</strong> and <strong>Qi Stones</strong>.
                        </p>
                        <p>
                          Late-stage spiritual items like <strong>Dao Essence</strong> and <strong>Immortal Fruit</strong> are highly protected and only found in secret realms. When a secret dimension is cracked open by Grandmasters, sudden collection might drag their extreme prices down briefly!
                        </p>
                        <p>
                          Keep an eye on sect treasury values. Rich factions tend to have high prestige and can more easily recruit strong rogue cultivators or declare righteous crusades!
                        </p>
                      </div>
                    </div>

                    <div className="pt-6 border-t border-white/5">
                      <span className="text-[10px] text-slate-500 uppercase font-black block mb-2 font-black">Treasury Asset formula</span>
                      <div className="p-3 bg-slate-950/60 border border-white/5 rounded-xl text-[10px] font-mono text-slate-400">
                        Sum(TreasuryCount * MarketPrice)
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Technique Overlay */}
      <AnimatePresence>
        {showCreateTechniques && creatingTechniqueCharId && (
            <CreateTechniqueModal
                onClose={() => {
                    setShowCreateTechniques(false);
                    setCreatingTechniqueCharId(null);
                }}
                creatorCharacterName={worldState.characters.find(c => c.id === creatingTechniqueCharId)?.name || 'Heavenly Dao'}
                onCreate={(newTech) => {
                    const technique = { ...newTech, id: `tech-${Date.now()}-${Math.floor(Math.random() * 1000000)}` };
                    if (engineRef.current) {
                        const char = engineRef.current.state.characters.find(c => c.id === creatingTechniqueCharId);
                        if (char) {
                            if (!char.techniques) char.techniques = [];
                            char.techniques.push(technique);
                        }
                        if (!engineRef.current.state.techniques) engineRef.current.state.techniques = [];
                        engineRef.current.state.techniques.push(technique);
                        setWorldState(engineRef.current.getState());
                    }
                }}
            />
        )}
      </AnimatePresence>
      
      {/* Create Artifact Overlay */}
      <AnimatePresence>
        {showCreateArtifacts && creatingArtifactCharId && (
            <CreateArtifactModal
                onClose={() => {
                    setShowCreateArtifacts(false);
                    setCreatingArtifactCharId(null);
                }}
                creatorRealm={worldState.characters.find(c => c.id === creatingArtifactCharId)?.realm || Realm.Mortal}
                creatorCharacterName={worldState.characters.find(c => c.id === creatingArtifactCharId)?.name || 'Player'}
                onCreate={(newArt) => {
                    const artifact = { ...newArt, id: `art-${Date.now()}-${Math.floor(Math.random() * 1000000)}` };
                    if (engineRef.current) {
                        const char = engineRef.current.state.characters.find(c => c.id === creatingArtifactCharId);
                        if (char) {
                            if (!char.artifacts) char.artifacts = [];
                            char.artifacts.push(artifact);
                        }
                        if (!engineRef.current.state.artifacts) engineRef.current.state.artifacts = [];
                        engineRef.current.state.artifacts.push(artifact);
                        setWorldState(engineRef.current.getState());
                    }
                }}
            />
        )}
      </AnimatePresence>
      
      {/* Narrative Chronicle Overlay */}
      <AnimatePresence>
        {showChronicle && (
          <motion.div 
            initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
            animate={{ opacity: 1, backdropFilter: "blur(24px)" }}
            exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
            className="fixed inset-0 z-[100] bg-black/60 p-8 flex flex-col"
          >
            <div className="max-w-4xl mx-auto w-full flex flex-col h-full bg-[#0b0e14] border border-white/10 rounded-3xl overflow-hidden shadow-2xl">
              <div className="flex justify-between items-center p-6 border-b border-white/5 bg-white/5">
                <div className="flex items-center gap-3">
                  <ScrollText className="text-amber-400" />
                  <h2 className="text-2xl font-black text-white uppercase tracking-[0.2em]">World Chronicle</h2>
                </div>
                <div className="flex items-center gap-4">
                  <button 
                    onClick={handleGenerateChronicle}
                    disabled={isGeneratingChronicle}
                    className="px-4 py-2 bg-amber-500/20 text-amber-400 hover:bg-amber-500/30 rounded-xl border border-amber-500/50 uppercase text-xs font-black tracking-widest transition-all disabled:opacity-50 flex items-center gap-2"
                  >
                    {isGeneratingChronicle ? (
                        <>
                            <Sparkles className="animate-spin" size={14} /> Tracing Karma...
                        </>
                    ) : (
                        <>
                            <PenTool size={14} /> Scribe Chronicle
                        </>
                    )}
                  </button>
                  <button onClick={() => setShowChronicle(false)} className="p-3 hover:bg-white/10 bg-white/5 rounded-full border border-white/10 transition-all">
                    <X size={20} className="text-slate-400" />
                  </button>
                </div>
              </div>
              <div className="flex-grow overflow-auto custom-scrollbar p-8">
                 {worldState.year >= 1000 && (() => {
                     const stats = cachedStats;
                     if (!stats) return null;
                     return (
                         <div className="mb-8 p-6 bg-amber-900/10 border border-amber-500/30 rounded-2xl">
                            <h3 className="text-xl font-black text-amber-500 uppercase tracking-widest mb-6 flex items-center gap-3">
                                <Sparkles size={20} /> True End-of-Age Statistics
                            </h3>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                    <p className="text-[10px] text-amber-500/60 uppercase font-black tracking-widest mb-1">Strongest Cultivator Ever</p>
                                    <p className="font-serif text-lg text-amber-100">{stats.strongestCultivator}</p>
                                </div>
                                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                    <p className="text-[10px] text-amber-500/60 uppercase font-black tracking-widest mb-1">Longest War</p>
                                    <p className="font-serif text-lg text-amber-100">{stats.longestWar}</p>
                                </div>
                                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                    <p className="text-[10px] text-amber-500/60 uppercase font-black tracking-widest mb-1">Most Successful Faction</p>
                                    <p className="font-serif text-lg text-amber-100">{stats.mostSuccessfulFaction}</p>
                                </div>
                                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                    <p className="text-[10px] text-amber-500/60 uppercase font-black tracking-widest mb-1">Deadliest Calamity</p>
                                    <p className="font-serif text-lg text-amber-100 line-clamp-2" title={stats.deadliestCalamity}>{stats.deadliestCalamity}</p>
                                </div>
                                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                    <p className="text-[10px] text-amber-500/60 uppercase font-black tracking-widest mb-1">Most Influential Artifact</p>
                                    <p className="font-serif text-lg text-amber-100">{stats.mostInfluentialArtifact}</p>
                                </div>
                                <div className="p-4 bg-black/40 rounded-xl border border-white/5">
                                    <p className="text-[10px] text-amber-500/60 uppercase font-black tracking-widest mb-1">Oldest City</p>
                                    <p className="font-serif text-lg text-amber-100">{stats.oldestCity}</p>
                                </div>
                            </div>
                         </div>
                     );
                 })()}
                 {chronicle ? (
                     <div className="max-w-none text-slate-300 whitespace-pre-wrap leading-relaxed font-serif text-lg">
                         {chronicle}
                     </div>
                 ) : (
                     <div className="h-full flex flex-col items-center justify-center text-white/20">
                         <ScrollText size={64} className="mb-4 text-white/10" />
                         <p className="tracking-widest uppercase font-black text-sm text-center">The scroll is blank<br /><span className="text-xs font-medium opacity-50 mt-2 block">Click Scribe Chronicle to generate the history.</span></p>
                     </div>
                 )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

        {/* Laws of the World Overlay */}
        <AnimatePresence>
          {showDaos && (
            <motion.div 
              initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
              animate={{ opacity: 1, backdropFilter: "blur(24px)" }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              className="fixed inset-0 z-[100] bg-black/80 p-8 flex flex-col items-center justify-center cursor-default"
              onClick={() => setShowDaos(false)}
            >
              <div 
                className="max-w-6xl w-full h-full bg-[#0b0e14] border border-amber-500/20 rounded-[32px] p-8 flex flex-col backdrop-blur-2xl overflow-hidden shadow-[0_0_100px_rgba(245,158,11,0.1)] transition-all"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="flex justify-between items-center mb-8 shrink-0">
                  <div>
                    <h2 className="text-3xl font-black text-amber-500 uppercase tracking-tighter flex items-center gap-3">
                      <Sparkles className="text-amber-400 shrink-0" size={32} />
                      The Heavenly Daos
                    </h2>
                    <p className="text-[10px] text-amber-500/60 uppercase font-black tracking-[0.3em] mt-1">Laws of the World • {worldState.era}</p>
                  </div>
                  <button onClick={() => setShowDaos(false)} className="p-4 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all hover:scale-105 active:scale-95 group">
                    <X className="text-slate-400 group-hover:text-amber-400 transition-colors" />
                  </button>
                </div>
                
                <div className="flex-grow overflow-auto custom-scrollbar pr-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pb-20">
                  {worldState.daos?.map(dao => {
                    const isCorrupted = dao.isCorrupted;
                    return (
                    <div key={dao.name} className={`bg-gradient-to-br ${isCorrupted ? 'from-purple-900/30' : 'from-white/5'} to-transparent border ${isCorrupted ? 'border-purple-500/50' : 'border-white/10'} p-6 rounded-3xl flex flex-col ${isCorrupted ? 'hover:border-purple-500/80' : 'hover:border-amber-500/50'} transition-colors group relative overflow-hidden`}>
                      <div className="absolute -top-10 -right-10 opacity-5 group-hover:opacity-10 transition-opacity">
                        <Sparkles size={120} className={isCorrupted ? "text-purple-500" : "text-amber-500"} />
                      </div>
                      <div className="flex items-center gap-3 mb-6 relative z-10">
                        <div className={`w-10 h-10 rounded-xl ${isCorrupted ? 'bg-purple-500/20 text-purple-500 border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.3)]' : 'bg-amber-500/20 text-amber-500 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.3)]'} flex items-center justify-center border`}>
                          <Book className="w-5 h-5" />
                        </div>
                        <div className="flex-1 w-full min-w-0">
                          <h3 className={`text-lg font-black uppercase tracking-tight ${isCorrupted ? 'text-purple-400' : 'text-white'}`}>
                            {dao.name}
                            {isCorrupted && <span className="text-[10px] ml-2 font-bold tracking-widest text-purple-500 uppercase animate-pulse border border-purple-500/30 px-1.5 py-0.5 rounded">Corrupted</span>}
                          </h3>
                          <p className="text-[9px] text-slate-500 tracking-[0.2em] font-bold uppercase truncate">
                            {dao.experts.length}/3 Experts
                            {dao.experts.length > 0 && (
                              <span className={`${isCorrupted ? 'text-purple-400/80' : 'text-amber-500/80'} ml-2 normal-case tracking-normal`}>
                                (
                                {dao.experts.map(id => worldState.characters.find(c => c.id === id)?.name).filter(Boolean).join(', ')}
                                )
                              </span>
                            )}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-3 relative z-10">
                        {dao.experts.length === 0 ? (
                          <div className="p-4 rounded-2xl bg-black/20 border border-white/5 flex items-center justify-center">
                            <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase italic border border-dashed border-slate-700/50 px-3 py-1 rounded w-full text-center">Unclaimed</span>
                          </div>
                        ) : (
                          dao.experts.map(expertId => {
                            const expert = worldState.characters.find(c => c.id === expertId);
                            if (!expert) return null;
                            const isGM = dao.grandmaster === expertId;
                            return (
                              <div key={expertId} className={cn(
                                "flex items-center justify-between p-3 rounded-2xl border transition-all cursor-pointer",
                                isGM ? (isCorrupted ? "bg-purple-500/10 border-purple-500/30 shadow-[0_0_15px_rgba(168,85,247,0.1)]" : "bg-amber-500/10 border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.1)]") : (isCorrupted ? "bg-purple-900/10 border-purple-500/10 hover:bg-purple-900/20 hover:border-purple-500/20" : "bg-white/5 border-white/5 hover:bg-white/10 hover:border-white/20")
                              )}
                              onClick={() => {
                                setShowDaos(false);
                                setSelectedEntity({ type: 'char', id: expertId });
                              }}
                              >
                                <div className="flex items-center gap-3 min-w-0">
                                  <div className={cn(
                                    "w-8 h-8 rounded-xl flex items-center justify-center font-black text-white shadow-lg shrink-0",
                                    isGM ? (isCorrupted ? "bg-purple-500" : "bg-amber-500") : "bg-gradient-to-tr from-slate-700 to-slate-500"
                                  )}>
                                    {expert.name[0]}
                                  </div>
                                  <div className="flex flex-col min-w-0">
                                    <span className="text-sm font-bold text-white tracking-tight truncate flex items-center gap-1.5">
                                      {expert.name}
                                      {isGM && <Crown size={10} className={isCorrupted ? 'text-purple-400' : 'text-amber-400'} />}
                                    </span>
                                    <span className="text-[9px] font-black uppercase tracking-widest text-[#94a3b8]">{expert.realm}</span>
                                  </div>
                                </div>
                                <div className="flex flex-col items-end shrink-0 pl-2">
                                  <span className={`text-[10px] font-bold uppercase ${isCorrupted ? 'text-purple-500' : 'text-amber-500'}`}>Expert</span>
                                </div>
                              </div>
                            )
                          })
                        )}
                        {isCorrupted && dao.corruptionRecoveryYear && (
                          <div className="mt-4 text-center">
                            <p className="text-[10px] text-purple-400/80 font-mono">
                              Recovers in: <span className="text-purple-300 font-bold">{Math.max(0, dao.corruptionRecoveryYear - worldState.year)}</span> yrs
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  )})}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Relationship Web Overlay - The Karmic Nexus */}
        <AnimatePresence>
          {showWeb && (
            <motion.div 
              initial={{ opacity: 0, backdropFilter: "blur(0px)" }}
              animate={{ opacity: 1, backdropFilter: "blur(24px)" }}
              exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
              className="fixed inset-0 z-[100] bg-black/80 p-8 flex flex-col items-center justify-center"
            >
              <div className="max-w-6xl w-full h-full bg-[#0b0e14] border border-white/10 rounded-[32px] p-8 flex flex-col backdrop-blur-2xl overflow-hidden shadow-2xl">
                <div className="flex justify-between items-center mb-8 shrink-0">
                  <div>
                    <h2 className="text-3xl font-black text-white uppercase tracking-tighter flex items-center gap-3">
                      <Network className="text-emerald-400 shrink-0" size={32} />
                      The Karmic Nexus
                    </h2>
                    <p className="text-[10px] text-slate-500 uppercase font-black tracking-[0.3em] mt-1">Intertwined Fates of the {worldState.era}</p>
                  </div>
                  <button onClick={() => setShowWeb(false)} className="p-4 bg-white/5 hover:bg-white/10 rounded-full border border-white/10 transition-all active:scale-90 group">
                    <Skull className="text-slate-400 group-hover:text-red-400 transition-colors" />
                  </button>
                </div>

                <div className="flex-1 grid grid-cols-12 gap-8 min-h-0">
                    <div className="col-span-4 flex flex-col min-h-0 border-r border-white/5 pr-4">
                        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Select Soul Entry</h3>
                        <div className="flex-1 overflow-y-auto custom-scrollbar space-y-2 pr-2">
                            {aliveCharacters.map(char => (
                                <button
                                    key={char.id}
                                    onClick={() => setSelectedCharId(char.id)}
                                    className={cn(
                                        "w-full p-4 rounded-2xl border transition-all text-left flex items-center gap-4 group",
                                        selectedCharId === char.id 
                                            ? "bg-emerald-500/20 border-emerald-500/50" 
                                            : "bg-white/5 border-white/5 hover:bg-white/10"
                                    )}
                                >
                                    <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center font-black text-xs">
                                        {char.name[0]}
                                    </div>
                                    <div className="flex-1 min-w-0 font-sans">
                                        <p className="text-sm font-black text-white uppercase truncate flex items-center justify-between">
                                            <span>{char.name}</span>
                                            {char.prophecies && char.prophecies.length > 0 && (
                                                <Eye size={12} className="text-purple-400 shrink-0" />
                                            )}
                                        </p>
                                        <p className="text-[9px] text-slate-500 font-mono uppercase">
                                            {worldState.factions.find(f=>f.id === char.factionId)?.name || char.factionName || "Rogue Cultivator"}
                                        </p>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="col-span-8 bg-black/40 rounded-3xl border border-white/5 relative flex flex-col min-h-0 overflow-hidden">
                        <NetworkGraph 
                            characters={aliveCharacters} 
                            factions={worldState.factions}
                            onSelectCharacter={(c) => setSelectedCharId(c.id)}
                        />
                        
                        {/* Summary Detail Overlay */}
                        <AnimatePresence>
                            {selectedCharId && (
                                <motion.div 
                                    initial={{ y: 50, opacity: 0 }}
                                    animate={{ y: 0, opacity: 1 }}
                                    exit={{ y: 50, opacity: 0 }}
                                    className="absolute bottom-4 left-4 right-4 bg-[#0b0e14]/90 backdrop-blur-xl border border-white/10 rounded-2xl p-4 flex items-center gap-6 shadow-2xl overflow-hidden"
                                >
                                    {(() => {
                                        const char = worldState.characters.find(c => c.id === selectedCharId);
                                        if (!char) return null;
                                        return (
                                            <>
                                                <div className="w-16 h-16 rounded-xl bg-gradient-to-tr from-emerald-500 to-cyan-500 flex items-center justify-center text-2xl font-black text-white shadow-lg shrink-0">
                                                    {char.name[0]}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-lg font-black text-white uppercase tracking-tight truncate">{char.name}</h4>
                                                    <div className="flex gap-3 items-center mb-1">
                                                        <p className="text-emerald-400 text-[10px] font-black uppercase font-mono flex items-center gap-2">
                                                          {char.realm}
                                                        </p>
                                                        <div className="flex items-center gap-2 text-[9px] font-bold text-slate-500 uppercase tracking-tighter">
                                                            <span>{worldState.factions.find(f=>f.id === char.factionId)?.name || char.factionName || "Rogue Cultivator"}</span>
                                                        </div>
                                                        {char.prophecies && char.prophecies.length > 0 && (
                                                            <div className="flex gap-1 ml-2">
                                                                <span className="text-[8px] px-1.5 py-0.5 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded uppercase font-bold">
                                                                    <Eye size={8} className="inline mr-1" />
                                                                    {char.prophecies[0].title}
                                                                </span>
                                                                {char.prophecies.length > 1 && (
                                                                    <span className="text-[8px] px-1.5 py-0.5 bg-purple-500/10 border border-purple-500/30 text-purple-400 rounded uppercase font-bold">
                                                                        +{char.prophecies.length - 1}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </div>
                                                    <div className="w-48 h-1 bg-white/5 rounded-full overflow-hidden border border-white/5">
                                                      <div className="h-full bg-red-500" style={{ width: `${(char.health/char.maxHealth)*100}%` }} />
                                                    </div>
                                                </div>
                                                <div className="flex gap-2">
                                                    <div className="text-center px-3 border-r border-white/10">
                                                        <p className="text-[10px] font-black text-slate-500 uppercase tracking-tighter">Favor</p>
                                                        <p className="text-xs font-mono text-white">
                                                            {char.relationships.length} Ties
                                                        </p>
                                                    </div>
                                                    <button 
                                                        onClick={() => setSelectedCharId(null)}
                                                        className="p-2 hover:bg-white/5 rounded-lg transition-colors text-slate-500 hover:text-white"
                                                    >
                                                        <Skull size={16} />
                                                    </button>
                                                </div>
                                            </>
                                        );
                                    })()}
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick Actions FAB */}
        <div className="fixed top-6 right-6 z-50 flex flex-col items-end gap-2">
            <AnimatePresence>
                {showQuickActions && (
                    <motion.div
                        initial={{ opacity: 0, scale: 0.9, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.9, y: -10 }}
                        className="flex flex-col gap-2 mb-2 bg-[#0b0e14]/90 backdrop-blur-xl border border-white/10 p-2 rounded-2xl shadow-2xl origin-top-right"
                    >
                        <button
                            onClick={() => {
                                engineRef.current?.manifestPhenomenon();
                                setWorldState(engineRef.current?.getState() || null);
                                setShowQuickActions(false);
                            }}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-emerald-500/20 rounded-xl transition-all group text-left w-48"
                        >
                            <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center shrink-0 group-hover:bg-emerald-500/40">
                                <Wand2 size={16} className="text-emerald-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-emerald-400 block leading-none mb-1">Manifest</p>
                                <p className="text-[9px] text-slate-400 font-medium">World Phenomenon</p>
                            </div>
                        </button>
                        <button
                            onClick={() => {
                                engineRef.current?.shiftWorldEra();
                                setWorldState(engineRef.current?.getState() || null);
                                setShowQuickActions(false);
                            }}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-purple-500/20 rounded-xl transition-all group text-left w-48"
                        >
                            <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center shrink-0 group-hover:bg-purple-500/40">
                                <Globe size={16} className="text-purple-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-purple-400 block leading-none mb-1">Shift Era</p>
                                <p className="text-[9px] text-slate-400 font-medium">Next Epoch</p>
                            </div>
                        </button>
                        <button
                            onClick={() => {
                                engineRef.current?.triggerApocalypseEvent();
                                setWorldState(engineRef.current?.getState() || null);
                                setShowQuickActions(false);
                            }}
                            className="flex items-center gap-3 px-4 py-3 hover:bg-red-500/20 rounded-xl transition-all group text-left w-48 mt-1"
                        >
                            <div className="w-8 h-8 rounded-lg bg-red-500/20 flex items-center justify-center shrink-0 group-hover:bg-red-500/40">
                                <Skull size={16} className="text-red-400" />
                            </div>
                            <div>
                                <p className="text-[10px] font-black uppercase tracking-widest text-red-500 block leading-none mb-1">Apocalypse</p>
                                <p className="text-[9px] text-slate-400 font-medium">Trigger Disaster</p>
                            </div>
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
            <button
                onClick={() => setShowQuickActions(!showQuickActions)}
                className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-amber-500 to-orange-600 flex items-center justify-center shadow-lg shadow-orange-500/20 text-white hover:scale-105 active:scale-95 transition-all border border-white/20"
                title="Quick Actions"
            >
                <Zap size={20} className={showQuickActions ? "rotate-45 transition-transform" : "transition-transform"} />
            </button>
        </div>

        {/* Floating Placement Bar */}
        {(heldTechniqueId || heldArtifactId) && worldState && (
            <div className="fixed bottom-6 left-6 p-4 bg-black/80 border border-emerald-500/50 rounded-xl z-50 flex items-center gap-4">
                <p className="text-emerald-400 font-bold uppercase text-xs">
                  Placing: {heldTechniqueId ? worldState.techniques.find(t => t.id === heldTechniqueId)?.name : worldState.artifacts.find(a => a.id === heldArtifactId)?.name}
                </p>
                <button onClick={() => { setHeldTechniqueId(null); setHeldArtifactId(null); }} className="text-slate-400 hover:text-white text-xs font-bold uppercase">Cancel</button>
            </div>
        )}

        {/* Confirmation Dialog */}
        <AnimatePresence>
            {(pendingDrop || pendingArtifactDrop) && worldState && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4"
                >
                    <div className="bg-slate-900 border border-white/20 p-8 rounded-2xl max-w-sm w-full">
                        <h2 className="text-white font-black text-xl mb-4">Confirm Drop</h2>
                        <p className="text-slate-400 mb-6 font-mono text-sm leading-relaxed">
                            Place "{pendingDrop ? worldState.techniques.find(t => t.id === pendingDrop.techId)?.name : worldState.artifacts.find(a => a.id === pendingArtifactDrop?.artId)?.name}" on this tile?
                        </p>
                        <div className="flex gap-4">
                            <button onClick={() => { setPendingDrop(null); setPendingArtifactDrop(null); }} className="flex-1 px-4 py-2 bg-white/5 hover:bg-white/10 rounded font-bold uppercase text-xs">Cancel</button>
                            <button onClick={() => {
                                if (pendingDrop) {
                                  setWorldState(prev => prev ? ({ ...prev, tileInfluences: { ...prev.tileInfluences, [`tech-${pendingDrop.x},${pendingDrop.y}`]: pendingDrop.techId } }) : prev);
                                } else if (pendingArtifactDrop) {
                                  setWorldState(prev => prev ? ({ ...prev, tileInfluences: { ...prev.tileInfluences, [`art-${pendingArtifactDrop.x},${pendingArtifactDrop.y}`]: pendingArtifactDrop.artId } }) : prev);
                                }
                                setPendingDrop(null);
                                setPendingArtifactDrop(null);
                            }} className="flex-1 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 rounded text-black font-bold uppercase text-xs">Confirm</button>
                        </div>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>

      <style>{`
        @keyframes spin-slow {
          from { transform: translate(-50%, -50%) rotate(0deg); }
          to { transform: translate(-50%, -50%) rotate(360deg); }
        }
        .animate-spin-slow {
          animation: spin-slow 20s linear infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.01);
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(16, 185, 129, 0.2);
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: rgba(16, 185, 129, 0.4);
        }
      `}</style>
    </div>
  );
}
