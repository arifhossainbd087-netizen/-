import React, { useState, useEffect } from 'react';
import { resolveStoredImageUrl, getCachedImageUrlSync } from '../services/imageStorage';

interface StoredImageProps {
  src?: string | null;
  alt: string;
  className?: string;
  fallback?: React.ReactNode;
}

export const StoredImage: React.FC<StoredImageProps> = ({
  src,
  alt,
  className = '',
  fallback = null
}) => {
  const [resolvedSrc, setResolvedSrc] = useState<string>(() => getCachedImageUrlSync(src));
  const [loading, setLoading] = useState<boolean>(!getCachedImageUrlSync(src));
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    let isMounted = true;
    if (!src || !src.trim()) {
      setResolvedSrc('');
      setLoading(false);
      return;
    }

    const cached = getCachedImageUrlSync(src);
    if (cached) {
      setResolvedSrc(cached);
      setLoading(false);
      return;
    }

    setLoading(true);
    setHasError(false);
    resolveStoredImageUrl(src)
      .then((resolved) => {
        if (isMounted) {
          if (resolved) {
            setResolvedSrc(resolved);
          } else {
            setHasError(true);
          }
          setLoading(false);
        }
      })
      .catch(() => {
        if (isMounted) {
          setHasError(true);
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [src]);

  if (!src || hasError) {
    return <>{fallback}</>;
  }

  if (loading && !resolvedSrc) {
    return (
      <div className={`animate-pulse bg-stone-200/70 ${className}`} />
    );
  }

  return (
    <img
      src={resolvedSrc || src}
      alt={alt}
      onError={() => setHasError(true)}
      className={className}
    />
  );
};
