import { site } from '../content/site'
import { materialFile } from '../lib/material'
import styles from './About.module.css'

// The resume button appears once src/assets/material/resume.pdf is added
const resume = materialFile('resume', 'pdf')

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
            {resume && (
              <a className="btn line" href={resume}>
                {site.about.resume}
              </a>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
