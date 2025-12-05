import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../lib/supabase';
import ciudadesData from '../ciudades.json';
import { validateRif as validateRifUtil } from '../lib/validaciones';

const ProfileEditor = ({ user, onSave, onCancel }) => {
  const [profile, setProfile] = useState({
    rif_cedula: '',
    razon_social: '',
    direccion: '',
    ciudad: '',
    telefono: ''
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Validation states
  const [rifError, setRifError] = useState('');
  const [phoneError, setPhoneError] = useState('');

  const initialProfile = useRef(null);

  useEffect(() => {
    const fetchProfile = async () => {
      if (user) {
        setLoading(true);
        const { data, error } = await supabase
          .from('usuarios')
          .select('rif_cedula, razon_social, direccion, ciudad, telefono')
          .eq('auth_user_id', user.id)
          .single();

        if (error) {
          console.error('Error fetching profile:', error);
          setError('No se pudo cargar el perfil. Inténtalo de nuevo más tarde.');
        } else if (data) {
          setProfile(data);
          initialProfile.current = data; // Guardar el estado inicial
        }
        setLoading(false);
      }
    };

    fetchProfile();
  }, [user]);

  // const validateRif = (rif) => {
  //   const rifRegex = /^[VvJjEeGg]-\d{8,9}$/;
  //   if (!rifRegex.test(rif)) {
  //     setRifError('Formato de RIF inválido. Debe ser V-12345678 o J-123456789.');
  //     return false;
  //   }
  //   setRifError('');
  //   return true;
  // };

  const validatePhone = (phone) => {
    const phoneRegex = /^\d{11}$/;
    if (!phoneRegex.test(phone)) {
      setPhoneError('El teléfono debe tener 11 dígitos (ej: 04141234567).');
      return false;
    }
    setPhoneError('');
    return true;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setProfile(prev => ({ ...prev, [name]: value }));

    // Validaciones en tiempo real
    if (name === 'rif') {
      console.log('Validating RIF:', value);
      validateRifUtil(value);
    }
    if (name === 'telefono') {
      validatePhone(value);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    // Ejecutar todas las validaciones antes de enviar
    const isRifValid = validateRifUtil(profile.rif_cedula);
    const isPhoneValid = validatePhone(profile.telefono);

    if (!isRifValid || !isPhoneValid) {
      setError('Por favor, corrige los errores en el formulario.');
      return;
    }

    // Comprobar si hay cambios
    if (JSON.stringify(profile) === JSON.stringify(initialProfile.current)) {
        setError('No has realizado ningún cambio.');
        return;
    }

    setLoading(true);
    const { error: updateError } = await supabase
      .from('usuarios')
      .update({
        rif_cedula: profile.rif_cedula,
        razon_social: profile.razon_social,
        direccion: profile.direccion,
        ciudad: profile.ciudad,
        telefono: profile.telefono,
      })
      .eq('auth_user_id', user.id);

    if (updateError) {
      console.error('Error updating profile:', updateError);
      setError('Error al actualizar el perfil. ' + updateError.message);
    } else {
      setSuccess('¡Perfil actualizado con éxito!');
      initialProfile.current = { ...profile }; // Actualizar el estado inicial
      setTimeout(() => {
        setSuccess(null);
        if (onSave) onSave();
      }, 2000);
    }
    setLoading(false);
  };

  if (loading && !profile.razon_social) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-emerald-500 border-t-transparent"></div>
      </div>
    );
  }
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
    <div className="min-h-screen bg-gray-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-2xl w-full space-y-8 bg-white p-10 rounded-xl shadow-lg">
        <div>
          <h2 className="mt-6 text-center text-3xl font-extrabold text-gray-900">
            Editar Mi Perfil
          </h2>
          <p className="mt-2 text-center text-sm text-gray-600">
            Actualiza tu información personal y de contacto.
          </p>
        </div>
        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <div className="rounded-md shadow-sm -space-y-px">
            <div className="grid grid-cols-1 gap-6">
              {/* Email (No editable) */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                  Correo Electrónico
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  value={user?.email || ''}
                  disabled
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 cursor-not-allowed focus:outline-none sm:text-sm"
                />
                 <p className="mt-1 text-xs text-gray-500">El correo electrónico no se puede modificar.</p>
              </div>

              {/* RIF */}
              <div>
                <label htmlFor="rif" className="block text-sm font-medium text-gray-700">
                  RIF
                </label>
                <input
                  id="rif"
                  name="rif"
                  type="text"
                  required
                  value={profile.rif_cedula}
                  onChange={handleChange}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none sm:text-sm ${rifError ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="Ej: V-12345678 o J-123456789"
                />
                {rifError && <p className="mt-1 text-xs text-red-600">{rifError}</p>}
              </div>

              {/* Razón Social */}
              <div>
                <label htmlFor="razon_social" className="block text-sm font-medium text-gray-700">
                  Razón Social / Nombre Completo
                </label>
                <input
                  id="razon_social"
                  name="razon_social"
                  type="text"
                  required
                  value={profile.razon_social}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none sm:text-sm"
                />
              </div>

              {/* Dirección */}
              <div>
                <label htmlFor="direccion" className="block text-sm font-medium text-gray-700">
                  Dirección Fiscal
                </label>
                <textarea
                  id="direccion"
                  name="direccion"
                  rows="3"
                  required
                  value={profile.direccion}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none sm:text-sm"
                ></textarea>
              </div>

              {/* Ciudad */}
              <div>
                <label htmlFor="ciudad" className="block text-sm font-medium text-gray-700">
                  Ciudad
                </label>
                <input
                  id="ciudad"
                  name="ciudad"
                  type="text"
                  list="ciudades-list"
                  required
                  value={profile.ciudad}
                  onChange={handleChange}
                  className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none sm:text-sm"
                />
                <datalist id="ciudades-list">
                  {cityList.map(c => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </div>

              {/* Teléfono */}
              <div>
                <label htmlFor="telefono" className="block text-sm font-medium text-gray-700">
                  Teléfono de Contacto
                </label>
                <input
                  id="telefono"
                  name="telefono"
                  type="tel"
                  required
                  value={profile.telefono}
                  onChange={handleChange}
                  className={`mt-1 block w-full px-3 py-2 border rounded-md shadow-sm focus:outline-none sm:text-sm ${phoneError ? 'border-red-500' : 'border-gray-300'}`}
                  placeholder="04141234567"
                />
                {phoneError && <p className="mt-1 text-xs text-red-600">{phoneError}</p>}
              </div>
            </div>
          </div>

          {error && <p className="text-sm text-red-600 text-center">{error}</p>}
          {success && <p className="text-sm text-green-600 text-center">{success}</p>}

          <div className="flex items-center justify-end gap-4 pt-4">
            <button
              type="button"
              onClick={onCancel}
              className="group relative flex justify-center py-2 px-4 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading || !!rifError || !!phoneError}
              className="group relative flex justify-center py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 disabled:bg-green-300 disabled:cursor-not-allowed"
            >
              {loading ? 'Guardando...' : 'Guardar Cambios'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ProfileEditor;
