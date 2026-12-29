import type { Request, Response } from 'express';
import { ZodError } from 'zod';
import {
  RegisterClienteDto,
  RegisterAgenciaDto,
  LoginClienteDto,
  LoginAgenciaDto,
  LoginAdminDto,
} from '../dtos/auth.dto';
import * as authService from '../service/auth.service';
import { logger } from '../libs/logger';

const log = logger.child({ module: 'auth.controller' });

function handleZodError(error: ZodError): string {
  return error.errors.map((e) => `${e.path.join('.')}: ${e.message}`).join(', ');
}

export async function registerCliente(req: Request, res: Response): Promise<void> {
  try {
    const data = RegisterClienteDto.parse(req.body);
    const result = await authService.registrarCliente(data);
    log.info({ email: data.email }, 'Cliente registrado');
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    log.warn({ err: (error as Error).message }, 'Error al registrar cliente');
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}

export async function registerAgencia(req: Request, res: Response): Promise<void> {
  try {
    const data = RegisterAgenciaDto.parse(req.body);
    const result = await authService.registrarAgencia(data);
    log.info({ email: data.email, razon_social: data.razon_social }, 'Agencia registrada');
    res.status(201).json({ success: true, data: result });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    log.warn({ err: (error as Error).message }, 'Error al registrar agencia');
    res.status(400).json({ success: false, error: (error as Error).message });
  }
}

export async function loginCliente(req: Request, res: Response): Promise<void> {
  try {
    const data = LoginClienteDto.parse(req.body);
    const result = await authService.loginCliente(data);
    log.info({ email: data.email }, 'Login cliente exitoso');
    res.json({ success: true, data: result });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    log.warn({ email: req.body?.email, err: (error as Error).message }, 'Login cliente fallido');
    res.status(401).json({ success: false, error: (error as Error).message });
  }
}

export async function loginAgencia(req: Request, res: Response): Promise<void> {
  try {
    const data = LoginAgenciaDto.parse(req.body);
    const result = await authService.loginAgencia(data);
    log.info({ email: data.email }, 'Login agencia exitoso');
    res.json({ success: true, data: result });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    log.warn({ email: req.body?.email, err: (error as Error).message }, 'Login agencia fallido');
    res.status(401).json({ success: false, error: (error as Error).message });
  }
}

export async function loginAdmin(req: Request, res: Response): Promise<void> {
  try {
    const data = LoginAdminDto.parse(req.body);
    const result = await authService.loginAdmin(data);
    log.info({ usuario: data.usuario }, 'Login admin exitoso');
    res.json({ success: true, data: result });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({ success: false, error: handleZodError(error) });
      return;
    }
    log.warn({ usuario: req.body?.usuario, err: (error as Error).message }, 'Login admin fallido');
    res.status(401).json({ success: false, error: (error as Error).message });
  }
}
