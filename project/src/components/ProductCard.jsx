import { useState } from 'react';
import { Star, Clock, ShoppingCart, ShoppingBag } from 'lucide-react';


const ProductCard = ({ product, onOrder, onAddToCart, onImageClick, user, userType }) => {
  var visible = false;
  const [adding, setAdding] = useState(false);
  

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden transition-transform hover:scale-105">

      <img
        src={product.imagenes[0]?.url}
        alt={product.nombre}
        className="w-full h-auto object-contain cursor-pointer"
        onClick={onImageClick}
      />
      <div className="p-4">
        <div className="flex justify-between items-start mb-2">
          <h3 className="text-lg font-semibold">{product.nombre}</h3>
          <div className="flex gap-2">
            {product.bestSeller && (
              <Star className="w-5 h-5 text-yellow-500" />
            )}
            {product.recentlySold && (
              <Clock className="w-5 h-5 text-blue-500" />
            )}
          </div>
        </div>
        <p className="text-gray-600 text-sm mb-2">{product.description}</p>
        {user ? (
          <>
            <p className='text-base font-semibold text-gray-700'>Precio Detal: <span className="text-lg font-bold text-gray-900">${Number(product.preciodetal).toFixed(2)}</span></p>
            {(userType === 'master' || userType === 'mayorista') && (
              <p className='text-base font-semibold text-gray-700'>Precio Mayor: <span className="text-lg font-bold text-gray-900">${Number(product.preciomayor).toFixed(2)}</span></p>
            )}
            {userType === 'master' && (
              <p className='text-base font-semibold text-gray-700'>Cantidad/Existencia: <span className="text-lg font-bold text-gray-900">{Number(product.cantidad).toFixed(2)}</span></p>
            )}
          </>
        ) : (
          <div className="mb-2">
            <p className="text-gray-500 text-sm italic">Registrate para ver los precios</p>
          </div>
        )}
        <div className="mt-3 grid grid-cols-2 gap-2">
          {userType !== 'master' && (
            <>
            {visible && (
              <button
                onClick={() => onOrder(product)}
                className="flex items-center justify-center gap-2 bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
              >
                <ShoppingCart className="w-5 h-5" />
                Comprar
              </button>
            )}
              <button
                onClick={() => {
                  setAdding(true);
                  try { onAddToCart(product); } finally {
                    setTimeout(() => setAdding(false), 180);
                  }
                }}
                className={"flex items-center justify-center gap-2 border border-gray-200 bg-green-500 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors " + (adding ? 'animate-press' : '')}
              >
                <ShoppingBag className="w-5 h-5" />
                Añadir
              </button>
            </>
          )}
        </div>
      </div>
      
    </div>
  );
};

export default ProductCard;