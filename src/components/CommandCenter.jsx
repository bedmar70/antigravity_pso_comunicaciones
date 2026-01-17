import React from 'react';
import ContextSelector from './ContextSelector';
import DraftsGrid from './DraftsGrid';
import { Send, Save } from 'lucide-react';
import { useApp } from '../context/AppContext';

const CommandCenter = () => {
    const { generateDrafts, selectedProject, saveDraft } = useApp();

    return (
        <div className="flex flex-col h-full max-w-7xl mx-auto p-6 space-y-6">

            {/* Top Section: Context */}
            <section>
                <ContextSelector />
            </section>

            {/* Middle Section: Drafts */}
            <section className="flex-grow min-h-[500px]">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold text-white tracking-tight flex items-center gap-2">
                        <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                        Generated Drafts
                    </h2>
                    <div className="text-sm text-white/40">Last updated: Just now</div>
                </div>
                <DraftsGrid />
            </section>

            {/* Bottom Section: Actions */}
            <section className="sticky bottom-6 z-50">
                <div className="bg-black/60 backdrop-blur-xl border border-white/10 p-4 rounded-2xl flex items-center justify-between shadow-2xl max-w-2xl mx-auto ring-1 ring-white/10">
                    <div className="flex items-center gap-4 text-sm text-white/60 pl-2">
                        <span>3 Emails Ready</span>
                        <span className="w-px h-4 bg-white/20"></span>
                        <span>Total Words: 450</span>
                    </div>

                    <div className="flex items-center gap-3">
                        <button
                            onClick={saveDraft}
                            className="flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 text-white hover:bg-white/5 font-medium transition-all active:scale-95"
                        >
                            <Save size={18} />
                            Save as Draft
                        </button>
                        <button
                            onClick={generateDrafts}
                            disabled={!selectedProject}
                            className={`flex items-center gap-2 px-8 py-3 rounded-xl font-bold shadow-lg transition-all active:scale-95 ${!selectedProject ? 'bg-gray-700 text-white/50 cursor-not-allowed' : 'bg-gradient-to-r from-blue-600 to-cyan-600 text-white shadow-blue-500/25 hover:shadow-blue-500/40 hover:scale-105'}`}
                        >
                            <Send size={18} />
                            Generate & Review
                        </button>
                    </div>
                </div>
            </section>

        </div>
    );
};

export default CommandCenter;
