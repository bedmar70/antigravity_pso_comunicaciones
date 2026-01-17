import React, { useEffect, useState } from 'react';
import { useClickUp } from '../hooks/useClickUp';
import { Loader, Save, X, Edit, Search } from 'lucide-react';
import clsx from 'clsx';

const StakeholdersPage = ({ type, title }) => {
    const { fetchStakeholders, updateStakeholder: updateClickUpStakeholder, loading } = useClickUp();
    const [people, setPeople] = useState([]);
    const [query, setQuery] = useState('');
    const [editingId, setEditingId] = useState(null);
    const [editForm, setEditForm] = useState({});

    useEffect(() => {
        const load = async () => {
            const data = await fetchStakeholders(type);
            setPeople(data);
        };
        load();
    }, [fetchStakeholders, type]);

    const handleEdit = (person) => {
        setEditingId(person.id);
        setEditForm({ ...person });
    };

    const handleCancel = () => {
        setEditingId(null);
        setEditForm({});
    };

    const handleSave = async (id) => {
        // Optimistic update
        setPeople(prev => prev.map(p => p.id === id ? { ...editForm } : p));
        setEditingId(null);

        // TODO: Call API to update real fields in ClickUp
        // We need to map our flat "editForm" back to ClickUp Custom Field IDs
        // For now, this is a simulated save
        console.log('Saving to ClickUp...', editForm);
        // await updateClickUpStakeholder(id, editForm); 
    };

    const filteredPeople = people.filter(p => p.name.toLowerCase().includes(query.toLowerCase()));

    return (
        <div className="h-full flex flex-col p-6 overflow-hidden">
            <div className="mb-6 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-white">{title}</h1>
                <div className="relative w-64">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={16} />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Buscar..."
                        className="w-full rounded-lg border border-border bg-surface pl-9 pr-4 py-2 text-sm text-white focus:border-primary focus:outline-none"
                    />
                </div>
            </div>

            <div className="flex-1 overflow-auto rounded-xl border border-border bg-surface/50">
                <table className="w-full text-left text-sm">
                    <thead className="bg-white/5 text-secondary font-medium uppercase text-xs">
                        <tr>
                            <th className="px-4 py-3">Nombre</th>
                            <th className="px-4 py-3">Email Principal</th>
                            <th className="px-4 py-3">Email Secundario (CC/BCC)</th>
                            <th className="px-4 py-3">Teléfono / WhatsApp</th>
                            <th className="px-4 py-3 text-right">Acciones</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-border/30">
                        {loading && (
                            <tr>
                                <td colSpan="5" className="p-8 text-center text-secondary">
                                    <Loader className="animate-spin mx-auto mb-2" />
                                    Cargando...
                                </td>
                            </tr>
                        )}
                        {!loading && filteredPeople.map(person => (
                            <tr key={person.id} className="hover:bg-white/5 transition-colors">
                                {editingId === person.id ? (
                                    <>
                                        <td className="px-4 py-3">
                                            <input
                                                value={editForm.name}
                                                onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                                                className="w-full bg-black/50 border border-border rounded px-2 py-1 text-white"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                value={editForm.email}
                                                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                                                className="w-full bg-black/50 border border-border rounded px-2 py-1 text-white"
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                value={editForm.cc || editForm.bcc || ''}
                                                onChange={(e) => setEditForm({ ...editForm, [type === 'provider' ? 'bcc' : 'cc']: e.target.value })}
                                                className="w-full bg-black/50 border border-border rounded px-2 py-1 text-white"
                                                placeholder={type === 'provider' ? 'CCO Separado por comas' : 'CC Separado por comas'}
                                            />
                                        </td>
                                        <td className="px-4 py-3">
                                            <input
                                                value={editForm.phone || ''}
                                                onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                                                className="w-full bg-black/50 border border-border rounded px-2 py-1 text-white"
                                            />
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <div className="flex justify-end gap-2">
                                                <button onClick={() => handleSave(person.id)} className="p-1.5 rounded bg-emerald-500/10 text-emerald-500 hover:bg-emerald-500/20">
                                                    <Save size={16} />
                                                </button>
                                                <button onClick={handleCancel} className="p-1.5 rounded bg-red-500/10 text-red-500 hover:bg-red-500/20">
                                                    <X size={16} />
                                                </button>
                                            </div>
                                        </td>
                                    </>
                                ) : (
                                    <>
                                        <td className="px-4 py-3 font-medium text-white">{person.name}</td>
                                        <td className="px-4 py-3 text-gray-300">{person.email || '-'}</td>
                                        <td className="px-4 py-3 text-gray-400">
                                            {person.cc && <span className="text-xs border border-border rounded px-1 text-secondary mr-2">CC</span>}
                                            {person.bcc && <span className="text-xs border border-border rounded px-1 text-secondary mr-2">CCO</span>}
                                            {(person.cc || person.bcc) || '-'}
                                        </td>
                                        <td className="px-4 py-3 text-gray-400">{person.phone || '-'}</td>
                                        <td className="px-4 py-3 text-right">
                                            <button onClick={() => handleEdit(person)} className="p-1.5 rounded hover:bg-white/10 text-secondary hover:text-white transition-colors">
                                                <Edit size={16} />
                                            </button>
                                        </td>
                                    </>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default StakeholdersPage;
