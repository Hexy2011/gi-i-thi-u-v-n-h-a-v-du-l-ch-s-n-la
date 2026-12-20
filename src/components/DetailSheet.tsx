import { useEffect, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Link2,
  Loader2,
  MapPin,
  Pause,
  Play,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import {
  buildFullNarrationScript,
  IMAGE_SOURCE_CREDITS,
  parseEthnicName,
  type Language,
  type SelectedEntry,
} from '../data/sonLaData';
import type { PlaybackStatus, VoiceOption } from '../hooks/useAudioGuide';
import { EntryMedia } from './EntryMedia';
import { BrocadeDivider } from './SonLaMotifs';

interface DetailSheetProps {
  entry: SelectedEntry;
  language: Language;
  audioActiveId: string | null;
  audioStatus: PlaybackStatus;
  audioProgress: number;
  audioRate: number;
  audioVoice: VoiceOption;
  audioError: string | null;
  onToggleAudio: (id: string, script: string) => void;
  onStopAudio: () => void;
  onCycleRate: () => void;
  onChangeVoice: (voice: VoiceOption) => void;
  onClose: () => void;
  onPrev: (() => void) | null;
  onNext: (() => void) | null;
  prevLabel?: string;
  nextLabel?: string;
}

export function DetailSheet({
  entry,
  language,
  audioActiveId,
  audioStatus,
  audioProgress,
  audioRate,
  audioVoice,
  audioError,
  onToggleAudio,
  onStopAudio,
  onCycleRate,
  onChangeVoice,
  onClose,
  onPrev,
  onNext,
  prevLabel,
  nextLabel,
}: DetailSheetProps) {
  const [copied, setCopied] = useState(false);

  // Close with Escape key & lock background scroll
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKey);
    };
  }, [onClose]);

  useEffect(() => {
    setCopied(false);
  }, [entry.item.id]);

  const id = entry.item.id;
  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?id=${encodeURIComponent(id)}&lang=${language}`
      : `?id=${id}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      const input = document.createElement('input');
      input.value = shareUrl;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const parsedEthnic =
    entry.tab === 'dantoc' ? parseEthnicName(entry.item.name[language]) : null;

  const titleText = parsedEthnic ? parsedEthnic.label : entry.item.name[language];

  // Every card across all 4 tabs reads the FULL detailed information provided by the user!
  const audioScript = buildFullNarrationScript(entry, language);
  const imageCredit = IMAGE_SOURCE_CREDITS[id];

  const isCurrentAudio = audioActiveId === id;
  const isLoading = isCurrentAudio && audioStatus === 'loading';
  const isPlaying = isCurrentAudio && audioStatus === 'playing';
  const isPaused = isCurrentAudio && audioStatus === 'paused';

  const kickerText =
    entry.tab === 'ditich'
      ? entry.item.rank[language]
      : entry.tab === 'danhthang'
        ? entry.item.highlight[language]
        : entry.tab === 'nghethuat'
          ? entry.item.type === 'art'
            ? language === 'vi'
              ? 'Nghệ thuật dân gian'
              : 'Traditional Art'
            : language === 'vi'
              ? 'Ẩm thực bản địa'
              : 'Local Cuisine'
          : language === 'vi'
            ? 'Cộng đồng 12 dân tộc Sơn La'
            : '12 Ethnic Groups of Son La';

  const locationText =
    entry.tab === 'ditich' || entry.tab === 'danhthang'
      ? entry.item.location[language]
      : null;

  const bodyText =
    entry.tab === 'ditich' || entry.tab === 'danhthang'
      ? entry.item.summary[language]
      : entry.tab === 'dantoc'
        ? entry.item.features[language]
        : entry.item.description[language];

  const videoUrl =
    entry.tab === 'ditich' || entry.tab === 'danhthang'
      ? entry.item.videoUrl
      : '';

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="detail-sheet-title"
    >
      {/* Dimmed backdrop */}
      <button
        type="button"
        aria-label={language === 'vi' ? 'Đóng' : 'Close'}
        onClick={onClose}
        className="animate-backdrop-in fixed inset-0 h-full w-full bg-[#1C2E4A]/55 backdrop-blur-[2px] cursor-default"
      />

      {/* Bottom Sheet (mobile) / Editorial Dialog (desktop) */}
      <div className="animate-sheet-up relative z-10 flex max-h-[90dvh] w-full max-w-2xl flex-col overflow-hidden rounded-t-3xl bg-[#F7F3EA] shadow-2xl sm:max-h-[88vh] sm:rounded-2xl">
        {/* Drag handle on mobile */}
        <div className="flex shrink-0 items-center justify-center pt-2.5 pb-1 sm:hidden" aria-hidden="true">
          <span className="h-1.5 w-10 rounded-full bg-[#C8BEAB]" />
        </div>

        {/* Sticky top control bar inside sheet */}
        <div className="flex shrink-0 items-center justify-between gap-4 border-b border-[#DBD2C0] bg-[#F7F3EA] px-5 py-2.5 sm:px-6 sm:py-3.5">
          <span className="truncate text-xs font-semibold text-[#1C2E4A]">
            {entry.tab === 'ditich'
              ? language === 'vi'
                ? 'Di tích lịch sử'
                : 'Historical Site'
              : entry.tab === 'danhthang'
                ? language === 'vi'
                  ? 'Danh thắng Sơn La'
                  : 'Scenic Landmark'
                : entry.tab === 'dantoc'
                  ? language === 'vi'
                    ? `Dân tộc thứ ${parsedEthnic?.index}`
                    : `Ethnic Group #${parsedEthnic?.index}`
                  : language === 'vi'
                    ? 'Nghệ thuật & Ẩm thực'
                    : 'Arts & Cuisine'}
          </span>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={handleCopyLink}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg px-3 text-xs font-medium text-[#1C2E4A] hover:bg-[#EDE7DA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              title={shareUrl}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 text-[#1B4332]" aria-hidden="true" />
                  <span className="text-[#1B4332]">
                    {language === 'vi' ? 'Đã chép link QR' : 'QR link copied'}
                  </span>
                </>
              ) : (
                <>
                  <Link2 className="h-4 w-4" aria-hidden="true" />
                  <span>{language === 'vi' ? 'Chép link QR' : 'Copy QR link'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label={language === 'vi' ? 'Đóng thẻ bài viết' : 'Close article card'}
              className="inline-flex h-11 w-11 items-center justify-center rounded-lg text-[#1C2E4A] hover:bg-[#EDE7DA] transition-colors cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Scrollable editorial body */}
        <div className="flex-1 overflow-y-auto overscroll-contain">
          {/* Every tab displays verified sharp photograph */}
          <EntryMedia
            id={id}
            alt={titleText}
            aspectClassName="aspect-[16/10]"
            priority
          />
          <BrocadeDivider subtle />
          {imageCredit && (
            <p className="border-b border-[#E3DAC8] bg-[#EFE9DD] px-5 py-1.5 text-[11px] text-[#5A5246] sm:px-8">
              {language === 'vi' ? 'Nguồn ảnh: ' : 'Photo source: '}
              {imageCredit}
            </p>
          )}

          <div className="px-5 py-5 sm:px-8 sm:py-6">
            {/* Unboxed typographic metadata kicker in khan pieu crimson */}
            <p className="text-xs font-semibold text-[#8C2D23]">
              {kickerText}
              {parsedEthnic?.share && (
                <>
                  <span className="mx-1.5 text-[#B5822C]" aria-hidden="true">·</span>
                  <span className="text-[#5A5246]">{parsedEthnic.share}</span>
                </>
              )}
            </p>

            {/* Title */}
            <h2
              id="detail-sheet-title"
              className="mt-2 font-serif text-2xl font-semibold leading-snug tracking-[-0.01em] text-[#1C2E4A] sm:text-3xl"
            >
              {parsedEthnic && (
                <span className="mr-2.5 text-[#8C2D23] font-sans text-lg font-semibold tabular-nums">
                  {parsedEthnic.index}
                </span>
              )}
              {titleText}
            </h2>

            {locationText && (
              <p className="mt-2.5 flex items-start gap-1.5 text-sm text-[#5A5246]">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#8C2D23]" aria-hidden="true" />
                <span>{locationText}</span>
              </p>
            )}

            {/* Embedded Native Vietnamese / English Audio Guide Player */}
            <section
              className="mt-5 rounded-xl border border-[#D4C9B4] bg-[#EDE7DA]/85 p-4"
              aria-label={language === 'vi' ? 'Trình phát thuyết minh giọng Việt' : 'Audio guide player'}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#1C2E4A]">
                  <Volume2 className="h-4 w-4 text-[#8C2D23] shrink-0" aria-hidden="true" />
                  <span>
                    {language === 'vi' ? 'Thuyết minh giọng Việt' : 'Voice Audio Guide'}
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  {/* Female / Male narrator switcher */}
                  <div
                    className="inline-flex items-center rounded-md border border-[#CCC0A9] bg-[#FDFAF4] p-0.5"
                    role="group"
                    aria-label={language === 'vi' ? 'Chọn giọng đọc' : 'Select voice'}
                  >
                    <button
                      type="button"
                      onClick={() => onChangeVoice('Kore')}
                      aria-pressed={audioVoice === 'Kore'}
                      className={`min-h-[30px] rounded px-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        audioVoice === 'Kore'
                          ? 'bg-[#1C2E4A] text-white'
                          : 'text-[#5A5246] hover:text-[#1A1814]'
                      }`}
                    >
                      {language === 'vi' ? 'Giọng nữ' : 'Female'}
                    </button>
                    <button
                      type="button"
                      onClick={() => onChangeVoice('Puck')}
                      aria-pressed={audioVoice === 'Puck'}
                      className={`min-h-[30px] rounded px-2 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        audioVoice === 'Puck'
                          ? 'bg-[#1C2E4A] text-white'
                          : 'text-[#5A5246] hover:text-[#1A1814]'
                      }`}
                    >
                      {language === 'vi' ? 'Giọng nam' : 'Male'}
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={onCycleRate}
                    className="inline-flex min-h-[34px] min-w-[42px] items-center justify-center rounded-md border border-[#CCC0A9] bg-[#FDFAF4] px-2 text-xs font-semibold text-[#1C2E4A] hover:bg-white tabular-nums transition-colors cursor-pointer"
                    aria-label={
                      language === 'vi'
                        ? `Tốc độ đọc ${audioRate}x. Nhấn để đổi`
                        : `Playback speed ${audioRate}x. Tap to change`
                    }
                  >
                    {audioRate}x
                  </button>
                </div>
              </div>

              {/* Controls + Progress bar */}
              <div className="mt-3.5 flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onToggleAudio(id, audioScript)}
                  className="inline-flex min-h-[44px] min-w-[140px] items-center justify-center gap-2 rounded-lg bg-[#1B4332] px-4 py-2 text-sm font-medium text-white hover:bg-[#143326] transition-colors shrink-0 cursor-pointer"
                  aria-busy={isLoading}
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 shrink-0 animate-spin" aria-hidden="true" />
                      <span>{language === 'vi' ? 'Đang tạo giọng...' : 'Loading...'}</span>
                    </>
                  ) : isPlaying ? (
                    <>
                      <Pause className="h-4 w-4 shrink-0" aria-hidden="true" />
                      <span>{language === 'vi' ? 'Tạm dừng' : 'Pause'}</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                      <span>
                        {isPaused
                          ? language === 'vi'
                            ? 'Tiếp tục'
                            : 'Resume'
                          : language === 'vi'
                            ? 'Nghe thuyết minh'
                            : 'Listen'}
                      </span>
                    </>
                  )}
                </button>

                {(isPlaying || isPaused || isLoading) && (
                  <button
                    type="button"
                    onClick={onStopAudio}
                    aria-label={language === 'vi' ? 'Dừng phát' : 'Stop narration'}
                    className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-[#CCC0A9] bg-[#FDFAF4] text-[#1C2E4A] hover:bg-white transition-colors cursor-pointer"
                  >
                    <Square className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  </button>
                )}

                <div className="flex-1 pl-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <span className="text-[11px] font-medium text-[#5A5246]">
                      {isPlaying || isLoading
                        ? language === 'vi'
                          ? 'Đang đọc...'
                          : 'Reading...'
                        : isPaused
                          ? language === 'vi'
                            ? 'Tạm dừng'
                            : 'Paused'
                          : language === 'vi'
                            ? 'Sẵn sàng'
                            : 'Ready'}
                    </span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-[#D8CDBA]">
                    <div
                      className="h-full rounded-full bg-[#8C2D23] transition-[width] duration-150 ease-linear"
                      style={{ width: `${isCurrentAudio ? audioProgress : 0}%` }}
                    />
                  </div>
                </div>
              </div>
            </section>

            {/* Full Storytelling Narrative Transcript */}
            <div className="mt-5 max-w-prose">
              <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#1C2E4A]">
                {language === 'vi' ? 'Lời thuyết minh chi tiết' : 'Full Guide Story'}
              </h3>
              <p className="mt-2 text-[15.5px] leading-[1.78] text-[#26221C]">
                {audioScript}
              </p>
            </div>

            {/* Key Facts Summary from Original Dataset */}
            <div className="mt-5 rounded-xl border border-[#E0D7C5] bg-[#FDFAF4] px-4 py-3.5 max-w-prose">
              <h3 className="text-xs font-semibold uppercase tracking-[0.06em] text-[#8C2D23]">
                {language === 'vi' ? 'Tóm tắt tư liệu' : 'Archive Summary'}
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-[#463F34]">
                {bodyText}
              </p>
            </div>

            {/* Reference video link when present in dataset */}
            {videoUrl && (
              <div className="mt-5 pt-4 border-t border-[#DBD2C0]">
                <a
                  href={videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 text-sm font-medium text-[#1C2E4A] hover:text-[#8C2D23] hover:underline underline-offset-4 transition-colors"
                >
                  <ExternalLink className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>
                    {language === 'vi'
                      ? 'Xem tư liệu video liên quan'
                      : 'Watch related video reference'}
                  </span>
                </a>
              </div>
            )}

            {/* QR Deep Link note */}
            <div className="mt-6 border-t border-[#DBD2C0] pt-4 text-xs text-[#5A5246]">
              <span className="font-semibold text-[#1C2E4A]">
                {language === 'vi' ? 'Đường dẫn QR của thẻ này: ' : 'Direct QR link: '}
              </span>
              <span className="font-mono break-all select-all">
                ?id={id}&amp;lang={language}
              </span>
            </div>
          </div>
        </div>

        {/* Footer Prev/Next navigation */}
        {(onPrev || onNext) && (
          <div className="flex shrink-0 items-center justify-between gap-3 border-t border-[#DBD2C0] bg-[#F7F3EA] px-4 py-2 pb-safe sm:px-6 sm:py-3">
            {onPrev ? (
              <button
                type="button"
                onClick={onPrev}
                className="inline-flex min-h-[44px] max-w-[48%] items-center gap-1.5 rounded-lg px-2 text-left text-xs font-medium text-[#1C2E4A] hover:bg-[#EDE7DA] transition-colors cursor-pointer"
              >
                <ChevronLeft className="h-4 w-4 shrink-0 text-[#8C2D23]" aria-hidden="true" />
                <span className="truncate">
                  {prevLabel || (language === 'vi' ? 'Mục trước' : 'Previous')}
                </span>
              </button>
            ) : (
              <span />
            )}

            {onNext ? (
              <button
                type="button"
                onClick={onNext}
                className="inline-flex min-h-[44px] max-w-[48%] items-center gap-1.5 rounded-lg px-2 text-right text-xs font-medium text-[#1C2E4A] hover:bg-[#EDE7DA] transition-colors cursor-pointer"
              >
                <span className="truncate">
                  {nextLabel || (language === 'vi' ? 'Mục tiếp' : 'Next')}
                </span>
                <ChevronRight className="h-4 w-4 shrink-0 text-[#8C2D23]" aria-hidden="true" />
              </button>
            ) : (
              <span />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
