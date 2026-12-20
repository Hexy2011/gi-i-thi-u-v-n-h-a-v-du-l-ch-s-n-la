/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronRight,
  Compass,
  Landmark,
  MapPin,
  Mountain,
  Music2,
  Search,
  Square,
  Users,
  X,
} from 'lucide-react';
import { AudioControlButton } from './components/AudioControlButton';
import { DetailSheet } from './components/DetailSheet';
import { EntryMedia } from './components/EntryMedia';
import { BrocadeDivider, KhauCutMark } from './components/SonLaMotifs';
import {
  buildFullNarrationScript,
  ENTRY_IMAGE_MAP,
  findEntryById,
  normalizeTabParam,
  parseEthnicName,
  sonLaData,
  type ArtOrCuisineItem,
  type EthnicGroup,
  type Language,
  type SelectedEntry,
  type TabKey,
} from './data/sonLaData';
import { useAudioGuide } from './hooks/useAudioGuide';

interface TabConfig {
  key: TabKey;
  label: { vi: string; en: string };
  mobileLabel: { vi: string; en: string };
  count: number;
  icon: typeof Landmark;
}

const TABS: TabConfig[] = [
  {
    key: 'ditich',
    label: { vi: 'Di tích', en: 'Historical Sites' },
    mobileLabel: { vi: 'Di tích', en: 'Heritage' },
    count: sonLaData.historicalSites.length,
    icon: Landmark,
  },
  {
    key: 'danhthang',
    label: { vi: 'Danh thắng', en: 'Landscapes' },
    mobileLabel: { vi: 'Danh thắng', en: 'Scenic' },
    count: sonLaData.scenicSpots.length,
    icon: Mountain,
  },
  {
    key: 'dantoc',
    label: { vi: '12 Dân tộc', en: '12 Ethnic Groups' },
    mobileLabel: { vi: '12 Dân tộc', en: 'Ethnic' },
    count: sonLaData.ethnicGroups.length,
    icon: Users,
  },
  {
    key: 'nghethuat',
    label: { vi: 'Nghệ thuật & Ẩm thực', en: 'Arts & Cuisine' },
    mobileLabel: { vi: 'Nghệ thuật', en: 'Arts' },
    count: sonLaData.artsAndCuisine.length,
    icon: Music2,
  },
];

