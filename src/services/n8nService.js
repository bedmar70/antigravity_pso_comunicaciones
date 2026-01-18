import axios from 'axios';

const WEBHOOK_BORRADORES = import.meta.env.VITE_N8N_WEBHOOK_BORRADORES;
const WEBHOOK_ENVIAR = import.meta.env.VITE_N8N_WEBHOOK_ENVIAR;
const WEBHOOK_PROJECTS = import.meta.env.VITE_N8N_WEBHOOK_PROJECTS;
const WEBHOOK_DETAILS = import.meta.env.VITE_N8N_WEBHOOK_DETAILS;

export const n8nService = {
    getProjects: async () => {
        try {
            if (!WEBHOOK_PROJECTS) throw new Error("Webhook URL for projects is not configured.");
            console.log("Fetching projects from:", WEBHOOK_PROJECTS);
            const response = await axios.get(WEBHOOK_PROJECTS);
            console.log("Raw N8N Response:", response);
            return response.data;
        } catch (error) {
            console.error('Error fetching projects from N8N:', error);
            throw error;
        }
    },
    generateDrafts: async (payload) => {
        try {
            if (!WEBHOOK_BORRADORES) throw new Error("Webhook URL for drafts is not configured.");
            const response = await axios.post(WEBHOOK_BORRADORES, payload);
            return response.data;
        } catch (error) {
            console.error('Error generating drafts:', error);
            throw error;
        }
    },

    sendEmails: async (payload) => {
        try {
            if (!WEBHOOK_ENVIAR) throw new Error("Webhook URL for sending is not configured.");
            const response = await axios.post(WEBHOOK_ENVIAR, payload);
            return response.data;
        } catch (error) {
            console.error('Error sending emails:', error);
            throw error;
        }
    },

    /**
     * Fetch project details (Tasks/Documents)
     */
    getProjectDetails: async (projectId) => {
        try {
            if (!WEBHOOK_DETAILS) throw new Error("Webhook URL for project details is not configured.");
            console.log("Fetching details for project:", projectId);
            const response = await axios.post(WEBHOOK_DETAILS, { projectId });
            return response.data;
        } catch (error) {
            console.error('Error fetching project details from N8N:', error);
            // Fallback to Mock Data
            console.warn("Falling back to MOCK project details (Error 500 or Network).");
            return {
                json: [
                    {
                        id: 'mock-1',
                        name: 'boceto_en_gestion_client',
                        status: 'in progress',
                        custom_fields: {
                            'Asunto Email': 'Mock Subject',
                            'Email Cliente Directo': 'cliente@mock.com',
                            'Email Clientes Varios': 'cc@mock.com',
                            'Whatsapp Cliente': '600123456'
                        }
                    },
                    {
                        id: 'mock-2',
                        name: 'Proveedor 1',
                        status: 'active',
                        custom_fields: {
                            'Email Proveedor': 'proveedor@mock.com',
                            'Teléfono': '900900900'
                        }
                    }
                ]
            };
        }
    },

    /**
     * Fetch Helpers (Clients, Providers, Commercials)
     * @param {string} type 'client' | 'provider' | 'commercial'
     */
    getHelpers: async (type) => {
        try {
            const WEBHOOK_HELPERS = import.meta.env.VITE_N8N_WEBHOOK_HELPERS || '/webhook/antigravity/helpers';
            const response = await axios.post(WEBHOOK_HELPERS, { type });
            console.log(`[n8nService] getHelpers(${type}) Response:`, response.data);
            return response.data;
        } catch (error) {
            console.error(`Error fetching helpers (${type}):`, error);
            return [];
        }
    },

    /**
     * Fetch Templates
     */
    getTemplates: async (documentType) => {
        try {
            const WEBHOOK_TEMPLATES = import.meta.env.VITE_N8N_WEBHOOK_TEMPLATES || '/webhook/antigravity/templates';
            const response = await axios.post(WEBHOOK_TEMPLATES, { documentType });
            return response.data;
        } catch (error) {
            console.error('Error fetching templates:', error);
            return [];
        }
    }
};
