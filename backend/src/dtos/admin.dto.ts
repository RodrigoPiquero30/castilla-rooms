import { z } from 'zod';

export const UpdateEstadoAgenciaDto = z.object({
  estado: z.enum(['verificado', 'bloqueada'], {
    errorMap: () => ({ message: 'El estado debe ser "verificado" o "bloqueada"' }),
  }),
});

export const UpdateEstrellasDto = z.object({
  estrellas: z
    .number({ invalid_type_error: 'Las estrellas deben ser un número' })
    .int('Las estrellas deben ser un número entero')
    .min(0, 'Las estrellas mínimas son 0')
    .max(5, 'Las estrellas máximas son 5'),
});

export const FiltroAgenciasDto = z.object({
  estado: z.enum(['sin_verificar', 'verificado', 'bloqueada'], {
    errorMap: () => ({ message: 'El estado debe ser "sin_verificar", "verificado" o "bloqueada"' }),
  }).optional(),
});

export type UpdateEstadoAgenciaInput = z.infer<typeof UpdateEstadoAgenciaDto>;
export type UpdateEstrellasInput = z.infer<typeof UpdateEstrellasDto>;
export type FiltroAgenciasInput = z.infer<typeof FiltroAgenciasDto>;
