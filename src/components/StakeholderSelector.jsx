import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useClickUp } from '../hooks/useClickUp';
import { Check, User, Users, Briefcase } from 'lucide-react';
import clsx from 'clsx';

const StakeholderSelector = () => {
    const { stakeholders, updateStakeholder, updateDraft } = useApp();
    const { fetchStakeholders } = useClickUp();

    // List Ids usually from config
    const [clients, setClients] = useState([]);
    const [providers, setProviders] = useState([]);
    const [commercials, setCommercials] = useState([]);

    useEffect(() => {
        const loadData = async () => {
            setClients(await fetchStakeholders('client'));
            setProviders(await fetchStakeholders('provider'));
            setCommercials(await fetchStakeholders('commercial'));
        };
        loadData();
    }, [fetchStakeholders]);

    const handleToggle = (type) => {
        if (type === 'provider') return; // Cannot toggle mandatory
        updateStakeholder(type, { active: !stakeholders[type].active });
    };

    const handleSelect = (type, personId) => {
        let list = [];
        if (type === 'client') list = clients;
        if (type === 'provider') list = providers;
        if (type === 'commercial') list = commercials;

        const person = list.find(p => p.id === personId);
        updateStakeholder(type, { selected: person });

        // Auto-fill CC/BCC in Draft
        if (person) {
            updateDraft(type, {
                cc: person.cc || '',
                bcc: person.bcc || ''
            });
        }
    };

    const Section = ({ type, title, icon: Icon, list, isMandatory = false }) => {
        const isActive = stakeholders[type].active;
        const selected = stakeholders[type].selected;

        return (
            <div className={clsx(
                "rounded-lg border p-4 transition-all duration-300",
                isActive ? "border-primary/50 bg-surface-secondary/50" : "border-border bg-transparent opacity-70 hover:opacity-100"
            )}>
                {/* Header / Checkbox */}
                <div
                    className={clsx(
                        "flex items-center gap-3 mb-4 select-none",
                        !isMandatory ? "cursor-pointer hover:bg-surface-secondary/50 rounded p-1 -m-1 transition-colors" : "cursor-default opacity-90"
                    )}
                    onClick={(e) => {
                        if (!isMandatory) {
                            e.preventDefault();
                            handleToggle(type);
                        }
                    }}
                >
                    <div
                        className={clsx(
                            "flex h-6 w-6 items-center justify-center rounded border transition-colors",
                            isActive ? "border-primary bg-primary text-white" : "border-text-secondary bg-transparent",
                            isMandatory && "cursor-not-allowed opacity-80"
                        )}
                    >
                        {isActive && <Check size={14} />}
                    </div>
                    <div className="flex items-center gap-2">
                        <Icon size={18} className="text-text-secondary" />
                        <span className={clsx("font-medium", isActive ? "text-text-primary" : "text-text-secondary")}>
                            {title} {isMandatory && <span className="text-xs text-error ml-1">*</span>}
                        </span>
                    </div>
                </div>

                {/* Dropdown & Preview */}
                {isActive && (
                    <div className="pl-9 space-y-3">
                        {list && list.length > 0 ? (
                            <select
                                value={selected?.id || ''}
                                onChange={(e) => handleSelect(type, e.target.value)}
                                className="w-full appearance-none rounded-md border border-border bg-background px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none cursor-pointer"
                                onClick={(e) => e.stopPropagation()}
                            >
                                <option value="" disabled>Seleccionar {title}</option>
                                {list.map(p => (
                                    <option key={p.id} value={p.id}>{p.name}</option>
                                ))}
                            </select>
                        ) : (
                            <div className="text-xs text-yellow-500 italic">No se encontraron contactos.</div>
                        )}

                        {selected && (
                            <div className="rounded bg-background/50 p-2 text-xs text-text-secondary border border-border/50 grid grid-cols-1 gap-1">
                                {selected.phone && <p><span className="text-text-primary/70 font-medium">Tel/Whatsapp:</span> {selected.phone}</p>}
                                <p><span className="text-text-primary/70 font-medium">CC:</span> {selected.cc || '-'}</p>
                                <p><span className="text-text-primary/70 font-medium">CCO:</span> {selected.bcc || '-'}</p>
                            </div>
                        )}
                    </div>
                )}
            </div>
        );
    };

    return (
        <div className="space-y-4">
            {/* Reordered: Provider First */}
            <Section type="provider" title="Proveedor" icon={Briefcase} list={providers} isMandatory={true} />
            <Section type="client" title="Cliente" icon={Users} list={clients} />
            <Section type="commercial" title="Comercial" icon={User} list={commercials} />
        </div>
    );
};

export default StakeholderSelector;
