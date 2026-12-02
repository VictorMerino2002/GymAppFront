import { Link } from "react-router"
import { Avatar } from "@/infrastructure/ui/components/avatar/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useFeedList, type FeedListProps } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function FeedList(props: FeedListProps) {
  const {
    items,
    isPending,
    isError,
    isEmpty,
    hasMore,
    isLoadingMore,
    loadMore,
    retry,
    text,
  } = useFeedList(props)

  return (
    <div className={styles.root}>
      {isPending && <Skeleton variant="list" label={text.loading} />}
      {isError && (
        <div role="alert" className={styles.status}>
          {text.loadError}
          <Button variant="outline" onClick={retry}>
            {text.retry}
          </Button>
        </div>
      )}
      {isEmpty && <p className={styles.status}>{text.empty}</p>}
      {items.length > 0 && (
        <ul className={styles.list}>
          {items.map((item) => (
            <li key={item.id} className={styles.item}>
              <Link
                to={item.to}
                tabIndex={-1}
                aria-hidden="true"
                className={styles.avatar}
              >
                <Avatar data={item.avatar} />
              </Link>
              <div className={styles.body}>
                <span className={styles.sentence}>
                  <Link to={item.to} className={styles.user}>
                    {item.username}
                  </Link>{" "}
                  {item.action} <strong>{item.target}</strong>
                </span>
                <span className={styles.time}>{item.time}</span>
              </div>
              <span data-kind={item.kind} className={styles.badge}>
                {item.badge}
              </span>
            </li>
          ))}
        </ul>
      )}
      {hasMore && (
        <Button
          variant="outline"
          disabled={isLoadingMore}
          className={styles.more}
          onClick={loadMore}
        >
          {text.loadMore}
        </Button>
      )}
    </div>
  )
}
