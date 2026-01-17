import axios from 'axios';

const WEBHOOK_BORRADORES = import.meta.env.VITE_N8N_WEBHOOK_BORRADORES;
const WEBHOOK_ENVIAR = import.meta.env.VITE_N8N_WEBHOOK_ENVIAR;

export const n8nService = {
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
    }
};
