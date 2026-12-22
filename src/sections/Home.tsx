import { scenes } from '../content/scenes'
import { site } from '../content/site'
import styles from './Home.module.css'

export function Home() {
  return (
    <section id="home" className={`${styles.home} pad`}>
      <img
        className={styles.bg}
        src={scenes.home.src}
        alt=""
        width={scenes.home.width}
        height={scenes.home.height}
        fetchPriority="high"
      />
      <h1>
        {site.nameLines.map((line, i) => (
          <span key={line}>
            {i > 0 && <br />}
            {line}
          </span>
        ))}
      </h1>
      <div className={styles.intro}>
        <p>{site.home.intro}</p>
        <div className="row">
          <a className="btn" href={site.home.primary.href}>
            {site.home.primary.label}
          </a>
          <a className="btn line" href={site.home.secondary.href}>
            {site.home.secondary.label}
          </a>
        </div>
      </div>
    </section>
  )
}
