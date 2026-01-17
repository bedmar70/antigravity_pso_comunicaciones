import React from 'react';
import { useApp } from '../context/AppContext';
import { DOCUMENT_TYPES, DOCUMENT_STATUSES } from '../utils/documentConfig';
import { File, CheckCircle2 } from 'lucide-react';
import clsx from 'clsx';

const DocumentSelector = () => {
    const { selectedDocumentType, setSelectedDocumentType, setDocumentStatus } = useApp();

    const handleSelect = (type) => {
        setSelectedDocumentType(type);
        // Auto-select first status to avoid empty state
        const defaultStatus = DOCUMENT_STATUSES[type]?.[0] || null;
        setDocumentStatus(defaultStatus);
    };

    return (
        <div className="space-y-3">
            <div className="flex items-center gap-2 mb-2">
                <span className="text-lg">📂</span>
                <h3 className="text-text-secondary text-xs uppercase font-bold tracking-wider">Documento Activo</h3>
            </div>

            <div className="grid grid-cols-1 gap-2">
                {Object.values(DOCUMENT_TYPES).map((type) => {
                    const isSelected = selectedDocumentType === type;
                    return (
                        <button
                            key={type}
                            onClick={() => handleSelect(type)}
                            className={clsx(
                                "flex items-center gap-3 rounded-lg border px-4 py-3 text-sm font-medium transition-all duration-200",
                                isSelected
                                    ? "border-primary bg-primary text-on-primary shadow-md transform scale-[1.02]" // Text color FIX
                                    : "border-border bg-surface text-text-secondary hover:bg-surface-secondary hover:text-text-primary"
                            )}
                        >
                            <div className={clsx(
                                "flex h-8 w-8 items-center justify-center rounded-full transition-colors",
                                isSelected ? "bg-black/10 text-on-primary" : "bg-surface-secondary text-text-secondary"
                            )}>
                                {isSelected ? <CheckCircle2 size={16} /> : <File size={16} />}
                            </div>
                            <span className="flex-1 text-left font-semibold">{type}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
};

export default DocumentSelector;
