import type { Request, Response, NextFunction } from 'express';

export type AuthUser = {
  id: string;
  rol: 'admin' | 'agencia' | 'cliente';
};

/**
 * Middleware que restringe el acceso a uno o más roles específicos.
 * Debe usarse después del middleware `authenticate`.
 */
export function authorize(...roles: Array<'admin' | 'agencia' | 'cliente'>) {
  return (req: Request, res: Response, next: NextFunction): void => {
    const user = req.user as AuthUser | undefined;

    if (!user) {
      res.status(401).json({ success: false, error: 'No autenticado' });
      return;
    }

    if (!roles.includes(user.rol)) {
      res.status(403).json({ success: false, error: 'Acceso denegado: permisos insuficientes' });
      return;
    }

    next();
  };
}
