import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle'
import { kicks, UPRIGHT } from '../content/kick'
import { site } from '../content/site'
import { atPosts, kick, placeBall } from '../lib/kick'
import styles from './NotFoundPage.module.css'

type Result = 'wide' | 'good'

const matches = (query: string) => window.matchMedia(query).matches
const calm = () => matches('(prefers-reduced-motion: reduce)')

/**
 * Unknown address, or a project id that does not exist: a field goal that sails wide right.
 * Kicking again makes it, and so on in turns. With reduced motion the ball is shown beside the post.
 */
export function NotFoundPage() {
  const t = site.notFound
  const ball = useRef<HTMLDivElement>(null)
  const stop = useRef(() => {})
  const [result, setResult] = useState<Result>('wide')
  // The heading waits for the ball to reach the posts
  const [waiting, setWaiting] = useState(() => !calm())

  const play = useCallback((next: Result) => {
    const el = ball.current
    if (!el) return
    const path = kicks[matches(UPRIGHT) ? 'tall' : 'wide'][next]
    const land = () => {
      setResult(next)
      setWaiting(false)
    }
    stop.current()
    if (calm()) {
      placeBall(el, path, atPosts(path))
      land()
      return
    }
    setWaiting(true)
    stop.current = kick(el, path, land)
  }, [])

  useEffect(() => {
    let gone = false
    // The kick waits for the ball, but not for long
    const sprite = new Image()
    sprite.src = kicks.ball
    const late = new Promise((resolve) => setTimeout(resolve, 2500))
    Promise.race([sprite.decode().catch(() => {}), late]).then(() => {
      if (!gone) play('wide')
    })
    return () => {
      gone = true
      stop.current()
    }
  }, [play])

  const words = t[result]

  return (
    <main id="content" className={styles.page}>
      <PageTitle title={t.title} />
      <div className={styles.stage} aria-hidden="true">
        <picture>
          <source media={UPRIGHT} srcSet={kicks.tall.src} width={1080} height={1920} />
          <img src={kicks.wide.src} alt="" width={1920} height={1080} fetchPriority="high" />
        </picture>
        <div ref={ball} className={styles.ball} style={{ backgroundImage: `url(${kicks.ball})` }} />
      </div>
      <div className={styles.shade} />
      <div className={`${styles.text} pad`}>
        <div aria-live="polite">
          <h1 className={waiting ? styles.waiting : undefined}>{words.heading}</h1>
          <p>{words.text}</p>
        </div>
        <div className="row">
          <Link className="btn" to={t.back.href}>
            {t.back.label}
          </Link>
          <button type="button" className="btn line" onClick={() => play(result === 'wide' ? 'good' : 'wide')}>
            {t.again}
          </button>
        </div>
      </div>
    </main>
  )
}
