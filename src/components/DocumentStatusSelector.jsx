import React from 'react';
import { useApp } from '../context/AppContext';
import { DOCUMENT_STATUSES } from '../utils/documentConfig';
import { Activity } from 'lucide-react';
import clsx from 'clsx';

const DocumentStatusSelector = () => {
    const { selectedDocumentType, documentStatus, setDocumentStatus } = useApp();

    if (!selectedDocumentType) return null;

    const availableStatuses = DOCUMENT_STATUSES[selectedDocumentType] || [];

    return (
        <div className="space-y-3 mt-6 animate-in slide-in-from-top-2 fade-in">
            <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">⚡️</span>
                <h3 className="text-text-secondary text-xs uppercase font-bold tracking-wider">Estado del Documento</h3>
            </div>

            <div className="relative group">
                <Activity size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-secondary z-10" />
                <select
                    value={documentStatus || ''}
                    onChange={(e) => setDocumentStatus(e.target.value)}
                    className="w-full appearance-none rounded-lg border border-border bg-input-bg pl-10 pr-4 py-3 text-sm text-text-primary font-medium focus:border-primary focus:ring-2 focus:ring-primary/20 focus:outline-none transition-all shadow-sm cursor-pointer"
                >
                    <option value="" disabled>Seleccionar estado...</option>
                    {availableStatuses.map(status => (
                        <option key={status} value={status} className="text-text-primary bg-bg-surface">{status}</option>
                    ))}
                </select>
                <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-text-secondary">
                    ▼
                </div>
            </div>
            {documentStatus && (
                <div className="flex gap-2 items-start mt-2 p-2 rounded bg-primary/10 border border-primary/20">
                    <span className="text-sm">💡</span>
                    <p className="text-xs text-text-secondary leading-snug">
                        Esto activará las plantillas para <span className="font-semibold text-text-primary">"{selectedDocumentType} - {documentStatus}"</span>
                    </p>
                </div>
            )}
        </div>
    );
};

export default DocumentStatusSelector;
