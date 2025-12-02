import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';

interface Product {
  name: string;
  sku_id: string;
  match_type: string;
  confidence: number;
}

interface InputWithCameraProps {
  value: string;
  onInvInputChange: (invInputStr:string,existingProdSelection:boolean)=> void;
  placeholder: string;
  className?: string;
  showAutocomplete?: boolean;
  existingProdSelected?: boolean
}

const InputWithCamera: React.FC<InputWithCameraProps> = ({
  value,
  onInvInputChange,
  placeholder,
  className,
  existingProdSelected
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
  const [suggestions, setSuggestions] = useState<Product[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [showImageOptions, setShowImageOptions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const popupRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popupRef.current && !popupRef.current.contains(event.target as Node)) {
        setShowImageOptions(false);
      }
    };

    if (showImageOptions) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showImageOptions]);

  useEffect(() => {
    const searchProducts = async () => {
      try {
        const response = await fetch(`${import.meta.env.VITE_API_URL}/search-products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ query: value }),
        });
        const data = await response.json();
        setSuggestions(data.products || []);
        setShowSuggestions(true);
      } catch (error) {
        console.error('Error searching products:', error);
      }
    };
    if(value.length>2)
      searchProducts()
    else{
      setShowSuggestions(false);
    setSuggestions([]);
    }
  }, [value]);

  const handleImageUpload = async (file: File) => {
    if (!file) return;

    setIsProcessing(true);
    setShowImageOptions(false);
    
    try {
      console.log('📤 Uploading image:', file.name);
      
      const formData = new FormData();
      formData.append('file', file);
      formData.append('store_id', 'WH001');
      formData.append('action', 'search');

      const response = await fetch(`${import.meta.env.VITE_API_URL}/process-image`, {
        method: 'POST',
        body: formData,
      });

      if (response.ok) {
        const data = await response.json();
        console.log('✅ Image processing response:', data);
        
        const productName = data.extracted_name || data.product_name;
        
        if (productName && productName !== "Could not extract product name") {
          onInvInputChange(productName,true);
          setShowSuggestions(false);
          
          // Show success message if available
          if (data.message) {
            console.log('ℹ️ OCR Message:', data.message);
          }
        } else {
          // Handle OCR failure case
          console.warn('⚠️ OCR failed:', data.message || 'Could not extract product name');
          
          // If there are fallback products, show them as suggestions
          if (data.products && data.products.length > 0) {
            setSuggestions(data.products);
            setShowSuggestions(true);
            onInvInputChange('',false); // Clear input so user can see suggestions
          } else {
            // Show user-friendly error
            alert('Could not extract product name from the image. Please try typing the product name or take a clearer photo.');
          }
        }
      } else {
        const errorData = await response.json().catch(() => ({ detail: 'Unknown error' }));
        console.error('❌ Image processing failed:', errorData);
        alert(`Failed to process image: ${errorData.detail || 'Please try again with a clearer image'}`);
      }
    } catch (error) {
      console.error('❌ Error processing image:', error);
      alert('Failed to process image. Please check your connection and try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleImageUpload(file);
  };

  const handleCameraCapture = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) handleImageUpload(file);
  };

  const handleCameraClick = () => {
    setShowImageOptions(!showImageOptions);
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleCameraCaptureClick = () => {
    cameraInputRef.current?.click();
  };

  const selectProduct = (product: Product) => {
    onInvInputChange(product.name,true);
    setShowSuggestions(false);
    setSuggestions([]);
  };

  return (
    <div className="relative w-full">
      <Input
        ref={inputRef}
        value={value}
        onChange={(e) => onInvInputChange(e.target.value,false)}
        placeholder={placeholder}
        className={`${className} pr-12 min-h-[44px] text-base`}
      />
      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={handleCameraClick}
        disabled={isProcessing}
        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-10 w-10 p-0 hover:bg-gray-100 rounded-full border border-gray-200"
        title="Upload or capture image"
      >
        <Camera className="h-5 w-5 text-gray-600" />
      </Button>

      {/* Image Options Popup */}
      {showImageOptions && (
        <div 
          ref={popupRef}
          className="absolute right-0 top-12 bg-white border border-gray-200 rounded-lg shadow-lg z-50 p-2 min-w-[180px]"
        >
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Add Image</span>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setShowImageOptions(false)}
              className="h-6 w-6 p-0"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleUploadClick}
              className="w-full justify-start"
              disabled={isProcessing}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload Image
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleCameraCaptureClick}
              className="w-full justify-start"
              disabled={isProcessing}
            >
              <Camera className="h-4 w-4 mr-2" />
              Take Photo
            </Button>
          </div>
          {isProcessing && (
            <div className="text-xs text-center text-gray-500 mt-2">
              Processing image...
            </div>
          )}
        </div>
      )}
      
      {/* Autocomplete Dropdown */}
      {!existingProdSelected && showSuggestions && suggestions.length > 0 && (
        <div className="absolute z-50 w-full bg-white border border-gray-200 rounded-lg shadow-lg mt-1 max-h-60 overflow-y-auto">
          {suggestions.map((product, index) => (
            <div
              key={index}
              className="px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-100 last:border-b-0 transition-colors"
              onClick={() => {
                selectProduct(product)}}
            >
              <div className="font-medium text-sm text-gray-900 truncate mb-1">
                {product.name}
              </div>
              <div className="text-xs text-gray-500">
                SKU: {product.sku_id}
              </div>
            </div>
          ))}
        </div>
      )}
      
      {/* File Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileUpload}
        className="hidden"
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        onChange={handleCameraCapture}
        className="hidden"
        capture="environment"
      />
    </div>
  );
};

export default InputWithCamera;
