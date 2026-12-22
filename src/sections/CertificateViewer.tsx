import { useEffect, useRef } from 'react'
import { ToAdd } from '../components/ToAdd'
import { site } from '../content/site'
import type { Award } from '../content/types'
import styles from './CertificateViewer.module.css'

interface Props {
  award: Award | null
  onClose: () => void
}

/** Modal with a closer look at one certificate. Closes with Esc, the Close button or a click outside. */
export function CertificateViewer({ award, onClose }: Props) {
  const dialog = useRef<HTMLDialogElement>(null)

  // Only opens here. Closing always goes through the dialog itself (Esc, Close, backdrop),
  // whose close event tells the parent. The browser then returns focus to the case that opened it.
  useEffect(() => {
    const el = dialog.current
    if (el && award && !el.open) el.showModal()
  }, [award])

  const image = award?.large ?? award?.image

  return (
    <dialog
      ref={dialog}
      className={styles.viewer}
      aria-labelledby="certificate-title"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) e.currentTarget.close()
      }}
    >
      {award && (
        <div className={styles.layout}>
          {image ? (
            <img src={image.src} alt={image.alt} width={image.width} height={image.height} />
          ) : (
            <div className={styles.slot}>
              <ToAdd label={award.name} note={site.awards.toAdd} />
            </div>
          )}
          <div className={styles.text}>
            <h3 id="certificate-title">{award.name}</h3>
            <p>{award.by}</p>
            <p>{award.text}</p>
            <button type="button" className="btn line" onClick={() => dialog.current?.close()}>
              {site.awards.close}
            </button>
          </div>
        </div>
      )}
    </dialog>
  )
}
