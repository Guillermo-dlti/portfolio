import { site } from '../content/site'
import styles from './About.module.css'

export function About() {
  const { heading, text, photo, skills, email, links } = site.about

  return (
    <section id="about" className={`${styles.about} pad`}>
      <div className={styles.grid}>
        <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
        <div>
          <h2>{heading}</h2>
          <p>{text}</p>
          <dl className={styles.skills}>
            {skills.map((s) => (
              <div key={s.label}>
                <dt>{s.label}</dt>
                <dd>{s.items}</dd>
              </div>
            ))}
          </dl>
          <a className={styles.mail} href={`mailto:${email}`}>
            {email}
          </a>
          <div className="row">
            {links.map((l, i) => (
              <a key={l.href} className={i === 0 ? 'btn' : 'btn line'} href={l.href}>
                {l.label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
