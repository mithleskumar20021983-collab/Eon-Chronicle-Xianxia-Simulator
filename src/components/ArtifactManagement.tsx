import { useState } from 'react';
import { Artifact } from '../types';
import { Box, Plus, X, Pencil, Check, Trash2 } from 'lucide-react';

export const ArtifactManagement = ({ artifacts, onUpdate, onDropArtifact, onClose }: { artifacts: Artifact[], onUpdate: (arts: Artifact[]) => void, onDropArtifact: (art: Artifact) => void, onClose: () => void }) => {
    const [newArt, setNewArt] = useState<Omit<Artifact, 'id'>>({ name: '', description: '', statMultipliers: {} });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editedArt, setEditedArt] = useState<Artifact | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleCreate = () => {
        onUpdate([...artifacts, { ...newArt, id: `a-${Date.now()}-${Math.floor(Math.random() * 1000000)}` }]);
        setNewArt({ name: '', description: '', statMultipliers: {} });
    };

    const handleEdit = (art: Artifact) => {
        setEditingId(art.id);
        setEditedArt({ ...art });
    };

    const handleSave = () => {
        if (editedArt) {
            onUpdate(artifacts.map(a => a.id === editedArt.id ? editedArt : a));
            setEditingId(null);
            setEditedArt(null);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-white flex items-center gap-2"><Box /> Artifact Management</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full"><X /></button>
                </div>

                <div className="space-y-4">
                    {artifacts.map(a => (
                        <div key={a.id} className="p-4 bg-white/5 rounded-lg flex justify-between items-center border border-white/10">
                            {deletingId === a.id ? (
                                <div className="flex-1 flex flex-col items-center justify-center py-2">
                                    <p className="text-white mb-4 text-sm">Are you sure you want to delete this artifact?</p>
                                    <div className="flex gap-4">
                                        <button onClick={() => setDeletingId(null)} className="px-4 py-1.5 bg-white/10 hover:bg-white/20 rounded text-sm transition-colors">Cancel</button>
                                        <button onClick={() => {
                                            onUpdate(artifacts.filter(art => art.id !== a.id));
                                            setDeletingId(null);
                                        }} className="px-4 py-1.5 bg-red-500 hover:bg-red-600 rounded font-bold text-sm transition-colors">Delete</button>
                                    </div>
                                </div>
                            ) : editingId === a.id && editedArt ? (
                                <div className="flex-1 grid grid-cols-2 gap-2">
                                    <input value={editedArt.name} onChange={e => setEditedArt({...editedArt, name: e.target.value})} className="bg-black/50 p-2 rounded col-span-2" placeholder="Name" />
                                    {(['strength', 'defense', 'intelligence', 'speed', 'talent', 'luck'] as const).map(stat => (
                                        <input 
                                            key={stat}
                                            type="number"
                                            value={editedArt.statMultipliers[stat] || 1}
                                            onChange={e => setEditedArt({
                                                ...editedArt, 
                                                statMultipliers: { ...editedArt.statMultipliers, [stat]: parseFloat(e.target.value) || 1 }
                                            })}
                                            className="bg-black/50 p-2 rounded"
                                            placeholder={stat}
                                        />
                                    ))}
                                    <input value={editedArt.description} onChange={e => setEditedArt({...editedArt, description: e.target.value})} className="col-span-2 bg-black/50 p-2 rounded" placeholder="Description" />
                                    <button onClick={handleSave} className="bg-blue-500 p-2 rounded flex items-center justify-center gap-2 col-span-2"><Check size={16}/> Save</button>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <h3 className="font-bold text-amber-400">{a.name} <span className="text-[9px] text-slate-500 font-normal">by {a.creatorName || 'System'}</span></h3>
                                        <p className="text-xs text-slate-400">{a.description}</p>
                                        <p className="text-[10px] text-slate-500">
                                          Stats: {Object.entries(a.statMultipliers).filter(([_, v]) => v !== 1).map(([k, v]) => `${k}:${v}`).join(', ') || 'No passive buffs'}
                                        </p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => setDeletingId(a.id)} className="p-2 bg-red-500/10 hover:bg-red-500/30 rounded-lg text-red-500 transition-colors"><Trash2 size={16} /></button>
                                        <button onClick={() => onDropArtifact(a)} className="p-2 bg-amber-500/20 hover:bg-amber-500/40 rounded-lg text-amber-400 text-[10px] font-bold uppercase transition-colors">Hold</button>
                                        <button onClick={() => handleEdit(a)} className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"><Pencil size={16} /></button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-8 pt-6 border-t border-white/10">
                    <h3 className="font-bold mb-4">Create New Artifact</h3>
                    <div className="grid grid-cols-2 gap-2">
                        <input placeholder="Name" value={newArt.name} onChange={e => setNewArt({...newArt, name: e.target.value})} className="bg-white/5 p-2 rounded col-span-2" />
                        <input placeholder="Description" value={newArt.description} onChange={e => setNewArt({...newArt, description: e.target.value})} className="col-span-2 bg-white/5 p-2 rounded" />
                        <button onClick={handleCreate} className="col-span-2 bg-amber-500 p-2 rounded flex items-center justify-center gap-2 font-bold hover:bg-amber-600"><Plus size={16}/> Create</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
