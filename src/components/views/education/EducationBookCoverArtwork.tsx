import React from 'react';

export type CoverTextPlacement =
  | 'center'
  | 'bottom-left'
  | 'top-left'
  | 'mid-left'
  | 'left-on-blue';

export interface EditorialCoverMeta {
  accent: string;
  placement: CoverTextPlacement;
  tone: 'light' | 'dark';
  paperBg: string;
}

export const EDITORIAL_COVER_META: Record<number, EditorialCoverMeta> = {
  1: { accent: '#0284C7', placement: 'center', tone: 'light', paperBg: '#FAFCFF' },
  2: { accent: '#E8544E', placement: 'center', tone: 'light', paperBg: '#FFFFFF' },
  3: { accent: '#F97316', placement: 'bottom-left', tone: 'light', paperBg: '#FFFBF7' },
  4: { accent: '#1E3A5F', placement: 'bottom-left', tone: 'light', paperBg: '#F9FBFD' },
  5: { accent: '#1976D2', placement: 'left-on-blue', tone: 'dark', paperBg: '#F8FBFF' },
  6: { accent: '#C62828', placement: 'bottom-left', tone: 'light', paperBg: '#FCFAFA' },
  7: { accent: '#0F9D88', placement: 'bottom-left', tone: 'light', paperBg: '#F8FCFB' },
  8: { accent: '#D9962B', placement: 'center', tone: 'light', paperBg: '#FFFDF8' },
  9: { accent: '#1B3A5C', placement: 'top-left', tone: 'light', paperBg: '#FAFBFD' },
  10: { accent: '#E8544E', placement: 'center', tone: 'light', paperBg: '#FFFFFF' },
  11: { accent: '#3B5BDB', placement: 'mid-left', tone: 'light', paperBg: '#F9FAFF' },
  12: { accent: '#1565C0', placement: 'left-on-blue', tone: 'dark', paperBg: '#F8FBFF' },
  13: { accent: '#0284C7', placement: 'bottom-left', tone: 'light', paperBg: '#F8FCFF' },
  14: { accent: '#0EA5E9', placement: 'bottom-left', tone: 'light', paperBg: '#F8FCFF' },
};

export function getEditorialCoverMeta(courseId: number): EditorialCoverMeta {
  return (
    EDITORIAL_COVER_META[courseId] || {
      accent: '#2563EB',
      placement: 'center',
      tone: 'light',
      paperBg: '#FFFFFF',
    }
  );
}

/* Helper for isometric 3D cube in SVG */
function IsoCube({
  cx,
  cy,
  s,
  top,
  left,
  right,
  stroke,
}: {
  cx: number;
  cy: number;
  s: number;
  top: string;
  left: string;
  right: string;
  stroke?: string;
}) {
  const dx = s * 0.866;
  const dy = s * 0.5;
  const topPts = `${cx},${cy - s} ${cx + dx},${cy - dy} ${cx},${cy} ${cx - dx},${cy - dy}`;
  const leftPts = `${cx - dx},${cy - dy} ${cx},${cy} ${cx},${cy + s} ${cx - dx},${cy + dy}`;
  const rightPts = `${cx},${cy} ${cx + dx},${cy - dy} ${cx + dx},${cy + dy} ${cx},${cy + s}`;
  return (
    <g stroke={stroke || 'none'} strokeWidth={stroke ? 0.6 : 0} strokeLinejoin="round">
      <polygon points={topPts} fill={top} />
      <polygon points={leftPts} fill={left} />
      <polygon points={rightPts} fill={right} />
    </g>
  );
}

/* Helper for Cover 8 golden sunburst rays */
const SUNBURST_ANGLES = Array.from({ length: 48 }, (_, i) => (i * 360) / 48);

/**
 * Crisp 5:7 vector cover artwork reproducing all 14 bespoke book covers
 * from the user's reference sheet at infinite resolution.
 */
