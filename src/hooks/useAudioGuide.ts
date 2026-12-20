import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../data/sonLaData';

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
export type VoiceOption = 'Kore' | 'Puck';

const RATES = [0.9, 1, 1.2];
const MAX_CHUNK_LEN = 175;

/**
 * Splits long storytelling scripts at natural sentence/clause boundaries
 * so both Web Speech API (Chrome cutoff protection) and Google Translate TTS
 * (~200 char query limit) play the entire narration seamlessly.
 */
function splitIntoChunks(text: string, maxLen = MAX_CHUNK_LEN): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  const sentences = normalized.split(/(?<=[.!?…])\s+/);
  const rawParts: string[] = [];

  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      rawParts.push(sentence);
      continue;
    }

    // Break overly long sentences on natural punctuation
    const clauses = sentence.split(/(?<=[,;:])\s+/);
    for (const clause of clauses) {
      if (clause.length <= maxLen) {
        rawParts.push(clause);
        continue;
      }

      // Final fallback: split on word boundaries
      const words = clause.split(' ');
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length <= maxLen) {
          current = candidate;
        } else {
          if (current) rawParts.push(current);
          current = word;
        }
      }
      if (current) rawParts.push(current);
    }
  }

  // Merge adjacent short pieces so playback flows naturally with fewer requests
  const chunks: string[] = [];
  let buffer = '';
  for (const part of rawParts) {
    const trimmed = part.trim();
    if (!trimmed) continue;
    const candidate = buffer ? `${buffer} ${trimmed}` : trimmed;
    if (candidate.length <= maxLen) {
      buffer = candidate;
    } else {
      if (buffer) chunks.push(buffer);
      buffer = trimmed;
    }
  }
  if (buffer) chunks.push(buffer);

  return chunks;
}

const FEMALE_HINTS = /female|woman|nu|nữ|linh|mai|lan|ha|huong|ngoc|samantha|victoria|karen|zira|aria|jenny|hoaimy|google tiếng việt/i;
const MALE_HINTS = /male|man|nam|minh|tuan|hung|dung|david|mark|alex|daniel|guy|namminh|an\b/i;

function pickPreferredVoice(
  voices: SpeechSynthesisVoice[],
  lang: Language,
  preferred: VoiceOption
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  const prefix = lang === 'vi' ? 'vi' : 'en';
  const targetExact = lang === 'vi' ? 'vi-vn' : 'en-us';

  const matchingLang = voices.filter((v) =>
    v.lang.toLowerCase().replace('_', '-').startsWith(prefix)
  );
  if (!matchingLang.length) return null;

  // Prefer exact locale (vi-VN / en-US) when available
  const exact = matchingLang.filter(
    (v) => v.lang.toLowerCase().replace('_', '-') === targetExact
  );
  const pool = exact.length ? exact : matchingLang;

  if (preferred === 'Kore') {
    const female = pool.find((v) => FEMALE_HINTS.test(v.name));
    if (female) return female;
  } else {
    const male = pool.find(
      (v) => MALE_HINTS.test(v.name) && !FEMALE_HINTS.test(v.name)
    );
    if (male) return male;
  }

  return pool[0];
}

function buildGoogleTtsUrl(chunk: string, lang: Language): string {
  const tl = lang === 'vi' ? 'vi' : 'en';
  return `https://translate.google.com/translate_tts?ie=UTF-8&tl=${tl}&client=tw-ob&q=${encodeURIComponent(chunk)}`;
}

