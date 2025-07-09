import React, { useState } from 'react';
import { Menu } from 'lucide-react';

const CategoryFilter = ({ categories, selectedCategory, onSelectCategory, onViewChange, view }) => {
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className="flex flex-wrap gap-2 items-center justify-between bg-stone-800 rounded-md shadow px-2 py-2 relative fixed ">
      {/* Desktop nav */}
      <div className="hidden md:flex gap-2 items-center relative w-full">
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
            <ul className="absolute left-0 -mt-2 w-48 bg-white border border-gray-300 rounded-md shadow-lg z-20 fixed overflow-y-auto">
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
        <button
          className={`px-2 py-2 rounded-md font-semibold whitespace-nowrap bg-stone-800 text-emerald-500 hover:bg-stone-700 ${view === 'recentlySold' ? 'underline' : ''}`}
          onClick={() => onViewChange('recentlySold')}
        >
          Más recientes
        </button>
        <button
          className={`px-2 py-2 rounded-md font-semibold whitespace-nowrap bg-stone-800 text-emerald-500 hover:bg-stone-700 ${view === 'bestSellers' ? 'underline' : ''}`}
          onClick={() => onViewChange('bestSellers')}
        >
          Más buscados
        </button>
      </div>
      {/* Mobile nav: hamburguesa */}
      <div className="flex md:hidden w-full justify-between items-center">
        <button
          className="p-2 text-emerald-500 focus:outline-none"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          aria-label="Abrir menú"
        >
          <Menu className="w-7 h-7" />
        </button>
        {/* Overlay y menú lateral */}
        {mobileMenuOpen && (
          <div className="fixed inset-0 z-40">
            <div className="absolute inset-0 bg-black opacity-40" onClick={() => setMobileMenuOpen(false)}></div>
            <div className="absolute top-0 left-0 w-64 bg-stone-800 h-full shadow-lg z-50 p-4 flex flex-col gap-2 animate-slide-in">
              <button
                className="text-right text-emerald-500 mb-4 ml-auto"
                onClick={() => setMobileMenuOpen(false)}
              >
                ×
              </button>
              <div className="mb-2">
                <button
                  className="w-full text-left px-4 py-2 rounded-md font-semibold bg-stone-800 text-emerald-500 hover:bg-stone-700"
                  onClick={() => { onSelectCategory('all'); setMobileMenuOpen(false); }}
                >
                  TODAS
                </button>
                {categories.map(category => (
                  <button
                    key={category.id}
                    className="w-full text-left px-4 py-2 rounded-md font-semibold bg-stone-800 text-emerald-500 hover:bg-stone-700"
                    onClick={() => { onSelectCategory(category.id); setMobileMenuOpen(false); }}
                  >
                    {category.nombre}
                  </button>
                ))}
              </div>
              <button
                className={`w-full text-left px-4 py-2 rounded-md font-semibold bg-stone-800 text-emerald-500 hover:bg-stone-700 ${view === 'recentlySold' ? 'underline' : ''}`}
                onClick={() => { onViewChange('recentlySold'); setMobileMenuOpen(false); }}
              >
                Más recientes
              </button>
              <button
                className={`w-full text-left px-4 py-2 rounded-md font-semibold bg-stone-800 text-emerald-500 hover:bg-stone-700 ${view === 'bestSellers' ? 'underline' : ''}`}
                onClick={() => { onViewChange('bestSellers'); setMobileMenuOpen(false); }}
              >
                Más buscados
              </button>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default CategoryFilter;