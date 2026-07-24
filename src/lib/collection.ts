// Coacciona cualquier respuesta a un arreglo, sin importar si el backend devuelve
// un arreglo directo o un objeto envolvente ({ items }, { appointments }, { docs }...).
// Evita el clásico crash "x.map is not a function" cuando la forma difiere de lo esperado.
export function asArray<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data as T[];
  if (data && typeof data === 'object') {
    const obj = data as Record<string, unknown>;
    // 1) Llaves envolventes conocidas.
    for (const key of [
      'items',
      'data',
      'results',
      'appointments',
      'docs',
      'rows',
      'content',
      'list',
      'favorites',
      'favoriteStyles',
      'tickets',
      'notifications',
    ]) {
      if (Array.isArray(obj[key])) return obj[key] as T[];
    }
    // 2) Catch-all: el primer valor que sea un arreglo (cubre cualquier llave desconocida).
    for (const v of Object.values(obj)) {
      if (Array.isArray(v)) return v as T[];
    }
  }
  return [];
}
