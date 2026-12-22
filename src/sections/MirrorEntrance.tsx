import { Link } from 'react-router'
import { findProject } from '../content/projects'
import { scenes } from '../content/scenes'
import { site } from '../content/site'
import styles from './MirrorEntrance.module.css'

/** Still of the finished Smart Mirror. Phase 2 turns it into the flight and assembly. */
export function MirrorEntrance() {
  const { featuredId, featuredText, openProject, allProjects } = site.projects
  const project = findProject(featuredId)
  if (!project) return null

  return (
    <section id="entrance" className={styles.entrance}>
      <img
        className={styles.bg}
        src={scenes.mirror.src}
        alt=""
        width={scenes.mirror.width}
        height={scenes.mirror.height}
      />
      <div className={`${styles.text} pad`}>
        <div>
          <h2>{project.name}</h2>
          <p>{featuredText}</p>
          <div className="row">
            <Link className="btn" to={`/projects/${project.id}`}>
              {openProject}
            </Link>
            <a className="btn line" href="#screen">
              {allProjects}
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
