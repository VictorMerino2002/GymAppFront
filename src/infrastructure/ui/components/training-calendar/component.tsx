import { useTrainingCalendar, type TrainingCalendarProps } from "./script"
import styles from "./style.module.css"

export function TrainingCalendar(props: TrainingCalendarProps) {
  const { columns, weekdayLabels, levels, summary, text } =
    useTrainingCalendar(props)

  return (
    <div className={styles.root}>
      <div role="img" aria-label={summary} className={styles.scroller}>
        <div className={styles.grid}>
          <div className={styles.weekdays}>
            <span className={styles.month} />
            {weekdayLabels.map((weekday) => (
              <span key={weekday.id} className={styles.weekday}>
                {weekday.label}
              </span>
            ))}
          </div>
          {columns.map((column) => (
            <div key={column.id} className={styles.column}>
              <span className={styles.month}>{column.month}</span>
              {column.cells.map((cell) => (
                <span
                  key={cell.id}
                  title={cell.title ?? undefined}
                  data-level={cell.level ?? undefined}
                  data-future={cell.level === null || undefined}
                  className={styles.cell}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div aria-hidden="true" className={styles.legend}>
        <span>{text.less}</span>
        {levels.map((level) => (
          <span key={level} data-level={level} className={styles.cell} />
        ))}
        <span>{text.more}</span>
      </div>
    </div>
  )
}
