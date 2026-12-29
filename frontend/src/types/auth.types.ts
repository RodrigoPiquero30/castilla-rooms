export type Rol = 'admin' | 'agencia' | 'cliente';

export type AuthUser = {
  id: string;
  rol: Rol;
  email?: string;
  nombre?: string;
  razon_social?: string;
  usuario?: string;
  estado?: string;
};

export type AuthState = {
  token: string | null;
  user: AuthUser | null;
  isAuthenticated: boolean;
};

export type LoginClientePayload = {
  email: string;
  password: string;
};

export type LoginAgenciaPayload = {
  email: string;
  password: string;
};

export type LoginAdminPayload = {
  usuario: string;
  password: string;
};

export type RegisterClientePayload = {
  nombre: string;
  apellidos: string;
  email: string;
  dni: string;
  telefono: string;
  fecha_nacimiento: string;
  password: string;
};

export type RegisterAgenciaPayload = {
  razon_social: string;
  cif: string;
  domicilio_social: string;
  nombre_contacto: string;
  email: string;
  telefono: string;
  password: string;
};
