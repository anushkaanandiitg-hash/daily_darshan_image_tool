import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Download, Share, ArrowLeft } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import type { DarshanData } from './DarshanUpload';

interface DarshanPreviewProps {
  darshan: DarshanData;
  onBack: () => void;
  onDownload?: () => void;
  onShare?: () => void;
  onImageClick?: (imageUrl: string, templeName: string) => void;
}

export function DarshanPreview({ darshan, onBack, onDownload, onShare, onImageClick }: DarshanPreviewProps) {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = darshan.processedImage;
    link.download = `${darshan.templeName}_darshan_${new Date().toISOString().split('T')[0]}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    onDownload?.();
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        // Convert data URL to blob for sharing
        const response = await fetch(darshan.processedImage);
        const blob = await response.blob();
        const file = new File([blob], `${darshan.templeName}_darshan.jpg`, { type: 'image/jpeg' });
        
        await navigator.share({
          title: `${darshan.templeName} - Daily Darshan`,
          text: `Daily Darshan from ${darshan.templeName}`,
          files: [file],
        });
      } catch (error) {
        console.log('Error sharing:', error);
        // Fallback to download if sharing fails
        handleDownload();
      }
    } else {
      // Fallback for browsers that don't support Web Share API
      handleDownload();
    }
    onShare?.();
  };

  const handleImageClick = () => {
    onImageClick?.(darshan.processedImage, darshan.templeName);
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-4 sm:space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={onBack}
          className="flex items-center gap-2 h-10"
          size="sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back</span>
        </Button>
        <h1 className="text-lg sm:text-2xl font-semibold">Darshan Preview</h1>
      </div>

      <div className="space-y-4 lg:grid lg:grid-cols-3 lg:gap-6 lg:space-y-0">
        {/* Main Preview */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base sm:text-lg">Final Darshan Image</CardTitle>
            </CardHeader>
            <CardContent>
              <div 
                className="aspect-video bg-gray-100 rounded-lg overflow-hidden cursor-pointer hover:opacity-90 transition-opacity"
                onClick={handleImageClick}
              >
                <ImageWithFallback
                  src={darshan.processedImage}
                  alt={`${darshan.templeName} darshan preview`}
                  className="w-full h-full object-cover"
                />
              </div>
              <p className="text-xs text-gray-500 text-center mt-2">Click image to view fullscreen</p>
            </CardContent>
          </Card>
        </div>

        {/* Details Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base sm:text-lg">Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Temple Name
                </label>
                <p className="text-base sm:text-lg">{darshan.templeName}</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Upload Time
                </label>
                <p className="text-sm text-gray-600">
                  {darshan.uploadTime.toLocaleString('en-IN', {
                    day: 'numeric',
                    month: 'long',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Image Specifications
                </label>
                <div className="text-sm text-gray-600 space-y-1">
                  <p>Aspect Ratio: 360:654</p>
                  <p>Resolution: 360x654px</p>
                  <p>Format: JPEG</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-4">
              <CardTitle className="text-base sm:text-lg">Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={handleDownload}
                className="w-full flex items-center gap-2 h-12"
              >
                <Download className="h-4 w-4" />
                Download Image
              </Button>
              
              <Button
                variant="outline"
                onClick={handleShare}
                className="w-full flex items-center gap-2 h-12"
              >
                <Share className="h-4 w-4" />
                Share Image
              </Button>
            </CardContent>
          </Card>

          {/* Original Image Thumbnail - Hidden on mobile to save space */}
          <Card className="hidden sm:block">
            <CardHeader className="pb-4">
              <CardTitle className="text-base sm:text-lg">Original Image</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden">
                <ImageWithFallback
                  src={darshan.rawImage}
                  alt="Original uploaded image"
                  className="w-full h-full object-cover"
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}