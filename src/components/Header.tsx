import { site } from '../content/site'
import { useActiveSection } from '../hooks/useActiveSection'
import styles from './Header.module.css'

export function Header() {
  const active = useActiveSection(site.nav.map((n) => n.id))

  return (
    <>
      <a className="skip btn" href="#content">
        {site.skipLink}
      </a>
      <header className={`${styles.header} pad`}>
        <a className={styles.name} href="#home">
          {site.name}
        </a>
        <nav className={styles.nav} aria-label={site.navLabel}>
          {site.nav.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={active === n.id ? 'location' : undefined}
            >
              {n.label}
            </a>
          ))}
        </nav>
      </header>
    </>
  )
}
