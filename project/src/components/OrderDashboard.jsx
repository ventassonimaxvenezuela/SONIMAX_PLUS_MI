import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { capitalizarCadaPalabra, normalizarEstado } from '../lib/validaciones';

const estados = ['Pendiente', 'En preparación', 'Completado', 'Cancelado'];

const OrderDashboard = ({ user, userType }) => {
  const [orders, setOrders] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('pendiente'); // Default to normalized 'pendiente'
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [sortField, setSortField] = useState('fecha');
  const [sortDirection, setSortDirection] = useState('asc');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch orders from Supabase
  const fetchOrders = async () => {
    try {
      setLoading(true);
      setError(null);

      
        const { data, error } = await supabase.rpc('order_selector');
       
      if (error) throw error;

      // Process data to calculate monto and format
      const processedOrders = data.map(order => {
        const estadoNormalized = normalizarEstado(order.estado || '');
        const estadoDisplay = capitalizarCadaPalabra((order.estado || '').toString().replace(/_/g, ' '));
        const utcDate = new Date(order.created_at);
        const localYear = utcDate.getFullYear();
        const localMonth = String(utcDate.getMonth() + 1).padStart(2, '0');
        const localDay = String(utcDate.getDate()).padStart(2, '0');
        const fecha = `${localYear}-${localMonth}-${localDay}`;
        return {
          ...order,
          nombreCliente: order.razon_social,
          fecha,
          monto: order.monto,
          pedidoCode: order.pedido_code,
          // store normalized value in `estado` for easier comparisons/sorting
          estado: estadoNormalized,
          estadoDisplay
        };
      });

      setOrders(processedOrders);
    } catch (err) {
      console.error('Error fetching orders:', err);
      setError('Error al cargar los pedidos. Inténtalo de nuevo.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (userType === 'master') {
      fetchOrders();
    }
  }, [userType]);

  // Filtered and sorted orders
  const filteredOrders = useMemo(() => {
    let filtered = orders.filter(order => {
      // Search by client name or pedido code
      const matchesSearch = searchTerm === '' ||
        order.nombreCliente.toLowerCase().includes(searchTerm.toLowerCase()) ||
        order.pedidoCode.toLowerCase().includes(searchTerm.toLowerCase());
  const matchesStatus = statusFilter === 'todos' || order.estado === statusFilter;
      const orderDate = new Date(order.fecha);
      const fromDate = dateFrom ? new Date(dateFrom) : null;
      const toDate = dateTo ? new Date(dateTo) : null;
      const matchesDate = (!fromDate || orderDate >= fromDate) && (!toDate || orderDate <= toDate);
      return matchesSearch && matchesStatus && matchesDate;
    });

    // Sort
    filtered.sort((a, b) => {
      let aVal = a[sortField];
      let bVal = b[sortField];
      if (sortField === 'fecha') {
        aVal = new Date(aVal);
        bVal = new Date(bVal);
      } else if (sortField === 'monto') {
        aVal = parseFloat(aVal);
        bVal = parseFloat(bVal);
      } else if (sortField === 'pedidoCode') {
        // Keep as string for sorting
      }
      if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
      if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [orders, searchTerm, statusFilter, dateFrom, dateTo, sortField, sortDirection]);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      const { data: dataupdated, error } = await supabase.rpc('update_pedido_status', {
        order_id: orderId,
        new_status: newStatus
      });
      if (error) throw error;

      // Update local state
      setOrders(prevOrders =>
        prevOrders.map(order =>
          order.id === orderId ? { ...order, estado: newStatus, estadoDisplay: capitalizarCadaPalabra(newStatus.replace(/_/g, ' ')) } : order
        )
      );
    } catch (err) {
      console.error('Error updating order status:', err);
      setError('Error al actualizar el estado del pedido.');
    }
  };

  const handleRefresh = () => {
    fetchOrders();
  };

  const formatDate = (dateStr) => {
    const date = new Date(dateStr);
    const options = {
      timeZone: 'UTC', // ¡Esta es la clave! Usa la zona horaria UTC.
      day: '2-digit',    // Formato DD
      month: '2-digit', // Formato MM
      year: 'numeric'   // Formato YYYY
    };
    return date.toLocaleDateString('es-ES', options); // DD/MM/YYYY
  };

  if (userType !== 'master') {
    return <div style={{ padding: '20px' }}>Acceso denegado. Solo usuarios master pueden acceder.</div>;
  }

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Panel de Administración - Pedidos</h1>

      {error && <div style={{ color: 'red', marginBottom: '10px' }}>{error}</div>}

      {/* Filters */}
      <div style={{ marginBottom: '20px', display: 'flex', flexWrap: 'wrap', gap: '10px', alignItems: 'center' }}>
        <input
          type="text"
          placeholder="Buscar por nombre del cliente o código del pedido"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px', minWidth: '200px' }}
        />
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
        >
          <option value="todos">Todos los estados</option>
          {estados.map(estado => (
            <option key={estado} value={normalizarEstado(estado)}>{estado}</option>
          ))}
        </select>
        <input
          type="date"
          placeholder="Fecha desde"
          value={dateFrom}
          onChange={(e) => setDateFrom(e.target.value)}
          style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
        />
        <input
          type="date"
          placeholder="Fecha hasta"
          value={dateTo}
          onChange={(e) => setDateTo(e.target.value)}
          style={{ padding: '8px', border: '1px solid #ccc', borderRadius: '4px' }}
        />
        <button
          onClick={handleRefresh}
          disabled={loading}
          style={{ padding: '8px 16px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: loading ? 'not-allowed' : 'pointer' }}
        >
          {loading ? 'Cargando...' : 'Refrescar'}
        </button>
      </div>

      {/* Table */}
      <div style={{ overflowX: 'auto' }}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '20px' }}>Cargando pedidos...</div>
        ) : (
          <table style={{ width: '100%', borderCollapse: 'collapse', border: '1px solid #ddd' }}>
          <thead>
            <tr style={{ backgroundColor: '#f2f2f2' }}>
              <th
                style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd', cursor: 'pointer' }}
                onClick={() => handleSort('pedidoCode')}
              >
                Código Pedido {sortField === 'pedidoCode' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th
                style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd', cursor: 'pointer' }}
                onClick={() => handleSort('nombreCliente')}
              >
                Nombre Cliente {sortField === 'nombreCliente' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th
                style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd', cursor: 'pointer' }}
                onClick={() => handleSort('fecha')}
              >
                Fecha {sortField === 'fecha' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th
                style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd', cursor: 'pointer' }}
                onClick={() => handleSort('estado')}
              >
                Estado {sortField === 'estado' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th
                style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd', cursor: 'pointer' }}
                onClick={() => handleSort('monto')}
              >
                Monto {sortField === 'monto' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th style={{ padding: '12px', textAlign: 'left', border: '1px solid #ddd' }}>Acción</th>
            </tr>
          </thead>
          <tbody>
            {filteredOrders.length === 0 ? (
              <tr>
                <td colSpan="6" style={{ padding: '12px', textAlign: 'center', border: '1px solid #ddd' }}>
                  No hay pedidos que coincidan con los filtros.
                </td>
              </tr>
            ) : (
              filteredOrders.map(order => (
                <tr key={order.id} style={{ border: '1px solid #ddd' }}>
                  <td style={{ padding: '12px', border: '1px solid #ddd' }}>{order.pedidoCode}</td>
                  <td style={{ padding: '12px', border: '1px solid #ddd' }}>{order.nombreCliente}</td>
                  <td style={{ padding: '12px', border: '1px solid #ddd' }}>{formatDate(order.fecha)}</td>
                  <td style={{ padding: '12px', border: '1px solid #ddd' }}>{order.estadoDisplay}</td>
                  <td style={{ padding: '12px', border: '1px solid #ddd' }}>${order.monto.toFixed(2)}</td>
                  <td style={{ padding: '12px', border: '1px solid #ddd' }}>
                    <select
                      value={order.estado}
                      onChange={(e) => handleStatusChange(order.id, e.target.value)}
                      style={{ padding: '4px', border: '1px solid #ccc', borderRadius: '4px' }}
                    >
                      {estados.map(estado => (
                        <option key={estado} value={normalizarEstado(estado)}>{estado}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        )}
      </div>
    </div>
  );
};

export default OrderDashboard;