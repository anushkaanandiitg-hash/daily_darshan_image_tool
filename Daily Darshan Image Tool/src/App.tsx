import React, { useState } from 'react';
import { Button } from './components/ui/button';
import { Plus, ArrowUpDown, Eye } from 'lucide-react';
import { DarshanUpload, type DarshanData } from './components/DarshanUpload';
import { DarshanList } from './components/DarshanList';
import { DarshanPreview } from './components/DarshanPreview';
import { MobileOrderManager } from './components/MobileOrderManager';
import { FullscreenImageModal } from './components/FullscreenImageModal';
import { toast } from 'sonner';

type View = 'dashboard' | 'upload' | 'preview' | 'reorder';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [darshans, setDarshans] = useState<DarshanData[]>([]);
  const [selectedDarshan, setSelectedDarshan] = useState<DarshanData | null>(null);
  const [editingDarshan, setEditingDarshan] = useState<DarshanData | null>(null);
  const [fullscreenImage, setFullscreenImage] = useState<{ url: string; name: string } | null>(null);
  const [prefillDarshan, setPrefillDarshan] = useState<DarshanData | null>(null);
  const galleryInputRef = React.useRef<HTMLInputElement>(null);
  const cameraInputRef = React.useRef<HTMLInputElement>(null);

  const parseOrder = (pos: string | number | undefined, fallback: number) => {
    const n = typeof pos === 'number' ? pos : parseInt(pos || '', 10);
    return Number.isFinite(n) ? n : fallback;
  };

  const nextOrder = (list: DarshanData[]) => {
    const max = list.reduce((acc, d) => {
      const n = parseInt(d.position || '', 10);
      return Number.isFinite(n) ? Math.max(acc, n) : acc;
    }, 0);
    return max + 1;
  };

  const sortByOrder = (list: DarshanData[]) => {
    return [...list].sort((a, b) => parseOrder(a.position, 0) - parseOrder(b.position, 0));
  };

  const handleAddDarshan = (newDarshan: DarshanData) => {
    if (editingDarshan) {
      // Update existing darshan
      setDarshans(prev => sortByOrder(prev.map(d => d.id === editingDarshan.id ? newDarshan : d)));
      toast.success('Darshan updated successfully!');
      setEditingDarshan(null);
    } else {
      // Assign order if missing, then insert and sort
      const orderValue = parseOrder(newDarshan.position, nextOrder(darshans));
      const darshanWithOrder = { ...newDarshan, position: String(orderValue), priority: darshans.length };
      setDarshans(prev => sortByOrder([...prev, darshanWithOrder]));
      toast.success('Darshan uploaded successfully!');
    }
    setCurrentView('dashboard');
  };

  const handleEditDarshan = (darshan: DarshanData) => {
    setEditingDarshan(darshan);
    setCurrentView('upload');
  };

  const handleDeleteDarshan = (id: string) => {
    setDarshans(prev => prev.filter(d => d.id !== id));
    toast.success('Darshan deleted successfully!');
  };

  const handlePreviewDarshan = (darshan: DarshanData) => {
    setSelectedDarshan(darshan);
    setCurrentView('preview');
  };

  const handleReorderDarshans = (reorderedDarshans: DarshanData[]) => {
    // Update positions and priorities based on new order (1-based positions)
    const updatedDarshans = reorderedDarshans.map((darshan, index) => ({
      ...darshan,
      priority: index,
      position: String(index + 1)
    }));
    setDarshans(updatedDarshans);
  };

  // Load from localStorage on first mount
  React.useEffect(() => {
    try {
      const raw = localStorage.getItem('daily-darshan:list');
      if (raw) {
        const parsed = JSON.parse(raw) as Array<Omit<DarshanData, 'uploadTime'> & { uploadTime: string }>;
        const restored: DarshanData[] = parsed.map((d) => ({
          ...d,
          uploadTime: new Date(d.uploadTime),
        }));
        setDarshans(restored);
      }
    } catch (e) {
      console.warn('Failed to load saved darshans', e);
    }
  }, []);

  // Persist to localStorage whenever list changes
  React.useEffect(() => {
    try {
      const serializable = darshans.map((d) => ({
        ...d,
        uploadTime: d.uploadTime.toISOString(),
      }));
      localStorage.setItem('daily-darshan:list', JSON.stringify(serializable));
    } catch (e) {
      console.warn('Failed to save darshans', e);
    }
  }, [darshans]);

  const handleImageClick = (imageUrl: string, templeName: string) => {
    setFullscreenImage({ url: imageUrl, name: templeName });
  };

  const handleCancelUpload = () => {
    setEditingDarshan(null);
    setCurrentView('dashboard');
  };

  const renderContent = () => {
    switch (currentView) {
      case 'upload':
        return (
          <DarshanUpload
            onSubmit={handleAddDarshan}
            onCancel={handleCancelUpload}
            initialData={editingDarshan ?? prefillDarshan}
            onImageClick={handleImageClick}
          />
        );
      
      case 'preview':
        return selectedDarshan ? (
          <DarshanPreview
            darshan={selectedDarshan}
            onBack={() => setCurrentView('dashboard')}
            onDownload={() => toast.success('Image downloaded successfully!')}
            onShare={() => toast.success('Image shared successfully!')}
            onImageClick={handleImageClick}
          />
        ) : null;
      
      case 'reorder':
        return (
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="text-xl sm:text-2xl font-semibold">Manage Darshan Order</h1>
              <Button
                variant="outline"
                onClick={() => setCurrentView('dashboard')}
                className="h-10"
              >
                Done
              </Button>
            </div>
            {/* Use mobile-friendly order manager on small screens */}
            <div className="sm:hidden">
              <MobileOrderManager
                darshans={darshans}
                onReorder={handleReorderDarshans}
              />
            </div>
            {/* Use drag-and-drop on larger screens */}
            <div className="hidden sm:block">
              <DarshanList
                darshans={sortByOrder(darshans)}
                onEdit={handleEditDarshan}
                onDelete={handleDeleteDarshan}
                onReorder={handleReorderDarshans}
                isReorderMode={true}
              />
            </div>
          </div>
        );
      
      default:
        return (
          <div className="space-y-4 sm:space-y-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <h1 className="text-xl sm:text-2xl font-semibold">Daily Darshan Upload</h1>
              <div className="flex gap-2 sm:gap-3 items-center">
                {/* Quick Upload: Gallery */}
                <Button
                  onClick={() => galleryInputRef.current?.click()}
                  className="flex items-center gap-2"
                  size="sm"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Gallery</span>
                  <span className="sm:hidden">Gallery</span>
                </Button>
                {/* Quick Upload: Camera */}
                <Button
                  onClick={() => cameraInputRef.current?.click()}
                  className="flex items-center gap-2"
                  size="sm"
                >
                  <Plus className="h-4 w-4" />
                  <span className="hidden sm:inline">Camera</span>
                  <span className="sm:hidden">Camera</span>
                </Button>
                {/* Reorder moved to header right */}
                <Button
                  variant="outline"
                  onClick={() => setCurrentView('reorder')}
                  className="flex items-center gap-2"
                  disabled={darshans.length === 0}
                  size="sm"
                >
                  <ArrowUpDown className="h-4 w-4" />
                  <span className="hidden sm:inline">Reorder</span>
                  <span className="sm:hidden">Reorder</span>
                </Button>
              </div>
            </div>

            {/* Hidden inputs to capture files */}
            <input
              ref={galleryInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                  const dataUrl = ev.target?.result as string;
                  const stub: DarshanData = {
                    id: Date.now().toString(),
                    templeName: '',
                    position: '',
                    rawImage: dataUrl,
                    processedImage: '',
                    uploadTime: new Date(),
                    priority: darshans.length,
                  };
                  setPrefillDarshan(stub);
                  setEditingDarshan(null);
                  setCurrentView('upload');
                  // clear input so selecting same file again retriggers
                  if (galleryInputRef.current) galleryInputRef.current.value = '';
                };
                reader.readAsDataURL(file);
              }}
            />
            <input
              ref={cameraInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                const reader = new FileReader();
                reader.onload = (ev) => {
                  const dataUrl = ev.target?.result as string;
                  const stub: DarshanData = {
                    id: Date.now().toString(),
                    templeName: '',
                    position: '',
                    rawImage: dataUrl,
                    processedImage: '',
                    uploadTime: new Date(),
                    priority: darshans.length,
                  };
                  setPrefillDarshan(stub);
                  setEditingDarshan(null);
                  setCurrentView('upload');
                  if (cameraInputRef.current) cameraInputRef.current.value = '';
                };
                reader.readAsDataURL(file);
              }}
            />
            
            <DarshanList
              darshans={sortByOrder(darshans)}
              onEdit={handleEditDarshan}
              onDelete={handleDeleteDarshan}
              onReorder={handleReorderDarshans}
            />

            {darshans.length > 0 && (
              <div className="mt-6 sm:mt-8">
                <h2 className="text-base sm:text-lg font-medium mb-4 sm:mb-6">Quick Preview</h2>
                <div className="grid grid-cols-2 gap-4 sm:gap-6">
                  {sortByOrder(darshans).map((darshan) => (
                    <div
                      key={darshan.id}
                      className="border rounded-lg p-3 hover:shadow-md transition-shadow cursor-pointer active:scale-95"
                      onClick={() => handleImageClick(darshan.processedImage, darshan.templeName)}
                    >
                      <div className="aspect-[360/654] bg-gray-100 rounded overflow-hidden mb-2">
                        <img
                          src={darshan.processedImage}
                          alt={`${darshan.templeName} preview`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="text-center">
                        <p className="text-sm font-medium truncate">{darshan.templeName}</p>
                        <div className="flex items-center justify-center gap-1 mt-1">
                          <Eye className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-500">Tap to view</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6 sm:px-6 sm:py-8 max-w-6xl">
        <div className="mt-4 sm:mt-6">
          {renderContent()}
        </div>
      </div>
      
      {/* Fullscreen Image Modal */}
      <FullscreenImageModal
        isOpen={!!fullscreenImage}
        onClose={() => setFullscreenImage(null)}
        imageUrl={fullscreenImage?.url || ''}
        imageName={fullscreenImage?.name || ''}
        onDownload={() => toast.success('Image downloaded successfully!')}
        onShare={() => toast.success('Image shared successfully!')}
      />
    </div>
  );
}