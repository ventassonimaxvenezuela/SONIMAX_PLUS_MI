import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const USER_TYPES = [
  { value: 'detal', label: 'Cliente al detal' },
  { value: 'mayorista', label: 'Cliente al mayor' },
  { value: 'master', label: 'Master' },
];

const UsuariosAdmin = () => {
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editId, setEditId] = useState(null);
  const [editData, setEditData] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    fetchUsuarios();
  }, []);

  async function fetchUsuarios() {
    setLoading(true);
    setError('');
    const { data, error } = await supabase
      .from('usuarios')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) setError(error.message);
    setUsuarios(data || []);
    setLoading(false);
  }

  function handleEdit(user) {
    setEditId(user.id);
    setEditData({ ...user });
  }

  function handleCancel() {
    setEditId(null);
    setEditData({});
  }

  function handleChange(e) {
    setEditData({ ...editData, [e.target.name]: e.target.value });
  }

  async function handleSave() {
    setLoading(true);
    setError('');
    const { error } = await supabase
      .from('usuarios')
      .update({
        rif_cedula: editData.rif_cedula,
        razon_social: editData.razon_social,
        email: editData.email,
        telefono: editData.telefono,
        direccion: editData.direccion,
        ciudad: editData.ciudad,
        tipo_usuario: editData.tipo_usuario,
      })
      .eq('id', editId);
    if (error) setError(error.message);
    setEditId(null);
    setEditData({});
    await fetchUsuarios();
    setLoading(false);
  }

  async function handleDelete(id) {
    if (!window.confirm('¿Seguro que deseas eliminar este usuario?')) return;
    setLoading(true);
    setError('');
    // Buscar el auth_user_id antes de borrar
    const { data: userRow, error: fetchError } = await supabase
      .from('usuarios')
      .select('auth_user_id')
      .eq('id', id)
      .single();
    if (fetchError) {
      setError(fetchError.message);
      setLoading(false);
      return;
    }
    // Borrar usuario de tabla usuarios
    const { error: deleteError } = await supabase
      .from('usuarios')
      .delete()
      .eq('id', id);
    if (deleteError) setError(deleteError.message);
    // Borrar credenciales de autenticación si existe auth_user_id
    if (userRow && userRow.auth_user_id) {
      // Llama a la función RPC de Supabase para borrar el usuario de auth.users
      const { error: authError } = await supabase.rpc('delete_user', { uid: userRow.auth_user_id });
      if (authError) setError(authError.message);
    }
    await fetchUsuarios();
    setLoading(false);
  }

  return (
    <div className="p-4">
      <h2 className="text-2xl font-bold mb-4">Usuarios Registrados</h2>
      {error && <div className="text-red-500 mb-2">{error}</div>}
      {loading ? (
        <div>Cargando...</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border text-sm">
            <thead>
              <tr className="bg-gray-100">
                <th className="border px-2 py-1">RIF/Cédula</th>
                <th className="border px-2 py-1">Razón Social</th>
                <th className="border px-2 py-1">Email</th>
                <th className="border px-2 py-1">Teléfono</th>
                <th className="border px-2 py-1">Dirección</th>
                <th className="border px-2 py-1">Ciudad</th>
                <th className="border px-2 py-1">Tipo Usuario</th>
                <th className="border px-2 py-1">Acciones</th>
              </tr>
            </thead>
            <tbody>
              {usuarios.map((u) => (
                <tr key={u.id} className="border-b">
                  {editId === u.id ? (
                    <>
                      <td className="border px-2 py-1">
                        <input
                          name="rif_cedula"
                          value={editData.rif_cedula || ''}
                          onChange={handleChange}
                          className="border rounded px-1 py-0.5 w-32"
                        />
                      </td>
                      <td className="border px-2 py-1">
                        <input
                          name="razon_social"
                          value={editData.razon_social || ''}
                          onChange={handleChange}
                          className="border rounded px-1 py-0.5 w-32"
                        />
                      </td>
                      <td className="border px-2 py-1">
                        <input
                          name="email"
                          value={editData.email || ''}
                          onChange={handleChange}
                          className="border rounded px-1 py-0.5 w-40"
                        />
                      </td>
                      <td className="border px-2 py-1">
                        <input
                          name="telefono"
                          value={editData.telefono || ''}
                          onChange={handleChange}
                          className="border rounded px-1 py-0.5 w-24"
                        />
                      </td>
                      <td className="border px-2 py-1">
                        <input
                          name="direccion"
                          value={editData.direccion || ''}
                          onChange={handleChange}
                          className="border rounded px-1 py-0.5 w-40"
                        />
                      </td>
                      <td className="border px-2 py-1">
                        <input
                          name="ciudad"
                          value={editData.ciudad || ''}
                          onChange={handleChange}
                          className="border rounded px-1 py-0.5 w-24"
                        />
                      </td>
                      <td className="border px-2 py-1">
                        <select
                          name="tipo_usuario"
                          value={editData.tipo_usuario || 'detal'}
                          onChange={handleChange}
                          className="border rounded px-1 py-0.5"
                        >
                          {USER_TYPES.map((t) => (
                            <option key={t.value} value={t.value}>{t.label}</option>
                          ))}
                        </select>
                      </td>
                      <td className="border px-2 py-1">
                        <button onClick={handleSave} className="bg-green-600 text-white px-2 py-1 rounded mr-1">Guardar</button>
                        <button onClick={handleCancel} className="bg-gray-400 text-white px-2 py-1 rounded mr-1">Cancelar</button>
                        <button onClick={() => handleDelete(u.id)} className="bg-red-600 text-white px-2 py-1 rounded">Eliminar</button>
                      </td>
                    </>
                  ) : (
                    <>
                      <td className="border px-2 py-1">{u.rif_cedula}</td>
                      <td className="border px-2 py-1">{u.razon_social}</td>
                      <td className="border px-2 py-1">{u.email}</td>
                      <td className="border px-2 py-1">{u.telefono}</td>
                      <td className="border px-2 py-1">{u.direccion}</td>
                      <td className="border px-2 py-1">{u.ciudad}</td>
                      <td className="border px-2 py-1 capitalize">{u.tipo_usuario}</td>
                      <td className="border px-2 py-1">
                        <button onClick={() => handleEdit(u)} className="bg-blue-600 text-white px-2 py-1 rounded mr-1">Editar</button>
                        <button onClick={() => handleDelete(u.id)} className="bg-red-600 text-white px-2 py-1 rounded">Eliminar</button>
                      </td>
                    </>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default UsuariosAdmin;
