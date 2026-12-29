import { OpenApiGeneratorV3 } from '@asteasolutions/zod-to-openapi';
import { z } from 'zod';
import { registry } from './registry';
import { RegisterClienteDto, RegisterAgenciaDto, LoginClienteDto, LoginAgenciaDto, LoginAdminDto } from '../dtos/auth.dto';
import { CreateApartamentoDto, UpdateApartamentoDto, FiltrosApartamentosPublicosDto, UpdatePerfilAgenciaDto } from '../dtos/agencia.dto';
import { ReservarApartamentoDto, UpdatePerfilClienteDto } from '../dtos/cliente.dto';
import { FiltroAgenciasDto, UpdateEstadoAgenciaDto, UpdateEstrellasDto } from '../dtos/admin.dto';

const bearer = [{ bearerAuth: [] }];

registry.registerComponent('securitySchemes', 'bearerAuth', {
  type: 'http',  scheme: 'bearer',  bearerFormat: 'JWT'});

// Auth

registry.registerPath({
  method: 'post',
  description: 'Registro de cliente',
  path: '/auth/cliente/register',
  tags: ['Auth'],
  request: { body: { content: { 'application/json': { schema: RegisterClienteDto } } } },
  responses: {
    201: { description: 'Cliente registrado exitosamente' },
    400: { description: 'Datos inválidos o email/DNI ya registrado' },
  },
});

registry.registerPath({
  method: 'post',
  description: 'Registro de agencia',
  path: '/auth/agencia/register',
  tags: ['Auth'],
  request: { body: { content: { 'application/json': { schema: RegisterAgenciaDto } } } },
  responses: {
    201: { description: 'Agencia registrada. Pendiente de verificación por admin' },
    400: { description: 'Datos inválidos o email/CIF ya en uso' },
  },
});

registry.registerPath({
  method: 'post',
  description: 'Login de cliente',
  path: '/auth/cliente/login',
  tags: ['Auth'],
  request: { body: { content: { 'application/json': { schema: LoginClienteDto } } } },
  responses: {
    200: { description: 'Login exitoso. Devuelve JWT' },
    401: { description: 'Credenciales incorrectas' },
  },
});

registry.registerPath({
  method: 'post',
  description: 'Login de agencia',
  path: '/auth/agencia/login',
  tags: ['Auth'],
  request: { body: { content: { 'application/json': { schema: LoginAgenciaDto } } } },
  responses: {
    200: { description: 'Login exitoso. Devuelve JWT' },
    401: { description: 'Credenciales incorrectas o agencia bloqueada' },
  },
});

registry.registerPath({
  method: 'post',
  description: 'Login de admin',
  path: '/auth/admin/login',
  tags: ['Auth'],
  request: { body: { content: { 'application/json': { schema: LoginAdminDto } } } },
  responses: {
    200: { description: 'Login exitoso. Devuelve JWT' },
    401: { description: 'Credenciales incorrectas' },
  },
});

// Catálogo de apartamentos (solo cliente autenticado)

registry.registerPath({
  method: 'get',
  description: 'Listar los apartamentos disponibles para reservar (solo clientes autenticados), con opción de filtrar por provincia o número de estrellas',
  path: '/cliente/apartamentos',
  tags: ['Cliente'],
  request: { query: FiltrosApartamentosPublicosDto },
  responses: {
    200: { description: 'Listado de apartamentos disponibles (activos, agencia verificada)' },
    400: { description: 'Filtros inválidos' },
    401: { description: 'No autenticado' },
  },
});

registry.registerPath({
  method: 'get',
  description: 'Obtener el detalle de un apartamento específico (solo clientes autenticados)',
  path: '/cliente/apartamentos/{id}',
  tags: ['Cliente'],
  request: {
    params: z.object({ id: z.string().describe('ID del apartamento') }),
  },
  responses: {
    200: { description: 'Detalle del apartamento' },
    401: { description: 'No autenticado' },
    404: { description: 'Apartamento no encontrado' },
  },
});

// admin

