'use client';
import { useState, useCallback, useRef } from 'react';
import { Upload, X, ImageIcon, Loader2, GripVertical } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

interface UploadedImage {
  url: string;
  publicId: string;
  uploading?: boolean;
  error?: boolean;
  preview?: string; // local blob URL before upload completes
}

interface ImageUploaderProps {
  value: string[];           // current image URLs
  onChange: (urls: string[]) => void;
  maxImages?: number;
  folder?: string;
}

export default function ImageUploader({
  value = [],
  onChange,
  maxImages = 5,
  folder = 'luxe/products',
}: ImageUploaderProps) {
  const [images, setImages] = useState<UploadedImage[]>(
    value.map((url) => ({ url, publicId: '' }))
  );
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const uploadFiles = useCallback(
    async (files: File[]) => {
      const remaining = maxImages - images.length;
      if (remaining <= 0) {
        toast.error(`الحد الأقصى ${maxImages} صور`);
        return;
      }

      const toUpload = files.slice(0, remaining);

      // Validate types
      const valid = toUpload.filter((f) => f.type.startsWith('image/'));
      if (valid.length !== toUpload.length) {
        toast.error('بس صور مسموح بيها (jpg, png, webp)');
      }
      if (!valid.length) return;

      // Add placeholders with local previews
      const placeholders: UploadedImage[] = valid.map((f) => ({
        url: '',
        publicId: '',
        uploading: true,
        preview: URL.createObjectURL(f),
      }));
      const newImages = [...images, ...placeholders];
      setImages(newImages);

      // Upload each one
      const uploaded: UploadedImage[] = [...images];
      for (let i = 0; i < valid.length; i++) {
        const file = valid[i];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('folder', folder);

        try {
          const res = await api.post('/upload/single', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          uploaded.push({ url: res.data.url, publicId: res.data.publicId });
        } catch {
          uploaded.push({ url: '', publicId: '', error: true });
          toast.error(`فشل رفع ${file.name}`);
        }
      }

      // Revoke object URLs to free memory
      placeholders.forEach((p) => p.preview && URL.revokeObjectURL(p.preview));

      setImages(uploaded);
      onChange(uploaded.filter((i) => i.url).map((i) => i.url));
    },
    [images, maxImages, folder, onChange]
  );

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const files = Array.from(e.dataTransfer.files);
      uploadFiles(files);
    },
    [uploadFiles]
  );

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.target.files) return;
    uploadFiles(Array.from(e.target.files));
    e.target.value = '';
  };

  const removeImage = async (index: number) => {
    const img = images[index];
    // Optionally delete from Cloudinary
    if (img.publicId) {
      try {
        await api.delete(`/upload/${encodeURIComponent(img.publicId)}`);
      } catch {}
    }
    const updated = images.filter((_, i) => i !== index);
    setImages(updated);
    onChange(updated.filter((i) => i.url).map((i) => i.url));
  };

  const isUploading = images.some((i) => i.uploading);
  const canUploadMore = images.length < maxImages;

  return (
    <div className="space-y-3">
      {/* Image grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
          {images.map((img, i) => (
            <div key={i} className="relative aspect-square bg-cream-100 border border-cream-200 overflow-hidden group">
              {/* Preview or final image */}
              {(img.preview || img.url) && !img.error && (
                <img
                  src={img.preview || img.url}
                  alt={`صورة ${i + 1}`}
                  className={`w-full h-full object-cover transition-opacity ${img.uploading ? 'opacity-50' : 'opacity-100'}`}
                />
              )}

              {/* Error state */}
              {img.error && (
                <div className="w-full h-full flex items-center justify-center bg-red-50">
                  <X size={20} className="text-red-400" />
                </div>
              )}

              {/* Uploading spinner */}
              {img.uploading && (
                <div className="absolute inset-0 flex items-center justify-center bg-cream-100/60">
                  <Loader2 size={20} className="text-gold-500 animate-spin" />
                </div>
              )}

              {/* Main badge */}
              {i === 0 && !img.uploading && img.url && (
                <div className="absolute bottom-0 left-0 right-0 bg-dark-800/70 text-cream-100 text-[9px] text-center py-0.5 tracking-widest">
                  رئيسية
                </div>
              )}

              {/* Remove button */}
              {!img.uploading && (
                <button
                  type="button"
                  onClick={() => removeImage(i)}
                  className="absolute top-1 right-1 w-5 h-5 bg-dark-800/80 text-cream-100 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                >
                  <X size={10} />
                </button>
              )}
            </div>
          ))}

          {/* Add more slot */}
          {canUploadMore && (
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              disabled={isUploading}
              className="aspect-square border-2 border-dashed border-cream-300 flex flex-col items-center justify-center hover:border-gold-400 hover:bg-cream-100 transition-colors disabled:opacity-40"
            >
              <Upload size={16} className="text-beige-400 mb-1" />
              <span className="text-[10px] text-beige-400">إضافة</span>
            </button>
          )}
        </div>
      )}

      {/* Drop zone (shown when no images or can add more) */}
      {images.length === 0 && (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          className={`border-2 border-dashed rounded transition-all cursor-pointer p-8 flex flex-col items-center justify-center gap-3 ${
            dragging
              ? 'border-gold-400 bg-amber-50/40'
              : 'border-cream-300 hover:border-gold-400 hover:bg-cream-100'
          }`}
        >
          <div className="w-12 h-12 bg-cream-200 flex items-center justify-center">
            <ImageIcon size={22} className="text-beige-500" />
          </div>
          <div className="text-center">
            <p className="text-sm font-medium text-dark-700">اسحب الصور هنا أو اضغط للاختيار</p>
            <p className="text-xs text-beige-400 mt-1">
              JPG, PNG, WebP — حد أقصى 5MB للصورة · {maxImages} صور
            </p>
          </div>
          {isUploading && (
            <div className="flex items-center gap-2 text-gold-500 text-sm">
              <Loader2 size={14} className="animate-spin" />
              <span>جاري الرفع...</span>
            </div>
          )}
        </div>
      )}

      {/* Hidden file input */}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/jpg,image/png,image/webp"
        multiple
        onChange={handleFileInput}
        className="hidden"
      />

      {/* Helper text */}
      <p className="text-xs text-beige-400">
        {images.filter((i) => i.url).length} / {maxImages} صور ·
        الصورة الأولى هي الصورة الرئيسية للمنتج
      </p>
    </div>
  );
}
