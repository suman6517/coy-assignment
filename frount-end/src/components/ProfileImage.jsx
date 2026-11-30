import { useLayoutEffect, useRef, useState } from 'react';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  return parts.slice(0, 2).map((part) => part[0]).join('').toUpperCase() || '?';
}

/** Image with a loading placeholder and an initials fallback on failure. */
export default function ProfileImage({
  src,
  name,
  alt,
  className = '',
  imgClassName = '',
  loading = 'lazy',
}) {
  const imgRef = useRef(null);
  const [status, setStatus] = useState(src ? 'loading' : 'error');

  // Runs before paint: a cached image is already complete here, so it can
  // never be stuck at "loading" by a later effect after onLoad has fired.
  useLayoutEffect(() => {
    const image = imgRef.current;

    if (!src || !image) {
      setStatus('error');
      return;
    }

    if (image.complete) {
      setStatus(image.naturalWidth > 0 ? 'loaded' : 'error');
    } else {
      setStatus('loading');
    }
  }, [src]);

  return (
    <div
      className={`relative overflow-hidden bg-gradient-to-br from-brand-100 via-brand-50 to-violet-100 ${className}`}
    >
      {src && (
        <img
          ref={imgRef}
          src={src}
          alt={alt ?? `${name}'s profile`}
          loading={loading}
          draggable="false"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={`h-full w-full object-cover transition-opacity duration-500 ${
            status === 'loaded' ? 'opacity-100' : 'opacity-0'
          } ${imgClassName}`}
        />
      )}

      {src && status === 'loading' && <div className="skeleton-shimmer absolute inset-0" />}

      {status === 'error' && (
        <div className="absolute inset-0 flex items-center justify-center">
          <span className="text-5xl font-extrabold tracking-tight text-brand-500/75">
            {getInitials(name)}
          </span>
        </div>
      )}
    </div>
  );
}
