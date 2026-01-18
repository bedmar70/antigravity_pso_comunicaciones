import React, { useEffect, useState } from 'react';
import { useApp } from '../context/AppContext';
import { useClickUp } from '../hooks/useClickUp';
import { parseTemplate } from '../utils/templateParser';
import { Eye } from 'lucide-react';

const EmailPanel = ({ type, title, isVisible }) => {
    const { stakeholders, drafts, updateDraft, selectedProject, selectedDocumentType, documentStatus } = useApp();

    // Drafts are now managed entirely by AppContext (Auto-generated on selection change)
    const draft = drafts[type];
    const stakeholder = stakeholders[type];

    if (!draft) return <div className="p-4 text-text-secondary text-sm">Inicializando borrador...</div>;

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

            <div className="p-4 flex-1 overflow-auto">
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
