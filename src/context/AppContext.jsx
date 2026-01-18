import React, { createContext, useState, useContext, useEffect, useCallback } from 'react';
import { n8nService } from '../services/n8nService';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
    const [user, setUser] = useState(null);
    const [selectedProject, setSelectedProject] = useState(null);
    const [projectDetails, setProjectDetails] = useState(null); // Store fetched details (tasks, stakeholders)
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

    // Templates State
    const [emailTemplates, setEmailTemplates] = useState([]);

    // Helper to normalize strings for matching (e.g. "Boceto" -> "boceto", "En Gestión" -> "en_gestion")
    const slugify = (text) => {
        if (!text) return '';
        return text
            .toString()
            .toLowerCase()
            .trim()
            .normalize("NFD").replace(/[\u0300-\u036f]/g, "") // remove accents
            .replace(/\s+/g, '_')     // replace spaces with _
            .replace(/[^\w-]+/g, '')  // remove non-word chars
            .replace(/--+/g, '_');    // replace multiple _
    };

    // Load templates from N8N when app starts
    const reloadTemplates = useCallback(async () => {
        try {
            console.log("Loading templates...");
            const rawData = await n8nService.getTemplates('');

            // Parse Logic
            let items = rawData;
            if (rawData && rawData.json) items = rawData.json;
            if (rawData && rawData.data) items = rawData.data;
            if (!Array.isArray(items)) items = [items].filter(i => i);

            if (items.length > 0 && items[0].json) {
                items = items.map(i => i.json);
            }

            if (items.length > 0) {
                const parsed = items.map(t => ({
                    id: t.id,
                    name: t.name,
                    subject: t.custom_fields?.['Asunto Email'] || t.subject || '',
                    body: t.custom_fields?.['Cuerpo Email'] || t.body || '',
                    cc: t.custom_fields?.['Email CC'] || t.cc || '',
                    bcc: t.custom_fields?.['Email CCO'] || t.bcc || ''
                }));
                setEmailTemplates(parsed);
                console.log("Templates loaded:", parsed.length);
            }
        } catch (e) {
            console.error("Failed to load templates:", e);
        }
    }, []);

    // Initial Load
    useEffect(() => {
        reloadTemplates();
    }, [reloadTemplates]);

    // Auto-update previews when selections change
    useEffect(() => {
        if (selectedProject && selectedDocumentType && documentStatus) {
            console.log("Auto-generating drafts for:", selectedDocumentType, documentStatus);
            generateDrafts();
        }
    }, [selectedProject, selectedDocumentType, documentStatus, emailTemplates]);

    // Actually, let's keep it simple. Apps usually fetch configuration on load.
    // I will add 'n8nService' to imports.

    const [drafts, setDrafts] = useState({
        client: { subject: '', body: '', cc: '', bcc: '' },
        provider: { subject: '', body: '', cc: '', bcc: '' },
        commercial: { subject: '', body: '', cc: '', bcc: '' },
    });

    // Dynamic Draft Generation
    const generateDrafts = async (templatesList = []) => {
        if (!selectedProject || !selectedDocumentType || !documentStatus) {
            console.warn("generateDrafts: Missing required selections");
            return;
        }

        // 1. Normalize Keys
        const docSlug = slugify(selectedDocumentType);

        // Map Status Text to Key Segment if needed
        let statusSlug = slugify(documentStatus);

        // Special mapping for common status differences if any
        // "Enviado al solicitante" -> "enviado_solicitante" (slugify handles this: enviado_al_solicitante vs enviado_solicitante?)
        // User list has: "enviado_solicitante". "Ficha de Impresion" -> "ficha".

        // Let's refine specific mappings based on User Image "PENDIENTE 53"
        if (selectedDocumentType === 'Ficha de Impresión') {
            // slugify("Ficha de Impresión") -> "ficha_de_impresion". 
            // But User key is "ficha_pendiente". So "ficha" is the doc prefix.
            // We need a mapper.
        }

        const docPrefixMap = {
            'Boceto': 'boceto',
            'Bocetos': 'boceto',
            'Ficha de Impresión': 'ficha',
            'Ficha Impresión': 'ficha',
            'Ficha': 'ficha',
            'Cliché': 'cliche',
            'Instrucción': 'instruccion',
            'Prueba de Color': 'prueba_color'
        };

        const statusMap = {
            // Boceto
            'En gestión': 'en_gestion',
            'Enviado solicitante': 'enviado_solicitante',
            'No conforme': 'no_conforme',
            'Revisado OK': 'revisado_ok',

            // Ficha
            'Pendiente': 'pendiente',
            'En Progreso': 'en_progreso',
            'Bloqueada': 'bloqueada',
            'Completa': 'completa',

            // Cliche
            'Solicitado': 'solicitado', // Note: Cliche uses masculine 'solicitado'
            'Recibido': 'recibido',
            // 'No conforme' is shared
            // 'Revisado OK' is shared

            // Instruccion
            // 'Pendiente' is shared
            'Enviar al Proveedor': 'enviar_al_proveedor',

            // Prueba Color
            // 'Solicitado' -> Needs override to 'solicitada' for Prueba Color
            // 'Enviado solicitante' is shared
            'Rechazado': 'rechazada', // Map directly if unique, or handle in override
            'Conforme': 'conforme'
        };

        const docKey = docPrefixMap[selectedDocumentType] || slugify(selectedDocumentType);
        let statusKey = statusMap[documentStatus] || slugify(documentStatus);

        // Gender/Context Overrides
        if (docKey === 'prueba_color') {
            if (statusKey === 'solicitado') statusKey = 'solicitada';
            if (documentStatus === 'Rechazado') statusKey = 'rechazada';
        }

        // Build keys for each role
        const roles = ['client', 'provider', 'commercial'];
        const roleSuffix = {
            'client': 'cliente',
            'provider': 'proveedor',
            'commercial': 'comercial'
        };

        // Use passed list or context list
        const sourceTemplates = templatesList.length > 0 ? templatesList : emailTemplates;

        const newDrafts = { ...drafts };

        roles.forEach(role => {
            const roleKey = roleSuffix[role];
            const searchKey = `${docKey}_${statusKey}_${roleKey}`;

            console.log(`Searching template for: ${searchKey}`);

            // Find in loaded templates
            const template = sourceTemplates.find(t => t.name === searchKey);

            if (template) {
                // Parse Variables
                let body = template.body || '';
                let subject = template.subject || '';

                // Advanced parser
                const replaceVars = (text) => {
                    let result = text
                        .replace(/{{nombre_proyecto}}/g, selectedProject.name)
                        .replace(/{{nombre_cliente}}/g, stakeholders.client.selected?.name || 'Cliente')
                        .replace(/{{nombre_proveedor}}/g, stakeholders.provider.selected?.name || 'Proveedor')
                        .replace(/{{nombre_comercial}}/g, stakeholders.commercial.selected?.name || 'Comercial');

                    // Specific mapping requested by user
                    // status is often an object in ClickUp API { status: '...', type: '...', color: '...' }
                    const projectStatus = selectedProject?.status?.status || selectedProject?.status || '';
                    result = result.replace(/{{estado}}/g, projectStatus);

                    // Generic substitution for other fields found in projectDetails or selectedProject
                    // We assume 'projectDetails' contains Tasks, but if selectedProject has custom_fields, we use them.
                    // n8nService.getProjects usually returns List objects. Lists don't always have custom_fields directly exposed.

                    // Combine Project (List) fields and Task fields (from ALL tasks)
                    let customFields = [...(selectedProject?.custom_fields || [])];
                    if (projectDetails && projectDetails.length > 0) {
                        projectDetails.forEach(task => {
                            if (task.custom_fields && Array.isArray(task.custom_fields)) {
                                customFields = [...customFields, ...task.custom_fields];
                            }
                        });
                    }

                    // Regex to find any {{variable}}
                    result = result.replace(/{{([\w_]+)}}/g, (match, key) => {
                        // 1. Check known excluded keys to avoid double replacing if processed above (optional, but above replace uses specific string)

                        // 2. Try to find in Custom Fields by normalized name
                        // We need to normalize the custom field name to match the key (which is likely snake_case)
                        // Simple normalization: lowercase, spaces to underscores.
                        const field = customFields.find(f => {
                            const norm = f.name.toLowerCase().trim()
                                .normalize("NFD").replace(/[\u0300-\u036f]/g, "")
                                .replace(/\s+/g, '_')
                                .replace(/[^\w-]+/g, '');
                            return norm === key;
                        });

                        if (field) {
                            // If field value is object (like dropdown), it might be complex. 
                            // ClickUp often returns { value: ..., ... } or just value.
                            if (typeof field.value === 'object' && field.value !== null) {
                                // Attempt to extract text representation
                                return field.value.status || field.value.name || JSON.stringify(field.value);
                            }
                            return field.value || match;
                        }

                        return match; // Return original if not found
                    });

                    return result;
                };

                newDrafts[role] = {
                    subject: replaceVars(subject),
                    body: replaceVars(body),
                    cc: replaceVars(template.cc || ''),
                    bcc: replaceVars(template.bcc || '')
                };
            } else {
                console.warn(`Template not found for: ${searchKey}`);
                // Keep existing or clear? Let's clear to avoid confusion
                newDrafts[role] = { subject: `(Plantilla no encontrada: ${searchKey})`, body: '', cc: '', bcc: '' };
            }
        });

        setDrafts(newDrafts);
    };

    const regenerateSpecificDraft = (type) => {
        // ... unused AI mock for now, keep for API compat
    };

    const saveDraft = () => {
        alert("Borradores guardados (Simulación)");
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
            projectDetails,
            setProjectDetails,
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
            trackAction,
            emailTemplates,
            setEmailTemplates
        }}>
            {children}
        </AppContext.Provider>
    );
};

export const useApp = () => useContext(AppContext);
