import { useState } from 'react';

interface ProductImageFrameProps {
  src: string | null | undefined;
  alt: string;
  aspectClass?: string;
  className?: string;
}

export function ProductImageFrame({
  src,
  alt,
  aspectClass = 'aspect-[3/4]',
  className = '',
}: ProductImageFrameProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex ${aspectClass} w-full flex-col items-center justify-center bg-[#EAE0D2] px-6 text-center ${className}`}
      >
        <span className="font-editorial text-lg italic text-[#5E4B42]">AAVIRA</span>
        <span className="mt-1 text-[10px] tracking-[0.2em] text-[#847066] uppercase">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <div className={`${aspectClass} w-full overflow-hidden bg-[#EAE0D2] ${className}`}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03]"
      />
    </div>
  );
}
