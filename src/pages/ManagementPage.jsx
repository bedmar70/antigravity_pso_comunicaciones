import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import ProjectSelector from '../components/ProjectSelector';
import DocumentSelector from '../components/DocumentSelector';
import DocumentStatusSelector from '../components/DocumentStatusSelector';
import StakeholderSelector from '../components/StakeholderSelector';
import EmailEditor from '../components/EmailEditor';
import ConfirmModal from '../components/ConfirmModal';
import { n8nService } from '../services/n8nService';
import { LogOut, Send, FileText, CheckCircle, AlertCircle, Loader, MessageCircle } from 'lucide-react';
import clsx from 'clsx';
import { parseTemplate } from '../utils/templateParser';

const Notification = ({ type, message, onClose }) => {
    if (!message) return null;
    return (
        <div className={clsx(
            "fixed bottom-4 right-4 z-50 flex items-center gap-3 rounded-lg px-4 py-3 shadow-xl border animate-in slide-in-from-bottom-5",
            type === 'success' ? "bg-surface-secondary border-success text-success" : "bg-surface-secondary border-error text-error"
        )}>
            {type === 'success' ? <CheckCircle size={20} /> : <AlertCircle size={20} />}
            <p className="font-medium text-text-primary">{message}</p>
            <button onClick={onClose} className="ml-2 text-text-secondary hover:text-text-primary">✕</button>
        </div>
    );
};

