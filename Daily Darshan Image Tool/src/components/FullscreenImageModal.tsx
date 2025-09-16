import React from 'react';
import { Button } from './ui/button';
import { X, Download, Share } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';

interface FullscreenImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageUrl: string;
  imageName: string;
  onDownload?: () => void;
  onShare?: () => void;
}

export function FullscreenImageModal({ 
  isOpen, 
  onClose, 
  imageUrl, 
  imageName, 
  onDownload, 
  onShare 
}: FullscreenImageModalProps) {
  if (!isOpen) return null;

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = `${imageName}_darshan_${new Date().toISOString().split('T')[0]}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onDownload?.();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        const response = await fetch(imageUrl);
        const blob = await response.blob();
        const file = new File([blob], `${imageName}_darshan.jpg`, { type: 'image/jpeg' });
        
        await navigator.share({
          title: `${imageName} - Daily Darshan`,
          text: `Daily Darshan from ${imageName}`,
          files: [file],
        });
      } catch (error) {
        console.log('Error sharing:', error);
        handleDownload();
      }
    } else {
      handleDownload();
    }
    onShare?.();
  };

  const handleBackdropClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4"
      onClick={handleBackdropClick}
    >
      {/* Close Button */}
      <Button
        variant="ghost"
        size="sm"
        onClick={onClose}
        className="absolute top-4 right-4 text-white hover:bg-white/20 z-10"
      >
        <X className="h-6 w-6" />
      </Button>

      {/* Header with temple info */}
      <div className="absolute top-4 left-1/2 transform -translate-x-1/2 z-10 text-center">
        <div className="bg-black/50 backdrop-blur-sm rounded-lg px-4 py-2">
          <h3 className="text-white font-medium">Daily Darshan: {imageName}</h3>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="absolute top-4 left-4 flex gap-2 z-10">
        <Button
          variant="ghost"
          size="sm"
          onClick={handleDownload}
          className="text-white hover:bg-white/20"
        >
          <Download className="h-4 w-4 mr-2" />
          <span className="hidden sm:inline">Download</span>
        </Button>
      </div>

      {/* Image Container */}
      <div className="max-w-full max-h-full flex items-center justify-center">
        <div className="relative">
          {/* For portrait images (360x654), we want to show them in their natural aspect ratio */}
          <div className="max-w-sm max-h-[80vh] sm:max-w-md sm:max-h-[90vh]">
            <ImageWithFallback
              src={imageUrl}
              alt={`${imageName} darshan fullscreen`}
              className="w-full h-full object-contain rounded-lg shadow-lg"
            />
          </div>
        </div>
      </div>

      {/* Mobile tap hint */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 text-white/60 text-sm sm:hidden">
        Tap outside to close
      </div>
    </div>
  );
}