import bcrypt from 'bcrypt';
import { prisma } from '../libs/prisma';
import { chargePayment } from '../libs/webservicesClient';
import { calcularNoches } from '../libs/utils';
import { logger } from '../libs/logger';
import type { ReservarApartamentoInput, UpdatePerfilClienteInput } from '../dtos/cliente.dto';

const log = logger.child({ module: 'cliente.service' });

const SALT_ROUNDS = 10;

// apartamentos 

export async function listarApartamentosPublicos(provincia?: string, estrellas?: number) {
  return prisma.apartamento.findMany({
    where: {
      activo: true,
      agencia: { estado: 'verificado' },
      ...(provincia && { provincia }),
      ...(estrellas !== undefined && { estrellas }),
    },
    include: {
      agencia: {
        select: { id: true, razon_social: true },
      },
    },
    orderBy: [{ estrellas: 'desc' }, { precio_noche: 'asc' }],
  });
}

export async function getDetalleApartamento(id: string) {
  const ap = await prisma.apartamento.findFirst({
    where: {
      id,
      activo: true,
      agencia: { estado: 'verificado' },
    },
    include: {
      agencia: {
        select: { id: true, razon_social: true, estado: true },
      },
    },
  });
  if (!ap) throw new Error('Apartamento no encontrado');
  return ap;
}

// reservas

export async function checkDisponibilidad(apartamentoId: string, fechaCheckin: Date, fechaCheckout: Date): Promise<{ disponible: boolean; mensaje?: string }> {
  const ap = await prisma.apartamento.findFirst({
    where: { id: apartamentoId, activo: true, agencia: { estado: 'verificado' } },
  });
  if (!ap) return { disponible: false, mensaje: 'Apartamento no encontrado o no disponible' };

  const solapamiento = await prisma.reserva.findFirst({
    where: {
      id_apartamento: apartamentoId,
      estado: 'confirmada',
      fecha_checkin: { lt: fechaCheckout },
      fecha_checkout: { gt: fechaCheckin },
    },
  });

  if (solapamiento) return { disponible: false, mensaje: 'El apartamento no está disponible para las fechas seleccionadas' };
  return { disponible: true };
}

export async function reservarApartamento(clienteId: string, apartamentoId: string, data: ReservarApartamentoInput) {
  // 1. Obtener apartamento
  const apartamento = await prisma.apartamento.findFirst({
    where: { id: apartamentoId, activo: true },
    include: { agencia: { select: { estado: true } } },
  });

  if (!apartamento) throw new Error('Apartamento no encontrado o no disponible');
  if (apartamento.agencia.estado !== 'verificado') {
    throw new Error('El apartamento no está disponible actualmente');
  }

  // 2. Verificar disponibilidad (sin solapamientos)
  const solapamiento = await prisma.reserva.findFirst({
    where: {
      id_apartamento: apartamentoId,
      estado: 'confirmada',
      fecha_checkin: { lt: data.fecha_checkout },
      fecha_checkout: { gt: data.fecha_checkin },
    },
  });

  if (solapamiento) {
    throw new Error('El apartamento no está disponible para las fechas seleccionadas');
  }

  // 3. Calcular importe
  const noches = calcularNoches(data.fecha_checkin, data.fecha_checkout);
  if (noches <= 0) throw new Error('Las fechas seleccionadas no son válidas');

  const importe = Number(apartamento.precio_noche) * noches;

  // 4. Cobrar con la pasarela externa 
  log.info({ apartamentoId, clienteId, amount: importe, cardHolder: data.cardHolder }, 'Iniciando cobro');
  const resultado = await chargePayment({
    amount: importe,
    currency: 'EUR',
    cardNumber: data.cardNumber,
    expiryDate: data.expiryDate,
    cvv: data.cvv,
    cardHolder: data.cardHolder,
  });

  if (resultado.status === 'declined') {
    log.warn({ apartamentoId, clienteId, amount: importe, message: resultado.message }, 'Pago rechazado por la pasarela');
    throw new Error(resultado.message ?? 'El pago ha sido rechazado. Por favor, vuelva a intentarlo');
  }

  log.info({ transactionId: resultado.transactionId, amount: resultado.amount, cardLast4: resultado.cardLast4 }, 'Pago aprobado');

  // 5. Crear reserva + transacción de forma atómica
  const [reserva] = await prisma.$transaction([
    prisma.reserva.create({
      data: {
        fecha_checkin: data.fecha_checkin,
        fecha_checkout: data.fecha_checkout,
        importe_total: importe,
        estado: 'confirmada',
        id_cliente: clienteId,
        id_apartamento: apartamentoId,
        transaccion: {
          create: {
            id: resultado.transactionId,
            estado_pago: resultado.status,
            importe: resultado.amount,
            moneda: resultado.currency,
            titular_tarjeta: resultado.cardHolder,
            ultimos4_digitos: resultado.cardLast4,
            timestamp: new Date(resultado.timestamp),
          },
        },
      },
      include: {
        apartamento: {
          select: { nombre: true, municipio: true, provincia: true, estrellas: true },
        },
        transaccion: true,
      },
    }),
  ]);

  return reserva;
}