const ManagementPage = () => {
    const { user, selectedProject, selectedDocumentType, documentStatus, stakeholders, drafts, trackAction } = useApp();
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [notification, setNotification] = useState({ type: '', message: '' });

    const showNotification = (type, message) => {
        setNotification({ type, message });
        setTimeout(() => setNotification({ type: '', message: '' }), 5000);
    };

    const getActiveRecipients = () => {
        const recipients = [];
        if (stakeholders.client.active && stakeholders.client.selected) {
            recipients.push({ type: 'client', role: 'Cliente', ...stakeholders.client.selected });
        }
        if (stakeholders.provider.active && stakeholders.provider.selected) {
            recipients.push({ type: 'provider', role: 'Proveedor', ...stakeholders.provider.selected });
        }
        if (stakeholders.commercial.active && stakeholders.commercial.selected) {
            recipients.push({ type: 'commercial', role: 'Comercial', ...stakeholders.commercial.selected });
        }
        return recipients;
    };

    const validate = () => {
        if (!selectedProject) return "Selecciona un proyecto";
        if (!selectedDocumentType) return "Selecciona un documento";
        if (!documentStatus) return "Selecciona estado del documento";

        const recipients = getActiveRecipients();
        if (recipients.length === 0) return "Selecciona al menos un destinatario (Proveedor es obligatorio)";

        // Check mandatory provider
        if (stakeholders.provider.active && !stakeholders.provider.selected) return "Selecciona un Proveedor válido";

        return null;
    };

    const buildPayload = (includeDrafts = true) => {
        const recipients = getActiveRecipients();
        const payloadItems = recipients.map(r => {
            const draft = drafts[r.type];
            return {
                tipo: r.type,
                nombre: r.name,
                email: r.email,
                asunto: includeDrafts ? parseTemplate(draft.subject, { selectedProject, selectedDocumentType, documentStatus, stakeholders, type: r.type }) : '',
                cuerpo: includeDrafts ? parseTemplate(draft.body, { selectedProject, selectedDocumentType, documentStatus, stakeholders, type: r.type }) : ''
            };
        });

        return {
            proyecto: {
                nombre: selectedProject.name,
                id: selectedProject.id,
                documento: selectedDocumentType,
                estado: documentStatus
            },
            destinatarios: payloadItems
        };
    };

    const handleGenerateDrafts = async () => {
        const error = validate();
        if (error) {
            showNotification('error', error);
            return;
        }

        setLoading(true);
        try {
            const payload = buildPayload(true);
            await n8nService.generateDrafts(payload);
            trackAction('draft', { count: payload.destinatarios.length });
            showNotification('success', 'Borradores generados correctamente en N8N');
        } catch (err) {
            showNotification('error', `Error generando borradores: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const handleSendEmails = async () => {
        // Validate is called before opening modal usually, but double check here logic flow
        // We assume modal handles confirmation
        setLoading(true);
        try {
            const payload = {
                ...buildPayload(true),
                guardar_comentario: true
            };
            await n8nService.sendEmails(payload);
            trackAction('sent', { count: payload.destinatarios.length });
            showNotification('success', 'Correos enviados y registrados en ClickUp');
            setModalOpen(false);
        } catch (err) {
            showNotification('error', `Error enviando correos: ${err.message}`);
        } finally {
            setLoading(false);
        }
    };

    const openSendModal = () => {
        const error = validate();
        if (error) {
            showNotification('error', error);
            return;
        }
        setModalOpen(true);
    };

    return (
        <div className="h-full flex flex-col">
            {/* Main Content */}
            <div className="flex-1 overflow-hidden p-6 h-full">
                <div className="grid gap-6 lg:grid-cols-12 h-full">

                    {/* Left Sidebar: Controls (Col 3-4) */}
                    <div className="lg:col-span-3 flex flex-col gap-4 overflow-y-auto pr-1">
                        {/* Project Section */}
                        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-secondary mb-4">Proyecto</h2>
                            <ProjectSelector />
                        </div>

                        {/* Document Flow Section */}
                        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm">
                            <DocumentSelector />
                            <DocumentStatusSelector />
                        </div>

                        {/* Stakeholder Section */}
                        <div className="rounded-xl border border-border bg-surface p-5 shadow-sm flex-1">
                            <h2 className="text-sm font-semibold uppercase tracking-wider text-text-secondary mb-4">Destinatarios</h2>
                            <StakeholderSelector />
                        </div>
                    </div>

                    {/* Right Area: Editor (Col 9-8) */}
                    <div className="lg:col-span-9 flex flex-col gap-4 h-full overflow-hidden pb-6">
                        {/* Toolbar / Actions */}
                        <div className="flex justify-between items-center bg-surface/50 border border-border rounded-xl p-3 px-5 backdrop-blur-sm">
                            <div className="text-sm text-text-secondary">
                                {selectedProject ? (
                                    <span>Editando para: <span className="text-text-primary font-medium">{selectedProject.name}</span></span>
                                ) : 'Selecciona un proyecto...'}
                            </div>
                            <div className="flex gap-3">
                                <button
                                    onClick={handleGenerateDrafts}
                                    disabled={loading}
                                    className="flex items-center gap-2 rounded-lg bg-primary/10 px-4 py-2 text-sm font-medium text-primary border border-primary/20 hover:bg-primary/20 transition-all disabled:opacity-50"
                                >
                                    {loading ? <Loader size={16} className="animate-spin" /> : <FileText size={16} />}
                                    Generar Borradores
                                </button>
                                <button
                                    onClick={openSendModal}
                                    disabled={loading}
                                    className="flex items-center gap-2 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 px-4 py-2 text-sm font-medium text-white shadow-lg shadow-emerald-900/20 hover:from-emerald-500 hover:to-teal-500 transition-all disabled:opacity-50"
                                >
                                    {loading ? <Loader size={16} className="animate-spin" /> : <Send size={16} />}
                                    Enviar Correos
                                </button>
                                <div className="relative group">
                                    <button
                                        disabled={true}
                                        className="flex items-center justify-center h-10 w-10 rounded-lg bg-green-500/10 text-green-400 border border-green-500/20 opacity-80 hover:opacity-100 hover:bg-green-500/20 transition-all cursor-not-allowed"
                                        title="No disponible"
                                    >
                                        <MessageCircle size={20} />
                                    </button>
                                    <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 w-max px-2 py-1 bg-black text-white text-xs rounded opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none border border-white/10 z-50 shadow-lg">
                                        No disponible
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Editor Panel */}
                        <div className="flex-1 overflow-y-auto">
                            <EmailEditor />
                        </div>
                    </div>
                </div>
            </div>

            <ConfirmModal
                isOpen={modalOpen}
                onClose={() => setModalOpen(false)}
                onConfirm={handleSendEmails}
                loading={loading}
                count={getActiveRecipients().length}
                recipients={getActiveRecipients()}
            />

            <Notification
                type={notification.type}
                message={notification.message}
                onClose={() => setNotification({ type: '', message: '' })}
            />
        </div>
    );
};

export default ManagementPage;
