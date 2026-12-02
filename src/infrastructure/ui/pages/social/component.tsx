import { Search, X } from "lucide-react"
import { FeedList } from "@/infrastructure/ui/components/feed-list/component"
import { Leaderboard } from "@/infrastructure/ui/components/leaderboard/component"
import { Button } from "@/infrastructure/ui/components/ui/button"
import { UserRow } from "@/infrastructure/ui/components/user-row/component"
import { useSocialPage } from "./script"
import { Skeleton } from "@/infrastructure/ui/components/skeleton/component"
import styles from "./style.module.css"

export function SocialPage() {
  const {
    search,
    onSearchChange,
    clearSearch,
    isSearching,
    searchPending,
    searchFailed,
    results,
    noResults,
    incoming,
    outgoing,
    friends,
    friendsPending,
    friendsFailed,
    hasMoreFriends,
    loadMoreFriends,
    actionError,
    text,
  } = useSocialPage()

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>{text.title}</h1>
        <div role="search" className={styles.search}>
          <Search aria-hidden="true" className={styles.searchIcon} />
          <label htmlFor="social-search" className="sr-only">
            {text.searchLabel}
          </label>
          <input
            id="social-search"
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
      </header>

      {isSearching && (
        <section aria-label={text.searchLabel} className={styles.card}>
          {searchPending && (
            <p role="status" className={styles.muted}>
              {text.searching}
            </p>
          )}
          {searchFailed && (
            <p role="alert" className={styles.error}>
              {text.searchError}
            </p>
          )}
          {noResults && <p className={styles.muted}>{text.noResults}</p>}
          {results.length > 0 && (
            <ul className={styles.rows}>
              {results.map((row) => (
                <li key={row.id}>
                  <UserRow data={row} />
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {actionError && (
        <p role="alert" className={styles.error}>
          {actionError}
        </p>
      )}

      <div className={styles.columns}>
        <div className={styles.main}>
          {incoming.length > 0 && (
            <section aria-labelledby="social-requests" className={styles.card}>
              <div className={styles.cardHeader}>
                <h2 id="social-requests" className={styles.cardTitle}>
                  {text.requestsTitle}
                </h2>
                <span className={styles.count}>{incoming.length}</span>
              </div>
              <ul className={styles.rows}>
                {incoming.map((request) => (
                  <li key={request.row.id}>
                    <UserRow data={request.row}>
                      <Button
                        disabled={request.busy}
                        aria-label={request.acceptAria}
                        className={styles.accept}
                        onClick={request.accept}
                      >
                        {request.acceptLabel}
                      </Button>
                      <Button
                        variant="ghost"
                        disabled={request.busy}
                        aria-label={request.rejectAria}
                        className={styles.secondary}
                        onClick={request.reject}
                      >
                        {request.rejectLabel}
                      </Button>
                    </UserRow>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="social-friends" className={styles.card}>
            <h2 id="social-friends" className={styles.cardTitle}>
              {text.friendsTitle}
            </h2>
            {friendsPending && (
              <Skeleton variant="list" count={3} label={text.friendsLoading} />
            )}
            {friendsFailed && (
              <p role="alert" className={styles.error}>
                {text.friendsError}
              </p>
            )}
            {!friendsPending && !friendsFailed && friends.length === 0 && (
              <p className={styles.muted}>{text.friendsEmpty}</p>
            )}
            {friends.length > 0 && (
              <ul className={styles.rows}>
                {friends.map((row) => (
                  <li key={row.id}>
                    <UserRow data={row} />
                  </li>
                ))}
              </ul>
            )}
            {hasMoreFriends && (
              <Button
                variant="outline"
                className={styles.more}
                onClick={loadMoreFriends}
              >
                {text.loadMore}
              </Button>
            )}
          </section>

          {outgoing.length > 0 && (
            <section aria-labelledby="social-sent" className={styles.card}>
              <h2 id="social-sent" className={styles.cardTitle}>
                {text.sentTitle}
              </h2>
              <ul className={styles.rows}>
                {outgoing.map((request) => (
                  <li key={request.row.id}>
                    <UserRow data={request.row}>
                      <Button
                        variant="ghost"
                        disabled={request.busy}
                        aria-label={request.cancelAria}
                        className={styles.secondary}
                        onClick={request.cancel}
                      >
                        {request.cancelLabel}
                      </Button>
                    </UserRow>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        <div className={styles.side}>
          <section aria-labelledby="social-leaderboard" className={styles.card}>
            <div className={styles.cardHeader}>
              <h2 id="social-leaderboard" className={styles.cardTitle}>
                {text.leaderboardTitle}
              </h2>
              <span className={styles.muted}>{text.leaderboardSubtitle}</span>
            </div>
            <Leaderboard />
          </section>

          <section aria-labelledby="social-feed" className={styles.card}>
            <h2 id="social-feed" className={styles.cardTitle}>
              {text.feedTitle}
            </h2>
            <FeedList />
          </section>
        </div>
      </div>
    </div>
  )
}
