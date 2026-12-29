export type Cliente = {
  id: string;
  email: string;
  nombre: string;
  apellidos: string;
  dni: string;
  telefono: string;
  fecha_nacimiento: string;
  fecha_registro: string;
};

export type Transaccion = {
  id: string;
  estado_pago: string;
  importe: number;
  moneda: string;
  titular_tarjeta: string;
  ultimos4_digitos: string;
  timestamp: string;
};

export type Reserva = {
  id: string;
  fecha_checkin: string;
  fecha_checkout: string;
  importe_total: number;
  estado: 'confirmada' | 'cancelada';
  fecha_reserva: string;
  id_cliente: string;
  id_apartamento: string;
  apartamento?: {
    id: string;
    nombre: string;
    municipio: string;
    provincia: string;
    estrellas: number;
    agencia?: { razon_social: string };
  };
  transaccion?: Transaccion;
};
