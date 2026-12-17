import { useId } from 'react'

// These small vector studies illustrate the underlying data for each project.
export function ProjectArt({ slug }: { slug: string }) {
  const id = useId().replace(/:/g, '')
  const mesh = (u: number, v: number) => {
    const x = (u - 0.5) * 5,
      y = (v - 0.5) * 5
    const z =
      1.45 * Math.exp(-((x - 0.5) ** 2 + (y + 0.25) ** 2) * 0.63) + 0.22 * Math.sin(1.75 * x + 0.8 * y)
    return (180 + (x - y) * 32).toFixed(1) + ',' + (101 + (x + y) * 8.8 - z * 57).toFixed(1)
  }
  const wave = (x: number, i: number) =>
    91 +
    Math.sin(x / 29 + i * 0.14) * Math.sin(x / 121 + 0.2) * 27 +
    Math.cos(x / 60 - i * 0.09) * 9 +
    (i - 11) * 2.7
  return (
    <svg
      className={'project-art art-' + slug}
      viewBox="0 0 360 170"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <defs>
        <pattern id={id} width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="1" cy="1" r=".8" fill="currentColor" opacity=".2" />
        </pattern>
      </defs>
      <rect width="360" height="170" fill={'url(#' + id + ')'} />
      {slug === 'genesis' ? (
        <g fill="none" stroke="currentColor" strokeWidth=".85">
          {Array.from({ length: 32 }, (_, i) => (
            <g key={i} opacity={0.45 + i / 72}>
              <polyline points={Array.from({ length: 65 }, (_, j) => mesh(j / 64, i / 31)).join(' ')} />
              <polyline points={Array.from({ length: 65 }, (_, j) => mesh(i / 31, j / 64)).join(' ')} />
            </g>
          ))}
        </g>
      ) : slug === 'jarvis' ? (
        <g fill="none" stroke="currentColor">
          {Array.from({ length: 26 }, (_, i) => (
            <polyline
              opacity={0.4 + 0.4 * Math.sin((i / 25) * Math.PI)}
              key={i}
              points={Array.from(
                { length: 111 },
                (_, j) => j * 3.6 - 16 + ',' + wave(j * 3.6 - 16, i),
              ).join(' ')}
            />
          ))}
        </g>
      ) : slug === 'snapclass' ? (
        <g stroke="currentColor" fill="none">
          <path d="M113 55V34h27m81 0h27v21m0 60v20h-27m-81 0h-27v-20" strokeWidth="2" />
          {Array.from({ length: 16 }, (_, i) => {
            const t = i / 15,
              w = Math.sqrt(Math.sin(Math.PI * t)) * 46 * (1 - 0.28 * t),
              y = 35 + 99 * t
            return (
              <path
                key={i}
                d={`M${180 - w} ${y} Q180 ${y + 12 * Math.sin(t * 5)} ${180 + w} ${y}`}
                opacity=".75"
              />
            )
          })}
          {Array.from({ length: 11 }, (_, i) => (
            <path key={i} d={`M180 35 Q${180 + (i - 5) * 23} 69 180 134`} opacity=".58" />
          ))}
        </g>
      ) : slug === 'fitness-coach' ? (
        <g stroke="currentColor" fill="none" strokeWidth="2.4">
          <circle cx="186" cy="34" r="10" />
          <path d="m182 48-16 37 32 11 29 30m-61-41-24 29-40 4m76-60 27 5 26-21m-51 15-31 11-19-17" />
          {[
            [166, 85],
            [198, 96],
            [142, 114],
            [205, 63],
            [149, 68],
          ].map(([x, y]) => (
            <circle key={x} cx={x} cy={y} r="4" fill="currentColor" />
          ))}
        </g>
      ) : slug === 'mental-health-predictor' ? (
        <g stroke="currentColor" fill="none">
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <path d={`M180 36 L${111 + i * 47} 88 l-16 38 m16 -38 16 38`} />
              <circle cx={111 + i * 47} cy="88" r="5" />
            </g>
          ))}
          <circle cx="180" cy="36" r="5" />
        </g>
      ) : slug === 'covid-dashboard' ? (
        <g fill="currentColor">
          {Array.from({ length: 32 }, (_, i) => (
            <rect
              key={i}
              x={65 + i * 7.4}
              y={125 - (18 + Math.sin(i * 0.24) ** 2 * 40 + i * 1.5)}
              width="4"
              height={18 + Math.sin(i * 0.24) ** 2 * 40 + i * 1.5}
              opacity={0.35 + i * 0.018}
            />
          ))}
        </g>
      ) : (
        <g stroke="currentColor" fill="none">
          {Array.from({ length: 10 }, (_, i) => (
            <path
              key={i}
              d={`M72 ${40 + i * 9} h${42 + ((i * 13) % 76)} m14 0 h${48 + ((i * 23) % 88)}`}
              strokeWidth="3"
              opacity={0.38 + i * 0.055}
            />
          ))}
        </g>
      )}
    </svg>
  )
}
