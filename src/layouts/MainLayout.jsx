import React, { useState } from 'react';
import { NavLink, Outlet, useNavigate, Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, FileText, LogOut, Settings, Users, ChevronDown, Info, Sun, Moon } from 'lucide-react';
import { useApp } from '../context/AppContext';
import clsx from 'clsx';
import avatar from '../assets/avatar.png';

const MainLayout = () => {
    const { user, logout, theme, toggleTheme } = useApp();
    const navigate = useNavigate();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    const [settingsOpen, setSettingsOpen] = useState(false);
    const location = useLocation();

    const mainNavItems = [
        { path: '/gestion', label: 'Gestión', icon: FileText },
        { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ];

    const settingsItems = [
        { path: '/templates', label: 'Plantillas', icon: Settings },
        { path: '/clients', label: 'Clientes', icon: Users },
        { path: '/providers', label: 'Proveedores', icon: Users },
        { path: '/commercials', label: 'Comerciales', icon: Users },
    ];

    return (
        <div className="flex flex-col h-screen w-full bg-background text-text-primary font-sans transition-colors duration-300 selection:bg-primary/30">
            {/* Top Header */}
            <header className="h-16 flex-shrink-0 border-b border-border bg-surface/50 backdrop-blur-md flex items-center justify-between px-6 z-50 transition-colors duration-300">
                {/* Logo Area */}
                <div className="flex items-center gap-3">
                    <div className="h-8 w-8 rounded-lg bg-gradient-to-tr from-primary to-cyan-500 shadow-lg shadow-primary/30" />
                    <div className="flex flex-col">
                        <span className="font-bold text-lg tracking-tight leading-none text-text-primary">PSO COMM CENTER</span>
                        <span className="text-[10px] text-primary font-medium tracking-wider uppercase">Gestor de Comunicaciones</span>
                    </div>
                </div>

                {/* Horizontal Navigation */}
                <nav className="flex items-center gap-1">
                    {mainNavItems.map((item) => {
                        const Icon = item.icon;
                        const isActive = location.pathname === item.path;
                        return (
                            <Link
                                key={item.path}
                                to={item.path}
                                className={clsx(
                                    "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium transition-all duration-200",
                                    isActive
                                        ? "bg-primary/20 text-primary border border-primary/30 shadow-sm"
                                        : "text-text-secondary hover:text-text-primary hover:bg-white/5 dark:hover:bg-white/5 hover:bg-opacity-10"
                                )}
                            >
                                <Icon size={16} />
                                <span>{item.label}</span>
                            </Link>
                        );
                    })}
                </nav>

                {/* Right Side: Settings, toggles & User */}
                <div className="flex items-center gap-4">

                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full text-text-secondary hover:text-text-primary hover:bg-surface-secondary transition-colors"
                        title={theme === 'dark' ? "Cambiar a Modo Claro" : "Cambiar a Modo Oscuro"}
                    >
                        {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
                    </button>

                    {/* Settings Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setSettingsOpen(!settingsOpen)}
                            className={clsx(
                                "flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors",
                                settingsOpen ? "bg-surface-secondary text-text-primary" : "text-text-secondary hover:text-text-primary hover:bg-surface-secondary"
                            )}
                        >
                            <Settings size={18} />
                            <span>Ajustes</span>
                            <ChevronDown size={14} className={clsx("transition-transform", settingsOpen ? "rotate-180" : "")} />
                        </button>

                        {/* Dropdown Menu */}
                        {settingsOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setSettingsOpen(false)} />
                                <div className="absolute right-0 top-full mt-2 w-48 rounded-xl border border-border bg-surface shadow-2xl backdrop-blur-xl z-50 overflow-hidden py-1">
                                    {settingsItems.map((item) => {
                                        const Icon = item.icon;
                                        const isActive = location.pathname === item.path;
                                        return (
                                            <Link
                                                key={item.path}
                                                to={item.path}
                                                onClick={() => setSettingsOpen(false)}
                                                className={clsx(
                                                    "flex items-center gap-3 px-4 py-2.5 text-sm transition-colors hover:bg-surface-secondary",
                                                    isActive ? "text-primary bg-primary/10" : "text-text-secondary"
                                                )}
                                            >
                                                <Icon size={16} />
                                                <span>{item.label}</span>
                                            </Link>
                                        );
                                    })}
                                </div>
                            </>
                        )}
                    </div>

                    <div className="h-6 w-px bg-border mx-1" />

                    {/* User Profile */}
                    <div className="flex items-center gap-3 pl-2">
                        <div className="text-right hidden sm:block">
                            <p className="text-sm font-medium text-text-primary leading-tight">{user?.name || 'Ana Martínez'}</p>
                            <div className="flex flex-col items-end">
                                <div className="flex items-center justify-end gap-2">
                                    <p className="text-[10px] text-primary font-medium uppercase tracking-wide">Project Manager</p>
                                    <span className="text-[9px] bg-surface-secondary px-1.5 rounded text-text-secondary font-mono border border-border">v2.6</span>
                                </div>
                                <span className="text-[10px] text-text-secondary font-mono tracking-wide">Build: {new Date().toLocaleTimeString()}</span>
                            </div>
                        </div>

                        <div className="relative group">
                            <button
                                onClick={handleLogout}
                                className="h-10 w-10 rounded-full bg-gradient-to-br from-gray-700 to-gray-800 dark:border-white/10 border-gray-200 border-2 flex items-center justify-center text-gray-300 hover:text-white hover:border-white/30 transition-all shadow-lg overflow-hidden"
                                title="Cerrar sesión"
                            >
                                <img src={avatar} alt="User" className="h-full w-full object-cover opacity-90 group-hover:opacity-100" />
                            </button>
                            <div className="absolute bottom-0 right-0 h-2.5 w-2.5 bg-success rounded-full border-2 border-background"></div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Main Content Area */}
            <main className="flex-1 overflow-hidden relative flex flex-col">
                <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-purple-500/5 pointer-events-none" />
                <Outlet />
            </main>
        </div>
    );
};

export default MainLayout;
