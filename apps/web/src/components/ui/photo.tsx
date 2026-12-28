'use client';

import { clientEnv } from '@/lib/env';
import Image, { type ImageProps } from 'next/image';
import { useState, type ReactNode } from 'react';

const RESIZED_HOSTS = ['images.unsplash.com', process.env.NEXT_PUBLIC_R2_PUBLIC_HOST];

/**
 * Next stops the whole page when it is asked to resize a picture it has no rule for, so this follows
 * `remotePatterns` in next.config.ts. Any other link is shown as it is.
 */
const canResize = (src: string) => {
  if (src.startsWith('/') || src.startsWith(`${clientEnv.backendURL}/api/uploads/image/`))
    return true;
  if (!URL.canParse(src)) return false;
  const { hostname } = new URL(src);
  return RESIZED_HOSTS.includes(hostname) || hostname.endsWith('.public.blob.vercel-storage.com');
};

type Props = Omit<ImageProps, 'src' | 'fill' | 'onError'> & { src: string; fallback?: ReactNode };

function LoadedPhoto({ src, alt, fallback = null, ...props }: Props) {
  const [failed, setFailed] = useState(false);
  if (failed) return fallback;
  return (
    <Image
      src={src}
      alt={alt}
      fill
      unoptimized={!canResize(src)}
      onError={() => setFailed(true)}
      // The picture may have failed before React was there to hear it.
      ref={(img) => {
        if (img?.complete && img.naturalWidth === 0) setFailed(true);
      }}
      {...props}
    />
  );
}

/** A picture that fills its box. When there is none, or it cannot be loaded, the fallback takes its place. */
export function Photo(props: Props) {
  return props.src ? <LoadedPhoto key={props.src} {...props} /> : (props.fallback ?? null);
}
