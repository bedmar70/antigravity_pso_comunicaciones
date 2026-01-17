import React from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { useApp } from '../context/AppContext';

const ContextSelector = () => {
    const { mockProjects, mockTriggers, selectedProject, setSelectedProject, setSelectedPhase, setDocumentStatus } = useApp();

    return (
        <div className="bg-surface border border-border rounded-xl p-6 mb-8 relative overflow-hidden group">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 to-cyan-500 opacity-50"></div>

            {/* Glow Effect */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-blue-500/10 rounded-full blur-3xl group-hover:bg-blue-500/20 transition-all duration-700"></div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative z-10">
                {/* Project Selector */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-blue-400 uppercase tracking-wider">Project (ClickUp)</label>
                    <div className="relative">
                        <select
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white appearance-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer hover:bg-white/5"
                            onChange={(e) => setSelectedProject(e.target.value)}
                            value={selectedProject || ''}
                        >
                            <option value="">Select Project...</option>
                            {mockProjects.map(p => (
                                <option key={p.id} value={p.name}>{p.name}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" size={16} />
                    </div>
                </div>

                {/* Phase Selector */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">Phase</label>
                    <div className="relative">
                        <select
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white appearance-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer hover:bg-white/5"
                            onChange={(e) => setSelectedPhase(e.target.value)}
                        >
                            <option>Development</option>
                            <option>Design</option>
                            <option>QA</option>
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" size={16} />
                    </div>
                </div>

                {/* Trigger Selector */}
                <div className="space-y-2">
                    <label className="text-xs font-semibold text-white/50 uppercase tracking-wider">Trigger</label>
                    <div className="relative">
                        <select
                            className="w-full bg-black/40 border border-white/10 rounded-lg px-4 py-3 text-white appearance-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 transition-all cursor-pointer hover:bg-white/5"
                            onChange={(e) => setDocumentStatus(e.target.value)}
                        >
                            {mockTriggers.map(t => (
                                <option key={t.id} value={t.name}>{t.name}</option>
                            ))}
                        </select>
                        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-white/40 pointer-events-none" size={16} />
                    </div>
                </div>
            </div>

            {/* Search Bar */}
            <div className="mt-6 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                <input
                    type="text"
                    placeholder="Search for specific project ID or name..."
                    className="w-full bg-black/20 border border-white/10 rounded-lg pl-12 pr-4 py-3 text-sm text-white focus:border-blue-500 focus:outline-none transition-colors placeholder:text-white/20"
                />
            </div>
        </div>
    );
};

export default ContextSelector;
