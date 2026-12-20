import { useId } from 'react';

/**
 * Authentic, minimal vector cultural motifs inspired by Son La & Northwest Vietnam:
 * - KhauCutMark: iconic crossed wooden roof-crest emblem of Black Thai stilt houses
 * - BrocadeDivider: repeating geometric diamond motif from khan pieu & highland tho cam weaving
 */

interface KhauCutMarkProps {
  className?: string;
}

export function KhauCutMark({ className = 'h-6 w-6' }: KhauCutMarkProps) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      className={className}
      aria-hidden="true"
    >
      {/* Crossed khau cut roof horns */}
      <path
        d="M8.5 7.5L16 15.5L23.5 7.5"
        stroke="#8C2D23"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 5.5L16 10.5L21 5.5"
        stroke="#B5822C"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Traditional stilt-house gable triangle */}
      <path
        d="M6.5 24.5L16 13.5L25.5 24.5"
        stroke="#1C2E4A"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Inner woven diamond center */}
      <path
        d="M16 18.2L19 21.4L16 24.6L13 21.4Z"
        fill="#B5822C"
      />
      {/* Subtle foundation line */}
      <line
        x1="5"
        y1="26.5"
        x2="27"
        y2="26.5"
        stroke="#1B4332"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

interface BrocadeDividerProps {
  className?: string;
  subtle?: boolean;
}

export function BrocadeDivider({ className = '', subtle = false }: BrocadeDividerProps) {
  const rawId = useId();
  const patternId = `sonla-brocade-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const height = subtle ? 'h-[6px]' : 'h-[8px]';
  const opacity = subtle ? 'opacity-70' : 'opacity-95';

  return (
    <div
      className={`w-full overflow-hidden ${height} ${opacity} ${className}`}
      aria-hidden="true"
    >
      <svg
        className="block h-full w-full"
        preserveAspectRatio="none"
        viewBox="0 0 360 8"
      >
        <defs>
          <pattern
            id={patternId}
            width="24"
            height="8"
            patternUnits="userSpaceOnUse"
          >
            {/* Base warm woven strip */}
            <rect width="24" height="8" fill="#EDE7DA" />
            {/* Indigo selvage hairlines */}
            <line x1="0" y1="0.7" x2="24" y2="0.7" stroke="#1C2E4A" strokeWidth="1" />
            <line x1="0" y1="7.3" x2="24" y2="7.3" stroke="#1C2E4A" strokeWidth="1" />
            {/* Repeating Thai / Hmong geometric diamond lozenge */}
            <polygon points="12,1.2 16,4 12,6.8 8,4" fill="#8C2D23" />
            <polygon points="12,2.6 13.8,4 12,5.4 10.2,4" fill="#E3C47E" />
            {/* Flanking forest-green woven chevrons */}
            <polyline
              points="2,2 4.8,4 2,6"
              fill="none"
              stroke="#1B4332"
              strokeWidth="1.05"
              strokeLinecap="square"
            />
            <polyline
              points="22,2 19.2,4 22,6"
              fill="none"
              stroke="#1B4332"
              strokeWidth="1.05"
              strokeLinecap="square"
            />
            {/* Tiny indigo edge pips */}
            <rect x="0" y="3.2" width="1.4" height="1.6" fill="#1C2E4A" />
            <rect x="22.6" y="3.2" width="1.4" height="1.6" fill="#1C2E4A" />
          </pattern>
        </defs>
        <rect width="360" height="8" fill={`url(#${patternId})`} />
      </svg>
    </div>
  );
}
