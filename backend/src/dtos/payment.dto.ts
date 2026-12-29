import { z } from 'zod';

export const ChargePayloadDto = z.object({
  amount: z.number().positive('El importe debe ser mayor que 0'),
  currency: z.string().min(3).max(3),
  cardNumber: z.string().regex(/^\d{13,19}$/, 'Número de tarjeta inválido'),
  expiryDate: z.string()
    .regex(/^(0[1-9]|1[0-2])\/\d{2}$/, 'Formato de expiración inválido')
    .refine((val) => {
      const [month, year] = val.split('/').map(Number);
      return new Date(2000 + year, month, 1) > new Date();
    }, 'La tarjeta está caducada'),
  cvv: z.string().regex(/^\d{3,4}$/, 'CVV inválido'),
  cardHolder: z.string()
    .min(3, 'El titular debe tener al menos 3 caracteres')
    .max(50, 'El titular no puede tener más de 50 caracteres')
    .regex(/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ' -]+$/, 'El titular solo puede contener letras, espacios, guiones y apóstrofes'),
});

// La pasarela responde con dos formas distintas según haya aprobado
// o rechazado el pago. Modelamos cada caso por separado y los unimos
// con un discriminatedUnion sobre `status`.
const ChargeApprovedDto = z.object({
  status: z.literal('approved'),
  transactionId: z.string(),
  amount: z.number(),
  currency: z.string(),
  cardHolder: z.string(),
  cardLast4: z.string(),
  timestamp: z.string(),
  message: z.string().optional(),
});

const ChargeDeclinedDto = z.object({
  status: z.literal('declined'),
  message: z.string().optional(),
  // Otros campos pueden venir o no — no nos importan para el rechazo.
}).passthrough();

export const ChargeResultDto = z.discriminatedUnion('status', [
  ChargeApprovedDto,
  ChargeDeclinedDto,
]);

export type ChargePayload = z.infer<typeof ChargePayloadDto>;
export type ChargeResult = z.infer<typeof ChargeResultDto>;
