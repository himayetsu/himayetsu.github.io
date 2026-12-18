import { useState } from 'react'
import { PLANETS, PLANET_BY_ID } from './config/solarSystem'
import { about, allProjects, contact, education, experience } from './data/content'
import './styles/reader.css'

function Tags({ items, label }) {
  if (!items.length) return null
  return (
    <ul className="reader-tags" aria-label={label}>
      {items.map((item) => <li key={item}>{item}</li>)}
    </ul>
  )
}

function About() {
  return (
    <div className="reader-about">
      <section className="reader-bio" aria-label="Biography">
        {about.paragraphs.map((text) => <p key={text}>{text}</p>)}
        <Tags items={about.tags} label="Areas of interest" />
        <dl className="reader-stats">
          {about.stats.map(({ label, value }) => (
            <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
          ))}
        </dl>
      </section>
      <section className="reader-skills">
        <h2>Languages &amp; technologies</h2>
        <dl>
          {about.skills.map((skill) => (
            <div key={skill.name}><dt>{skill.name}</dt><dd>{skill.experience}</dd></div>
          ))}
        </dl>
      </section>
    </div>
  )
}

const filters = [
  ['all', 'All'],
  ['completed', 'Completed'],
  ['in-progress', 'In progress'],
]

function hasLink(href) {
  return Boolean(href && href !== '#')
}

// Lead with projects visitors can try in their browsers.
const orderedProjects = [...allProjects].reverse().sort((a, b) => (
  Number(hasLink(b.live)) - Number(hasLink(a.live))
))

function ExternalLink({ href, children, label }) {
  return (
    <a className="reader-link" href={href} target="_blank" rel="noreferrer" aria-label={label}>
      {children} <span aria-hidden="true">↗</span>
    </a>
  )
}

function Projects() {
  const [filter, setFilter] = useState('all')
  const filtered = orderedProjects.filter((project) => filter === 'all' || project.status === filter)
  return (
    <>
      <div className="reader-filters" role="group" aria-label="Filter projects by status">
        {filters.map(([id, label]) => {
          const count = allProjects.filter((project) => id === 'all' || project.status === id).length
          return (
            <button key={id} type="button" aria-pressed={id === filter} onClick={() => setFilter(id)}>
              {label} <span>{count}</span>
            </button>
          )
        })}
      </div>
      <div className="reader-project-grid">
        {filtered.map((project) => (
          <article key={project.title} className="reader-project">
            <div className="reader-project-meta">
              <span className={`reader-status ${project.status}`}>{project.status === 'completed' ? 'Completed' : 'In progress'}</span>
              {project.categories.length > 0 && <span className="reader-meta">{project.categories.join(' / ')}</span>}
            </div>
            <h2>{project.title}</h2>
            <p>{project.description}{project.descriptionLink && (
              <a href={project.descriptionLink.url} target="_blank" rel="noreferrer">{project.descriptionLink.text}</a>
            )}</p>
            <Tags items={project.tags} label="Technologies" />
            {(hasLink(project.github) || hasLink(project.live)) && (
              <div className="reader-project-links">
                {hasLink(project.live) && <ExternalLink href={project.live} label={`Open live demo for ${project.title}`}>Live demo</ExternalLink>}
                {hasLink(project.github) && <ExternalLink href={project.github} label={`View ${project.title} on GitHub`}>GitHub</ExternalLink>}
              </div>
            )}
          </article>
        ))}
      </div>
    </>
  )
}

function Experience() {
  return (
    <div className="reader-history">
      {experience.map((role) => (
        <article key={role.company} className="reader-record">
          <p className="reader-meta">{role.period}</p>
          <div>
            <h2>{role.company}</h2>
            <p className="reader-position">{role.title}</p>
            {role.description && <p>{role.description}</p>}
            <Tags items={role.tech} label="Technologies" />
          </div>
        </article>
      ))}
    </div>
  )
}

function Education() {
  return education.map((degree) => {
    const coursePrefix = 'Notable courses: '
    const courses = degree.description.startsWith(coursePrefix) && degree.description.slice(coursePrefix.length).split(', ')
    return (
      <article key={degree.school} className="reader-record">
        <p className="reader-meta">{degree.period}</p>
        <div>
          <h2>{degree.school}</h2>
          <p className="reader-position">{degree.title}</p>
          {courses ? (
            <>
              <h3>Selected coursework</h3>
              <ul className="reader-courses">{courses.map((course) => <li key={course}>{course}</li>)}</ul>
            </>
          ) : <p>{degree.description}</p>}
        </div>
      </article>
    )
  })
}

function Contact() {
  return (
    <div className="reader-contact">
      <p>{contact.blurb}</p>
      <div>
        <a className="reader-contact-email" href={`mailto:${contact.email}`}>{contact.email} <span aria-hidden="true">↗</span></a>
        <div className="reader-socials">
          {contact.socials.filter((s) => hasLink(s.href)).map((s) => (
            <ExternalLink key={s.label} href={s.href}>{s.label}</ExternalLink>
          ))}
        </div>
      </div>
    </div>
  )
}

const sections = { about: About, experience: Experience, projects: Projects, education: Education, contact: Contact }

export default function SectionReader({ sectionId }) {
  const planet = PLANET_BY_ID[sectionId]
  const Content = sections[sectionId]
  if (!planet || !Content) return null
  const next = PLANETS[(PLANETS.indexOf(planet) + 1) % PLANETS.length]
  const illustration = `${import.meta.env.BASE_URL}atlas/${sectionId}`

  return (
    <article className="section-reader" aria-labelledby="reader-title" key={sectionId}>
      <header className="reader-hero">
        <div>
          <a className="reader-back" href="#overview"><span aria-hidden="true">←</span> Overview</a>
          <h1 id="reader-title" tabIndex={-1}>{planet.section.title}</h1>
        </div>
        <figure className={`reader-planet reader-planet--${sectionId}`}>
          <img
            src={`${illustration}.webp`}
            srcSet={`${illustration}-small.webp 200w, ${illustration}.webp ${planet.rings ? 1300 : 820}w`}
            sizes={planet.rings ? '(max-width: 1040px) 26vw, 290px' : '(max-width: 760px) 20vw, 150px'}
            alt=""
          />
          <figcaption>{planet.name}</figcaption>
        </figure>
      </header>
      <Content />
      <nav className="reader-endnav" aria-label="Continue exploring">
        <a className="reader-back" href="#overview"><span aria-hidden="true">←</span> Overview</a>
        <a className="reader-next" href={`#${next.id}`}>{next.section.title} <span aria-hidden="true">→</span></a>
      </nav>
    </article>
  )
}
