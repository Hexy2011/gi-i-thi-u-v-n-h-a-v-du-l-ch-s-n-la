import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../data/sonLaData';

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
export type VoiceOption = 'Kore' | 'Puck';

const RATES = [0.9, 1, 1.2];
const MAX_CHUNK_LEN = 145;
const RV_SCRIPT_BASE = 'https://code.responsivevoice.org/responsivevoice.js';

interface ResponsiveVoiceParams {
  pitch?: number;
  rate?: number;
  volume?: number;
  onstart?: () => void;
  onend?: () => void;
  onerror?: (err?: unknown) => void;
}

interface ResponsiveVoiceAPI {
  speak: (text: string, voiceName?: string, params?: ResponsiveVoiceParams) => void;
  cancel: () => void;
  pause: () => void;
  resume: () => void;
  isPlaying: () => boolean;
  voiceSupport: () => boolean;
  enableWindowClickHook?: () => void;
}

declare global {
  interface Window {
    responsiveVoice?: ResponsiveVoiceAPI;
  }
}

/** Exact ResponsiveVoice voice names for Vietnamese & UK English */
function getResponsiveVoiceName(lang: Language, voice: VoiceOption): string {
  if (lang === 'vi') {
    return voice === 'Puck' ? 'Vietnamese Male' : 'Vietnamese Female';
  }
  return voice === 'Puck' ? 'UK English Male' : 'UK English Female';
}

/**
 * Splits long narrations strictly into chunks under 150 chars at natural
 * sentence/clause boundaries for seamless sequential playback.
 */
export function splitTextIntoShortChunks(text: string, maxLen = MAX_CHUNK_LEN): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  const sentences = normalized.split(/(?<=[.!?…])\s+/);
  const parts: string[] = [];

  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      parts.push(sentence);
      continue;
    }

    const clauses = sentence.split(/(?<=[,;:])\s+/);
    for (const clause of clauses) {
      if (clause.length <= maxLen) {
        parts.push(clause);
        continue;
      }

      const words = clause.split(' ');
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length <= maxLen) {
          current = candidate;
        } else {
          if (current) parts.push(current);
          current = word.length > maxLen ? word.slice(0, maxLen) : word;
        }
      }
      if (current) parts.push(current);
    }
  }

  const merged: string[] = [];
  let buffer = '';
  for (const p of parts) {
    const clean = p.trim();
    if (!clean) continue;
    const candidate = buffer ? `${buffer} ${clean}` : clean;
    if (candidate.length <= maxLen) {
      buffer = candidate;
    } else {
      if (buffer) merged.push(buffer);
      buffer = clean;
    }
  }
  if (buffer) merged.push(buffer);

  return merged;
}

function selectLocalBrowserVoice(
  voices: SpeechSynthesisVoice[],
  lang: Language,
  preferred: VoiceOption
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;
  const target = lang === 'vi' ? 'vi' : 'en';
  const matches = voices.filter((v) => v.lang.toLowerCase().includes(target));
  if (!matches.length) return null;

  const femaleHints = /female|woman|nu|nữ|linh|mai|lan|huong|ngoc|samantha|victoria|karen|zira|aria|jenny|hoaimy|google tiếng việt/i;
  const maleHints = /male|man|nam|minh|tuan|hung|dung|david|mark|alex|daniel|guy|namminh/i;

  if (preferred === 'Kore') {
    return matches.find((v) => femaleHints.test(v.name)) ?? matches[0];
  }
  return (
    matches.find((v) => maleHints.test(v.name) && !femaleHints.test(v.name)) ??
    matches[0]
  );
}

function buildGoogleTtsUrl(chunk: string, lang: Language): string {
  const tl = lang === 'vi' ? 'vi' : 'en';
  return `https://translate.google.com/translate_tts?ie=UTF-8&tl=${tl}&client=tw-ob&q=${encodeURIComponent(chunk)}`;
}

