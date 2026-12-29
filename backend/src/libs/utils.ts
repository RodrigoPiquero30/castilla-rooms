/**
 * Verifica que el usuario tenga al menos 18 años y menos de 120 en la fecha dada,
 */
export function isValidAge(fecha: Date): boolean {
  const hoy = new Date();

  if (fecha.getFullYear() < 1900) return false;
  if (fecha.getTime() > hoy.getTime()) return false;

  const edad = hoy.getFullYear() - fecha.getFullYear();
  const mes = hoy.getMonth() - fecha.getMonth();
  const dia = hoy.getDate() - fecha.getDate();

  if (edad > 120) return false;
  if (edad > 18) return true;
  if (edad === 18) {
    if (mes > 0) return true;
    if (mes === 0 && dia >= 0) return true;
  }
  return false;
}

/**
 * Calcula el número de noches entre checkin y checkout.
 */
export function calcularNoches(checkin: Date, checkout: Date): number {
  const ms = checkout.getTime() - checkin.getTime();
  return Math.ceil(ms / (1000 * 60 * 60 * 24));
}

/**
 * Obtiene el inicio del año actual.
 */
export function inicioAnioActual(): Date {
  const hoy = new Date();
  return new Date(hoy.getFullYear(), 0, 1);
}
