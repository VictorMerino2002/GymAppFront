import { useWeekChart, type WeekChartProps } from "./script"
import styles from "./style.module.css"

export function WeekChart(props: WeekChartProps) {
  const {
    ref,
    gradientId,
    gradientFill,
    width,
    height,
    ready,
    bars,
    ticks,
    gridX1,
    gridX2,
    axisY,
    activeBar,
    clearActive,
    rows,
    text,
  } = useWeekChart(props)

  return (
    <div className={styles.root}>
      <div ref={ref} className={styles.plot} onMouseLeave={clearActive}>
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
            {bars.map((bar) => (
              <g key={bar.id}>
                <path
                  d={bar.path}
                  data-active={activeBar?.id === bar.id || undefined}
                  fill={gradientFill}
                  className={styles.bar}
                />
                {bar.isLast && bar.valueLabel && (
                  <text
                    x={bar.labelX}
                    y={bar.valueY}
                    textAnchor="middle"
                    className={styles.value}
                  >
                    {bar.valueLabel}
                  </text>
                )}
                {bar.label && (
                  <text
                    x={bar.labelX}
                    y={axisY}
                    textAnchor="middle"
                    className={styles.tick}
                  >
                    {bar.label}
                  </text>
                )}
                <rect
                  x={bar.hit.x}
                  y={0}
                  width={bar.hit.width}
                  height={height}
                  tabIndex={0}
                  role="img"
                  aria-label={bar.ariaLabel}
                  className={styles.hit}
                  onMouseEnter={bar.activate}
                  onFocus={bar.activate}
                  onBlur={clearActive}
                />
              </g>
            ))}
          </svg>
        )}
        {activeBar && (
          <div
            aria-hidden="true"
            className={styles.tooltip}
            style={{ left: activeBar.tooltipLeft }}
          >
            <span className={styles.tooltipTitle}>
              {activeBar.tooltip.title}
            </span>
            <span>{activeBar.tooltip.detail}</span>
          </div>
        )}
      </div>
      <details className={styles.details}>
        <summary>{text.table}</summary>
        <table className={styles.table}>
          <thead>
            <tr>
              <th scope="col">{text.week}</th>
              <th scope="col">{text.detail}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>{row.week}</td>
                <td>{row.detail}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
