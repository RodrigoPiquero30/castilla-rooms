import passport from 'passport';
import { Strategy as JwtStrategy, ExtractJwt, StrategyOptionsWithoutRequest } from 'passport-jwt';
import { prisma } from '../libs/prisma';
import type { JwtPayload } from '../libs/auth';

const JWT_SECRET = process.env.JWT_SECRET ?? 'fallback_secret_change_in_production';

const opts: StrategyOptionsWithoutRequest = {
  jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
  secretOrKey: JWT_SECRET,
};

passport.use(
  new JwtStrategy(opts, async (payload: JwtPayload, done) => {
    try {
      if (payload.rol === 'admin') {
        // Admin no está en la DB de Prisma — se verifica por env
        return done(null, { id: payload.sub, rol: 'admin' });
      }

      if (payload.rol === 'agencia') {
        const agencia = await prisma.agencia.findUnique({
          where: { id: payload.sub },
          select: { id: true, estado: true, email: true },
        });

        if (!agencia) return done(null, false);

        // Agencias no verificadas, bloqueadas o eliminadas son rechazadas aunque tengan JWT válido
        if (agencia.estado !== 'verificado') {
          return done(null, false, { message: 'Cuenta sin acceso' });
        }

        return done(null, { id: agencia.id, rol: 'agencia' });
      }

      if (payload.rol === 'cliente') {
        const cliente = await prisma.cliente.findUnique({
          where: { id: payload.sub },
          select: { id: true, email: true },
        });

        if (!cliente) return done(null, false);
        // Clientes anonimizados son rechazados aunque tengan JWT válido
        if (cliente.email.startsWith('eliminado_')) {
          return done(null, false, { message: 'Cuenta eliminada' });
        }
        return done(null, { id: cliente.id, rol: 'cliente' }); //req.user
      }

      return done(null, false);
    } catch (err) {
      return done(err, false);
    }
  }),
);

export const authenticate = passport.authenticate('jwt', { session: false });
