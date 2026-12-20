interface HeritagePlateProps {
  id: string;
  label: string;
  className?: string;
}

interface PlateTheme {
  top: string;
  bottom: string;
  primary: string;
  secondary: string;
  accent: string;
  ink: string;
  motif: string;
  badge: string;
}

const PLATE_THEMES: Record<string, PlateTheme> = {
  // Historical Sites (rich sunlit travel-poster style)
  'van-bia-que-lam': {
    top: '#D8CDB9',
    bottom: '#A89B82',
    primary: '#3C352B',
    secondary: '#695C49',
    accent: '#9C7847',
    ink: '#F8F5EE',
    motif: 'stele',
    badge: '1440 · Động La',
  },
  'dinh-chu': {
    top: '#EBD9C1',
    bottom: '#C4A07A',
    primary: '#562E18',
    secondary: '#8C5230',
    accent: '#D49E5A',
    ink: '#FDF6EC',
    motif: 'communal',
    badge: '1922 · Mường Tấc',
  },
  'nga-ba-co-noi': {
    top: '#C9D6DE',
    bottom: '#7C8E9A',
    primary: '#232B30',
    secondary: '#9E3E2E',
    accent: '#E0B973',
    ink: '#F7F8F9',
    motif: 'memorial',
    badge: '1954 · QL6 × QL37',
  },

  // Arts & Cuisine (vibrant museum illustrations)
  'mua-chuong-dao': {
    top: '#4A1F1D',
    bottom: '#2B1312',
    primary: '#E6B85C',
    secondary: '#C95A42',
    accent: '#F5E4C3',
    ink: '#F8EFE1',
    motif: 'bell',
    badge: 'Lễ Cấp Sắc · Dao',
  },
  'thit-muoi-chua': {
    top: '#DFC7A9',
    bottom: '#B28B61',
    primary: '#5A3620',
    secondary: '#2E593D',
    accent: '#F0E4D0',
    ink: '#FDF7EE',
    motif: 'jar',
    badge: 'Ủ chum · Dao',
  },
  'banh-giay-mong': {
    top: '#E9E2D2',
    bottom: '#C8BFA8',
    primary: '#3D372C',
    secondary: '#D49B35',
    accent: '#FFFFFF',
    ink: '#2A261E',
    motif: 'cake',
    badge: 'Dúa pả · Mông',
  },

  // 11 Ethnic Groups (authentic cultural textile / brocade artwork)
  'dan-toc-kinh': {
    top: '#DCE6DF',
    bottom: '#9DB8A8',
    primary: '#1E4635',
    secondary: '#C85B5B',
    accent: '#E6D5A8',
    ink: '#173629',
    motif: 'lotus',
    badge: '18% dân số',
  },
  'dan-toc-mong': {
    top: '#1D2F4C',
    bottom: '#101B2E',
    primary: '#E25B45',
    secondary: '#E8B84B',
    accent: '#DCE6F2',
    ink: '#F5F7FA',
    motif: 'hmong',
    badge: '~12% dân số',
  },
  'dan-toc-muong': {
    top: '#243C2E',
    bottom: '#14231B',
    primary: '#D4A548',
    secondary: '#E6D7B6',
    accent: '#8AB094',
    ink: '#F4F1E6',
    motif: 'gong',
    badge: '~8,5% dân số',
  },
  'dan-toc-dao': {
    top: '#521B1B',
    bottom: '#2C0F10',
    primary: '#F0F0EC',
    secondary: '#D9A74A',
    accent: '#C9473A',
    ink: '#FAF6F0',
    motif: 'dao',
    badge: '2,5% dân số',
  },
  'dan-toc-kho-mu': {
    top: '#32383D',
    bottom: '#1D2126',
    primary: '#D9DEE3',
    secondary: '#B8894B',
    accent: '#8FA39B',
    ink: '#F2F4F7',
    motif: 'coins',
    badge: 'Môn – Khơ Me',
  },
  'dan-toc-la-ha': {
    top: '#3A4A3D',
    bottom: '#202B22',
    primary: '#DEC180',
    secondary: '#C97B57',
    accent: '#EAF0E4',
    ink: '#F5F2EA',
    motif: 'bow',
    badge: 'Ngữ hệ Ka-đai',
  },
  'dan-toc-xinh-mun': {
    top: '#52402E',
    bottom: '#2E2319',
    primary: '#E0C08A',
    secondary: '#7B9C6B',
    accent: '#F5EADB',
    ink: '#F8F2E7',
    motif: 'weave',
    badge: 'Đan lát mây tre',
  },
  'dan-toc-khang': {
    top: '#2E3A40',
    bottom: '#1A2328',
    primary: '#D4B47C',
    secondary: '#A65B46',
    accent: '#E2E9EC',
    ink: '#F2F5F7',
    motif: 'turtleRoof',
    badge: 'Nhà mái mai rùa',
  },
  'dan-toc-lao': {
    top: '#1F4B57',
    bottom: '#122D36',
    primary: '#E3C26E',
    secondary: '#D97B59',
    accent: '#D6ECF0',
    ink: '#F2F8FA',
    motif: 'water',
    badge: 'Bun Pi May',
  },
  'dan-toc-tay': {
    top: '#1D2F45',
    bottom: '#101C2B',
    primary: '#E8E3D5',
    secondary: '#72A1B8',
    accent: '#C99F57',
    ink: '#F0F4F7',
    motif: 'tinhLute',
    badge: 'Hát Then · Đàn Tính',
  },
  'dan-toc-hoa': {
    top: '#6E1E1E',
    bottom: '#421012',
    primary: '#EBC265',
    secondary: '#F7E7C4',
    accent: '#C94B38',
    ink: '#FDF4E3',
    motif: 'lantern',
    badge: 'Văn hóa lễ hội',
  },
};

