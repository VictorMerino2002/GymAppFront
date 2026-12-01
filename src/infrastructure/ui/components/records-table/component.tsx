import { Link } from "react-router"
import { useRecordsTable, type RecordsTableProps } from "./script"
import styles from "./style.module.css"

export function RecordsTable(props: RecordsTableProps) {
  const { rows, text } = useRecordsTable(props)

  if (rows.length === 0) {
    return <p className={styles.empty}>{text.empty}</p>
  }

  return (
    <div className={styles.wrap}>
      <table className={styles.table}>
        <thead>
          <tr>
            <th scope="col">{text.exercise}</th>
            <th scope="col">{text.weight}</th>
            <th scope="col">{text.reps}</th>
            <th scope="col">{text.date}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.id}>
              <td>
                <Link to={row.to} className={styles.link}>
                  {row.name}
                </Link>
              </td>
              <td className={styles.weight}>{row.weight}</td>
              <td>{row.reps}</td>
              <td className={styles.date}>{row.date}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}
