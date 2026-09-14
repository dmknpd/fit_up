'use client';

import {
  useState,
  useRef,
  useImperativeHandle,
  type Ref,
  type DragEvent,
  type ChangeEvent,
} from 'react';
import { cn } from '@/lib/utils';

export interface ImageUploadHandle {
  clear: () => void;
}

interface ImageUploadProps {
  onChange: (file: File | null) => void;
  disabled?: boolean;
  accept?: string;
  maxSize?: number;
  initialSrc?: string;
  label?: string;
  ref?: Ref<ImageUploadHandle>;
}

const DEFAULT_ACCEPT = 'image/jpeg,image/png,image/webp,image/gif';
const DEFAULT_MAX_SIZE = 5 * 1024 * 1024; // 5MB

const mimeToLabel: Record<string, string> = {
  'image/jpeg': 'JPEG',
  'image/png': 'PNG',
  'image/webp': 'WebP',
  'image/gif': 'GIF',
  'image/svg+xml': 'SVG',
  'image/bmp': 'BMP',
  'image/tiff': 'TIFF',
};

function parseAccept(accept: string): string[] {
  return accept
    .split(',')
    .map((t) => t.trim().toLowerCase())
    .filter(Boolean);
}

function formatLabel(mime: string): string {
  return mimeToLabel[mime] ?? mime.replace('image/', '').toUpperCase();
}

export const ImageUpload = ({
  onChange,
  disabled,
  accept = DEFAULT_ACCEPT,
  maxSize = DEFAULT_MAX_SIZE,
  initialSrc,
  label = 'Image',
  ref,
}: ImageUploadProps) => {
  const acceptedTypes = parseAccept(accept);
  const maxSizeMB = maxSize / (1024 * 1024);

  const [preview, setPreview] = useState<string | undefined>(undefined);
  const [fileName, setFileName] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isDragActive, setIsDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const imageSrc = preview ?? initialSrc;
  const hasImage = !!imageSrc;

  useImperativeHandle(
    ref,
    () => ({
      clear() {
        if (preview) URL.revokeObjectURL(preview);
        setPreview(undefined);
        setFileName(null);
        setError(null);
      },
    }),
    [preview],
  );

  const validateFile = (file: File): string | null => {
    if (!acceptedTypes.includes(file.type)) {
      return `Only ${acceptedTypes.map(formatLabel).join(', ')} allowed`;
    }
    if (file.size > maxSize) {
      return `File too large (max ${maxSizeMB}MB)`;
    }
    return null;
  };

  const handleFile = (newFile: File) => {
    setError(null);

    const validationError = validateFile(newFile);
    if (validationError) {
      setError(validationError);
      onChange(null);
      return;
    }

    setFileName(newFile.name);
    const previewUrl = URL.createObjectURL(newFile);
    setPreview(previewUrl);
    onChange(newFile);
  };

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      handleFile(selectedFile);
    }
  };

  const handleDrag = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();

    if (e.type === 'dragenter' || e.type === 'dragover') {
      setIsDragActive(true);
    } else if (e.type === 'dragleave') {
      setIsDragActive(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      handleFile(droppedFile);
    }
  };

  const handleClick = () => {
    if (!disabled) {
      inputRef.current?.click();
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-foreground">
        {label}
      </label>

      <div
        onClick={handleClick}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        className={cn(
          'relative flex flex-col items-center justify-center w-full h-32 px-4 transition border-2 border-dashed rounded-lg cursor-pointer',
          isDragActive
            ? 'border-primary bg-mint-100'
            : 'border-border hover:border-mint-500',
          disabled && 'opacity-50 cursor-not-allowed',
          error && 'border-destructive bg-destructive/10',
          hasImage && 'border-mint-500 bg-mint-100',
        )}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          onChange={handleInputChange}
          disabled={disabled}
          className="hidden"
        />

        {hasImage ? (
          <img
            src={imageSrc}
            alt={preview ? 'Preview' : 'Image'}
            className="max-h-full max-w-full object-contain"
          />
        ) : (
          <div className="text-center">
            <p className="text-sm text-muted-foreground">
              {isDragActive
                ? 'Drop image here'
                : 'Click or drag image to upload'}
            </p>
            <p className="text-xs text-muted-foreground/70 mt-1">
              {acceptedTypes.map(formatLabel).join(', ')} (max {maxSizeMB}MB)
            </p>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}

      {fileName && !error && (
        <p className="text-xs text-muted-foreground">Selected: {fileName}</p>
      )}
    </div>
  );
};
