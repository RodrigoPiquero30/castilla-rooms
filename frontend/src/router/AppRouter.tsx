import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from '../middleware/ProtectedRoute';

// Páginas públicas
import HomePage from '../pages/public/HomePage';
import LoginSelectionPage from '../pages/public/LoginSelectionPage';
import LoginClientePage from '../pages/public/LoginClientePage';
import LoginAgenciaPage from '../pages/public/LoginAgenciaPage';
import LoginAdminPage from '../pages/public/LoginAdminPage';
import RegisterSelectionPage from '../pages/public/RegisterSelectionPage';
import RegisterClientePage from '../pages/public/RegisterClientePage';
import RegisterAgenciaPage from '../pages/public/RegisterAgenciaPage';

// Páginas cliente
import ClienteDashboardPage from '../pages/cliente/ClienteDashboardPage';
import ClienteExplorarPage from '../pages/cliente/ClienteExplorarPage';
import ClienteApartamentoDetallePage from '../pages/cliente/ClienteApartamentoDetallePage';
import ClienteReservasPage from '../pages/cliente/ClienteReservasPage';
import ClienteReservaQRPage from '../pages/cliente/ClienteReservaQRPage';
import ClienteCheckoutPage from '../pages/cliente/ClienteCheckoutPage';
import ClientePerfilPage from '../pages/cliente/ClientePerfilPage';

// Páginas agencia
import AgenciaDashboardPage from '../pages/agencia/AgenciaDashboardPage';
import AgenciaApartamentosPage from '../pages/agencia/AgenciaApartamentosPage';
import AgenciaVentasPage from '../pages/agencia/AgenciaVentasPage';
import AgenciaPerfilPage from '../pages/agencia/AgenciaPerfilPage';
import AgenciaPendientePage from '../pages/agencia/AgenciaPendientePage';

// Páginas admin
import AdminAgenciasPage from '../pages/admin/AdminAgenciasPage';
import AdminApartamentosPage from '../pages/admin/AdminApartamentosPage';

export default function AppRouter() {
  return (
    <Routes>
      {/* Públicas */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginSelectionPage />} />
      <Route path="/login/cliente" element={<LoginClientePage />} />
      <Route path="/login/agencia" element={<LoginAgenciaPage />} />
      <Route path="/login/admin" element={<LoginAdminPage />} />
      <Route path="/register" element={<RegisterSelectionPage />} />
      <Route path="/register/cliente" element={<RegisterClientePage />} />
      <Route path="/register/agencia" element={<RegisterAgenciaPage />} />

      {/* Cliente */}
      <Route path="/cliente/dashboard" element={
        <ProtectedRoute allowedRoles={['cliente']}>
          <ClienteDashboardPage />
        </ProtectedRoute>
      } />
      <Route path="/cliente/explorar" element={
        <ProtectedRoute allowedRoles={['cliente']}>
          <ClienteExplorarPage />
        </ProtectedRoute>
      } />
      <Route path="/cliente/apartamento/:id" element={
        <ProtectedRoute allowedRoles={['cliente']}>
          <ClienteApartamentoDetallePage />
        </ProtectedRoute>
      } />
      <Route path="/cliente/reservas" element={
        <ProtectedRoute allowedRoles={['cliente']}>
          <ClienteReservasPage />
        </ProtectedRoute>
      } />
      <Route path="/cliente/reservas/:id/qr" element={
        <ProtectedRoute allowedRoles={['cliente']}>
          <ClienteReservaQRPage />
        </ProtectedRoute>
      } />
      <Route path="/cliente/checkout/:id" element={
        <ProtectedRoute allowedRoles={['cliente']}>
          <ClienteCheckoutPage />
        </ProtectedRoute>
      } />
      <Route path="/cliente/perfil" element={
        <ProtectedRoute allowedRoles={['cliente']}>
          <ClientePerfilPage />
        </ProtectedRoute>
      } />

      {/* Agencia */}
      <Route path="/agencia/pendiente" element={<AgenciaPendientePage />} />
      <Route path="/agencia/dashboard" element={
        <ProtectedRoute allowedRoles={['agencia']}>
          <AgenciaDashboardPage />
        </ProtectedRoute>
      } />
      <Route path="/agencia/apartamentos" element={
        <ProtectedRoute allowedRoles={['agencia']}>
          <AgenciaApartamentosPage />
        </ProtectedRoute>
      } />
      <Route path="/agencia/ventas" element={
        <ProtectedRoute allowedRoles={['agencia']}>
          <AgenciaVentasPage />
        </ProtectedRoute>
      } />
      <Route path="/agencia/perfil" element={
        <ProtectedRoute allowedRoles={['agencia']}>
          <AgenciaPerfilPage />
        </ProtectedRoute>
      } />

      {/* Admin */}
      <Route path="/admin/agencias" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminAgenciasPage />
        </ProtectedRoute>
      } />
      <Route path="/admin/apartamentos" element={
        <ProtectedRoute allowedRoles={['admin']}>
          <AdminApartamentosPage />
        </ProtectedRoute>
      } />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
