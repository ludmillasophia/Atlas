const points = [[92, 118], [188, 86], [226, 190], [132, 224]]

export default function GraticuleMap() {
  return (
    <svg className="map" viewBox="0 0 320 320" aria-hidden="true">
      <g fill="none" stroke="#3f6585" strokeWidth="1">
        <circle cx="160" cy="160" r="140" />
        <ellipse cx="160" cy="160" rx="105" ry="140" />
        <ellipse cx="160" cy="160" rx="70" ry="140" />
        <ellipse cx="160" cy="160" rx="35" ry="140" />
        <path d="M160 20V300 M20 160H300 M24 125H296 M39 90H281 M67 55H253 M24 195H296 M39 230H281 M67 265H253" />
      </g>
      <path d="M92 118L188 86L226 190L132 224L92 118L226 190" fill="none" stroke="#e8b23a" strokeWidth="1.5" />
      {points.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="6" fill="#e8b23a" />
      ))}
    </svg>
  )
}
