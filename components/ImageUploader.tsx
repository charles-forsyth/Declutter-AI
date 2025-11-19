import React, { useRef, useState } from 'react';
import { Upload, Image as ImageIcon, X } from 'lucide-react';
import Button from './Button';

interface ImageUploaderProps {
  onImageSelected: (file: File) => void;
  selectedImage: string | null;
  onClear: () => void;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageSelected, selectedImage, onClear }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      onImageSelected(file);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type.startsWith('image/')) {
      onImageSelected(file);
    }
  };

  if (selectedImage) {
    return (
      <div className="relative group rounded-xl overflow-hidden shadow-md border border-slate-200 bg-white">
        <img 
          src={selectedImage} 
          alt="Room to organize" 
          className="w-full h-64 md:h-96 object-cover"
        />
        <div className="absolute top-2 right-2">
          <button 
            onClick={onClear}
            className="p-1 bg-white/90 text-slate-700 rounded-full hover:bg-red-50 hover:text-red-600 transition-colors shadow-sm backdrop-blur-sm"
            title="Remove image"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </div>
    );
  }

  return (
    <div 
      className={`
        relative border-2 border-dashed rounded-xl p-8 md:p-12 text-center transition-all duration-200 ease-in-out
        flex flex-col items-center justify-center min-h-[300px]
        ${isDragging 
          ? 'border-teal-500 bg-teal-50 scale-[1.01]' 
          : 'border-slate-300 bg-white hover:border-teal-400 hover:bg-slate-50'
        }
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input 
        type="file" 
        ref={fileInputRef}
        onChange={handleFileChange}
        accept="image/*"
        className="hidden"
      />
      
      <div className="w-16 h-16 bg-teal-100 text-teal-600 rounded-full flex items-center justify-center mb-4">
        <Upload className="w-8 h-8" />
      </div>
      
      <h3 className="text-lg font-semibold text-slate-800 mb-2">
        Upload a photo of your room
      </h3>
      <p className="text-slate-500 mb-6 max-w-xs mx-auto">
        Drag and drop your image here, or click to browse files.
      </p>
      
      <Button onClick={() => fileInputRef.current?.click()}>
        <ImageIcon className="w-4 h-4 mr-2" />
        Select Photo
      </Button>
    </div>
  );
};

export default ImageUploader;
