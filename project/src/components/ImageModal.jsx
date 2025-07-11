import React from 'react';
import { X } from 'lucide-react';

const ImageModal = ({ isOpen, imageSrc, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-4 max-w-lg w-full">
        <button onClick={onClose} 
        className="absolute top-50 right-50 text-gray-500 hover:text-gray-800 text-3xl font-bold  hover:bg-gray-400 bg-gray-200 rounded-full p-2">
          <X className="w-5 h-5"/>
        </button>
        <img src={imageSrc} alt="Product" className="w-full h-auto rounded-md" />
      </div>
    </div>
  );
};

export default ImageModal;