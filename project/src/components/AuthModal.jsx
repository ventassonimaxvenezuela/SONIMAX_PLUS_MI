
import React, { useState, useEffect } from 'react';
import { X, User, Mail, Lock } from 'lucide-react';
import { supabase } from '../lib/supabase';
import ForgotPasswordModal from './ForgotPasswordModal';

// Función de retardo (sleep)
function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}



const AuthModal = ({ isOpen, onClose, onLogin, openRegisterPage }) => {
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  });
  const [isLoginMode, setIsLoginMode] = useState(true);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [showForgotPassword, setShowForgotPassword] = useState(false);

  // Limpiar el estado cuando el modal se cierra o cambia de modo
  useEffect(() => {
    if (isOpen) {
      setError(null);
      setLoading(false);
      setFormData({ email: '', password: '' });
      setIsLoginMode(true);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLoginMode) {
      setLoading(true);
      setError(null);
      const loginError = await onLogin(formData);
      if (loginError) {
        if (loginError.message.includes('Invalid login credentials')) {
          setError('Credenciales inválidas. Por favor, verifica tu correo y contraseña.');
        } else {
          setError('Ocurrió un error inesperado. Inténtalo de nuevo.');
        }
      }
      // Si no hay error, el modal se cerrará desde App.jsx
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setError(null); // Limpiar error al escribir
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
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
            Iniciar Sesión
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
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
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
          </div>

          {error && (
            <div className="my-2 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-center text-sm">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-emerald-300 disabled:cursor-wait"
          >
            {loading ? 'Iniciando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div className="mt-4 text-center space-y-2">
          <button
            onClick={() => setShowForgotPassword(true)}
            className="text-sm text-emerald-600 hover:text-emerald-700 block"
          >
            ¿Olvidaste tu contraseña?
          </button>
          <button
            onClick={() => {
              if (openRegisterPage) openRegisterPage();
            }}
            className="text-sm text-emerald-600 hover:text-emerald-700 block"
          >
            ¿No tienes cuenta? Regístrate
          </button>
        </div>

        <ForgotPasswordModal
          isOpen={showForgotPassword}
          onClose={() => setShowForgotPassword(false)}
          onBackToLogin={() => setShowForgotPassword(false)}
        />
      </div>
    </div>
  );
}

export default AuthModal;