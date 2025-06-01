import React, { useState } from 'react';

const CategoryFilter = ({ categories, selectedCategory, onSelectCategory, onViewChange, view }) => {
  const [catMenuOpen, setCatMenuOpen] = useState(false);

  return (
    <nav className="mb-6 flex flex-wrap gap-2 items-center justify-between bg-white rounded-md shadow px-2 py-2">
      <div className="flex gap-2 items-center relative">
        <div
          className="relative"
          onMouseEnter={() => setCatMenuOpen(true)}
          onMouseLeave={() => setCatMenuOpen(false)}
        >
          <button
            className="px-4 py-2 rounded-md font-semibold whitespace-nowrap bg-gray-100 text-gray-700 hover:bg-gray-200 flex items-center gap-2"
            type="button"
          >
            Productos <span className="ml-1">▼</span>
          </button>
          {catMenuOpen && (
            <ul className="absolute left-0 mt-2 w-48 bg-white border border-gray-300 rounded-md shadow-lg z-20">
              <li>
                <button
                  className={`w-full text-left px-4 py-2 hover:bg-red-100 ${selectedCategory === 'all' ? 'bg-red-600 text-white' : ''}`}
                  onClick={() => { onSelectCategory('all'); setCatMenuOpen(false); }}
                >
                  TODAS
                </button>
              </li>
              {categories.map(category => (
                <li key={category.id}>
                  <button
                    className={`w-full text-left px-4 py-2 hover:bg-red-100 ${selectedCategory === category.id ? 'bg-red-600 text-white' : ''}`}
                    onClick={() => { onSelectCategory(category.id); setCatMenuOpen(false); }}
                  >
                    {category.nombre}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      <div className="flex gap-2 items-center">
        <button
          className={`px-4 py-2 rounded-md font-semibold whitespace-nowrap ${view === 'recentlySold' ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-blue-100'}`}
          onClick={() => onViewChange('recentlySold')}
        >
          Más recientes
        </button>
        <button
          className={`px-4 py-2 rounded-md font-semibold whitespace-nowrap ${view === 'bestSellers' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-green-100'}`}
          onClick={() => onViewChange('bestSellers')}
        >
          Más buscados
        </button>
      </div>
    </nav>
  );
};

export default CategoryFilter;