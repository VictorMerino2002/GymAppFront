import type { AvatarData } from "./script"
import styles from "./style.module.css"

export function Avatar({ data }: { data: AvatarData }) {
  return (
    <span className={styles.root}>
      {data.pictureUrl ? (
        <img src={data.pictureUrl} alt="" className={styles.image} />
      ) : (
        <span aria-hidden="true">{data.initial}</span>
      )}
    </span>
  )
}
