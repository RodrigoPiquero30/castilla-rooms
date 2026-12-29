import jwt from 'jsonwebtoken';

export type JwtPayload = {
  sub: string;
  rol: 'admin' | 'agencia' | 'cliente';
};

const JWT_SECRET = process.env.JWT_SECRET ?? 'fallback_secret_change_in_production';
const EXPIRES_IN = '8h';

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: EXPIRES_IN });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, JWT_SECRET) as JwtPayload;
}
