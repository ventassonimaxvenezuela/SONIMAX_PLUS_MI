import React, { useState } from 'react';

const CategoryFilter = ({ categories, selectedCategory, onSelectCategory, onViewChange, view }) => {
  const [catMenuOpen, setCatMenuOpen] = useState(false);

  return (
    <nav className="mb-6 flex flex-wrap gap-2 items-center justify-between bg-stone-800 rounded-md shadow px-2 py-2">
      <div className="flex gap-2 items-center relative">
        <div
          className="relative"
          onMouseEnter={() => setCatMenuOpen(true)}
          onMouseLeave={() => setCatMenuOpen(false)}
        >
          <button
            className="px-2 py-2 rounded-md font-semibold whitespace-nowrap bg-stone-800 text-emerald-500 hover:bg-stone-700 flex items-center gap-2"
            type="button"
          >
            Productos <span className="ml-1">▼</span>
          </button>
          {catMenuOpen && (
            <ul className="absolute left-0 mt-2 w-48 bg-white border border-gray-300 rounded-md shadow-lg z-20">
              <li>
                <button
                  className={`w-full text-left px-4 py-2 hover:bg-green-100 ${selectedCategory === 'all' ? 'bg-green-600 text-white' : ''}`}
                  onClick={() => { onSelectCategory('all'); setCatMenuOpen(false); }}
                >
                  TODAS
                </button>
              </li>
              {categories.map(category => (
                <li key={category.id}>
                  <button
                    className={`w-full text-left px-4 py-2 hover:bg-green-100 ${selectedCategory === category.id ? 'bg-green-600 text-white' : ''}`}
                    onClick={() => { onSelectCategory(category.id); setCatMenuOpen(false); }}
                  >
                    {category.nombre}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
        {/* Botones al lado del menú Productos */}
        <button
          className={`px-4 py-2 rounded-md font-semibold whitespace-nowrap bg-stone-800 text-emerald-500 hover:bg-stone-700 ${view === 'recentlySold' ? 'underline' : ''}`}
          onClick={() => onViewChange('recentlySold')}
        >
          Más recientes
        </button>
        <button
          className={`px-4 py-2 rounded-md font-semibold whitespace-nowrap bg-stone-800 text-emerald-500 hover:bg-stone-700 ${view === 'bestSellers' ? 'underline' : ''}`}
          onClick={() => onViewChange('bestSellers')}
        >
          Más buscados
        </button>
      </div>
    </nav>
  );
};

export default CategoryFilter;