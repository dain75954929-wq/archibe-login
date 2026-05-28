/**
 * FakeQr — self-contained placeholder QR (inline SVG, no external dependency).
 * 3 finder squares + pseudo-random body modules, deterministic per `seed`.
 * Not scannable; swap for a real QR lib when wiring the backend share URL.
 */
function buildModules(seed = 42, size = 21) {
  let s = (seed * 9301 + 49297) % 233280
  const rnd = () => { s = (s * 9301 + 49297) % 233280; return s / 233280 }
  const filled = new Set()
  const inFinder = (x, y) =>
    (x < 8 && y < 8) || (x >= size - 7 && y < 8) || (x < 8 && y >= size - 7)
  const addFinder = (ox, oy) => {
    for (let i = 0; i < 7; i++)
      for (let j = 0; j < 7; j++)
        if (i === 0 || i === 6 || j === 0 || j === 6 || (i >= 2 && i <= 4 && j >= 2 && j <= 4))
          filled.add(`${ox + i},${oy + j}`)
  }
  addFinder(0, 0); addFinder(size - 7, 0); addFinder(0, size - 7)
  for (let x = 0; x < size; x++)
    for (let y = 0; y < size; y++) {
      if (inFinder(x, y)) continue
      if (rnd() < 0.48) filled.add(`${x},${y}`)
    }
  return [...filled].map((k) => k.split(',').map(Number))
}

export default function FakeQr({ seed = 42, size = 72, color = '#0A0A0A' }) {
  const mods = buildModules(seed)
  return (
    <svg
      viewBox="0 0 21 21"
      width={size}
      height={size}
      shapeRendering="crispEdges"
      style={{ display: 'block', fill: color }}
      aria-hidden="true"
    >
      {mods.map(([x, y], i) => (
        <rect key={i} x={x} y={y} width="1" height="1" />
      ))}
    </svg>
  )
}
