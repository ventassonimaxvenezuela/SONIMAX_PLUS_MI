import React from 'react';
import { Trash2, Plus, Minus } from 'lucide-react';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const placeholder = '/assets/images/placeholder.svg';
  const imgSrc = item.imagenes[0].url || placeholder;

  return (
    <div className="flex items-center gap-4 py-4 border-b">
      <img 
        src={imgSrc} 
        alt={item.name}
        onError={(e) => { e.target.onerror = null; e.target.src = placeholder; }}
        className="w-20 h-20 object-cover rounded-md"
      />
      <div className="flex-1">
        <h3 className="font-medium">{item.nombre}</h3>
        <p className="text-gray-600">${item.preciodetal}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={() => onUpdateQuantity(item.id, item.quantity - 1)}
          disabled={item.quantity <= 1}
          className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
        >
          <Minus className="w-4 h-4" />
        </button>
        <span className="w-8 text-center">{item.quantity}</span>
        <button
          onClick={() => onUpdateQuantity(item.id, item.quantity + 1)}
          className="p-1 hover:bg-gray-100 rounded"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <button
        onClick={() => onRemove(item.id)}
        className="p-2 text-red-500 hover:bg-red-50 rounded-full"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  );
}

export default CartItem;