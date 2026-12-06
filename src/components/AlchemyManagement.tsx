import { useState } from 'react';
import { AlchemyFormula, Realm } from '../types';
import { FlaskConical, Plus, X, Pencil, Check, Trash2, Sparkles } from 'lucide-react';
import { cn } from '../utils';

const MATERIAL_OPTIONS = ['Spirit Herbs', 'Qi Stone', 'Immortal Fruit', 'Dao Essence', 'Heavenly Silk'];

export const AlchemyManagement = ({ 
    formulas, 
    onUpdate, 
    onClose
}: { 
    formulas: AlchemyFormula[], 
    onUpdate: (formulas: AlchemyFormula[]) => void, 
    onClose: () => void
}) => {
    const defaultNewFormula: Omit<AlchemyFormula, 'id'> = {
        name: '',
        description: '',
        requiredRealm: Realm.QiCondensation,
        requiredMaterials: { 'Spirit Herbs': 1 },
        effects: [{ type: 'heal', amount: 20 }],
        decayRate: 10
    };

    const [newFormula, setNewFormula] = useState<Omit<AlchemyFormula, 'id'>>(defaultNewFormula);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editedFormula, setEditedFormula] = useState<AlchemyFormula | null>(null);
    const [deletingId, setDeletingId] = useState<string | null>(null);

    const handleCreate = () => {
        if (!newFormula.name) return;
        
        // Clean up any empty/invalid materials before saving
        const cleanedMaterials: Record<string, number> = {};
        Object.entries(newFormula.requiredMaterials).forEach(([mat, qty]) => {
            const parsed = typeof qty === 'string' ? parseInt(qty) : qty;
            cleanedMaterials[mat] = isNaN(parsed) || parsed <= 0 ? 1 : parsed;
        });

        onUpdate([...formulas, { 
            ...newFormula, 
            requiredMaterials: cleanedMaterials,
            id: `formula-${Date.now()}-${Math.floor(Math.random() * 1000000)}` 
        }]);
        setNewFormula(defaultNewFormula);
    };

    const handleSave = () => {
        if (editedFormula) {
            // Clean up any empty/invalid materials before saving
            const cleanedMaterials: Record<string, number> = {};
            Object.entries(editedFormula.requiredMaterials).forEach(([mat, qty]) => {
                const parsed = typeof qty === 'string' ? parseInt(qty) : qty;
                cleanedMaterials[mat] = isNaN(parsed) || parsed <= 0 ? 1 : parsed;
            });

            onUpdate(formulas.map(f => f.id === editedFormula.id ? {
                ...editedFormula,
                requiredMaterials: cleanedMaterials
            } : f));
            setEditingId(null);
            setEditedFormula(null);
        }
    };

    const toggleEffectType = (formula: Omit<AlchemyFormula, 'id'>, setFormula: Function, index: number) => {
        const effects = [...formula.effects];
        if (effects[index].type === 'heal') {
            effects[index] = { type: 'stat_buff', stat: 'strength', amount: 1 };
        } else {
            effects[index] = { type: 'heal', amount: 20 };
        }
        setFormula({ ...formula, effects });
    };

    return (
        <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4">
            <div className="bg-[#0b0e14] border border-amber-500/20 shadow-2xl p-6 rounded-3xl w-full max-w-3xl max-h-[85vh] overflow-y-auto custom-scrollbar">
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-2xl font-black text-amber-500 flex items-center gap-2 uppercase tracking-widest"><FlaskConical /> Alchemy Formulas</h2>
                    <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors"><X size={20} className="text-slate-400" /></button>
                </div>

                {/* Pill Resistance Explanation Card */}
                <div id="pill-resistance-info" className="p-4 bg-amber-500/5 rounded-2xl border border-amber-500/15 mb-6">
                    <h3 className="text-sm font-black text-amber-500 uppercase tracking-wider flex items-center gap-2">🛡️ Per-Pill Resistance System</h3>
                    <p className="text-xs text-slate-400 mt-1">Cultivators build resistance to each pill individually based on its unique decay rate. Subsequent consumptions of a pill decrease its effectiveness. Cultivators automatically prioritize the most effective pills first, and will refuse to concoct any pill whose effectiveness is completely lost.</p>
                </div>

                <div className="space-y-4">
                    {formulas.map(f => (
                        <div key={f.id} className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col gap-4">
                            {deletingId === f.id ? (
                                <div className="flex-1 flex flex-col items-center justify-center py-4">
                                    <p className="text-slate-300 mb-4 text-sm">Are you sure you want to delete the formula [{f.name}]?</p>
                                    <div className="flex gap-4">
                                        <button onClick={() => setDeletingId(null)} className="px-4 py-2 bg-white/10 hover:bg-white/20 rounded-lg text-sm transition-colors font-bold">Cancel</button>
                                        <button onClick={() => {
                                            onUpdate(formulas.filter(formula => formula.id !== f.id));
                                            setDeletingId(null);
                                        }} className="px-6 py-2 bg-red-600 hover:bg-red-500 rounded-lg font-black tracking-widest text-sm transition-colors text-white uppercase">Destroy</button>
                                    </div>
                                </div>
                            ) : editingId === f.id && editedFormula ? (
                                <div className="space-y-4">
                                    <input value={editedFormula.name} onChange={e => setEditedFormula({...editedFormula, name: e.target.value})} className="w-full bg-black/50 p-3 rounded-lg text-white font-bold" placeholder="Formula Name" />
                                    <input value={editedFormula.description} onChange={e => setEditedFormula({...editedFormula, description: e.target.value})} className="w-full bg-black/50 p-2 rounded text-sm text-slate-300" placeholder="Description" />
                                    
                                    <div className="flex gap-2 items-center">
                                        <span className="text-xs font-bold uppercase text-slate-500 w-24">Required:</span>
                                        <select 
                                            value={editedFormula.requiredRealm} 
                                            onChange={e => setEditedFormula({...editedFormula, requiredRealm: e.target.value as Realm})}
                                            className="bg-black/50 p-2 rounded text-sm text-slate-300 flex-1"
                                        >
                                            {Object.values(Realm).map(r => <option key={r} value={r}>{r}</option>)}
                                        </select>
                                    </div>

                                    <div className="flex gap-2 items-center">
                                        <span className="text-xs font-bold uppercase text-slate-500 w-24">Decay Rate:</span>
                                        <input 
                                            type="range"
                                            min="0"
                                            max="100"
                                            step="5"
                                            value={editedFormula.decayRate !== undefined ? editedFormula.decayRate : 10}
                                            onChange={e => setEditedFormula({...editedFormula, decayRate: Number(e.target.value)})}
                                            className="flex-1 accent-amber-500 cursor-pointer"
                                        />
                                        <span className="w-12 text-sm font-mono font-black text-center bg-black/40 border border-white/5 py-1 px-2 rounded-lg text-amber-400">
                                            {editedFormula.decayRate !== undefined ? editedFormula.decayRate : 10}%
                                        </span>
                                    </div>

                                    {/* Edit Materials */}
                                    <div className="pt-2 border-t border-white/5">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Materials</h4>
                                            <button 
                                                onClick={() => {
                                                    const newMats = { ...editedFormula.requiredMaterials };
                                                    const availableMat = MATERIAL_OPTIONS.find(m => !Object.keys(newMats).includes(m)) || 'Spirit Herbs';
                                                    newMats[availableMat] = 1;
                                                    setEditedFormula({...editedFormula, requiredMaterials: newMats});
                                                }}
                                                className="text-[10px] bg-white/5 hover:bg-white/10 px-2 py-1 rounded text-slate-300 transition-colors"
                                            >+ Add Material</button>
                                        </div>
                                        <div className="space-y-2">
                                            {Object.entries(editedFormula.requiredMaterials).map(([mat, qty]) => (
                                                <div key={mat} className="flex gap-2 items-center">
                                                    <select 
                                                        value={mat}
                                                        onChange={e => {
                                                            const newMats = { ...editedFormula.requiredMaterials };
                                                            const val = newMats[mat];
                                                            delete newMats[mat];
                                                            newMats[e.target.value] = val;
                                                            setEditedFormula({...editedFormula, requiredMaterials: newMats});
                                                        }}
                                                        className="bg-black/50 p-2 flex-1 rounded text-xs text-slate-300 outline-none border border-white/5"
                                                    >
                                                        {MATERIAL_OPTIONS.map(opt => (
                                                            <option key={opt} value={opt} disabled={Object.keys(editedFormula.requiredMaterials).includes(opt) && opt !== mat}>
                                                                {opt}
                                                            </option>
                                                        ))}
                                                    </select>
                                                    <input 
                                                        type="number" 
                                                        value={qty === undefined || qty === null ? '' : qty}
                                                        onChange={e => {
                                                            const val = e.target.value === '' ? '' : parseInt(e.target.value);
                                                            const newMats = { ...editedFormula.requiredMaterials };
                                                            newMats[mat] = val as any;
                                                            setEditedFormula({...editedFormula, requiredMaterials: newMats});
                                                        }}
                                                        className="bg-black/50 w-16 p-2 rounded text-xs text-center text-slate-300 outline-none" 
                                                        min="1"
                                                    />
                                                    <button 
                                                        onClick={() => {
                                                            const newMats = { ...editedFormula.requiredMaterials };
                                                            delete newMats[mat];
                                                            setEditedFormula({...editedFormula, requiredMaterials: newMats});
                                                        }}
                                                        className="p-2 text-red-400 hover:bg-red-500/20 rounded cursor-pointer"
                                                    ><X size={14}/></button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Edit Effects */}
                                    <div className="pt-2 border-t border-white/5">
                                        <div className="flex justify-between items-center mb-2">
                                            <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Effects</h4>
                                            <button 
                                                onClick={() => {
                                                    const effects = [...editedFormula.effects, { type: 'stat_buff' as const, stat: 'strength' as const, amount: 1 }];
                                                    setEditedFormula({...editedFormula, effects});
                                                }}
                                                className="text-[10px] bg-white/5 hover:bg-white/10 px-2 py-1 rounded text-slate-300 transition-colors"
                                            >+ Add Effect</button>
                                        </div>
                                        <div className="space-y-2">
                                            {editedFormula.effects.map((effect, idx) => (
                                                <div key={idx} className="flex gap-2 items-center bg-white/5 p-2 rounded">
                                                    <button 
                                                        onClick={() => toggleEffectType(editedFormula, setEditedFormula, idx)}
                                                        className="px-2 py-1 bg-amber-500/20 text-amber-400 rounded text-[10px] font-bold uppercase transition-colors hover:bg-amber-500/40 w-24 shrink-0"
                                                    >
                                                        {effect.type === 'heal' ? 'Heal' : 'Stat'}
                                                    </button>
                                                    {effect.type === 'stat_buff' && (
                                                        <select 
                                                            value={effect.stat}
                                                            onChange={e => {
                                                                const effects = [...editedFormula.effects];
                                                                effects[idx].stat = e.target.value as any;
                                                                setEditedFormula({...editedFormula, effects});
                                                            }}
                                                            className="bg-black/50 p-1 flex-1 min-w-0 rounded text-[10px] text-slate-300 outline-none"
                                                        >
                                                            <option value="strength">Strength</option>
                                                            <option value="defense">Defense</option>
                                                            <option value="speed">Speed</option>
                                                            <option value="intelligence">Intelligence</option>
                                                            <option value="luck">Luck</option>
                                                            <option value="maxHealth">Max Health</option>
                                                        </select>
                                                    )}
                                                    <input 
                                                        type="number"
                                                        value={effect.amount}
                                                        onChange={e => {
                                                            const effects = [...editedFormula.effects];
                                                            effects[idx].amount = parseInt(e.target.value) || 0;
                                                            setEditedFormula({...editedFormula, effects});
                                                        }}
                                                        className="bg-black/50 p-1 w-16 rounded text-xs text-center outline-none shrink-0"
                                                        placeholder="Amt"
                                                    />
                                                    <button 
                                                        onClick={() => {
                                                            const effects = editedFormula.effects.filter((_, i) => i !== idx);
                                                            setEditedFormula({...editedFormula, effects});
                                                        }}
                                                        className="text-red-400 hover:text-red-300 p-1 shrink-0"
                                                    ><X size={12} /></button>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2 mt-4 justify-end pt-4 border-t border-white/5">
                                        <button onClick={() => setEditingId(null)} className="px-4 py-2 bg-white/10 rounded-lg text-sm transition-colors hover:bg-white/20">Cancel</button>
                                        <button onClick={handleSave} className="px-6 py-2 bg-amber-600 hover:bg-amber-500 font-bold uppercase tracking-wider text-sm rounded-lg transition-colors flex justify-center items-center gap-2"><Check size={16}/> Save Changes</button>
                                    </div>
                                </div>
                            ) : (
                                <div className="flex justify-between items-start">
                                    <div>
                                        <div className="flex items-center gap-3">
                                            <h3 className="font-black text-amber-400 text-lg">{f.name}</h3>
                                            <span className="text-[9px] px-2 py-0.5 rounded bg-amber-900/40 text-amber-500 uppercase font-bold border border-amber-500/20 tracking-wider">
                                                Req: {f.requiredRealm}
                                            </span>
                                        </div>
                                        <p className="text-sm text-slate-400 mt-1 italic">{f.description}</p>
                                        
                                        <div className="mt-3 flex gap-2">
                                            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest bg-black/40 px-2 py-1 rounded">Materials:</span>
                                            {Object.entries(f.requiredMaterials).map(([mat, qty]) => (
                                                <span key={mat} className="text-xs text-slate-300 bg-white/5 border border-white/10 px-2 py-0.5 rounded">{qty}x {mat}</span>
                                            ))}
                                        </div>
                                        <div className="mt-2 flex gap-2 flex-wrap items-center">
                                            <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest bg-black/40 px-2 py-1 rounded">Effects:</span>
                                            {f.effects.map((eff, i) => (
                                                <span key={i} className="text-xs font-mono text-emerald-400 bg-emerald-900/20 px-2 py-0.5 rounded">
                                                     {eff.type === 'heal' ? `Heal +${eff.amount} HP` : `+${eff.amount} ${eff.stat}`}
                                                </span>
                                            ))}
                                            <span className="text-xs font-mono text-amber-400 bg-amber-900/20 px-2 py-0.5 rounded border border-amber-500/10">
                                                ⚡ Decay Rate: {f.decayRate !== undefined ? f.decayRate : 10}%
                                            </span>
                                        </div>
                                    </div>
                                    
                                    <div className="flex gap-2">
                                        <button onClick={() => { setEditingId(f.id); setEditedFormula(JSON.parse(JSON.stringify(f))); }} className="p-2 bg-white/5 hover:bg-white/10 rounded-xl transition-colors"><Pencil className="text-slate-400" size={16} /></button>
                                        <button onClick={() => setDeletingId(f.id)} className="p-2 bg-red-500/10 hover:bg-red-500/20 rounded-xl transition-colors"><Trash2 className="text-red-500" size={16} /></button>
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>

                <div className="mt-10 pt-8 border-t border-white/5">
                    <h3 className="font-black text-white text-lg mb-4 uppercase tracking-widest flex items-center gap-2"><Sparkles className="text-amber-500" /> Forge New Formula</h3>
                    <div className="bg-white/5 p-6 rounded-2xl border border-white/5 space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                            <input 
                                placeholder="Divine Ember Pill..." 
                                value={newFormula.name} 
                                onChange={e => setNewFormula({...newFormula, name: e.target.value})} 
                                className="bg-black/50 p-3 rounded-xl text-white outline-none border border-white/5 focus:border-amber-500/50 transition-colors placeholder:text-slate-600" 
                            />
                            <select 
                                value={newFormula.requiredRealm} 
                                onChange={e => setNewFormula({...newFormula, requiredRealm: e.target.value as Realm})}
                                className="bg-black/50 p-3 rounded-xl text-slate-300 outline-none border border-white/5 focus:border-amber-500/50 transition-colors"
                            >
                                {Object.values(Realm).map(r => <option key={r} value={r}>{r}</option>)}
                            </select>
                            
                            <input 
                                placeholder="A pill glowing with inner heat..." 
                                value={newFormula.description} 
                                onChange={e => setNewFormula({...newFormula, description: e.target.value})} 
                                className="col-span-2 bg-black/50 p-3 rounded-xl text-slate-300 outline-none border border-white/5 focus:border-amber-500/50 transition-colors placeholder:text-slate-600" 
                            />

                            <div className="col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-black/30 p-4 rounded-xl border border-white/5">
                                <div>
                                    <label className="text-xs font-bold uppercase tracking-wider text-amber-500">Pill Resistance Rate:</label>
                                    <p className="text-[10px] text-slate-400 mt-0.5">Increases resistance per dose, reducing its future potency.</p>
                                </div>
                                <div className="flex items-center gap-3 shrink-0">
                                    <input 
                                        type="range" 
                                        min="0" 
                                        max="100" 
                                        step="5"
                                        value={newFormula.decayRate !== undefined ? newFormula.decayRate : 10} 
                                        onChange={e => setNewFormula({...newFormula, decayRate: Number(e.target.value)})}
                                        className="w-32 accent-amber-500 cursor-pointer"
                                    />
                                    <span className="w-12 text-sm font-mono font-black text-center bg-black/50 border border-white/5 py-1 px-2 rounded-lg text-amber-400">
                                        {newFormula.decayRate !== undefined ? newFormula.decayRate : 10}%
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Materials Section for new formula */}
                        <div className="pt-4 border-t border-white/5">
                            <div className="flex justify-between items-center mb-3">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Required Materials</h4>
                                <button 
                                    onClick={() => {
                                        const newMats = { ...newFormula.requiredMaterials };
                                        const availableMat = MATERIAL_OPTIONS.find(m => !Object.keys(newMats).includes(m)) || 'Spirit Herbs';
                                        newMats[availableMat] = 1;
                                        setNewFormula({...newFormula, requiredMaterials: newMats});
                                    }}
                                    className="text-[10px] bg-white/5 hover:bg-white/10 px-2 py-1 rounded text-slate-300 transition-colors"
                                >+ Add Material</button>
                            </div>
                            <div className="space-y-2">
                                {Object.entries(newFormula.requiredMaterials).map(([mat, qty]) => (
                                    <div key={mat} className="flex gap-2 items-center">
                                        <select 
                                            value={mat}
                                            onChange={e => {
                                                const newMats = { ...newFormula.requiredMaterials };
                                                const val = newMats[mat];
                                                delete newMats[mat];
                                                newMats[e.target.value] = val;
                                                setNewFormula({...newFormula, requiredMaterials: newMats});
                                            }}
                                            className="bg-black/50 flex-1 p-2 rounded-lg text-sm text-slate-300 border border-white/5 outline-none font-bold"
                                        >
                                            {MATERIAL_OPTIONS.map(opt => (
                                                <option key={opt} value={opt} disabled={Object.keys(newFormula.requiredMaterials).includes(opt) && opt !== mat}>
                                                    {opt}
                                                </option>
                                            ))}
                                        </select>
                                        <input 
                                            type="number" 
                                            value={qty === undefined || qty === null ? '' : qty}
                                            onChange={e => {
                                                const val = e.target.value === '' ? '' : parseInt(e.target.value);
                                                const newMats = { ...newFormula.requiredMaterials };
                                                newMats[mat] = val as any;
                                                setNewFormula({...newFormula, requiredMaterials: newMats});
                                            }}
                                            className="bg-black/50 w-20 p-2 rounded-lg text-sm text-center text-slate-300 border border-white/5 outline-none" 
                                            min="1"
                                        />
                                        <button 
                                            onClick={() => {
                                                const newMats = { ...newFormula.requiredMaterials };
                                                delete newMats[mat];
                                                setNewFormula({...newFormula, requiredMaterials: newMats});
                                            }}
                                            className="p-2 text-red-400 hover:bg-red-500/20 rounded cursor-pointer"
                                        ><X size={16}/></button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Effects Section for new formula */}
                        <div className="pt-4 border-t border-white/5">
                            <div className="flex justify-between items-center mb-3">
                                <h4 className="text-xs font-bold uppercase tracking-widest text-slate-500">Effects</h4>
                                <button 
                                    onClick={() => {
                                        const effects = [...newFormula.effects, { type: 'heal' as const, amount: 20 }];
                                        setNewFormula({...newFormula, effects});
                                    }}
                                    className="text-[10px] bg-white/5 hover:bg-white/10 px-2 py-1 rounded text-slate-300 transition-colors"
                                >+ Add Effect</button>
                            </div>
                            <div className="space-y-2">
                                {newFormula.effects.map((effect, idx) => (
                                    <div key={idx} className="flex gap-2 items-center">
                                        <button 
                                            onClick={() => toggleEffectType(newFormula, setNewFormula, idx)}
                                            className="px-3 py-2 bg-amber-500/10 text-amber-400 rounded-lg text-[10px] font-bold uppercase hover:bg-amber-500/20 border border-amber-500/20 transition-colors shrink-0 w-24"
                                        >
                                            {effect.type === 'heal' ? 'Heal' : 'Stat Buff'}
                                        </button>
                                        
                                        {effect.type === 'stat_buff' && (
                                            <select 
                                                value={effect.stat}
                                                onChange={e => {
                                                    const effects = [...newFormula.effects];
                                                    effects[idx].stat = e.target.value as any;
                                                    setNewFormula({...newFormula, effects});
                                                }}
                                                className="bg-black/50 p-2 flex-1 rounded-lg text-[10px] uppercase tracking-wider text-slate-300 border border-white/5 outline-none"
                                            >
                                                <option value="strength">Strength</option>
                                                <option value="defense">Defense</option>
                                                <option value="speed">Speed</option>
                                                <option value="intelligence">Intelligence</option>
                                                <option value="luck">Luck</option>
                                                <option value="maxHealth">Max Health</option>
                                            </select>
                                        )}
                                        
                                        <input 
                                            type="number"
                                            value={effect.amount}
                                            onChange={e => {
                                                const effects = [...newFormula.effects];
                                                effects[idx].amount = parseInt(e.target.value) || 0;
                                                setNewFormula({...newFormula, effects});
                                            }}
                                            className="bg-black/50 p-2 w-16 rounded-lg text-sm text-center border border-white/5 outline-none shrink-0"
                                            placeholder="Amt"
                                        />
                                        <button 
                                            onClick={() => {
                                                const effects = newFormula.effects.filter((_, i) => i !== idx);
                                                setNewFormula({...newFormula, effects});
                                            }}
                                            className="p-2 text-red-400 hover:text-red-300 cursor-pointer shrink-0"
                                        ><X size={16}/></button>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <button 
                            onClick={handleCreate} 
                            disabled={!newFormula.name}
                            className={cn(
                                "w-full mt-4 p-4 rounded-xl flex items-center justify-center gap-2 font-black uppercase tracking-widest transition-all",
                                newFormula.name ? "bg-amber-500 text-black shadow-lg shadow-amber-500/20 hover:bg-amber-400 hover:scale-[1.01]" : "bg-white/5 text-slate-500 cursor-not-allowed"
                            )}
                        >
                            <Plus size={18}/> Concoct New Formula
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
