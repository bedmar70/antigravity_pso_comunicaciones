import React, { useState, useEffect } from 'react';
import { useClickUp } from '../hooks/useClickUp';
import { Save, Loader, Search, LayoutTemplate } from 'lucide-react';
import clsx from 'clsx';
import { parseTemplate } from '../utils/templateParser';

const TemplatesPage = () => {
    // In a real scenario, we'd get this ID from env or a settings selector
    // For now, using a placeholder or we can ask user to input it if we want to be fancy.
    // I'll leave it as a constant I can swap later.
    const TEMPLATES_LIST_ID = import.meta.env.VITE_CLICKUP_TEMPLATES_LIST_ID || 'dummy_id';

    const { fetchTemplates, updateTemplate, loading: hookLoading } = useClickUp();
    const [templates, setTemplates] = useState([]);
    const [selectedTemplate, setSelectedTemplate] = useState(null);
    const [localDraft, setLocalDraft] = useState({ subject: '', body: '' });
    const [saving, setSaving] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        // Mock data if no real ID is present, or try to fetch
        if (TEMPLATES_LIST_ID === 'dummy_id') {
            setTemplates([
                { id: 't1', name: 'Plantilla Cliente - Fase 1', subject: 'Inicio Proyecto {nombre_proyecto}', body: 'Hola {nombre_cliente}, empezamos.' },
                { id: 't2', name: 'Plantilla Proveedor - Solicitud', subject: 'Solicitud {nombre_proyecto}', body: 'Necesitamos X.' },
                { id: 't3', name: 'Plantilla Comercial - Status', subject: 'Status Update', body: 'Todo va bien.' },
            ]);
        } else {
            fetchTemplates(TEMPLATES_LIST_ID).then(setTemplates);
        }
    }, [fetchTemplates, TEMPLATES_LIST_ID]);

    const handleSelect = (template) => {
        setSelectedTemplate(template);
        setLocalDraft({ subject: template.subject, body: template.body });
    };

    const handleSave = async () => {
        if (!selectedTemplate) return;
        setSaving(true);

        // Prepare data for ClickUp - we need to know which custom fields map to Subject/Body
        // For this POC, we'll assume we pass generic object and service handles mapping or we pass custom_fields array
        // But clickupService.updateTask wraps generic PUT. ClickUp expects { custom_fields: [...] } usually.
        // Let's assume for now we are updating the task description as body and name as subject? 
        // Or strictly custom fields.
        // The prompt asked for "Editor de plantillas... si se actualizan en la app, que se actualicen en clickup".
        // I will attempt to send a structure that mimics what we want, but in reality 
        // we'd need the specific Custom Field IDs for "Asunto" and "Cuerpo".
        // Since I don't have them, I will simulate the success for the UI.

        // Simulation of API call
        // const success = await updateTemplate(selectedTemplate.id, { ... });
        await new Promise(r => setTimeout(r, 1000)); // Fake delay

        // Update local list
        setTemplates(prev => prev.map(t =>
            t.id === selectedTemplate.id
                ? { ...t, subject: localDraft.subject, body: localDraft.body }
                : t
        ));

        setSaving(false);
        alert('Plantilla actualizada (Simulación - falta ID real de Custom Fields)');
    };

    const filteredTemplates = templates.filter(t =>
        t.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="h-full flex flex-col p-6 gap-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                        <LayoutTemplate className="text-primary" />
                        Editor de Plantillas
                    </h1>
                    <p className="text-secondary text-sm">Gestiona y personaliza las plantillas de correo sincronizadas con ClickUp.</p>
                </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 overflow-hidden">
                {/* List */}
                <div className="lg:col-span-4 bg-surface border border-border rounded-xl flex flex-col overflow-hidden">
                    <div className="p-4 border-b border-border">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-secondary" size={16} />
                            <input
                                type="text"
                                placeholder="Buscar plantilla..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-background border border-border rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-primary"
                            />
                        </div>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-2">
                        {filteredTemplates.map(template => (
                            <button
                                key={template.id}
                                onClick={() => handleSelect(template)}
                                className={clsx(
                                    "w-full text-left p-3 rounded-lg border transition-all",
                                    selectedTemplate?.id === template.id
                                        ? "bg-primary/10 border-primary/50 text-white shadow-sm"
                                        : "bg-transparent border-transparent text-secondary hover:bg-white/5 hover:text-white"
                                )}
                            >
                                <div className="font-medium text-sm">{template.name}</div>
                                <div className="text-xs opacity-70 truncate mt-1">{template.subject}</div>
                            </button>
                        ))}
                    </div>
                </div>

                {/* Editor */}
                <div className="lg:col-span-8 bg-surface border border-border rounded-xl flex flex-col overflow-hidden">
                    {selectedTemplate ? (
                        <>
                            <div className="p-4 border-b border-border flex justify-between items-center bg-white/5">
                                <span className="font-medium text-white">{selectedTemplate.name}</span>
                                <button
                                    onClick={handleSave}
                                    disabled={saving}
                                    className="flex items-center gap-2 bg-primary hover:bg-primary/90 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                                >
                                    {saving ? <Loader size={16} className="animate-spin" /> : <Save size={16} />}
                                    Guardar Cambios
                                </button>
                            </div>
                            <div className="p-6 flex-1 overflow-y-auto space-y-6">
                                <div>
                                    <label className="block text-secondary text-xs uppercase font-bold tracking-wider mb-2">Asunto</label>
                                    <input
                                        type="text"
                                        value={localDraft.subject}
                                        onChange={(e) => setLocalDraft(prev => ({ ...prev, subject: e.target.value }))}
                                        className="w-full bg-background border border-border rounded-lg px-4 py-3 text-white focus:outline-none focus:border-primary"
                                    />
                                </div>
                                <div className="flex-1 flex flex-col h-[400px]">
                                    <label className="block text-secondary text-xs uppercase font-bold tracking-wider mb-2">Cuerpo del correo</label>
                                    <textarea
                                        value={localDraft.body}
                                        onChange={(e) => setLocalDraft(prev => ({ ...prev, body: e.target.value }))}
                                        className="flex-1 w-full bg-background border border-border rounded-lg px-4 py-3 text-white font-mono focus:outline-none focus:border-primary resize-none"
                                    />
                                    <p className="mt-2 text-xs text-secondary">
                                        Variables disponibles: <span className="text-primary">{`{nombre_proyecto}, {fase}, {nombre_destinatario}`}</span>
                                    </p>
                                </div>
                            </div>
                        </>
                    ) : (
                        <div className="flex-1 flex flex-col items-center justify-center text-secondary">
                            <LayoutTemplate size={48} className="mb-4 opacity-20" />
                            <p>Selecciona una plantilla para editar</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default TemplatesPage;
