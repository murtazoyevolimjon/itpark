import React from 'react';
import styles from './Scene.module.css';

/**
 * Hero illustration: a Samarkand morning. Pure inline SVG, no image files.
 * Colours come from CSS variables, so the time of day only swaps the palette.
 * Everything that moves sits in its own HTML layer and moves by transform only (no repaint, no filters).
 */

const VIEW = '0 0 1600 520';

const POPLARS = [330, 356, 384, 470, 498, 1052, 1080, 1112, 1140, 1230, 1258];

// x, y, scale, colour index
const TULIPS: [number, number, number, number][] = Array.from({ length: 54 }, (_, i) => {
  const row = i % 3;
  const x = 14 + ((i * 397) % 1580);
  return [x, 446 + row * 25 + ((i * 7) % 11), 0.72 + row * 0.24, i % 4];
}).sort((a, b) => a[1] - b[1]) as [number, number, number, number][];

const Dome = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <rect x="-31" y="258" width="62" height="46" fill="var(--wall)" />
    <rect x="6" y="258" width="25" height="46" fill="var(--wall-shade)" />
    <rect x="-31" y="268" width="62" height="12" fill="var(--tile)" />
    <path d="M-35 259C-46 222-18 199 0 172C18 199 46 222 35 259Z" fill="var(--dome)" />
    <path d="M8 184C24 205 46 224 35 259H12C24 232 18 206 8 184Z" fill="var(--dome-shade)" />
    <path d="M-20 258C-28 226-10 200 0 172C10 200 28 226 20 258M0 172V258" fill="none" stroke="var(--dome-shade)" strokeWidth="2.5" />
    <path d="M-27 246C-31 224-19 208-9 195" fill="none" stroke="var(--dome-light)" strokeWidth="4" strokeLinecap="round" />
    <path d="M0 172V156" stroke="var(--gold)" strokeWidth="3" strokeLinecap="round" />
    <circle cy="154" r="4" fill="var(--gold)" />
  </g>
);

const Minaret = ({ x }: { x: number }) => (
  <g transform={`translate(${x} 0)`}>
    <path d="M-10 212H10L14 402H-14Z" fill="var(--wall)" />
    <path d="M3 212H10L14 402H4Z" fill="var(--wall-shade)" />
    {[232, 268, 304, 340].map((y) => (
      <path key={y} d={`M-12 ${y}H12V${y + 9}H-12Z`} fill="var(--tile)" />
    ))}
    <path d="M-16 212L-12 200H12L16 212Z" fill="var(--wall-shade)" />
    <path d="M-10 200C-12 186-4 182 0 174C4 182 12 186 10 200Z" fill="var(--dome)" />
  </g>
);

/** Pointed arch with its base centred on x. */
const arch = (x: number, base: number, w: number, h: number) =>
  `M${x - w} ${base}V${base - h * 0.55}C${x - w} ${base - h * 0.82} ${x - w * 0.4} ${base - h * 0.9} ${x} ${base - h}C${x + w * 0.4} ${base - h * 0.9} ${x + w} ${base - h * 0.82} ${x + w} ${base - h * 0.55}V${base}Z`;

const Apricot = ({ x, y, s = 1 }: { x: number; y: number; s?: number }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M-9 0C-5-40-8-62-4-88L-42-128M-4-82L34-124M-5-70L2-140" fill="none" stroke="var(--trunk)" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    <g fill="var(--bloom-shade)">
      <circle cx="-58" cy="-122" r="36" /><circle cx="54" cy="-118" r="38" /><circle cx="0" cy="-116" r="38" />
    </g>
    <g fill="var(--bloom)">
      <circle cx="-54" cy="-140" r="36" /><circle cx="-14" cy="-166" r="42" /><circle cx="34" cy="-154" r="40" /><circle cx="62" cy="-134" r="26" />
    </g>
    <g fill="var(--bloom-light)">
      <circle cx="-30" cy="-180" r="20" /><circle cx="14" cy="-184" r="17" /><circle cx="-66" cy="-152" r="16" /><circle cx="42" cy="-170" r="13" />
      <circle cx="-90" cy="-96" r="4" /><circle cx="78" cy="-84" r="4" /><circle cx="-24" cy="-60" r="4" /><circle cx="50" cy="-40" r="4" />
    </g>
  </g>
);

const Cloud = ({ className }: { className: string }) => (
  <svg className={`${styles.cloud} ${className}`} viewBox="0 0 260 80">
    <path d="M30 78C-4 78-4 44 28 44C30 18 70 8 88 30C104-4 164-2 168 34C196 20 220 36 216 54C262 50 262 78 232 78Z" fill="var(--cloud)" />
  </svg>
);

