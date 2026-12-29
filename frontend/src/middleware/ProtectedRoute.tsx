import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import type { Rol } from '../types/auth.types';

type Props = {
  children: React.ReactNode;
  allowedRoles: Rol[];
};

export default function ProtectedRoute({ children, allowedRoles }: Props) {
  const { isAuthenticated, user } = useAuth();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!allowedRoles.includes(user.rol)) {
    const dashboardMap: Record<Rol, string> = {
      admin: '/admin/agencias',
      agencia: '/agencia/dashboard',
      cliente: '/cliente/dashboard',
    };
    return <Navigate to={dashboardMap[user.rol]} replace />;
  }

  if (user.rol === 'agencia' && user.estado !== 'verificado') {
    return <Navigate to="/agencia/pendiente" replace />;
  }

  return <>{children}</>;
}
