import React from 'react';

const Cart = ({ isOpen, onClose, items, onUpdateQuantity, onRemove, onCheckout }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full">
        <h2 className="text-lg font-semibold mb-4">Tu Carrito</h2>
        {items.length === 0 ? (
          <p className="text-gray-500">Tu carrito está vacío.</p>
        ) : (
          <div>
            <ul className="space-y-4">
              {items.map(item => (
                <li key={item.id} className="flex justify-between items-center">
                  <div>
                    <h3 className="font-semibold">{item.name}</h3>
                    <p>${item.price.toFixed(2)} x {item.quantity}</p>
                  </div>
                  <div className="flex items-center">
                    <button onClick={() => onUpdateQuantity(item.id, item.quantity - 1)} className="px-2 py-1 bg-gray-200 rounded-md">-</button>
                    <span className="mx-2">{item.quantity}</span>
                    <button onClick={() => onUpdateQuantity(item.id, item.quantity + 1)} className="px-2 py-1 bg-gray-200 rounded-md">+</button>
                    <button onClick={() => onRemove(item.id)} className="ml-2 text-red-500">Eliminar</button>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-4">
              <button onClick={onCheckout} className="w-full bg-emerald-600 text-white py-2 rounded-md hover:bg-emerald-700">Proceder al Pago</button>
            </div>
          </div>
        )}
        <button onClick={onClose} className="mt-4 w-full border border-gray-300 py-2 rounded-md hover:bg-gray-100">Cerrar</button>
      </div>
    </div>
  );
};

export default Cart;