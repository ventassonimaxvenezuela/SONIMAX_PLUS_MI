import React, { useState } from 'react';
import { X, Mail } from 'lucide-react';
import { supabase } from '../lib/supabase';

const ForgotPasswordModal = ({ isOpen, onClose, onBackToLogin }) => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);
  const [error, setError] = useState(null);
  const [lastAttempt, setLastAttempt] = useState(0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const now = Date.now();
    if (now - lastAttempt < 60000) { // 1 minute limit
      setError('Por favor, espera un minuto antes de intentar nuevamente.');
      return;
    }

    setLoading(true);
    setError(null);
    setMessage(null);
    setLastAttempt(now);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: window.location.origin,
      });

      if (error) throw error;

      setMessage('Se ha enviado un enlace de recuperación a tu correo electrónico.');
    } catch (error) {
      console.error('Error sending reset email:', error);
      setError('Error al enviar el email. Verifica tu dirección de correo.');
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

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
          <h2 className="text-2xl font-semibold">Recuperar Contraseña</h2>
          <p className="text-gray-600 mt-2">Ingresa tu correo electrónico para recibir un enlace de recuperación.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Correo Electrónico</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500"
                placeholder="tu@email.com"
                required
              />
            </div>
          </div>

          {error && (
            <div className="p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg text-sm">
              {error}
            </div>
          )}

          {message && (
            <div className="p-3 bg-green-100 border border-green-400 text-green-700 rounded-lg text-sm">
              {message}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-emerald-600 text-white py-2 rounded-lg hover:bg-emerald-700 transition-colors disabled:bg-emerald-300 disabled:cursor-wait"
          >
            {loading ? 'Enviando...' : 'Enviar Enlace de Recuperación'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <button
            onClick={onBackToLogin}
            className="text-sm text-emerald-600 hover:text-emerald-700"
          >
            ← Volver al inicio de sesión
          </button>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordModal;