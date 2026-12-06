import { useState } from 'react';
import { Technique } from '../types';

export const CreateTechniqueModal = ({ onClose, onCreate, creatorCharacterName }: { onClose: () => void, onCreate: (tech: Omit<Technique, 'id'>) => void, creatorCharacterName: string }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [statMultipliers, setStatMultipliers] = useState<Record<string, number>>({});

    const handleCreate = () => {
        onCreate({
            name,
            description,
            statMultipliers,
            cultivationMultiplier: 1.1,
            creatorName: creatorCharacterName
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl w-full max-w-sm">
                <h2 className="text-xl font-black text-white mb-4">Create New Technique</h2>
                <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full bg-white/5 p-2 rounded mb-2 text-sm" />
                <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-white/5 p-2 rounded mb-4 text-sm" />
                
                <p className="text-xs text-slate-500 mb-2 font-bold uppercase">Stat Multipliers</p>
                <div className="grid grid-cols-2 gap-2 mb-4">
                    {(['strength', 'defense', 'intelligence', 'speed', 'talent', 'luck'] as const).map(stat => (
                        <input 
                            key={stat}
                            type="number"
                            placeholder={stat}
                            onChange={e => setStatMultipliers({...statMultipliers, [stat]: parseFloat(e.target.value) || 1})}
                            className="bg-black/50 p-2 rounded text-xs"
                        />
                    ))}
                </div>

                <div className="flex gap-2">
                    <button onClick={onClose} className="flex-1 p-2 bg-white/5 hover:bg-white/10 rounded uppercase font-bold text-xs">Cancel</button>
                    <button onClick={handleCreate} className="flex-1 p-2 bg-emerald-500 hover:bg-emerald-600 rounded uppercase font-bold text-xs text-black">Create</button>
                </div>
            </div>
        </div>
    );
};
