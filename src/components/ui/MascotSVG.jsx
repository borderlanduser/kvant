import { useRef, useEffect, useState } from 'react'
import styles from './MascotSVG.module.css'

/**
 * Presenter: анимированный SVG-маскот.
 * - Плавает вверх-вниз
 * - Моргает
 * - Орбитальные точки вокруг
 * - Пульсирующая антенна
 * - Анимированный экран на груди
 * - Пузырь с текстом
 * - Hover-эффект
 */
export default function MascotSVG({ bubble = 'Привет! Я Квант, давай учиться!' }) {
  const [hovered, setHovered] = useState(false)

  const ORBITS = [
    { r: '130px', duration: '5s',  color: 'var(--yellow)',  size: 12 },
    { r: '155px', duration: '7s',  color: 'var(--green)',   size: 8,  reverse: true },
    { r: '175px', duration: '9s',  color: 'var(--orange)',  size: 10 },
  ]

  return (
    <div className={styles.wrapper}>
      {/* Orbit dots */}
      {ORBITS.map((o, i) => (
        <div
          key={i}
          className={styles.orbitDot}
          style={{
            '--r': o.r,
            animationDuration: o.duration,
            animationDirection: o.reverse ? 'reverse' : 'normal',
            background: o.color,
            width: o.size, height: o.size,
            margin: -(o.size / 2),
          }}
        />
      ))}

      {/* Robot SVG */}
      <svg
        className={styles.svg}
        viewBox="0 0 280 340"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
      >
        {/* ── Shadow ── */}
        <ellipse cx="140" cy="332" rx="55" ry="8" fill="rgba(145,217,242,0.3)">
          <animate attributeName="rx" values="55;48;55" dur="3.5s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="0.3;0.15;0.3" dur="3.5s" repeatCount="indefinite" />
        </ellipse>

        {/* ── Body ── */}
        <rect x="60" y="140" width="160" height="145" rx="32" fill="#E8F4FD"/>
        <rect x="60" y="140" width="160" height="145" rx="32" stroke="#91D9F2" strokeWidth="2.5"/>

        {/* ── Head ── */}
        <rect x="68" y="28" width="144" height="124" rx="30" fill="white"/>
        <rect x="68" y="28" width="144" height="124" rx="30" stroke="#91D9F2" strokeWidth="2.5"/>

        {/* ── Antenna stem ── */}
        <line x1="140" y1="28" x2="140" y2="8" stroke="#91D9F2" strokeWidth="3" strokeLinecap="round"/>
        {/* Antenna tip — pulsing */}
        <circle cx="140" cy="7" fill="#FFA45B">
          <animate attributeName="r" values="7;9.5;7" dur="2s" repeatCount="indefinite" />
          <animate attributeName="opacity" values="1;0.65;1" dur="2s" repeatCount="indefinite" />
          <animate attributeName="fill" values="#FFA45B;#F4B51E;#FFA45B" dur="2s" repeatCount="indefinite" />
        </circle>

        {/* ── Left eye (with blink) ── */}
        <g transform-origin="114 80">
          <rect x="96" y="66" width="36" height="28" rx="10" fill="#2D3436">
            <animate attributeName="ry" values="14;14;1;14;14" dur="4s" keyTimes="0;0.88;0.92;0.96;1" repeatCount="indefinite" />
          </rect>
          {/* Eye shine */}
          <circle cx="105" cy="74" r="6" fill="white" opacity="0.9"/>
          <circle cx="116" cy="82" r="3.5" fill="white" opacity="0.5"/>
          {/* Pupil tracking effect */}
          <circle cx={hovered ? 108 : 106} cy="76" r="3" fill="#2D3436" style={{ transition: 'cx .3s' }}>
            <animate attributeName="cx" values="106;107;106;105;106" dur="5s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* ── Right eye (with blink, slight delay) ── */}
        <g transform-origin="166 80">
          <rect x="148" y="66" width="36" height="28" rx="10" fill="#2D3436">
            <animate attributeName="ry" values="14;14;1;14;14" dur="4s" keyTimes="0;0.9;0.94;0.98;1" repeatCount="indefinite" />
          </rect>
          <circle cx="157" cy="74" r="6" fill="white" opacity="0.9"/>
          <circle cx="168" cy="82" r="3.5" fill="white" opacity="0.5"/>
          <circle cx={hovered ? 160 : 158} cy="76" r="3" fill="#2D3436" style={{ transition: 'cx .3s' }}>
            <animate attributeName="cx" values="158;159;158;157;158" dur="5s" repeatCount="indefinite" />
          </circle>
        </g>

        {/* ── Mouth ── */}
        {hovered ? (
          /* Big smile on hover */
          <path d="M100 116 Q140 145 180 116" stroke="#FFA45B" strokeWidth="4" strokeLinecap="round" fill="none">
            <animate attributeName="d" values="M108 116 Q140 136 172 116;M100 116 Q140 145 180 116" dur=".3s" fill="freeze" />
          </path>
        ) : (
          <path d="M108 116 Q140 136 172 116" stroke="#FFA45B" strokeWidth="4" strokeLinecap="round" fill="none"/>
        )}

        {/* ── Cheeks ── */}
        <ellipse cx="86"  cy="110" rx="16" ry="10" fill="#FFA45B" opacity="0.18"/>
        <ellipse cx="194" cy="110" rx="16" ry="10" fill="#FFA45B" opacity="0.18"/>

        {/* ── Chest screen ── */}
        <rect x="88" y="162" width="104" height="76" rx="16" fill="white" stroke="#91D9F2" strokeWidth="2"/>

        {/* Animated bars on screen */}
        <rect y="174" rx="4" fill="#51C878">
          <animate attributeName="x"     values="98;98" dur="2s" repeatCount="indefinite" />
          <animate attributeName="width" values="55;48;55" dur="2s" repeatCount="indefinite" />
          <animate attributeName="height" values="7;7" dur="2s" repeatCount="indefinite" />
        </rect>
        <rect x="98" y="174" height="7" rx="4" fill="#51C878">
          <animate attributeName="width" values="55;44;55" dur="2s" repeatCount="indefinite" />
        </rect>
        <rect x="98" y="187" height="7" rx="4" fill="#F4B51E">
          <animate attributeName="width" values="38;50;38" dur="2s" begin="0.3s" repeatCount="indefinite" />
        </rect>
        <rect x="98" y="200" height="7" rx="4" fill="#91D9F2">
          <animate attributeName="width" values="62;50;62" dur="2s" begin="0.6s" repeatCount="indefinite" />
        </rect>

        {/* Star badge on screen */}
        <circle cx="170" cy="195" r="12" fill="#FFA45B" opacity="0.15">
          <animate attributeName="opacity" values="0.15;0.3;0.15" dur="1.5s" repeatCount="indefinite" />
        </circle>
        <text x="166" y="199" fontSize="11" fill="#FFA45B" textAnchor="middle">★</text>

        {/* ── Arms ── */}
        {/* Left arm — waves slightly */}
        <g>
          <rect x="18" y="152" width="46" height="26" rx="13" fill="#E8F4FD" stroke="#91D9F2" strokeWidth="2.5">
            <animateTransform attributeName="transform" type="rotate"
              values="0 41 165; -8 41 165; 0 41 165" dur="2s" repeatCount="indefinite" />
          </rect>
        </g>
        {/* Right arm */}
        <rect x="216" y="152" width="46" height="26" rx="13" fill="#E8F4FD" stroke="#91D9F2" strokeWidth="2.5"/>

        {/* ── Legs ── */}
        <rect x="96"  y="278" width="36" height="46" rx="14" fill="#E8F4FD" stroke="#91D9F2" strokeWidth="2.5"/>
        <rect x="148" y="278" width="36" height="46" rx="14" fill="#E8F4FD" stroke="#91D9F2" strokeWidth="2.5"/>

        {/* ── Feet ── */}
        <ellipse cx="114" cy="322" rx="22" ry="9" fill="#91D9F2" opacity="0.55"/>
        <ellipse cx="166" cy="322" rx="22" ry="9" fill="#91D9F2" opacity="0.55"/>

        {/* ── Body bolts decoration ── */}
        <circle cx="90"  cy="260" r="5" fill="#91D9F2" opacity="0.4"/>
        <circle cx="190" cy="260" r="5" fill="#91D9F2" opacity="0.4"/>
        <circle cx="140" cy="270" r="4" fill="#FFA45B" opacity="0.3">
          <animate attributeName="opacity" values="0.3;0.7;0.3" dur="3s" repeatCount="indefinite" />
        </circle>
      </svg>

      {/* Speech bubble */}
      {bubble && (
        <div className={styles.bubble}>
          🤖 {bubble}
        </div>
      )}
    </div>
  )
}
