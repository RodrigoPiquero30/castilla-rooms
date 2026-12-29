import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import { ReservarApartamentoDto, UpdatePerfilClienteDto } from '../dtos/cliente.dto';
import { FiltrosApartamentosPublicosDto } from '../dtos/agencia.dto';
import * as clienteService from '../service/cliente.service';
import type { AuthUser } from '../middleware/role';
import { logger } from '../libs/logger';

const log = logger.child({ module: 'cliente.controller' });

function handleZodError(error: ZodError): string {
  return error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
}

function getClienteId(req: Request): string {
  return (req.user as AuthUser).id;
}

// publico
export async function getApartamentosPublicos(req: Request, res: Response): Promise<void> {
  try {
    const filtros = FiltrosApartamentosPublicosDto.parse(req.query);
    const apartamentos = await clienteService.listarApartamentosPublicos(filtros.provincia, filtros.estrellas);
    res.json({ success: true, data: apartamentos });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

export async function getDetalleApartamento(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params['id'] as string;
    const apartamento = await clienteService.getDetalleApartamento(id);
    res.json({ success: true, data: apartamento });
  } catch (error) {
    res.status(404).json({ success: false, error: (error as Error).message });
  }
}

export async function checkDisponibilidad(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params['id'] as string;
    const { fecha_checkin, fecha_checkout } = req.query as { fecha_checkin?: string; fecha_checkout?: string };

    if (!fecha_checkin || !fecha_checkout) {
      res.status(400).json({ success: false, error: 'Se requieren fecha_checkin y fecha_checkout' });
      return;
    }

    const checkin = new Date(fecha_checkin);
    const checkout = new Date(fecha_checkout);

    if (isNaN(checkin.getTime()) || isNaN(checkout.getTime()) || checkout <= checkin) {
      res.status(400).json({ success: false, error: 'Fechas inválidas' });
      return;
    }

    const resultado = await clienteService.checkDisponibilidad(id, checkin, checkout);
    res.json({ success: true, data: resultado });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

// reservas

export async function reservarApartamento(req: Request, res: Response): Promise<void> {
  try {
    const {payload} = req.body;
    if (typeof payload !== 'string') {
      res.status(400).json({ success: false, error: 'Payload debe ser una cadena codificada' });
      return;
    }

    const decoded = Buffer.from(payload, 'base64').toString('utf-8');
    const body = JSON.parse(decoded);

    const data = ReservarApartamentoDto.parse(body);

    const clienteId = getClienteId(req);
    const id = req.params['id'] as string;
    const reserva = await clienteService.reservarApartamento(clienteId, id, data);
    log.info(
      { clienteId, apartamentoId: id, reservaId: reserva.id, importe: reserva.importe_total },
      'Reserva creada',
    );
    res.status(201).json({ success: true, data: reserva });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    log.warn({ clienteId: req.user ? (req.user as AuthUser).id : null, apartamentoId: req.params['id'], err: (error as Error).message }, 'Reserva fallida');
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}

export async function getHistoricoReservas(req: Request, res: Response): Promise<void> {
  try {
    const clienteId = getClienteId(req);
    const reservas = await clienteService.getHistoricoReservas(clienteId);
    res.json({ success: true, data: reservas });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

export async function getProximaReserva(req: Request, res: Response): Promise<void> {
  try {
    const clienteId = getClienteId(req);
    const reserva = await clienteService.getProximaReserva(clienteId);
    res.json({ success: true, data: reserva });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

export async function cancelarReserva(req: Request, res: Response): Promise<void> {
  try {
    const clienteId = getClienteId(req);
    const reservaId = req.params['id'] as string;
    await clienteService.cancelarReserva(clienteId, reservaId);
    log.info({ clienteId, reservaId }, 'Reserva cancelada');
    res.json({ success: true, data: { message: 'Reserva cancelada correctamente' } });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

// perfil

export async function getPerfil(req: Request, res: Response): Promise<void> {
  try {
    const clienteId = getClienteId(req);
    const perfil = await clienteService.getPerfilCliente(clienteId);
    res.json({ success: true, data: perfil });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

export async function updatePerfil(req: Request, res: Response): Promise<void> {
  try {
    const clienteId = getClienteId(req);
    const data = UpdatePerfilClienteDto.parse(req.body);
    const perfil = await clienteService.updatePerfilCliente(clienteId, data);
    log.info({ clienteId }, 'Perfil cliente actualizado');
    res.json({ success: true, data: perfil });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}

export async function deletePerfil(req: Request, res: Response): Promise<void> {
  try {
    const clienteId = getClienteId(req);
    await clienteService.eliminarCuentaCliente(clienteId);
    log.info({ clienteId }, 'Cuenta cliente eliminada');
    res.json({ success: true, data: { message: 'Cuenta eliminada correctamente' } });
  } catch (error) {
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}
