import React, { useState, useEffect } from 'react';
import { Trash2, Plus, Minus } from 'lucide-react';

const CartItem = ({ item, onUpdateQuantity, onRemove }) => {
  const placeholder = '/assets/images/placeholder.svg';
  const imgSrc = (item.imagenes && item.imagenes[0] && item.imagenes[0].url) ? item.imagenes[0].url : placeholder;

  // local input state to allow user typing without immediately updating parent
  const [inputValue, setInputValue] = useState(String(item.quantity || 1));

  // Keep local input in sync when parent updates quantity
  useEffect(() => {
    setInputValue(String(item.quantity || 1));
  }, [item.quantity]);

  const confirmQuantity = (valueStr) => {
    // empty -> revert to current
    if (!valueStr || valueStr.trim() === '') {
      setInputValue(String(item.quantity || 1));
      return;
    }
    // remove non-digits just in case
    const cleaned = valueStr.replace(/[^0-9]/g, '');
    const parsed = parseInt(cleaned, 10);
    if (isNaN(parsed) || parsed <= 0) {
      // invalid -> revert
      setInputValue(String(item.quantity || 1));
      return;
    }
    if (parsed !== item.quantity) {
      onUpdateQuantity(item.id, parsed);
    }
    setInputValue(String(parsed));
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    // allow only digits in the input
    if (/^\d*$/.test(val)) {
      setInputValue(val);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      confirmQuantity(inputValue);
    }
  };

  const dec = () => {
    const newQty = Math.max(1, (item.quantity || 1) - 1);
    if (newQty !== item.quantity) onUpdateQuantity(item.id, newQty);
  };

  const inc = () => {
    const newQty = (item.quantity || 1) + 1;
    onUpdateQuantity(item.id, newQty);
  };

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
        <p className="text-gray-600">${item.price}</p>
      </div>
      <div className="flex items-center gap-2">
        <button
          onClick={dec}
          disabled={(item.quantity || 1) <= 1}
          className="p-1 hover:bg-gray-100 rounded disabled:opacity-50"
          aria-label="Disminuir cantidad"
        >
          <Minus className="w-4 h-4" />
        </button>

        <input
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          className="w-16 text-center border rounded px-2 py-1"
          value={inputValue}
          onChange={handleInputChange}
          onBlur={() => confirmQuantity(inputValue)}
          onKeyDown={handleKeyDown}
          aria-label="Cantidad"
        />

        <button
          onClick={inc}
          className="p-1 hover:bg-gray-100 rounded"
          aria-label="Aumentar cantidad"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>
      <button
        onClick={() => onRemove(item.id)}
        className="p-2 text-red-500 hover:bg-red-50 rounded-full"
        aria-label="Eliminar artículo"
      >
        <Trash2 className="w-5 h-5" />
      </button>
    </div>
  );
}

export default CartItem;