import { prisma } from '../libs/prisma';
import type { UpdateEstadoAgenciaInput, UpdateEstrellasInput } from '../dtos/admin.dto';

// agencias

export async function listarAgencias(estado?: string) {
  const where = estado ? { estado } : { estado: { not: 'eliminado' } };

  return prisma.agencia.findMany({
    where,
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
      _count: { select: { apartamentos: true } },
    },
    orderBy: { fecha_registro: 'desc' },
  });
}
//Cuando se bloquea una agencia se cancelan automáticamente todas sus reservas confirmadas futuras
// los datos de la agencia permanecen en el sistema para posibles reactivaciones futura
export async function actualizarEstadoAgencia(id: string, data: UpdateEstadoAgenciaInput) {
  const agencia = await prisma.agencia.findUnique({ where: { id } });
  if (!agencia) throw new Error('Agencia no encontrada');

  if (agencia.estado === 'eliminado') {
    throw new Error('No se puede modificar el estado de una agencia eliminada');
  }

  if (data.estado === 'bloqueada') {
    const [, , agenciaActualizada] = await prisma.$transaction([
      prisma.reserva.updateMany({
        where: {
          apartamento: { id_agencia: id },
          estado: 'confirmada',
          fecha_checkin: { gt: new Date() },
        },
        data: { estado: 'cancelada' },
      }),
      prisma.apartamento.updateMany({
        where: { id_agencia: id, activo: true },
        data: { activo: false },
      }),
      prisma.agencia.update({
        where: { id },
        data: { estado: data.estado },
        select: { id: true, razon_social: true, estado: true },
      }),
    ]);
    return agenciaActualizada;
  }

  return prisma.agencia.update({
    where: { id },
    data: { estado: data.estado },
    select: { id: true, razon_social: true, estado: true },
  });
}

// apartamentos

export async function listarTodosApartamentos() {
  return prisma.apartamento.findMany({
    include: {
      agencia: {
        select: { id: true, razon_social: true, estado: true },
      },
      _count: { select: { reservas: true } },
    },
    orderBy: { estrellas: 'desc' },
  });
}

export async function asignarEstrellas(id: string, data: UpdateEstrellasInput) {
  const apartamento = await prisma.apartamento.findUnique({ where: { id } });
  if (!apartamento) throw new Error('Apartamento no encontrado');

  return prisma.apartamento.update({
    where: { id },
    data: { estrellas: data.estrellas },
    select: {
      id: true,
      nombre: true,
      estrellas: true,
    },
  });
}
