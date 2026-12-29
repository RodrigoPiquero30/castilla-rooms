import { z } from 'zod';

// Fecha máxima permitida para reservar: 31 de diciembre de 2028 
const FECHA_MAXIMA_RESERVA = new Date('2028-12-31T23:59:59.999Z');
// Duración máxima de una reserva en noches
const MAX_NOCHES_RESERVA = 20;

export const ReservarApartamentoDto = z.object({
  fecha_checkin: z.coerce
    .date()
    .refine((d) => d > new Date(), {
      message: 'La fecha de check-in debe ser futura',
    }),
  fecha_checkout: z.coerce.date(),
  cardNumber: z
    .string()
    .regex(/^\d{13,19}$/, 'El número de tarjeta debe tener entre 13 y 19 dígitos'),
  expiryDate: z
    .string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'La fecha de expiración debe tener formato MM/AA')
    .refine((val) => {
      const [month, year] = val.split('/').map(Number);
      return new Date(2000 + year, month, 1) > new Date();
    }, 'La tarjeta está caducada'),
  cvv: z
    .string()
    .regex(/^\d{3,4}$/, 'El CVV debe tener 3 o 4 dígitos'),
  cardHolder: z.string()
    .min(3, 'El titular debe tener al menos 3 caracteres')
    .max(50, 'El titular no puede tener más de 50 caracteres')
    .regex(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/, 'El titular solo puede contener letras, espacios, guiones y apóstrofes'),
}).refine(
  (data) => data.fecha_checkout > data.fecha_checkin,
  {
    message: 'La fecha de check-out debe ser posterior al check-in',
    path: ['fecha_checkout'],
  },
).refine(
  (data) => data.fecha_checkout <= FECHA_MAXIMA_RESERVA,
  {
    message: 'No se pueden realizar reservas posteriores al 31/12/2028',
    path: ['fecha_checkout'],
  },
).refine(
  (data) => {
    const noches = Math.ceil(
      (data.fecha_checkout.getTime() - data.fecha_checkin.getTime()) / 86400000,
    );
    return noches <= MAX_NOCHES_RESERVA;
  },
  {
    message: `La reserva no puede durar más de ${MAX_NOCHES_RESERVA} noches`,
    path: ['fecha_checkout'],
  },
);

export const UpdatePerfilClienteDto = z.object({
  nombre: z.string().min(2).max(50, 'El nombre no puede tener más de 50 caracteres').optional(),
  apellidos: z.string().min(2).max(100, 'Los apellidos no pueden tener más de 100 caracteres').optional(),
  telefono: z
    .string()
    .regex(/^\+?[0-9]{9,15}$/, 'El teléfono no es válido')
    .optional(),
  password: z.string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(72, 'La contraseña no puede tener más de 72 caracteres')
    .optional(),
}).strict();

export type ReservarApartamentoInput = z.infer<typeof ReservarApartamentoDto>;
export type UpdatePerfilClienteInput = z.infer<typeof UpdatePerfilClienteDto>;