registry.registerPath({
  method: 'get',
  description: 'Permite listar todas las agencias registradas, con opción de filtrar por estado',
  path: '/admin/agencias',
  tags: ['Admin'],
  security: bearer,
  request: { query: FiltroAgenciasDto },
  responses: {
    200: { description: 'Listado de agencias, filtrable por estado' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'patch',
  description: 'Permite actualizar el estado de una agencia',
  path: '/admin/agencias/{id}/estado',
  tags: ['Admin'],
  security: bearer,
  request: {
    params: z.object({ id: z.string().describe('ID de la agencia') }),
    body: { content: { 'application/json': { schema: UpdateEstadoAgenciaDto } } },
  },
  responses: {
    200: { description: 'Estado de la agencia actualizado' },
    400: { description: 'Estado inválido' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'get',
  path: '/admin/apartamentos',
  tags: ['Admin'],
  security: bearer,
  responses: {
    200: { description: 'Listado de todos los apartamentos del sistema' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'patch',
  description: 'Permite actualizar el número de estrellas de un apartamento',
  path: '/admin/apartamentos/{id}/estrellas',
  tags: ['Admin'],
  security: bearer,
  request: {
    params: z.object({ id: z.string().describe('ID del apartamento') }),
    body: { content: { 'application/json': { schema: UpdateEstrellasDto } } },
  },
  responses: {
    200: { description: 'Estrellas asignadas al apartamento' },
    400: { description: 'Valor inválido (debe ser 0-5)' },
    401: { description: 'No autorizado' },
  },
});

// Agencia

registry.registerPath({
  method: 'get',
  description: 'Permite listar los apartamentos de la agencia autenticada, incluyendo métricas del año actual (ingresos, reservas)',
  path: '/agencia/apartamentos',
  tags: ['Agencia'],
  security: bearer,
  responses: {
    200: { description: 'Apartamentos de la agencia con métricas del año (ingresos, reservas)' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'post',
  description: 'Permite crear un nuevo apartamento a las agencias autenticadas.',
  path: '/agencia/apartamentos',
  tags: ['Agencia'],
  security: bearer,
  request: { body: { content: { 'application/json': { schema: CreateApartamentoDto } } } },
  responses: {
    201: { description: 'Apartamento creado' },
    400: { description: 'Datos inválidos' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'put',
  description: 'Permite editar un apartamento existente. Solo se pueden editar apartamentos que no tengan reservas con check-in futuro.',
  path: '/agencia/apartamentos/{id}',
  tags: ['Agencia'],
  security: bearer,
  request: {
    params: z.object({ id: z.string().describe('ID del apartamento') }),
    body: { content: { 'application/json': { schema: UpdateApartamentoDto } } },
  },
  responses: {
    200: { description: 'Apartamento actualizado' },
    400: { description: 'Datos inválidos o tiene reservas con check-in futuro' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'delete',
  description: 'Permite dar de baja un apartamento existente. Solo se puede dar de baja un apartamento que no tenga reservas con check-in futuro.',
  path: '/agencia/apartamentos/{id}',
  tags: ['Agencia'],
  security: bearer,
  request: {
    params: z.object({ id: z.string().describe('ID del apartamento') }),
  },
  responses: {
    200: { description: 'Apartamento dado de baja (activo = false)' },
    400: { description: 'Tiene reservas con check-in futuro' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'get',
  description: 'Permite obtener el resumen de ventas del año por apartamento',
  path: '/agencia/ventas',
  tags: ['Agencia'],
  security: bearer,
  responses: {
    200: { description: 'Resumen de ventas del año por apartamento' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'get',
  description: 'Permite obtener el perfil de la agencia autenticada',
  path: '/agencia/perfil',
  tags: ['Agencia'],
  security: bearer,
  responses: {
    200: { description: 'Perfil de la agencia autenticada' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'put',
  description: 'Permite actualizar el perfil de la agencia autenticada',
  path: '/agencia/perfil',
  tags: ['Agencia'],
  security: bearer,
  request: { body: { content: { 'application/json': { schema: UpdatePerfilAgenciaDto } } } },
  responses: {
    200: { description: 'Perfil actualizado' },
    400: { description: 'Datos inválidos' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'delete',
  description: 'Permite eliminar la cuenta de la agencia autenticada',
  path: '/agencia/perfil',
  tags: ['Agencia'],
  security: bearer,
  responses: {
    200: { description: 'Cuenta eliminada' },
    400: { description: 'Tiene apartamentos con reservas pendientes' },
    401: { description: 'No autorizado' },
  },
});

// Cliente

registry.registerPath({
  method: 'post',
  path: '/cliente/apartamentos/{id}/reservar',
  tags: ['Cliente'],
  security: bearer,
  request: {
    params: z.object({ id: z.string().describe('ID del apartamento') }),
    body: { content: { 'application/json': { schema: ReservarApartamentoDto } } },
  },
  responses: {
    201: { description: 'Reserva creada y pago procesado correctamente' },
    400: { description: 'Fechas no disponibles, apartamento inactivo o pago rechazado' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'post',
  description: 'Cancela una reserva confirmada. Solo es posible si faltan más de 48 horas para el check-in.',
  path: '/cliente/reservas/{id}/cancelar',
  tags: ['Cliente'],
  security: bearer,
  request: {
    params: z.object({ id: z.string().describe('ID de la reserva') }),
  },
  responses: {
    200: { description: 'Reserva cancelada correctamente' },
    400: { description: 'Reserva no encontrada, ya cancelada, o faltan menos de 48h para el check-in' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'get',
  description: 'Permite obtener el histórico completo de reservas del cliente',
  path: '/cliente/reservas',
  tags: ['Cliente'],
  security: bearer,
  responses: {
    200: { description: 'Histórico completo de reservas del cliente' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'get',
  description: 'Permite obtener la próxima reserva confirmada del cliente (con check-in futuro más cercano)',
  path: '/cliente/reservas/proxima',
  tags: ['Cliente'],
  security: bearer,
  responses: {
    200: { description: 'Próxima reserva confirmada (null si no hay ninguna)' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'get',
  description: 'Permite obtener el perfil del cliente autenticado',
  path: '/cliente/perfil',
  tags: ['Cliente'],
  security: bearer,
  responses: {
    200: { description: 'Perfil del cliente autenticado' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'put',
  description: 'Permite actualizar el perfil del cliente autenticado',
  path: '/cliente/perfil',
  tags: ['Cliente'],
  security: bearer,
  request: { body: { content: { 'application/json': { schema: UpdatePerfilClienteDto } } } },
  responses: {
    200: { description: 'Perfil actualizado' },
    400: { description: 'Datos inválidos' },
    401: { description: 'No autorizado' },
  },
});

registry.registerPath({
  method: 'delete',
  description: 'Permite eliminar la cuenta del cliente autenticado',
  path: '/cliente/perfil',
  tags: ['Cliente'],
  security: bearer,
  responses: {
    200: { description: 'Cuenta eliminada' },
    400: { description: 'Tiene reservas con check-in futuro' },
    401: { description: 'No autorizado' },
  },
});

// Generación spec a partir de los schemas y paths registrados

const generator = new OpenApiGeneratorV3(registry.definitions);

export const swaggerSpec = generator.generateDocument({
  openapi: '3.0.0',
  info: {
    title: 'castilla.rooms API',
    version: '1.0.0',
    description: 'API de gestión de apartamentos turísticos en Castilla y León',
  },
  servers: [{ url: '/api' }],
});
