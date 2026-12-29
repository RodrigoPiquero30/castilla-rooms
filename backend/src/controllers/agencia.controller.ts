import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import {
  CreateApartamentoDto,
  UpdateApartamentoDto,
  UpdatePerfilAgenciaDto,
} from '../dtos/agencia.dto';
import * as agenciaService from '../service/agencia.service';
import type { AuthUser } from '../middleware/role';
import { logger } from '../libs/logger';

const log = logger.child({ module: 'agencia.controller' });

function handleZodError(error: ZodError): string {
  return error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
}

function getAgenciaId(req: Request): string {
  return (req.user as AuthUser).id;
}

// apartamentos

export async function getApartamentos(req: Request, res: Response): Promise<void> {
  try {
    const agenciaId = getAgenciaId(req);
    const apartamentos = await agenciaService.listarApartamentosAgencia(agenciaId);
    res.json({ success: true, data: apartamentos });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

export async function createApartamento(req: Request, res: Response): Promise<void> {
  try {
    const agenciaId = getAgenciaId(req);
    const data = CreateApartamentoDto.parse(req.body);
    const apartamento = await agenciaService.crearApartamento(agenciaId, data);
    log.info({ agenciaId, apartamentoId: apartamento.id, nombre: data.nombre }, 'Apartamento creado');
    res.status(201).json({ success: true, data: apartamento });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}

export async function updateApartamento(req: Request, res: Response): Promise<void> {
  try {
    const agenciaId = getAgenciaId(req);
    const id = req.params['id'] as string;
    const data = UpdateApartamentoDto.parse(req.body);
    const apartamento = await agenciaService.editarApartamento(agenciaId, id, data);
    log.info({ agenciaId, apartamentoId: id }, 'Apartamento actualizado');
    res.json({ success: true, data: apartamento });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}

export async function deleteApartamento(req: Request, res: Response): Promise<void> {
  try {
    const agenciaId = getAgenciaId(req);
    const apartamentoId = req.params['id'] as string;
    await agenciaService.darDeBajaApartamento(agenciaId, apartamentoId);
    log.info({ agenciaId, apartamentoId }, 'Apartamento dado de baja');
    res.json({ success: true, data: { message: 'Apartamento dado de baja correctamente' } });
  } catch (error) {
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}

export async function getVentas(req: Request, res: Response): Promise<void> {
  try {
    const agenciaId = getAgenciaId(req);
    const ventas = await agenciaService.getVentasAnio(agenciaId);
    res.json({ success: true, data: ventas });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

// perfil

export async function getPerfil(req: Request, res: Response): Promise<void> {
  try {
    const agenciaId = getAgenciaId(req);
    const perfil = await agenciaService.getPerfilAgencia(agenciaId);
    res.json({ success: true, data: perfil });
  } catch (error) {
    res.status(500).json({ success: false, error: (error as Error).message });
  }
}

export async function updatePerfil(req: Request, res: Response): Promise<void> {
  try {
    const agenciaId = getAgenciaId(req);
    const data = UpdatePerfilAgenciaDto.parse(req.body);
    const perfil = await agenciaService.updatePerfilAgencia(agenciaId, data);
    log.info({ agenciaId }, 'Perfil agencia actualizado');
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
    const agenciaId = getAgenciaId(req);
    await agenciaService.darDeBajaCuentaAgencia(agenciaId);
    log.info({ agenciaId }, 'Cuenta agencia dada de baja');
    res.json({ success: true, data: { message: 'Cuenta dada de baja correctamente' } });
  } catch (error) {
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}
