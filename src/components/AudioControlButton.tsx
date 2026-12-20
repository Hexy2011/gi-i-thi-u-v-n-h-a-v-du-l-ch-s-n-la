import { Loader2, Pause, Volume2 } from 'lucide-react';
import type { Language } from '../data/sonLaData';
import type { PlaybackStatus } from '../hooks/useAudioGuide';

interface AudioControlButtonProps {
  itemId: string;
  activeId: string | null;
  status: PlaybackStatus;
  language: Language;
  onToggle: () => void;
  variant?: 'inline' | 'primary';
}

export function AudioControlButton({
  itemId,
  activeId,
  status,
  language,
  onToggle,
  variant = 'inline',
}: AudioControlButtonProps) {
  const isCurrent = activeId === itemId;
  const isLoading = isCurrent && status === 'loading';
  const isPlaying = isCurrent && status === 'playing';
  const isPaused = isCurrent && status === 'paused';

  const label = isLoading
    ? language === 'vi'
      ? 'Đang tải giọng...'
      : 'Loading voice...'
    : isPlaying
      ? language === 'vi'
        ? 'Tạm dừng'
        : 'Pause'
      : isPaused
        ? language === 'vi'
          ? 'Tiếp tục nghe'
          : 'Resume'
        : language === 'vi'
          ? 'Nghe tiếng Việt'
          : 'Listen in EN';

  if (variant === 'primary') {
    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onToggle();
        }}
        className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#143326] cursor-pointer"
        aria-pressed={isPlaying}
        aria-busy={isLoading}
      >
        {isLoading ? (
          <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
        ) : isPlaying ? (
          <span className="flex h-3.5 items-end gap-[2px]" aria-hidden="true">
            <span className="w-[2.5px] h-full rounded-full bg-white animate-audio-bar-1" />
            <span className="w-[2.5px] h-full rounded-full bg-white animate-audio-bar-2" />
            <span className="w-[2.5px] h-full rounded-full bg-white animate-audio-bar-3" />
          </span>
        ) : (
          <Volume2 className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <span>{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        onToggle();
      }}
      className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
        isPlaying
          ? 'bg-[#1B4332] text-white'
          : isLoading
            ? 'bg-[#E5EFE9] text-[#1B4332]'
            : isPaused
              ? 'bg-[#E5EFE9] text-[#1B4332] border border-[#1B4332]/25'
              : 'bg-[#EDE7DA] text-[#1C2E4A] hover:bg-[#E2DAC9]'
      }`}
      aria-pressed={isPlaying}
      aria-busy={isLoading}
      aria-label={label}
    >
      {isLoading ? (
        <Loader2 className="h-3.5 w-3.5 shrink-0 animate-spin" aria-hidden="true" />
      ) : isPlaying ? (
        <Pause className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
      ) : (
        <Volume2 className="h-3.5 w-3.5 shrink-0 text-[#8C2D23]" aria-hidden="true" />
      )}
      <span>{label}</span>
    </button>
  );
}
