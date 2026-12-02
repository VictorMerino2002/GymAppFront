import { Dumbbell } from "lucide-react"
import { Avatar } from "@/infrastructure/ui/components/avatar/component"
import { Link, NavLink, Outlet, ScrollRestoration } from "react-router"
import { useAppLayout } from "./script"
import styles from "./style.module.css"

export function AppLayout() {
  const { sidebarItems, tabItems, user, text, isNavigating, pageKey } =
    useAppLayout()
  return (
    <div className={styles.root}>
      <div
        role="progressbar"
        aria-label={text.loading}
        aria-hidden={!isNavigating}
        data-active={isNavigating || undefined}
        className={styles.navProgress}
      />
      <aside className={styles.sidebar}>
        <Link to="/" className={styles.brand}>
          <span className={styles.logo}>
            <Dumbbell aria-hidden="true" />
          </span>
          gym.
        </Link>
        <nav aria-label={text.navLabel} className={styles.nav}>
          {sidebarItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={styles.navLink}
            >
              <item.icon aria-hidden="true" className={styles.navIcon} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        {user && (
          <Link to="/profile" className={styles.userCard}>
            <span className={styles.avatar}>
              <Avatar data={user.avatar} />
            </span>
            <span className={styles.userText}>
              <span className={styles.userName}>{user.username}</span>
              <span className={styles.userSummary}>{user.summary}</span>
            </span>
          </Link>
        )}
      </aside>

      <header className={styles.mobileHeader}>
        <Link to="/" className={styles.brand}>
          <span className={styles.logo}>
            <Dumbbell aria-hidden="true" />
          </span>
          gym.
        </Link>
        <Link
          to="/profile"
          aria-label={text.profileLabel}
          className={styles.avatar}
        >
          {user && <Avatar data={user.avatar} />}
        </Link>
      </header>

      <main className={styles.content}>
        <div key={pageKey} className={styles.transition}>
          <Outlet />
        </div>
      </main>
      <ScrollRestoration />

      <nav aria-label={text.navLabel} className={styles.tabBar}>
        {tabItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            data-featured={item.featured || undefined}
            className={styles.tab}
          >
            <span className={styles.tabIcon}>
              <item.icon aria-hidden="true" />
            </span>
            {item.label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
