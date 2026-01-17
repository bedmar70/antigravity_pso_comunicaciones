import React from 'react';
import { useApp } from '../context/AppContext';
import { BarChart3, Mail, Send, Activity, Clock } from 'lucide-react';
import clsx from 'clsx';

const StatsCard = ({ title, value, icon: Icon, colorClass }) => (
    <div className="rounded-xl border border-border bg-surface p-6 shadow-sm flex items-center justify-between">
        <div>
            <p className="text-sm font-medium text-secondary mb-1">{title}</p>
            <h3 className="text-3xl font-bold text-white">{value}</h3>
        </div>
        <div className={clsx("p-3 rounded-lg bg-white/5", colorClass)}>
            <Icon size={24} />
        </div>
    </div>
);

const StatsPage = () => {
    const { stats } = useApp();
    const { totalDrafts, totalSent, projectHistory } = stats;

    return (
        <div className="h-full flex flex-col p-8 overflow-y-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-white mb-2">Panel de Control</h1>
                <p className="text-secondary">Resumen de actividad y métricas de comunicación.</p>
            </div>

            {/* KPI Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard
                    title="Borradores Generados"
                    value={totalDrafts}
                    icon={FileText}
                    colorClass="text-blue-400"
                />
                <StatsCard
                    title="Correos Enviados"
                    value={totalSent}
                    icon={Send}
                    colorClass="text-emerald-400"
                />
                <StatsCard
                    title="Proyectos Activos"
                    value={new Set(projectHistory.map(h => h.projectId)).size}
                    icon={Activity}
                    colorClass="text-purple-400"
                />
                <StatsCard
                    title="Tasa de Envío"
                    value={totalDrafts > 0 ? `${Math.round((totalSent / totalDrafts) * 100)}%` : '0%'}
                    icon={BarChart3}
                    colorClass="text-amber-400"
                />
            </div>

            {/* Recent Activity Table */}
            <div className="rounded-xl border border-border bg-surface overflow-hidden flex-1 min-h-[400px]">
                <div className="p-6 border-b border-border/50 flex justify-between items-center">
                    <h3 className="font-semibold text-white flex items-center gap-2">
                        <Clock size={18} className="text-secondary" />
                        Historial Reciente
                    </h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-left text-sm">
                        <thead className="bg-white/5 text-secondary font-medium uppercase text-xs">
                            <tr>
                                <th className="px-6 py-4">Proyecto</th>
                                <th className="px-6 py-4">Acción</th>
                                <th className="px-6 py-4">Detalle</th>
                                <th className="px-6 py-4 text-right">Fecha</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-border/30">
                            {projectHistory.length === 0 && (
                                <tr>
                                    <td colSpan="4" className="p-8 text-center text-secondary">
                                        No hay actividad reciente.
                                    </td>
                                </tr>
                            )}
                            {projectHistory.map((item, index) => (
                                <tr key={index} className="hover:bg-white/5 transition-colors">
                                    <td className="px-6 py-4 font-medium text-white">{item.projectName}</td>
                                    <td className="px-6 py-4">
                                        {item.action === 'draft' && (
                                            <span className="inline-flex items-center gap-1.5 rounded bg-blue-500/10 px-2 py-1 text-xs font-medium text-blue-400 border border-blue-500/20">
                                                <FileText size={12} /> Borrador
                                            </span>
                                        )}
                                        {item.action === 'sent' && (
                                            <span className="inline-flex items-center gap-1.5 rounded bg-emerald-500/10 px-2 py-1 text-xs font-medium text-emerald-400 border border-emerald-500/20">
                                                <Send size={12} /> Enviado
                                            </span>
                                        )}
                                    </td>
                                    <td className="px-6 py-4 text-gray-400">
                                        {item.details?.count ? `${item.details.count} destinatarios` : '-'}
                                    </td>
                                    <td className="px-6 py-4 text-right text-secondary tabular-nums">
                                        {new Date(item.timestamp).toLocaleString()}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};
import { FileText } from 'lucide-react'; // Late import fix
export default StatsPage;
