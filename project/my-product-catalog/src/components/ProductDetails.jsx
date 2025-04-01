import React from 'react';
import { supabase } from '../lib/supabase';

const ProductDetails = ({ product, onAddToCart }) => {
  const handleAddToCart = async () => {
    if (!product) return;

    try {
      const { data: existingItem } = await supabase
        .from('cart_items')
        .select('quantity')
        .eq('user_id', supabase.auth.user().id)
        .eq('product_id', product.id)
        .single();

      if (existingItem) {
        const { error } = await supabase
          .from('cart_items')
          .update({ quantity: existingItem.quantity + 1 })
          .eq('user_id', supabase.auth.user().id)
          .eq('product_id', product.id);

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('cart_items')
          .insert({
            user_id: supabase.auth.user().id,
            product_id: product.id,
            quantity: 1
          });

        if (error) throw error;
      }

      onAddToCart();
    } catch (error) {
      console.error('Error adding to cart:', error);
    }
  };

  return (
    <div className="p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-2xl font-bold mb-2">{product.name}</h2>
      <p className="text-gray-700 mb-4">{product.description}</p>
      <p className="text-lg font-semibold mb-4">${product.price.toFixed(2)}</p>
      <button
        onClick={handleAddToCart}
        className="bg-emerald-600 text-white py-2 px-4 rounded-md hover:bg-emerald-700"
      >
        Add to Cart
      </button>
    </div>
  );
};

export default ProductDetails;