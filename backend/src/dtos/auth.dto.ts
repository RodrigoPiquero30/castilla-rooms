import { z } from 'zod';
import { isValidAge } from '../libs/utils';

export const RegisterClienteDto = z.object({
  nombre: z.string()
    .min(2, 'El nombre debe tener al menos 2 caracteres')
    .max(50, 'El nombre no puede tener más de 50 caracteres'),
  apellidos: z.string()
    .min(2, 'Los apellidos deben tener al menos 2 caracteres')
    .max(100, 'Los apellidos no pueden tener más de 100 caracteres'),
  email: z.string()
    .email('El email no es válido')
    .max(100, 'El email no puede tener más de 100 caracteres'),
  dni: z
    .string()
    .regex(/^\d{8}[A-Za-z]$/, 'El DNI debe tener 8 dígitos seguidos de una letra'),
  telefono: z
    .string()
    .regex(/^\+?[0-9]{9,15}$/, 'El teléfono no es válido'),
  fecha_nacimiento: z.coerce
    .date()
    .refine(isValidAge, { message: 'Debes ser mayor de 18 años para registrarte' }),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(72, 'La contraseña no puede tener más de 72 caracteres'),
});

export const RegisterAgenciaDto = z.object({
  razon_social: z.string()
    .min(3, 'La razón social debe tener al menos 3 caracteres')
    .max(100, 'La razón social no puede tener más de 100 caracteres'),
  cif: z
    .string()
    .regex(/^[A-Za-z]\d{7}[A-Za-z0-9]$/, 'El CIF no tiene un formato válido(B1234567A)'),
  domicilio_social: z.string()
    .min(5, 'El domicilio social debe tener al menos 5 caracteres')
    .max(150, 'El domicilio social no puede tener más de 150 caracteres'),
  nombre_contacto: z.string()
    .min(2, 'El nombre de contacto debe tener al menos 2 caracteres')
    .max(100, 'El nombre de contacto no puede tener más de 100 caracteres'),
  email: z.string()
    .email('El email no es válido')
    .max(100, 'El email no puede tener más de 100 caracteres'),
  telefono: z
    .string()
    .regex(/^\+?[0-9]{9,15}$/, 'El teléfono no es válido'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres')
    .max(72, 'La contraseña no puede tener más de 72 caracteres'),
});

export const LoginClienteDto = z.object({
  email: z.string().email('El email no es válido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

export const LoginAgenciaDto = z.object({
  email: z.string().email('El email no es válido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

export const LoginAdminDto = z.object({
  usuario: z.string().min(1, 'El usuario es requerido'),
  password: z.string().min(1, 'La contraseña es requerida'),
});

export type RegisterClienteInput = z.infer<typeof RegisterClienteDto>;
export type RegisterAgenciaInput = z.infer<typeof RegisterAgenciaDto>;
export type LoginClienteInput = z.infer<typeof LoginClienteDto>;
export type LoginAgenciaInput = z.infer<typeof LoginAgenciaDto>;
export type LoginAdminInput = z.infer<typeof LoginAdminDto>;
