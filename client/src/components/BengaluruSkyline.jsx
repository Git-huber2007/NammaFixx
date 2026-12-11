import { useEffect, useRef, useState } from 'react';

const STARS = [
  { cx: 110, cy: 36, r: 1.4, slow: false },
  { cx: 240, cy: 58, r: 1.1, slow: true },
  { cx: 390, cy: 28, r: 1.6, slow: false },
  { cx: 530, cy: 64, r: 1.2, slow: true },
  { cx: 690, cy: 32, r: 1.5, slow: false },
  { cx: 840, cy: 52, r: 1.1, slow: true },
  { cx: 990, cy: 26, r: 1.6, slow: false },
  { cx: 1160, cy: 48, r: 1.3, slow: true },
  { cx: 1320, cy: 34, r: 1.5, slow: false },
];

export default function BengaluruSkyline({
  variant = 'hero',
  className = '',
  stripHeightClass = 'h-24 sm:h-32',
  stripOpacityClass = 'opacity-20',
}) {
  const wrapperRef = useRef(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const el = wrapperRef.current;

    const syncReduced = (matches) => {
      setReducedMotion(matches);
      if (matches && el) {
        el.style.setProperty('--nf-par', '0');
      }
    };

    syncReduced(mq.matches);
    const onMqChange = (e) => syncReduced(e.matches);
    mq.addEventListener('change', onMqChange);

    if (mq.matches || variant !== 'hero') {
      if (el) el.style.setProperty('--nf-par', '0');
      return () => mq.removeEventListener('change', onMqChange);
    }

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const target = wrapperRef.current;
        if (!target) return;
        target.style.setProperty(
          '--nf-par',
          mq.matches ? '0' : String(Math.min(window.scrollY, 320))
        );
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      mq.removeEventListener('change', onMqChange);
      window.removeEventListener('scroll', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [variant]);

  const isStrip = variant === 'strip';
  const isNight = variant === 'night';
  const parallaxActive = !reducedMotion && !isStrip && !isNight;

  const layerStyle = (factor) => ({
    transform: `translate3d(0, calc(var(--nf-par, 0) * ${factor}px), 0)`,
    ...(parallaxActive ? { willChange: 'transform' } : {}),
  });

  return (
    <div
      ref={wrapperRef}
      aria-hidden="true"
      className={
        isStrip
          ? `pointer-events-none select-none w-full overflow-hidden ${stripOpacityClass} ${className}`
          : `pointer-events-none select-none absolute inset-0 -z-0 overflow-hidden ${
              isNight ? 'bg-teal-950 bg-sky-night' : 'bg-teal-950 bg-sky-hero'
            } ${className}`
      }
    >
      {/* Tiled noise overlay (under scrim) to eliminate 8-bit gradient banding */}
      {!isStrip && (
        <div className="pointer-events-none absolute inset-0 bg-sky-noise bg-repeat opacity-[0.04]" />
      )}

      {/* Contrast scrim */}
      {!isStrip && (
        <div
          className={`pointer-events-none absolute inset-0 z-10 ${
            isNight ? 'bg-sky-scrim-night' : 'bg-sky-scrim-hero'
          }`}
        />
      )}

      <svg
        viewBox="0 0 1440 360"
        preserveAspectRatio="xMidYMax slice"
        className={
          isStrip
            ? `w-full ${stripHeightClass} text-teal-900`
            : 'absolute inset-0 -z-0 w-full h-full pointer-events-none'
        }
      >
        <defs>
          <linearGradient id="nf-sun-halo" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="nf-headlight" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#fef08a" stopOpacity="0.65" />
            <stop offset="100%" stopColor="#fef08a" stopOpacity="0" />
          </linearGradient>
          <linearGradient id="nf-mist" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ccfbf1" stopOpacity="0" />
            <stop offset="100%" stopColor="#ccfbf1" stopOpacity="0.12" />
          </linearGradient>
        </defs>

        {!isStrip && (
          <g>
            {STARS.map((s, idx) => (
              <circle
                key={idx}
                cx={s.cx}
                cy={s.cy}
                r={s.r}
                fill="#fef3c7"
                className={
                  s.slow
                    ? 'motion-safe:animate-window-twinkle-slow'
                    : 'motion-safe:animate-star-pulse'
                }
              />
            ))}
            <circle cx="1160" cy="245" r="150" fill="url(#nf-sun-halo)" />
          </g>
        )}

        {/* LAYER 1 (BACK): Nandi Hills + Atmospheric Mist */}
        <g className="hidden sm:block" style={layerStyle(0.08)}>
          <path
            d="M0 280 Q180 202 380 248 T780 226 T1180 242 T1440 214 L1440 360 L0 360 Z"
            fill={isStrip ? 'currentColor' : '#0b4f4a'}
            fillOpacity={isStrip ? 0.25 : 0.48}
          />
          {!isStrip && <rect x="0" y="210" width="1440" height="90" fill="url(#nf-mist)" />}
        </g>

        {/* LAYER 2 (MIDDLE): Tech-Park Towers, Vidhana Soudha, Lalbagh Glass House & Blossoms */}
        <g style={layerStyle(0.16)}>
          {/* Attara Kacheri (High Court): Greco-Roman, Corinthian colonnade, red brick */}
          <g fill={isStrip ? 'currentColor' : '#9f1239'} fillOpacity={isStrip ? 0.4 : 0.92}>
            <rect x="806" y="246" width="188" height="74" rx="2" />
            <path d="M862 246 L900 222 L938 246 Z" />
          </g>
          {!isStrip && (
            <g fill="#fecdd3" fillOpacity="0.5">
              {[820, 846, 872, 898, 924, 950, 976].map((cx) => (
                <rect key={cx} x={cx} y="258" width="7" height="48" rx="3.5" />
              ))}
            </g>
          )}

          <g fill={isStrip ? 'currentColor' : '#134e4a'} fillOpacity={isStrip ? 0.55 : 0.94}>
            <rect x="440" y="212" width="320" height="108" rx="2" />
            <path d="M466 212 C466 184 504 184 504 212 Z" />
            <rect x="483" y="174" width="4" height="12" />
            <path d="M696 212 C696 184 734 184 734 212 Z" />
            <rect x="713" y="174" width="4" height="12" />
            <rect x="562" y="188" width="76" height="24" />
            <path d="M566 188 C566 142 634 142 634 188 Z" />
            <rect x="598" y="122" width="4" height="22" />
            {!isStrip && <circle cx="600" cy="121" r="4" fill="#fbbf24" fillOpacity="0.85" />}
            <g fill={isStrip ? '#ffffff' : '#fbbf24'} fillOpacity={isStrip ? 0.4 : 0.35}>
              <rect x="518" y="232" width="12" height="34" rx="6" />
              <rect x="546" y="232" width="12" height="34" rx="6" />
              <rect x="574" y="232" width="12" height="34" rx="6" />
              <rect x="614" y="232" width="12" height="34" rx="6" />
              <rect x="642" y="232" width="12" height="34" rx="6" />
              <rect x="670" y="232" width="12" height="34" rx="6" />
            </g>
          </g>

          {/* Krumbiegel's avenue: rain trees in flower, receding toward the sun */}
          <g>
            <g fill={isStrip ? 'currentColor' : '#78350f'} fillOpacity={isStrip ? 0.45 : 0.95}>
              <rect x="1211" y="264" width="9" height="58" />
              <rect x="1122" y="271" width="7" height="51" />
              <rect x="1054" y="275" width="6" height="47" />
              <rect x="1005" y="279" width="6" height="43" />
            </g>
            <g fill={isStrip ? 'currentColor' : '#064e3b'} fillOpacity={isStrip ? 0.5 : 0.96}>
              <circle cx="1215" cy="229" r="33" />
              <circle cx="1181" cy="243" r="27" />
              <circle cx="1248" cy="243" r="27" />
              <circle cx="1198" cy="256" r="24" />
              <circle cx="1232" cy="256" r="24" />
              <circle cx="1125" cy="243" r="27" />
              <circle cx="1098" cy="253" r="22" />
              <circle cx="1151" cy="253" r="22" />
              <circle cx="1112" cy="264" r="19" />
              <circle cx="1138" cy="264" r="19" />
              <circle cx="1057" cy="252" r="21" />
              <circle cx="1035" cy="261" r="17" />
              <circle cx="1078" cy="261" r="17" />
              <circle cx="1046" cy="269" r="15" />
              <circle cx="1067" cy="269" r="15" />
              <circle cx="1008" cy="262" r="16" />
              <circle cx="991" cy="268" r="13" />
              <circle cx="1024" cy="268" r="13" />
              <circle cx="1000" cy="275" r="11" />
              <circle cx="1016" cy="275" r="11" />
            </g>
            {!isStrip && (
              <g>
                <circle cx="1224" cy="224" r="7" fill="#dc2626" fillOpacity="0.8" />
                <circle cx="1232" cy="223" r="5" fill="#ea580c" fillOpacity="0.8" />
                <circle cx="1232" cy="226" r="8" fill="#ea580c" fillOpacity="0.8" />
                <circle cx="1099" cy="238" r="6" fill="#ea580c" fillOpacity="0.8" />
                <circle cx="1098" cy="235" r="4" fill="#facc15" fillOpacity="0.8" />
                <circle cx="1137" cy="238" r="8" fill="#facc15" fillOpacity="0.8" />
                <circle cx="1037" cy="260" r="8" fill="#ea580c" fillOpacity="0.8" />
                <circle cx="1030" cy="259" r="5" fill="#ea580c" fillOpacity="0.8" />
                <circle cx="1023" cy="268" r="7" fill="#dc2626" fillOpacity="0.8" />
                <circle cx="1013" cy="259" r="5" fill="#facc15" fillOpacity="0.8" />
              </g>
            )}
          </g>
        </g>

        {/* LAYER 3 (FRONT): Namma Metro Viaduct + Purple-Line Train + Bengaluru Road */}
        <g style={layerStyle(0.24)}>
          <rect
            x="0"
            y="280"
            width="1440"
            height="8"
            fill={isStrip ? 'currentColor' : '#1e293b'}
            fillOpacity={isStrip ? 0.45 : 0.88}
          />
          {[140, 360, 580, 800, 1020, 1240].map((px) => (
            <rect
              key={px}
              x={px}
              y="288"
              width="10"
              height="38"
              fill={isStrip ? 'currentColor' : '#1e293b'}
              fillOpacity={isStrip ? 0.4 : 0.82}
            />
          ))}

          <g className={isStrip ? '' : 'motion-safe:animate-metro-glide'}>
            {!isStrip && (
              <polygon points="220,268 290,260 290,282 220,278" fill="url(#nf-headlight)" />
            )}
            <rect
              x="40"
              y="264"
              width="180"
              height="16"
              rx="6"
              fill={isStrip ? 'currentColor' : '#f8fafc'}
            />
            <rect
              x="44"
              y="273"
              width="172"
              height="4"
              rx="2"
              fill={isStrip ? 'currentColor' : '#7c3aed'}
            />
            <g fill={isStrip ? '#ffffff' : '#0f172a'} fillOpacity="0.65">
              <rect x="54" y="267" width="16" height="5" rx="1" />
              <rect x="76" y="267" width="16" height="5" rx="1" />
              <rect x="98" y="267" width="16" height="5" rx="1" />
              <rect x="128" y="267" width="16" height="5" rx="1" />
              <rect x="150" y="267" width="16" height="5" rx="1" />
              <rect x="172" y="267" width="16" height="5" rx="1" />
            </g>
          </g>

          <rect
            x="0"
            y="324"
            width="1440"
            height="36"
            fill={isStrip ? 'currentColor' : '#0f172a'}
            fillOpacity={isStrip ? 0.55 : 0.94}
          />

          {!isStrip && (
            <g>
              <g className="motion-safe:animate-bus-drive">
                <g transform="translate(0, 312)">
                  <rect x="0" y="0" width="58" height="20" rx="3" fill="#2563eb" />
                  <rect x="4" y="4" width="50" height="6" rx="1" fill="#bfdbfe" />
                  <circle cx="12" cy="21" r="4" fill="#020617" />
                  <circle cx="46" cy="21" r="4" fill="#020617" />
                </g>
              </g>
              <g transform="translate(310, 316)">
                <path d="M2 14 L2 4 Q10 0 18 4 L22 14 Z" fill="#16a34a" />
                <path d="M4 4 Q10 0 16 4 L16 8 L4 8 Z" fill="#facc15" />
                <circle cx="6" cy="15" r="3" fill="#020617" />
                <circle cx="18" cy="15" r="3" fill="#020617" />
              </g>
              <g transform="translate(1140, 316)">
                <path d="M2 14 L2 4 Q10 0 18 4 L22 14 Z" fill="#16a34a" />
                <path d="M4 4 Q10 0 16 4 L16 8 L4 8 Z" fill="#facc15" />
                <circle cx="6" cy="15" r="3" fill="#020617" />
                <circle cx="18" cy="15" r="3" fill="#020617" />
              </g>
            </g>
          )}
        </g>

        {/* LAYER 4 (NEAREST): the overhead avenue canopy -- Bengaluru's actual
            visual signature, and the reason the headline stays readable.
            Full-width so it survives the xMidYMax centre-crop on narrow screens. */}
      </svg>

      {/* Avenue canopy, pinned to the top edge in its own viewBox: inside the
          skyline svg the xMidYMax slice scales it ~3x on a tall narrow hero. */}
      {!isStrip && (
        <svg
          viewBox="0 0 1440 140"
          preserveAspectRatio="xMidYMin slice"
          style={layerStyle(0.3)}
          className="absolute inset-x-0 top-0 z-0 w-full h-28 sm:h-36"
        >
          <rect x="0" y="-40" width="1440" height="56" fill="#052e26" fillOpacity="0.95" />
          <g fill="#052e26" fillOpacity="0.95">
            <circle cx="-24" cy="-17" r="74" />
            <circle cx="40" cy="-22" r="57" />
            <circle cx="109" cy="-3" r="60" />
            <circle cx="179" cy="6" r="57" />
            <circle cx="237" cy="-21" r="56" />
            <circle cx="302" cy="-22" r="80" />
            <circle cx="361" cy="9" r="59" />
            <circle cx="426" cy="10" r="57" />
            <circle cx="481" cy="14" r="68" />
            <circle cx="553" cy="10" r="57" />
            <circle cx="623" cy="-23" r="79" />
            <circle cx="682" cy="9" r="56" />
            <circle cx="738" cy="0" r="72" />
            <circle cx="794" cy="10" r="61" />
            <circle cx="855" cy="-20" r="65" />
            <circle cx="925" cy="-3" r="66" />
            <circle cx="980" cy="10" r="58" />
            <circle cx="1033" cy="5" r="67" />
            <circle cx="1106" cy="-6" r="81" />
            <circle cx="1172" cy="-3" r="83" />
            <circle cx="1233" cy="-15" r="69" />
            <circle cx="1307" cy="-21" r="69" />
            <circle cx="1377" cy="7" r="73" />
            <circle cx="1444" cy="2" r="75" />
          </g>
          <g>
            <circle cx="-52" cy="54" r="9" fill="#dc2626" fillOpacity="0.72" />
            <circle cx="-8" cy="53" r="11" fill="#dc2626" fillOpacity="0.72" />
            <circle cx="-18" cy="53" r="8" fill="#dc2626" fillOpacity="0.72" />
            <circle cx="-8" cy="55" r="10" fill="#dc2626" fillOpacity="0.72" />
            <circle cx="154" cy="49" r="9" fill="#ea580c" fillOpacity="0.68" />
            <circle cx="186" cy="49" r="11" fill="#ea580c" fillOpacity="0.68" />
            <circle cx="170" cy="56" r="10" fill="#ea580c" fillOpacity="0.68" />
            <circle cx="172" cy="52" r="8" fill="#ea580c" fillOpacity="0.68" />
            <circle cx="368" cy="54" r="8" fill="#facc15" fillOpacity="0.58" />
            <circle cx="335" cy="65" r="7" fill="#facc15" fillOpacity="0.58" />
            <circle cx="361" cy="55" r="10" fill="#facc15" fillOpacity="0.58" />
            <circle cx="335" cy="66" r="10" fill="#facc15" fillOpacity="0.58" />
            <circle cx="568" cy="61" r="10" fill="#a78bfa" fillOpacity="0.5" />
            <circle cx="560" cy="55" r="11" fill="#a78bfa" fillOpacity="0.5" />
            <circle cx="552" cy="61" r="10" fill="#a78bfa" fillOpacity="0.5" />
            <circle cx="548" cy="55" r="7" fill="#a78bfa" fillOpacity="0.5" />
            <circle cx="704" cy="63" r="7" fill="#dc2626" fillOpacity="0.72" />
            <circle cx="723" cy="61" r="5" fill="#dc2626" fillOpacity="0.72" />
            <circle cx="765" cy="70" r="6" fill="#dc2626" fillOpacity="0.72" />
            <circle cx="738" cy="68" r="10" fill="#dc2626" fillOpacity="0.72" />
            <circle cx="923" cy="55" r="8" fill="#ea580c" fillOpacity="0.68" />
            <circle cx="955" cy="60" r="6" fill="#ea580c" fillOpacity="0.68" />
            <circle cx="949" cy="55" r="9" fill="#ea580c" fillOpacity="0.68" />
            <circle cx="927" cy="59" r="11" fill="#ea580c" fillOpacity="0.68" />
            <circle cx="1120" cy="65" r="7" fill="#facc15" fillOpacity="0.58" />
            <circle cx="1118" cy="68" r="10" fill="#facc15" fillOpacity="0.58" />
            <circle cx="1113" cy="70" r="6" fill="#facc15" fillOpacity="0.58" />
            <circle cx="1075" cy="71" r="6" fill="#facc15" fillOpacity="0.58" />
            <circle cx="1301" cy="36" r="6" fill="#a78bfa" fillOpacity="0.5" />
            <circle cx="1273" cy="39" r="11" fill="#a78bfa" fillOpacity="0.5" />
            <circle cx="1295" cy="42" r="7" fill="#a78bfa" fillOpacity="0.5" />
            <circle cx="1272" cy="44" r="8" fill="#a78bfa" fillOpacity="0.5" />
          </g>
        </svg>
      )}
    </div>
  );
}
