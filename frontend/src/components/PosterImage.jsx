import { useState } from "react";

export default function PosterImage({ src, alt, className = "" }) {
  const [failedSrc, setFailedSrc] = useState(null);

  if (!src || failedSrc === src) {
    return (
      <div role="img" aria-label={alt} className={`grid place-items-center bg-surface text-center text-sm text-muted ${className}`}>
        No image
      </div>
    );
  }
  return <img src={src} alt={alt} loading="lazy" onError={() => setFailedSrc(src)} className={`object-cover ${className}`} />;
}