export const EducationBookCoverGraphic: React.FC<{ courseId: number }> = React.memo(
  ({ courseId }) => {
    switch (courseId) {
      /* 1. NĂM 2024 — HỆ THỐNG AI AGENT & TỰ ĐỘNG HÓA (Concentric Cyber Rings) */
      case 1:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#FAFCFF" />
            <g transform="translate(100, 140)" fill="none" strokeLinecap="butt">
              <circle r="118" stroke="#BAE6FD" strokeWidth="1.2" strokeDasharray="16 8" />
              <circle r="108" stroke="#0284C7" strokeWidth="3.5" strokeDasharray="62 18 32 14 48 16" />
              <circle r="98" stroke="#38BDF8" strokeWidth="5.5" strokeDasharray="84 22 44 26" />
              <circle r="89" stroke="#0369A1" strokeWidth="2.5" strokeDasharray="28 10 56 14 22 12" />
              <circle r="80" stroke="#0EA5E9" strokeWidth="6.5" strokeDasharray="96 20 52 18" />
              <circle r="70" stroke="#1D4ED8" strokeWidth="3" strokeDasharray="42 12 36 16 24 10" />
              <circle r="63" stroke="#38BDF8" strokeWidth="2" strokeDasharray="18 8 34 10" />
              <circle r="57" fill="#FFFFFF" stroke="#E0F2FE" strokeWidth="1" />
            </g>
          </svg>
        );

      /* 2. NĂM 2022 — PHÂN TÍCH DỮ LIỆU & BI DASHBOARD (Bauhaus Blocks + Chart) */
      case 2:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#FFFFFF" />
            {/* Top Bauhaus geometric frieze */}
            <rect x="0" y="0" width="50" height="46" fill="#E8544E" />
            <path d="M0,46 A46,46 0 0,1 46,0 L0,0 Z" fill="#F0645E" opacity="0.65" />
            <path d="M50,46 A46,46 0 0,1 96,0 L96,46 Z" fill="#F5B82E" />
            <path d="M96,0 L146,0 L146,46 A46,46 0 0,1 96,0 Z" fill="#E8544E" />
            <path d="M146,0 L200,0 L200,46 A46,46 0 0,1 146,0 Z" fill="#2B9E96" />
            {/* Upper-mid side geometric accents */}
            <polygon points="0,92 50,46 50,92" fill="#E8544E" />
            <path d="M0,92 L50,92 L50,138 A46,46 0 0,1 0,92 Z" fill="#F5B82E" />
            <polygon points="146,46 200,46 200,92" fill="#E8544E" />
            <rect x="146" y="46" width="54" height="46" fill="none" stroke="#F5B82E" strokeWidth="1.2" />
            {/* Bottom Bauhaus geometric frieze */}
            <rect x="0" y="186" width="50" height="46" fill="#E8544E" />
            <rect x="0" y="232" width="50" height="48" fill="#2B9E96" />
            <g stroke="#F8FAFC" strokeWidth="1.5" opacity="0.55">
              <line x1="10" y1="232" x2="10" y2="280" />
              <line x1="20" y1="232" x2="20" y2="280" />
              <line x1="30" y1="232" x2="30" y2="280" />
              <line x1="40" y1="232" x2="40" y2="280" />
            </g>
            <path d="M50,232 L100,232 A50,48 0 0,0 100,280 L50,280 Z" fill="#FFFFFF" />
            <path d="M50,232 A48,48 0 0,0 98,280 L98,232 Z" fill="#E8544E" />
            <rect x="100" y="232" width="50" height="48" fill="#2B9E96" />
            <circle cx="125" cy="256" r="14" fill="#F5B82E" />
            <path d="M150,232 L200,232 L200,280 L150,280 Z" fill="#F5B82E" />
            <path d="M150,232 A50,48 0 0,0 200,184 L200,232 Z" fill="#E8544E" />
            {/* Mini BI trend line & bars at lower right */}
            <g stroke="#1E293B" strokeWidth="1.2" fill="none" opacity="0.72">
              <polyline points="112,216 130,204 148,210 168,186 186,164" />
              <circle cx="130" cy="204" r="2.2" fill="#E8544E" />
              <circle cx="168" cy="186" r="2.2" fill="#2B9E96" />
              <circle cx="186" cy="164" r="2.2" fill="#F5B82E" />
            </g>
            {/* Crisp white editorial center zone */}
            <rect x="26" y="76" width="148" height="114" fill="#FFFFFF" opacity="0.96" />
          </svg>
        );

      /* 3. NĂM 2019 — QUẢN LÝ CẤP CAO & CHIẾN LƯỢC (Warm Isometric 3D Cubes + Growth Arrows) */
      case 3:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#FFFBF7" />
            {/* Strategic thin golden coordinate arrows */}
            <g stroke="#F59E0B" strokeWidth="1" fill="none" opacity="0.65">
              <line x1="20" y1="158" x2="128" y2="220" />
              <line x1="18" y1="130" x2="108" y2="78" />
              <line x1="56" y1="168" x2="56" y2="28" />
              <polyline points="52,34 56,26 60,34" />
              <line x1="22" y1="78" x2="112" y2="128" />
              <polyline points="22,84 20,76 28,77" />
              <line x1="94" y1="172" x2="188" y2="118" />
            </g>
            {/* Isometric stacked cubes */}
            <IsoCube cx={166} cy={44} s={30} top="#FDBA74" left="#FB923C" right="#EA580C" />
            <IsoCube cx={104} cy={48} s={26} top="#FED7AA" left="#FB923C" right="#EA580C" />
            <IsoCube cx={172} cy={96} s={32} top="#FDBA74" left="#F97316" right="#DC2626" />
            <IsoCube cx={132} cy={108} s={28} top="#FED7AA" left="#FB923C" right="#EA580C" />
            <IsoCube cx={74} cy={122} s={28} top="#FDE68A" left="#FB923C" right="#F97316" />
            <IsoCube cx={168} cy={156} s={30} top="#FDBA74" left="#F97316" right="#E11D48" />
            <IsoCube cx={130} cy={174} s={26} top="#FED7AA" left="#FB923C" right="#EA580C" />
            <IsoCube cx={192} cy={198} s={28} top="#FDBA74" left="#F97316" right="#DC2626" />
          </svg>
        );

      /* 4. NĂM 2017 — QUẢN TRỊ RỦI RO & KHỦNG HOẢNG (Navy Shield & Protective Ribbons) */
      case 4:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#F9FBFD" />
            {/* Intersecting protective navy & slate ribbon pipes */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M126,-10 L126,74 Q126,118 170,118 L210,118" stroke="#64748B" strokeWidth="26" />
              <path d="M126,-10 L126,74 Q126,118 170,118 L210,118" stroke="#E2E8F0" strokeWidth="1.2" opacity="0.65" />
              <path d="M84,-10 L84,126 Q84,174 132,174 L210,174" stroke="#1E3A5F" strokeWidth="30" />
              <path d="M84,-10 L84,126 Q84,174 132,174 L210,174" stroke="#93C5FD" strokeWidth="1.2" opacity="0.45" />
              <path d="M-10,74 L72,74 Q118,74 118,28 L118,-10" stroke="#0F294A" strokeWidth="28" />
              <path d="M-10,74 L72,74 Q118,74 118,28 L118,-10" stroke="#CBD5E1" strokeWidth="1.2" opacity="0.55" />
            </g>
            {/* Geometric Double-Line Protective Shield Outline */}
            <g fill="none" stroke="#1E3A5F">
              <path
                d="M108,24 L174,46 L174,108 C174,148 144,174 108,190 C72,174 42,148 42,108 L42,46 Z"
                strokeWidth="2.4"
              />
              <path
                d="M108,32 L166,51 L166,106 C166,142 139,165 108,180 C77,165 50,142 50,106 L50,51 Z"
                strokeWidth="1.1"
                opacity="0.7"
              />
            </g>
          </svg>
        );

      /* 5. NĂM 2015 — QUẢN LÝ DỰ ÁN CHUYÊN NGHIỆP PMP (Royal Blue Panel + Flowchart/WBS) */
      case 5:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#F8FBFF" />
            {/* Main Royal Blue Panel */}
            <rect x="0" y="0" width="160" height="280" fill="#1976D2" />
            <rect x="0" y="0" width="160" height="280" fill="url(#pmp-grad)" opacity="0.28" />
            <defs>
              <linearGradient id="pmp-grad" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#38BDF8" />
                <stop offset="100%" stopColor="#0D47A1" />
              </linearGradient>
            </defs>
            {/* Subtle vertical grid lines */}
            <g stroke="#FFFFFF" strokeWidth="0.6" opacity="0.16">
              <line x1="36" y1="0" x2="36" y2="280" />
              <line x1="78" y1="0" x2="78" y2="280" />
              <line x1="120" y1="0" x2="120" y2="280" />
            </g>
            {/* WBS / Gantt Flowchart Overlay */}
            <g stroke="#0F294A" strokeWidth="1.15" fill="none">
              <polyline points="102,22 102,38 56,38 56,56" />
              <polyline points="102,38 144,38 144,68" />
              <polyline points="144,68 182,68 182,238 124,238" />
              <polyline points="160,30 174,30 174,248 118,248" />
              <polyline points="72,196 124,196 124,228" />
              <polyline points="124,228 168,228" />
              <line x1="52" y1="210" x2="160" y2="210" stroke="#93C5FD" opacity="0.7" />
            </g>
            {/* Flowchart Boxes & Diamond Milestones */}
            <g stroke="#0F294A" strokeWidth="1.1">
              <rect x="86" y="18" width="32" height="10" rx="1.5" fill="#E0F2FE" />
              <rect x="44" y="42" width="38" height="9" rx="1.5" fill="#BAE6FD" />
              <rect x="88" y="54" width="44" height="9" rx="1.5" fill="#E0F2FE" />
              <rect x="128" y="64" width="32" height="9" rx="1.5" fill="#FFFFFF" />
              <rect x="52" y="191" width="48" height="9" rx="1.5" fill="#BAE6FD" />
              <rect x="96" y="210" width="34" height="9" rx="1.5" fill="#E0F2FE" />
              <rect x="134" y="224" width="38" height="9" rx="1.5" fill="#FFFFFF" />
              <polygon points="106,16 111,21 106,26 101,21" fill="#38BDF8" />
              <polygon points="124,244 129,249 124,254 119,249" fill="#E0F2FE" />
            </g>
          </svg>
        );

      /* 6. NĂM 2013 — QUẢN LÝ CẤP TRUNG & GIÁM SÁT (Crimson Flow Ribbons + Org Chart) */
      case 6:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#FCFAFA" />
            {/* Bold Crimson Management Flow Ribbons */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M126,-10 L126,52 Q126,90 88,90 L-10,90" stroke="#C62828" strokeWidth="26" />
              <path d="M126,-10 L126,52 Q126,90 88,90 L-10,90" stroke="#FCA5A5" strokeWidth="1.2" opacity="0.55" />
              <path d="M74,90 L74,146 Q74,186 114,186 L210,186" stroke="#D32F2F" strokeWidth="28" />
              <path d="M74,90 L74,146 Q74,186 114,186 L210,186" stroke="#FEE2E2" strokeWidth="1.2" opacity="0.5" />
              <path d="M108,82 L108,130 Q108,164 142,164 L210,164" stroke="#B71C1C" strokeWidth="18" opacity="0.85" />
            </g>
            {/* Thin Org-Chart Boxes & Connectors */}
            <g stroke="#374151" strokeWidth="1" fill="#F8FAFC" opacity="0.85">
              <polyline points="56,22 56,56 18,56" fill="none" />
              <polyline points="154,32 154,132 178,132" fill="none" />
              <polyline points="38,118 38,162 104,162" fill="none" />
              <rect x="40" y="18" width="32" height="11" rx="1.5" />
              <rect x="14" y="48" width="34" height="11" rx="1.5" />
              <rect x="136" y="46" width="36" height="11" rx="1.5" />
              <rect x="152" y="106" width="34" height="11" rx="1.5" />
              <rect x="16" y="138" width="38" height="11" rx="1.5" />
              <rect x="146" y="176" width="32" height="10" rx="1.5" />
            </g>
          </svg>
        );

      /* 7. NĂM 2011 — ĐÀO TẠO GIẢNG VIÊN & TRUYỀN ĐẠT (Emerald Capsules + Sound Waves) */
      case 7:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#F8FCFB" />
            {/* Overlapping Vertical Emerald/Teal Pill Capsules */}
            <rect x="14" y="-12" width="28" height="82" rx="14" fill="#14B8A6" opacity="0.82" />
            <rect x="-6" y="64" width="34" height="114" rx="17" fill="#0F9D88" opacity="0.88" />
            <rect x="26" y="50" width="30" height="112" rx="15" fill="#2DD4BF" opacity="0.65" />
            <rect x="58" y="8" width="44" height="172" rx="22" fill="#0D9488" opacity="0.92" />
            <rect x="92" y="44" width="34" height="108" rx="17" fill="#14B8A6" opacity="0.62" />
            <rect x="128" y="-14" width="46" height="162" rx="23" fill="#059669" opacity="0.85" />
            <rect x="144" y="66" width="36" height="118" rx="18" fill="#0F9D88" opacity="0.90" />
            <rect x="174" y="18" width="34" height="132" rx="17" fill="#2DD4BF" opacity="0.72" />
            {/* Delicate Acoustic Wave Concentric Rings */}
            <g fill="none" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.72">
              <circle cx="80" cy="96" r="22" />
              <circle cx="80" cy="96" r="34" opacity="0.55" />
              <circle cx="80" cy="96" r="46" stroke="#0F9D88" opacity="0.35" />
              <path d="M138,76 A14,14 0 0,1 138,100" strokeWidth="1.6" />
              <path d="M144,70 A22,22 0 0,1 144,106" strokeWidth="1.4" />
              <path d="M150,64 A30,30 0 0,1 150,112" strokeWidth="1.1" opacity="0.7" />
            </g>
            <circle cx="116" cy="176" r="24" fill="none" stroke="#0F9D88" strokeWidth="1" opacity="0.4" />
          </svg>
        );

      /* 8. NĂM 2009 — KỸ THUẬT THUYẾT TRÌNH & HÙNG BIỆN (Golden Sunburst Rays) */
      case 8:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#FFFDF8" />
            <g transform="translate(100, 140)">
              {SUNBURST_ANGLES.map((deg, i) => {
                const isMajor = i % 2 === 0;
                const innerR = isMajor ? 58 : 64;
                const midR = isMajor ? 92 : 84;
                const outerStart = isMajor ? 98 : 90;
                const outerEnd = isMajor ? 148 : 134;
                return (
                  <g key={deg} transform={`rotate(${deg})`}>
                    <line
                      x1="0"
                      y1={-innerR}
                      x2="0"
                      y2={-midR}
                      stroke={isMajor ? '#D9962B' : '#EAB854'}
                      strokeWidth={isMajor ? 2.4 : 1.5}
                      strokeLinecap="round"
                    />
                    <line
                      x1="0"
                      y1={-outerStart}
                      x2="0"
                      y2={-outerEnd}
                      stroke={isMajor ? '#E5A93C' : '#F3CF82'}
                      strokeWidth={isMajor ? 2 : 1.3}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
              <circle r="54" fill="#FFFDF8" />
            </g>
          </svg>
        );

      /* 9. NĂM 2007 — NGHỆ THUẬT PHỎNG VẤN & ĐÁNH GIÁ (Navy & Gold Folded Geometric Ribbons) */
      case 9:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#FAFBFD" />
            {/* Upper-right folded chevron ribbons */}
            <polygon points="104,0 144,0 200,48 200,82" fill="#1B3A5C" />
            <polygon points="144,0 176,0 200,22 200,48" fill="#E59A30" />
            <polygon points="164,46 184,64 184,142 164,124" fill="#102944" />
            <polygon points="184,32 200,46 200,156 184,142" fill="#F5B841" />
            {/* Mid-to-bottom interlocking diagonal navy & gold ribbons */}
            <polygon points="200,126 112,174 112,202 200,154" fill="#E59A30" />
            <polygon points="112,174 200,228 200,256 112,202" fill="#C97A16" />
            <polygon points="0,154 96,214 96,242 0,182" fill="#1B3A5C" />
            <polygon points="0,194 74,242 36,280 0,280" fill="#0F2744" />
            <polygon points="96,214 36,280 74,280 124,230" fill="#E59A30" />
            <polygon points="112,202 200,256 200,280 156,280 112,232" fill="#1B3A5C" />
            <polygon points="154,140 178,128 200,142 200,168" fill="#0F2744" opacity="0.88" />
          </svg>
        );

      /* 10. NĂM 2005 — QUẢN TRỊ NHÂN LỰC & TUYỂN DỤNG (Vibrant Bauhaus Geometric Mosaic) */
      case 10:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#FFFFFF" />
            {/* Top mosaic row */}
            <rect x="0" y="0" width="52" height="52" fill="#E8544E" />
            <path d="M52,0 L102,0 L102,52 A52,52 0 0,1 52,0 Z" fill="#2B9E96" />
            <path d="M52,0 L52,52 L102,52 A50,50 0 0,1 52,0 Z" fill="#F5B82E" />
            <path d="M150,0 L200,0 L200,52 A52,52 0 0,1 150,0 Z" fill="#E8544E" />
            {/* Dot matrix top-center-right */}
            <g fill="#F5B82E">
              {[0, 1, 2, 3].map((r) =>
                [0, 1, 2, 3].map((c) => (
                  <circle key={`d1-${r}-${c}`} cx={112 + c * 9} cy={12 + r * 9} r="2.6" />
                ))
              )}
            </g>
            {/* Left & Right mid accents */}
            <rect x="0" y="52" width="52" height="44" fill="#E8544E" />
            <circle cx="26" cy="74" r="14" fill="#F5B82E" />
            <path d="M0,96 L32,96 A32,32 0 0,1 0,128 Z" fill="#2B9E96" />
            <rect x="150" y="52" width="50" height="48" fill="#2B9E96" />
            <path d="M150,100 A50,48 0 0,1 200,52 L200,100 Z" fill="#F5B82E" />
            <circle cx="174" cy="76" r="11" fill="#E8544E" />
            <rect x="168" y="100" width="32" height="48" fill="#1E3A5F" />
            {/* Bottom mosaic rows */}
            <path d="M0,148 A48,48 0 0,1 48,196 L0,196 Z" fill="#F5B82E" />
            <rect x="0" y="196" width="52" height="84" fill="#2B9E96" />
            <circle cx="26" cy="220" r="15" fill="#F5B82E" />
            <circle cx="26" cy="220" r="7" fill="#1E3A5F" />
            <rect x="0" y="246" width="52" height="34" fill="#E8544E" />
            <path d="M52,232 A48,48 0 0,1 100,280 L52,280 Z" fill="#F5B82E" />
            <rect x="100" y="232" width="50" height="48" fill="#2B9E96" />
            <circle cx="125" cy="256" r="14" fill="#E8544E" />
            <rect x="150" y="196" width="50" height="84" fill="#E8544E" />
            <path d="M150,280 A50,50 0 0,1 200,230 L200,280 Z" fill="#F5B82E" />
            {/* Clean white center medallion */}
            <rect x="34" y="88" width="132" height="114" fill="#FFFFFF" opacity="0.96" />
          </svg>
        );

      /* 11. NĂM 2003 — CỬ NHÂN CÔNG NGHỆ THÔNG TIN (Indigo Isometric Server Cubes + Tech Mesh) */
      case 11:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#F9FAFF" />
            {/* Fine isometric tech mesh lines */}
            <g stroke="#64748B" strokeWidth="0.85" fill="none" opacity="0.5">
              <line x1="36" y1="0" x2="196" y2="96" />
              <line x1="92" y1="0" x2="200" y2="66" />
              <line x1="200" y1="16" x2="88" y2="86" />
              <line x1="200" y1="68" x2="112" y2="124" />
              <line x1="200" y1="138" x2="62" y2="226" />
              <line x1="200" y1="184" x2="72" y2="266" />
              <line x1="56" y1="196" x2="192" y2="278" />
              <line x1="16" y1="224" x2="120" y2="280" />
            </g>
            {/* Isometric Indigo Tech Cubes */}
            <IsoCube cx={96} cy={36} s={12} top="#93C5FD" left="#4C6EF5" right="#364FC7" />
            <IsoCube cx={152} cy={60} s={26} top="#748FFC" left="#4C6EF5" right="#2B42A8" stroke="#E0E7FF" />
            <IsoCube cx={176} cy={106} s={11} top="#93C5FD" left="#4C6EF5" right="#364FC7" />
            <IsoCube cx={152} cy={218} s={26} top="#748FFC" left="#4C6EF5" right="#2B42A8" stroke="#E0E7FF" />
            <IsoCube cx={106} cy={252} s={13} top="#93C5FD" left="#4C6EF5" right="#364FC7" />
            {/* Small mesh node dots */}
            <g fill="#3B5BDB">
              <circle cx="122" cy="24" r="2.2" />
              <circle cx="182" cy="34" r="2.2" />
              <circle cx="130" cy="112" r="2.2" />
              <circle cx="116" cy="194" r="2.2" />
              <circle cx="184" cy="256" r="2.2" />
              <circle cx="62" cy="236" r="2.2" />
            </g>
          </svg>
        );

      /* 12. NĂM 2001 — QUẢN TRỊ MÁY CHỦ MICROSOFT MCSA (Deep Royal Blue Block + Rack Grid) */
      case 12:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#F8FBFF" />
            {/* Parallel vertical server rack hairlines top & bottom */}
            <g stroke="#1976D2" strokeWidth="0.9" opacity="0.55">
              {[76, 84, 92, 100, 108, 116, 124, 132, 140].map((x) => (
                <line key={`top-${x}`} x1={x} y1="0" x2={x} y2="280" />
              ))}
              {[150, 160, 170, 180].map((x) => (
                <line key={`rt-${x}`} x1={x} y1="42" x2={x} y2="262" opacity="0.5" />
              ))}
            </g>
            {/* Architectural rectangular wireframes */}
            <g fill="none" stroke="#1565C0" strokeWidth="1.2" opacity="0.75">
              <rect x="52" y="20" width="134" height="220" />
              <rect x="64" y="32" width="110" height="196" />
              <line x1="0" y1="248" x2="200" y2="248" opacity="0.45" />
            </g>
            {/* Solid Deep Microsoft Blue Block anchored left-center */}
            <rect x="0" y="42" width="156" height="184" fill="#1565C0" />
            {/* Subtle glossy technical lines inside blue block */}
            <g stroke="#93C5FD" strokeWidth="0.7" opacity="0.22">
              <line x1="120" y1="42" x2="120" y2="226" />
              <line x1="136" y1="42" x2="136" y2="226" />
              <line x1="0" y1="196" x2="156" y2="196" />
            </g>
          </svg>
        );

      /* 13. NĂM 2000 — QUẢN TRỊ MẠNG QUỐC TẾ CISCO CCNA (Bright Cyan Routing Tubes + Router Switches) */
      case 13:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#F8FCFF" />
            {/* Curved Cisco Cyan/Sky Routing Pipes */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d="M124,-10 L124,48 Q124,84 88,84 L-10,84" stroke="#0284C7" strokeWidth="26" />
              <path d="M124,-10 L124,48 Q124,84 88,84 L-10,84" stroke="#E0F2FE" strokeWidth="1.2" opacity="0.7" />
              <path d="M72,84 L72,138 Q72,174 108,174 L210,174" stroke="#29B6F6" strokeWidth="26" />
              <path d="M72,84 L72,138 Q72,174 108,174 L210,174" stroke="#FFFFFF" strokeWidth="1.2" opacity="0.65" />
              <path d="M108,68 L108,118 Q108,150 140,150 L210,150" stroke="#039BE5" strokeWidth="18" opacity="0.88" />
            </g>
            {/* Router Switch Circular Nodes (Cross-arrow symbols) */}
            {[
              { cx: 56, cy: 52, r: 12 },
              { cx: 146, cy: 86, r: 12 },
              { cx: 44, cy: 132, r: 11 },
              { cx: 148, cy: 174, r: 11 },
            ].map((node, idx) => (
              <g key={idx} transform={`translate(${node.cx}, ${node.cy})`}>
                <circle r={node.r} fill="#FFFFFF" stroke="#0284C7" strokeWidth="1.4" />
                <line x1={-node.r * 0.55} y1="0" x2={node.r * 0.55} y2="0" stroke="#0284C7" strokeWidth="1.3" />
                <line x1="0" y1={-node.r * 0.55} x2="0" y2={node.r * 0.55} stroke="#0284C7" strokeWidth="1.3" />
              </g>
            ))}
            {/* Thin topology connector lines */}
            <g stroke="#0284C7" strokeWidth="1" fill="none" opacity="0.65">
              <polyline points="56,64 56,121" />
              <polyline points="146,98 146,163" />
              <polyline points="68,52 104,52" />
            </g>
          </svg>
        );

      /* 14. NĂM 1999 — NGHIỆP VỤ TỔNG ĐÀI CSKH MOBIFONE (Telecom Azure Capsules + Signal Waves) */
      case 14:
      default:
        return (
          <svg
            viewBox="0 0 200 280"
            preserveAspectRatio="xMidYMid slice"
            className="edu-editorial-svg"
            aria-hidden="true"
          >
            <rect width="200" height="280" fill="#F8FCFF" />
            {/* Overlapping Vertical Azure & Sky Telecom Capsules */}
            <rect x="20" y="64" width="32" height="106" rx="16" fill="#0284C7" opacity="0.88" />
            <rect x="58" y="24" width="36" height="148" rx="18" fill="#0EA5E9" opacity="0.85" />
            <rect x="96" y="70" width="38" height="114" rx="19" fill="#2563EB" opacity="0.88" />
            <rect x="138" y="42" width="32" height="122" rx="16" fill="#38BDF8" opacity="0.72" />
            <rect x="148" y="-12" width="30" height="84" rx="15" fill="#0284C7" opacity="0.85" />
            <rect x="172" y="64" width="34" height="102" rx="17" fill="#0EA5E9" opacity="0.78" />
            {/* Crisp Concentric Telecom Signal Waves */}
            <g fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.82">
              <circle cx="76" cy="96" r="16" />
              <circle cx="76" cy="96" r="28" opacity="0.6" />
              <circle cx="76" cy="96" r="40" stroke="#0284C7" opacity="0.32" />
              <path d="M114,98 A12,12 0 0,1 114,122" />
              <path d="M120,92 A20,20 0 0,1 120,128" />
            </g>
            {/* Subtle headset / telecom accent square top-left */}
            <rect x="18" y="34" width="24" height="22" rx="4" fill="#38BDF8" opacity="0.55" />
            <circle cx="152" cy="176" r="22" fill="none" stroke="#0EA5E9" strokeWidth="1" opacity="0.4" />
          </svg>
        );
    }
  }
);

EducationBookCoverGraphic.displayName = 'EducationBookCoverGraphic';
