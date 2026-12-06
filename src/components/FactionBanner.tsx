import React, { useState } from 'react';
import { Faction } from '../types';
import { generateFactionBanner } from '../services/imageGenerationService';
import { Sparkles, Loader2, Flag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface FactionBannerProps {
  faction: Faction;
  onBannerGenerated: (factionId: string, url: string) => void;
  size?: 'sm' | 'md' | 'lg';
}

export const FactionBanner: React.FC<FactionBannerProps> = ({ faction, onBannerGenerated, size = 'md' }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isGenerating || faction.isBannerGenerating) return;

    setIsGenerating(true);
    try {
      const url = await generateFactionBanner(faction.name, faction.ideology, faction.color);
      if (url) {
        onBannerGenerated(faction.id, url);
      }
    } catch (error) {
      console.error("Failed to generate faction banner", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const getSizing = () => {
    switch (size) {
      case 'sm': return 'w-10 h-14';
      case 'lg': return 'w-32 h-44';
      default: return 'w-20 h-28';
    }
  };

  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 24 : 18;

  return (
    <div className={`relative group overflow-hidden ${getSizing()} rounded-t-lg shadow-2xl border border-white/10`}>
      <AnimatePresence mode="wait">
        {faction.bannerUrl ? (
          <motion.img
            key="banner"
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            src={faction.bannerUrl}
            alt={faction.name}
            className="w-full h-full object-cover"
          />
        ) : (
          <motion.div
            key="placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            style={{ backgroundColor: faction.color }}
            className="w-full h-full flex flex-col items-center justify-center relative"
          >
            <div className="absolute inset-0 bg-gradient-to-b from-black/20 to-black/60" />
            
            <Flag className="text-white/40 mb-2 relative z-10" size={iconSize * 1.5} />
            <span className="text-[10px] font-black uppercase tracking-tighter text-white/60 relative z-10 text-center px-1">
              {faction.name}
            </span>

            {(isGenerating || faction.isBannerGenerating) ? (
              <div className="absolute inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-20">
                <Loader2 className="text-white animate-spin" size={iconSize} />
              </div>
            ) : (
              <button
                onClick={handleGenerate}
                className="absolute inset-0 bg-black/0 hover:bg-black/40 transition-all flex items-center justify-center opacity-0 group-hover:opacity-100 z-20"
                title="Manifest Faction Sigil"
              >
                <Sparkles className="text-white drop-shadow-lg" size={iconSize} />
              </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
    </div>
  );
};
