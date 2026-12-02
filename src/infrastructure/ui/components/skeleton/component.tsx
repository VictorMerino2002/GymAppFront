import { useSkeleton, type SkeletonProps } from "./script"
import styles from "./style.module.css"

export function Skeleton(props: SkeletonProps) {
  const { label, variant, items, hasHero, hasStats, hasMedia, hasAvatar } =
    useSkeleton(props)

  return (
    <div role="status" data-variant={variant} className={styles.root}>
      <span className="sr-only">{label}</span>
      {hasHero && (
        <div aria-hidden="true" className={styles.hero}>
          <span className={styles.heroCircle} />
          <span className={styles.heroText}>
            <span className={styles.lineLarge} />
            <span className={styles.lineShort} />
          </span>
        </div>
      )}
      {hasStats && (
        <div aria-hidden="true" className={styles.stats}>
          {items.map((id) => (
            <span key={id} className={styles.stat}>
              <span className={styles.lineShort} />
              <span className={styles.lineValue} />
            </span>
          ))}
        </div>
      )}
      {!hasStats && (
        <div aria-hidden="true" className={styles.items}>
          {items.map((id) => (
            <span key={id} className={styles.item}>
              {hasMedia && <span className={styles.media} />}
              {hasAvatar && <span className={styles.avatar} />}
              <span className={styles.body}>
                <span className={styles.line} />
                <span className={styles.lineShort} />
              </span>
            </span>
          ))}
        </div>
      )}
      {hasStats && (
        <div aria-hidden="true" className={styles.columns}>
          <span className={styles.block} />
          <span className={styles.block} />
        </div>
      )}
    </div>
  )
}
