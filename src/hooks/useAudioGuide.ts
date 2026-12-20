import { useCallback, useEffect, useRef, useState } from 'react';
import type { Language } from '../data/sonLaData';

export type PlaybackStatus = 'idle' | 'loading' | 'playing' | 'paused' | 'error';
export type VoiceOption = 'Kore' | 'Puck';

const RATES = [0.9, 1, 1.2];
// Strictly under 150 chars so Google Translate TTS and mobile Web Speech never truncate or reject
const MAX_CHUNK_LEN = 145;

/**
 * Splits text strictly into chunks under 150 characters along natural
 * sentence/clause boundaries (period, exclamation, question mark, semicolon, comma, space).
 */
export function splitTextIntoShortChunks(text: string, maxLen = MAX_CHUNK_LEN): string[] {
  const normalized = text.replace(/\s+/g, ' ').trim();
  if (!normalized) return [];
  if (normalized.length <= maxLen) return [normalized];

  // Step 1: Split by sentence-ending punctuation
  const sentences = normalized.split(/(?<=[.!?…])\s+/);
  const parts: string[] = [];

  for (const sentence of sentences) {
    if (sentence.length <= maxLen) {
      parts.push(sentence);
      continue;
    }

    // Step 2: Split long sentences by comma / semicolon / colon
    const clauses = sentence.split(/(?<=[,;:])\s+/);
    for (const clause of clauses) {
      if (clause.length <= maxLen) {
        parts.push(clause);
        continue;
      }

      // Step 3: Split oversized clauses cleanly on word boundaries
      const words = clause.split(' ');
      let current = '';
      for (const word of words) {
        const candidate = current ? `${current} ${word}` : word;
        if (candidate.length <= maxLen) {
          current = candidate;
        } else {
          if (current) parts.push(current);
          // Guard against a single token longer than maxLen
          current = word.length > maxLen ? word.slice(0, maxLen) : word;
        }
      }
      if (current) parts.push(current);
    }
  }

  // Merge adjacent very short segments while keeping total strictly under maxLen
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

const FEMALE_HINTS =
  /female|woman|nu|nữ|linh|mai|lan|ha|huong|ngoc|samantha|victoria|karen|zira|aria|jenny|hoaimy|google tiếng việt/i;
const MALE_HINTS =
  /male|man|nam|minh|tuan|hung|dung|david|mark|alex|daniel|guy|namminh/i;

function selectBrowserVoice(
  voices: SpeechSynthesisVoice[],
  lang: Language,
  preferred: VoiceOption
): SpeechSynthesisVoice | null {
  if (!voices.length) return null;

  const target = lang === 'vi' ? 'vi' : 'en';
  const matches = voices.filter((v) => v.lang.toLowerCase().includes(target));
  if (!matches.length) return null;

  if (preferred === 'Kore') {
    const female = matches.find((v) => FEMALE_HINTS.test(v.name));
    if (female) return female;
  } else {
    const male = matches.find(
      (v) => MALE_HINTS.test(v.name) && !FEMALE_HINTS.test(v.name)
    );
    if (male) return male;
  }

  return matches[0];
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

export function useAudioGuide(language: Language) {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [status, setStatus] = useState<PlaybackStatus>('idle');
  const [progress, setProgress] = useState(0);
  const [rate, setRate] = useState(1);
  const [voice, setVoice] = useState<VoiceOption>('Kore');
  // Kept for interface compatibility; misleading autoplay errors are never shown
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const engineRef = useRef<'local-mp3' | 'webspeech' | 'google-tts' | null>(null);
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

  const getAudioElement = useCallback((): HTMLAudioElement => {
    if (!audioElRef.current) {
      const el = new Audio();
      // Required so Google Translate TTS accepts requests on Chrome, Safari, iOS & Android
      el.setAttribute('referrerpolicy', 'no-referrer');
      el.setAttribute('playsinline', '');
      el.preload = 'auto';
      audioElRef.current = el;
    }
    return audioElRef.current;
  }, []);

  // Preload & keep browser speech voices list synced across Chrome & Safari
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
  }, []);

  // Priority 3: Sequential free Google Translate TTS stream (<150 chars per chunk, no-referrer)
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
        // Skip silently back to idle without misleading autoplay messages
        stop();
      };

      setStatus('playing');
      setErrorMessage(null);
      el.play().catch(() => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        // Reset cleanly instead of showing a misleading autoplay-blocked message
        stop();
      });
    },
    [getAudioElement, language, stop]
  );

  // Priority 2: Standard browser Web Speech API with cancel() before speak()
  const playWebSpeechChunk = useCallback(
    (id: string, index: number, token: number, useVoice: VoiceOption) => {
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

      try {
        const fresh = window.speechSynthesis.getVoices();
        if (fresh.length) voicesRef.current = fresh;
      } catch {
        // Ignore voice lookup issues
      }

      const matchedVoice = selectBrowserVoice(voicesRef.current, language, useVoice);
      const utterance = new SpeechSynthesisUtterance(chunks[index]);
      utterance.lang = language === 'vi' ? 'vi-VN' : 'en-US';
      if (matchedVoice) {
        utterance.voice = matchedVoice;
      }
      utterance.rate = rateRef.current;

      const targetPrefix = language === 'vi' ? 'vi' : 'en';
      const localeVoiceCount = voicesRef.current.filter((v) =>
        v.lang.toLowerCase().includes(targetPrefix)
      ).length;
      utterance.pitch =
        useVoice === 'Puck' && localeVoiceCount <= 1 ? 0.88 : 1;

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
        const frac = Math.min(1, (event.charIndex || 0) / len);
        setProgress(Math.min(99, base + frac * share));
      };

      utterance.onend = () => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (manualPauseRef.current) return;
        playWebSpeechChunk(id, index + 1, token, useVoice);
      };

      utterance.onerror = (event) => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        // Fallback to Priority 3 chunked Google Translate TTS on speechSynthesis errors
        playGoogleTtsChunk(id, index, token);
      };

      try {
        // Mandatory cancel() on very first chunk before speaking
        if (index === 0) {
          window.speechSynthesis.cancel();
        }
        setStatus('playing');
        setErrorMessage(null);
        window.speechSynthesis.speak(utterance);
      } catch {
        // Fallback to Priority 3 if speak() throws
        playGoogleTtsChunk(id, index, token);
      }
    },
    [language, playGoogleTtsChunk, stop]
  );

  // Priority 1: Local pre-recorded audio file (/audio/${id}-${lang}.mp3)
  const playLocalMp3 = useCallback(
    (id: string, url: string, token: number, useVoice: VoiceOption) => {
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
        if (hasSpeechSynthesisSupport()) {
          playWebSpeechChunk(id, 0, token, useVoice);
        } else {
          playGoogleTtsChunk(id, 0, token);
        }
      };

      setStatus('playing');
      setErrorMessage(null);
      el.play().catch(() => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        localAudioExistsCacheRef.current.set(url, false);
        if (hasSpeechSynthesisSupport()) {
          playWebSpeechChunk(id, 0, token, useVoice);
        } else {
          playGoogleTtsChunk(id, 0, token);
        }
      });
    },
    [getAudioElement, playGoogleTtsChunk, playWebSpeechChunk, stop]
  );

  const checkLocalAudioExists = useCallback(async (url: string): Promise<boolean> => {
    const cached = localAudioExistsCacheRef.current.get(url);
    if (cached !== undefined) return cached;

    try {
      const controller = new AbortController();
      const timeout = window.setTimeout(() => controller.abort(), 1200);
      const res = await fetch(url, {
        method: 'HEAD',
        signal: controller.signal,
      });
      window.clearTimeout(timeout);

      const contentType = (res.headers.get('content-type') || '').toLowerCase();
      // Guard against SPA fallback returning 200 text/html for missing files
      const exists = res.ok && contentType.startsWith('audio/');
      localAudioExistsCacheRef.current.set(url, exists);
      return exists;
    } catch {
      localAudioExistsCacheRef.current.set(url, false);
      return false;
    }
  }, []);

  const play = useCallback(
    (id: string, text: string, overrideVoice?: VoiceOption) => {
      const trimmed = text.trim();
      if (!trimmed) return;

      const useVoice = overrideVoice ?? voiceRef.current;

      // Cancel any active speech or audio immediately
      sessionTokenRef.current += 1;
      const token = sessionTokenRef.current;
      manualPauseRef.current = false;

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

      const localUrl = `/audio/${encodeURIComponent(id)}-${language}.mp3`;
      const cachedExists = localAudioExistsCacheRef.current.get(localUrl);

      // Fast synchronous path once local file availability is already known
      if (cachedExists === true) {
        playLocalMp3(id, localUrl, token, useVoice);
        return;
      }

      if (cachedExists === false) {
        if (hasSpeechSynthesisSupport()) {
          playWebSpeechChunk(id, 0, token, useVoice);
        } else {
          playGoogleTtsChunk(id, 0, token);
        }
        return;
      }

      // First check if a local recording exists at /audio/${id}-${lang}.mp3
      setStatus('playing');
      void checkLocalAudioExists(localUrl).then((exists) => {
        if (sessionTokenRef.current !== token || activeIdRef.current !== id) return;
        if (exists) {
          playLocalMp3(id, localUrl, token, useVoice);
        } else if (hasSpeechSynthesisSupport()) {
          playWebSpeechChunk(id, 0, token, useVoice);
        } else {
          playGoogleTtsChunk(id, 0, token);
        }
      });
    },
    [checkLocalAudioExists, language, playGoogleTtsChunk, playLocalMp3, playWebSpeechChunk]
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
          if ((engineRef.current === 'local-mp3' || engineRef.current === 'google-tts') && audioElRef.current) {
            audioElRef.current.play().catch(() => {
              // Ignore cleanly; restart playback if element expired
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
              // Fall through to restart current chunk
            }
            const token = ++sessionTokenRef.current;
            playWebSpeechChunk(id, chunkIdxRef.current, token, voiceRef.current);
            return;
          }
        }
      }

      play(id, text);
    },
    [activeId, play, playWebSpeechChunk, status, stop]
  );

  const cycleRate = useCallback(() => {
    const idx = RATES.indexOf(rate);
    const nextRate = RATES[(idx + 1) % RATES.length];
    setRate(nextRate);

    if (
      engineRef.current === 'webspeech' &&
      activeIdRef.current &&
      chunksRef.current.length &&
      status === 'playing' &&
      hasSpeechSynthesisSupport()
    ) {
      const id = activeIdRef.current;
      const resumeIdx = chunkIdxRef.current;
      rateRef.current = nextRate;
      sessionTokenRef.current += 1;
      const token = sessionTokenRef.current;
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
      playWebSpeechChunk(id, resumeIdx, token, voiceRef.current);
    }
  }, [playWebSpeechChunk, rate, status]);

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
