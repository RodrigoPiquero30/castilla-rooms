import bcrypt from 'bcrypt';
import { prisma } from '../libs/prisma';
import { inicioAnioActual } from '../libs/utils';
import type {
  CreateApartamentoInput,
  UpdateApartamentoInput,
  UpdatePerfilAgenciaInput,
} from '../dtos/agencia.dto';

const SALT_ROUNDS = 10;

// apartamentos

export async function crearApartamento(agenciaId: string, data: CreateApartamentoInput) {
  return prisma.apartamento.create({
    data: {
      nombre: data.nombre,
      municipio: data.municipio,
      provincia: data.provincia,
      descripcion: data.descripcion,
      precio_noche: data.precio_noche,
      id_agencia: agenciaId,
    },
  });
}

export async function listarApartamentosAgencia(agenciaId: string) {
  const inicioAnio = inicioAnioActual();
  const hoy = new Date();

  
  const apartamentos = await prisma.apartamento.findMany({
    where: { id_agencia: agenciaId },
    orderBy: { nombre: 'asc' },
  });

  if (apartamentos.length === 0) return [];

  const ids = apartamentos.map(a => a.id);

  //  ingresos y total de reservas del año por apartamento
  const resumenAnio = await prisma.reserva.groupBy({
    by: ['id_apartamento'],
    where: {
      id_apartamento: { in: ids },
      estado: 'confirmada',
      fecha_reserva: { gte: inicioAnio },
    },
    _sum: { importe_total: true },
    _count: { _all: true },
  });

  // sirve para reservasActivas y proximaReserva
  const futuras = await prisma.reserva.findMany({
    where: {
      id_apartamento: { in: ids },
      estado: 'confirmada',
      fecha_checkin: { gt: hoy },
    },
    orderBy: { fecha_checkin: 'asc' },
    select: { id: true, id_apartamento: true, fecha_checkin: true, fecha_checkout: true },
  });

  return apartamentos.map(ap => {
    const resumen = resumenAnio.find(r => r.id_apartamento === ap.id);
    const futurasDe = futuras.filter(r => r.id_apartamento === ap.id);
    return {
      ...ap,
      ingresosAnio: Number(resumen?._sum.importe_total ?? 0),
      totalReservasAnio: resumen?._count._all ?? 0,
      reservasActivas: futurasDe.length,
      proximaReserva: futurasDe[0] ?? null,
    };
  });
}

export async function editarApartamento(
  agenciaId: string,
  apartamentoId: string,
  data: UpdateApartamentoInput,
) {
  const apartamento = await prisma.apartamento.findFirst({
    where: { id: apartamentoId, id_agencia: agenciaId },
  });
  if (!apartamento) throw new Error('Apartamento no encontrado');

  // No editar si tiene reservas con checkin futuro
  const hoy = new Date();
  const reservasPendientes = await prisma.reserva.count({
    where: {
      id_apartamento: apartamentoId,
      estado: 'confirmada',
      fecha_checkin: { gt: hoy },
    },
  });

  if (reservasPendientes > 0) {
    throw new Error('No se puede editar: el apartamento tiene reservas con check-in futuro');
  }

  return prisma.apartamento.update({
  where: { id: apartamentoId },
  data,
});
}

export async function darDeBajaApartamento(agenciaId: string, apartamentoId: string) {
  const apartamento = await prisma.apartamento.findUnique({
    where: { id: apartamentoId, id_agencia: agenciaId },
  });

  if (apartamento == null) throw new Error('Apartamento no encontrado');

  const hoy = new Date();
  const reservasPendientes = await prisma.reserva.count({
    where: {
      id_apartamento: apartamentoId,
      estado: 'confirmada',
      fecha_checkin: { gt: hoy },
    },
  });

  if (reservasPendientes > 0) {
    throw new Error('No se puede dar de baja: el apartamento tiene reservas con check-in futuro');
  }

  return prisma.apartamento.update({
    where: { id: apartamentoId },
    data: { activo: false },
  });
}

// perfil

export async function getPerfilAgencia(agenciaId: string) {
  const agencia = await prisma.agencia.findUnique({
    where: { id: agenciaId },
    select: {
      id: true,
      email: true,
      razon_social: true,
      cif: true,
      domicilio_social: true,
      nombre_contacto: true,
      telefono: true,
      estado: true,
      fecha_registro: true,
    },
  });
  if (!agencia) throw new Error('Agencia no encontrada');
  return agencia;
}

export async function updatePerfilAgencia(agenciaId: string, data: UpdatePerfilAgenciaInput) {
  const updateData: Record<string, unknown> = {};
  if (data.razon_social) updateData.razon_social = data.razon_social;
  if (data.domicilio_social) updateData.domicilio_social = data.domicilio_social;
  if (data.nombre_contacto) updateData.nombre_contacto = data.nombre_contacto;
  if (data.telefono) updateData.telefono = data.telefono;
  if (data.password) {
    updateData.password_hash = await bcrypt.hash(data.password, SALT_ROUNDS);
  }

  return prisma.agencia.update({
    where: { id: agenciaId },
    data: updateData,
    select: {
      id: true,
      email: true,
      razon_social: true,
      cif: true,
      domicilio_social: true,
      nombre_contacto: true,
      telefono: true,
      estado: true,
    },
  });
}

export async function darDeBajaCuentaAgencia(agenciaId: string) {
  const hoy = new Date();

  // Verificar que ninguno de sus apartamentos tiene reservas futuras
  const apartamentosConReservas = await prisma.reserva.count({
    where: {
      apartamento: { id_agencia: agenciaId },
      estado: 'confirmada',
      fecha_checkin: { gt: hoy },
    },
  });

  if (apartamentosConReservas > 0) {
    throw new Error(
      'No se puede dar de baja la cuenta: tienes apartamentos con reservas pendientes',
    );
  }

  // Estado 'eliminado' (irreversible, el admin no puede revertirlo)
  await prisma.agencia.update({
    where: { id: agenciaId },
    data: { estado: 'eliminado' },
  });
  await prisma.apartamento.updateMany({
    where: { id_agencia: agenciaId },
    data: { activo: false },
  });
}

// ventas

export async function getVentasAnio(agenciaId: string) {
  const inicioAnio = inicioAnioActual();

  const apartamentos = await prisma.apartamento.findMany({
    where: { id_agencia: agenciaId },
    select: { id: true, nombre: true, provincia: true, estrellas: true },
  });

  if (apartamentos.length === 0) return [];

  const resumen = await prisma.reserva.groupBy({
    by: ['id_apartamento'],
    where: {
      id_apartamento: { in: apartamentos.map(a => a.id) },
      estado: 'confirmada',
      fecha_reserva: { gte: inicioAnio },
    },
    _sum: { importe_total: true },
    _count: { _all: true },
  });

  return apartamentos.map(ap => {
    const r = resumen.find(r => r.id_apartamento === ap.id);
    return {
      ...ap,
      totalReservas: r?._count._all ?? 0,
      ingresos: Number(r?._sum.importe_total ?? 0),
    };
  });
}
