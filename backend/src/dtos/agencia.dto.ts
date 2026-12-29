import { z } from 'zod';

const PROVINCIAS_CYL = [
  'Ávila',
  'Burgos',
  'León',
  'Palencia',
  'Salamanca',
  'Segovia',
  'Soria',
  'Valladolid',
  'Zamora',
] as const;

export const CreateApartamentoDto = z.object({
  nombre: z.string()
    .min(3, 'El nombre debe tener al menos 3 caracteres')
    .max(100, 'El nombre no puede tener más de 100 caracteres'),
  municipio: z.string()
    .min(2, 'El municipio debe tener al menos 2 caracteres')
    .max(100, 'El municipio no puede tener más de 100 caracteres'),
  provincia: z.enum(PROVINCIAS_CYL, {
    errorMap: () => ({
      message: `La provincia debe ser una de las 9 de Castilla y León: ${PROVINCIAS_CYL.join(', ')}`,
    }),
  }),
  descripcion: z.string()
    .min(10, 'La descripción debe tener al menos 10 caracteres')
    .max(100, 'La descripción no puede tener más de 100 caracteres'),
  precio_noche: z
    .number({ invalid_type_error: 'El precio debe ser un número' })
    .positive('El precio por noche debe ser mayor que 0')
    .max(99999999.99, 'El precio no puede tener más de 8 dígitos enteros'),
});

export const UpdateApartamentoDto = CreateApartamentoDto.partial().strict();

export const UpdatePerfilAgenciaDto = z.object({
  razon_social: z.string().min(3).max(100, 'La razón social no puede tener más de 100 caracteres').optional(),
  domicilio_social: z.string().min(5).max(150, 'El domicilio social no puede tener más de 150 caracteres').optional(),
  nombre_contacto: z.string().min(2).max(100, 'El nombre de contacto no puede tener más de 100 caracteres').optional(),
  telefono: z
    .string()
    .regex(/^\+?[0-9]{9,15}$/, 'El teléfono no es válido')
    .optional(),
  password: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(72, 'La contraseña no puede tener más de 72 caracteres')
    .optional(),
}).strict();

export const FiltrosApartamentosPublicosDto = z.object({
  provincia: z.enum(PROVINCIAS_CYL, {
    errorMap: () => ({
      message: `La provincia debe ser una de las 9 de Castilla y León: ${PROVINCIAS_CYL.join(', ')}`,
    }),
  }).optional(),
  estrellas: z.coerce
    .number({ invalid_type_error: 'Las estrellas deben ser un número' })
    .int('Las estrellas deben ser un número entero')
    .min(0, 'Las estrellas mínimas son 0')
    .max(5, 'Las estrellas máximas son 5')
    .optional(),
});

export type CreateApartamentoInput = z.infer<typeof CreateApartamentoDto>;
export type UpdateApartamentoInput = z.infer<typeof UpdateApartamentoDto>;
export type UpdatePerfilAgenciaInput = z.infer<typeof UpdatePerfilAgenciaDto>;
export type FiltrosApartamentosPublicosInput = z.infer<typeof FiltrosApartamentosPublicosDto>;
