import React from 'react';

const ProductDetails = ({ product, onAddToCart, onClose }) => {
  if (!product) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-lg w-full">
        <button onClick={onClose} className="absolute top-2 right-2 text-gray-500 hover:text-gray-800">
          &times;
        </button>
        <h2 className="text-xl font-semibold mb-4">{product.nombre}</h2>
        <img src={product.imagenes[0]?.url} alt={product.nombre} className="w-full h-auto mb-4 rounded-md" />
        <p className="text-gray-700 mb-4">{product.descripcion}</p>
        <p className="text-lg font-bold mb-4">${product.preciodetal}</p>
        <button
          onClick={() => onAddToCart(product)}
          className="w-full bg-red-600 text-white py-2 rounded-md hover:bg-red-700"
        >
          Agregar al carrito
        </button>
      </div>
    </div>
  );
};

export default ProductDetails;