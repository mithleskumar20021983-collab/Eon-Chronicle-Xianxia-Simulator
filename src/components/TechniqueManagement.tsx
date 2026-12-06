import { useState } from 'react';
import { Technique } from '../types';
import { Book, Plus, X, Pencil, Check, Trash2 } from 'lucide-react';

export const TechniqueManagement = ({ techniques, onUpdate, onDropTechnique, onClose }: { techniques: Technique[], onUpdate: (techs: Technique[]) => void, onDropTechnique: (tech: Technique) => void, onClose: () => void }) => {
    const [newTech, setNewTech] = useState<Omit<Technique, 'id'>>({ name: '', description: '', statMultipliers: {}, cultivationMultiplier: 1 });
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editedTech, setEditedTech] = useState<Technique | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleCreate = () => {
        onUpdate([...techniques, { ...newTech, id: `t-${Date.now()}-${Math.floor(Math.random() * 1000000)}`, creatorName: 'System' }]);
        setNewTech({ name: '', description: '', statMultipliers: {}, cultivationMultiplier: 1 });
    };

    const handleEdit = (tech: Technique) => {
        setEditingId(tech.id);
        setEditedTech({ ...tech });
    };

    const handleSave = () => {
        if (editedTech) {
            onUpdate(techniques.map(t => t.id === editedTech.id ? editedTech : t));
            setEditingId(null);
            setEditedTech(null);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4">
            <div className="bg-slate-900 border border-white/10 p-6 rounded-2xl w-full max-w-2xl max-h-[80vh] overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-xl font-black text-white flex items-center gap-2"><Book /> Technique Management</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full"><X /></button>
                </div>

                <div className="space-y-4">
                    {techniques.map(t => (
                        <div key={t.id} className="p-4 bg-white/5 rounded-lg flex justify-between items-center border border-white/10">
                            {deletingId === t.id ? (
                                <div className="flex-1 flex flex-col items-center justify-center py-2">
                                    <p className="text-white mb-4 text-sm">Are you sure you want to delete this technique?</p>
                                    <div className="flex gap-4">
                                        <button onClick={() => setDeletingId(null)} className="px-4 py-1.5 bg-white/10 hover:bg-white/20 rounded text-sm transition-colors">Cancel</button>
                                        <button onClick={() => {
                                            onUpdate(techniques.filter(tech => tech.id !== t.id));
                                            setDeletingId(null);
                                        }} className="px-4 py-1.5 bg-red-500 hover:bg-red-600 rounded font-bold text-sm transition-colors">Delete</button>
                                    </div>
                                </div>
                            ) : editingId === t.id && editedTech ? (
                                <div className="flex-1 grid grid-cols-2 gap-2">
                                    <input value={editedTech.name} onChange={e => setEditedTech({...editedTech, name: e.target.value})} className="bg-black/50 p-2 rounded col-span-2" placeholder="Name" />
                                    <input type="number" value={editedTech.cultivationMultiplier} onChange={e => setEditedTech({...editedTech, cultivationMultiplier: parseFloat(e.target.value) || 1})} className="bg-black/50 p-2 rounded" placeholder="Cult. Mult" />
                                    {(['strength', 'defense', 'intelligence', 'speed', 'talent', 'luck'] as const).map(stat => (
                                        <input 
                                            key={stat}
                                            type="number"
                                            value={editedTech.statMultipliers[stat] || 1}
                                            onChange={e => setEditedTech({
                                                ...editedTech, 
                                                statMultipliers: { ...editedTech.statMultipliers, [stat]: parseFloat(e.target.value) || 1 }
                                            })}
                                            className="bg-black/50 p-2 rounded"
                                            placeholder={stat}
                                        />
                                    ))}
                                    <input value={editedTech.description} onChange={e => setEditedTech({...editedTech, description: e.target.value})} className="col-span-2 bg-black/50 p-2 rounded" placeholder="Description" />
                                    <button onClick={handleSave} className="bg-blue-500 p-2 rounded flex items-center justify-center gap-2 col-span-2"><Check size={16}/> Save</button>
                                </div>
                            ) : (
                                <>
                                    <div>
                                        <h3 className="font-bold text-emerald-400">{t.name} <span className="text-[9px] text-slate-500 font-normal">by {t.creatorName || 'System'}</span></h3>
                                        <p className="text-xs text-slate-400">{t.description}</p>
                                        <p className="text-[10px] text-slate-500">Cult Mult: {t.cultivationMultiplier} | 
                                          Stats: {Object.entries(t.statMultipliers).filter(([_, v]) => v !== 1).map(([k, v]) => `${k}:${v}`).join(', ') || 'No passive buffs'}</p>
                                    </div>
                                    <div className="flex gap-2">
                                        <button onClick={() => setDeletingId(t.id)} className="p-2 bg-red-500/10 hover:bg-red-500/30 rounded-lg text-red-500 transition-colors"><Trash2 size={16} /></button>
                                        <button onClick={() => onDropTechnique(t)} className="p-2 bg-emerald-500/20 hover:bg-emerald-500/40 rounded-lg text-emerald-400 text-[10px] font-bold uppercase transition-colors">Hold</button>
                                        <button onClick={() => handleEdit(t)} className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors"><Pencil size={16} /></button>
                                    </div>
                                </>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-8 pt-6 border-t border-white/10">
                    <h3 className="font-bold mb-4">Create New Technique</h3>
                    <div className="grid grid-cols-2 gap-2">
                        <input placeholder="Name" value={newTech.name} onChange={e => setNewTech({...newTech, name: e.target.value})} className="bg-white/5 p-2 rounded" />
                        <input placeholder="Multiplier" type="number" value={newTech.cultivationMultiplier} onChange={e => setNewTech({...newTech, cultivationMultiplier: parseFloat(e.target.value)})} className="bg-white/5 p-2 rounded" />
                        <input placeholder="Description" value={newTech.description} onChange={e => setNewTech({...newTech, description: e.target.value})} className="col-span-2 bg-white/5 p-2 rounded" />
                        <button onClick={handleCreate} className="col-span-2 bg-emerald-500 p-2 rounded flex items-center justify-center gap-2 font-bold hover:bg-emerald-600"><Plus size={16}/> Create</button>
                    </div>
                </div>
            </div>
        </div>
    );
};
