import React, { useEffect } from 'react';

const setMetaTag = (nameOrProperty, value, isProperty = false) => {
  if (!value) return null;
  const selector = isProperty ? `meta[property='${nameOrProperty}']` : `meta[name='${nameOrProperty}']`;
  let el = document.querySelector(selector);
  if (!el) {
    el = document.createElement('meta');
    if (isProperty) el.setAttribute('property', nameOrProperty);
    else el.setAttribute('name', nameOrProperty);
    document.head.appendChild(el);
  }
  el.setAttribute('content', value);
  return el;
};

const ProductDetails = ({ product, onAddToCart, onClose }) => {
  useEffect(() => {
    if (!product) return;
    const prevTitle = document.title;
    document.title = `${product.nombre} — SONIMAX`;

    const desc = product.descripcion ? product.descripcion.substring(0, 150) : '';

    const metaDescription = setMetaTag('description', desc);
    const ogTitle = setMetaTag('og:title', `${product.nombre} — SONIMAX`, true);
    const ogDesc = setMetaTag('og:description', desc, true);
    const ogImage = setMetaTag('og:image', product.imagenes?.[0]?.url || '/assets/images/og-default.png', true);

    return () => {
      document.title = prevTitle;
      // leave meta tags present but don't try to fully restore originals
    };
  }, [product]);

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