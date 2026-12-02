import { Check, Dumbbell, Plus, Search } from "lucide-react"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useExercisePicker, type ExercisePickerProps } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function ExercisePicker(props: ExercisePickerProps) {
  const {
    text,
    search,
    onSearchChange,
    muscleOptions,
    equipmentOptions,
    selectedMuscle,
    selectedEquipment,
    onMuscleChange,
    onEquipmentChange,
    items,
    isPending,
    isError,
    isEmpty,
    hasMore,
    isLoadingMore,
    loadMore,
    retry,
  } = useExercisePicker(props)

  return (
    <section aria-labelledby="exercise-picker-title" className={styles.root}>
      <h2 id="exercise-picker-title" className={styles.title}>
        {text.title}
      </h2>

      <div className={styles.search}>
        <Search aria-hidden="true" className={styles.searchIcon} />
        <label htmlFor="picker-search" className="sr-only">
          {text.searchLabel}
        </label>
        <input
          id="picker-search"
          type="search"
          value={search}
          autoComplete="off"
          placeholder={text.searchPlaceholder}
          className={styles.searchInput}
          onChange={onSearchChange}
        />
      </div>

      <div className={styles.filters}>
        <div className={styles.field}>
          <label htmlFor="picker-muscle" className={styles.label}>
            {text.muscleLabel}
          </label>
          <select
            id="picker-muscle"
            value={selectedMuscle}
            onChange={onMuscleChange}
            className={styles.select}
          >
            <option value="">{text.allMuscles}</option>
            {muscleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
        <div className={styles.field}>
          <label htmlFor="picker-equipment" className={styles.label}>
            {text.equipmentLabel}
          </label>
          <select
            id="picker-equipment"
            value={selectedEquipment}
            onChange={onEquipmentChange}
            className={styles.select}
          >
            <option value="">{text.allEquipment}</option>
            {equipmentOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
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
              <span className={styles.thumb}>
                {item.isAdded && (
                  <span className={styles.added}>
                    <Check aria-hidden="true" />
                  </span>
                )}
                {item.imageUrl ? (
                  <img
                    src={item.imageUrl}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    className={styles.image}
                  />
                ) : (
                  <Dumbbell aria-hidden="true" />
                )}
              </span>
              <span className={styles.info}>
                <span className={styles.name}>{item.name}</span>
                <span className={styles.summary}>
                  {item.isAdded ? item.addedSummary : item.summary}
                </span>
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
