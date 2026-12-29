import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import { FiltroAgenciasDto, UpdateEstadoAgenciaDto, UpdateEstrellasDto } from '../dtos/admin.dto';
import * as adminService from '../service/admin.service';
import { logger } from '../libs/logger';

const log = logger.child({ module: 'admin.controller' });

function handleZodError(error: ZodError): string {
  return error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
}

export async function getAgencias(req: Request, res: Response): Promise<void> {
  try {
    const filtros = FiltroAgenciasDto.parse(req.query);
    const agencias = await adminService.listarAgencias(filtros.estado);
    res.json({ success: true, data: agencias });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

export async function updateEstadoAgencia(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params['id'] as string;
    const data = UpdateEstadoAgenciaDto.parse(req.body);
    const agencia = await adminService.actualizarEstadoAgencia(id, data);
    log.info({ agenciaId: id, estado: data.estado }, 'Estado de agencia actualizado');
    res.json({ success: true, data: agencia });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}

export async function getApartamentos(req: Request, res: Response): Promise<void> {
  try {
    const apartamentos = await adminService.listarTodosApartamentos();
    res.json({ success: true, data: apartamentos });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

export async function updateEstrellas(req: Request, res: Response): Promise<void> {
  try {
    const id = req.params['id'] as string;
    const data = UpdateEstrellasDto.parse(req.body);
    const apartamento = await adminService.asignarEstrellas(id, data);
    log.info({ apartamentoId: id, estrellas: data.estrellas }, 'Estrellas asignadas a apartamento');
    res.json({ success: true, data: apartamento });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}
