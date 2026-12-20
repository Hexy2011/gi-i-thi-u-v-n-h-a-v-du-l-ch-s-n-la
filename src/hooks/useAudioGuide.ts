import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../data/sonLaData';

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
export type VoiceOption = 'Kore' | 'Puck';

const RATES = [0.9, 1, 1.2];

export function useAudioGuide(language: Language) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [rate, setRate] = useState(1);
  const [voice, setVoice] = useState<VoiceOption>('Kore');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const blobCacheRef = useRef<Map<string, string>>(new Map());
  const activeIdRef = useRef<string | null>(null);
  const lastTextRef = useRef<string>('');
  const rateRef = useRef<number>(rate);
  const voiceRef = useRef<VoiceOption>(voice);

  useEffect(() => {
    rateRef.current = rate;
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate]);

  useEffect(() => {
    voiceRef.current = voice;
  }, [voice]);

  const stop = useCallback(() => {
    if (abortRef.current) {
      abortRef.current.abort();
      abortRef.current = null;
    }
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = '';
      audioRef.current = null;
    }
    activeIdRef.current = null;
    setActiveId(null);
    setProgress(0);
    setErrorMessage(null);
    setStatus('idle');
  }, []);

  const attachAndPlay = useCallback(
    (id: string, objectUrl: string) => {
      const el = new Audio(objectUrl);
      el.playbackRate = rateRef.current;
      el.preload = 'auto';

      el.ontimeupdate = () => {
        if (activeIdRef.current !== id) return;
        if (el.duration && Number.isFinite(el.duration) && el.duration > 0) {
          setProgress(Math.min(100, (el.currentTime / el.duration) * 100));
        }
      };

      el.onplay = () => {
        if (activeIdRef.current !== id) return;
        setStatus('playing');
        setErrorMessage(null);
      };

      el.onpause = () => {
        if (activeIdRef.current !== id) return;
        if (!el.ended && el.currentTime > 0) {
          setStatus('paused');
        }
      };

      el.onended = () => {
        if (activeIdRef.current !== id) return;
        setProgress(100);
        window.setTimeout(() => {
          if (activeIdRef.current === id) {
            stop();
          }
        }, 280);
      };

      el.onerror = () => {
        if (activeIdRef.current !== id) return;
        setStatus('error');
        setErrorMessage(
          language === 'vi'
            ? 'Không thể phát tệp âm thanh thuyết minh. Vui lòng thử lại.'
            : 'Unable to play the audio narration file. Please try again.'
        );
      };

      audioRef.current = el;
      el.play().catch(() => {
        if (activeIdRef.current !== id) return;
        setStatus('error');
        setErrorMessage(
          language === 'vi'
            ? 'Trình duyệt đã chặn tự động phát. Vui lòng bấm lại nút Nghe.'
            : 'Playback was blocked by the browser. Please tap Listen again.'
        );
      });
    },
    [language, stop]
  );

  const play = useCallback(
    async (id: string, text: string, overrideVoice?: VoiceOption) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const useVoice = overrideVoice ?? voiceRef.current;
      const cacheKey = `${language}|${useVoice}|${trimmed}`;

      // Stop previous audio & cancel pending fetch
      if (abortRef.current) {
        abortRef.current.abort();
        abortRef.current = null;
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }

      activeIdRef.current = id;
      lastTextRef.current = trimmed;
      setActiveId(id);
      setProgress(0);
      setErrorMessage(null);

      // Instant replay from in-browser WAV cache
      const cachedUrl = blobCacheRef.current.get(cacheKey);
      if (cachedUrl) {
        setStatus('playing');
        attachAndPlay(id, cachedUrl);
        return;
      }

      setStatus('loading');
      const controller = new AbortController();
      abortRef.current = controller;

      try {
        const res = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text: trimmed,
            lang: language,
            voice: useVoice,
          }),
          signal: controller.signal,
        });

        if (!res.ok) {
          let errMsg =
            language === 'vi'
              ? 'Không thể tạo thuyết minh giọng Việt lúc này.'
              : 'Unable to generate narration audio right now.';
          try {
            const payload = (await res.json()) as { error?: string };
            if (payload?.error) errMsg = payload.error;
          } catch {
            // Keep default message
          }
          if (activeIdRef.current === id) {
            setStatus('error');
            setErrorMessage(errMsg);
          }
          return;
        }

        const blob = await res.blob();
        if (controller.signal.aborted || activeIdRef.current !== id) {
          return;
        }

        const url = URL.createObjectURL(blob);
        blobCacheRef.current.set(cacheKey, url);
        attachAndPlay(id, url);
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') return;
        if (activeIdRef.current === id) {
          setStatus('error');
          setErrorMessage(
            language === 'vi'
              ? 'Lỗi kết nối khi tải thuyết minh giọng Việt. Vui lòng thử lại.'
              : 'Network error loading audio narration. Please try again.'
          );
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
        }
      }
    },
    [attachAndPlay, language]
  );

  const togglePlay = useCallback(
    (id: string, text: string) => {
      if (activeId === id && audioRef.current) {
        if (status === 'playing') {
          audioRef.current.pause();
          setStatus('paused');
          return;
        }
        if (status === 'paused') {
          audioRef.current.play().catch(() => {
            play(id, text);
          });
          setStatus('playing');
          return;
        }
      }

      if (activeId === id && status === 'loading') {
        stop();
        return;
      }

      play(id, text);
    },
    [activeId, play, status, stop]
  );

  const cycleRate = useCallback(() => {
    const idx = RATES.indexOf(rate);
    const nextRate = RATES[(idx + 1) % RATES.length];
    setRate(nextRate);
  }, [rate]);

  const changeVoice = useCallback(
    (nextVoice: VoiceOption) => {
      if (nextVoice === voiceRef.current) return;
      setVoice(nextVoice);
      if (activeIdRef.current && lastTextRef.current && (status === 'playing' || status === 'paused')) {
        play(activeIdRef.current, lastTextRef.current, nextVoice);
      }
    },
    [play, status]
  );

  // Stop speech when switching language so narration always matches selected language
  useEffect(() => {
    stop();
  }, [language, stop]);

  // Revoke object URLs on unmount
  useEffect(() => {
    const cache = blobCacheRef.current;
    return () => {
      if (abortRef.current) abortRef.current.abort();
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  return {
    activeId,
    status,
    progress,
    rate,
    voice,
    errorMessage,
    play,
    togglePlay,
    stop,
    cycleRate,
    changeVoice,
  };
}
