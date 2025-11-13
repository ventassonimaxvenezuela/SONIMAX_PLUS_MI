// Valida RIF: opcional letra inicial (J,C,V,G,E), opcional guion, luego dígitos. O solo dígitos.
 export function validateRif(value) {
    if (!value) return false;
    if (value.length > 20) return false;
    const re = /^(?:[JCVGE](?:-?\d+)|\d+)$/i;
    return re.test(value.trim());
  }

  function capitalizarCadaPalabra(texto) {
    if (typeof texto !== 'string' || texto.trim() === '') {
        return '';
    }
    return texto
        .trim()
        .toLowerCase()
        .split(' ')
        .map(palabra => palabra.charAt(0).toUpperCase() + palabra.slice(1))
        .join(' ');
}

  // Normaliza un estado legible (p. ej. 'En preparación') a una clave:
  // - quita tildes/diacríticos
  // - convierte a minúsculas
  // - reemplaza espacios por '_' y colapsa múltiples guiones bajos
  function normalizarEstado(texto) {
    if (typeof texto !== 'string' || texto.trim() === '') return '';
    // Quitar diacríticos usando NFD
    const sinAcentos = texto.normalize('NFD').replace(/\p{Diacritic}/gu, '');
    return sinAcentos
    .toLowerCase()
    .trim()
    .replace(/\s+/g, '_') // espacios a guion bajo
    .replace(/[^a-z0-9_]/g, '') // eliminar caracteres no permitidos
    .replace(/_+/g, '_'); // colapsar guiones bajos múltiples
  }


export { capitalizarCadaPalabra, normalizarEstado };