export function HeritagePlate({ id, label, className = '' }: HeritagePlateProps) {
  const t: PlateTheme = PLATE_THEMES[id] ?? {
    top: '#2A4A3A',
    bottom: '#172C22',
    primary: '#E3C26E',
    secondary: '#8DB59D',
    accent: '#F5EFE0',
    ink: '#F5F2EA',
    motif: 'lotus',
    badge: 'Di sản Sơn La',
  };

  const gradId = `plate-grad-${id}`;
  const sunId = `plate-sun-${id}`;

  return (
    <div
      className={`relative h-full w-full overflow-hidden select-none ${className}`}
      aria-label={label}
    >
      <svg
        viewBox="0 0 400 260"
        preserveAspectRatio="xMidYMid slice"
        xmlns="http://www.w3.org/2000/svg"
        className="h-full w-full block"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={t.top} />
            <stop offset="100%" stopColor={t.bottom} />
          </linearGradient>
          <radialGradient id={sunId} cx="50%" cy="42%" r="50%">
            <stop offset="0%" stopColor={t.accent} stopOpacity="0.28" />
            <stop offset="100%" stopColor={t.accent} stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Rich gradient canvas */}
        <rect width="400" height="260" fill={`url(#${gradId})`} />
        <rect width="400" height="260" fill={`url(#${sunId})`} />

        {/* Subtle textile frame */}
        <rect x="14" y="14" width="372" height="232" fill="none" stroke={t.accent} strokeOpacity="0.28" strokeWidth="1" />
        <rect x="20" y="20" width="360" height="220" fill="none" stroke={t.accent} strokeOpacity="0.14" strokeWidth="0.75" />

        {/* Motifs */}
        {t.motif === 'stele' && (
          <g>
            {/* Mountain cliff layers */}
            <path d="M0 198L75 110L155 152L245 78L330 132L400 94V260H0Z" fill={t.secondary} fillOpacity="0.32" />
            <path d="M0 218V122C0 40 120 26 200 26C280 26 400 40 400 122V218" fill="none" stroke={t.primary} strokeOpacity="0.25" strokeWidth="18" />
            {/* Sun disc behind stele */}
            <circle cx="200" cy="118" r="76" fill={t.ink} fillOpacity="0.24" />
            {/* Limestone carved stele */}
            <rect x="142" y="54" width="116" height="148" rx="6" fill={t.primary} fillOpacity="0.9" />
            <rect x="152" y="64" width="96" height="128" rx="3" fill="none" stroke={t.accent} strokeWidth="1.2" strokeOpacity="0.75" />
            {[168, 180, 192, 204, 216, 228].map((x, i) => (
              <line
                key={x}
                x1={x}
                y1="82"
                x2={x}
                y2={i % 2 === 0 ? 174 : 162}
                stroke={t.accent}
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeDasharray="6 6 10 5"
                strokeOpacity="0.88"
              />
            ))}
            <rect x="112" y="198" width="176" height="14" rx="2" fill={t.primary} fillOpacity="0.7" />
          </g>
        )}

        {t.motif === 'communal' && (
          <g>
            <circle cx="200" cy="114" r="72" fill={t.accent} fillOpacity="0.24" />
            <path d="M0 198Q110 156 200 176T400 166V260H0Z" fill={t.secondary} fillOpacity="0.28" />
            {/* Curved ironwood communal roof */}
            <path d="M52 128Q136 106 200 50Q264 106 348 128Q276 132 200 124Q124 132 52 128Z" fill={t.primary} />
            <path d="M44 128Q62 114 70 106M356 128Q338 114 330 106" stroke={t.primary} strokeWidth="3.5" strokeLinecap="round" />
            {/* Accent ridge */}
            <path d="M168 78L200 50L232 78" fill="none" stroke={t.accent} strokeWidth="2.5" />
            {/* Ironwood columns */}
            {[96, 134, 172, 228, 266, 304].map((x) => (
              <rect key={x} x={x - 3.5} y="124" width="7" height="72" fill={t.primary} fillOpacity="0.92" />
            ))}
            {/* Glowing sanctuary door */}
            <rect x="176" y="138" width="48" height="58" fill={t.accent} fillOpacity="0.65" />
            <rect x="190" y="150" width="20" height="46" fill={t.secondary} />
            <rect x="76" y="194" width="248" height="10" rx="1" fill={t.primary} />
            <rect x="64" y="204" width="272" height="10" rx="1" fill={t.primary} fillOpacity="0.65" />
          </g>
        )}

        {t.motif === 'memorial' && (
          <g>
            {/* Layered dramatic mountain peaks */}
            <path d="M0 186L88 98L164 150L246 72L332 136L400 88V260H0Z" fill={t.primary} fillOpacity="0.34" />
            <path d="M0 212L118 148L212 184L312 126L400 174V260H0Z" fill={t.primary} fillOpacity="0.52" />
            {/* Radiant sun halo */}
            <circle cx="200" cy="116" r="56" fill={t.accent} fillOpacity="0.26" />
            {/* Crossing highway ribbons */}
            <path d="M0 228Q190 198 400 176" fill="none" stroke={t.ink} strokeOpacity="0.5" strokeWidth="10" />
            <path d="M0 182Q210 202 400 232" fill="none" stroke={t.ink} strokeOpacity="0.35" strokeWidth="8" />
            {/* Monument obelisk */}
            <polygon points="184,200 200,54 216,200" fill={t.ink} />
            <polygon points="200,54 216,200 200,200" fill={t.primary} fillOpacity="0.22" />
            {/* Flame star emblem */}
            <circle cx="200" cy="96" r="9" fill={t.secondary} />
            <rect x="150" y="198" width="100" height="12" rx="1" fill={t.primary} />
          </g>
        )}

        {t.motif === 'bell' && (
          <g>
            {/* Radiant sound waves */}
            <circle cx="200" cy="126" r="98" fill="none" stroke={t.primary} strokeOpacity="0.16" strokeWidth="1.5" strokeDasharray="4 6" />
            <circle cx="200" cy="126" r="74" fill="none" stroke={t.primary} strokeOpacity="0.28" strokeWidth="2" />
            <circle cx="200" cy="126" r="52" fill={t.primary} fillOpacity="0.12" />
            {/* Ornate bronze Dao bell */}
            <circle cx="200" cy="68" r="10" fill="none" stroke={t.primary} strokeWidth="5" />
            <path
              d="M164 156C164 106 176 76 200 76C224 76 236 106 236 156L248 176H152L164 156Z"
              fill={t.primary}
            />
            <path d="M168 134H232M162 152H238" stroke={t.bottom} strokeWidth="2.5" strokeOpacity="0.55" />
            <circle cx="200" cy="182" r="9" fill={t.secondary} />
            {/* Side embroidered diamond accents */}
            <polygon points="78,128 96,110 114,128 96,146" fill={t.secondary} fillOpacity="0.7" />
            <polygon points="286,128 304,110 322,128 304,146" fill={t.secondary} fillOpacity="0.7" />
          </g>
        )}

        {t.motif === 'jar' && (
          <g>
            {/* Warm wooden table */}
            <rect x="0" y="188" width="400" height="72" fill={t.primary} fillOpacity="0.45" />
            {/* Wild betel leaves framing */}
            <path d="M110 184C82 146 98 112 138 118C144 150 132 178 110 184Z" fill={t.secondary} />
            <path d="M292 184C320 146 304 112 264 118C258 150 270 178 292 184Z" fill={t.secondary} />
            {/* Sealed ceramic fermentation jar */}
            <path
              d="M162 78H238L248 100C276 124 274 174 242 198H158C126 174 124 124 152 100L162 78Z"
              fill={t.primary}
            />
            <path d="M164 102C184 96 216 96 236 102" fill="none" stroke={t.accent} strokeWidth="2.5" strokeOpacity="0.65" />
            <path d="M150 136C182 146 218 146 250 136" fill="none" stroke={t.accent} strokeWidth="2" strokeOpacity="0.4" />
            <rect x="156" y="62" width="88" height="16" rx="4" fill={t.accent} />
            <rect x="148" y="72" width="104" height="6" rx="2" fill={t.secondary} />
          </g>
        )}

        {t.motif === 'cake' && (
          <g>
            {/* Bamboo woven tray */}
            <ellipse cx="200" cy="156" rx="116" ry="52" fill={t.secondary} fillOpacity="0.32" stroke={t.primary} strokeOpacity="0.45" strokeWidth="2" />
            <ellipse cx="200" cy="152" rx="102" ry="44" fill={t.primary} fillOpacity="0.1" />
            {/* Paired round sticky rice cakes (heaven & earth) */}
            <ellipse cx="164" cy="138" rx="48" ry="30" fill={t.accent} stroke="#D5CDBB" strokeWidth="1.5" />
            <ellipse cx="164" cy="130" rx="46" ry="26" fill={t.accent} />
            <ellipse cx="236" cy="150" rx="44" ry="28" fill={t.accent} stroke="#D5CDBB" strokeWidth="1.5" />
            <ellipse cx="236" cy="142" rx="42" ry="24" fill={t.accent} />
            {/* Golden wild honey bowl */}
            <ellipse cx="202" cy="96" rx="24" ry="11" fill={t.secondary} />
            <ellipse cx="202" cy="94" rx="18" ry="7" fill="#E8B84B" />
          </g>
        )}

        {t.motif === 'lotus' && (
          <g>
            <circle cx="200" cy="128" r="82" fill={t.accent} fillOpacity="0.3" />
            {/* Stylized Vietnamese lotus */}
            <path d="M200 66C218 100 220 132 200 162C180 132 182 100 200 66Z" fill={t.secondary} />
            <path d="M200 162C168 142 152 110 156 80C178 96 192 124 200 162Z" fill={t.secondary} fillOpacity="0.82" />
            <path d="M200 162C232 142 248 110 244 80C222 96 208 124 200 162Z" fill={t.secondary} fillOpacity="0.82" />
            <path d="M200 162C150 158 122 134 114 106C146 112 178 130 200 162Z" fill={t.primary} fillOpacity="0.72" />
            <path d="M200 162C250 158 278 134 286 106C254 112 222 130 200 162Z" fill={t.primary} fillOpacity="0.72" />
            {/* Ripples */}
            <path d="M116 178Q200 190 284 178" fill="none" stroke={t.primary} strokeWidth="1.5" strokeOpacity="0.45" />
          </g>
        )}

        {t.motif === 'hmong' && (
          <g>
            {/* Authentic Hmong cross-stitch geometric diamond pattern */}
            {[80, 140, 200, 260, 320].map((cx) => (
              <g key={cx}>
                <polygon points={`${cx},64 ${cx + 26},128 ${cx},192 ${cx - 26},128`} fill="none" stroke={t.accent} strokeWidth="1.5" strokeOpacity="0.35" />
                <polygon points={`${cx},88 ${cx + 16},128 ${cx},168 ${cx - 16},128`} fill={cx === 200 ? t.primary : t.secondary} fillOpacity={cx === 200 ? '0.9' : '0.45'} />
                <polygon points={`${cx},108 ${cx + 8},128 ${cx},148 ${cx - 8},128`} fill={t.accent} fillOpacity="0.9" />
              </g>
            ))}
            <line x1="20" y1="54" x2="380" y2="54" stroke={t.primary} strokeWidth="3" strokeDasharray="8 6" />
            <line x1="20" y1="202" x2="380" y2="202" stroke={t.secondary} strokeWidth="3" strokeDasharray="8 6" />
          </g>
        )}

        {t.motif === 'gong' && (
          <g>
            {/* Muong bronze gong concentric drum pattern */}
            <circle cx="200" cy="128" r="88" fill={t.primary} fillOpacity="0.16" />
            <circle cx="200" cy="128" r="68" fill="none" stroke={t.primary} strokeWidth="4" />
            <circle cx="200" cy="128" r="52" fill="none" stroke={t.secondary} strokeWidth="1.5" strokeDasharray="5 5" />
            <circle cx="200" cy="128" r="34" fill={t.primary} />
            <circle cx="200" cy="128" r="14" fill={t.secondary} />
            {/* 8 radial rays */}
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <line
                key={deg}
                x1="200"
                y1="128"
                x2={200 + Math.cos((deg * Math.PI) / 180) * 80}
                y2={128 + Math.sin((deg * Math.PI) / 180) * 80}
                stroke={t.primary}
                strokeOpacity="0.28"
                strokeWidth="1.5"
              />
            ))}
          </g>
        )}

        {t.motif === 'dao' && (
          <g>
            {/* Dao silver 8-point star embroidery */}
            <polygon points="200,56 218,110 272,128 218,146 200,200 182,146 128,128 182,110" fill={t.primary} fillOpacity="0.9" />
            <polygon points="200,78 212,116 250,128 212,140 200,178 188,140 150,128 188,116" fill={t.secondary} />
            <circle cx="200" cy="128" r="14" fill={t.accent} />
            {[96, 304].map((x) => (
              <g key={x}>
                <polygon points={`${x},106 ${x + 14},128 ${x},150 ${x - 14},128`} fill="none" stroke={t.primary} strokeWidth="2" strokeOpacity="0.65" />
                <circle cx={x} cy="128" r="4" fill={t.secondary} />
              </g>
            ))}
          </g>
        )}

        {t.motif === 'coins' && (
          <g>
            {/* Khmu traditional silver coin rows */}
            {[94, 128, 162].map((y, row) => (
              <g key={y}>
                {[120, 160, 200, 240, 280].map((x) => (
                  <g key={x}>
                    <circle
                      cx={row === 1 ? x : x + 20 * (x < 200 ? 1 : -1) * 0}
                      cy={y}
                      r={row === 1 ? 15 : 11}
                      fill={t.primary}
                      fillOpacity={row === 1 ? 0.92 : 0.65}
                    />
                    <rect
                      x={x - 4}
                      y={y - 4}
                      width="8"
                      height="8"
                      fill={t.bottom}
                    />
                  </g>
                ))}
              </g>
            ))}
            <path d="M90 198Q200 176 310 198" fill="none" stroke={t.secondary} strokeWidth="2.5" strokeOpacity="0.7" />
          </g>
        )}

        {t.motif === 'bow' && (
          <g>
            {/* La Ha ceremonial bow & arrow crossed motif */}
            <circle cx="200" cy="128" r="70" fill={t.primary} fillOpacity="0.14" />
            <path d="M128 74C198 62 238 104 238 128C238 152 198 194 128 182" fill="none" stroke={t.primary} strokeWidth="5" strokeLinecap="round" />
            <line x1="128" y1="74" x2="128" y2="182" stroke={t.accent} strokeWidth="1.5" />
            <line x1="108" y1="128" x2="292" y2="128" stroke={t.secondary} strokeWidth="4" strokeLinecap="round" />
            <polygon points="292,128 274,118 274,138" fill={t.accent} />
            <line x1="112" y1="128" x2="98" y2="118" stroke={t.accent} strokeWidth="2" />
            <line x1="112" y1="128" x2="98" y2="138" stroke={t.accent} strokeWidth="2" />
          </g>
        )}

        {t.motif === 'weave' && (
          <g>
            {/* Xinh Mun bamboo rattan herringbone weave */}
            {[60, 100, 140, 180, 220, 260, 300, 340].map((x) => (
              <path
                key={x}
                d={`M${x - 24} 78L${x} 128L${x - 24} 178M${x} 78L${x + 24} 128L${x} 178`}
                fill="none"
                stroke={t.primary}
                strokeWidth="2.5"
                strokeOpacity="0.48"
              />
            ))}
            <rect x="150" y="92" width="100" height="72" fill={t.secondary} fillOpacity="0.85" rx="4" />
            <rect x="162" y="104" width="76" height="48" fill="none" stroke={t.accent} strokeWidth="2" />
          </g>
        )}

        {t.motif === 'turtleRoof' && (
          <g>
            {/* Khang turtle-shell arched stilt roof */}
            <circle cx="200" cy="116" r="64" fill={t.primary} fillOpacity="0.18" />
            <path d="M92 146C92 86 140 62 200 62C260 62 308 86 308 146Z" fill={t.primary} />
            <path d="M126 146V192M164 146V192M236 146V192M274 146V192" stroke={t.accent} strokeWidth="4" />
            <rect x="108" y="146" width="184" height="12" fill={t.secondary} />
            <line x1="88" y1="192" x2="312" y2="192" stroke={t.accent} strokeWidth="2" strokeOpacity="0.6" />
          </g>
        )}

        {t.motif === 'water' && (
          <g>
            {/* Lao Bun Pi May water waves & golden motif */}
            <circle cx="200" cy="108" r="46" fill={t.primary} fillOpacity="0.88" />
            <circle cx="200" cy="108" r="32" fill="none" stroke={t.bottom} strokeWidth="2" strokeOpacity="0.4" />
            {[146, 166, 186, 206].map((y, idx) => (
              <path
                key={y}
                d={`M20 ${y}Q70 ${y - 16} 120 ${y}T220 ${y}T320 ${y}T380 ${y}`}
                fill="none"
                stroke={idx % 2 === 0 ? t.accent : t.secondary}
                strokeWidth="3"
                strokeOpacity={0.6 + idx * 0.1}
              />
            ))}
          </g>
        )}

        {t.motif === 'tinhLute' && (
          <g>
            {/* Tay Tinh lute gourd silhouette */}
            <circle cx="200" cy="164" r="38" fill={t.primary} />
            <circle cx="200" cy="164" r="10" fill={t.bottom} />
            <rect x="195" y="52" width="10" height="82" rx="3" fill={t.primary} />
            <line x1="198" y1="54" x2="198" y2="190" stroke={t.accent} strokeWidth="1.5" />
            <line x1="202" y1="54" x2="202" y2="190" stroke={t.accent} strokeWidth="1.5" />
            <path d="M126 116Q150 96 174 116M226 116Q250 96 274 116" fill="none" stroke={t.secondary} strokeWidth="2" strokeOpacity="0.7" />
          </g>
        )}

        {t.motif === 'lantern' && (
          <g>
            {/* Hoa festive golden lantern */}
            <circle cx="200" cy="126" r="78" fill={t.primary} fillOpacity="0.18" />
            <line x1="200" y1="30" x2="200" y2="74" stroke={t.primary} strokeWidth="2.5" />
            <ellipse cx="200" cy="126" rx="56" ry="48" fill={t.accent} />
            <ellipse cx="200" cy="126" rx="34" ry="48" fill="none" stroke={t.primary} strokeWidth="2.5" />
            <line x1="200" y1="78" x2="200" y2="174" stroke={t.primary} strokeWidth="2.5" />
            <rect x="176" y="72" width="48" height="10" rx="2" fill={t.primary} />
            <rect x="176" y="170" width="48" height="10" rx="2" fill={t.primary} />
            <line x1="200" y1="180" x2="200" y2="208" stroke={t.primary} strokeWidth="4" />
          </g>
        )}
      </svg>

      {/* Subtle caption strip along bottom edge */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-center px-3 pb-2.5 pt-6"
        style={{
          background: 'linear-gradient(to top, rgba(0,0,0,0.42), transparent)',
        }}
      >
        <span className="whitespace-nowrap text-[11px] font-medium tracking-[0.04em] text-white/95 tabular-nums">
          {t.badge}
        </span>
      </div>
    </div>
  );
}
