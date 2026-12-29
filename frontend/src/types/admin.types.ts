import type { Agencia, Apartamento } from './agencia.types';

export type AgenciaConConteo = Agencia & {
  _count: { apartamentos: number };
};

export type ApartamentoAdmin = Apartamento & {
  agencia: { id: string; razon_social: string; estado: string };
  _count: { reservas: number };
};
