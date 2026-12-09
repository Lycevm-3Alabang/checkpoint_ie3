const flakes = [
  { left: 4, delay: 0, duration: 18, size: 14, opacity: 0.55, symbol: '❄' },
  { left: 8, delay: 3, duration: 24, size: 12, opacity: 0.45, symbol: '🎄' },
  { left: 12, delay: 7, duration: 20, size: 16, opacity: 0.5, symbol: '🍭' },
  { left: 17, delay: 1, duration: 28, size: 12, opacity: 0.35, symbol: '⭐' },
  { left: 22, delay: 5, duration: 22, size: 15, opacity: 0.5, symbol: '🎁' },
  { left: 27, delay: 9, duration: 26, size: 11, opacity: 0.4, symbol: '🔔' },
  { left: 32, delay: 2, duration: 19, size: 14, opacity: 0.45, symbol: '🎅' },
  { left: 38, delay: 6, duration: 25, size: 12, opacity: 0.4, symbol: '🌲' },
  { left: 43, delay: 4, duration: 21, size: 16, opacity: 0.5, symbol: '❄' },
  { left: 49, delay: 8, duration: 27, size: 12, opacity: 0.35, symbol: '☃' },
  { left: 54, delay: 1, duration: 23, size: 15, opacity: 0.45, symbol: '🍬' },
  { left: 59, delay: 10, duration: 29, size: 10, opacity: 0.35, symbol: '🎄' },
  { left: 64, delay: 3, duration: 20, size: 14, opacity: 0.5, symbol: '🎁' },
  { left: 69, delay: 7, duration: 24, size: 11, opacity: 0.4, symbol: '⭐' },
  { left: 74, delay: 2, duration: 26, size: 16, opacity: 0.45, symbol: '🍭' },
  { left: 79, delay: 5, duration: 18, size: 12, opacity: 0.35, symbol: '❄' },
  { left: 84, delay: 9, duration: 22, size: 15, opacity: 0.5, symbol: '🔔' },
  { left: 90, delay: 4, duration: 28, size: 10, opacity: 0.35, symbol: '🎄' },
  { left: 95, delay: 6, duration: 21, size: 14, opacity: 0.45, symbol: '🎅' },
];

export default function Snowfall() {
  return (
    <div aria-hidden="true" className="snowfall pointer-events-none fixed inset-0 -z-10 overflow-hidden">
      {flakes.map((flake, index) => (
        <span
          key={index}
          className="snowflake"
          style={{
            left: `${flake.left}%`,
            animationDelay: `${flake.delay}s`,
            animationDuration: `${flake.duration}s`,
            fontSize: `${flake.size}px`,
            opacity: flake.opacity,
          }}
        >
          {flake.symbol}
        </span>
      ))}
    </div>
  );
}
