import type { ReactNode } from "react"
import { Link } from "react-router"
import { Avatar } from "@/infrastructure/ui/components/avatar/component"
import type { UserRowData } from "./script"
import styles from "./style.module.css"

export function UserRow({
  data,
  children,
}: {
  data: UserRowData
  children?: ReactNode
}) {
  return (
    <div className={styles.row}>
      <Link to={data.to} className={styles.link}>
        <span className={styles.avatar}>
          <Avatar data={data.avatar} />
        </span>
        <span className={styles.text}>
          <span className={styles.name}>{data.name}</span>
          {data.detail && <span className={styles.detail}>{data.detail}</span>}
        </span>
      </Link>
      {children && <div className={styles.actions}>{children}</div>}
    </div>
  )
}
