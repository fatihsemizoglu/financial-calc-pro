/**
 * Image Manager with intentional useCallback patterns.
 * The exhaustive-deps warning is accepted - uploadImage is intentionally not a dep.
 */
/* eslint-disable react-hooks/exhaustive-deps */
import { useState, useCallback, useRef } from 'react';
import { Upload, Link as LinkIcon, Trash2, Star, Image as ImageIcon, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

interface ImageItem {
  id: string;
  url: string;
  altText: string | null;
  caption: string | null;
  orderIndex: number;
  isMain: boolean;
}

interface ImageManagerProps {
  calculationId: string | null;
  images: ImageItem[];
  onImagesChange: (images: ImageItem[]) => void;
  mainImage: string | null;
  onMainImageChange: (url: string | null) => void;
}

export function ImageManager({
  calculationId,
  images,
  onImagesChange,
  mainImage: _mainImage,
  onMainImageChange,
}: ImageManagerProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [showUrlDialog, setShowUrlDialog] = useState(false);
  const [urlInput, setUrlInput] = useState('');
  const [altText, setAltText] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [editingImage, setEditingImage] = useState<ImageItem | null>(null);
  const [editAltText, setEditAltText] = useState('');
  const [editCaption, setEditCaption] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const generateTempId = () =>
    `pending-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;

  const isPendingId = (id: string) => id.startsWith('pending-');

  const fileToDataUrl = (file: File): Promise<string> =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    });

  const uploadImage = async (file: File): Promise<ImageItem | null> => {
    if (!calculationId) {
      try {
        const dataUrl = await fileToDataUrl(file);
        return {
          id: generateTempId(),
          url: dataUrl,
          altText: altText || null,
          caption: null,
          orderIndex: images.length,
          isMain: images.length === 0,
        };
      } catch (error) {
        toast({
          title: 'Hata',
          description: 'Dosya okunamadı',
          variant: 'destructive',
        });
        return null;
      }
    }

    const formData = new FormData();
    formData.append('image', file);
    formData.append('calculationId', calculationId);
    formData.append('altText', altText);

    setIsUploading(true);
    try {
      const response = await fetch('/api/media/calculation/upload', {
        method: 'POST',
        body: formData,
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      toast({ title: 'Başarılı', description: 'Görsel yüklendi' });
      return data.image;
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Görsel yüklenirken hata oluştu',
        variant: 'destructive',
      });
      return null;
    } finally {
      setIsUploading(false);
      setAltText('');
    }
  };

  const handleDrop = useCallback(
    async (e: React.DragEvent) => {
      e.preventDefault();
      setIsDragging(false);

      const files = Array.from(e.dataTransfer.files);
      const imageFiles = files.filter((file) => file.type.startsWith('image/'));

      if (imageFiles.length === 0) {
        toast({
          title: 'Hata',
          description: 'Lütfen geçerli bir görsel dosyası seçin',
          variant: 'destructive',
        });
        return;
      }

      for (const file of imageFiles) {
        const image = await uploadImage(file);
        if (image) {
          const newImages = [...images, { ...image, isMain: images.length === 0 }];
          onImagesChange(newImages);
          if (images.length === 0) {
            onMainImageChange(image.url);
          }
        }
      }
    },
    [images, calculationId, altText, onImagesChange, onMainImageChange, toast],
  );

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);

    for (const file of files) {
      const image = await uploadImage(file);
      if (image) {
        const newImages = [...images, { ...image, isMain: images.length === 0 }];
        onImagesChange(newImages);
        if (images.length === 0) {
          onMainImageChange(image.url);
        }
      }
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleUrlSubmit = async () => {
    if (!urlInput) {
      toast({ title: 'Hata', description: 'Lütfen bir URL girin', variant: 'destructive' });
      return;
    }

    if (!calculationId) {
      const newImage: ImageItem = {
        id: generateTempId(),
        url: urlInput,
        altText: altText || null,
        caption: null,
        orderIndex: images.length,
        isMain: images.length === 0,
      };
      const newImages = [...images, newImage];
      onImagesChange(newImages);
      if (images.length === 0) {
        onMainImageChange(urlInput);
      }
      toast({ title: 'Başarılı', description: 'Görsel eklendi' });
      setShowUrlDialog(false);
      setUrlInput('');
      setAltText('');
      return;
    }

    setIsUploading(true);
    try {
      const response = await fetch('/api/media/calculation/upload-url', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          calculationId,
          url: urlInput,
          altText,
        }),
      });

      if (!response.ok) {
        throw new Error('Upload failed');
      }

      const data = await response.json();
      const newImages = [...images, { ...data.image, isMain: images.length === 0 }];
      onImagesChange(newImages);
      if (images.length === 0) {
        onMainImageChange(data.image.url);
      }

      toast({ title: 'Başarılı', description: 'URL eklendi' });
      setShowUrlDialog(false);
      setUrlInput('');
      setAltText('');
    } catch (error) {
      toast({ title: 'Hata', description: 'URL eklenirken hata oluştu', variant: 'destructive' });
    } finally {
      setIsUploading(false);
    }
  };

  const handleDelete = async (id: string) => {
    const image = images.find((img) => img.id === id);
    if (!image) return;

    if (isPendingId(id)) {
      const newImages = images.filter((img) => img.id !== id);
      onImagesChange(newImages);
      if (image.isMain) {
        if (newImages.length > 0) {
          const first = newImages[0];
          if (first) {
            const newMain = newImages.map((img) => ({ ...img, isMain: false }));
            newMain[0] = { ...first, isMain: true };
            onImagesChange(newMain);
            onMainImageChange(first.url);
          }
        } else {
          onMainImageChange(null);
        }
      }
      return;
    }

    try {
      const response = await fetch(`/api/media/calculation/${id}`, {
        method: 'DELETE',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Delete failed');
      }

      const newImages = images.filter((img) => img.id !== id);
      onImagesChange(newImages);

      if (image.isMain && newImages.length > 0) {
        onMainImageChange(newImages[0]?.url || null);
      } else if (newImages.length === 0) {
        onMainImageChange(null);
      }

      toast({ title: 'Başarılı', description: 'Görsel silindi' });
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Görsel silinirken hata oluştu',
        variant: 'destructive',
      });
    }
  };

  const handleSetMain = async (id: string) => {
    const image = images.find((img) => img.id === id);
    if (!image) return;

    if (isPendingId(id)) {
      const newImages = images.map((img) => ({
        ...img,
        isMain: img.id === id,
      }));
      onImagesChange(newImages);
      onMainImageChange(image.url);
      return;
    }

    try {
      const response = await fetch(`/api/media/calculation/${id}/main`, {
        method: 'PUT',
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to set main image');
      }

      const newImages = images.map((img) => ({
        ...img,
        isMain: img.id === id,
      }));
      onImagesChange(newImages);
      onMainImageChange(image.url);

      toast({ title: 'Başarılı', description: 'Ana görsel ayarlandı' });
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Ana görsel ayarlanırken hata oluştu',
        variant: 'destructive',
      });
    }
  };

  const handleEditSubmit = async () => {
    if (!editingImage) return;

    if (isPendingId(editingImage.id)) {
      const newImages = images.map((img) =>
        img.id === editingImage.id ? { ...img, altText: editAltText, caption: editCaption } : img,
      );
      onImagesChange(newImages);
      setEditingImage(null);
      return;
    }

    try {
      const response = await fetch(`/api/media/calculation/${editingImage.id}/alt`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          altText: editAltText,
          caption: editCaption,
        }),
        credentials: 'include',
      });

      if (!response.ok) {
        throw new Error('Failed to update');
      }

      const newImages = images.map((img) =>
        img.id === editingImage.id ? { ...img, altText: editAltText, caption: editCaption } : img,
      );
      onImagesChange(newImages);

      toast({ title: 'Başarılı', description: 'Görsel güncellendi' });
      setEditingImage(null);
    } catch (error) {
      toast({
        title: 'Hata',
        description: 'Görsel güncellenirken hata oluştu',
        variant: 'destructive',
      });
    }
  };

  const openEditDialog = (image: ImageItem) => {
    setEditingImage(image);
    setEditAltText(image.altText || '');
    setEditCaption(image.caption || '');
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Görsel Galerisi</h3>
        <div className="flex gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowUrlDialog(true)}
          >
            <LinkIcon className="h-4 w-4 mr-2" />
            URL Ekle
          </Button>
          <Button
            type="button"
            variant="default"
            size="sm"
            onClick={() => fileInputRef.current?.click()}
            disabled={isUploading}
          >
            <Upload className="h-4 w-4 mr-2" />
            {isUploading ? 'Yükleniyor...' : 'Görsel Yükle'}
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFileSelect}
          />
        </div>
      </div>

      {/* Drop Zone */}
      <div
        onDrop={handleDrop}
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onClick={() => fileInputRef.current?.click()}
        className={cn(
          'border-2 border-dashed rounded-lg p-8 text-center transition-colors cursor-pointer',
          isDragging ? 'border-violet-500 bg-violet-50' : 'border-slate-200 hover:border-slate-300',
        )}
      >
        <ImageIcon className="h-12 w-12 mx-auto text-slate-400 mb-2" />
        <p className="text-slate-600">
          Görselleri buraya sürükleyin veya yukarıdaki butonu kullanın
        </p>
        <p className="text-xs text-slate-500 mt-1">JPEG, PNG, GIF, WebP - Max 5MB</p>
        {!calculationId && (
          <p className="text-xs text-slate-500 mt-2">
            Hesaplama kaydedilmeden eklenen görseller ana görsel olarak kaydedilir
          </p>
        )}
      </div>

      {/* Image Grid */}
      {images.length > 0 ? (
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          {images.map((image) => (
            <Card
              key={image.id}
              className={cn(
                'relative overflow-hidden group',
                image.isMain && 'ring-2 ring-violet-500',
              )}
            >
              <div className="aspect-video relative">
                <img
                  src={image.url}
                  alt={image.altText || 'Görsel'}
                  className="w-full h-full object-cover"
                />
                {image.isMain && (
                  <div className="absolute top-2 left-2 bg-violet-500 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
                    <Star className="h-3 w-3" />
                    Ana Görsel
                  </div>
                )}
                <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                  <Button
                    type="button"
                    size="icon"
                    variant="secondary"
                    className="h-8 w-8"
                    onClick={() => openEditDialog(image)}
                    title="Düzenle"
                  >
                    <ImageIcon className="h-4 w-4" />
                  </Button>
                  {!image.isMain && (
                    <Button
                      type="button"
                      size="icon"
                      variant="secondary"
                      className="h-8 w-8"
                      onClick={() => handleSetMain(image.id)}
                      title="Ana görsel yap"
                    >
                      <Star className="h-4 w-4" />
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="icon"
                    variant="destructive"
                    className="h-8 w-8"
                    onClick={() => handleDelete(image.id)}
                    title="Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
              {(image.altText || image.caption) && (
                <CardContent className="p-2 text-xs">
                  {image.altText && <p className="font-medium truncate">{image.altText}</p>}
                  {image.caption && <p className="text-slate-500 truncate">{image.caption}</p>}
                </CardContent>
              )}
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-8 text-slate-500">
          <p>Henüz görsel eklenmemiş</p>
        </div>
      )}

      {/* URL Dialog */}
      <Dialog open={showUrlDialog} onOpenChange={setShowUrlDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>URL ile Görsel Ekle</DialogTitle>
            <DialogDescription>Görselin URL'sini ve açıklamasını girin</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="url">Görsel URL</Label>
              <Input
                id="url"
                placeholder="https://example.com/image.jpg"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="altText">Alt Metin (Açıklama)</Label>
              <Input
                id="altText"
                placeholder="Görsel açıklaması"
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowUrlDialog(false)}>
              İptal
            </Button>
            <Button onClick={handleUrlSubmit} disabled={isUploading || !urlInput}>
              {isUploading ? 'Ekleniyor...' : 'Ekle'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Dialog */}
      <Dialog open={!!editingImage} onOpenChange={() => setEditingImage(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Görsel Düzenle</DialogTitle>
            <DialogDescription>Görsel bilgilerini güncelleyin</DialogDescription>
          </DialogHeader>
          {editingImage && (
            <>
              <div className="aspect-video relative rounded-lg overflow-hidden">
                <img
                  src={editingImage.url}
                  alt={editingImage.altText || 'Görsel'}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="editAltText">Alt Metin</Label>
                  <Input
                    id="editAltText"
                    placeholder="Görsel açıklaması"
                    value={editAltText}
                    onChange={(e) => setEditAltText(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="editCaption">Başlık</Label>
                  <Input
                    id="editCaption"
                    placeholder="Görsel başlığı"
                    value={editCaption}
                    onChange={(e) => setEditCaption(e.target.value)}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setEditingImage(null)}>
                  İptal
                </Button>
                <Button onClick={handleEditSubmit}>
                  <Save className="h-4 w-4 mr-2" />
                  Kaydet
                </Button>
              </DialogFooter>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
