import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import { ChevronUp, ChevronDown, GripVertical } from 'lucide-react';
import { ImageWithFallback } from './figma/ImageWithFallback';
import type { DarshanData } from './DarshanUpload';

interface MobileOrderManagerProps {
  darshans: DarshanData[];
  onReorder: (darshans: DarshanData[]) => void;
}

export function MobileOrderManager({ darshans, onReorder }: MobileOrderManagerProps) {
  const moveUp = (index: number) => {
    if (index === 0) return;
    const newDarshans = [...darshans];
    [newDarshans[index], newDarshans[index - 1]] = [newDarshans[index - 1], newDarshans[index]];
    onReorder(newDarshans);
  };

  const moveDown = (index: number) => {
    if (index === darshans.length - 1) return;
    const newDarshans = [...darshans];
    [newDarshans[index], newDarshans[index + 1]] = [newDarshans[index + 1], newDarshans[index]];
    onReorder(newDarshans);
  };

  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle className="text-lg sm:text-xl">Update Order</CardTitle>
        <p className="text-sm text-gray-600">Use the arrows to reorder darshans</p>
      </CardHeader>
      <CardContent className="space-y-3">
        {darshans.map((darshan, index) => (
          <div
            key={darshan.id}
            className="border rounded-lg p-3 bg-white"
          >
            <div className="flex items-center gap-3">
              <div className="flex flex-col gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => moveUp(index)}
                  disabled={index === 0}
                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                >
                  <ChevronUp className="h-3 w-3" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => moveDown(index)}
                  disabled={index === darshans.length - 1}
                  className="h-6 w-6 p-0 text-gray-400 hover:text-gray-600"
                >
                  <ChevronDown className="h-3 w-3" />
                </Button>
              </div>

              <div className="w-12 h-12 rounded overflow-hidden bg-gray-100 flex-shrink-0">
                <ImageWithFallback
                  src={darshan.processedImage}
                  alt={`${darshan.templeName} darshan`}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-xs font-medium text-gray-400 bg-gray-100 px-2 py-1 rounded">
                    #{index + 1}
                  </span>
                  <h3 className="font-medium text-sm truncate">{darshan.templeName}</h3>
                </div>
              </div>

              <GripVertical className="h-4 w-4 text-gray-300" />
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}