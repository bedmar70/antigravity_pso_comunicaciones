import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useClickUp } from '../hooks/useClickUp';
import { parseTemplate } from '../utils/templateParser';
import { Eye } from 'lucide-react';

const EmailPanel = ({ type, title, isVisible }) => {
    const { stakeholders, drafts, updateDraft, selectedProject, selectedDocumentType, documentStatus } = useApp();
    const { fetchTemplates } = useClickUp();
    const [templates, setTemplates] = useState([]);

    const draft = drafts[type];
    const stakeholder = stakeholders[type];

    if (!draft) return <div className="p-4 text-text-secondary text-sm">Inicializando borrador...</div>;

    // Load templates on mount
    useEffect(() => {
        const load = async () => {
            const data = await fetchTemplates('TEMPLATE_LIST_ID');
            setTemplates(data);
        };
        load();
    }, [fetchTemplates]);


    // Apply template when context changes
    useEffect(() => {
        if (isVisible && selectedDocumentType && documentStatus) {
            // Generate Key: e.g. "Bocetos" + "En gestión" -> "boceto_en_gestion"
            const normalize = (str) => str.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "_");

            const docMap = {
                'Instrucción': 'instruccion',
                'Bocetos': 'boceto',
                'Cliché': 'cliche',
                'Ficha Impresión': 'ficha',
                'Prueba de Color': 'prueba'
            };

            const docKey = docMap[selectedDocumentType] || normalize(selectedDocumentType);
            const statusKey = normalize(documentStatus);
            const baseKey = `${docKey}_${statusKey}`;

            // Try specific Tone of Voice key first
            const specificKey = `${baseKey}_${type}`;

            console.log(`Searching template for keys: ${specificKey} OR ${baseKey}`);
            const template = templates.find(t => t.name === specificKey) || templates.find(t => t.name === baseKey);

            if (template) {
                // FIXED: Inject CC and BCC from template immediately
                updateDraft(type, {
                    subject: template.subject,
                    body: template.body,
                    cc: template.cc || '',
                    bcc: template.bcc || ''
                });
            } else {
                // Dynamic Fallback as requested by User for Verification
                const dynamicSubject = `${selectedProject?.name || 'Proyecto'} - ${selectedDocumentType} - ${documentStatus} - ${type.toUpperCase()}`;
                const dynamicBody = `GENERADO DINÁMICAMENTE:\n\nEste es un borrador automático para el stakeholder ${type}.\n\nProyecto: ${selectedProject?.name}\nDocumento: ${selectedDocumentType}\nEstado: ${documentStatus}\n\n(Esto confirma que la actualización en tiempo real funciona)`;

                updateDraft(type, {
                    subject: dynamicSubject,
                    body: dynamicBody,
                    cc: '',
                    bcc: ''
                });
            }
        }
    }, [isVisible, selectedDocumentType, documentStatus, templates, type, updateDraft, selectedProject]);

    // Render context for parser
    const parserContext = {
        selectedProject,
        selectedDocumentType,
        documentStatus,
        stakeholders,
        type
    };

    const parsedBody = parseTemplate(draft.body, parserContext);
    const parsedSubject = parseTemplate(draft.subject, parserContext);

    // Placeholder Logic (Safe Rendering)
    if (selectedDocumentType && !documentStatus) {
        return (
            <div className="rounded-xl border border-border bg-surface h-full flex items-center justify-center p-8 text-center">
                <div className="flex flex-col items-center gap-3 opacity-50">
                    <div className="h-12 w-12 rounded-full bg-surface-secondary flex items-center justify-center">
                        <Eye size={24} className="text-text-primary" />
                    </div>
                    <h3 className="text-lg font-medium text-text-primary">Previsualización no disponible</h3>
                    <p className="text-sm text-text-secondary">Selecciona el estado del documento para ver los destinatarios y el borrador.</p>
                </div>
            </div>
        );
    }

    if (!isVisible) return null;

    return (
        <div className="rounded-xl border border-border bg-surface overflow-hidden flex flex-col h-full shadow-sm">
            <div className="border-b border-border bg-surface-secondary px-4 py-3 flex justify-between items-start">
                <h3 className="font-semibold text-text-primary self-center">{title}</h3>
                <div className="text-xs text-right">
                    <div className="text-text-secondary">Para: <span className="text-text-primary">{stakeholder.selected?.name || 'Seleccionar destinatario'}</span></div>
                </div>
            </div>

            <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1 overflow-auto">
                {/* Editor */}
                <div className="flex flex-col gap-4 h-full">
                    {/* CC / BCC Fields */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-xs text-text-secondary mb-1 block">CC (Copia)</label>
                            <input
                                type="text"
                                value={draft.cc || ''}
                                onChange={(e) => updateDraft(type, { cc: e.target.value })}
                                className="w-full rounded bg-background border border-border px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none placeholder:text-text-secondary/50"
                                placeholder="Emails separados por coma..."
                            />
                        </div>
                        <div>
                            <label className="text-xs text-text-secondary mb-1 block">CCO (Copia Oculta)</label>
                            <input
                                type="text"
                                value={draft.bcc || ''}
                                onChange={(e) => updateDraft(type, { bcc: e.target.value })}
                                className="w-full rounded bg-background border border-border px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none placeholder:text-text-secondary/50"
                                placeholder="Emails separados por coma..."
                            />
                        </div>
                    </div>

                    <div>
                        <label className="text-xs text-text-secondary mb-1 block">Asunto</label>
                        <input
                            type="text"
                            value={draft.subject}
                            onChange={(e) => updateDraft(type, { subject: e.target.value })}
                            className="w-full rounded bg-background border border-border px-3 py-2 text-sm text-text-primary focus:border-primary focus:outline-none"
                            placeholder="Asunto del correo..."
                        />
                    </div>
                    <div className="flex-1 flex flex-col">
                        <label className="text-xs text-text-secondary mb-1 block">Cuerpo (Variables: {'{nombre_proyecto}, {fase}'}...)</label>
                        <textarea
                            value={draft.body}
                            onChange={(e) => updateDraft(type, { body: e.target.value })}
                            className="flex-1 w-full rounded bg-background border border-border px-3 py-2 text-sm text-text-primary font-mono focus:border-primary focus:outline-none resize-none"
                            placeholder="Escribe el cuerpo del correo..."
                        />
                    </div>
                </div>

                {/* Live Preview */}
                <div className="rounded-lg border border-border/50 p-4 flex flex-col h-full bg-surface-secondary/50 backdrop-blur-sm">
                    <div className="flex items-center gap-2 mb-3 text-primary text-xs font-bold uppercase tracking-wider">
                        <Eye size={12} /> Vista Previa
                    </div>

                    <div className="space-y-4 text-sm text-text-secondary flex-1 overflow-auto">
                        <div className="border-b border-border/50 pb-2">
                            <span className="text-text-secondary block text-xs">Asunto:</span>
                            <p className="font-medium text-text-primary">{parsedSubject}</p>
                        </div>
                        <div className="whitespace-pre-wrap leading-relaxed text-text-primary">
                            {parsedBody}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

const EmailEditor = () => {
    const { stakeholders } = useApp();

    return (
        <div className="space-y-8 h-full">
            {/* Reordered: Provider First */}
            <div className="h-[500px]">
                <EmailPanel type="provider" title="Correo a Proveedor" isVisible={true} />
            </div>

            {stakeholders.client.active && (
                <div className="h-[500px]">
                    <EmailPanel type="client" title="Correo a Cliente" isVisible={true} />
                </div>
            )}

            {stakeholders.commercial.active && (
                <div className="h-[500px]">
                    <EmailPanel type="commercial" title="Correo a Comercial" isVisible={true} />
                </div>
            )}
        </div>
    );
};

export default EmailEditor;