export function useAudioGuide(language: Language) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [rate, setRate] = useState(1);
  const [voice, setVoice] = useState<VoiceOption>('Kore');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const engineRef = useRef<'webspeech' | 'google-tts' | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const activeIdRef = useRef<string | null>(null);
  const sessionTokenRef = useRef<number>(0);
  const lastTextRef = useRef<string>('');
  const chunksRef = useRef<string[]>([]);
  const chunkIdxRef = useRef<number>(0);
  const rateRef = useRef<number>(rate);
  const voiceRef = useRef<VoiceOption>(voice);
  const manualPauseRef = useRef<boolean>(false);

  // Keep browser speech voices updated (Chrome loads them asynchronously)
  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;

    const loadVoices = () => {
      try {
        voicesRef.current = window.speechSynthesis.getVoices();
      } catch {
        voicesRef.current = [];
      }
    };

    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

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
    sessionTokenRef.current += 1;
    manualPauseRef.current = false;
    engineRef.current = null;
    chunksRef.current = [];
    chunkIdxRef.current = 0;

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore browser cancel errors
      }
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.removeAttribute('src');
      audioRef.current.load();
      audioRef.current = null;
    }

    activeIdRef.current = null;
    setActiveId(null);
    setProgress(0);
    setErrorMessage(null);
    setStatus('idle');
  }, []);

  // Plays chunk-by-chunk using free Google Translate TTS MP3 stream (no API key required)
  const playGoogleTtsChunk = useCallback(
    (id: string, index: number, token: number) => {
      if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;

      const chunks = chunksRef.current;
      if (index >= chunks.length) {
        setProgress(100);
        window.setTimeout(() => {
          if (sessionTokenRef.current === token && activeIdRef.current === id) {
            stop();
          }
        }, 250);
        return;
      }

      chunkIdxRef.current = index;
      engineRef.current = 'google-tts';

      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current = null;
      }

      const el = new Audio();
      // no-referrer ensures Google Translate TTS serves audio/mpeg cleanly in browsers
      el.setAttribute('referrerpolicy', 'no-referrer');
      el.preload = 'auto';
      el.playbackRate = rateRef.current;
      el.src = buildGoogleTtsUrl(chunks[index], language);

      el.onplay = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        setStatus('playing');
        setErrorMessage(null);
      };

      el.ontimeupdate = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        const base = (index / chunks.length) * 100;
        const share = 100 / chunks.length;
        const part =
          el.duration && Number.isFinite(el.duration) && el.duration > 0
            ? (el.currentTime / el.duration) * share
            : 0;
        setProgress(Math.min(100, base + part));
      };

      el.onpause = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (manualPauseRef.current && !el.ended) {
          setStatus('paused');
        }
      };

      el.onended = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        playGoogleTtsChunk(id, index + 1, token);
      };

      el.onerror = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        setStatus('error');
        setErrorMessage(
          language === 'vi'
            ? 'Không thể phát luồng âm thanh miễn phí lúc này. Vui lòng kiểm tra kết nối mạng và thử lại.'
            : 'Unable to play the free audio stream right now. Please check your connection and try again.'
        );
      };

      audioRef.current = el;
      el.play().catch(() => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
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

  // Plays chunk-by-chunk using browser Web Speech API with exact vi-VN / en-US voice
  const playWebSpeechChunk = useCallback(
    (id: string, index: number, token: number, selectedVoice: SpeechSynthesisVoice, useVoice: VoiceOption) => {
      if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;

      const chunks = chunksRef.current;
      if (index >= chunks.length) {
        setProgress(100);
        window.setTimeout(() => {
          if (sessionTokenRef.current === token && activeIdRef.current === id) {
            stop();
          }
        }, 250);
        return;
      }

      chunkIdxRef.current = index;
      engineRef.current = 'webspeech';

      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.voice = selectedVoice;
      utterance.lang = language === 'vi' ? 'vi-VN' : 'en-US';
      utterance.rate = rateRef.current;
      // Subtle pitch cue if the device only provides one voice per locale
      const matchingCount = voicesRef.current.filter((v) =>
        v.lang.toLowerCase().replace('_', '-').startsWith(language === 'vi' ? 'vi' : 'en')
      ).length;
      utterance.pitch =
        useVoice === 'Puck' && matchingCount <= 1 ? 0.88 : 1;

      utterance.onstart = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        setStatus('playing');
        setErrorMessage(null);
        setProgress(Math.min(99, (index / chunks.length) * 100));
      };

      utterance.onboundary = (event) => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        const base = (index / chunks.length) * 100;
        const share = 100 / chunks.length;
        const chunkLen = Math.max(1, chunks[index].length);
        const charFrac = Math.min(1, (event.charIndex || 0) / chunkLen);
        setProgress(Math.min(99, base + charFrac * share));
      };

      utterance.onend = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (manualPauseRef.current) return;
        playWebSpeechChunk(id, index + 1, token, selectedVoice, useVoice);
      };

      utterance.onerror = (event) => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        // Seamless automatic fallback to free Google Translate TTS stream
        setStatus('loading');
        playGoogleTtsChunk(id, index, token);
      };

      window.speechSynthesis.speak(utterance);
    },
    [language, playGoogleTtsChunk, stop]
  );

  const play = useCallback(
    (id: string, text: string, overrideVoice?: VoiceOption) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const useVoice = overrideVoice ?? voiceRef.current;

      // Cancel any previous playback immediately
      sessionTokenRef.current += 1;
      const token = sessionTokenRef.current;
      manualPauseRef.current = false;

      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current = null;
      }

      const chunks = splitIntoChunks(trimmed);
      if (!chunks.length) return;

      chunksRef.current = chunks;
      chunkIdxRef.current = 0;
      activeIdRef.current = id;
      lastTextRef.current = trimmed;
      setActiveId(id);
      setProgress(0);
      setErrorMessage(null);

      // Refresh voice list right at click time (required on iOS Safari & Chrome)
      const hasSpeechApi =
        typeof window !== 'undefined' && 'speechSynthesis' in window;
      if (hasSpeechApi) {
        try {
          const fresh = window.speechSynthesis.getVoices();
          if (fresh.length) voicesRef.current = fresh;
        } catch {
          // Ignore
        }
      }

      const preferredVoice = hasSpeechApi
        ? pickPreferredVoice(voicesRef.current, language, useVoice)
        : null;

      // Priority 1: Web Speech API when a real vi-VN / en-US voice is installed on the device
      if (hasSpeechApi && preferredVoice) {
        setStatus('playing');
        playWebSpeechChunk(id, 0, token, preferredVoice, useVoice);
        return;
      }

      // Priority 2: Free Google Translate TTS stream (no API key needed)
      // Crucial for Vietnamese on devices without a local vi-VN voice pack
      setStatus('loading');
      playGoogleTtsChunk(id, 0, token);
    },
    [language, playGoogleTtsChunk, playWebSpeechChunk]
  );

  const togglePlay = useCallback(
    (id: string, text: string) => {
      if (activeId === id) {
        if (status === 'loading') {
          stop();
          return;
        }

        if (status === 'playing') {
          manualPauseRef.current = true;
          if (engineRef.current === 'google-tts' && audioRef.current) {
            audioRef.current.pause();
            setStatus('paused');
            return;
          }
          if (engineRef.current === 'webspeech' && 'speechSynthesis' in window) {
            try {
              window.speechSynthesis.pause();
            } catch {
              // Ignore
            }
            setStatus('paused');
            return;
          }
        }

        if (status === 'paused') {
          manualPauseRef.current = false;
          if (engineRef.current === 'google-tts' && audioRef.current) {
            audioRef.current.play().catch(() => {
              play(id, text);
            });
            setStatus('playing');
            return;
          }
          if (engineRef.current === 'webspeech' && 'speechSynthesis' in window) {
            try {
              window.speechSynthesis.resume();
              setStatus('playing');
              return;
            } catch {
              play(id, text);
              return;
            }
          }
        }
      }

      play(id, text);
    },
    [activeId, play, status, stop]
  );

  const cycleRate = useCallback(() => {
    const idx = RATES.indexOf(rate);
    const nextRate = RATES[(idx + 1) % RATES.length];
    setRate(nextRate);

    // For Web Speech API, restart from the current chunk so the new rate applies immediately
    if (
      engineRef.current === 'webspeech' &&
      activeIdRef.current &&
      chunksRef.current.length &&
      status === 'playing' &&
      'speechSynthesis' in window
    ) {
      const id = activeIdRef.current;
      const resumeIdx = chunkIdxRef.current;
      const preferredVoice = pickPreferredVoice(voicesRef.current, language, voiceRef.current);
      if (preferredVoice) {
        rateRef.current = nextRate;
        sessionTokenRef.current += 1;
        const token = sessionTokenRef.current;
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        playWebSpeechChunk(id, resumeIdx, token, preferredVoice, voiceRef.current);
      }
    }
  }, [language, playWebSpeechChunk, rate, status]);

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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      sessionTokenRef.current += 1;
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.removeAttribute('src');
        audioRef.current = null;
      }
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
