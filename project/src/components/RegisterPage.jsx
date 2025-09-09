import React, { useState } from 'react';
import { supabase } from '../lib/supabase';
import ciudadesData from '../ciudades.json';

// Retardo auxiliar
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

const RegisterPage = ({ onCancel, onRegistered, onRegister }) => {
  const [rif, setRif] = useState('');
  const [rifError, setRifError] = useState(null);
  const [razonSocial, setRazonSocial] = useState('');
  const [telefono, setTelefono] = useState('');
  const [telefonoError, setTelefonoError] = useState(null);
  const [direccion, setDireccion] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [emailError, setEmailError] = useState(null);
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState(null);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [passwordStrengthLabel, setPasswordStrengthLabel] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [confirmPasswordError, setConfirmPasswordError] = useState(null);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!validatePassword(password)) {
      setError('La contraseña debe tener al menos 8 caracteres, una mayúscula, un número y un carácter especial.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Las contraseñas no coinciden');
      return;
    }

    if (!validateRif(rif)) {
      setError('RIF inválido. Formato aceptado: opcional J/C/V/G/E seguido opcionalmente de "-" y números, o solo números. Máx 20 caracteres.');
      return;
    }
    if (!validatePhone(telefono)) {
      setError('Teléfono inválido. Usa solo números, paréntesis en el código (0-4 dígitos), un guion opcional después del código, y máximo 2 puntos. Máx 16 caracteres.');
      return;
    }

    if (!validateEmail(email)) {
      setError('Correo electrónico inválido. Por favor introduce una dirección válida.');
      return;
    }

    try {
      // Verificar existencia en tabla usuarios
      const { data: existingUser } = await supabase
        .from('usuarios')
        .select('email')
        .eq('email', email)
        .single();

      if (existingUser) {
        setError('El correo electrónico ya está en uso.');
        return;
      }

      // Insertar registro en tabla usuarios
      const { error: insertError } = await supabase
        .from('usuarios')
        .insert({
          email,
          rif_cedula: rif,
          razon_social: razonSocial,
          telefono,
          direccion,
          ciudad,
          tipo_usuario: 'cliente'
        });

      if (insertError) throw insertError;

      // Crear cuenta de auth (app-level handler)
      if (onRegister) await onRegister({ name, email, password });

      // Esperar un poco y luego actualizar auth_user_id usando RPC
      await sleep(1000);
      const { data: updateuser, error: fetchError } = await supabase.rpc('select_user', { emailtofind: email });
      if (fetchError) {
        setError(fetchError.message);
        return;
      }
      if (!Array.isArray(updateuser) || updateuser.length === 0) {
        setError('No se encontró el usuario en auth después del registro');
        return;
      }
      const userId = updateuser[0].id;
      const { error: updateError } = await supabase
        .from('usuarios')
        .update({ auth_user_id: userId })
        .eq('email', email);
      if (updateError) throw updateError;

      // Registro completado: volver al catálogo
      if (onRegistered) onRegistered();
    } catch (err) {
      console.error('Error registrando usuario:', err);
      setError(err.message || String(err));
    }
  };

  // Valida RIF: opcional letra inicial (J,C,V,G,E), opcional guion, luego dígitos. O solo dígitos.
  function validateRif(value) {
    if (!value) return false;
    if (value.length > 20) return false;
    const re = /^(?:[JCVGE](?:-?\d+)|\d+)$/i;
    return re.test(value.trim());
  }

  const handleRifChange = (e) => {
    const v = e.target.value.slice(0, 20);
    setRif(v);
    if (v === '') {
      setRifError(null);
      return;
    }
    setRifError(validateRif(v) ? null : 'Formato RIF inválido');
  };

  // Validación teléfono
  function validatePhone(v) {
    if (!v) return false;
    const s = v.trim();
    if (s.length > 16) return false;
    // Solo permitir dígitos, paréntesis, guion y punto
    if (!/^[0-9()\-\.]+$/.test(s)) return false;

    // Paréntesis: si existen, deben ser un par y solo alrededor de los primeros hasta 4 dígitos
    const open = s.indexOf('(');
    const close = s.indexOf(')');
    if ((open === -1 && close !== -1) || (open !== -1 && close === -1)) return false;
    if (open !== -1) {
      if (open !== 0) return false; // deben empezar en 0
      // contenido entre paréntesis debe ser 1-4 dígitos
      const inside = s.slice(open + 1, close);
      if (!/^[0-9]{1,4}$/.test(inside)) return false;
      // no puede haber paréntesis adicionales
      if (s.indexOf('(', open + 1) !== -1) return false;
    }

    // Guion: si existe, debe ir inmediatamente después del paréntesis de cierre (si hay paréntesis)
    // o inmediatamente después del 4º carácter (índice 4) cuando no hay paréntesis
    const hyphenIndex = s.indexOf('-');
    if (hyphenIndex !== -1) {
      if (open !== -1) {
        if (hyphenIndex !== close + 1) return false;
      } else {
        // sin paréntesis, debe poder ir después del cuarto carácter
        if (hyphenIndex !== 4) return false;
      }
    }

    // Puntos: pueden haber hasta 2
    const dots = (s.match(/\./g) || []).length;
    if (dots > 2) return false;

    return true;
  }

  const handleTelefonoChange = (e) => {
    const v = e.target.value.slice(0, 16);
    setTelefono(v);
    if (v === '') {
      setTelefonoError(null);
      return;
    }
    setTelefonoError(validatePhone(v) ? null : 'Formato teléfono inválido');
  };

  // Validación contraseña: min 8, al menos una mayúscula, un número y un carácter especial
  function validatePassword(pw) {
    if (!pw) return false;
    if (pw.length < 8) return false;
    // ahora exige mayúscula, minúscula, número y carácter especial
    const re = /^(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    return re.test(pw);
  }

  const handlePasswordChange = (e) => {
    const v = e.target.value;
    setPassword(v);
    if (v === '') {
      setPasswordError(null);
      return;
    }
    setPasswordError(validatePassword(v) ? null : 'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula, un número y un carácter especial.');
    const strength = getPasswordStrength(v);
    setPasswordStrength(strength.score);
    setPasswordStrengthLabel(strength.label);
    // actualizar indicador de coincidencia con confirmPassword
    if (confirmPassword !== '') {
      setConfirmPasswordError(confirmPassword === v ? null : 'Las contraseñas no coinciden');
    }
  };

  // Calcula fuerza de contraseña: devuelve score 0..4 y etiqueta
  function getPasswordStrength(pw) {
    let score = 0;
    if (!pw) return { score: 0, label: '' };
    if (pw.length >= 8) score++;
    if (/[A-Z]/.test(pw)) score++;
    if (/[a-z]/.test(pw)) score++;
    if (/[0-9]/.test(pw)) score++;
    if (/[^A-Za-z0-9]/.test(pw)) score++;
    // normalize to 0..4
    if (score <= 1) return { score: 1, label: 'Muy débil' };
    if (score === 2) return { score: 2, label: 'Débil' };
    if (score === 3) return { score: 3, label: 'Media' };
    if (score === 4) return { score: 4, label: 'Fuerte' };
    return { score: 4, label: 'Muy fuerte' };
  }

  // Validación de email simple: local@domain.tld con al menos un punto en el dominio
  function validateEmail(value) {
    if (!value) return false;
    if (value.length > 254) return false;
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    return re.test(value.trim());
  }

  const handleEmailChange = (e) => {
    const v = e.target.value.slice(0, 254);
    setEmail(v);
    if (v === '') {
      setEmailError(null);
      return;
    }
    setEmailError(validateEmail(v) ? null : 'Dirección de correo inválida');
  };

  // Prepare city list from JSON (defensive parsing)
  const cityList = (() => {
    try {
      const arr = ciudadesData?.array;
      if (!arr || !Array.isArray(arr)) return [];
      const first = arr[0];
      if (!Array.isArray(first)) return [];
      // remove empty strings and duplicates
      return Array.from(new Set(first.filter(Boolean)));
    } catch (err) {
      return [];
    }
  })();

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="bg-white rounded-lg p-6 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-2xl font-semibold">Registro de Nuevo Cliente</h2>
          <button onClick={onCancel} className="text-sm text-gray-500">Cancelar</button>
        </div>

        {error && <div className="mb-4 text-red-600">{error}</div>}

  <form onSubmit={handleSubmit} className="grid grid-cols-1 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">RIF/Cédula</label>
            <input value={rif} onChange={handleRifChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" maxLength={20} minLength={5} placeholder="RIF/Cédula" required />
            {rifError && <p className="text-sm text-red-600 mt-1 ">{rifError}</p>}
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Razón Social</label>
            <input value={razonSocial} onChange={e => setRazonSocial(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" maxLength={200} minLength={3} 
            placeholder='Nombre o Razon Social' required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
            <input value={telefono} onChange={handleTelefonoChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" maxLength={16} placeholder="Teléfono" required />
            {telefonoError && <p className="text-sm text-red-600 mt-1">{telefonoError}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Dirección</label>
            <textarea value={direccion} onChange={e => setDireccion(e.target.value)} rows={2} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder="Dirección completa" minLength={5} maxLength={250} required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Ciudad</label>
            <input list="ciudades-list" value={ciudad} onChange={e => setCiudad(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder='Ciudad' required />
            <datalist id="ciudades-list">
              {cityList.map(c => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nombre Usuario</label>
            <input value={name} onChange={e => setName(e.target.value)} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder='Nombre de Usuario' required />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
            <input type="email" value={email} onChange={handleEmailChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" maxLength={254} placeholder='Correo Electrónico' required />
            {emailError && <p className="text-sm text-red-600 mt-1">{emailError}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
              <input type="password" value={password} onChange={handlePasswordChange} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder='Contraseña' required />
              {passwordError && <p className="text-sm text-red-600 mt-1">{passwordError}</p>}
              <div className="mt-2">
                <div className="w-full bg-gray-200 h-2 rounded overflow-hidden">
                  <div className={`h-2 rounded ${passwordStrength >= 3 ? 'bg-emerald-500' : passwordStrength === 2 ? 'bg-yellow-400' : 'bg-red-500'}`} style={{ width: `${(passwordStrength / 4) * 100}%` }} />
                </div>
                {passwordStrengthLabel && <p className="text-sm mt-1">{passwordStrengthLabel}</p>}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Repetir Contraseña</label>
              <input type="password" value={confirmPassword} onChange={e => { setConfirmPassword(e.target.value); setConfirmPasswordError(e.target.value === password ? null : 'Las contraseñas no coinciden'); }} className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500" placeholder='Repetir Contraseña' required />
              {confirmPasswordError && <p className="text-sm text-red-600 mt-1">{confirmPasswordError}</p>}
            </div>
          </div>

          <div>
            <button type="submit" className="w-full bg-emerald-600 text-white py-2 rounded hover:bg-emerald-700">Registrarse</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;
