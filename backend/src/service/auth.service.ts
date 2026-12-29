import bcrypt from 'bcrypt';
import { prisma } from '../libs/prisma';
import { signToken } from '../libs/auth';
import type {
  RegisterClienteInput,
  RegisterAgenciaInput,
  LoginClienteInput,
  LoginAgenciaInput,
  LoginAdminInput,
} from '../dtos/auth.dto';

const SALT_ROUNDS = 10;

// registro

export async function registrarCliente(data: RegisterClienteInput) {
  const existe = await prisma.cliente.findFirst({
    where: {
      OR: [{ email: data.email }, { dni: data.dni }],
    },
  });

  if (existe) {
    if (existe.email === data.email) throw new Error('El email ya está registrado');
    throw new Error('El DNI ya está registrado');
  }

  const password_hash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const cliente = await prisma.cliente.create({
    data: {
      email: data.email,
      password_hash,
      nombre: data.nombre,
      apellidos: data.apellidos,
      dni: data.dni,
      telefono: data.telefono,
      fecha_nacimiento: data.fecha_nacimiento,
    },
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

  const token = signToken({ sub: cliente.id, rol: 'cliente' });
  return { token, cliente };
}

export async function registrarAgencia(data: RegisterAgenciaInput) {
  const existe = await prisma.agencia.findFirst({
    where: {
      OR: [{ email: data.email }, { cif: data.cif }],
    },
  });

  if (existe) {
    if (existe.email === data.email) throw new Error('El email ya está registrado');
    throw new Error('El CIF ya está registrado');
  }

  const password_hash = await bcrypt.hash(data.password, SALT_ROUNDS);

  const agencia = await prisma.agencia.create({
    data: {
      email: data.email,
      password_hash,
      razon_social: data.razon_social,
      cif: data.cif,
      domicilio_social: data.domicilio_social,
      nombre_contacto: data.nombre_contacto,
      telefono: data.telefono,
      estado: 'sin_verificar',
    },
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

  // La agencia nace 'sin_verificar' y no recibe token hasta que el
  // administrador la verifica.
  return { token: null, agencia };
}

// login

export async function loginCliente(data: LoginClienteInput) {
  const cliente = await prisma.cliente.findUnique({ where: { email: data.email } });
  if (!cliente) throw new Error('Credenciales incorrectas');

  const ok = await bcrypt.compare(data.password, cliente.password_hash);
  if (!ok) throw new Error('Credenciales incorrectas');

  const token = signToken({ sub: cliente.id, rol: 'cliente' });
  const { password_hash: _, ...clienteSinPassword } = cliente;
  return { token, cliente: clienteSinPassword };
}

export async function loginAgencia(data: LoginAgenciaInput) {
  const agencia = await prisma.agencia.findUnique({ where: { email: data.email } });
  if (!agencia) throw new Error('Credenciales incorrectas');

  const ok = await bcrypt.compare(data.password, agencia.password_hash);
  if (!ok) throw new Error('Credenciales incorrectas');

  if (agencia.estado === 'bloqueada') {
    throw new Error('Tu cuenta está bloqueada por el administrador');
  }
  if (agencia.estado === 'eliminado') {
    throw new Error('Esta cuenta ha sido eliminada');
  }

  const { password_hash: _, ...agenciaSinPassword } = agencia;

  // Una agencia no verificada NO recibe token: solo se devuelven sus datos
  // para mostrar la pantalla de "pendiente de verificación".
  if (agencia.estado !== 'verificado') {
    return { token: null, agencia: agenciaSinPassword };
  }

  const token = signToken({ sub: agencia.id, rol: 'agencia' });
  return { token, agencia: agenciaSinPassword };
}

export async function loginAdmin(data: LoginAdminInput) {

  const admin = await prisma.admin.findUnique({ where: { usuario: data.usuario } });
 
  if (!admin) throw new Error('Credenciales incorrectas');

  const ok = await bcrypt.compare(data.password, admin.password_hash);
  if (!ok) throw new Error('Credenciales incorrectas');

  const token = signToken({ sub: admin.usuario, rol: 'admin' });
  return { token, admin: { usuario: admin.usuario, rol: 'admin' } };
}
