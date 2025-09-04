
import React, { useState } from 'react';
import { X, User, Mail, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';

// Función de retardo (sleep)
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}



const AuthModal = ({ isOpen, onClose, onLogin, onRegister, openRegisterPage }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [rif, setRif] = useState('');
  const [razonSocial, setRazonSocial] = useState('');
  const [email, setEmail] = useState('');
  const [telefono, setTelefono] = useState('');
  const [direccion, setDireccion] = useState('');
  const [ciudad, setCiudad] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  if (!isOpen) return null;

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isLoginMode) {
      onLogin(formData);
    } else {
      handleAddNewUser(formData, rif, razonSocial, telefono, direccion, ciudad);
      
    }
  };

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleAddNewUser = async (formData, rif, razonSocial, telefono, direccion, ciudad) => {
      
  
      try {
        const { data: existingUser } = await supabase
          .from('usuarios')
          .select('email')
          .eq('email', formData.email)
          .single();

        if (existingUser) {
          return { error: 'El correo electrónico ya está en uso.' };
        } else {
          const { error } = await supabase
            .from('usuarios')
            .insert({
              email: formData.email,
              rif_cedula: rif,
              razon_social: razonSocial,
              telefono,
              direccion,
              ciudad,
              tipo_usuario: 'cliente'
            });
  
          if (error) throw error;
          onRegister({ ...formData, rif, razonSocial, telefono, direccion, ciudad });
          // Retardo de 1 segundo antes de buscar el usuario, para esperar a que se cree.
          await sleep(1000);
          const { data: updateuser, error: fetchError } = await supabase.rpc('select_user', { emailtofind: formData.email });
          console.log('ya busco');
          if (fetchError) {
            setError(fetchError.message);
          } else if (Array.isArray(updateuser) && updateuser.length > 0) {
            const userId = updateuser[0].id;
             const { error: updateErrorMessage } = await supabase
              .from('usuarios')
              .update({
                auth_user_id: userId
              })
              .eq('email', formData.email);

            if (updateErrorMessage){ setError(updateErrorMessage)} else {alert('Usuario registrado correctamente')};
            return { success: true };
          } else {
            console.log('Usuario no encontrado');
          }
        }
  
      } catch (error) {
        console.error('Error updating usuarios:', error);
      }
    };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white rounded-lg p-6 w-full max-w-md relative">
        <button
          onClick={onClose}
          className="absolute right-4 top-4 p-2 hover:bg-gray-100 rounded-full"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center mb-6">
          <h2 className="text-2xl font-semibold">
            {isLoginMode ? 'Iniciar Sesión' : 'Crear Cuenta'}
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLoginMode && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  RIF/Cédula
                </label>
                <div className="relative">
                  <input
                    type="text"
                    value={rif}
                    onChange={(e) => setRif(e.target.value)}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="RIF/Cédula"
                    required
                  />
                </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Razón Social</label>
              <div className="relative">
                <input
                  type="text"
                  value={razonSocial}
                  onChange={(e) => setRazonSocial(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Razón Social"
                  required
                />
              </div>
            </div>

                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Teléfono</label>
                          <div className="relative">
                            <input
                              type="text"
                              value={telefono}
                              onChange={(e) => setTelefono(e.target.value)}
                              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                              placeholder="Teléfono"
                              required
                            />
                          </div>
                        </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Dirección
              </label>
              <div className="relative">
                <textarea
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value)}
                  rows={2}
                  className="w-full pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 resize-none"
                  placeholder="Dirección (línea 1\nlínea 2)"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Ciudad
              </label>
              <div className="relative">
                <input
                  type="text"
                  value={ciudad}
                  onChange={(e) => setCiudad(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="Ciudad"
                  required
                />
              </div>
            </div>
         <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Nombre Usuario
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="Nombre Usuario"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Correo Electrónico
            </label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="tu@email.com"
                required
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="••••••••"
                required
              />
            </div>
          </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Repetir Contraseña
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="password"
                  name="confirmPassword"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
             </div>
          )} 
          {
            isLoginMode && (
              <div className="grid grid-cols-1 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="text"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Correo electrónico"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Contraseña</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="••••••••"
                   required
                  />
              </div>
            </div>
               </div> 
            )
          }

          <button
            type="submit" 
            className="w-full bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700"
          >
            {isLoginMode ? 'Iniciar Sesión' : 'Registrarse'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={() => {
              if (isLoginMode) {
                // Abrir la página de registro en lugar del modal
                if (openRegisterPage) openRegisterPage();
              } else {
                setIsLoginMode(!isLoginMode);
              }
            }}
            className="text-sm text-emerald-600 hover:text-emerald-700"
          >
            {isLoginMode
              ? '¿No tienes cuenta? Regístrate'
              : '¿Ya tienes cuenta? Inicia sesión'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AuthModal;