function hasSpeechSynthesisSupport(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

function getConfiguredRvKey(): string {
  const raw = import.meta.env.VITE_RESPONSIVEVOICE_KEY;
  return typeof raw === 'string' ? raw.trim() : '';
}

function loadResponsiveVoiceScript(key: string): Promise<ResponsiveVoiceAPI | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (window.responsiveVoice?.speak) return Promise.resolve(window.responsiveVoice);

  return new Promise((resolve) => {
    const src = key ? `${RV_SCRIPT_BASE}?key=${encodeURIComponent(key)}` : RV_SCRIPT_BASE;
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src^="${RV_SCRIPT_BASE}"]`
    );

    const finish = () => {
      resolve(window.responsiveVoice?.speak ? window.responsiveVoice : null);
    };

    if (existing && !key) {
      if (window.responsiveVoice?.speak) {
        finish();
        return;
      }
      existing.addEventListener('load', finish, { once: true });
      existing.addEventListener('error', () => resolve(null), { once: true });
      window.setTimeout(finish, 1800);
      return;
    }

    const script = document.createElement('script');
    script.src = src;
    script.async = true;
    script.onload = finish;
    script.onerror = () => resolve(null);
    document.head.appendChild(script);
    window.setTimeout(finish, 2500);
  });
}

export function useAudioGuide(language: Language) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [rate, setRate] = useState(1);
  const [voice, setVoice] = useState<VoiceOption>('Kore');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const engineRef = useRef<'local-mp3' | 'responsivevoice' | 'webspeech' | 'google-tts' | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const localAudioExistsCacheRef = useRef<Map<string, boolean>>(new Map());
  const voicesRef = useRef<SpeechSynthesisVoice[]>([]);
  const activeIdRef = useRef<string | null>(null);
  const sessionTokenRef = useRef<number>(0);
  const lastTextRef = useRef<string>('');
  const chunksRef = useRef<string[]>([]);
  const chunkIdxRef = useRef<number>(0);
  const rateRef = useRef<number>(rate);
  const voiceRef = useRef<VoiceOption>(voice);
  const manualPauseRef = useRef<boolean>(false);
  const progressTimerRef = useRef<number | null>(null);
  const rvWatchdogRef = useRef<number | null>(null);
  const rvElapsedRef = useRef<number>(0);
  const rvDurationRef = useRef<number>(1);
  const rvTickStartRef = useRef<number>(0);

  const clearTimers = useCallback(() => {
    if (progressTimerRef.current !== null) {
      window.clearInterval(progressTimerRef.current);
      progressTimerRef.current = null;
    }
    if (rvWatchdogRef.current !== null) {
      window.clearTimeout(rvWatchdogRef.current);
      rvWatchdogRef.current = null;
    }
  }, []);

  const getAudioElement = useCallback((): HTMLAudioElement => {
    if (!audioElRef.current) {
      const el = new Audio();
      el.setAttribute('referrerpolicy', 'no-referrer');
      el.setAttribute('playsinline', '');
      el.preload = 'auto';
      audioElRef.current = el;
    }
    return audioElRef.current;
  }, []);

  // Load keyed ResponsiveVoice script if configured via VITE_RESPONSIVEVOICE_KEY
  useEffect(() => {
    const key = getConfiguredRvKey();
    if (key) {
      void loadResponsiveVoiceScript(key);
    }
  }, []);

  // Keep browser speech voices updated for fallback mode
  useEffect(() => {
    if (!hasSpeechSynthesisSupport()) return;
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
    if (audioElRef.current) {
      audioElRef.current.playbackRate = rate;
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
    clearTimers();

    if (typeof window !== 'undefined' && window.responsiveVoice?.cancel) {
      try {
        window.responsiveVoice.cancel();
      } catch {
        // Ignore cancel errors
      }
    }

    if (hasSpeechSynthesisSupport()) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore cancel errors
      }
    }

    if (audioElRef.current) {
      const el = audioElRef.current;
      el.onplay = null;
      el.ontimeupdate = null;
      el.onpause = null;
      el.onended = null;
      el.onerror = null;
      el.pause();
      el.removeAttribute('src');
      el.load();
    }

    activeIdRef.current = null;
    setActiveId(null);
    setProgress(0);
    setErrorMessage(null);
    setStatus('idle');
  }, [clearTimers]);

  const startRvProgressTicker = useCallback(
    (id: string, token: number, totalWords: number, resume = false) => {
      if (progressTimerRef.current !== null) {
        window.clearInterval(progressTimerRef.current);
      }
      const wordsPerSec = (language === 'vi' ? 2.6 : 2.5) * rateRef.current;
      const estimatedMs = Math.max(3000, (totalWords / wordsPerSec) * 1000);
      if (!resume) {
        rvElapsedRef.current = 0;
        rvDurationRef.current = estimatedMs;
      }
      rvTickStartRef.current = Date.now();

      progressTimerRef.current = window.setInterval(() => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) {
          if (progressTimerRef.current !== null) {
            window.clearInterval(progressTimerRef.current);
            progressTimerRef.current = null;
          }
          return;
        }
        const elapsed = rvElapsedRef.current + (Date.now() - rvTickStartRef.current);
        const pct = Math.min(96, (elapsed / rvDurationRef.current) * 100);
        setProgress(pct);
      }, 200);
    },
    [language]
  );

  // Fallback B: Chunked free Google Translate TTS (<145 chars, referrerpolicy="no-referrer")
  const playGoogleTtsChunk = useCallback(
    (id: string, index: number, token: number) => {
      if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
      clearTimers();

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

      const el = getAudioElement();
      el.setAttribute('referrerpolicy', 'no-referrer');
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
        if (manualPauseRef.current) return;
        playGoogleTtsChunk(id, index + 1, token);
      };

      el.onerror = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        stop();
      };

      setStatus('playing');
      setErrorMessage(null);
      el.play().catch(() => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        stop();
      });
    },
    [clearTimers, getAudioElement, language, stop]
  );

  // Fallback A: Browser Web Speech API when a real vi/en voice exists locally
  const playWebSpeechChunk = useCallback(
    (id: string, index: number, token: number, useVoice: VoiceOption) => {
      if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
      clearTimers();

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

      try {
        const fresh = window.speechSynthesis.getVoices();
        if (fresh.length) voicesRef.current = fresh;
      } catch {
        // Ignore
      }

      const matched = selectLocalBrowserVoice(voicesRef.current, language, useVoice);
      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = language === 'vi' ? 'vi-VN' : 'en-US';
      if (matched) utterance.voice = matched;
      utterance.rate = rateRef.current;
      const localeCount = voicesRef.current.filter((v) =>
        v.lang.toLowerCase().includes(language === 'vi' ? 'vi' : 'en')
      ).length;
      utterance.pitch = useVoice === 'Puck' && localeCount <= 1 ? 0.88 : 1;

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
        const len = Math.max(1, chunks[index].length);
        setProgress(Math.min(99, base + Math.min(1, (event.charIndex || 0) / len) * share));
      };

      utterance.onend = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (manualPauseRef.current) return;
        playWebSpeechChunk(id, index + 1, token, useVoice);
      };

      utterance.onerror = (event) => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        playGoogleTtsChunk(id, index, token);
      };

      try {
        if (index === 0) window.speechSynthesis.cancel();
        setStatus('playing');
        setErrorMessage(null);
        window.speechSynthesis.speak(utterance);
      } catch {
        playGoogleTtsChunk(id, index, token);
      }
    },
    [clearTimers, language, playGoogleTtsChunk, stop]
  );

  const runFallbackEngine = useCallback(
    (id: string, token: number, useVoice: VoiceOption) => {
      if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
      clearTimers();

      if (hasSpeechSynthesisSupport()) {
        try {
          const fresh = window.speechSynthesis.getVoices();
          if (fresh.length) voicesRef.current = fresh;
        } catch {
          // Ignore
        }
        const localVoice = selectLocalBrowserVoice(voicesRef.current, language, useVoice);
        if (localVoice) {
          playWebSpeechChunk(id, 0, token, useVoice);
          return;
        }
      }

      playGoogleTtsChunk(id, 0, token);
    },
    [clearTimers, language, playGoogleTtsChunk, playWebSpeechChunk]
  );

  // Primary Online Engine: ResponsiveVoice JS (Vietnamese Female/Male & UK English Female/Male)
  const playWithResponsiveVoice = useCallback(
    (id: string, text: string, token: number, useVoice: VoiceOption, rv: ResponsiveVoiceAPI) => {
      if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;

      engineRef.current = 'responsivevoice';
      const voiceName = getResponsiveVoiceName(language, useVoice);
      const wordCount = Math.max(1, text.split(/\s+/).length);
      let started = false;
      let fellBack = false;

      const triggerFallback = () => {
        if (fellBack || sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        fellBack = true;
        try {
          rv.cancel();
        } catch {
          // Ignore
        }
        runFallbackEngine(id, token, useVoice);
      };

      setStatus('playing');
      setErrorMessage(null);
      startRvProgressTicker(id, token, wordCount, false);

      // Watchdog: if ResponsiveVoice fails to start (e.g. missing API key / network block),
      // silently transition to local voice or chunked TTS fallback.
      rvWatchdogRef.current = window.setTimeout(() => {
        if (!started && !manualPauseRef.current) {
          triggerFallback();
        }
      }, 2800);

      try {
        rv.cancel();
        rv.speak(text, voiceName, {
          rate: rateRef.current,
          volume: 1,
          onstart: () => {
            if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
            started = true;
            if (rvWatchdogRef.current !== null) {
              window.clearTimeout(rvWatchdogRef.current);
              rvWatchdogRef.current = null;
            }
            setStatus('playing');
            setErrorMessage(null);
          },
          onend: () => {
            if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
            if (manualPauseRef.current || fellBack) return;
            clearTimers();
            setProgress(100);
            window.setTimeout(() => {
              if (sessionTokenRef.current === token && activeIdRef.current === id) {
                stop();
              }
            }, 250);
          },
          onerror: () => {
            triggerFallback();
          },
        });
      } catch {
        triggerFallback();
      }
    },
    [clearTimers, language, runFallbackEngine, startRvProgressTicker, stop]
  );

  // Optional local MP3 player (/audio/${id}-${lang}.mp3) if user later adds recorded files
  const playLocalMp3 = useCallback(
    (id: string, url: string, text: string, token: number, useVoice: VoiceOption) => {
      if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;

      engineRef.current = 'local-mp3';
      const el = getAudioElement();
      el.setAttribute('referrerpolicy', 'no-referrer');
      el.playbackRate = rateRef.current;
      el.src = url;

      el.onplay = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        setStatus('playing');
        setErrorMessage(null);
      };

      el.ontimeupdate = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (el.duration && Number.isFinite(el.duration) && el.duration > 0) {
          setProgress(Math.min(100, (el.currentTime / el.duration) * 100));
        }
      };

      el.onpause = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (manualPauseRef.current && !el.ended) {
          setStatus('paused');
        }
      };

      el.onended = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        setProgress(100);
        window.setTimeout(() => {
          if (sessionTokenRef.current === token && activeIdRef.current === id) {
            stop();
          }
        }, 250);
      };

      el.onerror = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        localAudioExistsCacheRef.current.set(url, false);
        if (window.responsiveVoice?.speak) {
          playWithResponsiveVoice(id, text, token, useVoice, window.responsiveVoice);
        } else {
          runFallbackEngine(id, token, useVoice);
        }
      };

      setStatus('playing');
      setErrorMessage(null);
      el.play().catch(() => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        localAudioExistsCacheRef.current.set(url, false);
        if (window.responsiveVoice?.speak) {
          playWithResponsiveVoice(id, text, token, useVoice, window.responsiveVoice);
        } else {
          runFallbackEngine(id, token, useVoice);
        }
      });
    },
    [getAudioElement, playWithResponsiveVoice, runFallbackEngine, stop]
  );

  // Silent background check so local MP3 files get discovered without delaying click gesture
  const probeLocalAudioInBackground = useCallback(async (url: string) => {
    if (localAudioExistsCacheRef.current.has(url)) return;
    try {
      const controller = new AbortController();
      const t = window.setTimeout(() => controller.abort(), 1200);
      const res = await fetch(url, { method: 'HEAD', signal: controller.signal });
      window.clearTimeout(t);
      const ct = (res.headers.get('content-type') || '').toLowerCase();
      localAudioExistsCacheRef.current.set(url, res.ok && ct.startsWith('audio/'));
    } catch {
      localAudioExistsCacheRef.current.set(url, false);
    }
  }, []);

  const play = useCallback(
    (id: string, text: string, overrideVoice?: VoiceOption) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const useVoice = overrideVoice ?? voiceRef.current;

      sessionTokenRef.current += 1;
      const token = sessionTokenRef.current;
      manualPauseRef.current = false;
      clearTimers();

      if (typeof window !== 'undefined' && window.responsiveVoice?.cancel) {
        try {
          window.responsiveVoice.cancel();
        } catch {
          // Ignore
        }
      }
      if (hasSpeechSynthesisSupport()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      if (audioElRef.current) {
        const el = audioElRef.current;
        el.onplay = null;
        el.ontimeupdate = null;
        el.onpause = null;
        el.onended = null;
        el.onerror = null;
        el.pause();
        el.removeAttribute('src');
      }

      const chunks = splitTextIntoShortChunks(trimmed, MAX_CHUNK_LEN);
      if (!chunks.length) return;

      chunksRef.current = chunks;
      chunkIdxRef.current = 0;
      activeIdRef.current = id;
      lastTextRef.current = trimmed;
      setActiveId(id);
      setProgress(0);
      setErrorMessage(null);

      // 1. If a local MP3 was already verified as present, play it immediately
      const localUrl = `/audio/${encodeURIComponent(id)}-${language}.mp3`;
      if (localAudioExistsCacheRef.current.get(localUrl) === true) {
        playLocalMp3(id, localUrl, trimmed, token, useVoice);
        return;
      }
      // Probe silently in background for future clicks without blocking user gesture
      void probeLocalAudioInBackground(localUrl);

      // 2. Immediately invoke ResponsiveVoice synchronously inside the click handler
      if (typeof window !== 'undefined' && window.responsiveVoice?.speak) {
        playWithResponsiveVoice(id, trimmed, token, useVoice, window.responsiveVoice);
        return;
      }

      // If ResponsiveVoice script hasn't finished downloading yet, load it then speak
      setStatus('playing');
      void loadResponsiveVoiceScript(getConfiguredRvKey()).then((rv) => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (rv) {
          playWithResponsiveVoice(id, trimmed, token, useVoice, rv);
        } else {
          runFallbackEngine(id, token, useVoice);
        }
      });
    },
    [clearTimers, language, playLocalMp3, playWithResponsiveVoice, probeLocalAudioInBackground, runFallbackEngine]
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
          if (engineRef.current === 'responsivevoice' && window.responsiveVoice?.pause) {
            if (progressTimerRef.current !== null) {
              rvElapsedRef.current += Date.now() - rvTickStartRef.current;
              window.clearInterval(progressTimerRef.current);
              progressTimerRef.current = null;
            }
            try {
              window.responsiveVoice.pause();
            } catch {
              // Ignore
            }
            setStatus('paused');
            return;
          }
          if ((engineRef.current === 'local-mp3' || engineRef.current === 'google-tts') && audioElRef.current) {
            audioElRef.current.pause();
            setStatus('paused');
            return;
          }
          if (engineRef.current === 'webspeech' && hasSpeechSynthesisSupport()) {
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
          if (engineRef.current === 'responsivevoice' && window.responsiveVoice?.resume) {
            try {
              window.responsiveVoice.resume();
              setStatus('playing');
              const wordCount = Math.max(1, lastTextRef.current.split(/\s+/).length);
              startRvProgressTicker(id, sessionTokenRef.current, wordCount, true);
              return;
            } catch {
              play(id, text);
              return;
            }
          }
          if ((engineRef.current === 'local-mp3' || engineRef.current === 'google-tts') && audioElRef.current) {
            audioElRef.current.play().catch(() => {
              play(id, text);
            });
            setStatus('playing');
            return;
          }
          if (engineRef.current === 'webspeech' && hasSpeechSynthesisSupport()) {
            try {
              if (window.speechSynthesis.paused) {
                window.speechSynthesis.resume();
                setStatus('playing');
                return;
              }
            } catch {
              // Restart current chunk
            }
            const token = ++sessionTokenRef.current;
            playWebSpeechChunk(id, chunkIdxRef.current, token, voiceRef.current);
            return;
          }
        }
      }

      play(id, text);
    },
    [activeId, play, playWebSpeechChunk, startRvProgressTicker, status, stop]
  );

  const cycleRate = useCallback(() => {
    const idx = RATES.indexOf(rate);
    const nextRate = RATES[(idx + 1) % RATES.length];
    setRate(nextRate);

    if (
      activeIdRef.current &&
      lastTextRef.current &&
      status === 'playing' &&
      (engineRef.current === 'responsivevoice' || engineRef.current === 'webspeech')
    ) {
      rateRef.current = nextRate;
      if (engineRef.current === 'responsivevoice') {
        play(activeIdRef.current, lastTextRef.current, voiceRef.current);
      } else {
        const id = activeIdRef.current;
        const resumeIdx = chunkIdxRef.current;
        sessionTokenRef.current += 1;
        const token = sessionTokenRef.current;
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
        playWebSpeechChunk(id, resumeIdx, token, voiceRef.current);
      }
    }
  }, [play, playWebSpeechChunk, rate, status]);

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

  // Stop speech when switching language so voice always matches active language
  useEffect(() => {
    stop();
  }, [language, stop]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      sessionTokenRef.current += 1;
      clearTimers();
      try {
        window.responsiveVoice?.cancel();
      } catch {
        // Ignore
      }
      if (hasSpeechSynthesisSupport()) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      }
      if (audioElRef.current) {
        audioElRef.current.pause();
        audioElRef.current.removeAttribute('src');
        audioElRef.current = null;
      }
    };
  }, [clearTimers]);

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
