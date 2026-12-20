import { useState } from 'react';
import { ENTRY_IMAGE_MAP, PORTRAIT_IMAGE_IDS } from '../data/sonLaData';
import { HeritagePlate } from './HeritagePlate';

interface EntryMediaProps {
  id: string;
  alt: string;
  aspectClassName?: string;
  className?: string;
  priority?: boolean;
}

/**
 * Renders curated authentic web photography (sourced from Wikimedia Commons)
 * with automatic fallback to bespoke heritage SVG plate if missing or failed.
 */
export function EntryMedia({
  id,
  alt,
  aspectClassName = 'aspect-[4/3]',
  className = '',
  priority = false,
}: EntryMediaProps) {
  const [failed, setFailed] = useState(false);
  const src = ENTRY_IMAGE_MAP[id];
  const isPortrait = PORTRAIT_IMAGE_IDS.has(id);

  return (
    <div className={`relative w-full overflow-hidden bg-[#ECEAE2] ${aspectClassName} ${className}`}>
      {src && !failed ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
            isPortrait ? 'object-top' : 'object-center'
          }`}
        />
      ) : (
        <HeritagePlate id={id} label={alt} />
      )}
    </div>
  );
}
