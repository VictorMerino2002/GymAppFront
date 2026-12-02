import { Check, Plus } from "lucide-react"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useSessionPicker, type SessionPickerProps } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function SessionPicker(props: SessionPickerProps) {
  const {
    text,
    tabs,
    items,
    isPending,
    isError,
    isEmpty,
    hasMore,
    isLoadingMore,
    loadMore,
    retry,
  } = useSessionPicker(props)

  return (
    <section aria-labelledby="session-picker-title" className={styles.root}>
      <h2 id="session-picker-title" className={styles.title}>
        {text.title}
      </h2>

      <div role="tablist" aria-label={text.tabsLabel} className={styles.tabs}>
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={tab.selected}
            className={styles.tab}
            onClick={tab.select}
          >
            {tab.label}
          </button>
        ))}
      </div>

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
              <span className={styles.info}>
                <span className={styles.name}>{item.name}</span>
                <span
                  data-added={item.isAdded || undefined}
                  className={styles.summary}
                >
                  {item.isAdded && <Check aria-hidden="true" />}
                  {item.summary}
                </span>
                <span className={styles.author}>{item.author}</span>
              </span>
              <button
                type="button"
                aria-label={item.addAriaLabel}
                className={styles.add}
                onClick={item.add}
              >
                <Plus aria-hidden="true" />
                <span className={styles.addText}>{item.addLabel}</span>
              </button>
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
    </section>
  )
}
