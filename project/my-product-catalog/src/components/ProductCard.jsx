import React from 'react';
import { ShoppingBag } from 'lucide-react';

const ProductCard = ({ product, onOrder, onAddToCart }) => {
  return (
    <div className="border rounded-lg p-4 bg-white shadow-md">
      <h2 className="text-lg font-semibold">{product.name}</h2>
      <p className="text-gray-600">${product.price.toFixed(2)}</p>
      <button
        onClick={onAddToCart}
        className="mt-2 w-full bg-emerald-600 text-white py-2 rounded-md hover:bg-emerald-700"
      >
        <ShoppingBag className="inline w-4 h-4 mr-1" />
        Agregar al carrito
      </button>
      <button
        onClick={() => onOrder(product)}
        className="mt-2 w-full border border-gray-300 py-2 rounded-md hover:bg-gray-100"
      >
        Ver detalles
      </button>
    </div>
  );
};

export default ProductCard;