export async function getHistoricoReservas(clienteId: string) {
  return prisma.reserva.findMany({
    where: { id_cliente: clienteId },
    include: {
      apartamento: {
        select: {
          id: true,
          nombre: true,
          municipio: true,
          provincia: true,
          estrellas: true,
          agencia: { select: { razon_social: true } },
        },
      },
      transaccion: {
        select: {
          id: true,
          estado_pago: true,
          importe: true,
          moneda: true,
          titular_tarjeta: true,
          ultimos4_digitos: true,
          timestamp: true,
        },
      },
    },
    orderBy: { fecha_checkin: 'desc' },
  });
}

export async function getProximaReserva(clienteId: string) {
  const hoy = new Date();
  // estrictamente mayor que inicio del día siguiente
  const manana = new Date(hoy);
  manana.setHours(0, 0, 0, 0);
  manana.setDate(manana.getDate() + 1);

  return prisma.reserva.findFirst({
    where: {
      id_cliente: clienteId,
      estado: 'confirmada',
      fecha_checkin: { gte: manana },
    },
    include: {
      apartamento: {
        select: {
          id: true,
          nombre: true,
          municipio: true,
          provincia: true,
          estrellas: true,
          agencia: { select: { razon_social: true } },
        },
      },
    },
    orderBy: { fecha_checkin: 'asc' },
  });
}

export async function cancelarReserva(clienteId: string, reservaId: string) {
  const reserva = await prisma.reserva.findFirst({
    where: { id: reservaId, id_cliente: clienteId, estado: 'confirmada' },
    include: { apartamento: { select: { nombre: true } } },
  });

  if (!reserva) throw new Error('Reserva no encontrada o no cancelable');

  const plazoCancelacion = new Date(reserva.fecha_checkin);
  plazoCancelacion.setDate(plazoCancelacion.getDate() - 2); // 48h antes del check-in
  if (new Date() > plazoCancelacion) {
    throw new Error('No se puede cancelar: faltan menos de 48 horas para el check-in');
  }

  return prisma.reserva.update({
    where: { id: reservaId },
    data: { estado: 'cancelada' },
  });
}

// perfil

export async function getPerfilCliente(clienteId: string) {
  const cliente = await prisma.cliente.findUnique({
    where: { id: clienteId },
    select: {
      id: true,
      email: true,
      nombre: true,
      apellidos: true,
      dni: true,
      telefono: true,
      fecha_nacimiento: true,
      fecha_registro: true,
    },
  });
  if (!cliente) throw new Error('Cliente no encontrado');
  return cliente;
}

export async function updatePerfilCliente(clienteId: string, data: UpdatePerfilClienteInput) {
  const updateData: Record<string, unknown> = {};
  if (data.nombre) updateData.nombre = data.nombre;
  if (data.apellidos) updateData.apellidos = data.apellidos;
  if (data.telefono) updateData.telefono = data.telefono;
  if (data.password) {
    updateData.password_hash = await bcrypt.hash(data.password, SALT_ROUNDS);
  }

  return prisma.cliente.update({
    where: { id: clienteId },
    data: updateData,
    select: {
      id: true,
      email: true,
      nombre: true,
      apellidos: true,
      dni: true,
      telefono: true,
      fecha_nacimiento: true,
    },
  });
}

export async function eliminarCuentaCliente(clienteId: string) {
  const hoy = new Date();

  const reservasFuturas = await prisma.reserva.count({
    where: {
      id_cliente: clienteId,
      estado: 'confirmada',
      fecha_checkin: { gt: hoy },
    },
  });

  if (reservasFuturas > 0) {
    throw new Error(
      'No se puede eliminar la cuenta: tienes reservas con check-in futuro pendientes',
    );
  }

  const tieneHistorico = await prisma.reserva.count({
    where: { id_cliente: clienteId },
  });

  if (tieneHistorico > 0) {
    // Anonimizar: conservar la fila para que las reservas pasadas sigan teniendo dueño
    await prisma.cliente.update({
      where: { id: clienteId },
      data: {
        email: `eliminado_${clienteId}@castilla.rooms.local`,
        dni: `ELIMINADO_${clienteId.slice(0, 8)}`,
        nombre: 'Cuenta',
        apellidos: 'eliminada',
        telefono: '000000000',
        password_hash: 'ACCOUNT_DELETED',
      },
    });
    return;
  }

  // Sin histórico: borrado físico
  await prisma.cliente.delete({ where: { id: clienteId } });
}
