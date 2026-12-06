import React, { useState } from 'react';
import { Character } from '../types';
import { generateCharacterPortrait } from '../services/imageGenerationService';
import { Sparkles, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CharacterPortraitProps {
  character: Character;
  onPortraitGenerated: (charId: string, url: string) => void;
  size?: 'sm' | 'md' | 'lg';
}

export const CharacterPortrait: React.FC<CharacterPortraitProps> = ({ character, onPortraitGenerated, size = 'md' }) => {
  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isGenerating) return;

    setIsGenerating(true);
    try {
      const url = await generateCharacterPortrait(character.race, character.realm, character.traits);
      if (url) {
        onPortraitGenerated(character.id, url);
      }
    } catch (error) {
      console.error("Failed to generate portrait", error);
    } finally {
      setIsGenerating(false);
    }
  };

  const getSizing = () => {
    switch (size) {
      case 'sm': return 'w-10 h-10 text-lg';
      case 'lg': return 'w-24 h-24 text-3xl';
      default: return 'w-16 h-16 text-2xl';
    }
  };

  const iconSize = size === 'sm' ? 12 : size === 'lg' ? 20 : 16;

  return (
    <div className={`relative group ${getSizing()}`}>
      <AnimatePresence mode="wait">
        {character.portraitUrl ? (
          <motion.img
            key="portrait"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            src={character.portraitUrl}
            alt={character.name}
            className="w-full h-full object-cover rounded-2xl shadow-xl border border-white/10"
          />
        ) : (
          <motion.div
            key="placeholder"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`w-full h-full rounded-2xl ${character.race === 'Outer God' ? 'bg-gradient-to-tr from-rose-950 to-indigo-950 ring-1 ring-red-500/50' : 'bg-gradient-to-tr from-emerald-500 to-cyan-500'} flex items-center justify-center shadow-xl border border-white/10 overflow-hidden relative`}
          >
            <span className="font-black text-white mix-blend-overlay">
              {character.race === 'Outer God' ? '👁️' : character.name[0]}
            </span>
            
            {isGenerating ? (
              <div className="absolute inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center">
                <Loader2 className="text-white animate-spin" size={iconSize} />
              </div>
            ) : (
                <button
                    onClick={handleGenerate}
                    className="absolute inset-0 bg-black/0 hover:bg-black/40 transition-all flex items-center justify-center opacity-0 hover:opacity-100 group-hover:opacity-100"
                    title="Manifest Divine Portrait"
                >
                    <Sparkles className="text-white drop-shadow-lg" size={iconSize} />
                </button>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
