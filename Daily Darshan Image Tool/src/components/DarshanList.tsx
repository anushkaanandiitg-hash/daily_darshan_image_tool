import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { Edit, Trash2, GripVertical } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import type { DarshanData } from './DarshanUpload';

interface DarshanListProps {
  darshans: DarshanData[];
  onEdit: (darshan: DarshanData) => void;
  onDelete: (id: string) => void;
  onReorder: (darshans: DarshanData[]) => void;
  isReorderMode?: boolean;
}

export function DarshanList({ darshans, onEdit, onDelete, onReorder, isReorderMode = false }: DarshanListProps) {
  const today = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('text/plain', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, dropIndex: number) => {
    e.preventDefault();
    const dragIndex = parseInt(e.dataTransfer.getData('text/plain'));
    
    if (dragIndex === dropIndex) return;

    const newDarshans = [...darshans];
    const draggedItem = newDarshans[dragIndex];
    newDarshans.splice(dragIndex, 1);
    newDarshans.splice(dropIndex, 0, draggedItem);
    
    onReorder(newDarshans);
  };

  if (darshans.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Today's Darshan - {today}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-8 text-gray-500">
            No darshan uploaded yet for today
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg sm:text-xl">
          {isReorderMode ? 'Update Order' : `Today's Darshan - ${today}`}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3 sm:space-y-4">
        {darshans.map((darshan, index) => (
          <div
            key={darshan.id}
            className={`border rounded-lg p-3 sm:p-4 ${isReorderMode ? 'cursor-move' : ''} active:scale-[0.98] transition-transform`}
            draggable={isReorderMode}
            onDragStart={(e) => handleDragStart(e, index)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, index)}
          >
            <div className="flex items-center gap-3 sm:gap-4">
              {isReorderMode && (
                <GripVertical className="h-5 w-5 text-gray-400 flex-shrink-0" />
              )}
              
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                <ImageWithFallback
                  src={darshan.processedImage}
                  alt={`${darshan.templeName} darshan`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 space-y-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-medium text-sm sm:text-base truncate">{darshan.templeName}</h3>
                </div>
                <p className="text-xs sm:text-sm text-gray-500">
                  Uploaded at {darshan.uploadTime.toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit'
                  })}
                </p>
              </div>

              {!isReorderMode && (
                <div className="flex gap-1 sm:gap-2 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onEdit(darshan)}
                    className="text-blue-600 hover:text-blue-700 h-8 w-8 sm:h-10 sm:w-10 p-0"
                  >
                    <Edit className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => onDelete(darshan.id)}
                    className="text-red-600 hover:text-red-700 h-8 w-8 sm:h-10 sm:w-10 p-0"
                  >
                    <Trash2 className="h-3 w-3 sm:h-4 sm:w-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}