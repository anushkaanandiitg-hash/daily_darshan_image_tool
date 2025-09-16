import React, { useState, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Upload, Eye, ArrowLeft, Camera } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import smartcrop from 'smartcrop';

interface DarshanUploadProps {
  onSubmit: (darshan: DarshanData) => void;
  onCancel: () => void;
  initialData?: DarshanData | null;
  onImageClick?: (imageUrl: string, templeName: string) => void;
}

export interface DarshanData {
  id: string;
  templeName: string;
  position: string;
  rawImage: string;
  processedImage: string;
  uploadTime: Date;
  priority: number;
}

const TEMPLES = [
  'Vaishno Devi',
  'Tirupati Balaji',
  'Golden Temple',
  'Jagannath Puri',
  'Kedarnath',
  'Badrinath',
  'Somnath',
  'Shirdi Sai Baba'
];

export function DarshanUpload({ onSubmit, onCancel, initialData, onImageClick }: DarshanUploadProps) {
  const [templeName, setTempleName] = useState(initialData?.templeName || '');
  const [position, setPosition] = useState(initialData?.position || '');
  const [rawImage, setRawImage] = useState<string | null>(initialData?.rawImage || null);
  const [processedImage, setProcessedImage] = useState<string | null>(initialData?.processedImage || null);
  const [isProcessing, setIsProcessing] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Static carpet image path under public/
  const CARPET_URL = '/carpet.png';

  const handleImageUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target?.result as string;
        setRawImage(imageUrl);
        if (templeName) {
          processImage(imageUrl);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  // No overlay uploads

  const processImage = async (imageUrl: string) => {
    if (!canvasRef.current || !templeName) return;

    setIsProcessing(true);
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    const carpetImg = new Image();

    img.crossOrigin = 'anonymous';
    carpetImg.crossOrigin = 'anonymous';

    const targetWidth = 360;
    const targetHeight = 654;
    // Render at device pixel ratio for crisp text and images
    const dpr = Math.max(1, Math.min(3, (window?.devicePixelRatio || 1)));
    canvas.width = Math.floor(targetWidth * dpr);
    canvas.height = Math.floor(targetHeight * dpr);
    // Normalize drawing units back to CSS pixels
    const ctx2d = ctx!;
    ctx2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    // Improve resampling quality
    // @ts-expect-error imageSmoothingQuality not in older TS DOM libs
    ctx2d.imageSmoothingEnabled = true;
    // @ts-expect-error
    ctx2d.imageSmoothingQuality = 'high';

    const drawAll = async () => {
      ctx!.clearRect(0, 0, targetWidth, targetHeight);

      // Background gradient
      const bgGradient = ctx!.createLinearGradient(0, 0, 0, targetHeight);
      bgGradient.addColorStop(0, '#111111');
      bgGradient.addColorStop(1, '#000000');
      ctx!.fillStyle = bgGradient;
      ctx!.fillRect(0, 0, targetWidth, targetHeight);


      // Smart auto-crop to 4:3 (360x484) focus before composing final 360x654
      const focusWidth = 360;
      const focusHeight = 484;
      // Ensure source image is valid before cropping
      if (!(img.naturalWidth > 0 && img.naturalHeight > 0)) {
        setIsProcessing(false);
        return;
      }
      const crop = await smartcrop.crop(img, { width: focusWidth, height: focusHeight });
      const topCrop = crop.topCrop;

      // Draw the cropped region scaling to focus area size
      const focusCanvas = document.createElement('canvas');
      focusCanvas.width = focusWidth;
      focusCanvas.height = focusHeight;
      const fctx = focusCanvas.getContext('2d')!;
      // Guard against invalid crop sizes
      if (topCrop.width > 0 && topCrop.height > 0) {
        fctx.drawImage(
          img,
          topCrop.x,
          topCrop.y,
          topCrop.width,
          topCrop.height,
          0,
          0,
          focusWidth,
          focusHeight
        );
      } else {
        // Fallback: cover-fit to 4:3 if smartcrop fails
        const scale = Math.max(focusWidth / img.naturalWidth, focusHeight / img.naturalHeight);
        const dw = img.naturalWidth * scale;
        const dh = img.naturalHeight * scale;
        const dx = (focusWidth - dw) / 2;
        const dy = (focusHeight - dh) / 2;
        fctx.drawImage(img, dx, dy, dw, dh);
      }

      // Position the 4:3 block within the final 360x654
      const left = 0;
      const top = 0;
      ctx!.drawImage(focusCanvas, left, top);

      // Draw carpet in the foreground so it's visible over the bottom of the photo
      if (
        carpetImg &&
        carpetImg.complete &&
        carpetImg.naturalWidth > 0 &&
        carpetImg.naturalHeight > 0
      ) {
        // Preserve original aspect ratio; width must be 360px, height derives from image
        const scale = targetWidth / carpetImg.naturalWidth;
        const carpetHeight = Math.round(carpetImg.naturalHeight * scale);
        const y = targetHeight - carpetHeight; // bottom-align; naturally overlaps the main photo
        ctx!.drawImage(carpetImg, 0, y, targetWidth, carpetHeight);
      }

      // Golden banner with title on top
      const title1 = "Today's Shringar Darshan";
      const title2 = templeName;
      ctx!.font = '12px Arial';
      const w1 = ctx!.measureText(title1).width;
      ctx!.font = 'bold 16px Arial';
      const w2 = ctx!.measureText(title2).width;
      const titleWidth = Math.ceil(Math.max(w1, w2) + 32);
      const titleHeight = 52;
      const titleX = Math.round((targetWidth - titleWidth) / 2);
      const titleY = 12;
      const rTop = 10;
      // Golden linear gradient per provided palette
      const grad = ctx!.createLinearGradient(titleX, 0, titleX + titleWidth, 0);
      grad.addColorStop(0.0, '#C3932F');
      grad.addColorStop(0.25, '#FDE69A');
      grad.addColorStop(0.5, '#FFE9A6');
      grad.addColorStop(0.75, '#E4C670');
      grad.addColorStop(1.0, '#CC9F42');
      ctx!.fillStyle = grad;
      ctx!.beginPath();
      ctx!.moveTo(titleX + rTop, titleY);
      ctx!.lineTo(titleX + titleWidth - rTop, titleY);
      ctx!.quadraticCurveTo(titleX + titleWidth, titleY, titleX + titleWidth, titleY + rTop);
      ctx!.lineTo(titleX + titleWidth, titleY + titleHeight - rTop);
      ctx!.quadraticCurveTo(titleX + titleWidth, titleY + titleHeight, titleX + titleWidth - rTop, titleY + titleHeight);
      ctx!.lineTo(titleX + rTop, titleY + titleHeight);
      ctx!.quadraticCurveTo(titleX, titleY + titleHeight, titleX, titleY + titleHeight - rTop);
      ctx!.lineTo(titleX, titleY + rTop);
      ctx!.quadraticCurveTo(titleX, titleY, titleX + rTop, titleY);
      ctx!.closePath();
      ctx!.fill();
      ctx!.fillStyle = '#2b2000';
      ctx!.textAlign = 'center';
      ctx!.font = '12px Arial';
      ctx!.fillText(title1, targetWidth / 2, titleY + 18);
      ctx!.font = 'bold 16px Arial';
      ctx!.fillText(title2, targetWidth / 2, titleY + 38);

      // Bottom date/day pill
      const today = new Date();
      const weekday = today.toLocaleDateString('en-IN', { weekday: 'long' });
      const dateStr = today.toLocaleDateString('en-IN', { day: '2-digit', month: 'long' });
      const label = `${weekday}, ${dateStr}`;
      ctx!.font = 'bold 16px Arial';
      ctx!.textAlign = 'center';
      const textWidth = ctx!.measureText(label).width;
      const padX = 14;
      const pillWidth = Math.ceil(textWidth + padX * 2);
      const pillHeight = 34;
      const pillX = Math.round((targetWidth - pillWidth) / 2);
      const pillY = targetHeight - 200; // approx 200px from bottom
      const r = 10;
      ctx!.fillStyle = 'rgba(191, 28, 79, 0.95)';
      ctx!.beginPath();
      ctx!.moveTo(pillX + r, pillY);
      ctx!.lineTo(pillX + pillWidth - r, pillY);
      ctx!.quadraticCurveTo(pillX + pillWidth, pillY, pillX + pillWidth, pillY + r);
      ctx!.lineTo(pillX + pillWidth, pillY + pillHeight - r);
      ctx!.quadraticCurveTo(pillX + pillWidth, pillY + pillHeight, pillX + pillWidth - r, pillY + pillHeight);
      ctx!.lineTo(pillX + r, pillY + pillHeight);
      ctx!.quadraticCurveTo(pillX, pillY + pillHeight, pillX, pillY + pillHeight - r);
      ctx!.lineTo(pillX, pillY + r);
      ctx!.quadraticCurveTo(pillX, pillY, pillX + r, pillY);
      ctx!.closePath();
      ctx!.fill();
      ctx!.fillStyle = '#ffffff';
      ctx!.fillText(label, targetWidth / 2, pillY + pillHeight / 2 + 5);

      // Temple name already shown in banner

      const processedUrl = canvas.toDataURL('image/jpeg', 0.98);
      setProcessedImage(processedUrl);
      setIsProcessing(false);
    };

    const tryDraw = () => {
      if (!img.complete || img.naturalWidth === 0 || img.naturalHeight === 0) return;
      drawAll();
    };

    img.onload = tryDraw;
    carpetImg.onload = tryDraw;
    carpetImg.onerror = () => {
      console.warn('Carpet image failed to load from', CARPET_URL);
      tryDraw();
    };

    img.src = imageUrl;
    // Cache-bust once to avoid stale assets during dev
    carpetImg.src = `${CARPET_URL}?v=1`;
  };

  const handleSubmit = () => {
    if (!templeName || !rawImage || !processedImage) return;

    const darshanData: DarshanData = {
      id: initialData?.id || Date.now().toString(),
      templeName,
      position,
      rawImage,
      processedImage,
      uploadTime: initialData?.uploadTime || new Date(),
      priority: initialData?.priority || 0
    };

    onSubmit(darshanData);
  };

  // Re-process image when temple name changes
  React.useEffect(() => {
    if (rawImage && templeName) {
      processImage(rawImage);
    }
  }, [templeName, rawImage]);

  // Removed zoom/overlay effects

  return (
    <div className="space-y-4 sm:space-y-6">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={onCancel}
          className="flex items-center gap-2 h-10"
          size="sm"
        >
          <ArrowLeft className="h-4 w-4" />
          <span className="hidden sm:inline">Back</span>
        </Button>
        <h1 className="text-lg sm:text-2xl font-semibold">
          {initialData ? 'Edit Darshan' : 'Upload New Darshan'}
        </h1>
      </div>

      <Card className="w-full max-w-2xl mx-auto">
        <CardContent className="space-y-4 sm:space-y-6 pt-6">
          <div className="space-y-2">
            <Label htmlFor="temple">Temple Name*</Label>
            <Select value={templeName} onValueChange={setTempleName}>
              <SelectTrigger className="h-12">
                <SelectValue placeholder="Select temple" />
              </SelectTrigger>
              <SelectContent>
                {TEMPLES.map((temple) => (
                  <SelectItem key={temple} value={temple}>
                    {temple}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="position">Order (Optional)</Label>
            <Input
              id="position"
              value={position}
              onChange={(e) => setPosition(e.target.value)}
              placeholder="Ex: 1, 2, ..."
              className="h-12"
            />
          </div>

          {/* Mobile: Single column layout */}
          <div className="space-y-4 sm:grid sm:grid-cols-2 sm:gap-4 sm:space-y-0">
            <div className="space-y-2">
              <Label>Upload Darshan</Label>
              {!rawImage ? (
                <div className="space-y-3">
                  {/* Upload from Gallery */}
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center cursor-pointer hover:border-gray-400 transition-colors active:scale-95"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    <div className="space-y-2">
                      <Upload className="mx-auto h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                      <p className="text-xs sm:text-sm text-gray-500">Upload from Gallery</p>
                    </div>
                  </div>
                  
                  {/* Camera Capture */}
                  <div 
                    className="border-2 border-dashed border-gray-300 rounded-lg p-4 sm:p-6 text-center cursor-pointer hover:border-gray-400 transition-colors active:scale-95"
                    onClick={() => cameraInputRef.current?.click()}
                  >
                    <div className="space-y-2">
                      <Camera className="mx-auto h-5 w-5 sm:h-6 sm:w-6 text-gray-400" />
                      <p className="text-xs sm:text-sm text-gray-500">Take Photo</p>
                    </div>
                  </div>
                </div>
              ) : (
                <div 
                  className="border-2 border-dashed border-gray-300 rounded-lg p-6 sm:p-8 text-center cursor-pointer hover:border-gray-400 transition-colors active:scale-95"
                  onClick={() => fileInputRef.current?.click()}
                >
                  <ImageWithFallback 
                    src={rawImage} 
                    alt="Raw darshan" 
                    className="w-full h-24 sm:h-32 object-cover rounded"
                  />
                  <p className="text-xs text-gray-500 mt-2">Tap to change</p>
                </div>
              )}
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            <div className="space-y-2">
              <Label>Preview Darshan</Label>
              <div 
                className={`border-2 border-gray-300 rounded-lg p-0 text-center min-h-[120px] sm:min-h-[140px] flex items-center justify-center overflow-hidden ${processedImage ? 'cursor-pointer' : ''}`}
                onClick={processedImage ? () => onImageClick?.(processedImage, templeName) : undefined}
              >
                {isProcessing ? (
                  <div className="space-y-2">
                    <div className="animate-spin h-6 w-6 sm:h-8 sm:w-8 border-2 border-blue-500 border-t-transparent rounded-full mx-auto"></div>
                    <p className="text-sm text-gray-500">Processing...</p>
                  </div>
                ) : processedImage ? (
                  <div className="space-y-2">
                    <ImageWithFallback 
                      src={processedImage} 
                      alt="Processed darshan" 
                      className="w-full h-48 sm:h-64 object-cover"
                    />
                    <p className="text-xs text-gray-500">Auto-centered with smart crop</p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <Eye className="mx-auto h-6 w-6 sm:h-8 sm:w-8 text-gray-400" />
                    <p className="text-sm text-gray-500">Preview will appear here</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          <canvas ref={canvasRef} className="hidden" />

          {/* Zoom and optional overlay/carpet removed; using smart auto-crop and static assets */}

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <Button 
              onClick={handleSubmit}
              disabled={!templeName || !processedImage}
              className="flex-1 h-12"
            >
              {initialData ? 'Update' : 'Submit'}
            </Button>
            <Button 
              variant="outline"
              onClick={onCancel}
              className="flex-1 h-12"
            >
              Cancel
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}