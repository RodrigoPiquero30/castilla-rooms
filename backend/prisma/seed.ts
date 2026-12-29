import 'dotenv/config';
import bcrypt from 'bcrypt';
import { PrismaClient } from '../generated/prisma';

const prisma = new PrismaClient();
const SALT_ROUNDS = 10;

const PROVINCIAS = [
  'Ávila', 'Burgos', 'León', 'Palencia', 'Salamanca',
  'Segovia', 'Soria', 'Valladolid', 'Zamora',
] as const;

async function main() {
  await prisma.transaccion.deleteMany();
  await prisma.reserva.deleteMany();
  await prisma.apartamento.deleteMany();
  await prisma.agencia.deleteMany();
  await prisma.cliente.deleteMany();
  await prisma.admin.deleteMany();

  const adminHash = await bcrypt.hash('admin123', SALT_ROUNDS);
  await prisma.admin.create({
    data: { usuario: 'admin', password_hash: adminHash },
  });

  const clienteHash = await bcrypt.hash('cliente123', SALT_ROUNDS);
  for (let i = 1; i <= 20; i++) {
    const anioNac = 1975 + (i % 20);
    await prisma.cliente.create({
      data: {
        email: `cliente${i}@castillarooms.com`,
        password_hash: clienteHash,
        nombre: `Nombre${i}`,
        apellidos: `Apellido${i} Garcia`,
        dni: `${String(10000000 + i * 111111).slice(0, 8)}${String.fromCharCode(65 + (i % 23))}`,
        telefono: `6${String(10000000 + i * 9999).slice(0, 8)}`,
        fecha_nacimiento: new Date(`${anioNac}-${String((i % 12) + 1).padStart(2, '0')}-15`),
      },
    });
  }

  const agenciaHash = await bcrypt.hash('agencia123', SALT_ROUNDS);
  const estadosAgencia = [
    'verificado', 'verificado', 'verificado', 'verificado', 'verificado',
    'sin_verificar', 'sin_verificar', 'sin_verificar',
    'bloqueada', 'bloqueada',
  ];

  const agencias = [];
  for (let i = 1; i <= 10; i++) {
    const agencia = await prisma.agencia.create({
      data: {
        email: `agencia${i}@castillarooms.com`,
        password_hash: agenciaHash,
        razon_social: `Turismo Castilla ${i} S.L.`,
        cif: `B${String(10000000 + i * 111111).slice(0, 7)}${i % 10}`,
        domicilio_social: `Calle Mayor ${i * 10}, ${PROVINCIAS[i % 9]}`,
        nombre_contacto: `Contacto${i} Perez`,
        telefono: `9${String(10000000 + i * 7777).slice(0, 8)}`,
        estado: estadosAgencia[i - 1],
      },
    });
    agencias.push(agencia);
  }

  const agenciasVerificadas = agencias.slice(0, 5);

  const apartamentosData = [
    { nombre: 'Casa Rural El Roble', municipio: 'Penafiel', provincia: 'Valladolid', descripcion: 'Encantadora casa rural con jardin y chimenea en el corazon de la Ribera del Duero.', precio_noche: 85.00, estrellas: 4 },
    { nombre: 'Apartamento Centro Burgos', municipio: 'Burgos', provincia: 'Burgos', descripcion: 'Moderno apartamento en el casco historico, a dos pasos de la catedral.', precio_noche: 65.00, estrellas: 3 },
    { nombre: 'Loft Salamanca Universidad', municipio: 'Salamanca', provincia: 'Salamanca', descripcion: 'Loft de diseno junto al edificio historico de la Universidad de Salamanca.', precio_noche: 95.00, estrellas: 5 },
    { nombre: 'Cabana del Pinar', municipio: 'Navaluenga', provincia: 'Avila', descripcion: 'Cabana rustica en el pinar con vistas a la Sierra de Gredos.', precio_noche: 70.00, estrellas: 4 },
    { nombre: 'Estudio Leon Historico', municipio: 'Leon', provincia: 'Leon', descripcion: 'Estudio acogedor en el barrio gotico, cerca de la Catedral de Leon.', precio_noche: 55.00, estrellas: 3 },
    { nombre: 'Villa Segovia Premium', municipio: 'Segovia', provincia: 'Segovia', descripcion: 'Villa de lujo con piscina privada y vistas al Acueducto romano.', precio_noche: 150.00, estrellas: 5 },
    { nombre: 'Apartamento Zamora Romanico', municipio: 'Zamora', provincia: 'Zamora', descripcion: 'Apartamento renovado en el barrio romanico, rodeado de iglesias medievales.', precio_noche: 60.00, estrellas: 4 },
    { nombre: 'Duplex Palencia Centro', municipio: 'Palencia', provincia: 'Palencia', descripcion: 'Duplex luminoso con terraza en el centro de Palencia.', precio_noche: 72.00, estrellas: 3 },
    { nombre: 'Refugio de Soria', municipio: 'Soria', provincia: 'Soria', descripcion: 'Refugio tranquilo junto a las Lagunas de Urbion, perfecto para desconectar.', precio_noche: 48.00, estrellas: 2 },
    { nombre: 'Casa de Piedra Ribera', municipio: 'Aranda de Duero', provincia: 'Burgos', descripcion: 'Casa de piedra tradicional en la capital del lechazo, con bodega incluida.', precio_noche: 90.00, estrellas: 5 },
    { nombre: 'Apartamento Avila Murallas', municipio: 'Avila', provincia: 'Avila', descripcion: 'Apartamento historico con vistas a las famosas murallas medievales de Avila.', precio_noche: 80.00, estrellas: 4 },
    { nombre: 'Chalet Sierra de Francia', municipio: 'La Alberca', provincia: 'Salamanca', descripcion: 'Chalet rural en el Parque Natural de la Sierra de Francia.', precio_noche: 110.00, estrellas: 5 },
    { nombre: 'Estudio Valladolid Moderno', municipio: 'Valladolid', provincia: 'Valladolid', descripcion: 'Estudio minimalista en el barrio de las Delicias con todas las comodidades.', precio_noche: 50.00, estrellas: 2 },
    { nombre: 'Finca Ecologica Zamora', municipio: 'Benavente', provincia: 'Zamora', descripcion: 'Finca ecologica con huerto propio y animales de granja, turismo sostenible.', precio_noche: 75.00, estrellas: 3 },
    { nombre: 'Atico Leon Gastronomico', municipio: 'Leon', provincia: 'Leon', descripcion: 'Atico con terraza en el Barrio Humedo, epicentro de la gastronomia leonesa.', precio_noche: 88.00, estrellas: 4 },
  ];

  for (let i = 0; i < apartamentosData.length; i++) {
    const agencia = agenciasVerificadas[i % agenciasVerificadas.length];
    await prisma.apartamento.create({
      data: {
        ...apartamentosData[i],
        id_agencia: agencia.id,
      },
    });
  }

  console.log('Seed completado.');
  console.log('Admin:    admin / admin123');
  console.log('Clientes: cliente1@castillarooms.com ... cliente20@castillarooms.com / cliente123');
  console.log('Agencias: agencia1@castillarooms.com ... agencia10@castillarooms.com / agencia123');
  console.log('Agencias verificadas: 1-5 | Sin verificar: 6-8 | Bloqueadas: 9-10');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
