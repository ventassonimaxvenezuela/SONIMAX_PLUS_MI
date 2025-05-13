import React from 'react';

const ImageModal = ({ isOpen, imageSrc, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-4 max-w-lg w-full">
        <button onClick={onClose} className="absolute top-50 right-50 text-gray-500 hover:text-gray-600 text-3xl font-bold">
          &times;
        </button>
        <img src={imageSrc} alt="Product" className="w-full h-auto rounded-md" />
      </div>
    </div>
  );
};

export default ImageModal;