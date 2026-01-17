import axios from 'axios';

const API_KEY = import.meta.env.VITE_CLICKUP_API_KEY;
// Note: In production, direct ClickUp API calls from browser might fail CORS.
// A proxy or server-side function is recommended. 
// For this POC, we'll try direct or assume a proxy setup in vite config if needed.
const BASE_URL = 'https://api.clickup.com/api/v2';

const api = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Authorization': API_KEY,
        'Content-Type': 'application/json'
    }
});

export const clickupService = {
    // Get all lists in a folder (Project lists)
    // According to prompt: "Carpeta 'Proyectos' -> Contiene una lista por cada proyecto"
    // We need to fetch lists from the folder ID that corresponds to "Proyectos".
    // Since we don't have the Folder ID hardcoded, we might need to look it up or user provides it/we iterate.
    // We'll assume a Folder ID is provided or fetched.
    getListsInFolder: async (folderId) => {
        try {
            const response = await api.get(`/folder/${folderId}/list`);
            return response.data.lists;
        } catch (error) {
            console.error('Error fetching projects (lists):', error);
            throw error;
        }
    },

    // Get tasks from a list (used for Stakeholders and Templates)
    getTasks: async (listId) => {
        try {
            const response = await api.get(`/list/${listId}/task`, {
                params: {
                    include_closed: true, // Might need closed tasks?
                    page: 0
                }
            });
            return response.data.tasks;
        } catch (error) {
            console.error(`Error fetching tasks for list ${listId}:`, error);
            throw error;
        }
    },

    // New: Get list of teams to find folders/spaces if needed (optional helper)
    getTeams: async () => {
        const response = await api.get('/team');
        return response.data.teams;
    },

    // Update task (for editing templates)
    updateTask: async (taskId, data) => {
        try {
            const response = await api.put(`/task/${taskId}`, data);
            return response.data;
        } catch (error) {
            console.error(`Error updating task ${taskId}:`, error);
            throw error;
        }
    }
};
