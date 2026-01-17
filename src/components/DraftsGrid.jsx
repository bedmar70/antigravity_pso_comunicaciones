import React from 'react';
import { RefreshCw, Edit2 } from 'lucide-react';
import { useApp } from '../context/AppContext';

// Mock Component for Smart Editor (Simplified for now)
const SmartEditorPreview = ({ content, accentColor }) => (
    <div className="bg-black/20 rounded-lg p-4 h-64 overflow-y-auto border border-white/5 text-sm text-gray-300 font-mono leading-relaxed whitespace-pre-wrap">
        {content}
    </div>
);

const DraftCard = ({ role, accentColor, subject, content, onRegenerate }) => {
    const accentColors = {
        green: 'border-green-500/50 shadow-[0_0_20px_rgba(34,197,94,0.1)]',
        purple: 'border-purple-500/50 shadow-[0_0_20px_rgba(168,85,247,0.1)]',
        orange: 'border-orange-500/50 shadow-[0_0_20px_rgba(249,115,22,0.1)]',
    };

    const glowColors = {
        green: 'bg-green-500',
        purple: 'bg-purple-500',
        orange: 'bg-orange-500',
    }

    const textColors = {
        green: 'text-green-400',
        purple: 'text-purple-400',
        orange: 'text-orange-400',
    }

    return (
        <div className={`relative rounded-xl border bg-surface/50 backdrop-blur-sm p-1 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-xl ${accentColors[accentColor]}`}>
            {/* Top Accent Line */}
            <div className={`absolute top-0 left-4 right-4 h-[2px] ${glowColors[accentColor]} shadow-[0_0_10px_currentColor] opacity-80 rounded-full`}></div>

            <div className="p-5 flex flex-col flex-grow">
                {/* Header */}
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <h3 className={`text-lg font-bold ${textColors[accentColor]} mb-1`}>{role}</h3>
                        <div className="text-xs text-secondary font-semibold uppercase tracking-wider">Subject</div>
                        <div className="text-white text-sm font-medium truncate w-full">{subject}</div>
                    </div>
                </div>

                {/* Content Preview */}
                <div className="flex-grow mb-6 relative group">
                    <SmartEditorPreview content={content} accentColor={accentColor} />

                    {/* Hover Overlay */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-[2px] rounded-lg">
                        <button className="flex items-center gap-2 bg-white/10 hover:bg-white/20 border border-white/20 text-white rounded-full px-4 py-2 transition-colors">
                            <Edit2 size={16} />
                            <span>Full Screen Edit</span>
                        </button>
                    </div>
                </div>

                {/* Actions */}
                <div className="flex gap-3 mt-auto">
                    <button
                        onClick={onRegenerate}
                        className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border border-${accentColor}-500/30 text-${accentColor}-400 hover:bg-${accentColor}-500/10 transition-colors text-sm font-medium group`}
                    >
                        <RefreshCw size={14} className="group-hover:rotate-180 transition-transform duration-500" />
                        Regenerate
                    </button>
                    <button className="px-3 py-2 rounded-lg border border-white/10 text-white/60 hover:text-white hover:bg-white/5 transition-colors">
                        <Edit2 size={16} />
                    </button>
                </div>
            </div>
        </div>
    );
};

const DraftsGrid = () => {
    const { drafts, regenerateSpecificDraft } = useApp();

    const handleRegenerate = (type) => {
        regenerateSpecificDraft(type);
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-full">
            <DraftCard
                role="Client"
                accentColor="green"
                subject={drafts.client.subject}
                content={drafts.client.body}
                onRegenerate={() => handleRegenerate('client')}
            />
            <DraftCard
                role="Vendor"
                accentColor="purple"
                subject={drafts.provider.subject}
                content={drafts.provider.body}
                onRegenerate={() => handleRegenerate('provider')}
            />
            <DraftCard
                role="Internal"
                accentColor="orange"
                subject={drafts.commercial.subject}
                content={drafts.commercial.body}
                onRegenerate={() => handleRegenerate('commercial')}
            />
        </div>
    );
};

export default DraftsGrid;
