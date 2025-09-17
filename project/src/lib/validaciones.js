// Valida RIF: opcional letra inicial (J,C,V,G,E), opcional guion, luego dígitos. O solo dígitos.
 export function validateRif(value) {
    if (!value) return false;
    if (value.length > 20) return false;
    const re = /^(?:[JCVGE](?:-?\d+)|\d+)$/i;
    return re.test(value.trim());
  }