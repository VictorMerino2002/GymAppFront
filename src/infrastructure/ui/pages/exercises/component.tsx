import { Search, X } from "lucide-react"
import { ExerciseCard } from "@/infrastructure/ui/components/exercise-card/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { useExercisesPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function ExercisesPage() {
  const {
    text,
    search,
    onSearchChange,
    clearSearch,
    categories,
    muscleOptions,
    equipmentOptions,
    selectedMuscle,
    selectedEquipment,
    onMuscleChange,
    onEquipmentChange,
    hasFilters,
    clearFilters,
    cards,
    isPending,
    isError,
    isEmpty,
    hasMore,
    isLoadingMore,
    loadMore,
    retry,
  } = useExercisesPage()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{text.title}</h1>
        <p className={styles.subtitle}>{text.subtitle}</p>
      </header>

      <section aria-label={text.filtersLabel} className={styles.filters}>
        <div role="search" className={styles.search}>
          <Search aria-hidden="true" className={styles.searchIcon} />
          <label htmlFor="exercises-search" className="sr-only">
            {text.searchLabel}
          </label>
          <input
            id="exercises-search"
            type="search"
            value={search}
            autoComplete="off"
            placeholder={text.searchPlaceholder}
            className={styles.searchInput}
            onChange={onSearchChange}
          />
          {search && (
            <button
              type="button"
              aria-label={text.searchClear}
              className={styles.searchClear}
              onClick={clearSearch}
            >
              <X aria-hidden="true" />
            </button>
          )}
        </div>
        <div className={styles.selects}>
          <div className={styles.field}>
            <label htmlFor="exercises-muscle" className={styles.label}>
              {text.muscleLabel}
            </label>
            <select
              id="exercises-muscle"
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
            <label htmlFor="exercises-equipment" className={styles.label}>
              {text.equipmentLabel}
            </label>
            <select
              id="exercises-equipment"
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

        <div
          role="group"
          aria-label={text.categoryLabel}
          className={styles.chips}
        >
          {categories.map((category) => (
            <button
              key={category.id}
              type="button"
              aria-pressed={category.selected}
              className={styles.chip}
              onClick={category.select}
            >
              {category.label}
            </button>
          ))}
        </div>
      </section>

      {isPending && <Skeleton variant="grid" label={text.loading} />}

      {isError && (
        <div role="alert" className={styles.status}>
          {text.loadError}
          <Button variant="outline" onClick={retry}>
            {text.retry}
          </Button>
        </div>
      )}

      {isEmpty && (
        <div className={styles.status}>
          {text.empty}
          {hasFilters && (
            <Button variant="outline" onClick={clearFilters}>
              {text.clearFilters}
            </Button>
          )}
        </div>
      )}

      {cards.length > 0 && (
        <ul className={styles.grid}>
          {cards.map((card) => (
            <li key={card.id} className={styles.item}>
              <ExerciseCard card={card} />
            </li>
          ))}
        </ul>
      )}

      {hasMore && (
        <div className={styles.more}>
          <Button
            variant="outline"
            disabled={isLoadingMore}
            className={styles.moreButton}
            onClick={loadMore}
          >
            {text.loadMore}
          </Button>
        </div>
      )}
    </div>
  )
}
