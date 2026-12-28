'use client';

import { Button } from '@/components/ui/button';
import { Field, Input } from '@/components/ui/input';
import { Photo } from '@/components/ui/photo';
import { useUpload } from '@/features/uploads/hooks/use-upload';
import { MAX_UPLOAD_MB } from '@repo/shared';
import { ImageUp } from 'lucide-react';
import { useRef } from 'react';

export function ImageField({
  id,
  label,
  value,
  onChange,
  error
}: {
  id: string;
  label: string;
  value: string;
  onChange: (url: string) => void;
  error?: string;
}) {
  const upload = useUpload();
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <Field
      label={label}
      htmlFor={id}
      error={error}
      hint={`Paste a link, or upload a picture up to ${MAX_UPLOAD_MB.image} MB.`}
    >
      <div className="flex gap-2">
        <Input
          id={id}
          type="url"
          value={value}
          aria-invalid={Boolean(error)}
          onChange={(e) => onChange(e.target.value)}
        />
        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/avif"
          className="hidden"
          aria-hidden
          tabIndex={-1}
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) upload.mutate(file, { onSuccess: onChange });
            e.target.value = '';
          }}
        />
        <Button
          variant="outline"
          disabled={upload.isPending}
          onClick={() => fileRef.current?.click()}
        >
          <ImageUp />
          {upload.isPending ? `${upload.progress}%` : 'Upload'}
        </Button>
      </div>
      {value ? (
        <div className="bg-mist border-rule relative h-32 overflow-hidden rounded-md border">
          <Photo
            src={value}
            alt="The picture you chose"
            sizes="400px"
            className="object-contain"
            fallback={
              <p className="text-red p-4 text-sm">
                This picture cannot be opened. Upload it again, or paste another link.
              </p>
            }
          />
        </div>
      ) : null}
    </Field>
  );
}
