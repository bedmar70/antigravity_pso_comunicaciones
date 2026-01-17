import React from 'react';
import { AlertTriangle, X } from 'lucide-react';

const ConfirmModal = ({ isOpen, onClose, onConfirm, count, recipients, loading }) => {
    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-md rounded-xl border border-border bg-surface p-6 shadow-2xl relative animate-in fade-in zoom-in duration-200">
                <button
                    onClick={onClose}
                    className="absolute right-4 top-4 text-secondary hover:text-white"
                    disabled={loading}
                >
                    <X size={20} />
                </button>

                <div className="mb-6 text-center">
                    <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-yellow-500/20 text-yellow-500">
                        <AlertTriangle size={24} />
                    </div>
                    <h3 className="text-lg font-bold text-white">¿Estás seguro?</h3>
                    <p className="mt-2 text-sm text-secondary">
                        Estás a punto de enviar <span className="text-white font-bold">{count} correos</span> directamente.
                        Esta acción no se puede deshacer.
                    </p>
                </div>

                <div className="mb-6 rounded bg-black/40 p-3 text-sm border border-border/50">
                    <h4 className="font-semibold text-white mb-2 text-xs uppercase tracking-wider">Destinatarios:</h4>
                    <ul className="space-y-1 text-secondary">
                        {recipients.map((r, i) => (
                            <li key={i} className="flex justify-between">
                                <span>{r.role}:</span>
                                <span className="text-white ml-2">{r.email}</span>
                            </li>
                        ))}
                    </ul>
                </div>

                <div className="flex gap-3">
                    <button
                        onClick={onClose}
                        disabled={loading}
                        className="flex-1 rounded-lg border border-border bg-transparent py-2.5 font-medium text-white hover:bg-white/5 disabled:opacity-50"
                    >
                        Cancelar
                    </button>
                    <button
                        onClick={onConfirm}
                        disabled={loading}
                        className="flex-1 rounded-lg bg-red-600 py-2.5 font-medium text-white hover:bg-red-700 disabled:opacity-50 flex items-center justify-center"
                    >
                        {loading ? (
                            <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/20 border-t-white"></span>
                        ) : (
                            'Sí, enviar ahora'
                        )}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmModal;
