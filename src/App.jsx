import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import LoginForm from './components/LoginForm';
import MainLayout from './layouts/MainLayout';
import ManagementPage from './pages/ManagementPage';
import StatsPage from './pages/StatsPage';
import TemplatesPage from './pages/TemplatesPage';
import StakeholdersPage from './pages/StakeholdersPage';

const ProtectedRoute = ({ children }) => {
  const { user } = useApp();
  if (!user) return <LoginForm />;
  return children;
};

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<ProtectedRoute><MainLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/gestion" replace />} />
            <Route path="dashboard" element={<StatsPage />} />
            <Route path="gestion" element={<ManagementPage />} />
            <Route path="templates" element={<TemplatesPage />} />
            <Route path="clients" element={<StakeholdersPage type="client" title="Gestión de Clientes" />} />
            <Route path="providers" element={<StakeholdersPage type="provider" title="Gestión de Proveedores" />} />
            <Route path="commercials" element={<StakeholdersPage type="commercial" title="Gestión de Comerciales" />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
