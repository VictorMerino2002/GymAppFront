import { useProgressChart, type ProgressChartProps } from "./script"
import styles from "./style.module.css"

export function ProgressChart(props: ProgressChartProps) {
  const {
    ref,
    gradientId,
    gradientFill,
    width,
    height,
    ready,
    line,
    area,
    dots,
    ticks,
    xLabels,
    endLabel,
    gridX1,
    gridX2,
    axisY,
    overlay,
    crosshair,
    tooltip,
    onMove,
    clearActive,
    rows,
    text,
  } = useProgressChart(props)

  return (
    <div className={styles.root}>
      <div ref={ref} aria-hidden="true" className={styles.plot}>
        {ready && (
          <svg width={width} height={height} className={styles.svg}>
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" className={styles.stopStart} />
                <stop offset="100%" className={styles.stopEnd} />
              </linearGradient>
            </defs>
            {ticks.map((tick) => (
              <g key={tick.value}>
                <line
                  x1={gridX1}
                  x2={gridX2}
                  y1={tick.y}
                  y2={tick.y}
                  className={styles.grid}
                />
                <text
                  x={gridX1 - 8}
                  y={tick.y}
                  dy="0.32em"
                  textAnchor="end"
                  className={styles.tick}
                >
                  {tick.label}
                </text>
              </g>
            ))}
            {xLabels.map((label) => (
              <text
                key={label.id}
                x={label.x}
                y={axisY}
                textAnchor={label.anchor}
                className={styles.tick}
              >
                {label.label}
              </text>
            ))}
            {area && (
              <path d={area} fill={gradientFill} className={styles.area} />
            )}
            {crosshair && (
              <line
                x1={crosshair.x}
                x2={crosshair.x}
                y1={crosshair.y1}
                y2={crosshair.y2}
                className={styles.crosshair}
              />
            )}
            <path d={line} className={styles.line} />
            {dots.map((dot) => (
              <circle
                key={dot.id}
                cx={dot.x}
                cy={dot.y}
                r={4}
                className={styles.dot}
              />
            ))}
            {crosshair && (
              <circle
                cx={crosshair.x}
                cy={crosshair.dotY}
                r={6}
                className={styles.dot}
              />
            )}
            {endLabel && (
              <text
                x={endLabel.x}
                y={endLabel.y}
                dy="0.32em"
                className={styles.value}
              >
                {endLabel.text}
              </text>
            )}
            <rect
              x={overlay.x}
              y={overlay.y}
              width={overlay.width}
              height={overlay.height}
              className={styles.overlay}
              onMouseMove={onMove}
              onMouseLeave={clearActive}
            />
          </svg>
        )}
        {tooltip && (
          <div className={styles.tooltip} style={{ left: tooltip.left }}>
            <span className={styles.tooltipTitle}>{tooltip.title}</span>
            <span>{tooltip.detail}</span>
          </div>
        )}
      </div>
      <details className={styles.details}>
        <summary>{text.table}</summary>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{text.day}</th>
              <th scope="col">{text.set}</th>
              <th scope="col">{text.metric}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.day}</td>
                <td>{row.set}</td>
                <td>{row.metric}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
