export type Agencia = {
  id: string;
  email: string;
  razon_social: string;
  cif: string;
  domicilio_social: string;
  nombre_contacto: string;
  telefono: string;
  estado: 'sin_verificar' | 'verificado' | 'bloqueada';
  fecha_registro: string;
};

export type Apartamento = {
  id: string;
  nombre: string;
  municipio: string;
  provincia: string;
  descripcion: string;
  precio_noche: number;
  estrellas: number;
  activo: boolean;
  id_agencia: string;
  agencia?: { id: string; razon_social: string; estado?: string };
  reservasActivas?: number;
  ingresosAnio?: number;
  totalReservasAnio?: number;
  proximaReserva?: {
    id: string;
    fecha_checkin: string;
    fecha_checkout: string;
  } | null;
};

export type VentaApartamento = {
  id: string;
  nombre: string;
  provincia: string;
  estrellas: number;
  totalReservas: number;
  ingresos: number;
};

export type CreateApartamentoPayload = {
  nombre: string;
  municipio: string;
  provincia: string;
  descripcion: string;
  precio_noche: number;
};

export type UpdateApartamentoPayload = Partial<CreateApartamentoPayload>;
