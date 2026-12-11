/**
 * CosmicBackground — Signature Light-Blue Planetary & Starry Animated Backdrop
 *
 * Renders a layered light-sky-blue space atmosphere with continuously moving
 * SVG planets, orbiting moons, twinkling stars, shooting comet, and soft horizon
 * cloud silhouettes (0 KB external assets, GPU-accelerated, pointer-events-none).
 */

const STARS = [
  { id: 's1', top: '8%', left: '12%', size: 'w-3 h-3', delay: '0s' },
  { id: 's2', top: '14%', left: '48%', size: 'w-2.5 h-2.5', delay: '0.7s' },
  { id: 's3', top: '9%', left: '84%', size: 'w-3.5 h-3.5', delay: '1.3s' },
  { id: 's4', top: '26%', left: '22%', size: 'w-2 h-2', delay: '1.9s' },
  { id: 's5', top: '31%', left: '74%', size: 'w-3 h-3', delay: '0.4s' },
  { id: 's6', top: '44%', left: '10%', size: 'w-2.5 h-2.5', delay: '2.3s' },
  { id: 's7', top: '48%', left: '88%', size: 'w-2 h-2', delay: '1.1s' },
  { id: 's8', top: '62%', left: '18%', size: 'w-3 h-3', delay: '1.6s' },
  { id: 's9', top: '66%', left: '66%', size: 'w-2.5 h-2.5', delay: '2.7s' },
  { id: 's10', top: '76%', left: '82%', size: 'w-3 h-3', delay: '0.9s' },
]

export default function CosmicBackground({ variant = 'day-sky' }) {
  const bgGradient =
    variant === 'deep-sky'
      ? 'from-sky-500 via-sky-600 to-blue-700'
      : 'from-sky-300 via-sky-500 to-blue-600'

  return (
    <div
      data-testid="cosmic-background"
      aria-hidden="true"
      className={`absolute inset-0 overflow-hidden pointer-events-none bg-gradient-to-b ${bgGradient}`}
    >
      {/* Soft Radial Sun/Nebula Glow */}
      <div className="absolute -top-20 -left-16 w-80 h-80 rounded-full bg-cyan-200/35 blur-3xl" />
      <div className="absolute top-1/3 -right-20 w-72 h-72 rounded-full bg-sky-200/25 blur-3xl" />

      {/* Decorative Orbit Rings */}
      <div className="cosmic-animated animate-planet-spin absolute -top-28 -right-28 w-80 h-80 rounded-full border border-dashed border-white/20" />
      <div className="cosmic-animated animate-planet-spin absolute top-1/2 -left-36 w-96 h-96 rounded-full border border-white/10" />

      {/* Twinkling & Drifting Sparkle Stars */}
      {STARS.map((star) => (
        <div
          key={star.id}
          style={{ top: star.top, left: star.left, animationDelay: star.delay }}
          className={`cosmic-animated animate-star-twinkle absolute ${star.size} text-yellow-100`}
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="w-full h-full drop-shadow">
            <path d="M12 1L14.8 9.2L23 12L14.8 14.8L12 23L9.2 14.8L1 12L9.2 9.2L12 1Z" />
          </svg>
        </div>
      ))}

      {/* Shooting Comet Streak */}
      <div className="cosmic-animated animate-comet absolute top-20 right-8 w-24 h-1 rounded-full bg-gradient-to-r from-white via-cyan-100 to-transparent opacity-0" />

      {/* Planet 1: Ringed Golden-Coral Saturn Planet (Top Right) */}
      <div className="cosmic-animated animate-planet-slow absolute top-14 right-4 sm:right-10 w-24 h-24 sm:w-28 sm:h-28 opacity-90">
        <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-lg">
          <defs>
            <linearGradient id="saturnBody" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="55%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#EA580C" />
            </linearGradient>
            <linearGradient id="saturnRing" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#FEF08A" stopOpacity="0.85" />
              <stop offset="50%" stopColor="#BAE6FD" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#38BDF8" stopOpacity="0.75" />
            </linearGradient>
          </defs>
          {/* Back ring arc */}
          <ellipse
            cx="60"
            cy="60"
            rx="52"
            ry="16"
            fill="none"
            stroke="url(#saturnRing)"
            strokeWidth="6"
            transform="rotate(-20 60 60)"
            opacity="0.55"
          />
          {/* Planet sphere */}
          <circle cx="60" cy="60" r="28" fill="url(#saturnBody)" />
          {/* Cute stripe */}
          <path
            d="M33 55 Q60 64 87 54"
            fill="none"
            stroke="#FEF3C7"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Front ring arc */}
          <path
            d="M12 78 A52 16 -20 0 0 108 42"
            fill="none"
            stroke="url(#saturnRing)"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
        </svg>
      </div>

      {/* Planet 2: Aqua-Mint Striped Ice Planet + Mini Moon (Middle Left) */}
      <div className="cosmic-animated animate-planet-medium absolute top-[38%] -left-5 sm:left-6 w-20 h-20 sm:w-24 sm:h-24 opacity-85">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-md">
          <defs>
            <linearGradient id="aquaPlanet" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#A7F3D0" />
              <stop offset="50%" stopColor="#38BDF8" />
              <stop offset="100%" stopColor="#0284C7" />
            </linearGradient>
          </defs>
          <circle cx="48" cy="52" r="30" fill="url(#aquaPlanet)" />
          <circle cx="38" cy="42" r="5" fill="#E0F2FE" opacity="0.55" />
          <circle cx="58" cy="60" r="7" fill="#0369A1" opacity="0.3" />
          {/* Orbiting tiny moon */}
          <circle cx="84" cy="24" r="7" fill="#FEF08A" />
        </svg>
      </div>

      {/* Planet 3: Soft Pastel Bubble Planet (Lower Right) */}
      <div
        style={{ animationDelay: '2.5s' }}
        className="cosmic-animated animate-planet-slow absolute bottom-28 right-6 sm:right-14 w-14 h-14 sm:w-16 sm:h-16 opacity-75"
      >
        <svg viewBox="0 0 80 80" className="w-full h-full">
          <defs>
            <linearGradient id="bubblePlanet" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="100%" stopColor="#60A5FA" />
            </linearGradient>
          </defs>
          <circle cx="40" cy="40" r="24" fill="url(#bubblePlanet)" />
          <circle cx="32" cy="31" r="6" fill="#FFFFFF" opacity="0.45" />
        </svg>
      </div>

      {/* Layered Illustrated Cloud / Horizon Silhouettes (inspired by reference image!) */}
      <svg
        viewBox="0 0 400 120"
        preserveAspectRatio="none"
        className="cosmic-animated animate-cloud-drift absolute bottom-10 inset-x-0 w-[108%] -left-[4%] h-28 text-sky-700/35"
        fill="currentColor"
      >
        <path d="M0,75 C55,40 105,90 165,60 C225,30 285,80 345,50 C375,36 390,52 400,58 L400,120 L0,120 Z" />
      </svg>
      <svg
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
        className="absolute bottom-0 inset-x-0 w-full h-24 text-blue-800/45"
        fill="currentColor"
      >
        <path d="M0,55 C70,85 130,25 210,55 C280,82 340,35 400,60 L400,100 L0,100 Z" />
      </svg>
    </div>
  )
}
