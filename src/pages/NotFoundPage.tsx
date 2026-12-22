import { Link } from 'react-router'
import { PageTitle } from '../components/PageTitle'
import { site } from '../content/site'

/** Unknown address, or a project id that does not exist. */
export function NotFoundPage() {
  const t = site.notFound

  return (
    <main id="content" className="pad" style={{ paddingBlock: 'clamp(84px, 13vh, 130px)' }}>
      <PageTitle title={t.title} />
      <h1>{t.title}</h1>
      <p style={{ margin: '24px 0 28px', fontSize: 20 }}>{t.text}</p>
      <Link className="btn" to={t.back.href}>
        {t.back.label}
      </Link>
    </main>
  )
}
