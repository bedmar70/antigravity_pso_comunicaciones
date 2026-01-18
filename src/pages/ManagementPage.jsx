import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import ProjectSelector from '../components/ProjectSelector';
import DocumentSelector from '../components/DocumentSelector';
import DocumentStatusSelector from '../components/DocumentStatusSelector';
import StakeholderSelector from '../components/StakeholderSelector';
import EmailEditor from '../components/EmailEditor';
import ConfirmModal from '../components/ConfirmModal';
import { n8nService } from '../services/n8nService';
import { LogOut, Send, FileText, CheckCircle, AlertCircle, Loader, MessageCircle, List, X } from 'lucide-react';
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
    const { user, selectedProject, projectDetails, selectedDocumentType, documentStatus, stakeholders, drafts, trackAction } = useApp();
    const [loading, setLoading] = useState(false);
    const [modalOpen, setModalOpen] = useState(false);
    const [taskModalOpen, setTaskModalOpen] = useState(false);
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
                cc: draft.cc,
                bcc: draft.bcc,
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
            // Action: Send current data to N8N to generate Gmail Drafts
            // Previews are already up to date thanks to AppContext auto-generation
            const payload = buildPayload(true);
            await n8nService.generateDrafts(payload);

            trackAction('draft', { count: payload.destinatarios.length });
            showNotification('success', 'Solicitud enviada a N8N: Generando Borradores en Gmail...');
        } catch (err) {
            console.error(err);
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
        <div className="h-full flex flex-col relative">
            {/* Build Version Indicator */}
            <div className="absolute bottom-1 left-2 text-[10px] text-text-secondary/30 pointer-events-none z-0">
                Build: {new Date().toISOString()} | v1.3-realtime-centralized
            </div>

            {/* Main Content */}
            <div className="flex-1 overflow-hidden p-6 h-full z-10 w-full">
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
                                    <div className="flex items-center gap-2">
                                        <span>Editando para: <span className="text-text-primary font-medium">{selectedProject.name}</span></span>
                                        <button
                                            onClick={() => setTaskModalOpen(true)}
                                            className="ml-2 p-1.5 rounded-full bg-white/5 hover:bg-white/10 text-secondary hover:text-white transition-colors"
                                            title="Ver tareas del proyecto"
                                        >
                                            <List size={14} />
                                        </button>
                                    </div>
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

            <TaskListModal
                isOpen={taskModalOpen}
                onClose={() => setTaskModalOpen(false)}
                tasks={projectDetails}
                projectName={selectedProject?.name}
                projectData={selectedProject} // Pass full project data for debug
            />
        </div>
    );
};

const TaskListModal = ({ isOpen, onClose, tasks, projectName, projectData }) => {
    if (!isOpen) return null;

    const customFields = projectData?.custom_fields || [];
    const status = projectData?.status;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in">
            <div className="w-[600px] max-h-[85vh] flex flex-col rounded-xl border border-border bg-surface shadow-xl overflow-hidden">
                <div className="flex items-center justify-between border-b border-border p-4 bg-white/5">
                    <div>
                        <h3 className="font-medium text-white">Datos del Proyecto: {projectName}</h3>
                        <p className="text-xs text-secondary mt-1">ID: {projectData?.id}</p>
                    </div>
                    <button onClick={onClose} className="text-secondary hover:text-white transition-colors">
                        <X size={18} />
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    {/* Project Status */}
                    <div className="space-y-2">
                        <h4 className="text-xs uppercase tracking-wider font-semibold text-text-secondary">Estado del Proyecto</h4>
                        <div className="p-3 rounded-lg border border-border bg-background/50 flex items-center gap-2">
                            <div
                                className="w-3 h-3 rounded-full"
                                style={{ backgroundColor: status?.color || '#888' }}
                            />
                            <span className="text-sm font-medium text-text-primary">
                                {status?.status || (typeof status === 'string' ? status : 'Sin estado')}
                            </span>
                        </div>
                    </div>

                    {/* Custom Fields (This is what we need to debug) */}
                    <div className="space-y-2">
                        <h4 className="text-xs uppercase tracking-wider font-semibold text-text-secondary">
                            Campos Personalizados (Metadata)
                            <span className="ml-2 text-[10px] normal-case opacity-60 bg-white/10 px-1.5 py-0.5 rounded">
                                {customFields.length} campos
                            </span>
                        </h4>

                        {/* DEBUG DATA VISUALIZATION */}
                        <div className="space-y-1 max-h-40 overflow-y-auto">
                            {customFields.length > 0 ? (
                                <div className="grid grid-cols-1 gap-2">
                                    {customFields.map((field, idx) => (
                                        <div key={idx} className="bg-background/50 p-2 rounded text-xs border border-border flex justify-between">
                                            <span className="font-mono text-secondary mr-2">{field.name}</span>
                                            <span className="font-medium text-white max-w-[50%] truncate block">
                                                {typeof field.value === 'object' ? JSON.stringify(field.value) : String(field.value)}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="p-3 bg-red-500/10 border border-red-500/20 rounded text-red-400 text-xs text-center">
                                    No se detectaron campos en el objeto de Metadata del Proyecto (Lista).
                                </div>
                            )}
                        </div>

                        {/* EXTRA DEBUG - CHECK TASKS */}
                        <div className="mt-4 pt-4 border-t border-border">
                            <h4 className="text-xs uppercase tracking-wider font-semibold text-text-secondary mb-2">
                                Datos de Tareas (Debug N8N - Raw)
                            </h4>
                            <div className="p-2 bg-black/40 rounded text-[10px] font-mono text-secondary overflow-x-auto max-h-40 overflow-y-auto">
                                <p className="mb-2 text-primary border-b border-primary/20 pb-1">Intento de recuperación de campos en tareas ({tasks.length} tareas):</p>
                                {tasks.length > 0 ? (
                                    tasks.map((t, i) => (
                                        <div key={i} className="mb-2 pb-2 border-b border-white/5 last:border-0">
                                            <div className="text-white mb-1 font-bold">Task: {t.name}</div>
                                            <div className="whitespace-pre-wrap break-all text-white/70">
                                                FULL DATA: {JSON.stringify(t, null, 2)}
                                            </div>
                                        </div>
                                    ))
                                ) : (
                                    <div className="text-yellow-500">No hay tareas cargadas o projectDetails está vacío.</div>
                                )}
                            </div>
                        </div>

                    </div>

                    {/* Tasks */}
                    <div className="space-y-2">
                        <h4 className="text-xs uppercase tracking-wider font-semibold text-text-secondary">Tareas Vinculadas</h4>
                        <div className="space-y-1">
                            {tasks && tasks.length > 0 ? (
                                tasks.map((task) => (
                                    <div key={task.id} className="flex items-center justify-between p-2 rounded border border-border bg-background/50">
                                        <span className="text-xs text-text-primary truncate font-medium">{task.name}</span>
                                        <span className="text-[10px] text-secondary">{task.status || '-'}</span>
                                    </div>
                                ))
                            ) : (
                                <div className="text-xs text-secondary italic">Sin tareas vinculadas.</div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div >
    );
};

export default ManagementPage;