function getInitialStateFromUrl(): {
  lang: Language;
  tab: TabKey;
  entry: SelectedEntry | null;
} {
  if (typeof window === 'undefined') {
    return { lang: 'vi', tab: 'ditich', entry: null };
  }

  const params = new URLSearchParams(window.location.search);
  const langParam = params.get('lang')?.toLowerCase();
  const savedLang = window.localStorage.getItem('sonla_lang');
  const lang: Language =
    langParam === 'en' || langParam === 'vi'
      ? langParam
      : savedLang === 'en' || savedLang === 'vi'
        ? savedLang
        : 'vi';

  const idParam =
    params.get('id') ??
    params.get('item') ??
    params.get('site') ??
    (window.location.hash ? window.location.hash.replace(/^#/, '') : null);

  if (idParam) {
    const matched = findEntryById(decodeURIComponent(idParam));
    if (matched) {
      return { lang, tab: matched.tab, entry: matched };
    }
  }

  const tabParam = normalizeTabParam(params.get('tab') ?? params.get('category'));
  return { lang, tab: tabParam ?? 'ditich', entry: null };
}

export default function App() {
  const initial = useMemo(() => getInitialStateFromUrl(), []);
  const [language, setLanguage] = useState<Language>(initial.lang);
  const [activeTab, setActiveTab] = useState<TabKey>(initial.tab);
  const [selectedEntry, setSelectedEntry] = useState<SelectedEntry | null>(initial.entry);
  const [artFilter, setArtFilter] = useState<'all' | 'art' | 'cuisine'>('all');
  const [ethnicQuery, setEthnicQuery] = useState('');
  const [heroIdx, setHeroIdx] = useState(0);

  const contentRef = useRef<HTMLElement | null>(null);
  const audio = useAudioGuide(language);

  // Sync HTML lang attribute & title and persist language choice
  useEffect(() => {
    document.documentElement.lang = language;
    document.title =
      language === 'vi'
        ? 'Di sản Sơn La — Cẩm nang Du lịch & Văn hóa Số'
        : 'Son La Heritage — Digital Travel & Culture Guide';
    try {
      window.localStorage.setItem('sonla_lang', language);
    } catch {
      // Ignore storage restrictions
    }
  }, [language]);

  // Keep URL query parameters synchronized for seamless sharing and QR verification
  const syncUrl = useCallback(
    (nextTab: TabKey, nextEntry: SelectedEntry | null, nextLang: Language) => {
      if (typeof window === 'undefined') return;
      const url = new URL(window.location.href);
      url.searchParams.delete('item');
      url.searchParams.delete('site');
      url.searchParams.delete('category');
      url.hash = '';

      url.searchParams.set('lang', nextLang);
      if (nextEntry) {
        url.searchParams.set('tab', nextEntry.tab);
        url.searchParams.set('id', nextEntry.item.id);
      } else {
        url.searchParams.delete('id');
        url.searchParams.set('tab', nextTab);
      }

      window.history.replaceState({}, '', url.toString());
    },
    []
  );

  // Support browser back/forward or dynamic URL changes
  useEffect(() => {
    const handlePopState = () => {
      const state = getInitialStateFromUrl();
      setLanguage(state.lang);
      setActiveTab(state.tab);
      setSelectedEntry(state.entry);
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const handleToggleLanguage = (next: Language) => {
    if (next === language) return;
    setLanguage(next);
    syncUrl(activeTab, selectedEntry, next);
  };

  const handleSelectTab = (tab: TabKey, shouldScroll = false) => {
    setActiveTab(tab);
    setSelectedEntry(null);
    syncUrl(tab, null, language);
    if (shouldScroll && contentRef.current) {
      contentRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenEntry = useCallback(
    (entry: SelectedEntry) => {
      setActiveTab(entry.tab);
      setSelectedEntry(entry);
      syncUrl(entry.tab, entry, language);
    },
    [language, syncUrl]
  );

  const handleCloseEntry = () => {
    setSelectedEntry(null);
    syncUrl(activeTab, null, language);
  };

  // Filtered ethnic groups
  const filteredEthnicGroups = useMemo(() => {
    const q = ethnicQuery.trim().toLowerCase();
    if (!q) return sonLaData.ethnicGroups;
    return sonLaData.ethnicGroups.filter(
      (g) =>
        g.name.vi.toLowerCase().includes(q) ||
        g.name.en.toLowerCase().includes(q) ||
        g.features.vi.toLowerCase().includes(q) ||
        g.features.en.toLowerCase().includes(q)
    );
  }, [ethnicQuery]);

  // Filtered arts & cuisine
  const filteredArts = useMemo(() => {
    if (artFilter === 'all') return sonLaData.artsAndCuisine;
    return sonLaData.artsAndCuisine.filter((item) => item.type === artFilter);
  }, [artFilter]);

  // Previous / Next navigation inside the currently open DetailSheet
  const neighborNav = useMemo(() => {
    if (!selectedEntry) return null;

    if (selectedEntry.tab === 'ditich') {
      const list = sonLaData.historicalSites;
      const idx = list.findIndex((i) => i.id === selectedEntry.item.id);
      const prev = idx > 0 ? list[idx - 1] : null;
      const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
      return {
        onPrev: prev ? () => handleOpenEntry({ tab: 'ditich', item: prev }) : null,
        onNext: next ? () => handleOpenEntry({ tab: 'ditich', item: next }) : null,
        prevLabel: prev?.name[language],
        nextLabel: next?.name[language],
      };
    }

    if (selectedEntry.tab === 'danhthang') {
      const list = sonLaData.scenicSpots;
      const idx = list.findIndex((i) => i.id === selectedEntry.item.id);
      const prev = idx > 0 ? list[idx - 1] : null;
      const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
      return {
        onPrev: prev ? () => handleOpenEntry({ tab: 'danhthang', item: prev }) : null,
        onNext: next ? () => handleOpenEntry({ tab: 'danhthang', item: next }) : null,
        prevLabel: prev?.name[language],
        nextLabel: next?.name[language],
      };
    }

    if (selectedEntry.tab === 'dantoc') {
      const list = sonLaData.ethnicGroups;
      const idx = list.findIndex((i) => i.id === selectedEntry.item.id);
      const prev = idx > 0 ? list[idx - 1] : null;
      const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
      return {
        onPrev: prev ? () => handleOpenEntry({ tab: 'dantoc', item: prev }) : null,
        onNext: next ? () => handleOpenEntry({ tab: 'dantoc', item: next }) : null,
        prevLabel: prev ? parseEthnicName(prev.name[language]).label : undefined,
        nextLabel: next ? parseEthnicName(next.name[language]).label : undefined,
      };
    }

    const list = sonLaData.artsAndCuisine;
    const idx = list.findIndex((i) => i.id === selectedEntry.item.id);
    const prev = idx > 0 ? list[idx - 1] : null;
    const next = idx >= 0 && idx < list.length - 1 ? list[idx + 1] : null;
    return {
      onPrev: prev ? () => handleOpenEntry({ tab: 'nghethuat', item: prev }) : null,
      onNext: next ? () => handleOpenEntry({ tab: 'nghethuat', item: next }) : null,
      prevLabel: prev?.name[language],
      nextLabel: next?.name[language],
    };
  }, [selectedEntry, language, handleOpenEntry]);

  const heroHighlights: Array<{
    entry: SelectedEntry;
    kicker: string;
    label: { vi: string; en: string };
    cta: { vi: string; en: string };
    image: string;
    title: string;
  }> = [
    {
      entry: { tab: 'ditich', item: sonLaData.historicalSites[0] },
      kicker: sonLaData.historicalSites[0].rank[language],
      label: { vi: 'Nhà tù Sơn La', en: 'Son La Prison' },
      cta: { vi: 'Xem Nhà tù Sơn La', en: 'Open Son La Prison' },
      image: ENTRY_IMAGE_MAP[sonLaData.historicalSites[0].id],
      title: sonLaData.historicalSites[0].name[language],
    },
    {
      entry: { tab: 'danhthang', item: sonLaData.scenicSpots[0] },
      kicker: sonLaData.scenicSpots[0].highlight[language],
      label: { vi: 'Đỉnh Tà Xùa', en: 'Ta Xua Peak' },
      cta: { vi: 'Khám phá Tà Xùa', en: 'Explore Ta Xua' },
      image: ENTRY_IMAGE_MAP[sonLaData.scenicSpots[0].id],
      title: sonLaData.scenicSpots[0].name[language],
    },
    {
      entry: { tab: 'nghethuat', item: sonLaData.artsAndCuisine[0] },
      kicker: language === 'vi' ? 'Di sản UNESCO 2021' : 'UNESCO Heritage 2021',
      label: { vi: 'Múa Xòe Thái', en: 'Thai Xoe Dance' },
      cta: { vi: 'Xem Múa Xòe Thái', en: 'Open Xoe Dance' },
      image: ENTRY_IMAGE_MAP[sonLaData.artsAndCuisine[0].id],
      title: sonLaData.artsAndCuisine[0].name[language],
    },
  ];
  const activeHero = heroHighlights[heroIdx] ?? heroHighlights[0];

  const isSpeakingAny =
    audio.status === 'playing' || audio.status === 'paused' || audio.status === 'loading';

  return (
    <div className="min-h-screen bg-[#F7F3EA] text-[#1A1814]">
      {/* Sticky Top Bar (48px mobile + 6px brocade = 54px; keeps total mobile sticky height ≤ 14%) */}
      <header className="sticky top-0 z-30 bg-[#F7F3EA]/96 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between gap-4 px-4 sm:h-[60px] sm:px-6 lg:gap-8 lg:px-8">
          {/* Zone 1: Khau Cut emblem + Single-line brand wordmark */}
          <button
            type="button"
            onClick={() => handleSelectTab('ditich', false)}
            className="inline-flex items-center gap-2 font-serif text-[17px] font-semibold tracking-[-0.015em] text-[#1C2E4A] whitespace-nowrap shrink-0 cursor-pointer sm:text-lg"
          >
            <KhauCutMark className="h-6 w-6 shrink-0" />
            <span>{language === 'vi' ? 'Di sản Sơn La' : 'Son La Heritage'}</span>
          </button>

          {/* Zone 2: Desktop primary navigation (4 tabs) */}
          <nav
            className="hidden md:flex items-center gap-6"
            aria-label={language === 'vi' ? 'Danh mục nội dung' : 'Content categories'}
          >
            {TABS.map((tab) => {
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleSelectTab(tab.key, true)}
                  aria-current={active ? 'page' : undefined}
                  className={`relative py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'text-[#8C2D23] font-semibold'
                      : 'text-[#5A5246] hover:text-[#1C2E4A]'
                  }`}
                >
                  {tab.label[language]}
                  {active && (
                    <span
                      className="absolute inset-x-0 -bottom-[11px] h-[2.5px] bg-[#8C2D23]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: Language toggle (+ quiet stop button only while speech is active) */}
          <div className="flex items-center gap-2 shrink-0">
            {isSpeakingAny && (
              <button
                type="button"
                onClick={audio.stop}
                aria-label={language === 'vi' ? 'Dừng thuyết minh' : 'Stop audio guide'}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-[#8C2D23] text-white transition-colors hover:bg-[#70231B] cursor-pointer"
              >
                <Square className="h-3 w-3 fill-current" aria-hidden="true" />
              </button>
            )}

            <div
              className="inline-flex items-center rounded-lg border border-[#D4C9B4] bg-[#EDE7DA] p-0.5"
              role="group"
              aria-label={language === 'vi' ? 'Chuyển ngôn ngữ' : 'Switch language'}
            >
              <button
                type="button"
                onClick={() => handleToggleLanguage('vi')}
                aria-pressed={language === 'vi'}
                className={`min-h-[30px] min-w-[38px] rounded-md px-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  language === 'vi'
                    ? 'bg-[#1C2E4A] text-[#FDFAF4] shadow-xs'
                    : 'text-[#5A5246] hover:text-[#1C2E4A]'
                }`}
              >
                VN
              </button>
              <button
                type="button"
                onClick={() => handleToggleLanguage('en')}
                aria-pressed={language === 'en'}
                className={`min-h-[30px] min-w-[38px] rounded-md px-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  language === 'en'
                    ? 'bg-[#1C2E4A] text-[#FDFAF4] shadow-xs'
                    : 'text-[#5A5246] hover:text-[#1C2E4A]'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
        <BrocadeDivider subtle />
      </header>

      {/* Main Content Canvas */}
      <main className="mx-auto max-w-6xl px-4 pb-tabbar sm:px-6 md:pb-16 lg:px-8">
        {/* Editorial Hero Section */}
        <section className="py-6 sm:py-10 lg:py-12">
          <div className="grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col justify-center lg:col-span-5">
              <p className="text-xs font-semibold text-[#8C2D23]">
                {language === 'vi'
                  ? 'Sắc màu Tây Bắc · Cẩm nang QR song ngữ'
                  : 'Northwest Heritage · Bilingual QR Guide'}
              </p>

              <h1 className="mt-2.5 font-serif text-[clamp(1.75rem,3.6vw,2.65rem)] font-semibold leading-[1.18] tracking-[-0.02em] text-[#1C2E4A]">
                {sonLaData.projectInfo.title[language]}
              </h1>

              <p className="mt-3 max-w-md text-[14.5px] leading-relaxed text-[#5A5246] sm:text-[15.5px]">
                {sonLaData.projectInfo.subtitle[language]}
              </p>

              {/* Quiet unboxed counts with antique gold separators */}
              <div className="mt-4 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs text-[#5A5246] tabular-nums">
                <span>
                  <strong className="font-semibold text-[#1C2E4A]">
                    {sonLaData.historicalSites.length}
                  </strong>{' '}
                  {language === 'vi' ? 'di tích' : 'relics'}
                </span>
                <span className="text-[#B5822C]" aria-hidden="true">◆</span>
                <span>
                  <strong className="font-semibold text-[#1C2E4A]">
                    {sonLaData.scenicSpots.length}
                  </strong>{' '}
                  {language === 'vi' ? 'danh thắng' : 'landscapes'}
                </span>
                <span className="text-[#B5822C]" aria-hidden="true">◆</span>
                <span>
                  <strong className="font-semibold text-[#1C2E4A]">
                    {sonLaData.ethnicGroups.length}
                  </strong>{' '}
                  {language === 'vi' ? 'dân tộc' : 'ethnic groups'}
                </span>
                <span className="text-[#B5822C]" aria-hidden="true">◆</span>
                <span>
                  <strong className="font-semibold text-[#1C2E4A]">
                    {sonLaData.artsAndCuisine.length}
                  </strong>{' '}
                  {language === 'vi' ? 'nét văn hóa' : 'arts & dishes'}
                </span>
              </div>

              <div className="mt-5 flex flex-wrap items-center gap-3">
                <AudioControlButton
                  itemId={activeHero.entry.item.id}
                  activeId={audio.activeId}
                  status={audio.status}
                  language={language}
                  variant="primary"
                  onToggle={() =>
                    audio.togglePlay(
                      activeHero.entry.item.id,
                      buildFullNarrationScript(activeHero.entry, language)
                    )
                  }
                />
                <button
                  type="button"
                  onClick={() => handleOpenEntry(activeHero.entry)}
                  className="inline-flex min-h-[44px] items-center gap-1 rounded-lg px-3 text-sm font-medium text-[#1C2E4A] hover:bg-[#EDE7DA] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{activeHero.cta[language]}</span>
                  <ChevronRight className="h-4 w-4 text-[#8C2D23]" aria-hidden="true" />
                </button>
              </div>

              <div className="mt-3 flex items-center gap-2 text-xs text-[#5A5246]">
                <span>{language === 'vi' ? 'Giọng đọc:' : 'Voice:'}</span>
                <button
                  type="button"
                  onClick={() => audio.changeVoice('Kore')}
                  aria-pressed={audio.voice === 'Kore'}
                  className={`font-medium transition-colors cursor-pointer ${
                    audio.voice === 'Kore'
                      ? 'text-[#1C2E4A] underline decoration-[#8C2D23] decoration-2 underline-offset-4'
                      : 'text-[#5A5246] hover:text-[#1C2E4A]'
                  }`}
                >
                  {language === 'vi' ? 'Nữ miền Bắc' : 'Female'}
                </button>
                <span className="text-[#B5822C]" aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => audio.changeVoice('Puck')}
                  aria-pressed={audio.voice === 'Puck'}
                  className={`font-medium transition-colors cursor-pointer ${
                    audio.voice === 'Puck'
                      ? 'text-[#1C2E4A] underline decoration-[#8C2D23] decoration-2 underline-offset-4'
                      : 'text-[#5A5246] hover:text-[#1C2E4A]'
                  }`}
                >
                  {language === 'vi' ? 'Nam miền Bắc' : 'Male'}
                </button>
              </div>

              {audio.activeId === activeHero.entry.item.id && audio.errorMessage && (
                <p className="mt-2 text-xs font-medium text-[#8C2D23]" role="alert">
                  {audio.errorMessage}
                </p>
              )}
            </div>

            {/* Hero Focal Photograph with 3-pillar cultural highlight switcher */}
            <div className="flex flex-col gap-2.5 lg:col-span-7">
              <button
                type="button"
                onClick={() => handleOpenEntry(activeHero.entry)}
                className="group relative block flex-1 w-full overflow-hidden rounded-2xl border border-[#D4C9B4] bg-[#EDE7DA] text-left cursor-pointer shadow-xs"
                aria-label={activeHero.title}
              >
                <div className="relative aspect-[16/10] w-full lg:h-full lg:min-h-[300px] lg:aspect-auto">
                  <img
                    src={activeHero.image}
                    alt={activeHero.title}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.02]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-[#131C2B]/85 via-[#131C2B]/25 to-transparent"
                    aria-hidden="true"
                  />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <p className="text-xs font-medium text-[#F0D99D]">
                      {activeHero.kicker}
                    </p>
                    <p className="mt-1 font-serif text-lg font-medium leading-snug text-white sm:text-xl">
                      {activeHero.title}
                    </p>
                  </div>
                </div>
              </button>

              {/* Quiet 3-item highlight switcher */}
              <div
                className="flex items-center gap-2 overflow-x-auto pb-0.5"
                role="tablist"
                aria-label={language === 'vi' ? 'Điểm nhấn nổi bật' : 'Featured highlights'}
              >
                {heroHighlights.map((item, idx) => {
                  const selected = idx === heroIdx;
                  return (
                    <button
                      key={item.entry.item.id}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => setHeroIdx(idx)}
                      className={`min-h-[38px] flex-1 rounded-lg px-2.5 text-xs font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        selected
                          ? 'bg-[#1C2E4A] text-[#FDFAF4]'
                          : 'bg-[#EDE7DA]/80 text-[#5A5246] hover:bg-[#E4DCCB] hover:text-[#1C2E4A]'
                      }`}
                    >
                      {item.label[language]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        <BrocadeDivider className="rounded-sm" />

        {/* Active Tab Section */}
        <section ref={contentRef} className="scroll-mt-16 pt-6 sm:pt-9">
          {/* Section heading & contextual subtitle */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h2 className="font-serif text-2xl font-semibold tracking-[-0.015em] text-[#1C2E4A] sm:text-[28px]">
                {activeTab === 'ditich' &&
                  (language === 'vi' ? 'Di tích lịch sử' : 'Historical Sites')}
                {activeTab === 'danhthang' &&
                  (language === 'vi' ? 'Danh thắng thiên nhiên' : 'Scenic Landscapes')}
                {activeTab === 'dantoc' &&
                  (language === 'vi'
                    ? '12 Dân tộc anh em tại Sơn La'
                    : '12 Ethnic Groups of Son La')}
                {activeTab === 'nghethuat' &&
                  (language === 'vi' ? 'Nghệ thuật & Ẩm thực' : 'Arts & Cuisine')}
              </h2>
              <p className="mt-1 text-sm text-[#5A5246]">
                {activeTab === 'ditich' &&
                  (language === 'vi'
                    ? 'Chạm vào thẻ để đọc câu chuyện đầy đủ hoặc nghe thuyết minh giọng Việt.'
                    : 'Tap any card to read the full story or listen to its voice audio guide.')}
                {activeTab === 'danhthang' &&
                  (language === 'vi'
                    ? 'Độ cao, mùa đẹp nhất và thuyết minh chi tiết các kỳ quan Tây Bắc.'
                    : 'Elevation, best seasons, and rich audio guides for Northwest highlights.')}
                {activeTab === 'dantoc' &&
                  (language === 'vi'
                    ? 'Kiến trúc, trang phục, lễ hội và âm nhạc đặc sắc của 12 cộng đồng.'
                    : 'Architecture, attire, festivals, and music across 12 communities.')}
                {activeTab === 'nghethuat' &&
                  (language === 'vi'
                    ? 'Di sản diễn xướng dân gian và món ngon truyền thống đậm vị núi rừng.'
                    : 'Intangible folk performances and traditional highland delicacies.')}
              </p>
            </div>

            {/* Interactive Filter Bar for Arts & Cuisine */}
            {activeTab === 'nghethuat' && (
              <div
                className="inline-flex items-center rounded-lg border border-[#D4C9B4] bg-[#EDE7DA] p-1 self-start sm:self-auto"
                role="tablist"
                aria-label={language === 'vi' ? 'Lọc nội dung' : 'Filter items'}
              >
                {(
                  [
                    { key: 'all', vi: 'Tất cả', en: 'All' },
                    { key: 'art', vi: 'Nghệ thuật', en: 'Arts' },
                    { key: 'cuisine', vi: 'Ẩm thực', en: 'Cuisine' },
                  ] as const
                ).map((opt) => (
                  <button
                    key={opt.key}
                    type="button"
                    role="tab"
                    aria-selected={artFilter === opt.key}
                    onClick={() => setArtFilter(opt.key)}
                    className={`min-h-[36px] rounded-md px-3 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      artFilter === opt.key
                        ? 'bg-[#1C2E4A] text-[#FDFAF4] shadow-xs'
                        : 'text-[#5A5246] hover:text-[#1C2E4A]'
                    }`}
                  >
                    {opt[language]}
                  </button>
                ))}
              </div>
            )}

            {/* Real Search Input for 12 Ethnic Groups */}
            {activeTab === 'dantoc' && (
              <div className="relative w-full sm:w-64">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#8C2D23]"
                  aria-hidden="true"
                />
                <input
                  type="search"
                  value={ethnicQuery}
                  onChange={(e) => setEthnicQuery(e.target.value)}
                  placeholder={
                    language === 'vi' ? 'Tìm dân tộc, đặc trưng...' : 'Search ethnic group...'
                  }
                  aria-label={language === 'vi' ? 'Tìm kiếm dân tộc' : 'Search ethnic groups'}
                  className="h-11 w-full rounded-lg border border-[#D4C9B4] bg-[#FDFAF4] pl-9 pr-9 text-sm text-[#1A1814] placeholder:text-[#867B6B] transition-colors focus:border-[#1C2E4A] focus:outline-none"
                />
                {ethnicQuery && (
                  <button
                    type="button"
                    onClick={() => setEthnicQuery('')}
                    aria-label={language === 'vi' ? 'Xóa từ khóa' : 'Clear search'}
                    className="absolute right-1 top-1/2 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-md text-[#5A5246] hover:text-[#1C2E4A] cursor-pointer"
                  >
                    <X className="h-4 w-4" aria-hidden="true" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Tab 1: Historical Sites */}
          {activeTab === 'ditich' && (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              {sonLaData.historicalSites.map((site, idx) => (
                <article
                  key={site.id}
                  onClick={() => handleOpenEntry({ tab: 'ditich', item: site })}
                  className={`group flex flex-col overflow-hidden rounded-2xl border border-[#DBD2C0] bg-[#FDFAF4] transition-colors hover:border-[#B5822C] cursor-pointer ${
                    idx === 0 ? 'md:col-span-2 md:grid md:grid-cols-12' : ''
                  }`}
                >
                  <div className={idx === 0 ? 'md:col-span-6' : ''}>
                    <EntryMedia
                      id={site.id}
                      alt={site.name[language]}
                      aspectClassName={idx === 0 ? 'aspect-[16/10] md:h-full md:aspect-auto' : 'aspect-[16/10]'}
                      priority={idx === 0}
                    />
                  </div>

                  <div
                    className={`flex flex-1 flex-col p-5 sm:p-6 ${
                      idx === 0 ? 'md:col-span-6 md:justify-between' : ''
                    }`}
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#8C2D23]">
                        {site.rank[language]}
                      </p>

                      <h3 className="mt-1.5 font-serif text-xl font-semibold leading-snug text-[#1C2E4A] group-hover:text-[#8C2D23] transition-colors">
                        {site.name[language]}
                      </h3>

                      <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#5A5246]">
                        <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8C2D23]/80" aria-hidden="true" />
                        <span>{site.location[language]}</span>
                      </p>

                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#423B31]">
                        {site.summary[language]}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-3 border-t border-[#E6DEC9] pt-3.5">
                      <AudioControlButton
                        itemId={site.id}
                        activeId={audio.activeId}
                        status={audio.status}
                        language={language}
                        onToggle={() =>
                          audio.togglePlay(
                            site.id,
                            buildFullNarrationScript({ tab: 'ditich', item: site }, language)
                          )
                        }
                      />

                      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#1C2E4A] group-hover:text-[#8C2D23] transition-colors whitespace-nowrap shrink-0">
                        <span>{language === 'vi' ? 'Chi tiết' : 'Details'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    {audio.activeId === site.id && audio.status === 'playing' && (
                      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#E3DAC8]">
                        <div
                          className="h-full rounded-full bg-[#8C2D23] transition-[width] duration-150 ease-linear"
                          style={{ width: `${audio.progress}%` }}
                        />
                      </div>
                    )}

                    {audio.activeId === site.id && audio.errorMessage && (
                      <p className="mt-2 text-xs font-medium text-[#8C2D23]" role="alert">
                        {audio.errorMessage}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Tab 2: Scenic Landscapes */}
          {activeTab === 'danhthang' && (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {sonLaData.scenicSpots.map((spot) => (
                <article
                  key={spot.id}
                  onClick={() => handleOpenEntry({ tab: 'danhthang', item: spot })}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#DBD2C0] bg-[#FDFAF4] transition-colors hover:border-[#B5822C] cursor-pointer"
                >
                  <EntryMedia
                    id={spot.id}
                    alt={spot.name[language]}
                    aspectClassName="aspect-[4/3]"
                  />

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-[#1B4332]">
                        {spot.highlight[language]}
                      </p>

                      <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-[#1C2E4A] group-hover:text-[#8C2D23] transition-colors">
                        {spot.name[language]}
                      </h3>

                      <p className="mt-1.5 flex items-start gap-1.5 text-xs text-[#5A5246]">
                        <Compass className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#8C2D23]/80" aria-hidden="true" />
                        <span>{spot.location[language]}</span>
                      </p>

                      <p className="mt-3 line-clamp-3 text-sm leading-relaxed text-[#423B31]">
                        {spot.summary[language]}
                      </p>
                    </div>

                    <div className="mt-5 flex items-center justify-between gap-2 border-t border-[#E6DEC9] pt-3.5">
                      <AudioControlButton
                        itemId={spot.id}
                        activeId={audio.activeId}
                        status={audio.status}
                        language={language}
                        onToggle={() =>
                          audio.togglePlay(
                            spot.id,
                            buildFullNarrationScript({ tab: 'danhthang', item: spot }, language)
                          )
                        }
                      />

                      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#1C2E4A] group-hover:text-[#8C2D23] transition-colors whitespace-nowrap shrink-0">
                        <span>{language === 'vi' ? 'Chi tiết' : 'Details'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    {audio.activeId === spot.id && audio.status === 'playing' && (
                      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#E3DAC8]">
                        <div
                          className="h-full rounded-full bg-[#8C2D23] transition-[width] duration-150 ease-linear"
                          style={{ width: `${audio.progress}%` }}
                        />
                      </div>
                    )}

                    {audio.activeId === spot.id && audio.errorMessage && (
                      <p className="mt-2 text-xs font-medium text-[#8C2D23]" role="alert">
                        {audio.errorMessage}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}

          {/* Tab 3: 12 Ethnic Groups */}
          {activeTab === 'dantoc' && (
            <div className="mt-6">
              {filteredEthnicGroups.length === 0 ? (
                <div className="rounded-2xl border border-[#DBD2C0] bg-[#FDFAF4] px-6 py-12 text-center">
                  <p className="text-sm text-[#5A5246]">
                    {language === 'vi'
                      ? `Không tìm thấy dân tộc nào khớp với “${ethnicQuery}”.`
                      : `No ethnic group matched “${ethnicQuery}”.`}
                  </p>
                  <button
                    type="button"
                    onClick={() => setEthnicQuery('')}
                    className="mt-3 inline-flex min-h-[44px] items-center rounded-lg bg-[#EDE7DA] px-4 text-xs font-medium text-[#1C2E4A] hover:bg-[#E2DAC9] cursor-pointer"
                  >
                    {language === 'vi' ? 'Hiển thị cả 12 dân tộc' : 'Show all 12 groups'}
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
                  {filteredEthnicGroups.map((group: EthnicGroup) => {
                    const parsed = parseEthnicName(group.name[language]);
                    return (
                      <article
                        key={group.id}
                        onClick={() => handleOpenEntry({ tab: 'dantoc', item: group })}
                        className="group flex flex-col overflow-hidden rounded-2xl border border-[#DBD2C0] bg-[#FDFAF4] transition-colors hover:border-[#B5822C] cursor-pointer"
                      >
                        <EntryMedia
                          id={group.id}
                          alt={parsed.label}
                          aspectClassName="aspect-[16/10]"
                        />

                        <div className="flex flex-1 flex-col p-5">
                          <div className="flex-1">
                            <div className="flex items-baseline justify-between gap-3">
                              <span className="font-sans text-xs font-semibold text-[#8C2D23] tabular-nums">
                                {parsed.index}
                              </span>
                              {parsed.share && (
                                <span className="text-xs text-[#5A5246] tabular-nums">
                                  {parsed.share}
                                </span>
                              )}
                            </div>

                            <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-[#1C2E4A] group-hover:text-[#8C2D23] transition-colors">
                              {parsed.label}
                            </h3>

                            <p className="mt-2.5 text-sm leading-relaxed text-[#423B31]">
                              {group.features[language]}
                            </p>
                          </div>

                          <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E6DEC9] pt-3.5">
                            <AudioControlButton
                              itemId={group.id}
                              activeId={audio.activeId}
                              status={audio.status}
                              language={language}
                              onToggle={() =>
                                audio.togglePlay(
                                  group.id,
                                  buildFullNarrationScript({ tab: 'dantoc', item: group }, language)
                                )
                              }
                            />
                            <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#1C2E4A] group-hover:text-[#8C2D23] transition-colors whitespace-nowrap shrink-0">
                              <span>{language === 'vi' ? 'Chi tiết' : 'Details'}</span>
                              <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                            </span>
                          </div>

                          {audio.activeId === group.id && audio.status === 'playing' && (
                            <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#E3DAC8]">
                              <div
                                className="h-full rounded-full bg-[#8C2D23] transition-[width] duration-150 ease-linear"
                                style={{ width: `${audio.progress}%` }}
                              />
                            </div>
                          )}

                          {audio.activeId === group.id && audio.errorMessage && (
                            <p className="mt-2 text-xs font-medium text-[#8C2D23]" role="alert">
                              {audio.errorMessage}
                            </p>
                          )}
                        </div>
                      </article>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Tab 4: Arts & Cuisine */}
          {activeTab === 'nghethuat' && (
            <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredArts.map((item: ArtOrCuisineItem) => (
                <article
                  key={item.id}
                  onClick={() => handleOpenEntry({ tab: 'nghethuat', item })}
                  className="group flex flex-col overflow-hidden rounded-2xl border border-[#DBD2C0] bg-[#FDFAF4] transition-colors hover:border-[#B5822C] cursor-pointer"
                >
                  <EntryMedia
                    id={item.id}
                    alt={item.name[language]}
                    aspectClassName="aspect-[4/3]"
                  />

                  <div className="flex flex-1 flex-col p-5">
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-[#8C2D23]">
                        {item.type === 'art'
                          ? language === 'vi'
                            ? 'Nghệ thuật dân gian'
                            : 'Traditional Art'
                          : language === 'vi'
                            ? 'Ẩm thực bản địa'
                            : 'Local Cuisine'}
                      </p>

                      <h3 className="mt-1.5 font-serif text-lg font-semibold leading-snug text-[#1C2E4A] group-hover:text-[#8C2D23] transition-colors">
                        {item.name[language]}
                      </h3>

                      <p className="mt-2.5 line-clamp-4 text-sm leading-relaxed text-[#423B31]">
                        {item.description[language]}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-[#E6DEC9] pt-3.5">
                      <AudioControlButton
                        itemId={item.id}
                        activeId={audio.activeId}
                        status={audio.status}
                        language={language}
                        onToggle={() =>
                          audio.togglePlay(
                            item.id,
                            buildFullNarrationScript({ tab: 'nghethuat', item }, language)
                          )
                        }
                      />
                      <span className="inline-flex items-center gap-0.5 text-xs font-medium text-[#1C2E4A] group-hover:text-[#8C2D23] transition-colors whitespace-nowrap shrink-0">
                        <span>{language === 'vi' ? 'Chi tiết' : 'Details'}</span>
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                    </div>

                    {audio.activeId === item.id && audio.status === 'playing' && (
                      <div className="mt-3 h-1 w-full overflow-hidden rounded-full bg-[#E3DAC8]">
                        <div
                          className="h-full rounded-full bg-[#8C2D23] transition-[width] duration-150 ease-linear"
                          style={{ width: `${audio.progress}%` }}
                        />
                      </div>
                    )}

                    {audio.activeId === item.id && audio.errorMessage && (
                      <p className="mt-2 text-xs font-medium text-[#8C2D23]" role="alert">
                        {audio.errorMessage}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* Quiet Editorial Footer framed by brocade band */}
        <footer className="mt-12 pt-2 text-xs text-[#5A5246]">
          <BrocadeDivider subtle className="mb-5 rounded-sm" />
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <p className="inline-flex items-center gap-2 font-medium text-[#1C2E4A]">
              <KhauCutMark className="h-4 w-4 shrink-0" />
              <span>{sonLaData.projectInfo.subtitle[language]}</span>
            </p>
            <p className="tabular-nums">
              {language === 'vi'
                ? 'Hỗ trợ mở trực tiếp qua tham số ?id= và ?tab='
                : 'Deep-link enabled via ?id= and ?tab= query parameters'}
            </p>
          </div>
        </footer>
      </main>

      {/* Mobile Thumb-Zone Fixed Bottom Tab Bar (64px height, hidden on desktop) */}
      <nav
        className="fixed bottom-0 left-0 right-0 z-40 border-t border-[#D4C9B4] bg-[#F7F3EA]/96 backdrop-blur-md pb-safe md:hidden"
        aria-label={language === 'vi' ? 'Điều hướng chính' : 'Primary navigation'}
      >
        <div className="grid h-16 grid-cols-4 items-center">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => handleSelectTab(tab.key, true)}
                aria-current={active ? 'page' : undefined}
                className={`relative flex h-full min-h-[44px] flex-col items-center justify-center gap-1 px-1 transition-colors cursor-pointer ${
                  active
                    ? 'text-[#8C2D23]'
                    : 'text-[#5A5246] hover:text-[#1C2E4A]'
                }`}
              >
                {active && (
                  <span
                    className="absolute top-0 inset-x-4 h-[2.5px] rounded-b bg-[#8C2D23]"
                    aria-hidden="true"
                  />
                )}
                <Icon
                  className={`h-[21px] w-[21px] ${active ? 'stroke-[2.2]' : 'stroke-[1.75]'}`}
                  aria-hidden="true"
                />
                <span className="truncate max-w-full text-[11px] font-medium leading-none tracking-[-0.01em] whitespace-nowrap">
                  {tab.mobileLabel[language]}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Detail Bottom Sheet (mobile) / Centered Dialog (desktop) */}
      {selectedEntry && (
        <DetailSheet
          entry={selectedEntry}
          language={language}
          audioActiveId={audio.activeId}
          audioStatus={audio.status}
          audioProgress={audio.progress}
          audioRate={audio.rate}
          audioVoice={audio.voice}
          audioError={audio.errorMessage}
          onToggleAudio={(id, script) => audio.togglePlay(id, script)}
          onStopAudio={audio.stop}
          onCycleRate={audio.cycleRate}
          onChangeVoice={audio.changeVoice}
          onClose={handleCloseEntry}
          onPrev={neighborNav?.onPrev ?? null}
          onNext={neighborNav?.onNext ?? null}
          prevLabel={neighborNav?.prevLabel}
          nextLabel={neighborNav?.nextLabel}
        />
      )}
    </div>
  );
}