export const Scene: React.FC = () => (
  <div className={styles.sky} aria-hidden="true">
    <div className={styles.stars} />
    <Cloud className={styles.cloudA} />
    <Cloud className={styles.cloudB} />

    <div className={styles.land}>
      <div className={styles.sun} />

      <svg className={styles.layer} viewBox={VIEW}>
        <defs>
          <linearGradient id="lpFar" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--far)" /><stop offset="1" stopColor="var(--haze)" />
          </linearGradient>
          <linearGradient id="lpField" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--field)" /><stop offset="1" stopColor="var(--field-deep)" />
          </linearGradient>
          <g id="lpTulip">
            <path d="M0 0V-24M0-4C-9-8-11-16-11-20M0-4C8-7 10-13 10-18" fill="none" stroke="var(--stem)" strokeWidth="3" strokeLinecap="round" />
            <path d="M-9-34L-5-29L0-37L5-29L9-34C12-20 6-15 0-15C-6-15-12-20-9-34Z" />
          </g>
        </defs>

        {/* Mountains */}
        <path d="M0 310L110 262L190 284L330 218L430 266L560 212L700 274L880 196L1010 252L1190 158L1320 236L1440 176L1600 262V520H0Z" fill="url(#lpFar)" />
        <path d="M1190 158L1132 188L1158 192L1176 212L1196 190L1222 206L1238 187ZM1440 176L1398 202L1424 206L1440 222L1458 202L1486 203ZM880 196L836 215L866 218L884 232L900 214L914 211ZM330 218L292 236L322 240L340 248L352 234L360 232Z" fill="var(--snow)" />
        <path d="M0 356C180 300 330 340 520 326S900 300 1120 330S1460 290 1600 322V520H0Z" fill="var(--mid)" />

        {POPLARS.map((x, i) => (
          <g key={x}>
            <ellipse cx={x} cy={352 - (i % 3) * 7} rx="10" ry={46 + (i % 3) * 8} fill="var(--poplar)" />
            <ellipse cx={x + 4} cy={356 - (i % 3) * 7} rx="5" ry={40 + (i % 3) * 8} fill="var(--poplar-shade)" />
          </g>
        ))}

        {/* Madrasa */}
        <Minaret x={592} />
        <Minaret x={968} />
        <Dome x={662} />
        <Dome x={898} />
        <path d="M612 302H948V402H612Z" fill="var(--wall)" />
        <path d="M612 302H948V311H612Z" fill="var(--tile)" />
        <path d="M844 311H948V402H844Z" fill="var(--wall-shade)" />
        {[638, 676, 884, 922].map((x) => (
          <g key={x}>
            <path d={arch(x, 402, 15, 72)} fill="var(--tile)" />
            <path d={arch(x, 402, 10, 60)} fill="var(--window)" />
          </g>
        ))}
        <path d="M704 226H856V402H704Z" fill="var(--wall)" />
        <path d="M838 226H856V402H838Z" fill="var(--wall-shade)" />
        <path d="M704 226H856V244H704Z" fill="var(--tile)" />
        <path d="M712 235H848" stroke="var(--gold)" strokeWidth="5" strokeDasharray="5 7" />
        <path d={arch(780, 402, 54, 142)} fill="var(--tile)" />
        <path d={arch(780, 402, 45, 128)} fill="var(--dome-shade)" />
        <path d={arch(780, 402, 23, 72)} fill="var(--window)" />

        {/* Field */}
        <path d="M0 408C260 376 520 404 800 396S1340 376 1600 402V520H0Z" fill="url(#lpField)" />
        <path d="M758 398C748 430 690 456 640 520H820C806 470 812 430 802 397Z" fill="var(--path)" />
        <Apricot x={150} y={446} s={1.05} />
        <Apricot x={1452} y={438} s={0.95} />
        {TULIPS.map(([x, y, s, c]) =>
          x > 640 && x < 830 ? null : (
            <use key={x} href="#lpTulip" transform={`translate(${x} ${y}) scale(${s})`} fill={`var(--tulip${c})`} />
          )
        )}

        {/* Two pupils on the path to the kite */}
        <g strokeLinecap="round" strokeLinejoin="round" fill="none">
          <g stroke="var(--kid-dark)" strokeWidth="8">
            <path d="M986 468L974 494L960 498M992 468L1006 488L1002 506" />
            <path d="M1048 474L1038 498M1056 474L1064 498" />
          </g>
          <path d="M992 440L978 452L966 446M992 438L1004 422L1000 408" stroke="var(--skin)" strokeWidth="7" />
          <path d="M1046 448L1034 434M1058 448L1070 460" stroke="var(--skin)" strokeWidth="7" />
        </g>
        <path d="M982 432C990 426 1000 428 1003 436L999 470H980Z" fill="var(--kid-a)" />
        <path d="M1044 444C1050 440 1056 440 1060 444L1072 480H1034Z" fill="var(--kid-b)" />
        <circle cx="994" cy="414" r="12" fill="var(--skin)" />
        <path d="M982 412C982 396 1006 396 1006 411C998 406 990 407 982 412Z" fill="var(--kid-dark)" />
        <circle cx="1052" cy="428" r="12" fill="var(--skin)" />
        <path d="M1039 428C1036 410 1066 408 1065 427C1058 418 1048 417 1039 428L1034 446" fill="var(--kid-dark)" stroke="var(--kid-dark)" strokeWidth="4" strokeLinejoin="round" />
      </svg>

      {/* Kite: turns around the child's hand */}
      <svg className={`${styles.layer} ${styles.kite}`} viewBox={VIEW}>
        <path d="M1000 408C1000 300 930 190 906 112" fill="none" stroke="var(--string)" strokeWidth="1.8" />
        <g transform="translate(-38 0)">
        <path d="M950 142C966 158 948 172 962 188S952 212 966 228" fill="none" stroke="#ff7a59" strokeWidth="5" strokeLinecap="round" />
        <path d="M930 48L976 88L950 142L902 100Z" fill="#ff7a59" />
        <path d="M930 48L976 88L950 142Z" fill="#e4573a" />
        <path d="M930 48L940 96L902 100Z" fill="#ffd25e" />
        <path d="M930 48L950 142M902 100L976 88" stroke="#7a2616" strokeWidth="2" />
        </g>
      </svg>

      <svg className={`${styles.layer} ${styles.birds}`} viewBox={VIEW}>
        <path d="M1500 74q12-13 22 0q10-13 22 0M1452 106q9-10 17 0q8-10 17 0M1548 118q8-9 15 0q7-9 15 0" fill="none" stroke="var(--bird)" strokeWidth="3.4" strokeLinecap="round" />
      </svg>
    </div>
  </div>
);
