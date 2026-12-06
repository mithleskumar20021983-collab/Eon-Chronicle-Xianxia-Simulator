import { useState } from 'react';
import { Artifact, Realm, RealmHierarchy } from '../types';

export const CreateArtifactModal = ({ onClose, onCreate, creatorRealm, creatorCharacterName }: { onClose: () => void, onCreate: (art: Omit<Artifact, 'id'>) => void, creatorRealm: Realm, creatorCharacterName: string }) => {
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    
    const handleCreate = () => {
        const realmIndex = RealmHierarchy.indexOf(creatorRealm);
        const powerBonus = Math.max(1, (realmIndex - 4) * 0.5); // Minimum 1, starts boosting at Spirit Severing (index 5 -> 0.5 bonus)

        const statMultipliers: Record<string, number> = {
            strength: 1 + powerBonus * 0.1,
            defense: 1 + powerBonus * 0.1,
            intelligence: 1 + powerBonus * 0.1,
            speed: 1 + powerBonus * 0.1,
            talent: 1 + powerBonus * 0.1,
            luck: 1 + powerBonus * 0.1,
        };

        onCreate({
            name,
            description,
            statMultipliers,
            creatorName: creatorCharacterName
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-[100] flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl w-full max-w-sm">
                <h2 className="text-xl font-black text-white mb-4">Forge Artifact</h2>
                <input placeholder="Name" value={name} onChange={e => setName(e.target.value)} className="w-full bg-white/5 p-2 rounded mb-2 text-sm" />
                <input placeholder="Description" value={description} onChange={e => setDescription(e.target.value)} className="w-full bg-white/5 p-2 rounded mb-4 text-sm" />
                
                <div className="flex gap-2">
                    <button onClick={onClose} className="flex-1 p-2 bg-white/5 hover:bg-white/10 rounded uppercase font-bold text-xs">Cancel</button>
                    <button onClick={handleCreate} className="flex-1 p-2 bg-amber-500 hover:bg-amber-600 rounded uppercase font-bold text-xs text-black">Forge</button>
                </div>
            </div>
        </div>
    );
};
