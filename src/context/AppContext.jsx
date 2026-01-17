import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [selectedProject, setSelectedProject] = useState(null);
    const [selectedDocumentType, setSelectedDocumentType] = useState(null);
    const [documentStatus, setDocumentStatus] = useState(null);

    // Theme Management
    // Initialize from localStorage or default to 'dark'
    const [theme, setTheme] = useState(() => {
        if (typeof window !== 'undefined') {
            return localStorage.getItem('theme') || 'dark';
        }
        return 'dark';
    });

    useEffect(() => {
        const root = window.document.documentElement;
        // Remove both to ensure clean state
        root.classList.remove('light', 'dark');
        // Add current
        root.classList.add(theme);
        // Persist
        localStorage.setItem('theme', theme);
    }, [theme]);

    const toggleTheme = () => {
        setTheme(prev => prev === 'dark' ? 'light' : 'dark');
    };

    // Mock Data
    const mockProjects = [
        { id: '1', name: 'Project Alpha - Q3 Launch' },
        { id: '2', name: 'Project Beta - Website Redesign' },
        { id: '3', name: 'Gamma Campaign - Fall 2025' },
    ];

    // Stakeholder Selection State
    const [stakeholders, setStakeholders] = useState({
        client: { active: false, selected: null },
        provider: { active: true, selected: null },
        commercial: { active: false, selected: null },
    });

    // Stats State
    const [stats, setStats] = useState({
        totalDrafts: 0,
        totalSent: 0,
        projectHistory: []
    });

    const trackAction = (action, details = {}) => {
        setStats(prev => {
            const newHistory = [
                {
                    projectId: selectedProject?.id,
                    projectName: selectedProject?.name || 'Desconocido',
                    action,
                    timestamp: new Date().toISOString(),
                    details
                },
                ...prev.projectHistory
            ].slice(0, 50);

            return {
                ...prev,
                totalDrafts: action === 'draft' ? prev.totalDrafts + (details.count || 1) : prev.totalDrafts,
                totalSent: action === 'sent' ? prev.totalSent + (details.count || 1) : prev.totalSent,
                projectHistory: newHistory
            };
        });
    };

    const [drafts, setDrafts] = useState({
        client: { subject: 'Design Review: Project Alpha', body: 'Dear Client,\n\nPlease find attached the latest designs.\n\nBest,\nTeam', cc: '', bcc: '' },
        provider: { subject: 'Urgent: Artwork Needed', body: 'Hi Team,\n\nWe need the high-res files by EOD.\n\nThanks.', cc: '', bcc: '' },
        commercial: { subject: 'Status Update', body: 'Internal Note:\n\nProject is on track.', cc: '', bcc: '' },
    });

    // Mock AI Generation Logic
    const generateDrafts = () => {
        if (!selectedProject || !selectedDocumentType) return;

        const prefix = `[${selectedDocumentType} - ${documentStatus}]`;

        let clientCC = '';
        let clientBCC = '';

        if (selectedDocumentType === 'Boceto' && documentStatus.includes('Gestión')) {
            clientCC = 'design_lead@pso.com';
        }
        if (selectedDocumentType === 'Cliché' && documentStatus.includes('No conforme')) {
            clientBCC = 'calidad@pso.com';
        }
        if (selectedDocumentType === 'Instrucción') {
            clientCC = 'tecnico@pso.com';
        }

        setDrafts({
            client: {
                subject: `${prefix} Revision Request`,
                body: `Estimado {{nombre_cliente}},\n\nRegarding ${selectedProject.name}, we have updates on ${selectedDocumentType}.\n\nPlease review attached.`,
                cc: clientCC,
                bcc: clientBCC
            },
            provider: {
                subject: `${prefix} New Specs Available`,
                body: `Estimado {{nombre_proveedor}},\n\nNew specs for ${selectedDocumentType} are ready.\n\nStatus: ${documentStatus}.`,
                cc: '',
                bcc: ''
            },
            commercial: {
                subject: `${prefix} Weekly Status`,
                body: `Estimado {{nombre_comercial}},\n\nInternal:\n\n${selectedDocumentType} is now ${documentStatus}.`,
                cc: '',
                bcc: ''
            }
        });
    };

    const regenerateSpecificDraft = (type) => {
        const variants = [
            "Here is a revised version focusing on clarity.",
            "Adjusting the tone to be more formal.",
            "Including additional details as requested."
        ];
        const randomVariant = variants[Math.floor(Math.random() * variants.length)];

        setDrafts(prev => ({
            ...prev,
            [type]: {
                ...prev[type],
                body: `${prev[type].body}\n\n[AI Edit]: ${randomVariant}`
            }
        }));
    };

    const saveDraft = () => {
        alert("Drafts saved to ClickUp and Email Client drafts folder!");
    };


    // Load user from localStorage on mount
    useEffect(() => {
        const storedUser = localStorage.getItem('user');
        if (storedUser) {
            setUser(JSON.parse(storedUser));
        }
    }, []);

    const login = (userData) => {
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
    };

    const logout = () => {
        setUser(null);
        localStorage.removeItem('user');
        // Reset state on logout
        setSelectedProject(null);
        setSelectedDocumentType(null);
        setDocumentStatus(null);
        setDrafts({
            client: { subject: '', body: '', cc: '', bcc: '' },
            provider: { subject: '', body: '', cc: '', bcc: '' },
            commercial: { subject: '', body: '', cc: '', bcc: '' },
        });
    };

    const updateStakeholder = useCallback((type, updates) => {
        setStakeholders(prev => ({
            ...prev,
            [type]: { ...prev[type], ...updates }
        }));
    }, []);

    const updateDraft = useCallback((type, updates) => {
        setDrafts(prev => ({
            ...prev,
            [type]: { ...prev[type], ...updates }
        }));
    }, []);

    return (
        <AppContext.Provider value={{
            user,
            login,
            logout,
            theme,        // Export theme
            toggleTheme,  // Export toggler
            selectedProject,
            setSelectedProject,
            selectedDocumentType,
            setSelectedDocumentType,
            documentStatus,
            setDocumentStatus,
            stakeholders,
            updateStakeholder,
            drafts,
            updateDraft,
            mockProjects,
            generateDrafts,
            regenerateSpecificDraft,
            saveDraft,
            stats,
            trackAction
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => useContext(AppContext);
