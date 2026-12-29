import axios from 'axios';
import { ChargePayloadDto, ChargeResultDto } from '../dtos/payment.dto';
import type { ChargePayload, ChargeResult } from '../dtos/payment.dto';
import { logger } from './logger';

export type { ChargePayload, ChargeResult };

const log = logger.child({ module: 'webservicesClient' });

const MAX_RETRIES = 2;

function shouldRetry(error: unknown): boolean {
  if (!axios.isAxiosError(error)) return false;
  if (!error.response) return true;           // error de red, sin respuesta
  return error.response.status === 503;       // servidor temporalmente caído
}

async function withRetry<T>(fn: () => Promise<T>, retries = MAX_RETRIES): Promise<T> {
  try {
    return await fn();
  } catch (error) {
    if (retries > 0 && shouldRetry(error)) {
      await new Promise((res) => setTimeout(res, 500));
      return withRetry(fn, retries - 1);
    }
    throw error;
  }
}

const EXTERNAL_API_URL = process.env.EXTERNAL_API_URL ?? '';
const EXTERNAL_API_USER = process.env.EXTERNAL_API_USER ?? '';
const EXTERNAL_API_PASSWORD = process.env.EXTERNAL_API_PASSWORD ?? '';

let cachedToken: string | null = null;
let tokenExpiry: number = 0;

const TOKEN_Expire_MS = 7 * 24 * 60 * 60 * 1000; // 7 días

async function getExternalToken(): Promise<string> {
  if (cachedToken && Date.now() < tokenExpiry) {
    return cachedToken;
  }

  try {
    const response = await withRetry(() =>
      axios.post(`${EXTERNAL_API_URL}/auth/login`, {
        username: EXTERNAL_API_USER,
        password: EXTERNAL_API_PASSWORD,
      }, { timeout: 5000 }),
    );
    cachedToken = response.data.access_token;
    tokenExpiry = Date.now() + TOKEN_Expire_MS - 60 * 60 * 1000; // renovar 1h antes de expirar
    return cachedToken!;
  } catch (error) {
    log.error({ err: axios.isAxiosError(error) ? error.response?.status : (error as Error).message }, 'Error al obtener token externo');
    throw new Error('Failed to obtain external token');
  }
}

export async function chargePayment(payload: ChargePayload): Promise<ChargeResult> {
  // Validar payload — propaga ZodError limpio si los datos son incorrectos
  ChargePayloadDto.parse(payload);

  const token = await getExternalToken();

  let response;
  try {
    response = await withRetry(() =>
      axios.post(
        `${EXTERNAL_API_URL}/payments/charge`, payload,
        { headers: { Authorization: `Bearer ${token}` }, timeout: 10000 },
      ),
    );
  } catch (error) {
    const status = axios.isAxiosError(error) ? error.response?.status : undefined;
    log.error({ status }, 'Error en la pasarela de pago');
    throw new Error('Hubo un error al procesar el pago. Por favor, inténtalo de nuevo más tarde.');
  }

  // Parseamos la respuesta sin propagar el ZodError tal cual al cliente:
  // si la pasarela devuelve algo con forma inesperada, queremos un error
  // limpio en vez de un mensaje "campoX: Required" que confunde al usuario.
  const parsed = ChargeResultDto.safeParse(response.data);
  if (!parsed.success) {
    log.error({ err: parsed.error.errors }, 'Respuesta inesperada de la pasarela de pago');
    throw new Error('Respuesta inesperada de la pasarela de pago');
  }
  return parsed.data;
}
