import { experience } from '../content/experience'
import { scenes } from '../content/scenes'
import styles from './Experience.module.css'

export function Experience() {
  const { role, summary, stat, cases, also } = experience

  return (
    <section id="experience" className={styles.experience}>
      <div className={styles.tunnel} aria-hidden="true">
        <img src={scenes.tunnel.src} alt="" width={scenes.tunnel.width} height={scenes.tunnel.height} />
      </div>
      <div className={`${styles.walk} pad`}>
        <div className={styles.lead}>
          <div>
            <h2>{role}</h2>
            <p>{summary}</p>
          </div>
          <div>
            <div className={styles.num}>{stat.value}</div>
            <p>{stat.label}</p>
          </div>
        </div>

        {cases.map((c, i) => (
          <article key={c.title} className={`${styles.case} ${i % 2 ? styles.right : ''}`}>
            <h3>{c.title}</h3>
            {c.flow && (
              <ol className={styles.flow}>
                {c.flow.map((step) => (
                  <li key={step}>{step}</li>
                ))}
              </ol>
            )}
            <dl>
              {c.rows.map((r) => (
                <div key={r.label}>
                  <dt>{r.label}</dt>
                  <dd>{r.text}</dd>
                </div>
              ))}
            </dl>
          </article>
        ))}

        <div className={styles.also}>
          {also.map((a) => (
            <div key={a.title}>
              <h3>{a.title}</h3>
              <p>{a.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
